import { supabase } from '../supabase.js?v=snagd-list-script-repair-20261130';
import { fetchList, fetchLeaderboard } from '../content.js?v=global-player-identities-20261204';

// Reject the protected level name and close variants before they reach the database.
function aquaticAurorasDistance(left, right) {
    const rows = Array.from({ length: left.length + 1 }, () => []);
    for (let i = 0; i <= left.length; i++) rows[i][0] = i;
    for (let j = 0; j <= right.length; j++) rows[0][j] = j;
    for (let i = 1; i <= left.length; i++) {
        for (let j = 1; j <= right.length; j++) {
            const cost = left[i - 1] === right[j - 1] ? 0 : 1;
            rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
        }
    }
    return rows[left.length][right.length];
}

function resemblesAquaticAuroras(value) {
    const replacements = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b' };
    const normalized = String(value || '').toLowerCase()
        .replace(/[0134578]/g, digit => replacements[digit])
        .replace(/(.)\1+/g, '$1');
    const compact = normalized.replace(/[^a-z0-9]/g, '');
    const target = 'aquaticauroras';

    if (compact.includes(target)) return true;
    if (compact.length >= 11 && compact.length <= 17 && aquaticAurorasDistance(compact, target) <= 2) return true;

    const tokens = normalized.match(/[a-z0-9]+/g) || [];
    let hasAquatic = false;
    let hasAuroras = false;

    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        if (token.startsWith('aqua') || (token.length >= 5 && token.length <= 10 && aquaticAurorasDistance(token, 'aquatic') <= 2)) {
            hasAquatic = true;
        }
        if (token.startsWith('aur') || (token.length >= 5 && token.length <= 10 && aquaticAurorasDistance(token, 'auroras') <= 2)) {
            hasAuroras = true;
        }
        let phrase = '';
        for (let j = i; j < Math.min(i + 3, tokens.length); j++) {
            phrase += tokens[j];
            if (phrase.length >= 10 && phrase.length <= 18 && aquaticAurorasDistance(phrase, target) <= 3) {
                return true;
            }
        }
    }
    return hasAquatic && hasAuroras;
}


function normalizePlayerName(value) {
    return String(value || '').normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
}

function playerNameDistance(left, right) {
    const rows = Array.from({ length: left.length + 1 }, () => []);
    for (let i = 0; i <= left.length; i++) rows[i][0] = i;
    for (let j = 0; j <= right.length; j++) rows[0][j] = j;
    for (let i = 1; i <= left.length; i++) {
        for (let j = 1; j <= right.length; j++) {
            rows[i][j] = Math.min(
                rows[i - 1][j] + 1,
                rows[i][j - 1] + 1,
                rows[i - 1][j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1)
            );
            // Treat a single adjacent-letter swap as one typo too.
            if (i > 1 && j > 1 && left[i - 1] === right[j - 2] && left[i - 2] === right[j - 1]) {
                rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
            }
        }
    }
    return rows[left.length][right.length];
}

