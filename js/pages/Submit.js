import { supabase } from '../supabase.js?v=supabase-singleton-20261205';
import { fetchList, fetchLeaderboard } from '../content.js?v=aredl-points-interpolation-20270102';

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
                <section class="submission-rules" aria-labelledby="submission-rules-title">
                    <div class="submission-rules-heading">
                        <div>
                            <span class="submission-kicker">BEFORE YOU SUBMIT</span>
                            <h2 id="submission-rules-title">Submission requirements</h2>
                            <p>Read the sections that apply to your completion. Open each topic to see the full rule and important exceptions.</p>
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
                    <label>Public Completion Video
                        <input v-model.trim="form.proofUrl" type="url" required placeholder="https://youtu.be/...">
                        <small>Link the public video showing your full completion and endscreen.</small>
                    </label>
                    <label>Raw Footage URL (when required)
                        <input v-model.trim="form.rawFootageUrl" type="url" placeholder="https://drive.google.com/...">
                        <small>Required for AREDL Top 400 records and when a special rule or moderator requests it. Share the original, unedited file with downloadable access for anyone with the link.</small>
                    </label>
                    <label>Extra Information (optional)
                        <textarea v-model.trim="form.notes" maxlength="1000" rows="4" placeholder="List any mod menus, rebeat details, game version, approved copy, 2P setup, or rule exceptions..."></textarea>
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
                            <section class="submission-existing-player submission-request-verifier">
                                <div class="submission-existing-player-heading">
                                    <div><strong>Choose an existing verifier</strong><small>Select the person who verified this level from the SNAGD leaderboard. You can also enter a different username below.</small></div>
                                    <span>{{ existingPlayers.length }} players</span>
                                </div>
                                <label class="submission-existing-player-select">
                                    <select v-model="selectedRequestVerifier" @change="chooseRequestVerifier" aria-label="Choose an existing leaderboard verifier">
                                        <option value="">Select an existing verifier...</option>
                                        <option v-for="player in existingPlayers" :key="player.key" :value="player.username">#{{ player.rank }} · {{ player.displayName }} · {{ player.points.toLocaleString(undefined, { maximumFractionDigits: 3 }) }} pts</option>
                                    </select>
                                </label>
                                <div v-if="selectedRequestVerifierInfo" class="submission-existing-player-preview">
                                    <PlayerIdentity :username="selectedRequestVerifierInfo.username" :display-name="selectedRequestVerifierInfo.displayName" :avatar-url="selectedRequestVerifierInfo.avatarUrl" :avatar-decoration-url="selectedRequestVerifierInfo.avatarDecorationUrl" size="medium" />
                                    <span>#{{ selectedRequestVerifierInfo.rank }} · {{ selectedRequestVerifierInfo.points.toLocaleString(undefined, { maximumFractionDigits: 3 }) }} pts</span>
                                </div>
                                <div class="submission-existing-player-footer">
                                    <small>Selecting a player fills the verifier username below.</small>
                                    <button type="button" @click="loadLevels" :disabled="levelsLoading">{{ levelsLoading ? 'Updating...' : 'Refresh players' }}</button>
                                </div>
                            </section>
                            <label>Verifier Username<input v-model.trim="levelRequest.verifier" @input="selectedRequestVerifier = ''" required maxlength="50" placeholder="Enter a username or select one above"></label>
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
        selectedRequestVerifier: '',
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
        selectedRequestVerifierInfo() {
            return this.existingPlayers.find(player => player.username === this.selectedRequestVerifier) || null;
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
        chooseRequestVerifier() {
            const player = this.existingPlayers.find(item => item.username === this.selectedRequestVerifier);
            if (!player) return;
            this.levelRequest.verifier = player.username;
            this.error = '';
            this.success = '';
        },
        async requestLevel() {
            this.error = ''; this.success = '';
            const id = Number(this.levelRequest.id);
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
                this.selectedRequestVerifier = '';
                this.showLevelRequest = false;
            } catch (error) {
                this.error = error.message || 'Could not send the level request.';
            } finally { this.requestSending = false; }
        },
        async submitRecord() {
            this.error = ''; this.success = '';
            const level = this.levels.find(item => item.key === this.form.levelKey);
            if (!level?.available) { this.error = 'Please choose an available level from the list above.'; return; }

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