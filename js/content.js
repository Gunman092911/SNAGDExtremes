import { supabase } from './supabase.js?v=supabase-singleton-20261205';

import { round, scoreForLevel } from './score.js?v=aredl-points-interpolation-20270102';

// Backward-compatible aliases for the former placeholder level IDs.
export const LEGACY_LEVEL_PATHS = Object.freeze({
    "SAMPLELEVEL2": "sonicwave",
    "SAMPLELEVEL5": "xo",
    "SAMPLELEVEL6": "chromatichaze",
    "SAMPLELEVEL7": "sakupenhell",
    "SAMPLELEVEL8": "cataclysm",
    "SAMPLELEVEL9": "theendishere",
    "SAMPLELEVEL10": "supersonic",
    "SAMPLELEVEL11": "denouement",
    "SAMPLELEVEL12": "ninecircles",
    "SAMPLELEVEL13": "jawbreaker",
    "SAMPLELEVEL14": "goldtemple",
    "SAMPLELEVEL15": "bloodlust",
    "SAMPLELEVEL16": "unknown",
    "SAMPLELEVEL988": "bloodbath"
});
export function normalizeLevelPath(path) {
    if (!path) return path;
    return LEGACY_LEVEL_PATHS[String(path)] || path;
}

// Placement locks are controlled in source, not from the staff dashboard.
// To unlock a level, its owner must explicitly request the change in ChatGPT.
export const LOCKED_PLACEMENT_KEYS = new Set();
export const UNLOCKED_PLACEMENT_KEYS = new Set(['heavenlysakupen', 'aquaticauroras']);
// Permanent source-level placement pins. Database lock rows mirror these positions.
export const LOCKED_PLACEMENT_POSITIONS = new Map([
    ['slaghterhose', 0],
    ['checkedsteam', 2],
]);

export function isPlacementLockedPath(path) {
    return !!path && !UNLOCKED_PLACEMENT_KEYS.has(path) &&
        (LOCKED_PLACEMENT_KEYS.has(path) || LOCKED_PLACEMENT_POSITIONS.has(path));
}

function applyLockedPlacementSlots(levels) {
    if (!levels.length) return levels;
    const fixed = new Map();
    if (LOCKED_PLACEMENT_KEYS.has('aquaticauroras') && !UNLOCKED_PLACEMENT_KEYS.has('aquaticauroras')) {
        const index = levels.findIndex(([level]) => level?.path === 'aquaticauroras');
        if (index >= 0) fixed.set(levels.length - 1, levels[index]);
    }
    for (const [path, position] of LOCKED_PLACEMENT_POSITIONS) {
        if (UNLOCKED_PLACEMENT_KEYS.has(path)) continue;
        const level = levels.find(([item]) => item?.path === path);
        if (!level) continue;
        const slot = Math.max(0, Math.min(levels.length - 1, Number(position) || 0));
        for (const [existingSlot, existingLevel] of fixed) {
            if (existingLevel[0]?.path === path) fixed.delete(existingSlot);
        }
        if (!fixed.has(slot) || fixed.get(slot)[0]?.path === path) fixed.set(slot, level);
    }
    const lockedPaths = new Set([...fixed.values()].map(([level]) => level?.path));
    const unlocked = levels.filter(([level]) => level && !lockedPaths.has(level.path));
    const result = new Array(levels.length);
    for (const [slot, level] of fixed) result[slot] = level;
    let cursor = 0;
    for (let i = 0; i < result.length; i++) {
        if (!result[i]) result[i] = unlocked[cursor++] || [null, ''];
    }
    return result;
}

const dir = './data';

let playerProfilesCachePromise = null;
let playerProfilesCacheAt = 0;
const PLAYER_PROFILE_CACHE_MS = 15000;

