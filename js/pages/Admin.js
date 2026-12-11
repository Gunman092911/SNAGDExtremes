import { supabase } from '../supabase.js?v=supabase-singleton-20261205';
import { store } from '../store.js?v=ui-opacity-all-surfaces-20261211';
import { fetchList, fetchLeaderboard, fetchPlayerProfiles, LOCKED_PLACEMENT_KEYS, LOCKED_PLACEMENT_POSITIONS, isPlacementLockedPath } from '../content.js?v=staff-creator-override-fix-20261211';
import { COUNTRIES, countryFlagUrl, countryName } from '../countries.js?v=country-ownership-display-fix-20261203';

export default {
    template: `
        <main class="submission-page">
            <section class="submission-panel admin-panel">
                <h1>Staff Dashboard</h1>
                <div v-if="!user" class="submission-form discord-admin-login">
                    <p class="submission-intro">Staff access is restricted to Discord accounts on the SNALIST allowlist.</p>
                    <p v-if="error" class="submission-error">{{ error }}</p>
                    <button class="btn" type="button" @click="login" :disabled="busy">{{ busy ? 'Connecting to Discord...' : 'Continue with Discord' }}</button>
                    <router-link to="/submit">Back to submissions</router-link>
                </div>
                <div v-else-if="store.staff">
                    <div class="admin-toolbar">
                        <div class="admin-toolbar-identity"><span class="admin-status-dot"></span><div><strong>SNAGD Control Center</strong><small>Signed in as {{ user.user_metadata.global_name || user.user_metadata.full_name || user.user_metadata.name || user.email || 'Discord account' }}</small></div></div>
                        <button class="btn btn-secondary" @click="logout">Sign Out</button>
                    </div>
                    <div class="admin-workspace">
                        <aside class="admin-sidebar" aria-label="Admin sections">
                            <div class="admin-sidebar-label">WORKSPACE</div>
                            <button type="button" :class="{ active: activeAdminTab === 'overview' }" @click="activeAdminTab = 'overview'"><span>⌂</span> Overview</button>
                            <button type="button" :class="{ active: activeAdminTab === 'quick-search' }" @click="activeAdminTab = 'quick-search'; loadLeaderboardNames()"><span>⌕</span> Quick search</button>
                            <button type="button" :class="{ active: activeAdminTab === 'statistics' }" @click="activeAdminTab = 'statistics'; loadStatistics()"><span>▥</span> Statistics</button>
                            <button type="button" :class="{ active: activeAdminTab === 'levels' }" @click="activeAdminTab = 'levels'"><span>▤</span> Levels <em>{{ orderedLevels.length }}</em></button>
                            <button type="button" :class="{ active: activeAdminTab === 'leaderboard' }" @click="activeAdminTab = 'leaderboard'; loadLeaderboardNames()"><span>♙</span> Leaderboard names <em>{{ leaderboardNameRows.length }}</em></button>
                            <button type="button" :class="{ active: activeAdminTab === 'player-signups' }" @click="activeAdminTab = 'player-signups'; loadPlayerSignups()"><span>＋</span> Player signups <em v-if="playerSignups.filter(item => item.status === 'pending').length">{{ playerSignups.filter(item => item.status === 'pending').length }}</em></button>
                            <button type="button" :class="{ active: activeAdminTab === 'submissions' }" @click="activeAdminTab = 'submissions'"><span>◷</span> Submissions <em v-if="submissions.length">{{ submissions.length }}</em></button>
                            <button type="button" :class="{ active: activeAdminTab === 'requests' }" @click="activeAdminTab = 'requests'"><span>＋</span> Level requests <em v-if="levelRequests.length">{{ levelRequests.length }}</em></button>
                            <button type="button" :class="{ active: activeAdminTab === 'site-config' }" @click="activeAdminTab = 'site-config'; loadSiteConfig()"><span>⚙</span> Site configuration</button><button v-if="isOwner" type="button" :class="{ active: activeAdminTab === 'discord-access' }" @click="activeAdminTab = 'discord-access'; loadDiscordStaff()"><span>♧</span> Discord access <em>{{ discordStaffRows.length }}</em></button>
                            <div class="admin-sidebar-footer"><span class="admin-status-dot"></span> Staff access active</div>
                        </aside>
                        <div class="admin-content">
                            <section v-if="activeAdminTab === 'site-config'" class="admin-section snalist-admin-config">
                                <div class="admin-page-heading"><div><span class="admin-eyebrow">SITE-WIDE CONTROLS</span><h2>Site configuration</h2><p class="submission-intro">Supabase enforces staff access and records configuration changes.</p></div></div>
                                <p v-if="siteConfigError" class="qol-error" role="alert">{{ siteConfigError }}</p><p v-if="siteConfigMessage" class="qol-notification-banner" role="status">{{ siteConfigMessage }}</p><p v-if="siteConfigLoading">Loading configuration…</p>
                                <div v-else class="admin-config-grid"><section class="admin-statistics-panel"><h3>Announcement banner</h3><label class="snalist-settings-toggle"><span><strong>Show announcement</strong></span><input type="checkbox" v-model="siteConfig.announcement_enabled"><i></i></label><label>Title<input v-model.trim="siteConfig.announcement_title" maxlength="120"></label><label>Message<textarea v-model.trim="siteConfig.announcement_message" maxlength="600" rows="3"></textarea></label><label>Tone<select v-model="siteConfig.announcement_tone"><option value="info">Information</option><option value="success">Success</option><option value="warning">Warning</option></select></label><hr><h3>Maintenance notice</h3><label class="snalist-settings-toggle"><span><strong>Show notice</strong></span><input type="checkbox" v-model="siteConfig.maintenance_notice_enabled"><i></i></label><label>Notice<textarea v-model.trim="siteConfig.maintenance_notice" maxlength="300" rows="2"></textarea></label></section>
                                <section class="admin-statistics-panel"><h3>Feature visibility</h3><p class="submission-intro">These flags hide navigation links; they do not replace backend authorization.</p><label v-for="flag in [{key:'player_directory',label:'Player directory'},{key:'compare_tools',label:'Player comparison'},{key:'time_machine',label:'Time Machine'},{key:'roulette',label:'Roulette'},{key:'submissions',label:'Record submissions'}]" :key="flag.key" class="snalist-settings-toggle"><span><strong>{{ flag.label }}</strong></span><input type="checkbox" v-model="siteConfig.feature_flags[flag.key]"><i></i></label><button class="btn" @click="saveSiteConfig" :disabled="siteConfigSaving">Save configuration</button></section></div>
                                <section class="admin-statistics-panel"><h3>Recent configuration activity</h3><button class="btn btn-secondary" @click="loadSiteAudit" :disabled="siteAuditLoading">Refresh</button><p v-if="siteAuditLoading">Loading…</p><p v-else-if="!siteAuditRows.length">No configuration changes yet.</p><div v-for="entry in siteAuditRows" :key="entry.id" class="admin-config-audit-row"><strong>{{ entry.action }}</strong><span>{{ new Date(entry.created_at).toLocaleString() }}</span><small>Actor: {{ entry.actor_id||'System' }}</small></div></section>
                                <section class="admin-statistics-panel"><h3>Export current list</h3><button class="btn btn-secondary" @click="exportAdminLevels('json')">Export JSON</button><button class="btn btn-secondary" @click="exportAdminLevels('csv')">Export CSV</button></section>
                            </section>
                            <section v-if="activeAdminTab === 'quick-search'" class="admin-section admin-quick-search">
                                <div class="admin-page-heading"><div><span class="admin-eyebrow">FIND SOMETHING</span><h2>Quick search</h2><p class="submission-intro">Search levels and players from one place. Pick a result to open its management page.</p></div></div>
                                <label class="admin-quick-search-input">Search levels or players
                                    <input v-model.trim="adminQuickSearch" type="search" placeholder="Type a level name, creator, verifier, or player..." autocomplete="off">
                                </label>
                                <div v-if="!adminQuickSearch.trim()" class="submission-intro">Start typing to find a level or player.</div>
                                <div v-else class="admin-quick-search-results">
                                    <section class="admin-quick-search-group">
                                        <h3>Levels <span>{{ quickSearchLevels.length }}</span></h3>
                                        <button v-for="level in quickSearchLevels" :key="level.path" type="button" class="admin-quick-search-result" @click="openQuickSearchLevel(level)">
                                            <span><strong>{{ level.name }}</strong><small>#{{ level.position || orderedLevels.indexOf(level) + 1 }} · {{ level.creator || level.creators || 'Creator not listed' }}</small></span><b>Manage →</b>
                                        </button>
                                        <p v-if="!quickSearchLevels.length" class="submission-intro">No matching levels.</p>
                                    </section>
                                    <section class="admin-quick-search-group">
                                        <h3>Players <span>{{ quickSearchPlayers.length }}</span></h3>
                                        <button v-for="player in quickSearchPlayers" :key="player.key" type="button" class="admin-quick-search-result" @click="openQuickSearchPlayer(player)">
                                            <span><strong>{{ player.displayName || player.username }}</strong><small>#{{ player.rank }} · {{ player.username }}</small></span><b>Edit name →</b>
                                        </button>
                                        <p v-if="leaderboardNamesLoading" class="submission-intro">Loading players...</p>
                                        <p v-else-if="!quickSearchPlayers.length" class="submission-intro">No matching players.</p>
                                    </section>
                                </div>
                            </section>

                            <section v-if="activeAdminTab === 'overview'" class="admin-section admin-overview">
                                <div class="admin-page-heading"><div><span class="admin-eyebrow">WORKSPACE OVERVIEW</span><h2>Welcome back</h2><p class="submission-intro">Here's what's happening across the SNAGD list.</p></div><span class="admin-live-indicator"><i></i> LIVE WORKSPACE</span></div>
                                <div class="admin-stat-grid">
                                    <button type="button" class="admin-stat-card" @click="activeAdminTab = 'levels'"><span>Total levels</span><strong>{{ orderedLevels.length }}</strong><small>Manage public placements →</small></button>
                                    <button type="button" class="admin-stat-card" @click="activeAdminTab = 'submissions'"><span>Pending submissions</span><strong>{{ submissions.length }}</strong><small>Review record proofs →</small></button>
                                    <button type="button" class="admin-stat-card" @click="activeAdminTab = 'requests'"><span>Level requests</span><strong>{{ levelRequests.length }}</strong><small>Review unlisted levels →</small></button>
                                    <button type="button" class="admin-stat-card" @click="activeAdminTab = 'player-signups'; loadPlayerSignups()"><span>Pending player accounts</span><strong>{{ playerSignups.filter(item => item.status === 'pending').length }}</strong><small>Link existing leaderboard identities →</small></button>
                                </div>
                                <div class="admin-quick-panel"><div><span class="admin-eyebrow">QUICK ACTIONS</span><h3>Jump back into managing SNAGD</h3></div><div class="admin-quick-actions"><button class="btn" @click="activeAdminTab = 'submissions'">Review submissions</button><button class="btn btn-secondary" @click="activeAdminTab = 'levels'">Manage levels</button></div></div>
                            </section>

                    <section v-if="activeAdminTab === 'statistics'" class="admin-section admin-statistics">
                        <div class="admin-page-heading admin-statistics-heading">
                            <div>
                                <span class="admin-eyebrow">SNALIST ANALYTICS</span>
                                <h2>Statistics</h2>
                                <p class="submission-intro">A live overview of levels, player activity, completions, and list growth.</p>
                            </div>
                            <div class="admin-statistics-heading-actions">
                                <span v-if="statisticsRefreshedAt" class="admin-section-chip">UPDATED {{ new Date(statisticsRefreshedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }}</span>
                                <button class="btn btn-secondary" type="button" @click="loadStatistics(true)" :disabled="statisticsLoading || levelsLoading">{{ statisticsLoading ? 'Refreshing...' : 'Refresh statistics' }}</button>
                            </div>
                        </div>
                        <p v-if="statisticsError" class="submission-error">{{ statisticsError }}</p>
                        <p v-if="statisticsSourceWarnings.length" class="admin-statistics-data-warning" role="status">Data note: {{ statisticsSourceWarnings.join(' ') }}</p>
                        <p v-if="statisticsLoading && !statisticsRefreshedAt" class="submission-intro admin-statistics-loading">Calculating live SNALIST statistics...</p>
                        <template v-else>
                            <div class="admin-stat-grid admin-statistics-grid">
                                <article v-for="(card, index) in statisticsCards" :key="card.key" class="admin-stat-card admin-statistics-stat-card" :style="{ '--stat-order': index }">
                                    <div class="admin-statistics-stat-copy">
                                        <span>{{ card.label }}</span>
                                        <small>{{ card.detail }}</small>
                                    </div>
                                    <strong>{{ formatStatisticsNumber(card.value) }}</strong>
                                </article>
                            </div>

                            <div class="admin-statistics-insight-row">
                                <article class="admin-statistics-insight">
                                    <span>MAIN LIST</span><strong>{{ formatStatisticsNumber(statisticsMetrics.mainLevels) }}</strong>
                                    <small>Placements #1–75</small>
                                    <div class="admin-statistics-track"><i :style="{ width: statisticsMetrics.levels ? (statisticsMetrics.mainLevels / statisticsMetrics.levels * 100) + '%' : '0%' }"></i></div>
                                </article>
                                <article class="admin-statistics-insight">
                                    <span>LEGACY LIST</span><strong>{{ formatStatisticsNumber(statisticsMetrics.legacyLevels) }}</strong>
                                    <small>Placements #76 and below</small>
                                    <div class="admin-statistics-track"><i :style="{ width: statisticsMetrics.levels ? (statisticsMetrics.legacyLevels / statisticsMetrics.levels * 100) + '%' : '0%' }"></i></div>
                                </article>
                                <article class="admin-statistics-insight">
                                    <span>AREDL COVERAGE</span><strong>{{ formatStatisticsNumber(statisticsMetrics.aredlRated) }}</strong>
                                    <small>{{ statisticsMetrics.aredlRated === null ? 'Live AREDL data unavailable' : 'Matched to AREDL by Geometry Dash ID' }}</small>
                                    <div class="admin-statistics-track"><i :style="{ width: statisticsMetrics.levels ? (statisticsMetrics.aredlRated / statisticsMetrics.levels * 100) + '%' : '0%' }"></i></div>
                                </article>
                            </div>

                            <div class="admin-statistics-panels">
                                <section class="admin-statistics-panel admin-statistics-history">
                                    <div class="admin-statistics-panel-heading">
                                        <div><span class="admin-eyebrow">LIST HISTORY</span><h3>List totals over time</h3><p>Daily saved list snapshots · latest 14 entries.</p></div>
                                        <div class="admin-statistics-chart-tabs" role="group" aria-label="Choose chart metric">
                                            <button type="button" :class="{ active: statisticsTrendMetric === 'victories' }" @click="setStatisticsTrendMetric('victories')">Completions</button>
                                            <button type="button" :class="{ active: statisticsTrendMetric === 'records' }" @click="setStatisticsTrendMetric('records')">Records</button>
                                            <button type="button" :class="{ active: statisticsTrendMetric === 'levels' }" @click="setStatisticsTrendMetric('levels')">Levels</button>
                                        </div>
                                    </div>
                                    <div v-if="statisticsTrendBars.length" class="admin-statistics-chart" :key="statisticsTrendMetric + '-' + statisticsAnimationKey">
                                        <div class="admin-statistics-chart-bars">
                                            <div v-for="point in statisticsTrendBars" :key="point.date" class="admin-statistics-chart-column" :title="point.fullDate + ': ' + formatStatisticsNumber(point.value)">
                                                <strong>{{ formatStatisticsNumber(point.value) }}</strong>
                                                <div class="admin-statistics-chart-track"><i :style="{ height: statisticsChartReady ? point.height + '%' : '0%' }"></i></div>
                                                <small>{{ point.label }}</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div v-else class="admin-statistics-empty-chart">
                                        <span>▥</span><strong>History is building</strong>
                                        <p>Daily activity bars will appear as SNALIST snapshots accumulate. Snapshots are saved automatically when staff load the list.</p>
                                    </div>
                                    <p v-if="statisticsHistoryError" class="admin-statistics-note">{{ statisticsHistoryError }}</p>
                                </section>

                                <section class="admin-statistics-panel">
                                    <div class="admin-statistics-panel-heading">
                                        <div><span class="admin-eyebrow">LEVELS</span><h3>Most completed levels</h3><p>Ranked by listed 100% records.</p></div>
                                    </div>
                                    <div v-if="statisticsTopLevels.length" class="admin-statistics-ranked-list">
                                        <div v-for="(item, index) in statisticsTopLevels" :key="item.path" class="admin-statistics-ranked-item">
                                            <span class="admin-statistics-rank">{{ index + 1 }}</span>
                                            <div class="admin-statistics-ranked-copy">
                                                <strong>{{ item.name }}</strong>
                                                <div class="admin-statistics-ranked-track"><i :style="{ width: statisticsChartReady ? item.barWidth + '%' : '0%' }"></i></div>
                                            </div>
                                            <b>{{ formatStatisticsNumber(item.victories) }}</b>
                                        </div>
                                    </div>
                                    <p v-else class="admin-statistics-panel-empty">No completion records are currently listed.</p>
                                </section>

                                <section class="admin-statistics-panel">
                                    <div class="admin-statistics-panel-heading">
                                        <div><span class="admin-eyebrow">COMMUNITY</span><h3>Top leaderboard players</h3><p>Sorted using the public SNALIST point formula.</p></div>
                                    </div>
                                    <div v-if="statisticsTopPlayers.length" class="admin-statistics-ranked-list">
                                        <div v-for="(player, index) in statisticsTopPlayers" :key="player.username" class="admin-statistics-ranked-item admin-statistics-player-item">
                                            <span class="admin-statistics-rank">{{ index + 1 }}</span>
                                            <div class="admin-statistics-ranked-copy">
                                                <PlayerIdentity :username="player.username" :display-name="player.user || player.username" :avatar-url="player.avatarUrl" :avatar-decoration-url="player.avatarDecorationUrl" size="small" />
                                                <small>{{ player.completed?.length || 0 }} completions · {{ formatStatisticsNumber(player.total) }} points</small>
                                            </div>
                                            <b>{{ formatStatisticsNumber(player.total) }}</b>
                                        </div>
                                    </div>
                                    <p v-else class="admin-statistics-panel-empty">Leaderboard data will appear after it loads.</p>
                                </section>
                            </div>
                            <p class="admin-statistics-footnote">Counts use the same post-approval, post-removal list data as the public pages. Record holders are unique listed record usernames; leaderboard rankings include verifier points. Historical charts show saved list totals, not daily additions.</p>
                        </template>
                    </section>
                    <section v-if="activeAdminTab === 'player-signups'" class="admin-section admin-player-signups">
                        <div class="admin-page-heading">
                            <div><span class="admin-eyebrow">PLAYER ACCOUNTS</span><h2>Discord Player Signups</h2><p class="submission-intro">New Discord accounts appear here. Match each person to their existing leaderboard name to keep all of their old records together. This does not grant staff access.</p></div>
                            <span class="admin-section-chip">{{ playerSignups.filter(item => item.status === 'pending').length }} PENDING</span>
                        </div>
                        <div class="admin-level-toolbar-actions">
                            <button class="btn btn-secondary" type="button" @click="loadPlayerSignups" :disabled="busy || leaderboardNamesLoading">Refresh signups</button>
                        </div>
                        <p v-if="!playerSignups.length" class="submission-intro">No Discord player signups have been recorded yet.</p>
                        <div class="admin-leaderboard-name-list">
                            <article v-for="signup in playerSignups" :key="signup.user_id" class="submission-card admin-leaderboard-name-card">
                                <div class="admin-leaderboard-name-identity">
                                    <div class="admin-player-signup-identity">
                                        <img v-if="signup.discord_avatar_url" :src="signup.discord_avatar_url" alt="" class="site-profile-preview">
                                        <div v-else class="site-profile-preview site-profile-preview-empty">{{ (signup.discord_global_name || signup.discord_username || 'D').charAt(0).toUpperCase() }}</div>
                                        <div>
                                            <strong>{{ signup.discord_global_name || signup.discord_username || 'Discord user' }}</strong>
                                            <PlayerIdentity v-if="signup.status === 'approved' && signup.linked_player_name" :username="signup.linked_player_name" :avatar-url="signup.linkedPlayer?.avatarUrl" :avatar-decoration-url="signup.linkedPlayer?.avatarDecorationUrl" size="small" />
                                            <small>{{ signup.discord_username }} · Discord ID {{ signup.discord_user_id }}</small>
                                            <small>Signed up {{ new Date(signup.created_at).toLocaleString() }}</small>
                                        </div>
                                    </div>
                                    <small v-if="signup.status === 'approved'" class="admin-leaderboard-name-note">Linked to {{ signup.linked_player_name }} · {{ signup.reviewed_at ? new Date(signup.reviewed_at).toLocaleDateString() : 'Approved' }}</small>
                                    <small v-else-if="signup.status === 'rejected'" class="admin-leaderboard-name-note">Request rejected</small>
                                    <template v-else>
                                        <small>Requested leaderboard name: {{ signup.requested_player_name || 'Not provided' }}</small>
                                        <label class="site-profile-url-label">Existing leaderboard player
                                            <select v-model="signup.linkDraft">
                                                <option value="">Choose the existing player to link...</option>
                                                <option v-for="player in leaderboardNameRows" :key="player.key" :value="player.username">#{{ player.rank }} · {{ player.displayName }} ({{ player.username }})</option>
                                            </select>
                                        </label>
                                        <div class="level-settings-actions">
                                            <button class="btn" type="button" @click="approvePlayerSignup(signup)" :disabled="busy || !signup.linkDraft">Approve & link player</button>
                                            <button class="btn btn-danger" type="button" @click="rejectPlayerSignup(signup)" :disabled="busy">Reject</button>
                                        </div>
                                    </template>
                                </div>
                            </article>
                        </div>
                    </section>
                    <p v-if="error" class="submission-error">{{ error }}</p>
                    <p v-if="message" class="submission-success">{{ message }}</p>

                    <section v-if="activeAdminTab === 'levels'" class="admin-section">
                        <div class="admin-page-heading"><div><span class="admin-eyebrow">CONTENT MANAGEMENT</span><h2>Manage Public List ({{ orderedLevels.length }} levels)</h2></div><span class="admin-section-chip">{{ orderedLevels.length }} LEVELS</span></div>
                        <p class="submission-intro">Drag levels to reorder them. Use the settings cog beside a level to edit its details, manage records, or remove it.</p>
                        <div class="admin-level-toolbar-actions">
                            <button class="btn btn-secondary" type="button" @click="loadLevels" :disabled="busy || levelsLoading">{{ levelsLoading ? 'Refreshing...' : 'Refresh Levels' }}</button>
                            <button class="btn" @click="saveOrder" :disabled="busy || !orderedLevels.length">Save List Order</button>
                        </div>
                        <p v-if="levelsLoading" class="submission-intro admin-level-load-state">Loading levels from the public list...</p>
                        <div v-else-if="levelLoadError" class="admin-level-load-error" role="alert">
                            <span>{{ levelLoadError }}</span>
                            <button class="btn btn-secondary" type="button" @click="loadLevels">Try Again</button>
                        </div>
                        <p v-else-if="!orderedLevels.length" class="submission-intro admin-level-load-state">No levels were returned by the public list. Refresh to try again.</p>
                        <transition-group name="level-sort" tag="div" class="level-sort-list">
                            <article v-for="(level, index) in orderedLevels" :key="level.path" class="submission-card admin-level-card"
                                :class="{ 'admin-level-card-open': selectedRecordLevel === level.path }"
                                :style="{ opacity: dragIndex === index ? 0.45 : 1, outline: dragOverIndex === index ? '2px dashed var(--color-primary)' : 'none' }"
                                @dragover.prevent="dragOverIndex = index" @drop.prevent="dropLevel(index)">
                                <div class="admin-level-main">
                                    <div class="admin-level-summary">
                                        <span v-if="!isPlacementLocked(level)" draggable="true" role="button" tabindex="0" title="Hold and drag to reorder" class="admin-level-drag"
                                            @dragstart="startLevelDrag(index, $event)" @dragend="endLevelDrag">⠿</span>
                                        <span v-else class="admin-level-drag placement-lock-indicator" title="Placement locked — ask the list owner in ChatGPT to change it">🔒</span>
                                        <strong>#{{ index + 1 }} — {{ level.name }}</strong>
                                        <small v-if="isPlacementLocked(level)" class="placement-locked-badge">PLACEMENT LOCKED</small>
                                        <small v-if="level.aredlRank" class="aredl-rank-badge">AREDL #{{ level.aredlRank }}</small>
                                        <small v-if="level.idlRank" class="idl-rank-badge">IDL {{ level.idlTier }} #{{ level.idlRank }}</small>
                                    </div>
                                    <div class="admin-level-actions">
                                        <button v-if="!isPlacementLocked(level)" class="admin-level-settings-button" type="button"
                                            :aria-label="'Lock placement for ' + level.name" title="Lock this level's current placement"
                                            :disabled="busy" @click="lockLevel(level)">🔒</button>
                                        <button class="admin-level-settings-button" type="button" :aria-label="isSettingsLocked(level) ? 'Settings locked for ' + level.name : 'Settings for ' + level.name"
                                            :aria-expanded="selectedRecordLevel === level.path" :title="isSettingsLocked(level) ? 'Level settings are locked by the list owner' : 'Level settings'"
                                            :disabled="isSettingsLocked(level)"
                                            @click="toggleLevelSettings(level)">{{ isSettingsLocked(level) ? '🔒' : '⚙' }}</button>
                                    </div>
                                </div>
                                <div v-if="selectedRecordLevel === level.path && !isSettingsLocked(level)" class="admin-level-side-panel">
                                    <div class="admin-level-panel-heading">
                                        <div><h3>{{ level.name }}</h3><p class="submission-intro">Level details and records</p></div>
                                        <button class="admin-level-close" type="button" aria-label="Close settings" @click="toggleLevelSettings(level)">×</button>
                                    </div>
                                    <div class="level-settings-grid">
                                        <label>Level name<input v-model.trim="levelNameDraft" maxlength="100" placeholder="Level name"></label>
                                        <label>Geometry Dash ID<input v-model.trim="levelIdDraft" inputmode="numeric" maxlength="20" placeholder="Level ID"></label>
                                        <label>Creator(s)<input v-model.trim="creatorDraft" maxlength="300" placeholder="Separate multiple creators with commas"></label>
                                        <label>Publisher<input v-model.trim="publisherDraft" maxlength="100" placeholder="Publisher"></label>
                                        <label>Verifier<input v-model.trim="verifierDraft" maxlength="50" placeholder="Verifier username"></label>
                                        <label class="level-settings-wide">Verification video<input v-model.trim="videoDraft" type="url" maxlength="500" placeholder="https://www.youtube.com/watch?v=..."></label>
                                    </div>
                                    <div class="level-settings-actions">
                                        <button class="btn" @click="saveLevelSettings" :disabled="busy">Save Changes</button>
                                        <button class="btn btn-danger" @click="deleteLevel(level)" :disabled="busy">Remove Level</button>
                                    </div>
                                    <div class="admin-records-panel">
                                        <div class="level-manager-subheading"><h3>Records & Victors</h3><span class="level-manager-count">{{ recordsForSelectedLevel.length }} records</span></div>
                                        <p class="submission-intro">Drag records using the handle to change their order on the public level page.</p>
                                        <p v-if="!recordsForSelectedLevel.length" class="level-manager-empty">This level has no records yet.</p>
                                        <transition-group v-else name="record-sort" tag="div" class="record-sort-list">
                                            <article v-for="(record, recordIndex) in recordsForSelectedLevel" :key="recordKey(record)" class="submission-card record-sort-card"
                                                :class="{ 'record-dragging': recordDragIndex === recordIndex, 'record-drop-target': recordDragOverIndex === recordIndex }"
                                                @dragover.prevent="recordDragOverIndex = recordIndex" @drop.prevent="dropRecord(recordIndex)">
                                                <span class="record-drag-handle" draggable="true" title="Hold and drag to reorder"
                                                    @dragstart="startRecordDrag(recordIndex, $event)" @dragend="endRecordDrag">⠿</span>
                                                <div class="record-sort-details"><PlayerIdentity :username="record.user" :display-name="record.displayName" :avatar-url="record.avatarUrl" :avatar-decoration-url="record.avatarDecorationUrl" size="small" /><strong>{{ record.percent }}%</strong><p><a :href="record.link" target="_blank" rel="noopener">Proof video</a></p></div>
                                                <button class="btn btn-danger" @click="deleteRecord(record)" :disabled="busy">Remove</button>
                                            </article>
                                        </transition-group>
                                        <button class="btn btn-secondary" @click="saveRecordOrder" :disabled="busy || !recordOrderDirty">Save Record Order</button>
                                    </div>
                                </div>
                            </article>
                        </transition-group>
                    </section>

                    <section v-if="activeAdminTab === 'discord-access' && isOwner" class="admin-section admin-discord-access">
                        <div class="admin-page-heading"><div><span class="admin-eyebrow">OWNER CONTROLS</span><h2>Discord Staff Access</h2></div><span class="admin-section-chip">{{ discordStaffRows.length }} APPROVED</span></div>
                        <p class="submission-intro">Only Discord user IDs listed here can enter the staff dashboard. New staff must sign in with that exact Discord account at least once before their access activates.</p>
                        <div class="submission-card">
                            <h3>Add an approved Discord account</h3>
                            <label>Discord User ID<input v-model.trim="newDiscordId" inputmode="numeric" maxlength="20" placeholder="Paste Discord User ID"></label>
                            <label>Access level<select v-model="newDiscordRole"><option value="staff">Staff</option><option value="owner">Owner</option></select></label>
                            <button class="btn" type="button" @click="addDiscordStaff" :disabled="busy">Add to allowlist</button>
                        </div>
                        <div class="admin-leaderboard-name-list">
                            <article v-for="member in discordStaffRows" :key="member.discord_user_id" class="submission-card admin-leaderboard-name-card">
                                <div class="admin-leaderboard-name-identity"><strong>{{ member.discord_user_id }}</strong><small>{{ member.role === 'owner' ? 'Owner' : 'Staff' }} · Added {{ new Date(member.created_at).toLocaleDateString() }}</small></div>
                                <button v-if="member.discord_user_id !== '1490047725453181089' || member.role !== 'owner'" class="btn btn-danger" type="button" @click="removeDiscordStaff(member)" :disabled="busy">Revoke access</button>
                                <small v-else class="admin-leaderboard-name-note">Primary owner account</small>
                            </article>
                        </div>
                        <p v-if="!discordStaffRows.length" class="submission-intro">No Discord accounts are currently allowlisted.</p>
                    </section>

                    <section v-if="activeAdminTab === 'leaderboard'" class="admin-section admin-leaderboard-names">
                        <div class="admin-page-heading">
                            <div><span class="admin-eyebrow">PLAYER MANAGEMENT</span><h2>Leaderboard Names</h2></div>
                            <span class="admin-section-chip">{{ leaderboardNameRows.length }} PLAYERS</span>
                        </div>
                        <p class="submission-intro">Change how a player is displayed on the public leaderboard. This does not change their records, points, rank, or original account identity.</p>
                        <div class="admin-leaderboard-name-toolbar">
                            <label><span class="sr-only">Search leaderboard players</span><input v-model.trim="leaderboardNameSearch" type="search" placeholder="Search players..."></label>
                            <button class="btn btn-secondary" type="button" @click="loadLeaderboardNames" :disabled="leaderboardNamesLoading || busy">{{ leaderboardNamesLoading ? 'Refreshing...' : 'Refresh Players' }}</button>
                        </div>
                        <p v-if="leaderboardNamesLoading" class="submission-intro">Loading the current leaderboard...</p>
                        <p v-else-if="!leaderboardNameRows.length" class="submission-intro">No leaderboard players were found.</p>
                        <div v-else class="admin-leaderboard-name-list">
                            <article v-for="player in filteredLeaderboardNameRows" :key="player.key" class="submission-card admin-leaderboard-name-card">
                                <div class="admin-leaderboard-name-identity">
                                    <div class="admin-leaderboard-name-player"><strong>#{{ player.rank }}</strong><PlayerIdentity :username="player.username" :display-name="player.displayName" :avatar-url="player.avatarUrl" :avatar-decoration-url="player.avatarDecorationUrl" size="small" /><img v-if="player.countryCode" class="country-flag-image" :src="countryFlagUrl(player.countryCode)" :alt="countryName(player.countryCode)" :title="countryName(player.countryCode)"></div>
                                    <small>{{ Number(player.points).toLocaleString(undefined, { maximumFractionDigits: 3 }) }} points</small>
                                </div>
                                <template v-if="player.hasAccount">
                                    <div class="admin-leaderboard-name-account-lock"><strong>Account linked</strong><small>This player's name is managed by their account and cannot be changed here.</small></div>
                                </template>
                                <template v-else>
                                    <label class="admin-leaderboard-name-input">Public display name
                                        <input v-model.trim="player.draft" maxlength="32" :placeholder="player.username">
                                    </label>
                                    <div class="admin-leaderboard-name-actions">
                                        <button class="btn" type="button" @click="saveLeaderboardName(player)" :disabled="busy || !player.draft.trim() || player.draft.trim() === player.displayName">{{ busy ? 'Saving...' : 'Save Name' }}</button>
                                        <button v-if="player.hasOverride" class="btn btn-secondary" type="button" @click="resetLeaderboardName(player)" :disabled="busy">Restore Original</button>
                                    </div>
                                    <small class="admin-leaderboard-name-note" v-if="player.hasOverride">Currently displayed as {{ player.displayName }}</small>
                                </template>
                            </article>
                        </div>
                        <p v-if="!leaderboardNamesLoading && !filteredLeaderboardNameRows.length && leaderboardNameRows.length" class="submission-intro">No players match that search.</p>
                    </section>

                    <section v-if="activeAdminTab === 'requests'" class="admin-section">
                        <div class="admin-page-heading"><div><span class="admin-eyebrow">INCOMING CONTENT</span><h2>Unlisted Level Requests ({{ levelRequests.length }})</h2></div></div>
                        <p v-if="!levelRequests.length">There are no pending level requests.</p>
                        <article v-for="request in levelRequests" :key="request.id" class="submission-card level-request-card">
                            <div class="level-request-details">
                                <h3>{{ request.level_name }}</h3>
                                <div class="level-request-meta">
                                    <span><strong>Level ID</strong> {{ request.level_id }}</span>
                                    <span><strong>Verifier</strong> <PlayerIdentity :username="request.verifier" :profile="request.verifierProfile" size="small" /></span>
                                    <span v-if="request.aredl_rank"><strong>AREDL</strong> #{{ request.aredl_rank }}</span>
                                </div>
                                <a class="level-request-video" :href="request.verification_url" target="_blank" rel="noopener">Watch verification video ↗</a>
                                <small class="level-request-date">Requested {{ new Date(request.created_at).toLocaleString() }}</small>
                            </div>
                            <div class="submission-actions level-request-actions">
                                <button class="btn" @click="reviewLevelRequest(request, 'approved')" :disabled="busy">Approve & Add</button>
                                <button class="btn btn-danger" @click="reviewLevelRequest(request, 'rejected')" :disabled="busy">Reject</button>
                            </div>
                        </article>
                    </section>

                    <section v-if="activeAdminTab === 'submissions'" class="admin-section admin-submissions-section">
                    <div class="admin-page-heading"><div><span class="admin-eyebrow">RECORD MODERATION</span><h2>Submission Review ({{ submissions.length }})</h2></div><span class="admin-section-chip">ACTIVE REVIEWS</span></div>
                    <p v-if="loading">Loading submissions...</p>
                    <p v-else-if="!submissions.length">There are no pending submissions.</p>
                    <article v-for="item in submissions" :key="item.id" class="submission-card">
                        <div>
                            <h3 class="admin-submission-player-heading"><PlayerIdentity :username="item.username" :profile="item.playerProfile" size="medium" /> <span>— {{ item.level_name }}</span></h3>
                            <p>{{ item.percent }}%</p>
                            <p><a :href="item.proof_url" target="_blank" rel="noopener">Open video proof</a></p>
                            <p v-if="item.raw_footage_url"><a :href="item.raw_footage_url" target="_blank" rel="noopener">Open raw footage</a></p>
                            <p v-if="item.notes">{{ item.notes }}</p>
                            <div v-if="item.response_notes || item.response_proof_url" class="admin-player-response">
                                <strong>Player response</strong>
                                <p v-if="item.response_notes">{{ item.response_notes }}</p>
                                <p v-if="item.response_proof_url"><a :href="item.response_proof_url" target="_blank" rel="noopener">Open updated proof ↗</a></p>
                                <small v-if="item.responded_at">Sent {{ new Date(item.responded_at).toLocaleString() }}</small>
                            </div>
                            <small>Submitted {{ new Date(item.created_at).toLocaleString() }}</small>
                            <label class="admin-review-note">Moderator note / request for more proof
                                <textarea v-model.trim="item.reviewer_notes" maxlength="1000" rows="2" placeholder="Explain the decision or what additional proof is needed..."></textarea>
                            </label>
                        </div>
                        <div class="submission-actions">
                            <span class="qol-status" :class="item.status">{{ item.status === 'under_review' ? 'Under consideration' : item.status === 'needs_info' ? 'Needs more proof' : 'Pending' }}</span>
                            <button class="btn btn-secondary" @click="review(item, 'under_review')" :disabled="busy">Under consideration</button>
                            <button class="btn btn-secondary" @click="review(item, 'needs_info')" :disabled="busy">Request more proof</button>
                            <button class="btn" @click="review(item, 'approved')" :disabled="busy">Approve</button>
                            <button class="btn btn-danger" @click="review(item, 'rejected')" :disabled="busy">Reject</button>
                        </div>
                    </article>
                    </section>
                        </div>
                    </div>
                </div>
                <div v-else class="submission-form admin-access-denied" role="status">
                    <p class="submission-intro">Signed in as {{ user.user_metadata.global_name || user.user_metadata.full_name || user.user_metadata.name || user.email || 'Discord account' }}, but this Discord account is not approved for staff access.</p>
                    <p v-if="error" class="submission-error">{{ error }}</p>
                    <button class="btn btn-secondary" type="button" @click="logout">Sign Out</button>
                </div>
            </section>
        </main>
    `,
    data: () => ({
        store,
        user: null, submissions: [], levelRequests: [], levels: [], orderedLevels: [], activeAdminTab: 'levels', adminQuickSearch: '',siteConfig:{announcement_enabled:false,announcement_title:'',announcement_message:'',announcement_tone:'info',maintenance_notice_enabled:false,maintenance_notice:'',feature_flags:{player_directory:true,compare_tools:true,time_machine:true,roulette:true,submissions:true}},siteConfigLoading:false,siteConfigSaving:false,siteConfigError:'',siteConfigMessage:'',siteAuditRows:[],siteAuditLoading:false,
        isOwner: false, discordStaffRows: [], newDiscordId: '', newDiscordRole: 'staff',
        playerSignups: [],
        levelsLoading: false, levelLoadError: '',
        personalNameDraft: '', personalAvatarDraft: '', personalCountryDraft: '', countries: COUNTRIES, personalAvatarPreviewError: false,
        leaderboardNameRows: [], leaderboardNameSearch: '', leaderboardNamesLoading: false,
        statisticsLoading: false, statisticsError: '', statisticsHistoryError: '',
        statisticsSnapshots: [], statisticsTopPlayers: [], statisticsRefreshedAt: '',
        statisticsSourceWarnings: [], listDataWarnings: [], aredlRanksAvailable: false,
        statisticsTrendMetric: 'victories', statisticsChartReady: false, statisticsAnimationKey: 0,
        statisticsAnimated: { levels: 0, players: 0, records: 0, victories: 0, creators: 0, verifiers: 0 },
        statisticsAnimationFrame: null,
        originalOrder: [], movedLevelPaths: [],
        dragIndex: null, dragOverIndex: null,
        recordDragIndex: null, recordDragOverIndex: null, recordOrderDirty: false,
        selectedRecordLevel: '',
        levelNameDraft: '',
        levelIdDraft: '',
        creatorDraft: '',
        publisherDraft: '',
        selectedVerifierLevel: '',
        verifierDraft: '',
        selectedVideoLevel: '',
        videoDraft: '',
        loading: false, busy: false, error: '', message: '',
        newLevel: { name: '', id: '', verifier: '', verification: '', percentToQualify: 100 },
    }),
    async mounted() {
        store.staff = false;

        // Subscribe before restoring the session so a successful login is never
        // missed while the initial refresh-token check is still running.
        this.authSubscription = supabase.auth.onAuthStateChange((_event, session) => {
            if (!session) {
                this.user = null;
                store.staff = false;
                this.isOwner = false;
                this.discordStaffRows = [];
                this.submissions = [];
                return;
            }
            this.user = null;
            store.staff = false;
            Promise.resolve().then(() => this.setUser(session.user));
        });

        const { data, error } = await supabase.auth.getSession();
        if (error) {
            console.warn('Could not restore the previous Supabase session:', error);
            this.error = 'Your previous sign-in expired. Please sign in again.';
            // A bad refresh token must not prevent a new password login.
            try {
                await supabase.auth.signOut({ scope: 'local' });
            } catch (clearError) {
                console.warn('Could not clear the expired local session:', clearError);
            }
        }
        if (data?.session) await this.setUser(data.session.user);
    },
    beforeUnmount() {
        this.authSubscription?.data?.subscription?.unsubscribe();
        if (this.statisticsAnimationFrame && typeof window !== 'undefined') {
            window.cancelAnimationFrame(this.statisticsAnimationFrame);
        }
    },
    watch: {
        selectedRecordLevel() { this.persistAdminDrafts(); },
        levelNameDraft() { this.persistAdminDrafts(); },
        levelIdDraft() { this.persistAdminDrafts(); },
        creatorDraft() { this.persistAdminDrafts(); },
        publisherDraft() { this.persistAdminDrafts(); },
        verifierDraft() { this.persistAdminDrafts(); },
        videoDraft() { this.persistAdminDrafts(); },
    },
    computed: {
        recordsForSelectedLevel() {
            const level = this.orderedLevels.find(item => item.path === this.selectedRecordLevel);
            return level ? level.records : [];
        },
        quickSearchLevels() {
            const query = String(this.adminQuickSearch || '').trim().toLowerCase();
            if (!query) return [];
            return (this.orderedLevels || []).filter(level =>
                [level.name, level.creator, level.creators, level.verifier, level.publisher, level.id]
                    .filter(Boolean).join(' ').toLowerCase().includes(query)
            ).slice(0, 12);
        },
        quickSearchPlayers() {
            const query = String(this.adminQuickSearch || '').trim().toLowerCase();
            if (!query) return [];
            return (this.leaderboardNameRows || []).filter(player =>
                [player.username, player.displayName].filter(Boolean).join(' ').toLowerCase().includes(query)
            ).slice(0, 12);
        },
        filteredLeaderboardNameRows() {
            const query = String(this.leaderboardNameSearch || '').toLowerCase();
            if (!query) return this.leaderboardNameRows;
            return this.leaderboardNameRows.filter(player =>
                (player.username + ' ' + player.displayName).toLowerCase().includes(query)
            );
        },
        statisticsMetrics() {
            // Use the same live, post-approval/post-removal list consumed by the
            // public Record Browser and Player Stats Viewer.
            const levels = (this.orderedLevels || []).filter(Boolean);
            const records = levels.flatMap(level => Array.isArray(level.records) ? level.records : []);
            const normalizeIdentity = value => String(value || '').trim().toLowerCase();
            const validCredit = value => {
                const name = String(value || '').trim();
                return name && !['-', 'n/a', 'unknown', 'none', 'null'].includes(name.toLowerCase()) ? name : '';
            };
            // Matches Player Stats Viewer: unique, non-empty record usernames.
            const players = new Set(records.map(record => normalizeIdentity(record.user)).filter(Boolean));
            const verifiers = new Set(levels.map(level => validCredit(level.verifier).toLowerCase()).filter(Boolean));
            const creators = new Set();
            for (const level of levels) {
                let credits = Array.isArray(level.creators) ? level.creators : (level.creators ? [level.creators] : []);
                credits = credits.flatMap(value => typeof value === 'string' ? value.split(',') : [value]);
                const names = credits
                    .map(value => validCredit(typeof value === 'string' ? value : (value?.name || value?.username)))
                    .filter(Boolean);
                // The level detail view falls back to author only when no explicit
                // credited creator names are present.
                if (!names.length && validCredit(level.author)) names.push(validCredit(level.author));
                names.forEach(name => creators.add(name.toLowerCase()));
            }
            // Match the leaderboard's Completed bucket: exactly 100 percent.
            const victories = records.filter(record => Number(record.percent) === 100).length;
            return {
                levels: levels.length,
                players: players.size,
                records: records.length,
                victories,
                creators: creators.size,
                verifiers: verifiers.size,
                mainLevels: Math.min(levels.length, 75),
                legacyLevels: Math.max(0, levels.length - 75),
                aredlRated: this.aredlRanksAvailable
                    ? levels.filter(level => level.aredlMatchedById === true).length
                    : null,
            };
        },
        statisticsCards() {
            const metrics = this.statisticsMetrics;
            return [
                { key: 'levels', label: 'Listed levels', value: this.statisticsAnimated.levels, detail: 'Current public placements' },
                { key: 'players', label: 'Record holders', value: this.statisticsAnimated.players, detail: 'Unique usernames with listed records' },
                { key: 'records', label: 'Total records', value: this.statisticsAnimated.records, detail: 'Completions and progress' },
                { key: 'victories', label: 'Completions', value: this.statisticsAnimated.victories, detail: '100% records on public levels' },
                { key: 'creators', label: 'Credited creators', value: this.statisticsAnimated.creators, detail: 'Unique creator credits' },
                { key: 'verifiers', label: 'Verifiers', value: this.statisticsAnimated.verifiers, detail: 'Unique level verifiers' },
            ].map(card => ({ ...card, target: metrics[card.key] || 0 }));
        },
        statisticsTopLevels() {
            const rows = (this.orderedLevels || []).filter(Boolean).map((level, index) => ({
                path: level.path,
                name: level.name,
                victories: (level.records || []).filter(record => Number(record.percent) === 100).length,
                records: (level.records || []).length,
                rank: index + 1,
            })).filter(item => item.victories > 0)
                .sort((a, b) => b.victories - a.victories || b.records - a.records || a.rank - b.rank)
                .slice(0, 6);
            const max = Math.max(1, ...rows.map(item => item.victories));
            return rows.map(item => ({ ...item, barWidth: item.victories / max * 100 }));
        },
        statisticsTrendBars() {
            const rows = (this.statisticsSnapshots || []).slice().reverse().map(snapshot => {
                const levels = Array.isArray(snapshot.levels) ? snapshot.levels : [];
                const value = this.statisticsTrendMetric === 'levels'
                    ? (Number(snapshot.level_count) || levels.length)
                    : levels.reduce((sum, level) => sum + (this.statisticsTrendMetric === 'records'
                        ? (Number(level.records) || 0)
                        : (Number(level.victors) || 0)), 0);
                const date = String(snapshot.snapshot_date || '');
                const stamp = date ? new Date(date + 'T12:00:00') : null;
                return {
                    date,
                    label: stamp && !Number.isNaN(stamp.getTime()) ? stamp.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : date,
                    fullDate: stamp && !Number.isNaN(stamp.getTime()) ? stamp.toLocaleDateString() : date,
                    value,
                };
            }).filter(item => item.date);
            const max = Math.max(1, ...rows.map(item => item.value));
            return rows.map(item => ({ ...item, height: Math.max(5, item.value / max * 100) }));
        },
    },
    methods: {
        confirmDestructiveAction(message) {
            return !store.confirmDestructiveActions || window.confirm(message);
        },
        countryFlagUrl, countryName,
        openQuickSearchLevel(level) {
            this.activeAdminTab = 'levels';
            this.toggleLevelSettings(level);
        },
        openQuickSearchPlayer(player) {
            this.activeAdminTab = 'leaderboard';
            this.leaderboardNameSearch = player.username;
        },

        formatStatisticsNumber(value) {
            if (value === null || value === undefined || value === '') return '—';
            const number = Number(value);
            return Number.isFinite(number) ? Math.round(number).toLocaleString() : '—';
        },
        setStatisticsTrendMetric(metric) {
            this.statisticsChartReady = false;
            this.statisticsTrendMetric = metric;
            this.$nextTick(() => { this.statisticsChartReady = true; });
        },
        startStatisticsAnimation() {
            const metrics = this.statisticsMetrics;
            const keys = ['levels', 'players', 'records', 'victories', 'creators', 'verifiers'];
            if (this.statisticsAnimationFrame && typeof window !== 'undefined') {
                window.cancelAnimationFrame(this.statisticsAnimationFrame);
            }
            this.statisticsAnimated = Object.fromEntries(keys.map(key => [key, 0]));
            const targets = Object.fromEntries(keys.map(key => [key, Number(metrics[key]) || 0]));
            const reducedMotion = typeof window !== 'undefined'
                && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
            if (reducedMotion || typeof window === 'undefined' || !window.requestAnimationFrame) {
                this.statisticsAnimated = targets;
                return;
            }
            const started = Date.now();
            const duration = 950;
            const tick = () => {
                const progress = Math.min(1, (Date.now() - started) / duration);
                const eased = 1 - Math.pow(1 - progress, 3);
                this.statisticsAnimated = Object.fromEntries(keys.map(key => [
                    key,
                    Math.round(targets[key] * eased),
                ]));
                if (progress < 1) this.statisticsAnimationFrame = window.requestAnimationFrame(tick);
                else this.statisticsAnimationFrame = null;
            };
            this.statisticsAnimationFrame = window.requestAnimationFrame(tick);
        },
        async loadStatistics(refreshList = false) {
            if (this.statisticsLoading) return;
            this.statisticsLoading = true;
            this.statisticsError = '';
            this.statisticsHistoryError = '';
            this.statisticsSourceWarnings = [];
            this.statisticsChartReady = false;
            try {
                if (refreshList || !this.orderedLevels.length) await this.loadLevels();
                else {
                    await this.refreshAredlRanks();
                    await this.captureSnapshot();
                }
                if (!this.orderedLevels.length) throw new Error(this.levelLoadError || 'The public level list could not be loaded.');
                const sourceWarnings = [...this.listDataWarnings];
                if (!this.aredlRanksAvailable) {
                    sourceWarnings.push('Live AREDL rankings could not be refreshed, so AREDL coverage is shown as unavailable.');
                }
                if (this.levelLoadError) sourceWarnings.push(this.levelLoadError);
                const [snapshotResult, leaderboardResult] = await Promise.allSettled([
                    supabase.from('snagd_list_snapshots')
                        .select('snapshot_date,snapshot_at,level_count,levels')
                        .order('snapshot_date', { ascending: false })
                        .limit(14),
                    fetchLeaderboard(),
                ]);
                if (snapshotResult.status === 'fulfilled' && !snapshotResult.value.error) {
                    this.statisticsSnapshots = snapshotResult.value.data || [];
                } else {
                    const reason = snapshotResult.status === 'rejected'
                        ? snapshotResult.reason
                        : snapshotResult.value.error;
                    this.statisticsSnapshots = [];
                    this.statisticsHistoryError = reason?.message || 'Historical snapshots are not available yet.';
                }
                if (leaderboardResult.status === 'fulfilled' && Array.isArray(leaderboardResult.value?.[0])) {
                    const [leaderboardRows, skippedLevels] = leaderboardResult.value;
                    this.statisticsTopPlayers = leaderboardRows.slice(0, 5);
                    if (Array.isArray(skippedLevels) && skippedLevels.length) {
                        sourceWarnings.push(`Leaderboard totals skipped ${skippedLevels.length} level(s) that could not be loaded; top-player rankings may be incomplete.`);
                    }
                } else {
                    this.statisticsTopPlayers = [];
                    sourceWarnings.push('The public leaderboard could not be refreshed, so top-player rankings are unavailable.');
                }
                this.statisticsSourceWarnings = [...new Set(sourceWarnings)];
                this.statisticsRefreshedAt = new Date().toISOString();
                this.statisticsAnimationKey++;
                await this.$nextTick();
                this.startStatisticsAnimation();
                if (typeof window !== 'undefined' && window.requestAnimationFrame) {
                    window.requestAnimationFrame(() => { this.statisticsChartReady = true; });
                } else {
                    this.statisticsChartReady = true;
                }
            } catch (error) {
                this.statisticsError = error.message || 'Could not calculate SNALIST statistics.';
            } finally {
                this.statisticsLoading = false;
            }
        },
        async loadLeaderboardNames() {
            this.leaderboardNamesLoading = true;
            try {
                const [[players, leaderboardErrors], overrideResult, profileResult, signupResult] = await Promise.all([
                    fetchLeaderboard(),
                    supabase.from('snagd_leaderboard_name_overrides')
                        .select('username_key, original_username, display_name'),
                    supabase.from('snagd_user_profiles')
                        .select('leaderboard_username')
                        .not('leaderboard_username', 'is', null),
                    supabase.from('snagd_player_signups')
                        .select('linked_player_name')
                        .eq('status', 'approved')
                        .not('linked_player_name', 'is', null),
                ]);
                if (overrideResult.error) throw overrideResult.error;
                if (profileResult.error) throw profileResult.error;
                if (signupResult.error) throw signupResult.error;
                if (!Array.isArray(players)) throw new Error('Could not load the public leaderboard.');
                if (leaderboardErrors?.length) console.warn('Some leaderboard levels could not be loaded:', leaderboardErrors);
                const accountNames = new Set([
                    ...(profileResult.data || []).map(item => String(item.leaderboard_username || '').trim().toLowerCase()),
                    ...(signupResult.data || []).map(item => String(item.linked_player_name || '').trim().toLowerCase()),
                ].filter(Boolean));
                const overrides = new Map((overrideResult.data || []).map(item => [
                    String(item.username_key || '').toLowerCase(), item,
                ]));
                this.leaderboardNameRows = players.map((player, index) => {
                    const username = String(player.username || player.user || '').trim();
                    const hasAccount = accountNames.has(username.toLowerCase());
                    const override = hasAccount ? null : overrides.get(username.toLowerCase());
                    const displayName = override?.display_name || username;
                    return {
                        key: username.toLowerCase(),
                        username,
                        rank: index + 1,
                        countryCode: player.countryCode || '',
                        points: Number(player.total) || 0,
                        avatarUrl: player.avatarUrl || '',
                        avatarDecorationUrl: player.avatarDecorationUrl || '',
                        displayName,
                        draft: displayName,
                        hasOverride: Boolean(override),
                        hasAccount,
                    };
                }).filter(player => player.username);
            } catch (error) {
                this.error = error.message || 'Could not load leaderboard players.';
            } finally {
                this.leaderboardNamesLoading = false;
            }
        },
        async saveLeaderboardName(player) {
            if (!player || !player.username || player.hasAccount || this.busy) return;
            const displayName = String(player.draft || '').trim();
            if (!displayName || displayName.length > 32) {
                this.error = 'Enter a display name between 1 and 32 characters.';
                return;
            }
            const conflict = this.leaderboardNameRows.find(other =>
                other.key !== player.key && other.displayName.toLowerCase() === displayName.toLowerCase()
            );
            if (conflict) {
                this.error = 'That display name is already being used by ' + conflict.username + '. Choose a unique leaderboard name.';
                return;
            }
            this.error = '';
            this.message = '';
            this.busy = true;
            try {
                if (displayName.toLowerCase() === player.username.toLowerCase()) {
                    const { error } = await supabase.from('snagd_leaderboard_name_overrides')
                        .delete().eq('username_key', player.username.toLowerCase());
                    if (error) throw error;
                    player.hasOverride = false;
                } else {
                    const { error } = await supabase.from('snagd_leaderboard_name_overrides').upsert({
                        username_key: player.username.toLowerCase(),
                        original_username: player.username,
                        display_name: displayName,
                        updated_at: new Date().toISOString(),
                        updated_by: this.user.id,
                    }, { onConflict: 'username_key' });
                    if (error) throw error;
                    player.hasOverride = true;
                }
                player.displayName = player.hasOverride ? displayName : player.username;
                player.draft = player.displayName;
                this.message = player.username + ' will now appear as ' + player.displayName + ' on the leaderboard.';
            } catch (error) {
                this.error = error.message || 'Could not save the leaderboard display name.';
            } finally {
                this.busy = false;
            }
        },
        async resetLeaderboardName(player) {
            if (!player || player.hasAccount || !player.hasOverride || this.busy) return;
            if (!this.confirmDestructiveAction('Restore ' + player.username + ' to their original leaderboard name?')) return;
            this.error = '';
            this.message = '';
            this.busy = true;
            try {
                const { error } = await supabase.from('snagd_leaderboard_name_overrides')
                    .delete().eq('username_key', player.username.toLowerCase());
                if (error) throw error;
                player.displayName = player.username;
                player.draft = player.username;
                player.hasOverride = false;
                this.message = player.username + ' has been restored to their original leaderboard name.';
            } catch (error) {
                this.error = error.message || 'Could not restore the original leaderboard name.';
            } finally {
                this.busy = false;
            }
        },
        async setUser(user) {
            this.user = user;
            const { data, error } = await supabase.from('snagd_staff').select('user_id').eq('user_id', user.id).maybeSingle();
            if (error || !data) {
                store.staff = false;
                this.isOwner = false;
                this.error = error
                    ? 'Your session is active, but Discord staff access could not be verified. Try again in a moment.'
                    : 'This Discord account is not on the SNALIST allowlist. Ask an owner to approve your Discord User ID.';
                return;
            }
            store.staff = true;
            const ownerResult = await supabase.from('snagd_discord_staff_allowlist')
                .select('discord_user_id').limit(1);
            this.isOwner = !ownerResult.error && Array.isArray(ownerResult.data) && ownerResult.data.length > 0;
            await Promise.all([
                this.loadSubmissions(), this.loadLevels(), this.loadLevelRequests(), this.loadPersonalProfile(), this.loadPlayerSignups(false),
                this.isOwner ? this.loadDiscordStaff() : Promise.resolve(),
                this.loadSiteConfig(),
            ]);
            this.restoreAdminDrafts();
        },
        async loadSiteConfig(){if(this.siteConfigLoading)return;this.siteConfigLoading=true;this.siteConfigError='';try{const {data,error}=await supabase.from('snagd_site_config').select('*').eq('id',1).maybeSingle();if(error)throw error;if(data)this.siteConfig={...this.siteConfig,...data,feature_flags:{...this.siteConfig.feature_flags,...(data.feature_flags||{})}};await this.loadSiteAudit();}catch(error){this.siteConfigError=error.message||'Could not load site configuration.';}finally{this.siteConfigLoading=false;}},
        async loadSiteAudit(){this.siteAuditLoading=true;try{const {data,error}=await supabase.from('snagd_admin_audit_log').select('id,action,before_state,after_state,created_at,actor_id').order('created_at',{ascending:false}).limit(40);if(error)throw error;this.siteAuditRows=data||[];}catch(error){this.siteConfigError=this.siteConfigError||(error.message||'Could not load configuration history.');}finally{this.siteAuditLoading=false;}},
        async saveSiteConfig(){if(!this.user||this.siteConfigSaving)return;this.siteConfigSaving=true;this.siteConfigError='';this.siteConfigMessage='';try{const payload={announcement_enabled:Boolean(this.siteConfig.announcement_enabled),announcement_title:String(this.siteConfig.announcement_title||'').trim().slice(0,120),announcement_message:String(this.siteConfig.announcement_message||'').trim().slice(0,600),announcement_tone:['info','success','warning'].includes(this.siteConfig.announcement_tone)?this.siteConfig.announcement_tone:'info',maintenance_notice_enabled:Boolean(this.siteConfig.maintenance_notice_enabled),maintenance_notice:String(this.siteConfig.maintenance_notice||'').trim().slice(0,300),feature_flags:Object.fromEntries(Object.entries(this.siteConfig.feature_flags||{}).filter(([key])=>['player_directory','compare_tools','time_machine','roulette','submissions'].includes(key)).map(([key,value])=>[key,Boolean(value)])),updated_by:this.user.id,updated_at:new Date().toISOString()};const {error}=await supabase.from('snagd_site_config').update(payload).eq('id',1);if(error)throw error;this.siteConfigMessage='Configuration saved. The database recorded the change.';store.siteConfig={...this.siteConfig,feature_flags:{...this.siteConfig.feature_flags}};await this.loadSiteAudit();}catch(error){this.siteConfigError=error.message||'Could not save configuration. Confirm staff access.';}finally{this.siteConfigSaving=false;}},
        exportAdminLevels(format){const rows=(this.orderedLevels||[]).map((level,index)=>({placement:index+1,level_key:level.path,id:level.id,name:level.name,creator:level.creator||level.creators||'',verifier:level.verifier||'',record_count:(level.records||[]).length}));const quote=value=>'"'+String(value??'').replace(/"/g,'""')+'"';const csv=format==='csv';const content=csv?['placement,level_key,id,name,creator,verifier,record_count',...rows.map(row=>Object.values(row).map(quote).join(','))].join('\r\n'):JSON.stringify({schema:'snalist-level-export',version:1,exportedAt:new Date().toISOString(),levels:rows},null,2);const url=URL.createObjectURL(new Blob([content],{type:csv?'text/csv':'application/json'}));const link=document.createElement('a');link.href=url;link.download='snalist-levels.'+(csv?'csv':'json');link.click();URL.revokeObjectURL(url);},
        async loadDiscordStaff() {
            if (!this.isOwner) return;
            const { data, error } = await supabase.from('snagd_discord_staff_allowlist')
                .select('discord_user_id, role, created_at, added_by').order('created_at', { ascending: true });
            if (error) { this.error = error.message || 'Could not load the Discord allowlist.'; return; }
            this.discordStaffRows = data || [];
        },
        async addDiscordStaff() {
            const discordId = String(this.newDiscordId || '').trim();
            if (!/^[0-9]{17,20}$/.test(discordId)) { this.error = 'Enter a valid Discord User ID (17–20 digits).'; return; }
            this.error = ''; this.message = ''; this.busy = true;
            try {
                const { error } = await supabase.from('snagd_discord_staff_allowlist').insert({
                    discord_user_id: discordId, role: this.newDiscordRole, added_by: this.user.id,
                });
                if (error) throw error;
                this.newDiscordId = ''; this.newDiscordRole = 'staff';
                await this.loadDiscordStaff();
                this.message = 'Discord account added. Their staff access activates after they sign in with Discord.';
            } catch (error) { this.error = error.message || 'Could not add that Discord account.'; }
            finally { this.busy = false; }
        },
        async removeDiscordStaff(member) {
            if (!member || this.busy) return;
            if (!this.confirmDestructiveAction('Revoke SNALIST access for Discord account ' + member.discord_user_id + '?')) return;
            this.error = ''; this.message = ''; this.busy = true;
            try {
                const { error } = await supabase.from('snagd_discord_staff_allowlist').delete().eq('discord_user_id', member.discord_user_id);
                if (error) throw error;
                await this.loadDiscordStaff();
                this.message = 'Discord access revoked.';
            } catch (error) { this.error = error.message || 'Could not revoke that Discord account.'; }
            finally { this.busy = false; }
        },
        async loadPlayerSignups(loadPlayers = true) {
            if (loadPlayers && !this.leaderboardNameRows.length) await this.loadLeaderboardNames();
            const { data, error } = await supabase.from('snagd_player_signups')
                .select('user_id,discord_user_id,discord_username,discord_global_name,discord_avatar_url,requested_player_name,linked_player_name,status,created_at,reviewed_at,reviewed_by')
                .order('created_at', { ascending: false });
            if (error) {
                this.error = error.message || 'Could not load player signups. Check the Discord player signup SQL setup.';
                return;
            }
            this.playerSignups = (data || []).map(signup => {
                const requested = String(signup.requested_player_name || '').trim().toLowerCase();
                const match = this.leaderboardNameRows.find(player =>
                    player.username.toLowerCase() === requested || player.displayName.toLowerCase() === requested
                );
                const linkedPlayer = this.leaderboardNameRows.find(player => player.username.toLowerCase() === String(signup.linked_player_name || '').toLowerCase());
                return { ...signup, linkDraft: signup.linked_player_name || match?.username || '', linkedPlayer: linkedPlayer || null };
            });
        },
        async approvePlayerSignup(signup) {
            if (!signup || this.busy || signup.status !== 'pending') return;
            const player = this.leaderboardNameRows.find(item => item.username === signup.linkDraft);
            if (!player) {
                this.error = 'Choose an existing leaderboard player before approving this account.';
                return;
            }
            if (!window.confirm('Link this Discord account to ' + player.username + '? Its existing leaderboard records will be shown under the linked account profile.')) return;
            this.error = ''; this.message = ''; this.busy = true;
            try {
                const { data: profile, error: profileError } = await supabase.from('snagd_user_profiles')
                    .select('display_name,leaderboard_username,avatar_url,bio,country_code,banner_url,avatar_decoration_url')
                    .eq('user_id', signup.user_id).maybeSingle();
                if (profileError) throw profileError;
                const { error: saveProfileError } = await supabase.from('snagd_user_profiles').upsert({
                    user_id: signup.user_id,
                    display_name: profile?.display_name || player.username,
                    leaderboard_username: player.username,
                    avatar_url: profile?.avatar_url || signup.discord_avatar_url || null,
                    bio: profile?.bio || '',
                    country_code: profile?.country_code || null,
                    banner_url: profile?.banner_url || null,
                    avatar_decoration_url: profile?.avatar_decoration_url || null,
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'user_id' });
                if (saveProfileError) throw saveProfileError;

                const { data: updated, error } = await supabase.from('snagd_player_signups').update({
                    status: 'approved',
                    linked_player_name: player.username,
                    reviewed_at: new Date().toISOString(),
                    reviewed_by: this.user.id,
                }).eq('user_id', signup.user_id).eq('status', 'pending').select('user_id').maybeSingle();
                if (error) throw error;
                if (!updated) throw new Error('This signup has already been reviewed. Refresh the list.');
                await this.loadPlayerSignups();
                this.message = signup.discord_global_name || signup.discord_username
                    ? (signup.discord_global_name || signup.discord_username) + ' is now linked to ' + player.username + '.'
                    : 'Player account linked to ' + player.username + '.';
            } catch (error) {
                this.error = error.message || 'Could not approve and link this player. Check the player-signup and profile permissions in Supabase.';
            } finally { this.busy = false; }
        },
        async rejectPlayerSignup(signup) {
            if (!signup || this.busy || signup.status !== 'pending') return;
            if (!this.confirmDestructiveAction('Reject the player signup/link request from ' + (signup.discord_global_name || signup.discord_username || 'this Discord account') + '?')) return;
            this.error = ''; this.message = ''; this.busy = true;
            try {
                const { error } = await supabase.from('snagd_player_signups').update({
                    status: 'rejected',
                    reviewed_at: new Date().toISOString(),
                    reviewed_by: this.user.id,
                    linked_player_name: null,
                }).eq('user_id', signup.user_id).eq('status', 'pending');
                if (error) throw error;
                await this.loadPlayerSignups();
                this.message = 'Player signup marked as rejected.';
            } catch (error) {
                this.error = error.message || 'Could not reject this player signup.';
            } finally { this.busy = false; }
        },
        async loadPersonalProfile() {
            try {
                const { data, error } = await supabase.from('snagd_user_profiles')
                    .select('display_name, avatar_url, country_code').eq('user_id', this.user.id).maybeSingle();
                if (error) throw error;
                this.personalNameDraft = data?.display_name || this.user.user_metadata?.global_name || this.user.user_metadata?.full_name || this.user.user_metadata?.name || this.user.email?.split('@')[0] || 'Discord user';
                this.personalAvatarDraft = data?.avatar_url || '';
                this.personalCountryDraft = data?.country_code || '';
            } catch (error) {
                this.error = error.message || 'Could not load your profile.';
            }
        },
        async savePersonalProfile() {
            this.error = ''; this.message = '';
            const avatarUrl = this.personalAvatarDraft.trim();
            const displayName = this.personalNameDraft.trim();
            if (!displayName) { this.error = 'Please enter a display name.'; return; }
            if (this.personalCountryDraft && !COUNTRIES.some(country => country.code === this.personalCountryDraft)) {
                this.error = 'Choose a valid country.';
                return;
            }
            if (avatarUrl && !/^https?:\/\//i.test(avatarUrl)) {
                this.error = 'Please enter a valid public image URL beginning with https://.';
                return;
            }
            this.busy = true;
            try {
                const { error } = await supabase.from('snagd_user_profiles').upsert({
                    user_id: this.user.id,
                    display_name: displayName,
                    avatar_url: avatarUrl || null,
                    country_code: this.personalCountryDraft || null,
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'user_id' });
                if (error) throw error;
                this.message = 'Your personal profile has been saved.';
                this.personalAvatarPreviewError = false;
            } catch (error) {
                this.error = error.message || 'Could not save your profile. Check the user-profile SQL setup.';
            } finally { this.busy = false; }
        },
        async login() {
            this.error = ''; this.message = ''; this.busy = true;
            this.user = null; store.staff = false; this.isOwner = false;
            try {
                await supabase.auth.signOut({ scope: 'local' });
                const redirectTo = window.location.origin + window.location.pathname + '#/admin';
                const { error } = await supabase.auth.signInWithOAuth({
                    provider: 'discord', options: { redirectTo, scopes: 'identify' },
                });
                if (error) throw error;
            } catch (error) {
                this.busy = false;
                this.error = error.message || 'Could not start Discord sign-in.';
            }
        },
        async logout() {
            await supabase.auth.signOut();
            this.user = null; store.staff = false; this.submissions = []; this.playerSignups = [];
        },
        async loadLevels() {
            this.levelsLoading = true;
            this.levelLoadError = '';
            try {
                await this.loadOrder();
                if (!Array.isArray(this.orderedLevels)) this.orderedLevels = [];
                await Promise.all([this.refreshAredlRanks(), this.refreshIdlRanks()]);
                const { data, error } = await supabase.from('snagd_levels')
                    .select('level_key, id, name, verifier')
                    .order('created_at', { ascending: true });
                if (error) {
                    // Built-in levels are already available from the public list;
                    // a missing optional registry table should not hide those entries.
                    console.warn('Could not load the optional staff-added level registry:', error.message);
                    this.levels = [];
                } else {
                    this.levels = data || [];
                }
                await this.captureSnapshot();
                if (!this.orderedLevels.length) {
                    this.levelLoadError = 'The public list returned no levels. Check the list data files and try refreshing.';
                }
            } catch (error) {
                console.error('Could not load admin levels:', error);
                this.levelLoadError = error.message || 'Could not load the public levels. Try refreshing.';
            } finally {
                this.levelsLoading = false;
            }
        },
        async captureSnapshot() {
            if (!this.user || !this.orderedLevels.length) return;
            if (this.listDataWarnings.length) {
                console.warn('Skipping the daily SNALIST snapshot because one or more level files failed to load.');
                return;
            }
            const now = new Date();
            const snapshotDate = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
            const levels = this.orderedLevels.map((level, index) => ({
                path: level.path,
                name: level.name,
                rank: index + 1,
                aredlRank: Number(level.aredlRank) || null,
                idlRank: Number(level.idlRank) || null,
                victors: (level.records || []).filter(record => Number(record.percent) === 100).length,
                records: (level.records || []).length,
            }));
            const { error } = await supabase.from('snagd_list_snapshots').upsert({
                snapshot_date: snapshotDate,
                snapshot_at: new Date().toISOString(),
                level_count: levels.length,
                levels,
                created_by: this.user.id,
            }, { onConflict: 'snapshot_date' });
            if (error) {
                console.warn('Could not capture the daily SNALIST snapshot:', error.message);
            }
        },
        async refreshAredlRanks() {
            this.aredlRanksAvailable = false;
            try {
                const response = await fetch('https://api.aredl.net/v2/api/aredl/levels', {
                    headers: { Accept: 'application/json' },
                });
                if (!response.ok) throw new Error('AREDL API returned ' + response.status);
                const payload = await response.json();
                const placements = Array.isArray(payload)
                    ? payload
                    : (payload.data || payload.levels || payload.items || payload.results || []);
                if (!Array.isArray(placements) || !placements.length) {
                    throw new Error('AREDL API returned an unexpected or empty level list');
                }
                const rankById = new Map();
                const rankByName = new Map();
                const normalizeName = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                for (const item of placements) {
                    const gameId = item.level_id ?? item.gd_level_id ?? item.gd_id ?? item.levelId;
                    const rank = Number(item.position ?? item.rank ?? item.placement);
                    if (!Number.isFinite(rank) || rank <= 0) continue;
                    if (gameId !== null && gameId !== undefined) rankById.set(String(gameId), rank);
                    const name = normalizeName(item.name ?? item.title ?? item.level_name);
                    if (name) rankByName.set(name, rank);
                }
                if (!rankById.size) {
                    throw new Error('AREDL did not return usable Geometry Dash IDs for exact coverage matching.');
                }
                this.orderedLevels = this.orderedLevels.map(level => {
                    const gameId = String(level.id);
                    return {
                        ...level,
                        aredlRank: rankById.get(gameId) ?? rankByName.get(normalizeName(level.name)) ?? null,
                        // Coverage totals only count exact Geometry Dash ID matches;
                        // display-only name fallbacks must not inflate the statistic.
                        aredlMatchedById: rankById.has(gameId),
                    };
                });
                this.aredlRanksAvailable = true;
            } catch (error) {
                this.aredlRanksAvailable = false;
                console.warn('Could not refresh admin AREDL placements:', error);
            }
        },
        async refreshIdlRanks() {
            try {
                // Use the same-origin snapshot maintained by the scheduled GitHub Actions sync.
                let response = await fetch('./data/idl-levels.json', { cache: 'no-cache' });
                if (!response.ok) {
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
                if (!Array.isArray(idlLevels) || !idlLevels.length) {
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
                    if (name && Number.isFinite(rank) && rank > 0) rankByName.set(name, rank);
                }

                let matched = 0;
                this.orderedLevels = this.orderedLevels.map(level => {
                    const rank = rankByName.get(normalizeName(level.name)) ?? null;
                    if (rank !== null) matched++;
                    return {
                        ...level,
                        idlRank: rank,
                        idlTier: rank === null ? null : rank <= 75 ? 'Main' : rank <= 150 ? 'Extended' : 'Legacy',
                    };
                });
                console.info('Admin IDL placements loaded:', matched, 'of', this.orderedLevels.length, 'SNAGD levels matched.');
            } catch (error) {
                console.warn('Could not refresh admin IDL placements:', error);
            }
        },
        async loadOrder() {
            const list = await fetchList();
            if (!Array.isArray(list)) {
                this.listDataWarnings = ['The public level list could not be loaded; statistics cannot be treated as complete.'];
                this.orderedLevels = [];
            } else {
                const failedFiles = list.filter(entry => !entry?.[0] && entry?.[1]).length;
                this.listDataWarnings = failedFiles
                    ? [`${failedFiles} level file(s) failed to load; level and record totals may be incomplete.`]
                    : [];
                this.orderedLevels = list.filter(([level]) => !!level).map(([level]) => ({ ...level, moveTo: null }));
            }
            this.originalOrder = this.orderedLevels.map(level => level.path);
            this.movedLevelPaths = [];
            if (!this.selectedVerifierLevel && this.orderedLevels.length) {
                this.selectedVerifierLevel = this.orderedLevels[0].path;
                this.loadVerifierDraft();
            } else if (this.selectedVerifierLevel) {
                this.loadVerifierDraft();
            }
            if (!this.selectedVideoLevel && this.orderedLevels.length) {
                this.selectedVideoLevel = this.orderedLevels[0].path;
                this.loadVideoDraft();
            } else if (this.selectedVideoLevel) {
                this.loadVideoDraft();
            }
        },
        isSettingsLocked(level) {
            return !!level && LOCKED_PLACEMENT_KEYS.has(level.path);
        },
        isPlacementLocked(level) {
            return !!level && isPlacementLockedPath(level.path);
        },
        startLevelDrag(index, event) {
            if (this.busy || this.isPlacementLocked(this.orderedLevels[index])) {
                event.preventDefault();
                return;
            }
            this.dragIndex = index;
            this.dragOverIndex = index;
            if (event.dataTransfer) {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', String(index));
            }
        },
        dropLevel(toIndex) {
            const fromIndex = this.dragIndex;
            this.endLevelDrag();
            if (fromIndex === null || fromIndex === toIndex || this.isPlacementLocked(this.orderedLevels[fromIndex])) return;
            this.moveLevel(fromIndex, toIndex);
        },
        endLevelDrag() {
            this.dragIndex = null;
            this.dragOverIndex = null;
        },
        moveLevel(fromIndex, toIndex) {
            if (toIndex < 0 || toIndex >= this.orderedLevels.length || fromIndex === toIndex) return;
            const moved = this.orderedLevels[fromIndex];
            if (this.isPlacementLocked(moved) || this.isPlacementLocked(this.orderedLevels[toIndex])) return;
            const fixedSlots = new Map();
            this.orderedLevels.forEach((level, index) => {
                if (this.isPlacementLocked(level)) fixedSlots.set(index, level);
            });
            const unlocked = this.orderedLevels.filter(level => !this.isPlacementLocked(level));
            const fromUnlocked = this.orderedLevels.slice(0, fromIndex).filter(level => !this.isPlacementLocked(level)).length;
            const toUnlocked = this.orderedLevels.slice(0, toIndex).filter(level => !this.isPlacementLocked(level)).length;
            unlocked.splice(toUnlocked, 0, unlocked.splice(fromUnlocked, 1)[0]);
            let cursor = 0;
            this.orderedLevels = this.orderedLevels.map((level, index) =>
                fixedSlots.has(index) ? fixedSlots.get(index) : unlocked[cursor++]
            );
            if (!this.movedLevelPaths.includes(moved.path)) this.movedLevelPaths.push(moved.path);
            this.orderedLevels.forEach(level => { level.moveTo = null; });
        },
        async lockLevel(level) {
            if (!level || this.isPlacementLocked(level) || this.busy) return;
            const position = this.orderedLevels.findIndex(item => item.path === level.path);
            if (position < 0) return;
            const confirmed = this.confirmDestructiveAction(
                'Lock "' + level.name + '" at its current placement (#' + (position + 1) + ')?\\n\\n'
                + 'This level will stay in this exact position when the list is reordered. Unlocking requires a request to the list owner.'
            );
            if (!confirmed) return;
            this.error = '';
            this.message = '';
            this.busy = true;
            try {
                const { error } = await supabase.from('snagd_placement_locks').insert({
                    level_key: level.path,
                    position,
                    locked_by: this.user.id,
                });
                if (error) throw error;
                LOCKED_PLACEMENT_POSITIONS.set(level.path, position);
                this.message = level.name + ' is now locked at placement #' + (position + 1) + '. To unlock it, ask the list owner in ChatGPT.';
            } catch (error) {
                this.error = error.message || 'Could not lock this placement. Run the placement-locks SQL setup in Supabase first.';
            } finally {
                this.busy = false;
            }
        },
        async saveOrder() {
            const previousPositions = new Map(this.originalOrder.map((path, index) => [path, index]));
            const changedLevels = this.orderedLevels
                .map((level, index) => ({
                    name: level.name,
                    from: previousPositions.has(level.path) ? previousPositions.get(level.path) + 1 : null,
                    to: index + 1,
                }))
                .filter(item => item.from !== item.to);
            if (!changedLevels.length) {
                this.message = 'There are no placement changes to save.';
                return;
            }
            const preview = changedLevels.slice(0, 8).map(item =>
                item.name + ': ' + (item.from === null ? 'new' : '#' + item.from) + ' → #' + item.to
            ).join('\n');
            const remaining = changedLevels.length > 8
                ? '\n…and ' + (changedLevels.length - 8) + ' more level(s).'
                : '';
            const confirmation = 'Commit these ' + changedLevels.length + ' placement change(s) to the public list?\n\n'
                + preview + remaining
                + '\n\nThis will update the live list and send placement announcements.';
            if (!this.confirmDestructiveAction(confirmation)) return;

            this.error = ''; this.message = ''; this.busy = true;
            try {
                // Locked levels remain in their exact slots; unlocked levels reorder around them.
                const previousPositions = new Map(this.originalOrder.map((path, index) => [path, index]));
                const rows = this.orderedLevels.map((level, position) => ({ level_key: level.path, position }));
                const { error } = await supabase.from('snagd_list_order').upsert(rows, { onConflict: 'level_key' });
                if (error) throw error;

                const movedLevels = this.movedLevelPaths
                    .map(path => {
                        const index = this.orderedLevels.findIndex(level => level.path === path);
                        if (index < 0 || previousPositions.get(path) === index) return null;
                        const level = this.orderedLevels[index];
                        return {
                            eventType: 'level_moved',
                            levelName: level.name,
                            rank: index + 1,
                            aboveName: index > 0 ? this.orderedLevels[index - 1].name : '',
                            belowName: index < this.orderedLevels.length - 1 ? this.orderedLevels[index + 1].name : '',
                        };
                    })
                    .filter(Boolean);

                let historyMessage = '';
                const historyEvents = this.orderedLevels.flatMap((level, index) => {
                    const oldIndex = previousPositions.get(level.path);
                    const newRank = index + 1;
                    if (oldIndex === index) return [];
                    return [{
                        level_key: level.path,
                        level_name: level.name,
                        event_type: oldIndex === undefined ? 'added' : 'repositioned',
                        previous_rank: oldIndex === undefined ? null : oldIndex + 1,
                        new_rank: newRank,
                        reason: oldIndex === undefined ? 'Added to the public list.' : 'List order updated by staff.',
                        changed_by: this.user.id,
                    }];
                });
                if (historyEvents.length) {
                    const { error: historyError } = await supabase.from('snagd_placement_history').insert(historyEvents);
                    if (historyError) {
                        console.warn('List order saved, but placement history could not be recorded:', historyError);
                        historyMessage = ' Placement history was not saved; run the placement-history SQL setup in Supabase.';
                    }
                }

                let announcementMessage = '';
                if (movedLevels.length) {
                    const results = await Promise.all(movedLevels.map(activity => this.announceActivity(activity)));
                    const sent = results.filter(Boolean).length;
                    announcementMessage = sent === results.length
                        ? ' Discord announcements sent to both servers!'
                        : ' Some Discord announcements failed; check the webhook setup.';
                }

                this.originalOrder = this.orderedLevels.map(level => level.path);
                this.movedLevelPaths = [];
                await this.captureSnapshot();
                this.message = 'The public list order has been saved.' + historyMessage + announcementMessage;
                this.orderedLevels.forEach(level => { level.moveTo = null; });
            } catch (error) {
                this.error = error.message || 'Could not save the list order. Check that the list-order SQL setup has been run.';
            } finally { this.busy = false; }
        },
        persistAdminDrafts() {
            if (!this.user) return;
            try {
                localStorage.setItem('snagdAdminDrafts:' + this.user.id, JSON.stringify({
                    selectedRecordLevel: this.selectedRecordLevel,
                    levelNameDraft: this.levelNameDraft,
                    levelIdDraft: this.levelIdDraft,
                    creatorDraft: this.creatorDraft,
                    publisherDraft: this.publisherDraft,
                    verifierDraft: this.verifierDraft,
                    videoDraft: this.videoDraft,
                }));
            } catch (error) {
                console.warn('Could not save admin drafts locally:', error);
            }
        },
        restoreAdminDrafts() {
            if (!this.user) return;
            try {
                const raw = localStorage.getItem('snagdAdminDrafts:' + this.user.id);
                if (!raw) return;
                const draft = JSON.parse(raw);
                const levelExists = this.orderedLevels.some(level => level.path === draft.selectedRecordLevel);
                if (!levelExists) return;
                this.selectedRecordLevel = draft.selectedRecordLevel;
                this.loadLevelManagementDrafts();
                for (const field of ['levelNameDraft', 'levelIdDraft', 'creatorDraft', 'publisherDraft', 'verifierDraft', 'videoDraft']) {
                    if (typeof draft[field] === 'string') this[field] = draft[field];
                }
            } catch (error) {
                console.warn('Could not restore admin drafts:', error);
            }
        },
        loadLevelManagementDrafts() {
            this.selectedVideoLevel = this.selectedRecordLevel;
            this.selectedVerifierLevel = this.selectedRecordLevel;
            this.recordOrderDirty = false;
            this.endRecordDrag();
            this.loadLevelSettingsDrafts();
            this.loadVerifierDraft();
            this.loadVideoDraft();
        },
        toggleLevelSettings(level) {
            if (LOCKED_PLACEMENT_KEYS.has(level.path)) return;
            if (this.selectedRecordLevel === level.path) {
                this.selectedRecordLevel = '';
                this.recordOrderDirty = false;
                this.endRecordDrag();
                return;
            }
            this.selectedRecordLevel = level.path;
            this.loadLevelManagementDrafts();
        },
        loadLevelSettingsDrafts() {
            const level = this.orderedLevels.find(item => item.path === this.selectedRecordLevel);
            if (!level) return;
            this.levelNameDraft = level.name || '';
            this.levelIdDraft = String(level.id ?? '');
            const creatorValues = Array.isArray(level.creators)
                ? level.creators
                : (typeof level.creators === 'string' && level.creators.trim()
                    ? level.creators.split(',')
                    : (level.author ? [level.author] : []));
            this.creatorDraft = creatorValues
                .map(creator => typeof creator === 'string'
                    ? creator.trim()
                    : String(creator?.name || creator?.username || '').trim())
                .filter(Boolean)
                .join(', ');
            this.publisherDraft = level.publisher || '';
        },
        recordKey(record) {
            return JSON.stringify([String(record.user || ''), String(record.link || ''), Number(record.percent), Number(record.hz)]);
        },
        startRecordDrag(index, event) {
            if (this.busy) { event.preventDefault(); return; }
            this.recordDragIndex = index;
            this.recordDragOverIndex = index;
            if (event.dataTransfer) {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', String(index));
            }
        },
        dropRecord(toIndex) {
            const fromIndex = this.recordDragIndex;
            this.endRecordDrag();
            if (fromIndex === null || fromIndex === toIndex) return;
            const level = this.orderedLevels.find(item => item.path === this.selectedRecordLevel);
            if (!level) return;
            const moved = level.records.splice(fromIndex, 1)[0];
            level.records.splice(toIndex, 0, moved);
            this.recordOrderDirty = true;
        },
        endRecordDrag() {
            this.recordDragIndex = null;
            this.recordDragOverIndex = null;
        },
        async saveRecordOrder() {
            const level = this.orderedLevels.find(item => item.path === this.selectedRecordLevel);
            if (!level || !this.recordOrderDirty) return;
            this.error = ''; this.message = ''; this.busy = true;
            try {
                const { error } = await supabase.from('snagd_record_order').upsert({
                    level_key: level.path,
                    record_order: level.records.map(record => this.recordKey(record)),
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'level_key' });
                if (error) throw error;
                this.recordOrderDirty = false;
                this.message = 'Record order for ' + level.name + ' has been saved.';
            } catch (error) {
                this.error = error.message || 'Could not save record order. Check that the record-order SQL setup has been run.';
            } finally { this.busy = false; }
        },
        loadVerifierDraft() {
            const level = this.orderedLevels.find(item => item.path === this.selectedVerifierLevel);
            this.verifierDraft = level ? (level.verifier || '') : '';
        },
        loadVideoDraft() {
            const level = this.orderedLevels.find(item => item.path === this.selectedVideoLevel);
            this.videoDraft = level ? (level.verification || '') : '';
        },
        async saveLevelSettings() {
            const level = this.orderedLevels.find(item => item.path === this.selectedRecordLevel);
            if (!level) return;
            const name = this.levelNameDraft.trim();
            const id = Number(this.levelIdDraft);
            const creators = this.creatorDraft.split(',').map(value => value.trim()).filter(Boolean);
            const publisher = this.publisherDraft.trim();
            const verifier = this.verifierDraft.trim();
            const verification = this.videoDraft.trim();
            if (!name) { this.error = 'Level name cannot be empty.'; return; }
            if (!Number.isSafeInteger(id) || id <= 0) { this.error = 'Enter a valid positive Geometry Dash level ID.'; return; }
            if (!verifier) { this.error = 'Verifier cannot be empty.'; return; }
            if (verification) {
                let parsed;
                try { parsed = new URL(verification); } catch { this.error = 'Enter a valid YouTube URL.'; return; }
                if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be'].includes(parsed.hostname.toLowerCase())) {
                    this.error = 'Please use a YouTube video URL.';
                    return;
                }
            }
            this.error = ''; this.message = ''; this.busy = true;
            try {
                const { error } = await supabase.from('snagd_level_metadata_overrides').upsert({
                    level_key: level.path,
                    name,
                    level_id: id,
                    creators,
                    publisher,
                    verifier,
                    verification,
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'level_key' });
                if (error) throw error;

                // Keep the existing dedicated overrides in sync for compatibility.
                const [verifierResult, videoResult] = await Promise.all([
                    supabase.from('snagd_verifier_overrides').upsert({ level_key: level.path, verifier, updated_at: new Date().toISOString() }, { onConflict: 'level_key' }),
                    supabase.from('snagd_video_overrides').upsert({ level_key: level.path, verification, updated_at: new Date().toISOString() }, { onConflict: 'level_key' }),
                ]);
                if (verifierResult.error) throw verifierResult.error;
                if (videoResult.error) throw videoResult.error;

                level.name = name;
                level.id = id;
                level.author = creators[0] || '';
                level.creators = creators;
                level.publisher = publisher;
                level.verifier = verifier;
                level.verification = verification;
                const previousRank = this.orderedLevels.findIndex(item => item.path === level.path) + 1;
                const customLevel = this.levels.find(item => item.level_key === level.path);
                if (customLevel) {
                    customLevel.name = name;
                    customLevel.id = id;
                    customLevel.verifier = verifier;
                }
                this.message = 'Settings for ' + name + ' have been saved.';
            } catch (error) {
                this.error = error.message || 'Could not save level settings. Check that the level-metadata SQL setup has been run.';
            } finally { this.busy = false; }
        },
        async saveVideoLink() {
            const level = this.orderedLevels.find(item => item.path === this.selectedVideoLevel);
            const verification = this.videoDraft.trim();
            if (!level || !verification) return;
            let parsed;
            try {
                parsed = new URL(verification);
            } catch {
                this.error = 'Enter a valid YouTube URL.';
                return;
            }
            if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be'].includes(parsed.hostname.toLowerCase())) {
                this.error = 'Please use a YouTube video URL.';
                return;
            }
            this.error = ''; this.message = ''; this.busy = true;
            try {
                const { error } = await supabase.from('snagd_video_overrides').upsert({
                    level_key: level.path,
                    verification,
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'level_key' });
                if (error) throw error;
                level.verification = verification;
                this.message = 'YouTube link for ' + level.name + ' updated.';
            } catch (error) {
                this.error = error.message || 'Could not update the YouTube link. Check that the video override SQL setup has been run.';
            } finally { this.busy = false; }
        },
        async saveVerifier() {
            const level = this.orderedLevels.find(item => item.path === this.selectedVerifierLevel);
            const verifier = this.verifierDraft.trim();
            if (!level || !verifier) return;
            this.error = ''; this.message = ''; this.busy = true;
            try {
                const { error } = await supabase.from('snagd_verifier_overrides').upsert({
                    level_key: level.path,
                    verifier,
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'level_key' });
                if (error) throw error;
                level.verifier = verifier;
                const customLevel = this.levels.find(item => item.level_key === level.path);
                if (customLevel) customLevel.verifier = verifier;
                this.message = 'Verifier for ' + level.name + ' updated to ' + verifier + '.';
            } catch (error) {
                this.error = error.message || 'Could not update the verifier. Check that the verifier override SQL setup has been run.';
            } finally { this.busy = false; }
        },
        async loadLevelRequests() {
            const { data, error } = await supabase.from('snagd_level_requests')
                .select('*').eq('status', 'pending').order('created_at', { ascending: true });
            if (error) this.error = error.message;
            else {
                const { byName } = await fetchPlayerProfiles();
                this.levelRequests = (data || []).map(item => ({
                    ...item,
                    verifierProfile: byName.get(String(item.verifier || '').trim().toLowerCase()) || null,
                }));
            }
        },
        async reviewLevelRequest(request, status) {
            this.error = ''; this.message = ''; this.busy = true;
            try {
                if (status === 'approved') {
                    const levelKey = request.level_name.toLowerCase()
                        .normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '')
                        .replace(/[^a-z0-9]+/g, '').slice(0, 60);
                    if (!levelKey) throw new Error('The level name must contain letters or numbers.');
                    const { error: addError } = await supabase.from('snagd_levels').insert({
                        level_key: levelKey,
                        id: request.level_id,
                        name: request.level_name,
                        verifier: request.verifier,
                        verification: request.verification_url,
                        percent_to_qualify: 100,
                    });
                    if (addError) {
                        if (addError.code === '23505') throw new Error('A level with that name or Geometry Dash ID already exists.');
                        throw addError;
                    }
                }
                const { error } = await supabase.from('snagd_level_requests')
                    .update({ status, reviewed_at: new Date().toISOString() }).eq('id', request.id);
                if (error) throw error;
                const announcementSent = await this.announceActivity({
                    eventType: status === 'approved' ? 'level_added' : 'level_request_rejected',
                    levelName: request.level_name,
                    levelId: request.level_id,
                    verifier: request.verifier,
                });
                this.message = (status === 'approved'
                    ? request.level_name + ' was approved and automatically placed using its AREDL rank.'
                    : request.level_name + ' request was rejected.') +
                    (announcementSent ? ' Discord announcement sent!' : ' Discord announcement failed. Check the webhook setup.');
                await Promise.all([this.loadLevelRequests(), this.loadLevels()]);
                if (status === 'approved' && Number.isInteger(Number(request.aredl_rank)) && Number(request.aredl_rank) > 0) {
                    const addedIndex = this.orderedLevels.findIndex(level => level.path === request.level_name.toLowerCase()
                        .normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '')
                        .replace(/[^a-z0-9]+/g, '').slice(0, 60));
                    if (addedIndex >= 0) {
                        const [addedLevel] = this.orderedLevels.splice(addedIndex, 1);
                        const targetIndex = Math.min(Number(request.aredl_rank) - 1, this.orderedLevels.length);
                        this.orderedLevels.splice(targetIndex, 0, addedLevel);
                        const rows = this.orderedLevels.map((level, position) => ({ level_key: level.path, position }));
                        const { error: orderError } = await supabase.from('snagd_list_order').upsert(rows, { onConflict: 'level_key' });
                        if (orderError) throw orderError;
                        this.originalOrder = this.orderedLevels.map(level => level.path);
                        this.movedLevelPaths = [];
                    }
                }
            } catch (error) {
                this.error = error.message || 'Could not review this level request.';
            } finally { this.busy = false; }
        },
        async announceActivity(activity) {
            try {
                const { error } = await supabase.functions.invoke('announce-new-level', { body: activity });
                if (error) {
                    console.error('Discord announcement failed:', error);
                    return false;
                }
                return true;
            } catch (error) {
                console.error('Discord announcement failed:', error);
                return false;
            }
        },
        async loadSubmissions() {
            this.loading = true;
            const { data, error } = await supabase.from('snagd_submissions').select('*').in('status', ['pending', 'under_review', 'needs_info']).order('created_at', { ascending: true });
            if (error) this.error = error.message;
            else {
                const { byName } = await fetchPlayerProfiles();
                this.submissions = (data || []).map(item => ({
                    ...item,
                    playerProfile: byName.get(String(item.username || '').trim().toLowerCase()) || null,
                }));
            }
            this.loading = false;
        },
        async addLevel() {
            this.error = ''; this.message = '';
            const id = Number(this.newLevel.id);
            if (!Number.isSafeInteger(id) || id <= 0) {
                this.error = 'Enter a valid positive Geometry Dash level ID.';
                return;
            }
            const levelKey = this.newLevel.name.toLowerCase()
                .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9]+/g, '').slice(0, 60);
            if (!levelKey) { this.error = 'The level name must contain letters or numbers.'; return; }
            this.busy = true;
            try {
                const { error } = await supabase.from('snagd_levels').insert({
                    level_key: levelKey,
                    id,
                    name: this.newLevel.name,
                    verifier: this.newLevel.verifier,
                    verification: this.newLevel.verification,
                    percent_to_qualify: this.newLevel.percentToQualify,
                });
                if (error) {
                    if (error.code === '23505') throw new Error('A level with that generated ID or name already exists.');
                    throw error;
                }
                const addedRank = this.orderedLevels.length + 1;
                let historyNote = '';
                const { error: historyError } = await supabase.from('snagd_placement_history').insert({
                    level_key: levelKey,
                    level_name: this.newLevel.name,
                    event_type: 'added',
                    previous_rank: null,
                    new_rank: addedRank,
                    reason: 'Added to the public list.',
                    changed_by: this.user.id,
                });
                if (historyError) {
                    console.warn('Level added, but its placement history could not be recorded:', historyError);
                    historyNote = ' Placement history will work after the placement-history SQL setup is installed.';
                }
                this.message = this.newLevel.name + ' was added. It is now available for record submissions and appears at the bottom of the list.' + historyNote;
                this.newLevel = { name: '', id: '', verifier: '', verification: '', percentToQualify: 100 };
                await this.loadLevels();
            } catch (error) {
                this.error = error.message || 'Could not add the level.';
            } finally { this.busy = false; }
        },
        async deleteLevel(level) {
            if (!this.confirmDestructiveAction('Remove "' + level.name + '" from the public list? This also removes it from the submission dropdown.')) return;
            this.error = ''; this.message = ''; this.busy = true;
            try {
                // Capture the level's current position before removing it from the list.
                const previousRank = this.orderedLevels.findIndex(item => item.path === level.path) + 1;
                const customLevel = this.levels.find(item => item.level_key === level.path);
                if (customLevel) {
                    const { error } = await supabase.from('snagd_levels').delete().eq('level_key', level.path);
                    if (error) throw error;
                    this.levels = this.levels.filter(item => item.level_key !== level.path);
                } else {
                    const { error } = await supabase.from('snagd_hidden_levels').upsert({
                        level_key: level.path,
                        hidden_by: this.user.id,
                        updated_at: new Date().toISOString(),
                    }, { onConflict: 'level_key' });
                    if (error) throw error;
                }
                const { error: historyError } = await supabase.from('snagd_placement_history').insert({
                    level_key: level.path,
                    level_name: level.name,
                    event_type: 'removed',
                    previous_rank: previousRank > 0 ? previousRank : null,
                    new_rank: null,
                    reason: 'Removed from the public list.',
                    changed_by: this.user.id,
                });
                if (historyError) console.warn('Level removed, but placement history could not be recorded:', historyError);
                this.orderedLevels = this.orderedLevels.filter(item => item.path !== level.path);
                this.originalOrder = this.orderedLevels.map(item => item.path);
                this.movedLevelPaths = [];
                await this.captureSnapshot();
                this.selectedRecordLevel = '';
                const announcementSent = await this.announceActivity({
                    eventType: 'level_removed',
                    levelName: level.name,
                    levelId: level.id,
                    verifier: level.verifier,
                });
                this.message = level.name + ' was removed from the public list.' +
                    (announcementSent ? ' Discord announcement sent!' : ' Discord announcement failed.');
            } catch (error) {
                this.error = error.message || 'Could not remove this level. If this is a built-in level, confirm the hidden-level SQL setup has been run in Supabase.';
            } finally { this.busy = false; }
        },
        async deleteRecord(record) {
            const level = this.orderedLevels.find(item => item.path === this.selectedRecordLevel);
            if (!level) return;
            if (!this.confirmDestructiveAction('Remove ' + record.user + '\'s ' + record.percent + '% record from ' + level.name + '?')) return;
            this.error = ''; this.message = ''; this.busy = true;
            try {
                // Insert-only is intentional: the table's staff policy grants INSERT, not UPDATE.
                // A duplicate marker means this record was already removed previously.
                const { error } = await supabase.from('snagd_removed_records').insert({
                    level_key: level.path,
                    username: record.user,
                    proof_url: record.link,
                    percent: Math.round(Number(record.percent)),
                    // Some legacy records do not have an Hz value. Store a stable
                    // fallback so the removal marker can still be inserted.
                    hz: Number.isFinite(Number(record.hz)) && record.hz !== null && record.hz !== ''
                        ? Math.round(Number(record.hz))
                        : 0,
                });
                if (error && error.code !== '23505') throw error;

                // Update the dashboard immediately instead of reloading stale source data.
                const key = this.recordKey(record);
                level.records = level.records.filter(item => this.recordKey(item) !== key);
                this.recordOrderDirty = false;

                let announcementText = '';
                if (!error) {
                    const announcementSent = await this.announceActivity({
                        eventType: 'record_removed',
                        username: record.user,
                        levelName: level.name,
                        percent: record.percent,
                            proofUrl: record.link,
                    });
                    announcementText = announcementSent ? ' Discord announcement sent!' : ' Discord announcement failed.';
                }
                this.message = record.user + '\'s record was removed from ' + level.name + '.' + announcementText;
            } catch (error) {
                this.error = error.message || 'Could not remove this record. Confirm the record-removal SQL setup is installed in Supabase and that you are signed in as staff.';
            } finally { this.busy = false; }
        },
        async review(item, status) {
            this.error = ''; this.message = '';
            const reviewerNotes = String(item.reviewer_notes || '').trim();
            if (status === 'needs_info' && !reviewerNotes) {
                this.error = 'Add a moderator note explaining what additional proof is needed.';
                return;
            }
            this.busy = true;
            try {
                const terminal = status === 'approved' || status === 'rejected';
                const { error } = await supabase.from('snagd_submissions').update({
                    status,
                    reviewer_notes: reviewerNotes || null,
                    reviewed_at: terminal ? new Date().toISOString() : null,
                    requested_changes_at: status === 'needs_info' ? new Date().toISOString() : null,
                    response_notes: status === 'needs_info' ? null : item.response_notes,
                    response_proof_url: status === 'needs_info' ? null : item.response_proof_url,
                    responded_at: status === 'needs_info' ? null : item.responded_at,
                }).eq('id', item.id);
                if (error) throw error;
                if (terminal) {
                    const announcementSent = await this.announceActivity({
                        eventType: status === 'approved' ? 'record_added' : 'record_rejected',
                        username: item.username,
                        levelName: item.level_name,
                        percent: item.percent,
                        proofUrl: item.proof_url,
                    });
                    this.message = (status === 'approved'
                        ? 'Record approved. It will appear on the public list.'
                        : 'Submission rejected.') +
                        (announcementSent ? ' Discord announcement sent!' : ' Discord announcement failed.');
                } else {
                    this.message = status === 'needs_info'
                        ? 'Additional proof requested. The note is visible in the player submission tracker.'
                        : 'Submission marked as under consideration.';
                }
                await this.loadSubmissions();
            } catch (error) {
                this.error = error.message || 'Could not update this submission.';
            } finally { this.busy = false; }
        },
    },
};
