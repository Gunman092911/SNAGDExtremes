import { store } from '../store.js?v=interface-settings-20261208';
import { supabase } from '../supabase.js?v=supabase-singleton-20261205';
import { fetchPlayerProfiles } from '../content.js?v=pointercrate-points-20261205';

const DEFAULT_NAME = 'Discord user';
const NAME_LIMIT = 32;

function discordDisplayName(user) {
    const meta = user?.user_metadata || {};
    return meta.global_name || meta.custom_claims?.global_name || meta.full_name || meta.name || DEFAULT_NAME;
}

export default {
    data: () => ({
        store,
        user: null,
        profile: null,
        usernameDraft: '',
        loading: true,
        busy: false,
        loginBusy: false,
        error: '',
        message: '',
        accentDraft: store.accentColor,
        compactDraft: store.compactMode,
        reduceMotionDraft: store.reduceMotion,
        fontScaleDraft: store.fontScale,
        wideLayoutDraft: store.wideLayout,
        stickyHeadersDraft: store.stickyHeaders,
        hideAvatarsDraft: store.hideAvatars,
        simplifiedVisualsDraft: store.simplifiedVisuals,
        colorPresets: [
            { name: 'Violet', value: '#6654d9' },
            { name: 'Blue', value: '#3978e8' },
            { name: 'Cyan', value: '#0e9bad' },
            { name: 'Green', value: '#27865c' },
            { name: 'Orange', value: '#d97732' },
            { name: 'Red', value: '#d04f64' },
            { name: 'Pink', value: '#d14e9a' },
        ],
    }),
    async mounted() {
        this.accentDraft = store.accentColor;
        this.compactDraft = store.compactMode;
        this.reduceMotionDraft = store.reduceMotion;
        this.fontScaleDraft = store.fontScale;
        this.wideLayoutDraft = store.wideLayout;
        this.stickyHeadersDraft = store.stickyHeaders;
        this.hideAvatarsDraft = store.hideAvatars;
        this.simplifiedVisualsDraft = store.simplifiedVisuals;
        try {
            const { data, error } = await supabase.auth.getSession();
            if (error) throw error;
            if (data.session?.user) await this.loadProfile(data.session.user);
        } catch (error) {
            this.error = error.message || 'Could not load your account settings.';
        } finally {
            this.loading = false;
        }
    },
    methods: {
        async loadProfile(user) {
            this.user = user;
            const { data, error } = await supabase
                .from('snagd_user_profiles')
                .select('display_name, leaderboard_username, avatar_url, bio, country_code, banner_url, avatar_decoration_url')
                .eq('user_id', user.id)
                .maybeSingle();
            if (error) throw error;
            this.profile = data || null;
            this.usernameDraft = data?.display_name || discordDisplayName(user);
        },
        async loginWithDiscord() {
            this.error = '';
            this.loginBusy = true;
            try {
                const redirectTo = window.location.origin + window.location.pathname + '#/settings';
                const { error } = await supabase.auth.signInWithOAuth({
                    provider: 'discord',
                    options: { redirectTo, scopes: 'identify' },
                });
                if (error) throw error;
            } catch (error) {
                this.error = error.message || 'Could not start Discord sign-in.';
                this.loginBusy = false;
            }
        },
        async saveUsername() {
            if (!this.user || this.busy) return;
            const name = String(this.usernameDraft || '').trim();
            if (!name || name.length > NAME_LIMIT) {
                this.error = 'Your public username must be between 1 and 32 characters.';
                this.message = '';
                return;
            }
            this.error = '';
            this.message = '';
            this.busy = true;
            try {
                const current = this.profile || {};
                const payload = {
                    user_id: this.user.id,
                    display_name: name,
                    leaderboard_username: current.leaderboard_username || null,
                    avatar_url: current.avatar_url || this.user.user_metadata?.avatar_url || this.user.user_metadata?.picture || null,
                    bio: current.bio || '',
                    country_code: current.country_code || null,
                    banner_url: current.banner_url || null,
                    avatar_decoration_url: current.avatar_decoration_url || null,
                    updated_at: new Date().toISOString(),
                };
                const { error } = await supabase.from('snagd_user_profiles').upsert(payload, { onConflict: 'user_id' });
                if (error) throw error;
                this.profile = { ...current, ...payload };
                await fetchPlayerProfiles(true);
                this.message = 'Your public username has been updated across SNALIST.';
            } catch (error) {
                this.error = error.message || 'Could not save your username.';
            } finally {
                this.busy = false;
            }
        },
        setAccent(value) {
            this.accentDraft = value;
            store.setAccentColor(value);
        },
        setCompact(value) {
            this.compactDraft = Boolean(value);
            store.setCompactMode(this.compactDraft);
        },
        setReducedMotion(value) {
            this.reduceMotionDraft = Boolean(value);
            store.setReduceMotion(this.reduceMotionDraft);
        },
        setFontScale(value) {
            this.fontScaleDraft = Number(value);
            store.setFontScale(this.fontScaleDraft);
        },
        setWideLayout(value) {
            this.wideLayoutDraft = Boolean(value);
            store.setWideLayout(this.wideLayoutDraft);
        },
        setStickyHeaders(value) {
            this.stickyHeadersDraft = Boolean(value);
            store.setStickyHeaders(this.stickyHeadersDraft);
        },
        setHideAvatars(value) {
            this.hideAvatarsDraft = Boolean(value);
            store.setHideAvatars(this.hideAvatarsDraft);
        },
        setSimplifiedVisuals(value) {
            this.simplifiedVisualsDraft = Boolean(value);
            store.setSimplifiedVisuals(this.simplifiedVisualsDraft);
        },
        resetAppearance() {
            store.resetAppearance();
            this.accentDraft = store.accentColor;
            this.compactDraft = store.compactMode;
            this.reduceMotionDraft = store.reduceMotion;
            this.fontScaleDraft = store.fontScale;
            this.wideLayoutDraft = store.wideLayout;
            this.stickyHeadersDraft = store.stickyHeaders;
            this.hideAvatarsDraft = store.hideAvatars;
            this.simplifiedVisualsDraft = store.simplifiedVisuals;
            this.message = 'All interface preferences restored to their defaults.';
            this.error = '';
        },
    },
    template: `
        <main class="qol-page snalist-settings-page">
            <section class="qol-shell snalist-settings-shell">
                <div class="qol-heading">
                    <div>
                        <span class="qol-eyebrow">PERSONALIZE SNALIST</span>
                        <h1>Settings</h1>
                        <p>Manage your public name and make the site feel like yours. Appearance preferences are saved in this browser.</p>
                    </div>
                </div>

                <p v-if="error" class="qol-error" role="alert">{{ error }}</p>
                <p v-if="message" class="qol-notification-banner" role="status">{{ message }}</p>

                <section class="snalist-settings-card">
                    <div class="snalist-settings-card-heading">
                        <div><span class="qol-eyebrow">PROFILE</span><h2>Public username</h2><p>Choose the name people see beside your records and on your player profile.</p></div>
                        <span class="snalist-settings-icon" aria-hidden="true">＠</span>
                    </div>
                    <p v-if="loading" class="qol-muted">Loading account...</p>
                    <template v-else-if="user">
                        <form class="snalist-settings-username-form" @submit.prevent="saveUsername">
                            <label for="snalist-public-username">Username</label>
                            <div class="snalist-settings-username-row">
                                <input id="snalist-public-username" v-model.trim="usernameDraft" maxlength="32" autocomplete="nickname" placeholder="Your public username">
                                <button class="qol-button" type="submit" :disabled="busy || !usernameDraft.trim()">{{ busy ? 'Saving…' : 'Save username' }}</button>
                            </div>
                            <small>{{ usernameDraft.length }}/32 characters. Changes appear across the public list, leaderboard, records, and player pages.</small>
                        </form>
                        <div class="snalist-settings-linked-account">
                            <span>Linked leaderboard identity</span>
                            <strong>{{ profile?.leaderboard_username || 'Not linked to a leaderboard player' }}</strong>
                        </div>
                        <p class="snalist-settings-note">Your public username is a display name. Your approved leaderboard identity stays linked so existing records are not reassigned accidentally. Ask staff to change that underlying identity.</p>
                    </template>
                    <div v-else class="snalist-settings-signin">
                        <p>Sign in with Discord to change your public username. You can still customize the site's appearance without signing in.</p>
                        <button class="qol-button" type="button" @click="loginWithDiscord" :disabled="loginBusy">{{ loginBusy ? 'Connecting…' : 'Continue with Discord' }}</button>
                    </div>
                    <div class="snalist-settings-footer-link">
                        <router-link to="/account">Manage profile picture, banner, country, and bio ↗</router-link>
                    </div>
                </section>

                <section class="snalist-settings-card">
                    <div class="snalist-settings-card-heading">
                        <div><span class="qol-eyebrow">APPEARANCE</span><h2>Website theme</h2><p>Choose your base theme and customize SNALIST's accent color.</p></div>
                        <span class="snalist-settings-icon" aria-hidden="true">◐</span>
                    </div>

                    <div class="snalist-settings-control">
                        <div class="snalist-settings-control-copy"><strong>Color mode</strong><small>Switch between the light and dark interfaces.</small></div>
                        <div class="snalist-settings-segment" role="group" aria-label="Color mode">
                            <button type="button" :class="{ active: !store.dark }" @click="store.setDark(false)">Light</button>
                            <button type="button" :class="{ active: store.dark }" @click="store.setDark(true)">Dark</button>
                        </div>
                    </div>

                    <div class="snalist-settings-accent">
                        <div class="snalist-settings-control-copy"><strong>Accent color</strong><small>Used for buttons, links, highlights, focus rings, and active states.</small></div>
                        <div class="snalist-settings-color-row">
                            <label class="snalist-color-picker">
                                <input type="color" :value="accentDraft" @input="setAccent($event.target.value)" aria-label="Choose accent color">
                                <span>{{ accentDraft.toUpperCase() }}</span>
                            </label>
                            <div class="snalist-settings-swatches" aria-label="Accent color presets">
                                <button v-for="preset in colorPresets" :key="preset.value" type="button" :title="preset.name" :aria-label="preset.name + ' accent color'" :class="{ active: accentDraft.toLowerCase() === preset.value }" :style="{ '--swatch-color': preset.value }" @click="setAccent(preset.value)"></button>
                            </div>
                        </div>
                    </div>

                    <div class="snalist-settings-preview">
                        <span>Preview</span>
                        <div class="snalist-settings-preview-actions">
                            <button type="button" class="snalist-preview-primary">Primary button</button>
                            <a href="#/settings">Accent link</a>
                            <span class="snalist-preview-dot"></span>
                        </div>
                    </div>
                </section>

                <section class="snalist-settings-card">
                    <div class="snalist-settings-card-heading">
                        <div><span class="qol-eyebrow">PREFERENCES</span><h2>Interface</h2><p>Control density, readability, tables, and visual details across every tab.</p></div>
                        <span class="snalist-settings-icon" aria-hidden="true">☷</span>
                    </div>
                    <label class="snalist-settings-toggle">
                        <span><strong>Compact layout</strong><small>Tighten page margins, cards, controls, list rows, tables, and panels across every tab.</small></span>
                        <input type="checkbox" :checked="compactDraft" @change="setCompact($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <label class="snalist-settings-toggle">
                        <span><strong>Reduce animations</strong><small>Turn off most movement and transitions throughout SNALIST.</small></span>
                        <input type="checkbox" :checked="reduceMotionDraft" @change="setReducedMotion($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <div class="snalist-settings-control snalist-settings-font-control">
                        <div class="snalist-settings-control-copy"><strong>Text size</strong><small>Scale the site's text and spacing together for easier reading.</small></div>
                        <select :value="fontScaleDraft" @change="setFontScale($event.target.value)" aria-label="Website text size">
                            <option :value="90">Small</option>
                            <option :value="100">Default</option>
                            <option :value="110">Large</option>
                        </select>
                    </div>
                    <label class="snalist-settings-toggle">
                        <span><strong>Full-width content</strong><small>Use more of the available screen width on profiles, records, and staff tools.</small></span>
                        <input type="checkbox" :checked="wideLayoutDraft" @change="setWideLayout($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <label class="snalist-settings-toggle">
                        <span><strong>Sticky table headers</strong><small>Keep column names visible while scrolling long tables.</small></span>
                        <input type="checkbox" :checked="stickyHeadersDraft" @change="setStickyHeaders($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <label class="snalist-settings-toggle">
                        <span><strong>Hide profile pictures</strong><small>Hide player avatars throughout SNALIST to make dense lists easier to scan.</small></span>
                        <input type="checkbox" :checked="hideAvatarsDraft" @change="setHideAvatars($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <label class="snalist-settings-toggle">
                        <span><strong>Simplified visuals</strong><small>Remove decorative shadows and background effects while keeping the normal layout and colors.</small></span>
                        <input type="checkbox" :checked="simplifiedVisualsDraft" @change="setSimplifiedVisuals($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                </section>

                <div class="snalist-settings-bottom-actions">
                    <span>Appearance settings are stored locally on this device.</span>
                    <button type="button" class="qol-button qol-button-subtle" @click="resetAppearance">Reset appearance</button>
                </div>
            </section>
        </main>
    `,
};
