#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUTPUT = path.join(process.cwd(), 'data', 'aredl-levels.json');
const API_URL = 'https://api.aredl.net/v2/api/aredl/levels';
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
    throw new Error(`AREDL returned HTTP ${response.status}`);
  }
}

const payload = await fetchJson(API_URL);
const rawLevels = Array.isArray(payload)
  ? payload
  : (payload.data || payload.levels || payload.items || payload.results || []);
if (!Array.isArray(rawLevels) || !rawLevels.length) {
  throw new Error('AREDL returned an empty or unrecognized level list; refusing to publish.');
}

const byGameId = new Map();
for (const item of rawLevels) {
  const gameId = item.level_id ?? item.gd_level_id ?? item.gd_id ?? item.levelId;
  const position = Number(item.position ?? item.rank ?? item.placement);
  if (gameId === null || gameId === undefined || !Number.isInteger(position) || position < 1) continue;

  const pointsValue = Number(item.points ?? item.list_points ?? item.score);
  const entry = {
    id: item.id ?? null,
    level_id: String(gameId),
    name: String(item.name ?? item.title ?? item.level_name ?? ''),
    position,
    points: Number.isFinite(pointsValue) && pointsValue > 0 ? pointsValue : null,
    two_player: Boolean(item.two_player ?? item.twoPlayer ?? false),
  };
  const current = byGameId.get(entry.level_id);
  if (!current || (current.two_player && !entry.two_player)) byGameId.set(entry.level_id, entry);
}

const levels = [...byGameId.values()].sort((a, b) => a.position - b.position);
if (levels.length < 100) {
  throw new Error(`AREDL only returned ${levels.length} usable entries; refusing to replace the last snapshot.`);
}

const snapshot = {
  source: API_URL,
  updatedAt: new Date().toISOString(),
  levelCount: levels.length,
  levels,
};
await writeFile(OUTPUT, JSON.stringify(snapshot, null, 2) + '\n');
console.log(`Saved ${levels.length} current AREDL difficulty ranks and completion-point values.`);
console.log('Slaughterhouse:', levels.find(level => level.level_id === '27690100') || 'not present');
console.log('Heavenly Sakupen:', levels.find(level => level.level_id === '123467310') || 'not present');
