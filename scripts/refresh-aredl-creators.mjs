#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const LIST_PATH = path.join(DATA_DIR, '_list.json');
const AREDL_BASE = 'https://api.aredl.net/v2/api/aredl';
const EXCLUDED_PATHS = new Set(['aquaticauroras']);
const CONCURRENCY = 3;
const PACE_MS = 300;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function fetchJson(url, retries = 5) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (response.ok) return response.json();
    if (response.status === 429 && attempt < retries) {
      const retryAfter = Math.max(Number.parseInt(response.headers.get('retry-after') || '0', 10) || 0, 2);
      console.log(`AREDL rate limit; waiting ${retryAfter}s before retrying`);
      await sleep(retryAfter * 1000);
      continue;
    }
    throw new Error(`AREDL returned HTTP ${response.status} for ${url}`);
  }
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
      await sleep(PACE_MS);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

const list = JSON.parse(await readFile(LIST_PATH, 'utf8'));
const rawList = await fetchJson(`${AREDL_BASE}/levels`);
const aredlLevels = (Array.isArray(rawList) ? rawList : (rawList.data || rawList.levels || []));
if (!Array.isArray(aredlLevels) || !aredlLevels.length) {
  throw new Error('AREDL returned an empty or unrecognized level list; refusing to modify creator data.');
}

const byGameId = new Map();
for (const entry of aredlLevels) {
  if (entry.level_id === null || entry.level_id === undefined) continue;
  const key = String(entry.level_id);
  const current = byGameId.get(key);
  // Prefer the standard entry if AREDL also has a two-player variant.
  if (!current || (current.two_player && !entry.two_player)) byGameId.set(key, entry);
}

const targets = [];
for (const key of list) {
  if (EXCLUDED_PATHS.has(key)) {
    console.log(`Skipping explicitly excluded unrated level: ${key}`);
    continue;
  }
  const filePath = path.join(DATA_DIR, `${key}.json`);
  let level;
  try {
    level = JSON.parse(await readFile(filePath, 'utf8'));
  } catch {
    continue;
  }
  const gdId = Number(level.id);
  if (!Number.isSafeInteger(gdId) || gdId <= 0) continue;
  const match = byGameId.get(String(gdId));
  // Membership in AREDL's current list is the rating check. Unmatched
  // levels (including unrated levels) are never edited.
  if (match) targets.push({ key, filePath, level, aredlId: match.id, aredlName: match.name });
}

if (!targets.length) throw new Error('No listed levels matched AREDL; refusing to publish an empty refresh.');
console.log(`Refreshing credited creators for ${targets.length} AREDL-rated levels. Unrated/unmatched files remain untouched.`);

const outcomes = await mapWithConcurrency(targets, CONCURRENCY, async target => {
  try {
    const response = await fetchJson(`${AREDL_BASE}/levels/${encodeURIComponent(target.aredlId)}/creators`);
    const creators = Array.isArray(response) ? response : (Array.isArray(response?.data) ? response.data : null);
    if (!creators) throw new Error('Unexpected creators response shape');
    const names = [...new Set(creators
      .map(person => typeof person === 'string' ? person : (person?.global_name || person?.username || ''))
      .map(name => String(name).trim())
      .filter(name => name && !['-', 'n/a', 'unknown'].includes(name.toLowerCase())))];
    const changed = JSON.stringify(target.level.creators || []) !== JSON.stringify(names)
      || (names.length > 0 && target.level.author !== names[0])
      || target.level.creatorSource !== 'aredl';
    target.level.creators = names;
    if (names.length) target.level.author = names[0];
    target.level.creatorSource = 'aredl';
    if (changed) {
      target.level.creatorsUpdatedAt = new Date().toISOString();
      await writeFile(target.filePath, JSON.stringify(target.level, null, 4) + '\n');
    }
    console.log(`${changed ? 'Updated' : 'Already current'} ${target.key} (${target.aredlName}): ${names.length} creator(s)`);
    return { key: target.key, ok: true, count: names.length, changed };
  } catch (error) {
    console.warn(`Could not refresh ${target.key}; existing creator data preserved: ${error.message}`);
    return { key: target.key, ok: false };
  }
});

const succeeded = outcomes.filter(item => item.ok).length;
const failed = outcomes.length - succeeded;
console.log(`AREDL creator refresh complete: ${succeeded}/${targets.length} updated; ${failed} left unchanged.`);
if (!succeeded) throw new Error('No creator records were refreshed; refusing to report success.');