export default {

    template: `
        <main class="submission-page">
            <section class="submission-panel">
                <div class="submission-header">
                    <div><span class="submission-kicker">SNAGD EXTREMES · COMMUNITY RECORDS</span><h1>Submit a completion</h1>
                    <p class="submission-intro">Send your verified 100% run to the staff team. Your record will appear once it has been reviewed and approved.</p></div>
                    <span class="submission-completion-pill">✓ 100% only</span>
                </div>
                <form @submit.prevent="submitRecord" class="submission-form">
                    <section class="submission-existing-player">
                        <div class="submission-existing-player-heading">
                            <div><strong>Existing leaderboard player</strong><small>Choose someone who already has records on SNAGD. The username field will fill in automatically.</small></div>
                            <span>{{ existingPlayers.length }} players</span>
                        </div>
                        <label class="submission-existing-player-select">
                            <select v-model="selectedExistingPlayer" @change="chooseExistingPlayer" aria-label="Choose an existing leaderboard player">
                                <option value="">Select an existing player...</option>
                                <option v-for="player in existingPlayers" :key="player.key" :value="player.username">#{{ player.rank }} · {{ player.displayName }} · {{ player.points.toLocaleString(undefined, { maximumFractionDigits: 3 }) }} pts</option>
                            </select>
                        </label>
                        <div v-if="selectedExistingPlayerInfo" class="submission-existing-player-preview">
                            <PlayerIdentity :username="selectedExistingPlayerInfo.username" :display-name="selectedExistingPlayerInfo.displayName" :avatar-url="selectedExistingPlayerInfo.avatarUrl" :avatar-decoration-url="selectedExistingPlayerInfo.avatarDecorationUrl" size="medium" />
                            <span>#{{ selectedExistingPlayerInfo.rank }} · {{ selectedExistingPlayerInfo.points.toLocaleString(undefined, { maximumFractionDigits: 3 }) }} pts</span>
                        </div>
                        <div class="submission-existing-player-footer">
                            <small>Automatically refreshes when approved records are added or you return to this page.</small>
                            <button type="button" @click="loadLevels" :disabled="levelsLoading">{{ levelsLoading ? 'Updating...' : 'Refresh players' }}</button>
                        </div>
                    </section>
                    <label>Geometry Dash Username
                        <input v-model.trim="form.username" @input="onUsernameInput" required maxlength="32" placeholder="Your in-game username">
                    </label>
                    <div v-if="form.username.trim() && !selectedExistingPlayer && playerNameMatches.length" class="submission-player-match" aria-live="polite">
                        <template v-if="uniquePlayerMatch">
                            <span class="submission-player-match-icon" aria-hidden="true">✓</span>
                            <div><strong>{{ keepEnteredUsername ? 'Keeping the username as entered' : 'Existing player found: ' + playerNameMatches[0].name }}</strong><small>{{ keepEnteredUsername ? 'This will remain a separate player name.' : 'We’ll attach this record to that player’s profile, even though the spelling is slightly different.' }}</small><PlayerIdentity v-if="!keepEnteredUsername && existingPlayerForName(playerNameMatches[0].name)" :username="existingPlayerForName(playerNameMatches[0].name).username" :display-name="existingPlayerForName(playerNameMatches[0].name).displayName" :avatar-url="existingPlayerForName(playerNameMatches[0].name).avatarUrl" size="small" /></div>
                            <button v-if="!keepEnteredUsername" class="submission-player-keep" type="button" @click="keepTypedUsername">Not them? Keep the username I entered</button>
                        </template>
                        <template v-else>
                            <div class="submission-player-match-heading"><strong>Did you mean an existing player?</strong><small>Choose the correct profile, or keep the username exactly as entered.</small></div>
                            <div class="submission-player-match-options">
                                <div v-for="match in playerNameMatches" :key="match.name" class="submission-player-match-option">
                                    <PlayerIdentity v-if="existingPlayerForName(match.name)" :username="existingPlayerForName(match.name).username" :display-name="existingPlayerForName(match.name).displayName" :avatar-url="existingPlayerForName(match.name).avatarUrl" size="small" />
                                    <span v-else>{{ match.name }}</span>
                                    <button type="button" @click="applyPlayerMatch(match.name)">Use this player <small>{{ match.distance }} {{ match.distance === 1 ? 'character' : 'characters' }} different</small></button>
                                </div>
                            </div>
                            <button class="submission-player-keep" type="button" @click="keepTypedUsername">Keep “{{ form.username }}” as a separate player</button>
                        </template>
                    </div>
                    <div class="submission-field submission-level-field">
                        <div class="submission-field-heading">
                            <span>Choose a level <em>Required</em></span>
                            <span class="submission-level-total">{{ levels.length }} list entries</span>
                        </div>
                        <div class="submission-level-browser">
                            <div class="submission-level-browser-heading">
                                <div><strong>All levels · placement order</strong><small>Matches the public SNAGD list from top to bottom</small></div>
                                <button class="submission-refresh-button" type="button" @click="loadLevels" :disabled="levelsLoading">{{ levelsLoading ? 'Refreshing...' : 'Refresh list' }}</button>
                            </div>
                            <label class="submission-level-search">
                                <span aria-hidden="true">⌕</span>
                                <input v-model.trim="levelSearch" type="search" autocomplete="off" placeholder="Search by level name or placement..." aria-label="Search levels by name or placement">
                            </label>
                            <p v-if="levelsLoading" class="submission-level-state">Loading the current public list...</p>
                            <div v-else-if="levelsLoadError" class="submission-level-load-error"><span>{{ levelsLoadError }}</span><button type="button" @click="loadLevels">Try again</button></div>
                            <p v-else-if="!filteredLevels.length" class="submission-level-state">No levels match "{{ levelSearch }}".</p>
                            <div v-else class="submission-level-list" role="listbox" aria-label="All SNAGD levels ordered by placement">
                                <button v-for="level in filteredLevels" :key="level.key" type="button" role="option"
                                    :aria-selected="form.levelKey === level.key" :disabled="!level.available"
                                    class="submission-level-option"
                                    :class="{ selected: form.levelKey === level.key, unavailable: !level.available }"
                                    @click="selectLevel(level)">
                                    <span class="submission-level-rank">{{ level.positionLabel }}</span>
                                    <span class="submission-level-option-copy"><strong>{{ level.name }}</strong><small>{{ level.tier }} placement<span v-if="!level.available"> · Level data unavailable</span></small></span>
                                    <span v-if="form.levelKey === level.key" class="submission-level-option-status">Selected</span>
                                    <span v-else-if="!level.available" class="submission-level-option-status">Unavailable</span>
                                    <span v-else class="submission-level-option-arrow" aria-hidden="true">›</span>
                                </button>
                            </div>
                            <div class="submission-level-list-footer"><span>Showing {{ filteredLevels.length }} of {{ levels.length }} entries</span><span>{{ availableLevelCount }} selectable</span></div>
                        </div>
                        <div v-if="selectedLevel" class="submission-selected-level">
                            <span aria-hidden="true">✓</span><div><small>Selected level</small><strong>{{ selectedLevel.positionLabel }} · {{ selectedLevel.name }}</strong></div>
                            <button type="button" @click="form.levelKey = ''">Change</button>
                        </div>
                    </div>
                    <div class="submission-completion-only" role="note">
                        <strong>100% completions only</strong>
                        <span>Only fully completed levels can be submitted. Progress runs are not accepted.</span>
                    </div>
                    <label>Video Proof URL
                        <input v-model.trim="form.proofUrl" type="url" required placeholder="https://youtu.be/...">
                    </label>
                    <label>Raw Footage URL (optional)
                        <input v-model.trim="form.rawFootageUrl" type="url" placeholder="https://drive.google.com/...">
                        <small>Optional. If available, share the original, unedited recording with access set to Anyone with the link.</small>
                    </label>
                    <label>Extra Information (optional)
                        <textarea v-model.trim="form.notes" maxlength="1000" rows="4" placeholder="Anything the staff should know"></textarea>
                    </label>
                    <p v-if="error" class="submission-error">{{ error }}</p>
                    <p v-if="success" class="submission-success">{{ success }}</p>
                    <button class="btn" type="submit" :disabled="sending || !levels.length">{{ sending ? 'Submitting...' : 'Submit Record' }}</button>
                </form>
                <p class="submission-footnote">By submitting, you confirm that your record follows the list's submission requirements. <router-link to="/account">Sign in</router-link> before submitting to track its review status and manage your player profile.</p>

                <section class="submission-request-panel">
                    <p style="margin: 0; font-size: 0.9rem;">Verified a level not on the list?</p>
                    <button class="btn btn-secondary" style="margin: 8px auto 0; padding: 7px 12px; font-size: 0.85rem;" type="button" @click="showLevelRequest = !showLevelRequest">Request a Level</button>
                    <div v-if="showLevelRequest" class="submission-request-body">
                        <h2 style="text-align: center;">Request an Unlisted Level</h2>
                        <p class="submission-intro">Send the level details to staff. If approved, it will be added to the record submission dropdown.</p>
                        <div class="submission-form">
                            <label>Level Name<input v-model.trim="levelRequest.name" required maxlength="100"></label>
                            <label>Geometry Dash Level ID<input v-model.trim="levelRequest.id" type="number" min="1" required></label>
                            <label>Verifier Username<input v-model.trim="levelRequest.verifier" required maxlength="50"></label>
                            <label>Verification Video URL<input v-model.trim="levelRequest.verification" type="url" required></label>
                            <label>AREDL Rank (optional)<input v-model.number="levelRequest.aredlRank" type="number" min="1"></label>
                            <button class="btn" type="button" @click="requestLevel" :disabled="requestSending">{{ requestSending ? 'Sending...' : 'Send Level Request' }}</button>
                        </div>
                    </div>
                </section>
            </section>
        </main>
    `,
    data: () => ({
        levels: [],
        playerNames: [],
        existingPlayers: [],
        selectedExistingPlayer: '',
        keepEnteredUsername: false,
        levelSearch: '',
        levelsLoading: false,
        levelsLoadError: '',
        sending: false,
        showLevelRequest: false,
        requestSending: false,
        levelRequest: { name: '', id: '', verifier: '', verification: '', aredlRank: null },
        error: '',
        success: '',
        form: { username: '', levelKey: '', proofUrl: '', rawFootageUrl: '', notes: '' },
    }),
    computed: {
        playerNameMatches() {
            return this.findPlayerMatches(this.form.username);
        },
        uniquePlayerMatch() {
            const match = this.playerNameMatches[0];
            const typedLength = normalizePlayerName(this.form.username).length;
            return this.playerNameMatches.length === 1 &&
                (match.distance === 0 || (match.distance === 1 && typedLength >= 7));
        },
        filteredLevels() {
            const query = this.levelSearch.toLowerCase();
            if (!query) return this.levels;
            return this.levels.filter(level =>
                (level.name + ' ' + level.key + ' ' + level.position + ' ' + level.positionLabel + ' ' + level.tier).toLowerCase().includes(query)
            );
        },
        selectedLevel() {
            return this.levels.find(level => level.key === this.form.levelKey) || null;
        },
        selectedExistingPlayerInfo() {
            return this.existingPlayers.find(player => player.username === this.selectedExistingPlayer) || null;
        },
        availableLevelCount() {
            return this.levels.filter(level => level.available).length;
        },
    },
    async mounted() {
        await this.loadLevels();

        // Live updates when a pending submission becomes an approved leaderboard record.
        try {
            this.playerDirectoryChannel = supabase.channel('snagd-submit-player-directory')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'snagd_submissions' }, payload => {
                    if (payload.new?.status === 'approved' || payload.old?.status === 'approved') this.loadLevels();
                })
                .subscribe();
        } catch (error) {
            console.warn('Live player-directory updates are unavailable:', error);
        }

        // A deployed static-list change is picked up when the user returns to the tab.
        this._submitWindowFocus = () => {
            if (!this.levelsLoading) this.loadLevels();
        };
        window.addEventListener('focus', this._submitWindowFocus);
    },
    beforeUnmount() {
        if (this._submitWindowFocus) window.removeEventListener('focus', this._submitWindowFocus);
        if (this.playerDirectoryChannel) supabase.removeChannel(this.playerDirectoryChannel);
        this.playerDirectoryChannel = null;
    },
    methods: {
        async loadLevels() {
            this.levelsLoading = true;
            this.levelsLoadError = '';
            try {
                // Use the same ordered data pipeline as the public list, including staff-added levels.
                const publicLevels = await fetchList();
                if (!Array.isArray(publicLevels)) throw new Error('The public level list could not be loaded.');
                this.levels = publicLevels.map((entry, index) => {
                    const level = Array.isArray(entry) ? entry[0] : null;
                    const failedPath = Array.isArray(entry) ? entry[1] : '';
                    const key = level?.path || failedPath;
                    if (!key) return null;
                    const name = level?.name || String(key).replace(/[-_]+/g, ' ').replace(/\b[a-z]/g, letter => letter.toUpperCase());
                    return {
                        key, name, position: index + 1, positionLabel: '#' + (index + 1),
                        tier: index < 75 ? 'Main' : 'Legacy', available: Boolean(level?.path),
                    };
                }).filter(Boolean);
                if (!this.levels.length) throw new Error('The public list has no readable level entries.');

                // Use SNAGD's exact leaderboard calculation so selector points and
                // positions match the public leaderboard, including verifier points.
                const [leaderboardRows] = await fetchLeaderboard();
                if (!Array.isArray(leaderboardRows)) throw new Error('The player leaderboard could not be loaded.');
                this.existingPlayers = leaderboardRows.map((player, index) => ({
                    key: String(player.user || '').toLowerCase(),
                    username: String(player.username || player.user || '').trim(),
                    displayName: String(player.user || player.username || '').trim(),
                    points: Number(player.total) || 0,
                    rank: index + 1,
                    completions: Array.isArray(player.completed) ? player.completed.length : 0,
                    verified: Array.isArray(player.verified) ? player.verified.length : 0,
                    avatarUrl: player.avatarUrl || '',
                    avatarDecorationUrl: player.avatarDecorationUrl || '',
                })).filter(player => player.username);

                // Build the typo-matching directory from registered profile names
                // first, then every player represented on the actual leaderboard.
                const knownPlayers = new Map();
                try {
                    const { data: profiles, error: profilesError } = await supabase
                        .from('snagd_user_profiles').select('display_name');
                    if (!profilesError) {
                        for (const profile of profiles || []) {
                            const name = String(profile.display_name || '').trim();
                            const key = normalizePlayerName(name);
                            if (key && !knownPlayers.has(key)) knownPlayers.set(key, name);
                        }
                    }
                } catch (profileError) {
                    console.warn('Could not load registered player names for typo matching:', profileError);
                }
                for (const player of this.existingPlayers) {
                    const originalKey = normalizePlayerName(player.username);
                    if (originalKey && !knownPlayers.has(originalKey)) knownPlayers.set(originalKey, player.username);
                    const displayKey = normalizePlayerName(player.displayName);
                    if (displayKey && !knownPlayers.has(displayKey)) knownPlayers.set(displayKey, player.displayName);
                }
                this.playerNames = [...knownPlayers.values()];

                // Auto-select a staff-approved player link for future submissions.
                if (!this.selectedExistingPlayer && !this.form.username) {
                    try {
                        const { data: authData } = await supabase.auth.getUser();
                        if (authData?.user?.id) {
                            const { data: playerLink, error: playerLinkError } = await supabase
                                .from('snagd_player_signups')
                                .select('status, linked_player_name')
                                .eq('user_id', authData.user.id)
                                .maybeSingle();
                            if (playerLinkError) throw playerLinkError;
                            if (playerLink?.status === 'approved' && playerLink.linked_player_name) {
                                const linkedPlayer = this.existingPlayers.find(player =>
                                    player.username.toLowerCase() === playerLink.linked_player_name.toLowerCase()
                                );
                                if (linkedPlayer) {
                                    this.selectedExistingPlayer = linkedPlayer.username;
                                    this.form.username = linkedPlayer.username;
                                }
                            }
                        }
                    } catch (playerLinkError) {
                        console.warn('Could not load the approved player link for this account:', playerLinkError);
                    }
                }

                if (this.selectedExistingPlayer && !this.existingPlayers.some(player => player.username === this.selectedExistingPlayer)) {
                    this.selectedExistingPlayer = '';
                }
                if (this.form.levelKey && !this.levels.some(level => level.key === this.form.levelKey && level.available)) this.form.levelKey = '';
            } catch (error) {
                this.levelsLoadError = error.message || 'Could not load levels. Please refresh and try again.';
            } finally {
                this.levelsLoading = false;
            }
        },
        chooseExistingPlayer() {
            const player = this.existingPlayers.find(item => item.username === this.selectedExistingPlayer);
            if (!player) return;
            this.form.username = player.username;
            this.keepEnteredUsername = false;
            this.error = '';
            this.success = '';
        },
        onUsernameInput() {
            this.keepEnteredUsername = false;
            this.selectedExistingPlayer = '';
        },
        findPlayerMatches(value) {
            const typed = normalizePlayerName(value);
            if (typed.length < 4 || !this.playerNames.length) return [];
            const exact = this.playerNames.find(name => normalizePlayerName(name) === typed);
            if (exact) return [{ name: exact, distance: 0 }];

            const maxDistance = typed.length <= 7 ? 1 : typed.length <= 14 ? 2 : 3;
            const matches = this.playerNames
                .map(name => ({ name, normalized: normalizePlayerName(name) }))
                .filter(item => item.normalized && Math.abs(item.normalized.length - typed.length) <= maxDistance)
                .map(item => ({ name: item.name, distance: playerNameDistance(typed, item.normalized) }))
                .filter(item => item.distance > 0 && item.distance <= maxDistance &&
                    item.distance / Math.max(typed.length, normalizePlayerName(item.name).length) <= 0.25)
                .sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name));
            if (!matches.length) return [];
            const closest = matches[0].distance;
            return matches.filter(item => item.distance <= closest + 1).slice(0, 3);
        },
        canonicalPlayerName(name) {
            const normalized = normalizePlayerName(name);
            const existing = this.existingPlayers.find(player =>
                normalizePlayerName(player.username) === normalized ||
                normalizePlayerName(player.displayName) === normalized
            );
            return existing ? existing.username : name;
        },
        applyPlayerMatch(name) {
            this.form.username = this.canonicalPlayerName(name);
            this.keepEnteredUsername = false;
            this.error = '';
            this.success = '';
        },
        existingPlayerForName(name) {
            const key = String(name || '').trim().toLowerCase();
            return this.existingPlayers.find(player => player.username.toLowerCase() === key || player.displayName.toLowerCase() === key) || null;
        },
        keepTypedUsername() {
            this.keepEnteredUsername = true;
            this.error = '';
        },
        selectLevel(level) {
            if (!level?.available) return;
            this.form.levelKey = level.key;
            this.error = '';
            this.success = '';
        },
        async requestLevel() {
            this.error = ''; this.success = '';
            const id = Number(this.levelRequest.id);
            if (resemblesAquaticAuroras(this.levelRequest.name)) { this.error = 'Aquatic Auroras and names resembling it cannot be requested.'; return; }
            if (!this.levelRequest.name.trim() || !this.levelRequest.verifier.trim() || !this.levelRequest.verification.trim()) {
                this.error = 'Please complete all required level request fields.'; return;
            }
            if (!Number.isSafeInteger(id) || id <= 0) { this.error = 'Enter a valid Geometry Dash level ID.'; return; }
            if (this.levelRequest.aredlRank !== null && this.levelRequest.aredlRank !== '' && (!Number.isInteger(this.levelRequest.aredlRank) || this.levelRequest.aredlRank < 1)) { this.error = 'AREDL rank must be a positive whole number.'; return; }
            this.requestSending = true;
            try {
                const { error } = await supabase.from('snagd_level_requests').insert({
                    level_name: this.levelRequest.name,
                    level_id: id,
                    verifier: this.levelRequest.verifier,
                    verification_url: this.levelRequest.verification,
                    aredl_rank: this.levelRequest.aredlRank || null,
                });
                if (error) throw error;
                this.success = 'Level request sent! Staff will review it.';
                this.levelRequest = { name: '', id: '', verifier: '', verification: '', aredlRank: null };
                this.showLevelRequest = false;
            } catch (error) {
                this.error = error.message || 'Could not send the level request.';
            } finally { this.requestSending = false; }
        },
        async submitRecord() {
            this.error = ''; this.success = '';
            const level = this.levels.find(item => item.key === this.form.levelKey);
            if (!level?.available) { this.error = 'Please choose an available level from the list above.'; return; }
            if (resemblesAquaticAuroras(level.name) || resemblesAquaticAuroras(level.key)) { this.error = 'Aquatic Auroras and levels resembling it cannot be submitted.'; return; }

            // Resolve spelling variations to the exact public/profile player name, while preserving explicit overrides.
            let recordUsername = this.selectedExistingPlayer || this.form.username.trim();
            if (!this.selectedExistingPlayer && !this.keepEnteredUsername) {
                const matches = this.findPlayerMatches(recordUsername);
                if (matches.length === 1 && (matches[0].distance === 0 ||
                    (matches[0].distance === 1 && normalizePlayerName(recordUsername).length >= 7))) {
                    recordUsername = this.canonicalPlayerName(matches[0].name);
                } else if (matches.length) {
                    this.error = 'Choose the correct existing player profile below, or select “Keep as a separate player.”';
                    return;
                }
            }
            // Completions only: 100% is fixed here and enforced again by the database.
            this.sending = true;
            try {
                const { data: sessionData } = await supabase.auth.getUser();
                const { error } = await supabase.from('snagd_submissions').insert({
                    user_id: sessionData?.user?.id || null,
                    username: recordUsername,
                    level_key: level.key,
                    level_name: level.name,
                    percent: 100,
                    hz: 1, // Hidden compatibility value; the database requires Hz to be between 1 and 10000.
                    proof_url: this.form.proofUrl,
                    raw_footage_url: this.form.rawFootageUrl || null,
                    notes: this.form.notes || null,
                    status: 'pending',
                });
                if (error) throw error;
                this.success = 'Submission received! List staff will review it.';
                this.form = { username: '', levelKey: '', proofUrl: '', rawFootageUrl: '', notes: '' };
            } catch (error) {
                this.error = error.message || 'Submission failed. Please try again.';
            } finally { this.sending = false; }
        },
    },
};