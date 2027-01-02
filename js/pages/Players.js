import { fetchList } from '../content.js?v=aredl-points-interpolation-20270102';
import { supabase } from '../supabase.js?v=supabase-singleton-20261205';
import { scoreForLevel } from '../score.js?v=aredl-points-interpolation-20270102';
import { countryFlagUrl, countryName } from '../countries.js?v=country-ownership-display-fix-20261203';

const key = value => String(value || '').trim().toLowerCase();

const PLAYER_PRESENTATION = Object.freeze({
    rwandanrhubareb6: { displayName: 'Flight', subscribers: 66, hideCountryFlag: true },
    flight: { displayName: 'Flight', subscribers: 66, hideCountryFlag: true, canonicalUsername: 'rwandanrhubareb6' },
});

export default {
    data: () => ({ players: [], query: '', loading: true, error: '' }),
    computed: {
        visiblePlayers() {
            const q = key(this.query);
            return this.players.filter(player => !q || player.username.toLowerCase().includes(q) || player.displayName.toLowerCase().includes(q))
                .sort((a, b) => b.points - a.points || b.completions - a.completions || a.username.localeCompare(b.username));
        },
    },
    async mounted() {
        try {
            const [list, profileResult] = await Promise.all([
                fetchList(),
                supabase.from('snagd_user_profiles').select('display_name, leaderboard_username, avatar_url, avatar_decoration_url, bio, country_code'),
            ]);
            if (!list) throw new Error('The level list could not be loaded.');
            const profiles = profileResult.error ? [] : (profileResult.data || []);
            const profileByName = new Map();
            for (const profile of profiles) {
                for (const alias of [profile.leaderboard_username, profile.display_name]) {
                    const aliasKey = key(alias);
                    if (aliasKey) profileByName.set(aliasKey, profile);
                }
            }
            const map = new Map();
            list.forEach(([level, error], index) => {
                if (!level) return;
                (level.records || []).forEach(record => {
                    const username = String(record.user || '').trim();
                    if (!username) return;
                    const id = key(username);
                    if (!map.has(id)) {
                        const profile = profileByName.get(id);
                        const presentation = PLAYER_PRESENTATION[id] || null;
                        map.set(id, {
                            username, displayName: profile?.display_name || presentation?.displayName || username,
                            subscribers: presentation?.subscribers ?? null,
                            hideCountryFlag: !!presentation?.hideCountryFlag,
                            avatar: profile?.avatar_url || '', avatarDecoration: profile?.avatar_decoration_url || '', bio: profile?.bio || '',
                            countryCode: presentation?.hideCountryFlag ? '' : (profile?.country_code || record.countryCode || ''), points: 0,
                            completions: 0, records: 0, verified: 0, entries: [],
                            hardest: null, lastActivity: null,
                        });
                    }
                    const player = map.get(id);
                    if (!player.hideCountryFlag && !player.countryCode && record.countryCode) player.countryCode = record.countryCode;
                    const percent = Number(record.percent) || 0;
                    const points = scoreForLevel(level, index + 1, percent, Number(level.percentToQualify) || 100);
                    player.points += points;
                    player.records++;
                    if (percent >= 100) player.completions++;
                    const entry = {
                        levelName: level.name, levelKey: level.path, rank: index + 1,
                        percent, points, link: record.link || '', createdAt: record.createdAt || null,
                    };
                    player.entries.push(entry);
                    if (percent >= 100 && (!player.hardest || index < player.hardest.rank - 1)) {
                        player.hardest = { name: level.name, rank: index + 1, path: level.path };
                    }
                    if (record.createdAt && (!player.lastActivity || record.createdAt > player.lastActivity)) {
                        player.lastActivity = record.createdAt;
                    }
                });
            });
            this.players = [...map.values()].map(player => ({
                ...player,
                points: Math.round(player.points * 1000) / 1000,
            }));
        } catch (error) {
            this.error = error.message || 'Could not load player statistics.';
        } finally {
            this.loading = false;
        }
    },
    methods: {
        countryFlagUrl, countryName,
        formatPoints(value) { return Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 3 }); },
    },
    template: `
        <main class="qol-page">
            <section class="qol-shell">
                <div class="qol-heading">
                    <div><span class="qol-eyebrow">COMMUNITY</span><h1>Player Stats Viewer</h1><p>Explore player points, completions, and hardest SNALIST records.</p></div>
                    <span class="qol-pill">{{ players.length }} PLAYERS</span>
                </div>
                <label class="qol-search"><svg class="level-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><input v-model.trim="query" type="search" placeholder="Search players..." aria-label="Search players"></label>
                <p v-if="loading" class="qol-muted">Calculating player statistics...</p>
                <p v-else-if="error" class="qol-error">{{ error }}</p>
                <p v-else-if="!visiblePlayers.length" class="qol-muted">No player records match your search yet.</p>
                <div v-else class="qol-table-wrap">
                    <table class="qol-table">
                        <thead><tr><th>Rank</th><th>Player</th><th>Points</th><th>Victories</th><th>Records</th><th>Hardest completion</th></tr></thead>
                        <tbody>
                            <tr v-for="(player,index) in visiblePlayers" :key="player.username">
                                <td class="qol-number">#{{ index + 1 }}</td>
                                <td><div class="qol-directory-player"><PlayerIdentity :username="player.username" :display-name="player.displayName" :avatar-url="player.avatar" :avatar-decoration-url="player.avatarDecoration" size="medium" /><span v-if="player.subscribers !== null" class="qol-directory-subs">{{ player.subscribers.toLocaleString() }} SUBS</span><img v-if="player.countryCode && !player.hideCountryFlag" class="country-flag-image" :src="countryFlagUrl(player.countryCode)" :alt="countryName(player.countryCode)" :title="countryName(player.countryCode)"><small v-if="player.bio">{{ player.bio }}</small></div></td>
                                <td class="qol-number">{{ formatPoints(player.points) }}</td>
                                <td>{{ player.completions }}</td><td>{{ player.records }}</td>
                                <td><router-link v-if="player.hardest" :to="'/level/' + player.hardest.path">{{ player.hardest.name }} <small>#{{ player.hardest.rank }}</small></router-link><span v-else>—</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p class="qol-footnote">Stats are calculated from currently listed records and the current list order. Only dates supplied with an approved online submission are treated as record dates.</p>
            </section>
        </main>
    `,
};
