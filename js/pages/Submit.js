import { supabase } from '../supabase.js?v=snagd-auth-avatar-fix-20261130;
import { fetchList } from '../content.js?v=snalist-public-records-20261129';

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

export default {

    template: `
        <main class="submission-page">
            <section class="submission-panel">
                <h1>Submit a Record</h1>
                <p class="submission-intro">Submit your Geometry Dash record for the list staff to review. Your record will not appear until it is approved.</p>
                <form @submit.prevent="submitRecord" class="submission-form">
                    <label>Geometry Dash Username
                        <input v-model.trim="form.username" required maxlength="32" placeholder="Your in-game username">
                    </label>
                    <label>Level
                        <select v-model="form.levelKey" required>
                            <option value="" disabled>Select a level</option>
                            <option v-for="level in levels" :key="level.key" :value="level.key">{{ level.name }}</option>
                        </select>
                    </label>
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

                <section class="admin-section" style="width: calc(100% - 36px); max-width: 520px; box-sizing: border-box; margin: 22px auto 0; padding: 14px 18px; text-align: center;">
                    <p style="margin: 0; font-size: 0.9rem;">Verified a level not on the list?</p>
                    <button class="btn btn-secondary" style="margin: 8px auto 0; padding: 7px 12px; font-size: 0.85rem;" type="button" @click="showLevelRequest = !showLevelRequest">Request a Level</button>
                    <div v-if="showLevelRequest" style="margin-top: 14px; text-align: left;">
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
        sending: false,
        showLevelRequest: false,
        requestSending: false,
        levelRequest: { name: '', id: '', verifier: '', verification: '', aredlRank: null },
        error: '',
        success: '',
        form: { username: '', levelKey: '', proofUrl: '', rawFootageUrl: '', notes: '' },
    }),
    async mounted() {
        try {
            // Use the same saved public ordering as the main list and only accept
            // submissions for the top 75 Main placements.
            const publicLevels = await fetchList();
            if (!publicLevels) throw new Error('Could not load the level list.');
            this.levels = publicLevels.slice(0, 75).flatMap(([level]) =>
                level?.path ? [{ key: level.path, name: level.name }] : []
            );
        } catch (error) {
            this.error = error.message || 'Could not load levels.';
        }
    },
    methods: {
        async requestLevel() {
            this.error = ''; this.success = '';
            const id = Number(this.levelRequest.id);
            if (resemblesAquaticAuroras(this.levelRequest.name)) { this.error = 'Aquatic Auroras and names resembling it cannot be requested.'; return; }
            if (!this.levelRequest.name.trim() || !this.levelRequest.verifier.trim() || !this.levelRequest.verification.trim()) {
                this.error = 'Please complete all required level request fields.'; return;
            }
            if (!Number.isSafeInteger(id) || id <= 0) { this.error = 'Enter a valid Geometry Dash level ID.'; return; }
            if (this.levelRequest.aredlRank !== null && (!Number.isInteger(this.levelRequest.aredlRank) || this.levelRequest.aredlRank < 1)) { this.error = 'AREDL rank must be a positive whole number.'; return; }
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
            if (!level) { this.error = 'Please select a valid level.'; return; }
            if (resemblesAquaticAuroras(level.name) || resemblesAquaticAuroras(level.key)) { this.error = 'Aquatic Auroras and levels resembling it cannot be submitted.'; return; }
            // Completions only: 100% is fixed here and enforced again by the database.
            this.sending = true;
            try {
                const { data: sessionData } = await supabase.auth.getUser();
                const { error } = await supabase.from('snagd_submissions').insert({
                    user_id: sessionData?.user?.id || null,
                    username: this.form.username,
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