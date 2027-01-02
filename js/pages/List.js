import { store } from "../store.js?v=ui-opacity-all-surfaces-20261211";
import { supabase } from "../supabase.js?v=supabase-singleton-20261205";
import { embed, getMedalEmbedUrl } from "../util.js?v=medal-clips-20261206";
import { scoreForLevel } from "../score.js?v=aredl-points-interpolation-20270102";
import { fetchEditors, fetchList, normalizeLevelPath } from "../content.js?v=aredl-points-interpolation-20270102";
import { countryFlagUrl, countryName } from "../countries.js?v=country-ownership-display-fix-20261203";

import Spinner from "../components/Spinner.js";
import LevelAuthors from "../components/List/LevelAuthors.js?v=hide-initial-avatars-20261228";

const readStoredFilters = () => { if (!store.rememberListFilters) return {}; try { const v = JSON.parse(localStorage.getItem('snalist-list-filters') || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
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
        <main v-if="loading" class="page-list-loading" role="status" aria-live="polite" aria-busy="true">
            <Spinner></Spinner>
            <p>Loading SNALIST levels…</p>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <section class="list-tools" aria-label="Search and filter levels">
                    <label class="level-search" style="position: relative !important; display: block !important; width: 100% !important; height: 2.9rem !important; min-height: 2.9rem !important; padding: 0 !important; overflow: hidden !important; box-shadow: none !important; -webkit-box-shadow: none !important;">
                        <svg class="level-search-icon" style="position: absolute !important; left: .85rem !important; top: 50% !important; z-index: 2 !important; width: 1.15rem !important; height: 1.15rem !important; margin: 0 !important; transform: translateY(-50%) !important; pointer-events: none !important;" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
                        <input v-model.trim="searchQuery" type="search" aria-label="Search by level name, creator, verifier, or publisher" placeholder="Search levels, creators, or verifiers..." style="position: absolute !important; z-index: 1 !important; top: 0 !important; right: 2.65rem !important; bottom: 0 !important; left: 2.65rem !important; display: block !important; width: auto !important; height: 100% !important; min-width: 0 !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; outline: none !important; background: transparent !important; box-shadow: none !important; -webkit-box-shadow: none !important; line-height: normal !important; text-align: center !important; text-indent: 0 !important; appearance: none !important; -webkit-appearance: none !important;" />
                        <button v-if="searchQuery" class="search-clear" style="position: absolute !important; z-index: 3 !important; top: 50% !important; right: .5rem !important; display: grid !important; place-items: center !important; width: 1.75rem !important; height: 1.75rem !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; transform: translateY(-50%) !important; border: 0 !important; background: transparent !important; box-shadow: none !important;" type="button aria-label="Clear search" @click="searchQuery = ''"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg></button>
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
                    <details v-if="recentlyViewedLevels.length || recentChanges.length" class="list-recent-activity">
                        <summary>Recent activity</summary>
<div v-if="recentlyViewedLevels.length" class="list-recently-viewed">
                        <span>Recently viewed</span>
                        <button v-for="item in recentlyViewedLevels" :key="item.path" type="button" @click="setSelected(item.index)">{{ item.name }}</button>
                    </div>
                    <div v-if="recentChanges.length" class="list-recent-changes">
                        <span>Recently updated</span>
                        <router-link v-for="item in recentChanges.slice(0,3)" :key="item.id" :to="'/level/' + item.level_key">{{ item.level_name }} · {{ item.event_type === 'added' ? 'added' : item.event_type === 'removed' ? 'removed' : 'moved' }}</router-link>
                        <router-link to="/changelog">All updates <svg class="external-link-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3H3v10h10v-3M8 2h6v6m0-6L7 9"/></svg></router-link>
                    </div>
                    </details>
                </section>
                <table class="list" v-if="list">
                    <tr v-for="item in visibleList" :key="item.level?.path || item.index">
                        <td class="rank">
                            <p v-if="item.index + 1 <= 75" class="type-label-lg">#{{ item.index + 1 }}</p>
                            <p v-else class="type-label-lg">Legacy</p>
                        </td>
                        <td class="level" :class="{ 'active': selected == item.index, 'error': !item.level }">
                            <button @click="setSelected(item.index)" style="box-shadow: none !important; -webkit-box-shadow: none !important; filter: none !important; -webkit-filter: none !important; border: 0 !important; outline: none !important; text-shadow: none !important;">
                                <span class="type-label-lg">{{ item.level?.name || 'Unable to load level' }}</span>
                                <small v-if="item.level?.scorePointsSource === 'aredl'" class="aredl-rank-badge" title="Official AREDL placement and completion points">AREDL #{{ item.level.aredlRank }} · {{ Number(item.level.scorePoints).toFixed(1) }} pts</small>
                                <small v-else-if="item.level?.scorePointsSource === 'estimated'" class="aredl-rank-badge" title="Estimated from nearby official AREDL point values using SNALIST placement">Est. {{ Number(item.level.scorePoints).toFixed(1) }} pts</small>
                                <small v-else-if="item.level?.aredlRank" class="aredl-rank-badge">AREDL #{{ item.level.aredlRank }}</small>
                                <small v-if="item.level?.idlRank" class="idl-rank-badge">IDL {{ item.level.idlTier }} #{{ item.level.idlRank }}</small>
                            </button>
                            <button v-if="item.level" class="favorite-toggle" type="button" :class="{ saved: favorites.includes(item.level.path) }" @click.stop="toggleFavorite(item.level.path)" :aria-label="favorites.includes(item.level.path) ? 'Remove favorite' : 'Add favorite'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9L12 3Z"/></svg></button>
                        </td>
                    </tr>
                </table>
                <p v-if="list && visibleList.length === 0" class="no-level-results" role="status" aria-live="polite">No levels match your search or filters. Try clearing a filter or changing your search.</p>
            </div>
            <div class="level-container" :style="levelBackgroundStyle">
                <div class="level-background-image" aria-hidden="true"></div>
                <div class="level" v-if="level" :key="level.path">
                    <div class="level-heading"><div class="level-title-group"><h1>{{ level.name }}</h1><small v-if="level.path === 'slaghterhose' || level.name === 'Slaughterhouse'" class="snalist-level-note">gg arranged i love you bro</small></div><div class="level-heading-actions"><button type="button" class="qol-inline-button" @click="copyLevelLink">Copy link</button><button type="button" class="qol-inline-button" @click="goCompare">Compare</button></div></div>
                    <p v-if="copyFeedback" class="qol-copy-feedback">{{ copyFeedback }}</p>
                    <div v-if="level.aredlRank || level.idlRank" class="aredl-placement-badges">
                        <span v-if="level.scorePointsSource === 'aredl'" class="aredl-rank-badge" title="Official AREDL placement and completion points">AREDL #{{ level.aredlRank }} · {{ Number(level.scorePoints).toFixed(1) }} pts</span>
                        <span v-else-if="level.scorePointsSource === 'estimated'" class="aredl-rank-badge" title="Estimated from nearby official AREDL point values using SNALIST placement">Estimated · {{ Number(level.scorePoints).toFixed(1) }} pts</span>
                        <span v-else-if="level.aredlRank" class="aredl-rank-badge">AREDL #{{ level.aredlRank }}</span>
                        <span v-if="level.idlRank" class="idl-rank-badge">IDL {{ level.idlTier }} #{{ level.idlRank }}</span>
                    </div>
                    <LevelAuthors :author="level.author" :creators="level.creators" :verifier="level.verifier" :publisher="level.publisher" :profile-map="level.playerProfiles || {}"></LevelAuthors>
                    <iframe class="video" id="videoframe" :src="video" title="Level verification video" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin" frameborder="0"></iframe>
                    <ul class="stats">
                        <li>
                            <div class="type-title-sm">{{ level.aredlPoints ? 'AREDL completion points' : 'Points when completed' }}</div>
                            <p>{{ scoreForLevel(level, selected + 1, 100, level.percentToQualify) }}</p>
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
                                    <td class="percent"><strong>{{ record.percent }}%</strong><small>{{ scoreForLevel(level, selected + 1, record.percent, level.percentToQualify) }} pts</small></td>
                                    <td class="record-id">{{ record.playerId || record.player_id || record.accountId || record.account_id || '—' }}</td>
                                    <td class="user">
                                        <PlayerIdentity :username="record.user" :display-name="record.displayName" :avatar-url="record.avatarUrl" :avatar-decoration-url="record.avatarDecorationUrl" size="medium" />
                                        <img v-if="record.countryCode" class="country-flag-image" :src="countryFlagUrl(record.countryCode)" :alt="countryName(record.countryCode)" :title="countryName(record.countryCode)">
                                    </td>
                                    <td>
                                        <button v-if="getMedalEmbedUrl(record.link)" type="button" class="record-expand medal-play-button" @click="toggleRecordVideo(record)" :aria-expanded="playingRecordKey === recordKey(record)">{{ playingRecordKey === recordKey(record) ? 'Hide clip' : 'Play here' }}</button>
                                        <a v-else-if="record.link" :href="record.link" target="_blank" rel="noopener noreferrer">Watch ↗</a><span v-else>—</span>
                                    </td>
                                    <td>{{ formatDate(record.createdAt) }}</td>
                                    <td><button type="button" class="record-expand" @click="toggleRecordDetails(record)" :aria-expanded="expandedRecordKey === recordKey(record)">{{ expandedRecordKey === recordKey(record) ? 'Hide' : 'View' }}</button></td>
                                </tr>
                                <tr v-if="expandedRecordKey === recordKey(record)" class="record-expanded"><td colspan="6">
                                    <span v-if="record.hz">FPS: {{ record.hz }}</span><span v-if="record.mobile">Mobile player</span>
                                    <span v-if="record.device">Device: {{ record.device }}</span>
                                    <span v-if="!record.hz && !record.mobile && !record.device">No additional record details.</span>
                                </td></tr>
                                <tr v-if="playingRecordKey === recordKey(record) && getMedalEmbedUrl(record.link)" class="record-video-expanded"><td colspan="6">
                                    <div class="record-medal-player">
                                        <div class="record-medal-player-heading"><strong>Medal clip</strong><a :href="record.link" target="_blank" rel="noopener noreferrer">Open on Medal ↗</a></div>
                                        <iframe :src="getMedalEmbedUrl(record.link)" title="Medal record clip" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
                                    </div>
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
                    <div class="errors" v-show="errors.length > 0" role="alert" aria-live="assertive">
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
                                    <PlayerIdentity :username="editor.name" :profile="editor.profile" size="medium" :show-fallback-avatar="false" />
                                    <a v-if="editor.link" class="editor-channel-link" target="_blank" rel="noopener" :href="editor.link">YouTube ↗</a>
                                </div>
                            </li>
                        </ol>
                    </template>
                                        <section class="submission-rules" aria-labelledby="submission-rules-title">
                                        <div class="submission-rules-heading">
                                            <div>
                                                <span class="submission-kicker">BEFORE YOU SUBMIT</span>
                                                <h2 id="submission-rules-title">Submission requirements</h2>
                                                <p>Review the rules by topic. Open any section to read its requirements and important exceptions.</p>
                                            </div>
                                            <a href="https://aredl.net/guidelines" target="_blank" rel="noopener noreferrer">Full AREDL guidelines ↗</a>
                                        </div>
                                        <div class="submission-rules-list">
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">01</span><span class="submission-rule-topic">Clicks &amp; audio</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>Your completion video and any required raw footage must make every physical click clearly audible throughout the full completion. Clicks that are too quiet, masked by the song, or cut off by noise suppression can make a record unverifiable.</p>
                                                    <ul>
                                                        <li>Use microphone audio for clicks. Click sounds, clickbots, CPS counters, and input-display mods are not replacements for real click audio.</li>
                                                        <li>Noise gates and noise cancellation can remove quiet clicks. Test your recording and adjust your microphone or recording settings before submitting.</li>
                                                        <li>You may remove microphone audio from the public video only when you also provide the unedited audio in the required raw footage. Mention this in Additional Notes.</li>
                                                    </ul>
                                                    <p class="submission-rule-note">AREDL lists date-based exceptions for older completions and an exception for records already accepted on Pointercrate. Those exceptions do not automatically change SNALIST decisions; explain your situation in Additional Notes.</p>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">02</span><span class="submission-rule-topic">Public completion video</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>Every record needs a public video showing the actual completion. The video must let staff review the gameplay and completion screen.</p>
                                                    <p>AREDL currently lists these completion-video platforms: <strong>YouTube, Vimeo, Twitch, BiliBili, Medal, and Outplayed.</strong> Use a direct link that opens the video, not a channel or profile page.</p>
                                                    <ul>
                                                        <li>The video must remain accessible after acceptance. You may unlist a YouTube video, but staff must still be able to watch it. Deleting the public video can result in record removal.</li>
                                                        <li>Keep the entire relevant gameplay and endscreen visible. A webcam or overlay must not cover gameplay, the player icon, cheat indicators, or other important evidence.</li>
                                                        <li>Raw footage is a separate submission item and follows different upload requirements. Do not use a streaming-platform link as a substitute for downloadable raw footage when a raw file is required.</li>
                                                    </ul>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">03</span><span class="submission-rule-topic">Video format &amp; visibility</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <ul>
                                                        <li>Digitally recorded completion videos must be landscape (horizontal). A vertical upload needs complementary horizontal footage supplied under raw footage, following the raw-footage rules.</li>
                                                        <li>Do not upload a horizontal recording to a platform that crops or forces it into a vertical presentation unless you also provide the required horizontal raw footage.</li>
                                                        <li>Keep the game window, gameplay colors, player icon, and relevant indicators clear enough to review.</li>
                                                        <li>Liveplays (an external camera recording your screen) are allowed, but the screen and important details must be clearly visible. AREDL exempts liveplays from its digital-video orientation rule.</li>
                                                    </ul>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">04</span><span class="submission-rule-topic">Endscreen &amp; level stats</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>Your completion must show the level endscreen and the stats it awards, such as attempts, stars, orbs, jumps, and time.</p>
                                                    <ul>
                                                        <li>If you have completed the level before, state that it is a rebeat in Additional Notes.</li>
                                                        <li>AREDL recommends uncompleting a level before a rebeat, where possible, because an endscreen with no awarded stats can raise questions about whether a copy was used.</li>
                                                        <li>Do not crop or cover the endscreen information staff need to review.</li>
                                                    </ul>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">05</span><span class="submission-rule-topic">Cheat indicators</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>If a hack or mod used for the completion has a cheat indicator, the relevant indicator must be visible and show a clean completion. For AREDL, an endscreen indicator means the indicator shown in the endscreen dropdown; an indicator that only appears during gameplay is not a substitute.</p>
                                                    <ul>
                                                        <li>Show all applicable endscreen indicators clearly. If a tool has no endscreen indicator but does have an in-level indicator, keep that in-level indicator visible throughout the completion.</li>
                                                        <li>List every mod menu or hack menu used in Additional Notes.</li>
                                                        <li>AREDL's published exceptions include completions dated before July 2, 2023, indicators added to a mod after the completion date, and completions that did not use any mod with an indicator.</li>
                                                    </ul>
                                                    <p class="submission-rule-note">Do not hide the endscreen or place overlays over the indicator. If an exception applies, explain it and provide supporting context.</p>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">06</span><span class="submission-rule-topic">Game version &amp; framerate</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>Rules depend on the Geometry Dash version used for the completion. If you played on a version older than 2.2, AREDL requires the FPS counter to be visible and the framerate to stay at or below 360 FPS. This applies whether the framerate comes from the display's native refresh rate or an FPS/TPS bypass.</p>
                                                    <p>Completions on a GDPS follow the rules for the Geometry Dash version that the private server is based on. State the version or GDPS in Additional Notes if it is not obvious from the footage.</p>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">07</span><span class="submission-rule-topic">Mods, hacks &amp; tools</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>Do not use disallowed mods, hacks, bots, or tools that change the difficulty or provide an unfair advantage. Toggling hacks during an attempt to alter the difficulty is not allowed.</p>
                                                    <ul>
                                                        <li>Check the current <a href="https://docs.google.com/spreadsheets/d/1UpSH8wRfmM5NBBnCkXzV5kj2uWyoRjgMcBVBb3xIidc/edit" target="_blank" rel="noopener noreferrer">AREDL allowed mods and options sheet</a> before submitting. Some tools are allowed only with specific settings or restrictions.</li>
                                                        <li>Clickbots are not permitted as a replacement for physical clicks, even when real clicks are also recorded.</li>
                                                        <li>Physics Bypass is specifically disallowed by AREDL, including for records that have been accepted on Pointercrate.</li>
                                                        <li>List the names of any mod menus or relevant tools you used in Additional Notes.</li>
                                                    </ul>
                                                    <p class="submission-rule-note">The AREDL mod sheet is maintained separately from its written guidelines and can change. Check the linked sheet for the current status of a specific mod rather than relying on an old list of examples.</p>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">08</span><span class="submission-rule-topic">Raw footage &amp; isolated clicks</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>Under AREDL's current Classic rules, records for levels in the AREDL Top 400 require raw footage in addition to the public completion video. This threshold refers to the AREDL placement, not the SNALIST placement.</p>
                                                    <ul>
                                                        <li>Raw footage means the original, unedited recording from your recording software. It must include the full completion attempt and endscreen and must be at least 30 FPS.</li>
                                                        <li>Your microphone/click audio must be on a separate, isolated audio track containing only the microphone audio.</li>
                                                        <li>Upload the original file somewhere staff can download it, such as Google Drive or an equivalent file-sharing service. The link must be accessible to anyone with the link and must not expire. YouTube is not suitable for downloadable multi-track raw footage.</li>
                                                        <li>A public YouTube or Twitch livestream VOD with live chat replay may count as raw footage under AREDL's rules, although a downloadable file is preferred.</li>
                                                        <li>Raw footage may be deleted after the record has been reviewed; the public completion video may not.</li>
                                                    </ul>
                                                    <p class="submission-rule-note">AREDL's listed exceptions include Pointercrate-accepted records, mobile-device records for isolated clicks, and older completions (before October 22, 2024) for the isolated-click-track requirement. The older-date exception does not remove the raw-footage requirement itself.</p>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">09</span><span class="submission-rule-topic">Custom copies &amp; LDMs</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>Custom copies, including LDMs and bugfix copies, must be approved by list staff before you submit. Your completion must use the approved, published copy on the servers, not a locally stored copy.</p>
                                                    <p>A copy can be rejected if it changes gameplay, removes enough detail to make the level easier, changes gameplay that is not actually a bug, or adds/changes decoration in gameplay sections. Recolorations are not accepted by AREDL as bugfix or LDM copies.</p>
                                                    <p>For AREDL approval, the player requests review through the list's support process and provides the level ID and a video showing the copy. Do not assume a copy is approved just because it is called an LDM or bugfix.</p>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">10</span><span class="submission-rule-topic">Skips &amp; gameplay integrity</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>You may not use a skip that makes a section of the level significantly easier. A skip that barely changes the difficulty, or makes the section harder, may be allowed.</p>
                                                    <p>AREDL follows the skip guidance published by Pointercrate and assesses unclear situations case by case. Ask list staff before relying on a questionable skip; do not assume an unlisted skip is allowed.</p>
                                                    <p><a href="https://pointercrate.com/guidelines/eligibility/#skips" target="_blank" rel="noopener noreferrer">Read Pointercrate's skip guidelines ↗</a></p>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">11</span><span class="submission-rule-topic">Two-player &amp; Globed completions</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <ul>
                                                        <li>Unless a level is specifically intended for two players, the completion is normally performed by one player. A second player may take part only in sections that use the game's two-player mode.</li>
                                                        <li>If a two-player level has separate Solo and 2P entries, submit under the entry matching how it was completed.</li>
                                                        <li>For a solo completion of a two-player level, AREDL requires a clearly visible handcam showing both hands throughout the completion. It can be in the main video or supplied separately with a link in Additional Notes.</li>
                                                        <li>For levels without separate Solo/2P entries, another player may help with the intended two-player sections, but the player who played for the full duration is the one eligible to submit. Players may not swap who handles single-player sections during one attempt.</li>
                                                        <li>Globed 2P submissions need both players' POVs in the video, or a link to the other player's video. The completion must use an approved Globed copy. Some levels cannot be completed through Globed if it changes or breaks their intended two-player mechanics.</li>
                                                    </ul>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">12</span><span class="submission-rule-topic">Invisible levels &amp; liveplays</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>For levels with primarily invisible gameplay, AREDL requires raw footage in the form of a liveplay: an external camera recording of your monitor while you play.</p>
                                                    <p>The camera must clearly show the screen and gameplay. Important colors and any applicable cheat indicator must be visible, and nothing should block the monitor. A normal screen capture alone does not replace this liveplay requirement for primary invisible levels.</p>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">13</span><span class="submission-rule-topic">Platformer-specific rules</span><span class="submission-rule-tag">Platformer only</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>This section applies only when the submitted entry is a Platformer level. It does not replace the Classic Demon rules above.</p>
                                                    <ul>
                                                        <li>The in-game Show Time feature (or an explicitly accepted alternative) must be enabled throughout the completion and raw footage.</li>
                                                        <li>Raw footage must contain the full run, checkpoint completions, and endscreen. A full recording is ideal; AREDL requires at least five minutes of footage for each checkpoint or the full recording from the start of attempts at that checkpoint.</li>
                                                        <li>Clicks/taps must be audible, with microphone audio isolated on its own audio track. Cheat indicators must be visible.</li>
                                                        <li>Pause abuse is prohibited. Custom copies need approval, disallowed mods are still prohibited, and skips that substantially alter or trivialize gameplay are not accepted.</li>
                                                        <li>Some specific levels require extra evidence such as input display, handcam, or uncut footage of the full run. Check the <a href="https://docs.google.com/document/d/1RGs1yS5sdH7upDNL726SIk-XY9qGvVHr6gUP4ZHupN4/edit?usp=sharing" target="_blank" rel="noopener noreferrer">AREDL Special Submission Requirements document</a> for the level-specific list.</li>
                                                        <li>To appear on a Platformer speedrun leaderboard, AREDL additionally requires one session and one continuous, uncut, unedited raw recording. A submission can still be accepted without this, but its time is listed separately from the speedrun leaderboard.</li>
                                                    </ul>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">14</span><span class="submission-rule-topic">Exceptions &amp; Pointercrate records</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>Some AREDL rules are not applied retroactively. A completion's date is generally determined by the public video's upload date. If you have reliable evidence that the completion happened earlier, explain it in Additional Notes and provide that evidence.</p>
                                                    <p>AREDL also lists a specific exception for records already accepted on Pointercrate: the Clicks, Cheat Indicators, Level Stats, and Raw Footage sections may be waived. Physics Bypass remains disallowed, and acceptance on a different list does not qualify for that Pointercrate exception.</p>
                                                    <p class="submission-rule-note">These are AREDL exceptions. Do not assume that a date-based exception or another list's acceptance automatically waives a SNALIST requirement. Mention it when submitting so SNALIST staff can review it.</p>
                                                </div>
                                            </details>
                    
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">15</span><span class="submission-rule-topic">Fair play &amp; staff review</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>Do not exploit loopholes to bypass a rule. A workaround that creates the same advantage as breaking a rule may be treated as a violation.</p>
                                                    <p>These sections are a guide to the published AREDL requirements, not a guarantee of acceptance. AREDL states that its staff may reject records when there is suspicion of cheating. SNALIST staff also review submissions and may ask for clarification or additional proof.</p>
                                                    <p>Use Additional Notes to disclose the game version, mod menus, rebeats, copy details, two-player setup, or any exception that could help staff review your record.</p>
                                                </div>
                                            </details>
                                            <details class="submission-rule-section">
                                                <summary><span class="submission-rule-number">16</span><span class="submission-rule-topic">Accounts &amp; player attribution</span><span class="submission-rule-chevron" aria-hidden="true"></span></summary>
                                                <div class="submission-rule-content">
                                                    <p>AREDL prohibits alternate accounts, impersonation, ban evasion, and submitting records through another player's account. AREDL submissions must be made under the player's main Discord account.</p>
                                                    <p>SNALIST has a different workflow: this form allows a submission to be attached to an existing leaderboard player. When using that option, select the person who actually completed the level and make sure the proof belongs to that player. Do not misrepresent who performed the completion.</p>
                                                    <p class="submission-rule-note">This is an intentional SNALIST-specific difference from AREDL's account policy. If the record owner is unclear, explain the situation in Additional Notes so staff can verify the attribution.</p>
                                                </div>
                                            </details>
                                        </div>
                                        <div class="submission-rules-footer">
                                            <span>Reference: AREDL Classic &amp; Platformer Guidelines · guideline update: September 23, 2026 · mod sheet: November 18, 2026</span>
                                            <a href="https://aredl.net/guidelines" target="_blank" rel="noopener noreferrer">Read the full guideline set ↗</a>
                                        </div>
                                    </section>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        list: [],
        editors: [],
        loading: true,
        selected: 0,
        searchQuery: readStoredFilters().searchQuery || '',
        showAdvancedFilters: false,
        placementFilter: readStoredFilters().placementFilter || store.defaultListCategory || 'all',
        rankingFilter: readStoredFilters().rankingFilter || 'all',
        victoryFilter: readStoredFilters().victoryFilter || 'all',
        recordSearch: '',
        recordFilter: 'all',
        recentChanges: [],
        favorites: readStoredArray('snagd-favorites').map(normalizeLevelPath),
        recentlyViewed: readStoredArray('snagd-recent-levels').map(normalizeLevelPath),
        recordSortKey: 'percent',
        recordSortDirection: 'desc',
        copyFeedback: '',
        expandedRecordKey: null,
        playingRecordKey: null,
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
        placementFilter() { this.persistListFilters(); },
        rankingFilter() { this.persistListFilters(); },
        victoryFilter() { this.persistListFilters(); },
        searchQuery() { this.persistListFilters(); },
        visibleList(items) {
            if (items.length && !items.some(item => item.index === this.selected)) this.setSelected(items[0].index);
        },
        '$route.params.levelKey'(rawPath) {
            if (!rawPath || !this.list.length) return;
            const path = normalizeLevelPath(rawPath);
            if (path !== rawPath) this.$router.replace({ name: 'level', params: { levelKey: path } }).catch(() => {});
            const index = this.list.findIndex(([level]) => level?.path === path);
            if (index >= 0 && index !== this.selected) this.setSelected(index, false);
        },
    },
    computed: {
        level() {
            return this.list[this.selected]?.[0] || null;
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
            const videoUrl = this.level.showcase && this.toggledShowcase
                ? this.level.showcase
                : this.level.verification;
            return getMedalEmbedUrl(videoUrl) || embed(videoUrl);
        },
    },
    async mounted() {
        // Hide loading spinner after the list data is ready.
        this.list = await fetchList();
        this.editors = await fetchEditors();
        const rawRouteLevelKey = this.$route?.params?.levelKey;
        const routeLevelKey = normalizeLevelPath(rawRouteLevelKey);
        if (rawRouteLevelKey && routeLevelKey !== rawRouteLevelKey) {
            this.$router.replace({ name: 'level', params: { levelKey: routeLevelKey } }).catch(() => {});
        }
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
                .select('id, level_key, level_name, event_type, previous_rank, new_rank, changed_at')
                .order('changed_at', { ascending: false }).limit(50);
            this.recentChanges = (changes || []).filter(event => this.isSignificantPlacementEvent(event)).slice(0, 5);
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
        persistListFilters() { if (!store.rememberListFilters) { localStorage.removeItem('snalist-list-filters'); return; } try { localStorage.setItem('snalist-list-filters', JSON.stringify({ placementFilter: this.placementFilter, rankingFilter: this.rankingFilter, victoryFilter: this.victoryFilter, searchQuery: this.searchQuery })); } catch (error) { console.warn('Could not save list filters:', error); } },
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
            this.playingRecordKey = null;
            this.expandedRecordKey = null;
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
                if (this.placementHistoryPath === levelPath) this.placementHistory = (data || []).filter(event => this.isSignificantPlacementEvent(event));
            } catch (error) {
                console.warn('Could not load placement history:', error.message);
            } finally {
                if (this.placementHistoryPath === levelPath) this.placementHistoryLoading = false;
            }
        },
        isSignificantPlacementEvent(event) {
            // Any event with both ranks is a placement move, regardless of its event_type label.
            // Keep additions/removals (which have a missing previous or new rank).
            if (event.previous_rank == null || event.new_rank == null) return true;
            const previousRank = Number(event.previous_rank);
            const newRank = Number(event.new_rank);
            if (!Number.isFinite(previousRank) || !Number.isFinite(newRank)) return true;
            return Math.abs(previousRank - newRank) >= 2;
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
        getMedalEmbedUrl,
        toggleRecordVideo(record) {
            const key = this.recordKey(record);
            this.playingRecordKey = this.playingRecordKey === key ? null : key;
        },
        scoreForLevel,
    },
};
