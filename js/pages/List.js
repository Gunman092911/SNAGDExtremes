import { store } from "../store.js?v=snagd-theme-switch-20261202";
import { supabase } from "../supabase.js?v=snagd-list-script-repair-20261130";
import { embed } from "../util.js";
import { score } from "../score.js";
import { fetchEditors, fetchList } from "../content.js?v=global-player-identities-20261204";
import { countryFlagUrl, countryName } from "../countries.js?v=country-ownership-display-fix-20261203";

import Spinner from "../components/Spinner.js";
import LevelAuthors from "../components/List/LevelAuthors.js?v=global-player-identities-20261204";

const readStoredArray = key => {
    try {
        const value = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
};

const roleIconMap = {
    owner: "crown",
    admin: "user-gear",
    helper: "user-shield",
    dev: "code",
    trial: "user-lock",
};

export default {
    components: { Spinner, LevelAuthors },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <section class="list-tools" aria-label="Search and filter levels">
                    <label class="level-search">
                        <svg class="level-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
                        <input v-model.trim="searchQuery" type="search" aria-label="Search by level name, creator, verifier, or publisher" placeholder="Search levels, creators, or verifiers..." />
                        <button v-if="searchQuery" class="search-clear" type="button" aria-label="Clear search" @click="searchQuery = ''"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg></button>
                    </label>
                    <div class="list-tools-actions">
                        <button type="button" class="qol-inline-button" @click="showAdvancedFilters = !showAdvancedFilters">{{ showAdvancedFilters ? 'Hide filters' : 'Filters' }}</button>
                        <router-link class="qol-inline-button" to="/records">Records</router-link>
                        <router-link class="qol-inline-button" to="/players">Players</router-link>
                    </div>
                    <div v-if="showAdvancedFilters" class="list-advanced-filters">
                        <label>Placement<select v-model="placementFilter"><option value="all">All placements</option><option value="main">Main · #1–75</option><option value="legacy">Legacy · #76+</option></select></label>
                        <label>External ranking<select v-model="rankingFilter"><option value="all">All levels</option><option value="ranked">Ranked on AREDL or IDL</option><option value="aredl">AREDL ranked</option><option value="idl">IDL ranked</option><option value="unranked">Unranked on both</option></select></label>
                        <label>Victors<select v-model="victoryFilter"><option value="all">All levels</option><option value="with">Has a victor</option><option value="without">No victors yet</option></select></label>
                    </div>
                    <div v-if="recentlyViewedLevels.length" class="list-recently-viewed">
                        <span>Recently viewed</span>
                        <button v-for="item in recentlyViewedLevels" :key="item.path" type="button" @click="setSelected(item.index)">{{ item.name }}</button>
                    </div>
                    <div v-if="recentChanges.length" class="list-recent-changes">
                        <span>Recently updated</span>
                        <router-link v-for="item in recentChanges.slice(0,3)" :key="item.id" :to="'/level/' + item.level_key">{{ item.level_name }} · {{ item.event_type === 'added' ? 'added' : item.event_type === 'removed' ? 'removed' : 'moved' }}</router-link>
                        <router-link to="/changelog">All updates <svg class="external-link-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3H3v10h10v-3M8 2h6v6m0-6L7 9"/></svg></router-link>
                    </div>
                </section>
                <table class="list" v-if="list">
                    <tr v-for="item in visibleList" :key="item.level?.path || item.index">
                        <td class="rank">
                            <p v-if="item.index + 1 <= 75" class="type-label-lg">#{{ item.index + 1 }}</p>
                            <p v-else class="type-label-lg">Legacy</p>
                        </td>
                        <td class="level" :class="{ 'active': selected == item.index, 'error': !item.level }">
                            <button @click="setSelected(item.index)">
                                <span class="type-label-lg">{{ item.level?.name || 'Unable to load level' }}</span>
                                <small v-if="item.level?.path === 'aquaticauroras' || item.level?.aredlRank" class="aredl-rank-badge">{{ item.level?.path === 'aquaticauroras' ? 'free demon' : 'AREDL #' + item.level.aredlRank }}</small>
                                <small v-if="item.level?.idlRank" class="idl-rank-badge">IDL {{ item.level.idlTier }} #{{ item.level.idlRank }}</small>
                            </button>
                            <button v-if="item.level" class="favorite-toggle" type="button" :class="{ saved: favorites.includes(item.level.path) }" @click.stop="toggleFavorite(item.level.path)" :aria-label="favorites.includes(item.level.path) ? 'Remove favorite' : 'Add favorite'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9L12 3Z"/></svg></button>
                        </td>
                    </tr>
                </table>
                <p v-if="list && visibleList.length === 0" class="no-level-results">No levels match your search or filters.</p>
            </div>
            <div class="level-container" :style="levelBackgroundStyle">
                <div class="level-background-image" aria-hidden="true"></div>
                <div class="level" v-if="level" :key="level.path">
                    <div class="level-heading"><h1>{{ level.name }}</h1><div class="level-heading-actions"><button type="button" class="qol-inline-button" @click="copyLevelLink">Copy link</button><button type="button" class="qol-inline-button" @click="goCompare">Compare</button></div></div>
                    <p v-if="copyFeedback" class="qol-copy-feedback">{{ copyFeedback }}</p>
                    <div v-if="level.path === 'aquaticauroras' || level.aredlRank || level.idlRank" class="aredl-placement-badges">
                        <span v-if="level.path === 'aquaticauroras' || level.aredlRank" class="aredl-rank-badge">{{ level.path === 'aquaticauroras' ? 'free demon' : 'AREDL #' + level.aredlRank }}</span>
                        <span v-if="level.idlRank" class="idl-rank-badge">IDL {{ level.idlTier }} #{{ level.idlRank }}</span>
                    </div>
                    <section v-if="isAquaticAuroras" class="aquatic-chaos-card" aria-label="Aquatic Auroras special announcement">
                        <div class="aquatic-chaos-topline"><span class="aquatic-chaos-eyebrow">✦ THE SHEPSTER MEMORIAL SECTION ✦</span><span class="aquatic-chaos-badge">OWNER'S FAVORITE</span></div>
                        <h2>Dedicated to Shepster</h2>
                        <p class="aquatic-chaos-dedication">A level that will live rent-free in the placement discussion forever.</p>
                        <div class="aquatic-chaos-stats">
                            <div><strong>∞</strong><span>Days since Shepster moved it</span></div>
                            <div><strong>#1</strong><span>In Shepster's totally unofficial personal ranking</span></div>
                        </div>
                        <p class="aquatic-chaos-footnote">SHEPSTER APPROVED™ — approval not actually confirmed.</p>
                        <div class="aquatic-difficulty-verdict" aria-label="Unofficial joke difficulty verdict">
                            <span class="aquatic-chaos-eyebrow">THE TOTALLY UNBIASED DIFFICULTY COUNCIL</span>
                            <strong>AQUATIC AURORAS &lt; ARCTIC LIGHTS</strong>
                            <span class="aquatic-difficulty-stamp">CASE CLOSED. NO APPEALS.</span>
                            <p>According to absolutely nobody qualified, Aquatic Auroras is easier than Arctic Lights. The council has reviewed zero evidence and remains extremely confident.</p>
                            <small>PARODY CLAIM — not an actual SNAGD difficulty verdict. Arctic Lights is not being re-ranked.</small>
                        </div>
                    </section>
                    <div v-if="isAquaticAuroras" class="aquatic-eternal-notice" role="status">
                        <span aria-hidden="true">🔒</span>
                        <span><strong>Aquatic Auroras remains safely at the bottom.</strong> Thank you for your understanding.</span>
                    </div>
                    <LevelAuthors :author="level.author" :creators="level.creators" :verifier="level.verifier" :publisher="level.publisher" :profile-map="level.playerProfiles || {}"></LevelAuthors>
                    <iframe class="video" id="videoframe" :src="video" frameborder="0"></iframe>
                    <ul class="stats">
                        <li>
                            <div class="type-title-sm">Points when completed</div>
                            <p>{{ score(selected + 1, 100, level.percentToQualify) }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">ID</div>
                            <p>{{ level.id }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">Password</div>
                            <p>{{ level.password || 'Free to Copy' }}</p>
                        </li>
                    </ul>
                    <section class="level-statistics"><div><strong>{{ level.records?.length || 0 }}</strong><span>Total records</span></div><div><strong>{{ level.records?.filter(record => Number(record.percent) === 100).length || 0 }}</strong><span>Victors</span></div><div><strong>{{ level.records?.filter(record => Number(record.percent) < 100).length || 0 }}</strong><span>Progress</span></div></section>
                    <p v-if="level.updatedAt || level.updated_at || level.lastUpdated" class="level-updated">Information updated {{ formatUpdated(level.updatedAt || level.updated_at || level.lastUpdated) }}</p>
                    <section class="placement-history">
                        <div class="placement-history-heading"><h2>Placement History</h2><span>{{ placementHistory.length }} events</span></div>
                        <p v-if="placementHistoryLoading" class="placement-history-empty">Loading placement history...</p>
                        <p v-else-if="!placementHistory.length" class="placement-history-empty">No placement history has been recorded for this level yet.</p>
                        <ol v-else class="placement-history-list">
                            <li v-for="event in placementHistory" :key="event.id" class="placement-history-item">
                                <div class="placement-history-topline"><strong>{{ formatHistoryDate(event.changed_at) }}</strong><span class="placement-history-position">{{ historyPosition(event) }}</span></div>
                                <p>{{ historyTitle(event) }}</p>
                                <small v-if="event.reason">{{ event.reason }}</small>
                            </li>
                        </ol>
                    </section>
                    <div class="qol-record-toolbar">
                        <h2>Records</h2>
                        <label class="qol-record-search"><svg class="level-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><input v-model.trim="recordSearch" type="search" placeholder="Find a player..." aria-label="Filter records by player"></label>
                        <select v-model="recordFilter" aria-label="Filter record type"><option value="all">All records</option><option value="victories">Victories only</option><option value="progress">Progress only</option></select>
                    </div>
                    <p v-if="selected + 1 <= 75"><strong>{{ level.percentToQualify }}%</strong> or better to qualify</p>
                    <p v-else>This level is in the Legacy section and does not accept new records.</p>
                    <table class="records interactive-records">
                        <thead><tr>
                            <th><button type="button" @click="sortRecords('percent')">Progress / points {{ recordSortKey === 'percent' ? (recordSortDirection === 'asc' ? '↑' : '↓') : '↕' }}</button></th>
                            <th><button type="button" @click="sortRecords('id')">Player ID {{ recordSortKey === 'id' ? (recordSortDirection === 'asc' ? '↑' : '↓') : '↕' }}</button></th>
                            <th><button type="button" @click="sortRecords('user')">Player {{ recordSortKey === 'user' ? (recordSortDirection === 'asc' ? '↑' : '↓') : '↕' }}</button></th>
                            <th>Proof</th><th><button type="button" @click="sortRecords('date')">Submitted {{ recordSortKey === 'date' ? (recordSortDirection === 'asc' ? '↑' : '↓') : '↕' }}</button></th><th>Details</th>
                        </tr></thead>
                        <tbody>
                            <template v-for="record in sortedRecords" :key="recordKey(record)">
                                <tr class="record">
                                    <td class="percent"><strong>{{ record.percent }}%</strong><small>{{ score(selected + 1, record.percent, level.percentToQualify) }} pts</small></td>
                                    <td class="record-id">{{ record.playerId || record.player_id || record.accountId || record.account_id || '—' }}</td>
                                    <td class="user">
                                        <PlayerIdentity :username="record.user" :display-name="record.displayName" :avatar-url="record.avatarUrl" :avatar-decoration-url="record.avatarDecorationUrl" size="medium" />
                                        <img v-if="record.countryCode" class="country-flag-image" :src="countryFlagUrl(record.countryCode)" :alt="countryName(record.countryCode)" :title="countryName(record.countryCode)">
                                    </td>
                                    <td><a v-if="record.link" :href="record.link" target="_blank" rel="noopener noreferrer">Watch ↗</a><span v-else>—</span></td>
                                    <td>{{ formatDate(record.createdAt) }}</td>
                                    <td><button type="button" class="record-expand" @click="toggleRecordDetails(record)" :aria-expanded="expandedRecordKey === recordKey(record)">{{ expandedRecordKey === recordKey(record) ? 'Hide' : 'View' }}</button></td>
                                </tr>
                                <tr v-if="expandedRecordKey === recordKey(record)" class="record-expanded"><td colspan="6">
                                    <span v-if="record.hz">FPS: {{ record.hz }}</span><span v-if="record.mobile">Mobile player</span>
                                    <span v-if="record.device">Device: {{ record.device }}</span>
                                    <span v-if="!record.hz && !record.mobile && !record.device">No additional record details.</span>
                                </td></tr>
                            </template>
                        </tbody>
                    </table>
                </div>
                <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                    <p>(ノಠ益ಠ)ノ彡┻━┻</p>
                </div>
            </div>
            <div class="meta-container">
                <div class="meta">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                    <div class="og">
                        <p class="type-label-md">Website layout made by <a href="https://tsl.pages.dev/" target="_blank">TheShittyList</a></p>
                    </div>
                    <div v-if="welcomeName" class="sidebar-welcome">
                        <PlayerIdentity v-if="currentUserLeaderboardName" :username="currentUserLeaderboardName" :display-name="welcomeName" :avatar-url="currentUserAvatar" :avatar-decoration-url="currentUserAvatarDecoration" size="medium" />
                        <template v-else>
                            <img v-if="currentUserAvatar" :src="currentUserAvatar" class="welcome-profile-avatar" alt="Your profile picture" @error="currentUserAvatar = ''">
                            <span v-else class="sidebar-welcome-mark">✦</span>
                            <span>Welcome, <strong>{{ welcomeName }}</strong></span>
                        </template>
                    </div>
                    <template v-if="editors">
                        <div class="editors-heading">
                            <img v-if="siteAvatarUrl" :src="siteAvatarUrl" class="list-profile-avatar" alt="SNAGD list profile picture" @error="siteAvatarUrl = ''">
                            <div v-else class="list-profile-avatar list-profile-avatar-fallback">S</div>
                            <h3>List Editors</h3>
                        </div>
                        <ol class="editors">
                            <li v-for="editor in editors">
                                <img :src="\`./assets/\${roleIconMap[editor.role]}\${store.dark ? '-dark' : ''}.svg\`" :alt="editor.role">
                                <div class="editor-identity">
                                    <PlayerIdentity :username="editor.name" :profile="editor.profile" size="medium" />
                                    <a v-if="editor.link" class="editor-channel-link" target="_blank" rel="noopener" :href="editor.link">YouTube ↗</a>
                                </div>
                            </li>
                        </ol>
                    </template>
                    <h3>Submission Requirements</h3>
                    <p>Submit a public video of yourself completing the level in one continuous, uncut run. Accepted video platforms include YouTube, Twitch highlights, Vimeo, and Bilibili. Do not submit a regular Twitch VOD.</p>
                    <p><strong>Raw footage is required for every record.</strong> Include a shared Google Drive link to the original, unedited recording. Set its sharing access to “Anyone with the link”. YouTube links, private Drive links, compressed files, and livestreams are not valid raw footage.</p>
                    <p>The raw footage must be at least 30 FPS and have moderate-to-high video quality. It must include an audio track with isolated click sounds (microphone audio and nothing else). Barely audible clicks count as missing clicks and can result in rejection. Raw footage from livestreams, liveplays, or mobile devices is exempt from the isolated-click-track requirement, but isolated clicks are still recommended.</p>
                    <p>Do not skip the dropdown endscreen after completing the level. Skipping it can result in immediate rejection.</p>
                    <p>Complete the level on its currently accepted version. If you use a copy that is not already approved, including an LDM or bug-fixed copy, ask list staff before submitting it. Cosmetic edits to a level are not allowed without explicit staff approval.</p>
                    <p>Users of Mega Hack, Geode, and other mods or external programs may have additional requirements. Check the <a href="https://www.pointercrate.com/guidelines/miscellaneous/" target="_blank" rel="noopener">allowed mods and programs guidelines</a> before submitting.</p>
                    <p>For Geometry Dash versions before 2.2, the maximum allowed frame rate is 360 FPS and a readable in-game FPS counter must be enabled. There is no FPS cap for version 2.2 and newer.</p>
                    <p>If you record a liveplay (for example, with a phone camera), make sure the game screen is clearly visible. Two-player records must include a handcam showing both players’ inputs.</p>
                    <p>Only submit your own records. Joke submissions may result in your ability to submit records being removed. Staff may ask for extra proof or clarification before accepting a record.</p>
                    <p>These requirements are adapted from <a href="https://www.pointercrate.com/guidelines/index/" target="_blank" rel="noopener">Pointercrate’s player checklist</a> and <a href="https://www.pointercrate.com/guidelines/records/" target="_blank" rel="noopener">record submission rules</a>.</p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        list: [],
        editors: [],
        loading: true,
        selected: 0,
        searchQuery: '',
        showAdvancedFilters: false,
        placementFilter: 'all',
        rankingFilter: 'all',
        victoryFilter: 'all',
        recordSearch: '',
        recordFilter: 'all',
        recentChanges: [],
        favorites: readStoredArray('snagd-favorites'),
        recentlyViewed: readStoredArray('snagd-recent-levels'),
        recordSortKey: 'percent',
        recordSortDirection: 'desc',
        copyFeedback: '',
        expandedRecordKey: null,
        placementHistory: [],
        placementHistoryLoading: false,
        placementHistoryPath: '',
        errors: [],
        welcomeName: '',
        currentUserAvatar: '',
        currentUserAvatarDecoration: '',
        currentUserLeaderboardName: '',
        siteAvatarUrl: '',
        removedRecordsChannel: null,
        aredlRefreshInterval: null,
        idlRefreshInterval: null,
        roleIconMap,
        store
    }),
    watch: {
        visibleList(items) {
            if (items.length && !items.some(item => item.index === this.selected)) this.setSelected(items[0].index);
        },
        '$route.params.levelKey'(path) {
            if (!path || !this.list.length) return;
            const index = this.list.findIndex(([level]) => level?.path === path);
            if (index >= 0 && index !== this.selected) this.setSelected(index, false);
        },
    },
    computed: {
        level() {
            return this.list[this.selected]?.[0] || null;
        },
        isAquaticAuroras() {
            const key = String(this.level?.path || this.level?.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            return key === 'aquaticauroras';
        },
        sortedRecords() {
            const query = this.recordSearch.toLowerCase();
            const direction = this.recordSortDirection === 'asc' ? 1 : -1;
            const records = [...(this.level?.records || [])].filter(record => {
                if (this.recordFilter === 'victories' && Number(record.percent) < 100) return false;
                if (this.recordFilter === 'progress' && Number(record.percent) >= 100) return false;
                return !query || String(record.user || '').toLowerCase().includes(query);
            });
            return records.sort((a, b) => {
                const get = record => this.recordSortKey === 'percent' ? Number(record.percent) : this.recordSortKey === 'id' ? Number(record.playerId || record.player_id || record.accountId || record.account_id || 0) : this.recordSortKey === 'date' ? new Date(record.createdAt || 0).getTime() : String(record.user || '').toLowerCase();
                const av = get(a), bv = get(b);
                return (typeof av === 'string' ? av.localeCompare(bv) : av - bv) * direction;
            });
        },
        visibleList() {
            const query = this.searchQuery.toLowerCase();
            return this.list.map(([level, err], index) => ({ level, err, index })).filter(item => {
                const level = item.level;
                if (!level) return false;
                if (this.placementFilter === 'main' && (item.index + 1) > 75) return false;
                if (this.placementFilter === 'legacy' && (item.index + 1) <= 75) return false;
                const aredl = !!level.aredlRank;
                const idl = !!level.idlRank;
                if (this.rankingFilter === 'ranked' && !aredl && !idl) return false;
                if (this.rankingFilter === 'aredl' && !aredl) return false;
                if (this.rankingFilter === 'idl' && !idl) return false;
                if (this.rankingFilter === 'unranked' && (aredl || idl)) return false;
                const victors = (level.records || []).filter(record => Number(record.percent) >= 100).length;
                if (this.victoryFilter === 'with' && !victors) return false;
                if (this.victoryFilter === 'without' && victors) return false;
                if (!query) return true;
                const searchable = [
                    level.name,
                    level.author,
                    ...(Array.isArray(level.creators) ? level.creators : [level.creators || '']),
                    level.verifier,
                    level.publisher,
                ].join(' ').toLowerCase();
                return searchable.includes(query);
            });
        },
        recentlyViewedLevels() {
            return this.recentlyViewed.map(path => {
                const index = this.list.findIndex(([level]) => level?.path === path);
                const level = index >= 0 ? this.list[index][0] : null;
                return level ? { path, index, name: level.name } : null;
            }).filter(Boolean).slice(0, 5);
        },
        levelBackgroundStyle() {
            const url = this.level?.background_image || this.youtubeThumbnail(this.level?.verification);
            return url ? { '--level-background-image': 'url("' + url.replace(/["\\\\]/g, '') + '")' } : {};
        },
        video() {
            if (!this.level.showcase) {
                return embed(this.level.verification);
            }

            return embed(
                this.toggledShowcase
                    ? this.level.showcase
                    : this.level.verification
            );
        },
    },
    async mounted() {
        // Hide loading spinner after the list data is ready.
        this.list = await fetchList();
        this.editors = await fetchEditors();
        const routeLevelKey = this.$route?.params?.levelKey;
        if (routeLevelKey && this.list) {
            const routeIndex = this.list.findIndex(([level]) => level?.path === routeLevelKey);
            if (routeIndex >= 0) this.selected = routeIndex;
        }
        const [{ data: sessionData }, { data: profileData, error: profileError }] = await Promise.all([
            supabase.auth.getSession(),
            supabase.from('snagd_site_profile').select('avatar_url').eq('id', 1).maybeSingle(),
        ]);
        const signedInUser = sessionData?.session?.user;
        if (signedInUser) {
            const { data: personalProfile } = await supabase.from('snagd_user_profiles')
                .select('display_name, avatar_url, avatar_decoration_url, leaderboard_username').eq('user_id', signedInUser.id).maybeSingle();
            this.welcomeName = personalProfile?.display_name
                || signedInUser.user_metadata?.full_name
                || signedInUser.user_metadata?.name
                || signedInUser.email?.split('@')[0]
                || 'there';
            this.currentUserAvatar = personalProfile?.avatar_url || '';
            this.currentUserAvatarDecoration = personalProfile?.avatar_decoration_url || '';
            this.currentUserLeaderboardName = personalProfile?.leaderboard_username || '';
        }
        if (!profileError) this.siteAvatarUrl = profileData?.avatar_url || '';

        // Error handling
        if (!this.list) {
            this.errors = [
                "Failed to load list. Retry in a few minutes or notify list staff.",
            ];
        } else {
            this.errors.push(
                ...this.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => {
                        return `Failed to load level. (${err}.json)`;
                    })
            );
            if (!this.editors) {
                this.errors.push("Failed to load list editors.");
            }
        }

        this.loading = false;
        if (this.level?.path) this.setSelected(this.selected, false);
        window.addEventListener('keydown', this.onLevelKeydown);
        try {
            const { data: changes } = await supabase.from('snagd_placement_history')
                .select('id, level_key, level_name, event_type, changed_at')
                .order('changed_at', { ascending: false }).limit(5);
            this.recentChanges = changes || [];
        } catch (error) { console.warn('Could not load recent list changes:', error); }

        // Refresh AREDL placements on load and every 15 minutes.
        await Promise.all([this.refreshAredlRanks(), this.refreshIdlRanks()]);
        this.aredlRefreshInterval = setInterval(() => this.refreshAredlRanks(), 15 * 60 * 1000);
        this.idlRefreshInterval = setInterval(() => this.refreshIdlRanks(), 15 * 60 * 1000);

        // Keep every already-open public list synchronized with staff removals.
        this.removedRecordsChannel = supabase
            .channel('public-list-removed-records')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'snagd_removed_records',
            }, async () => {
                const selectedPath = this.level?.path;
                const updatedList = await fetchList();
                if (!updatedList) return;
                this.list = updatedList;
                const newSelectedIndex = updatedList.findIndex(([level]) => level?.path === selectedPath);
                this.selected = newSelectedIndex >= 0 ? newSelectedIndex : 0;
            })
            .subscribe();
    },
    beforeUnmount() {
        window.removeEventListener('keydown', this.onLevelKeydown);
        if (this.aredlRefreshInterval) {
            clearInterval(this.aredlRefreshInterval);
            this.aredlRefreshInterval = null;
        }
        if (this.idlRefreshInterval) {
            clearInterval(this.idlRefreshInterval);
            this.idlRefreshInterval = null;
        }
        if (this.removedRecordsChannel) {
            supabase.removeChannel(this.removedRecordsChannel);
            this.removedRecordsChannel = null;
        }
    },
    methods: {
        countryFlagUrl, countryName,
        async refreshAredlRanks() {
            try {
                const response = await fetch('https://api.aredl.net/v2/api/aredl/levels', {
                    headers: { Accept: 'application/json' },
                });
                if (!response.ok) throw new Error('AREDL API returned ' + response.status);
                const payload = await response.json();
                const aredlLevels = Array.isArray(payload)
                    ? payload
                    : (payload.data || payload.levels || payload.items || payload.results || []);
                if (!Array.isArray(aredlLevels) || aredlLevels.length === 0) {
                    throw new Error('AREDL API returned an unexpected or empty level list');
                }

                const rankById = new Map();
                const rankByName = new Map();
                const normalizeName = value => String(value || '')
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, '');

                for (const item of aredlLevels) {
                    // AREDL's "id" is its internal UUID; "level_id" is the Geometry Dash ID.
                    const gameId = item.level_id ?? item.gd_level_id ?? item.gd_id ?? item.levelId ?? item.id;
                    const rank = Number(item.position ?? item.rank ?? item.placement);
                    if (!Number.isFinite(rank) || rank <= 0) continue;

                    if (gameId !== null && gameId !== undefined) {
                        rankById.set(String(gameId), rank);
                    }
                    const name = normalizeName(item.name ?? item.title ?? item.level_name);
                    if (name) rankByName.set(name, rank);
                }

                let matched = 0;
                this.list = this.list.map(([level, err]) => {
                    if (!level) return [level, err];
                    const byId = rankById.get(String(level.id));
                    const byName = rankByName.get(normalizeName(level.name));
                    const rank = byId ?? byName ?? null;
                    if (rank !== null) matched++;
                    return [{ ...level, aredlRank: rank }, err];
                });
                console.info('AREDL placements loaded:', matched, 'of', this.list.length, 'SNAGD levels matched.');
            } catch (error) {
                console.warn('Could not refresh AREDL placements:', error);
            }
        },
        async refreshIdlRanks() {
            try {
                // Prefer our same-origin snapshot, refreshed automatically by GitHub Actions.
                let response = await fetch('./data/idl-levels.json', { cache: 'no-cache' });
                if (!response.ok) {
                    // Fallback keeps the feature usable if the scheduled snapshot is not available yet.
                    response = await fetch('https://insanedemonlist.com/api/levels', {
                        headers: { Accept: 'application/json' },
                        cache: 'no-cache',
                    });
                }
                if (!response.ok) throw new Error('IDL data returned ' + response.status);
                const payload = await response.json();
                const idlLevels = Array.isArray(payload)
                    ? payload
                    : (payload.data || payload.levels || payload.items || payload.results || []);
                if (!Array.isArray(idlLevels) || idlLevels.length === 0) {
                    throw new Error('IDL API returned an unexpected or empty level list');
                }

                const normalizeName = value => String(value || '')
                    .toLowerCase()
                    .replace(/\([^)]*\)/g, ' ')
                    .replace(/[^a-z0-9]/g, '');
                const rankByName = new Map();
                for (const item of idlLevels) {
                    const rank = Number(item.position ?? item.rank ?? item.placement);
                    const name = normalizeName(item.name ?? item.title ?? item.level_name);
                    if (name && Number.isFinite(rank) && rank > 0) {
                        rankByName.set(name, rank);
                    }
                }

                let matched = 0;
                this.list = this.list.map(([level, err]) => {
                    if (!level) return [level, err];
                    const rank = rankByName.get(normalizeName(level.name)) ?? null;
                    if (rank !== null) matched++;
                    const idlTier = rank === null
                        ? null
                        : rank <= 75 ? 'Main'
                        : rank <= 150 ? 'Extended'
                        : 'Legacy';
                    return [{ ...level, idlRank: rank, idlTier }, err];
                });
                console.info('IDL placements loaded:', matched, 'of', this.list.length, 'SNAGD levels matched.');
            } catch (error) {
                console.warn('Could not refresh IDL placements:', error);
            }
        },
        setSelected(index, navigate = true) {
            if (!this.list[index]?.[0]) return;
            this.selected = index;
            const path = this.list[index][0].path;
            if (path !== this.placementHistoryPath) this.loadPlacementHistory(path);
            this.recentlyViewed = [path, ...this.recentlyViewed.filter(item => item !== path)].slice(0, 8);
            localStorage.setItem('snagd-recent-levels', JSON.stringify(this.recentlyViewed));
            if (navigate && (this.$route.name !== 'level' || this.$route.params.levelKey !== path)) {
                this.$router.replace({ name: 'level', params: { levelKey: path } }).catch(() => {});
            }
        },
        async copyLevelLink() {
            if (!this.level?.path) return;
            const url = window.location.origin + window.location.pathname + '#/level/' + encodeURIComponent(this.level.path);
            try {
                await navigator.clipboard.writeText(url);
                this.copyFeedback = 'Level link copied to clipboard.';
            } catch { this.copyFeedback = 'Copy this link: ' + url; }
        },
        goCompare() {
            if (this.level?.path) this.$router.push({ name: 'compare', query: { first: this.level.path } });
        },
        onLevelKeydown(event) {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            const target = event.target;
            if (target && (['INPUT','TEXTAREA','SELECT','BUTTON'].includes(target.tagName) || target.isContentEditable)) return;
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            const items = this.visibleList;
            if (!items.length) return;
            const current = items.findIndex(item => item.index === this.selected);
            const next = Math.max(0, Math.min(items.length - 1, (current < 0 ? 0 : current) + (event.key === 'ArrowDown' ? 1 : -1)));
            if (items[next]) {
                event.preventDefault();
                this.setSelected(items[next].index);
            }
        },
        formatDate(value) {
            if (!value) return '—';
            const date = new Date(value);
            return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
        },
        toggleFavorite(path) {
            this.favorites = this.favorites.includes(path) ? this.favorites.filter(item => item !== path) : [...this.favorites, path];
            localStorage.setItem('snagd-favorites', JSON.stringify(this.favorites));
        },
        async loadPlacementHistory(levelPath) {
            this.placementHistoryPath = levelPath;
            this.placementHistory = [];
            this.placementHistoryLoading = true;
            try {
                const { data, error } = await supabase
                    .from('snagd_placement_history')
                    .select('id, level_name, event_type, previous_rank, new_rank, reason, changed_at')
                    .eq('level_key', levelPath)
                    .order('changed_at', { ascending: false });
                if (error) throw error;
                if (this.placementHistoryPath === levelPath) this.placementHistory = data || [];
            } catch (error) {
                console.warn('Could not load placement history:', error.message);
            } finally {
                if (this.placementHistoryPath === levelPath) this.placementHistoryLoading = false;
            }
        },
        historyTitle(event) {
            if (event.event_type === 'added') return 'First placement on the list';
            if (event.event_type === 'removed') return 'Removed from the list';
            if (event.previous_rank == null) return 'Added to the list';
            return 'Placement changed';
        },
        historyPosition(event) {
            if (event.event_type === 'removed') return event.previous_rank ? 'Was #' + event.previous_rank : 'Removed';
            if (event.previous_rank == null) return event.new_rank ? 'Placed #' + event.new_rank : 'Added';
            return '#' + event.previous_rank + ' → #' + event.new_rank;
        },
        formatHistoryDate(value) {
            const date = new Date(value);
            return Number.isNaN(date.getTime()) ? value : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
        },
        formatUpdated(value) {
            const date = new Date(value);
            return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
        },
        recordKey(record) {
            return JSON.stringify([record.user || '', record.link || '', record.percent || 0, record.hz || 0]);
        },
        toggleRecordDetails(record) {
            const key = this.recordKey(record);
            this.expandedRecordKey = this.expandedRecordKey === key ? null : key;
        },
        sortRecords(key) {
            if (this.recordSortKey === key) this.recordSortDirection = this.recordSortDirection === 'asc' ? 'desc' : 'asc';
            else { this.recordSortKey = key; this.recordSortDirection = key === 'user' ? 'asc' : 'desc'; }
        },
        youtubeThumbnail(url) {
            if (!url) return '';
            try {
                const parsed = new URL(url);
                let id = '';
                if (parsed.hostname.includes('youtu.be')) id = parsed.pathname.slice(1);
                else if (parsed.hostname.includes('youtube.com')) id = parsed.searchParams.get('v') || '';
                return id ? 'https://img.youtube.com/vi/' + id + '/hqdefault.jpg' : '';
            } catch { return ''; }
        },
        embed,
        score,
    },
};
