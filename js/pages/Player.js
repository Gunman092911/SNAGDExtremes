import { fetchList } from '../content.js?v=global-player-identities-20261204';
import { supabase } from '../supabase.js?v=snagd-list-script-repair-20261130';
import { score } from '../score.js';
import { countryFlagUrl, countryName } from '../countries.js?v=country-ownership-display-fix-20261203';

const normalize = value => String(value || '').trim().toLowerCase();

const PLAYER_PRESENTATION = Object.freeze({
    rwandanrhubareb6: { canonicalUsername: 'rwandanrhubareb6', displayName: 'Flight', subscribers: 66, hideCountryFlag: true },
    flight: { canonicalUsername: 'rwandanrhubareb6', displayName: 'Flight', subscribers: 66, hideCountryFlag: true },
});

export default {
    data: () => ({
        username: '',
        displayName: '',
        subscriberCount: null,
        profile: null,
        countryCode: '',
        entries: [],
        verified: [],
        loading: true,
        error: '',
        loadRequestId: 0,
        avatarPreviewOpen: false,
    }),
    computed: {
        points() { return [...this.entries, ...this.verified].reduce((sum, record) => sum + record.points, 0); },
        verifiedCount() { return this.verified.length; },
        completions() { return this.entries.filter(record => record.percent >= 100); },
        hardest() { return this.completions.length ? [...this.completions].sort((a, b) => a.rank - b.rank)[0] : null; },
        progressCount() { return this.entries.filter(record => record.percent < 100).length; },
    },
    watch: {
        '$route.params.username': {
            handler(username) { this.loadPlayer(username); },
            immediate: true,
        },
    },
    methods: {
        countryFlagUrl,
        countryName,
        formatPoints(value) {
            return Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 3 });
        },
        formatDate(value) { return value ? new Date(value).toLocaleDateString() : '—'; },

        // This must live in Vue's methods option: the route watcher calls
        // this.loadPlayer() whenever a player profile is opened.
        async loadPlayer(requestedUsername = this.$route.params.username) {
            const requestId = ++this.loadRequestId;
            this.loading = true;
            this.error = '';
            this.entries = [];
            this.verified = [];
            this.profile = null;
            this.countryCode = '';

            const requestedName = String(requestedUsername || '').trim();
            const presentation = PLAYER_PRESENTATION[normalize(requestedName)] || null;
            this.username = presentation?.canonicalUsername || requestedName;
            this.displayName = presentation?.displayName || this.username;
            this.subscriberCount = presentation?.subscribers ?? null;

            try {
                if (!requestedName) throw new Error('No player was specified.');

                const [list, profileResult] = await Promise.all([
                    fetchList(),
                    supabase
                        .from('snagd_user_profiles')
                        .select('display_name, leaderboard_username, avatar_url, bio, country_code, banner_url, avatar_decoration_url'),
                ]);

                // A newer navigation may have started while these requests ran.
                if (requestId !== this.loadRequestId) return;
                if (!list) throw new Error('The public list could not be loaded.');
                if (profileResult.error) {
                    throw new Error('Public player profile could not be read: ' + profileResult.error.message);
                }

                const profileNames = new Set(
                    [requestedName, this.username, presentation?.displayName]
                        .map(normalize)
                        .filter(Boolean),
                );
                this.profile = (profileResult.data || []).find(profile =>
                    profileNames.has(normalize(profile.display_name)) || profileNames.has(normalize(profile.leaderboard_username)),
                ) || null;

                if (this.profile?.leaderboard_username) this.username = this.profile.leaderboard_username;
                this.displayName = this.profile?.display_name || presentation?.displayName || this.username;

                // Accounts can have a displayed name that differs from their
                // original/canonical list name. Match all known aliases.
                const playerNames = new Set([
                    requestedName,
                    this.username,
                    this.profile?.display_name,
                    this.profile?.leaderboard_username,
                    presentation?.displayName,
                ].map(normalize).filter(Boolean));

                const matchingRecords = list.flatMap(([level]) =>
                    (level?.records || []).filter(record => playerNames.has(normalize(record.user))),
                );
                this.countryCode = presentation?.hideCountryFlag
                    ? ''
                    : (this.profile?.country_code || matchingRecords.find(record => record.countryCode)?.countryCode || '');

                const entries = [];
                const verified = [];
                list.forEach(([level], index) => {
                    if (!level) return;
                    const rank = index + 1;
                    const minimumPercent = Number(level.percentToQualify) || 100;

                    // Verification points are also part of a player's
                    // leaderboard total, so show and count them on profiles.
                    if (playerNames.has(normalize(level.verifier))) {
                        verified.push({
                            levelName: level.name,
                            levelKey: level.path,
                            rank,
                            points: score(rank, 100, minimumPercent),
                            link: level.verification || '',
                        });
                    }

                    for (const record of level.records || []) {
                        if (!playerNames.has(normalize(record.user))) continue;
                        const percent = Number(record.percent) || 0;
                        entries.push({
                            levelName: level.name,
                            levelKey: level.path,
                            rank,
                            percent,
                            points: score(rank, percent, minimumPercent),
                            link: record.link || '',
                            createdAt: record.createdAt || null,
                        });
                    }
                });

                if (requestId !== this.loadRequestId) return;
                this.entries = entries.sort((a, b) => a.rank - b.rank || b.percent - a.percent);
                this.verified = verified.sort((a, b) => a.rank - b.rank);
                if (!this.entries.length && !this.verified.length) {
                    this.error = 'No current SNALIST records or verified levels were found for this player.';
                }
            } catch (error) {
                if (requestId === this.loadRequestId) {
                    this.error = error.message || 'Could not load this player profile.';
                }
            } finally {
                if (requestId === this.loadRequestId) this.loading = false;
            }
        },
    },
    template: `
        <main class="qol-page"><section class="qol-shell">
            <p v-if="loading" class="qol-muted">Loading player profile...</p>
            <template v-else>
                <div class="qol-public-profile">
                    <div v-if="profile?.banner_url" class="snagd-profile-banner"><img :src="profile.banner_url" alt="Profile banner"></div>
                    <div class="qol-profile-hero">
                    <button v-if="profile?.avatar_url" type="button" class="snagd-profile-avatar-preview" @click="avatarPreviewOpen = true" aria-label="View full profile picture"><img :src="profile.avatar_url" :alt="displayName"><img v-if="profile.avatar_decoration_url" class="snagd-profile-avatar-decoration" :src="profile.avatar_decoration_url" alt=""></button><PlayerIdentity v-else :username="username" :display-name="displayName" :profile="profile" size="large" :show-name="false" />
                    <div><span class="qol-eyebrow">SNALIST PLAYER PROFILE</span><h1>{{ displayName || profile?.display_name || username }}<span v-if="subscriberCount !== null"> | {{ subscriberCount.toLocaleString() }} SUBS</span><img v-if="countryCode" class="country-flag-image" :src="countryFlagUrl(countryCode)" :alt="countryName(countryCode)" :title="countryName(countryCode)"></h1><p>Public statistics calculated from currently listed records.</p><p v-if="profile?.bio" class="qol-player-bio">{{ profile.bio }}</p></div>
                    </div>
                </div>
                <div v-if="avatarPreviewOpen" class="snagd-avatar-lightbox" role="dialog" aria-modal="true" @click.self="avatarPreviewOpen = false"><button class="snagd-avatar-lightbox-close" type="button" aria-label="Close image preview" @click="avatarPreviewOpen = false">×</button><div class="snagd-avatar-lightbox-content"><img class="snagd-avatar-lightbox-image" :src="profile.avatar_url" :alt="displayName"><div class="snagd-avatar-lightbox-actions"><a :href="profile.avatar_url" target="_blank" rel="noopener" class="snagd-avatar-lightbox-action">Open original</a><a :href="profile.avatar_url" :download="username + '-avatar'" class="snagd-avatar-lightbox-action">Save image</a></div></div></div><p v-if="error" class="qol-muted">{{ error }}</p>
                <div class="qol-stat-grid">
                    <article><span>Total points</span><strong>{{ formatPoints(points) }}</strong></article>
                    <article><span>Victories</span><strong>{{ completions.length }}</strong></article>
                    <article><span>Progress records</span><strong>{{ progressCount }}</strong></article>
                    <article><span>Verified levels</span><strong>{{ verifiedCount }}</strong></article>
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
                <div v-if="verified.length" class="qol-section-heading"><h2>Verified levels</h2><span>{{ verified.length }} entries</span></div>
                <div v-if="verified.length" class="qol-table-wrap"><table class="qol-table">
                    <thead><tr><th>Level</th><th>Placement</th><th>Points</th><th>Verification</th></tr></thead>
                    <tbody><tr v-for="record in verified" :key="'verified-' + record.levelKey">
                        <td><router-link :to="'/level/' + record.levelKey">{{ record.levelName }}</router-link></td>
                        <td class="qol-number">#{{ record.rank }}</td>
                        <td class="qol-number">{{ formatPoints(record.points) }}</td>
                        <td><a v-if="record.link" :href="record.link" target="_blank" rel="noopener">Watch ↗</a><span v-else>—</span></td>
                    </tr></tbody>
                </table></div>
            </template>
        </section></main>
    `,
};
