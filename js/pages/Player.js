import { fetchList } from '../content.js?v=country-ownership-display-fix-20261203';
import { supabase } from '../supabase.js?v=snagd-list-script-repair-20261130';
import { score } from '../score.js';
import { countryFlagUrl, countryName } from '../countries.js?v=country-ownership-display-fix-20261203';

const normalize = value => String(value || '').trim().toLowerCase();

const PLAYER_PRESENTATION = Object.freeze({
    rwandanrhubareb6: { canonicalUsername: 'rwandanrhubareb6', displayName: 'Flight', subscribers: 66, hideCountryFlag: true },
    flight: { canonicalUsername: 'rwandanrhubareb6', displayName: 'Flight', subscribers: 66, hideCountryFlag: true },
});

export default {
    data: () => ({ username: '', displayName: '', subscriberCount: null, profile: null, countryCode: '', entries: [], loading: true, error: '' }),
    computed: {
        points() { return this.entries.reduce((sum, record) => sum + record.points, 0); },
        completions() { return this.entries.filter(record => record.percent >= 100); },
        hardest() { return this.completions.length ? [...this.completions].sort((a,b) => a.rank-b.rank)[0] : null; },
        progressCount() { return this.entries.filter(record => record.percent < 100).length; },
    },
    watch: { '$route.params.username': { handler() { this.loadPlayer(); }, immediate: true } },
    async loadPlayer() {
        this.loading = true; this.error = '';
        const requestedUsername = decodeURIComponent(String(this.$route.params.username || ''));
        const presentation = PLAYER_PRESENTATION[normalize(requestedUsername)] || null;
        this.username = presentation?.canonicalUsername || requestedUsername;
        this.displayName = presentation?.displayName || this.username;
        this.subscriberCount = presentation?.subscribers ?? null;
        try {
            const [list, profileResult] = await Promise.all([
                fetchList(),
                supabase.from('snagd_user_profiles').select('display_name, avatar_url, bio, country_code, banner_url, avatar_decoration_url'),
            ]);
            if (!list) throw new Error('The public list could not be loaded.');
            if(profileResult.error) throw new Error('Public player profile could not be read: '+profileResult.error.message);
            this.profile = (profileResult.data || []).find(item => normalize(item.display_name) === normalize(this.username)) || null;
            if (!presentation?.displayName) this.displayName = this.profile?.display_name || this.username;
            const matchingRecords = list.flatMap(([level]) => (level?.records || [])
                .filter(record => normalize(record.user) === normalize(this.username)));
            this.countryCode = presentation?.hideCountryFlag ? '' : (this.profile?.country_code || matchingRecords.find(record => record.countryCode)?.countryCode || '');
            const entries = [];
            list.forEach(([level], index) => {
                if (!level) return;
                for (const record of level.records || []) {
                    if (normalize(record.user) !== normalize(this.username)) continue;
                    const percent = Number(record.percent) || 0;
                    entries.push({
                        levelName: level.name, levelKey: level.path, rank: index + 1,
                        percent, points: score(index + 1, percent, Number(level.percentToQualify) || 100),
                        link: record.link || '', createdAt: record.createdAt || null,
                    });
                }
            });
            this.entries = entries.sort((a,b) => a.rank-b.rank || b.percent-a.percent);
            if (!this.entries.length) this.error = 'No current SNALIST records were found for this player.';
        } catch (error) {
            this.error = error.message || 'Could not load this player profile.';
        } finally { this.loading = false; }
    },
    methods: {
        countryFlagUrl, countryName,
        formatPoints(value) { return Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 3 }); },
        formatDate(value) { return value ? new Date(value).toLocaleDateString() : '—'; },
    },
    template: `
        <main class="qol-page"><section class="qol-shell">
            <p v-if="loading" class="qol-muted">Loading player profile...</p>
            <template v-else>
                <div class="qol-public-profile">
                    <div v-if="profile?.banner_url" class="snagd-profile-banner"><img :src="profile.banner_url" alt="Profile banner"></div>
                    <div class="qol-profile-hero">
                    <div class="snagd-profile-avatar-wrap"><img v-if="profile?.avatar_url" :src="profile.avatar_url" alt="" class="qol-profile-avatar"><span v-else class="qol-profile-avatar qol-avatar-fallback">{{ username.slice(0,1).toUpperCase() }}</span><img v-if="profile?.avatar_decoration_url" :src="profile.avatar_decoration_url" alt="" class="snagd-avatar-decoration"></div>
                    <div><span class="qol-eyebrow">SNALIST PLAYER PROFILE</span><h1>{{ displayName || profile?.display_name || username }}<span v-if="subscriberCount !== null"> | {{ subscriberCount.toLocaleString() }} SUBS</span><img v-if="countryCode" class="country-flag-image" :src="countryFlagUrl(countryCode)" :alt="countryName(countryCode)" :title="countryName(countryCode)"></h1><p>Public statistics calculated from currently listed records.</p><p v-if="profile?.bio" class="qol-player-bio">{{ profile.bio }}</p></div>
                    </div>
                </div>
                <p v-if="error" class="qol-muted">{{ error }}</p>
                <div class="qol-stat-grid">
                    <article><span>Total points</span><strong>{{ formatPoints(points) }}</strong></article>
                    <article><span>Victories</span><strong>{{ completions.length }}</strong></article>
                    <article><span>Progress records</span><strong>{{ progressCount }}</strong></article>
                    <article><span>Hardest completion</span><strong>{{ hardest ? '#' + hardest.rank : '—' }}</strong><small v-if="hardest">{{ hardest.levelName }}</small></article>
                </div>
                <div class="qol-section-heading"><h2>Records & completions</h2><span>{{ entries.length }} entries</span></div>
                <div v-if="entries.length" class="qol-table-wrap"><table class="qol-table">
                    <thead><tr><th>Level</th><th>Placement</th><th>Progress</th><th>Points</th><th>Submitted</th><th>Proof</th></tr></thead>
                    <tbody><tr v-for="record in entries" :key="record.levelKey + '-' + record.percent + '-' + record.link">
                        <td><router-link :to="'/level/' + record.levelKey">{{ record.levelName }}</router-link></td>
                        <td class="qol-number">#{{ record.rank }}</td><td>{{ record.percent }}%</td>
                        <td class="qol-number">{{ formatPoints(record.points) }}</td><td>{{ formatDate(record.createdAt) }}</td>
                        <td><a v-if="record.link" :href="record.link" target="_blank" rel="noopener">Watch ↗</a><span v-else>—</span></td>
                    </tr></tbody>
                </table></div>
            </template>
        </section></main>
    `,
};