export async function fetchPlayerProfiles(forceRefresh = false) {
    if (!forceRefresh && playerProfilesCachePromise && Date.now() - playerProfilesCacheAt < PLAYER_PROFILE_CACHE_MS) return playerProfilesCachePromise;
    playerProfilesCacheAt = Date.now();
    playerProfilesCachePromise = (async () => {
        try {
            const { data, error } = await supabase.from('snagd_user_profiles')
                .select('display_name, leaderboard_username, avatar_url, avatar_decoration_url, bio, country_code, banner_url');
            if (error) throw error;
            const profiles = data || [];
            const byName = new Map();
            for (const profile of profiles) {
                for (const value of [profile.leaderboard_username, profile.display_name]) {
                    const key = String(value || '').trim().toLowerCase();
                    if (key) byName.set(key, profile);
                }
            }
            return { profiles, byName };
        } catch (error) {
            console.warn('Could not load public player avatars and profile details:', error.message);
            return { profiles: [], byName: new Map() };
        }
    })();
    return playerProfilesCachePromise;
}

// Newly added staff levels live in Supabase rather than data/*.json.
// Resolve them against AREDL at runtime so a newly added rated level gets
// its current credited creators without waiting for the next source-data commit.
const AREDL_API = 'https://api.aredl.net/v2/api/aredl';
let aredlLevelsPromise = null;

async function fetchAredlLevels() {
    if (!aredlLevelsPromise) {
        aredlLevelsPromise = fetch(`${AREDL_API}/levels`, {
            headers: { Accept: 'application/json' },
        }).then(async response => {
            if (!response.ok) throw new Error(`AREDL levels request failed: HTTP ${response.status}`);
            const payload = await response.json();
            const levels = Array.isArray(payload) ? payload : (payload.data || payload.levels || []);
            if (!Array.isArray(levels)) throw new Error('AREDL returned an unexpected level list.');
            return levels;
        }).catch(error => {
            aredlLevelsPromise = null;
            throw error;
        });
    }
    return aredlLevelsPromise;
}

async function syncNewLevelCreators(level) {
    const gdId = Number(level?.id);
    if (!Number.isSafeInteger(gdId) || gdId <= 0) return;
    try {
        const aredlLevels = await fetchAredlLevels();
        const match = aredlLevels.find(item => String(item.level_id) === String(gdId));
        // No AREDL match means it is not currently rated on AREDL; leave it alone.
        if (!match?.id) return;
        const response = await fetch(`${AREDL_API}/levels/${encodeURIComponent(match.id)}/creators`, {
            headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(`AREDL creators request failed: HTTP ${response.status}`);
        const payload = await response.json();
        const creators = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : null);
        if (!creators) throw new Error('AREDL returned an unexpected creators response.');
        const names = [...new Set(creators
            .map(person => typeof person === 'string' ? person : (person?.global_name || person?.username || ''))
            .map(name => String(name).trim())
            .filter(name => name && !['-', 'n/a', 'unknown'].includes(name.toLowerCase())))];
        level.creators = names;
        if (names.length) level.author = names[0];
        level.creatorSource = 'aredl';
        level.creatorsUpdatedAt = new Date().toISOString();
    } catch (error) {
        console.warn(`Could not load AREDL creator credits for newly added level "${level.name}":`, error.message);
    }
}


export async function fetchList() {
    const listResult = await fetch(`${dir}/_list.json`);
    try {
        const list = await listResult.json();
        const levels = await Promise.all(
            list.map(async (path, rank) => {
                const levelResult = await fetch(`${dir}/${path}.json`);
                try {
                    const level = await levelResult.json();
                    return [
                        { ...level, path, records: [...(level.records || [])] },
                        null,
                    ];
                } catch {
                    console.error(`Failed to load level #${rank + 1} ${path}.`);
                    return [null, path];
                }
            }),
        );

        // Add newly verified levels created by authorized staff.
        try {
            const { data, error } = await supabase.from('snagd_levels')
                .select('level_key, id, name, verifier, verification, percent_to_qualify')
                .order('created_at', { ascending: true });
            if (error) throw error;
            for (const item of data || []) {
                if (levels.some(([level]) => level?.path === item.level_key)) continue;
                const newLevel = {
                    id: item.id,
                    name: item.name,
                    author: '',
                    creators: [],
                    verifier: item.verifier,
                    verification: item.verification,
                    percentToQualify: item.percent_to_qualify,
                    password: [],
                    records: [],
                    path: item.level_key,
                    isStaffAdded: true,
                };
                levels.push([newLevel, null]);
                // Resolve only levels newly created in Supabase; existing static
                // list entries continue using the scheduled, committed AREDL sync.
                await syncNewLevelCreators(newLevel);
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') {
                console.warn('Could not load newly added levels:', error.message);
            }
        }

        // Apply staff-hidden level markers before rendering the public list.
        try {
            const { data: hiddenLevels, error } = await supabase
                .from('snagd_hidden_levels')
                .select('level_key');
            if (error) throw error;
            const hiddenKeys = new Set((hiddenLevels || []).map(item => item.level_key));
            for (let index = levels.length - 1; index >= 0; index--) {
                if (levels[index][0] && hiddenKeys.has(levels[index][0].path)) levels.splice(index, 1);
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') {
                console.warn('Could not load hidden levels:', error.message);
            }
        }

        // Approved community submissions are added to their matching level.
        try {
            const { data, error } = await supabase
                .from('snagd_submissions')
                .select('level_key, username, proof_url, percent, hz, created_at')
                .eq('status', 'approved');
            if (error) throw error;
            for (const submission of data || []) {
                const entry = levels.find(([level]) => level?.path === submission.level_key);
                if (!entry) continue;
                const records = entry[0].records;
                const duplicate = records.find(record =>
                    record.user?.toLowerCase() === submission.username.toLowerCase() &&
                    Number(record.percent) === Number(submission.percent) &&
                    record.link === submission.proof_url
                );
                if (!duplicate) {
                    records.push({
                        user: submission.username,
                        link: submission.proof_url,
                        percent: Number(submission.percent),
                        hz: Number.isFinite(Number(submission.hz)) ? Number(submission.hz) : 0,
                        createdAt: submission.created_at || null,
                    });
                }
            }
        } catch (error) {
            console.warn('Could not load approved community submissions:', error.message);
        }

        // Apply staff-managed verifier changes to both built-in and staff-added levels.
        try {
            const { data: verifierOverrides, error } = await supabase
                .from('snagd_verifier_overrides')
                .select('level_key, verifier');
            if (error) throw error;
            const overrides = new Map((verifierOverrides || []).map(item => [item.level_key, item.verifier]));
            for (const [level] of levels) {
                if (level && overrides.has(level.path)) level.verifier = overrides.get(level.path);
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') {
                console.warn('Could not load verifier overrides:', error.message);
            }
        }

        // Apply staff-managed YouTube video links to built-in and staff-added levels.
        try {
            const { data: videoOverrides, error } = await supabase
                .from('snagd_video_overrides')
                .select('level_key, verification');
            if (error) throw error;
            const overrides = new Map((videoOverrides || []).map(item => [item.level_key, item.verification]));
            for (const [level] of levels) {
                if (level && overrides.has(level.path)) level.verification = overrides.get(level.path);
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') {
                console.warn('Could not load YouTube video overrides:', error.message);
            }
        }


        // Apply staff-managed level metadata to built-in and staff-added levels.
        try {
            const { data: metadataOverrides, error } = await supabase
                .from('snagd_level_metadata_overrides')
                .select('level_key, name, level_id, creators, publisher, verifier, verification, updated_at');
            if (error) throw error;
            const overrides = new Map((metadataOverrides || []).map(item => [item.level_key, item]));
            for (const [level] of levels) {
                if (!level || !overrides.has(level.path)) continue;
                const item = overrides.get(level.path);
                if (item.name) level.name = item.name;
                if (item.level_id) level.id = item.level_id;
                // Staff-saved creator credits are explicit metadata overrides.
                // Apply them even to AREDL-rated levels; otherwise the admin save
                // appears successful but the next list refresh restores stale credits.
                if (Array.isArray(item.creators)) {
                    level.creators = item.creators;
                    if (item.creators.length) level.author = item.creators[0];
                }
                if (item.publisher !== null && item.publisher !== undefined) level.publisher = item.publisher;
                if (item.verifier) level.verifier = item.verifier;
                if (item.verification) level.verification = item.verification;
                if (item.updated_at) level.updatedAt = item.updated_at;
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') {
                console.warn('Could not load level metadata overrides:', error.message);
            }
        }

        // Hide records that staff have removed from the public list.
        // Legacy records may have no Hz value; treat that as 0 to match
        // the fallback stored in snagd_removed_records.
        const normalizeHz = value =>
            value === null || value === undefined || value === '' ? 0 : Number(value);
        try {
            const { data: removedRecords, error } = await supabase
                .from('snagd_removed_records')
                .select('level_key, username, proof_url, percent, hz');
            if (error) throw error;
            for (const [level] of levels) {
                if (!level) continue;
                const removed = (removedRecords || []).filter(item => item.level_key === level.path);
                level.records = level.records.filter(record => !removed.some(item =>
                    item.username.toLowerCase() === String(record.user || '').toLowerCase() &&
                    item.proof_url === record.link &&
                    Number(item.percent) === Number(record.percent) &&
                    normalizeHz(item.hz) === normalizeHz(record.hz)
                ));
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') {
                console.warn('Could not load removed records:', error.message);
            }
        }

        // Apply the staff-managed order to every level on the public list.
        try {
            const { data: savedOrder, error } = await supabase
                .from('snagd_list_order')
                .select('level_key, position')
                .order('position', { ascending: true });
            if (error) throw error;
            if (savedOrder?.length) {
                const positions = new Map(savedOrder.map(item => [item.level_key, item.position]));
                levels.sort((a, b) => {
                    const aPosition = positions.has(a[0]?.path) ? positions.get(a[0].path) : Number.MAX_SAFE_INTEGER;
                    const bPosition = positions.has(b[0]?.path) ? positions.get(b[0].path) : Number.MAX_SAFE_INTEGER;
                    return aPosition - bPosition;
                });
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') console.warn('Could not load custom level order:', error.message);
        }
        // Load staff-managed fixed placement slots. Unlocks are owner-controlled in source.
        try {
            const { data: placementLocks, error } = await supabase
                .from('snagd_placement_locks')
                .select('level_key, position');
            if (error) throw error;
            for (const lock of placementLocks || []) {
                if (!UNLOCKED_PLACEMENT_KEYS.has(lock.level_key)) {
                    LOCKED_PLACEMENT_POSITIONS.set(lock.level_key, Number(lock.position) || 0);
                }
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') console.warn('Could not load placement locks:', error.message);
        }
        // Preserve every locked level's exact slot while unlocked levels fill the gaps.
        const fixedOrder = applyLockedPlacementSlots(levels);
        levels.splice(0, levels.length, ...fixedOrder);
        for (const [level] of levels) {
            if (level) level.records.sort((a, b) => Number(b.percent) - Number(a.percent));
        }
        // Attach current AREDL difficulty ranks and official completion points.
        // AREDL's API reports points in tenths (for example 3478 = 347.8).
        // This snapshot is refreshed by GitHub Actions; local SNALIST order
        // remains independent from the external difficulty ranking.
        try {
            const response = await fetch(`${dir}/aredl-levels.json`, { cache: 'no-cache' });
            if (!response.ok) throw new Error(`AREDL snapshot returned HTTP ${response.status}`);
            const snapshot = await response.json();
            const placements = Array.isArray(snapshot)
                ? snapshot
                : (snapshot.levels || snapshot.data || snapshot.items || []);
            if (!Array.isArray(placements) || !placements.length) {
                throw new Error('AREDL snapshot was empty or had an unexpected shape');
            }
            const byGameId = new Map();
            for (const item of placements) {
                const gameId = item.level_id ?? item.gd_level_id ?? item.gd_id ?? item.levelId;
                const position = Number(item.position ?? item.rank ?? item.placement);
                if (gameId === null || gameId === undefined || !Number.isInteger(position) || position < 1) continue;
                const key = String(gameId);
                const current = byGameId.get(key);
                if (!current || (current.two_player && !item.two_player)) byGameId.set(key, item);
            }
            for (const [level] of levels) {
                if (!level) continue;
                const item = byGameId.get(String(level.id));
                if (!item) continue;
                const position = Number(item.position ?? item.rank ?? item.placement);
                const rawPoints = Number(item.points ?? item.list_points ?? item.score);
                level.aredlRank = Number.isInteger(position) && position > 0 ? position : null;
                level.aredlPoints = Number.isFinite(rawPoints) && rawPoints > 0 ? rawPoints / 10 : null;
                level.aredlRankingUpdatedAt = snapshot.updatedAt || null;
            }

            // Give unrated / zero-point levels a comparable completion value.
            // Official AREDL points remain untouched; missing values are
            // interpolated between the nearest official-point anchors in the
            // actual SNALIST order, so local gaps in community completions
            // cannot artificially inflate a level's value.
            const anchors = levels
                .map(([level], index) => ({ index, points: Number(level?.aredlPoints) }))
                .filter(anchor => Number.isFinite(anchor.points) && anchor.points > 0);
            for (let index = 0; index < levels.length; index++) {
                const level = levels[index]?.[0];
                if (!level) continue;
                if (Number.isFinite(level.aredlPoints) && level.aredlPoints > 0) {
                    level.scorePoints = level.aredlPoints;
                    level.scorePointsSource = 'aredl';
                    continue;
                }

                let before = null;
                let after = null;
                for (const anchor of anchors) {
                    if (anchor.index < index) before = anchor;
                    else if (anchor.index > index) { after = anchor; break; }
                }

                let estimate = null;
                if (before && after) {
                    const fraction = (index - before.index) / (after.index - before.index);
                    estimate = before.points + (after.points - before.points) * fraction;
                } else if (before && anchors.length > 1) {
                    const previous = anchors[anchors.indexOf(before) - 1];
                    const slope = previous ? (before.points - previous.points) / (before.index - previous.index) : 0;
                    estimate = before.points + slope * (index - before.index);
                } else if (after && anchors.length > 1) {
                    const next = anchors[anchors.indexOf(after) + 1];
                    const slope = next ? (next.points - after.points) / (next.index - after.index) : 0;
                    estimate = after.points - slope * (after.index - index);
                } else if (before || after) {
                    estimate = (before || after).points;
                }

                if (Number.isFinite(estimate) && estimate > 0) {
                    level.scorePoints = Math.max(0.1, estimate);
                    level.scorePointsSource = 'estimated';
                } else {
                    // If the external snapshot has no usable anchors, retain
                    // the established local-placement fallback in score.js.
                    level.scorePoints = null;
                    level.scorePointsSource = 'fallback';
                }
            }
        } catch (error) {
            console.warn('Could not load AREDL difficulty data; using existing metadata and local score fallback:', error.message);
        }
        // Apply optional staff-selected level background screenshots.
        try {
            const { data: backgrounds, error } = await supabase
                .from('snagd_level_backgrounds')
                .select('level_key, image_url');
            if (error) throw error;
            const backgroundByLevel = new Map((backgrounds || []).map(item => [item.level_key, item.image_url || '']));
            for (const [level] of levels) {
                if (level) level.background_image = backgroundByLevel.get(level.path) || '';
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') {
                console.warn('Could not load level background overrides:', error.message);
            }
        }


        // Apply staff-managed record order within each level.
        try {
            const { data: recordOrders, error } = await supabase
                .from('snagd_record_order')
                .select('level_key, record_order');
            if (error) throw error;
            const orderByLevel = new Map((recordOrders || []).map(item => [item.level_key, item.record_order || []]));
            for (const [level] of levels) {
                if (!level || !orderByLevel.has(level.path)) continue;
                const savedKeys = orderByLevel.get(level.path);
                const positions = new Map(savedKeys.map((key, index) => [key, index]));
                const recordKey = record => JSON.stringify([
                    String(record.user || ''),
                    String(record.link || ''),
                    Number(record.percent),
                    Number(record.hz),
                ]);
                level.records.sort((a, b) => {
                    const aPosition = positions.has(recordKey(a)) ? positions.get(recordKey(a)) : Number.MAX_SAFE_INTEGER;
                    const bPosition = positions.has(recordKey(b)) ? positions.get(recordKey(b)) : Number.MAX_SAFE_INTEGER;
                    return aPosition - bPosition;
                });
            }
        } catch (error) {
            if (error.code !== '42P01' && error.code !== 'PGRST205') {
                console.warn('Could not load custom record order:', error.message);
            }
        }
        // Attach profile data to record holders and level credits, including
        // players who have not selected a country.
        const { byName: profileByName } = await fetchPlayerProfiles();
        const normalizeProfileName = value => String(value || '').trim().toLowerCase();
        for (const [level] of levels) {
            if (!level) continue;
            const playerProfiles = {};
            const rememberProfile = value => {
                const key = normalizeProfileName(value);
                if (!key) return null;
                const profile = profileByName.get(key) || null;
                if (profile) playerProfiles[key] = profile;
                return profile;
            };
            for (const record of level.records || []) {
                const profile = rememberProfile(record.user);
                record.profile = profile;
                record.displayName = profile?.display_name || String(record.user || '');
                record.avatarUrl = profile?.avatar_url || '';
                record.avatarDecorationUrl = profile?.avatar_decoration_url || '';
                record.countryCode = profile?.country_code || record.countryCode || null;
            }
            const creators = Array.isArray(level.creators) ? level.creators : (level.creators ? [level.creators] : []);
            for (const creator of creators) rememberProfile(typeof creator === 'string' ? creator : (creator?.global_name || creator?.name || creator?.username));
            level.authorProfile = rememberProfile(level.author);
            level.verifierProfile = rememberProfile(level.verifier);
            level.publisherProfile = rememberProfile(level.publisher || level.author);
            level.playerProfiles = playerProfiles;
        }
        return levels;
    } catch {
        console.error('Failed to load list.');
        return null;
    }
}

export async function fetchEditors() {
    try {
        const editorsResults = await fetch(`${dir}/_editors.json`);
        const editors = await editorsResults.json();
        const { byName } = await fetchPlayerProfiles();
        return (editors || []).map(editor => ({
            ...editor,
            profile: byName.get(String(editor.name || '').trim().toLowerCase()) || null,
        }));
    } catch {
        return null;
    }
}

export async function fetchLeaderboard() {
    const list = await fetchList();
    const scoreMap = new Map();
    const errs = [];

    let nameOverrides = new Map();
    try {
        const { data, error } = await supabase
            .from('snagd_leaderboard_name_overrides')
            .select('username_key, display_name');
        if (error) throw error;
        nameOverrides = new Map((data || []).map(item => [
            String(item.username_key || '').toLowerCase(),
            String(item.display_name || '').trim(),
        ]));
    } catch (error) {
        console.warn('Could not load leaderboard display-name overrides:', error.message);
    }

    const { byName: publicProfiles } = await fetchPlayerProfiles();
    const profilesFromList = new Map();
    for (const [level] of list || []) {
        if (!level) continue;
        for (const [key, profile] of Object.entries(level.playerProfiles || {})) profilesFromList.set(key, profile);
    }
    const getPublicProfile = key => publicProfiles.get(key) || profilesFromList.get(key) || null;

    const getPlayerScores = username => {
        const originalUsername = String(username || '').trim();
        const key = originalUsername.toLowerCase();
        if (!key) return null;
        if (!scoreMap.has(key)) {
            const profile = getPublicProfile(key);
            scoreMap.set(key, {
                username: originalUsername,
                user: nameOverrides.get(key) || profile?.display_name || originalUsername,
                countryCode: profile?.country_code || null,
                avatarUrl: profile?.avatar_url || '',
                avatarDecorationUrl: profile?.avatar_decoration_url || '',
                profile,
                verified: [],
                completed: [],
                progressed: [],
                scoreTotal: 0,
                scoreContributionKeys: new Set(),
            });
        }
        return scoreMap.get(key);
    };

    // Pointercrate's score_giving query combines verifier completions and
    // approved records with UNION semantics. A verifier's 100% run therefore
    // must not be counted a second time when the same completion is also in
    // the records array. Keep the raw-precision total separate from display rows.
    const addScoreContribution = (player, level, rank, percent, requirement) => {
        const progress = Number(percent);
        if (!Number.isFinite(progress)) return 0;
        const points = scoreForLevel(level, rank, progress, requirement);
        const contributionKey = `${rank}:${progress}`;
        if (!player.scoreContributionKeys.has(contributionKey)) {
            player.scoreContributionKeys.add(contributionKey);
            player.scoreTotal += points;
        }
        return round(points);
    };

    list.forEach(([level, err], rankIndex) => {
        if (err) { errs.push(err); return; }
        const rank = rankIndex + 1;
        const requirement = level.percentToQualify;

        const verifierScores = getPlayerScores(level.verifier);
        if (verifierScores) {
            verifierScores.verified.push({
                rank,
                level: level.name,
                score: addScoreContribution(verifierScores, level, rank, 100, requirement),
                link: level.verification,
            });
        }

        // Pointercrate permits one approved record per player per demon.
        // SNALIST can contain historical duplicates, so retain the best
        // percentage for each player on this level before awarding points.
        const bestRecordByPlayer = new Map();
        for (const record of level.records || []) {
            const username = String(record.user || '').trim();
            const playerKey = username.toLowerCase();
            const percent = Number(record.percent);
            if (!playerKey || !Number.isFinite(percent)) continue;
            const previous = bestRecordByPlayer.get(playerKey);
            if (!previous || percent > previous.percent) {
                bestRecordByPlayer.set(playerKey, { ...record, user: username, percent });
            }
        }

        for (const record of bestRecordByPlayer.values()) {
            const playerScores = getPlayerScores(record.user);
            if (!playerScores) continue;
            if (record.countryCode) playerScores.countryCode = record.countryCode;

            const points = addScoreContribution(playerScores, level, rank, record.percent, requirement);
            if (record.percent === 100) {
                playerScores.completed.push({
                    rank,
                    level: level.name,
                    score: points,
                    link: record.link,
                });
            } else {
                playerScores.progressed.push({
                    rank,
                    level: level.name,
                    percent: record.percent,
                    score: points,
                    link: record.link,
                });
            }
        }
    });

    const res = [...scoreMap.values()].map(player => {
        const { verified, completed, progressed } = player;
        const total = player.scoreTotal;
        return {
            user: player.user,
            username: player.username,
            countryCode: player.countryCode || null,
            avatarUrl: player.avatarUrl || '',
            avatarDecorationUrl: player.avatarDecorationUrl || '',
            total, // Keep full precision for ranking; the UI formats the displayed value.
            verified,
            completed,
            progressed,
        };
    });
    return [res.sort((a, b) => b.total - a.total), errs];
}
