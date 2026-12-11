import { store } from '../store.js?v=ui-opacity-all-surfaces-20261211';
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
        cornerRoundnessDraft: store.cornerRoundness, highContrastDraft: store.highContrast,
        showFlagsDraft: store.showFlags, showPointsDraft: store.showLeaderboardPoints,
        avatarSizeDraft: store.avatarSize, navDensityDraft: store.navDensity,
        defaultListCategoryDraft: store.defaultListCategory, rememberFiltersDraft: store.rememberListFilters,
        showRecordDatesDraft: store.showRecordDates, lowPowerDraft:store.lowPowerMode, storageEstimate:null, storageBusy:false, importBusy:false,
        backgroundUrlDraft: '',
        backgroundOverlayDraft: store.backgroundOverlay,
        uiOpacityDraft: store.uiOpacity,
        backgroundDragging: false,
        backgroundBusy: false,
        backgroundError: '',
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
    async mounted() { this.refreshStorageEstimate();
        this.accentDraft = store.accentColor;
        this.compactDraft = store.compactMode;
        this.reduceMotionDraft = store.reduceMotion;
        this.fontScaleDraft = store.fontScale;
        this.wideLayoutDraft = store.wideLayout;
        this.stickyHeadersDraft = store.stickyHeaders;
        this.hideAvatarsDraft = store.hideAvatars;
        this.simplifiedVisualsDraft = store.simplifiedVisuals;
        this.cornerRoundnessDraft = store.cornerRoundness; this.highContrastDraft = store.highContrast;
        this.showFlagsDraft = store.showFlags; this.showPointsDraft = store.showLeaderboardPoints;
        this.avatarSizeDraft = store.avatarSize; this.navDensityDraft = store.navDensity;
        this.defaultListCategoryDraft = store.defaultListCategory; this.rememberFiltersDraft = store.rememberListFilters;
        this.showRecordDatesDraft = store.showRecordDates;
        this.backgroundOverlayDraft = store.backgroundOverlay;
        this.uiOpacityDraft = store.uiOpacity;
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
                this.error = 'Your name must be between 1 and 32 characters.';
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
                try {
                    await fetchPlayerProfiles(true);
                    this.message = 'Your name has been changed everywhere on SNALIST.';
                } catch (refreshError) {
                    console.warn('The profile name was saved, but cached player names could not be refreshed:', refreshError);
                    this.message = 'Your name was saved. Some cached names may update after a page refresh.';
                }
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
        setBackgroundOverlay(value) {
            this.backgroundOverlayDraft = Number(value);
            store.setBackgroundOverlay(this.backgroundOverlayDraft);
        },
        setUiOpacity(value) {
            this.uiOpacityDraft = Number(value);
            store.setUiOpacity(this.uiOpacityDraft);
        },
        clearBackgroundImage() {
            store.clearBackgroundImage();
            this.backgroundUrlDraft = '';
            this.backgroundError = '';
            this.backgroundDragging = false;
        },
        dropBackgroundImage(event) {
            this.backgroundDragging = false;
            const file = event?.dataTransfer?.files?.[0];
            if (!file) return;
            this.uploadBackgroundImage({ target: { files: [file], value: '' } });
        },
        async applyBackgroundUrl() {
            const value = String(this.backgroundUrlDraft || '').trim();
            if (!/^https:\/\//i.test(value)) {
                this.backgroundError = 'Use a direct image link that starts with https://.';
                return;
            }
            this.backgroundError = '';
            this.backgroundBusy = true;
            try {
                await new Promise((resolve, reject) => {
                    const probe = new Image();
                    probe.onload = () => resolve(true);
                    probe.onerror = () => reject(new Error('That link did not load as an image. Use a direct image URL, not a webpage link.'));
                    probe.src = value;
                });
                if (!(await store.setBackgroundImage(value))) {
                    throw new Error('That image link could not be saved. Check the link and try again.');
                }
                this.backgroundUrlDraft = '';
                this.message = 'Your background image has been saved on this device.';
            } catch (error) {
                this.backgroundError = error.message || 'Could not use that image link. Check that the URL points directly to an image.';
            } finally {
                this.backgroundBusy = false;
            }
        },
        async uploadBackgroundImage(event) {
            const input = event?.target;
            const file = input?.files?.[0];
            if (input) input.value = '';
            if (!file) return;
            this.backgroundError = '';
            if (!file.type || !file.type.startsWith('image/')) {
                this.backgroundError = 'Choose an image file such as JPG, PNG, or WEBP.';
                return;
            }
            if (file.size > 15 * 1024 * 1024) {
                this.backgroundError = 'That file is over 15 MB. Choose a smaller image.';
                return;
            }
            this.backgroundBusy = true;
            let objectUrl = '';
            try {
                objectUrl = URL.createObjectURL(file);
                const image = await new Promise((resolve, reject) => {
                    const preview = new Image();
                    preview.onload = () => resolve(preview);
                    preview.onerror = () => reject(new Error('The image could not be opened. Try a JPG, PNG, or WEBP image.'));
                    preview.src = objectUrl;
                });
                const width = image.naturalWidth || image.width;
                const height = image.naturalHeight || image.height;
                if (!width || !height) throw new Error('The image has invalid dimensions.');
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d', { alpha: false });
                if (!context) throw new Error('Your browser could not prepare that image.');
                const supportsWebp = canvas.toDataURL('image/webp', 0.7).startsWith('data:image/webp');
                const mime = supportsWebp ? 'image/webp' : 'image/jpeg';
                let optimized = '';
                const maxEdges = [1920, 1680, 1440, 1200, 1000, 840];
                const qualities = [0.76, 0.68, 0.60, 0.52, 0.44, 0.36];
                for (const maxEdge of maxEdges) {
                    const scale = Math.min(1, maxEdge / Math.max(width, height));
                    canvas.width = Math.max(1, Math.round(width * scale));
                    canvas.height = Math.max(1, Math.round(height * scale));
                    context.fillStyle = '#10131c';
                    context.fillRect(0, 0, canvas.width, canvas.height);
                    context.drawImage(image, 0, 0, canvas.width, canvas.height);
                    for (const quality of qualities) {
                        const candidate = canvas.toDataURL(mime, quality);
                        if (!candidate || !candidate.startsWith('data:image/')) continue;
                        optimized = candidate;
                        if (candidate.length <= 2100000) break;
                    }
                    if (optimized.length <= 2100000) break;
                }
                if (!optimized || optimized.length > 2300000) {
                    throw new Error('This image could not be compressed enough to save. Try a smaller image.');
                }
                if (!(await store.setBackgroundImage(optimized))) {
                    throw new Error('The browser could not save the image. Clear some site storage or try a smaller image.');
                }
                this.backgroundError = '';
                this.message = 'Your background image is saved on this device.';
            } catch (error) {
                this.backgroundError = error.message || 'Could not use that image.';
            } finally {
                if (objectUrl) URL.revokeObjectURL(objectUrl);
                this.backgroundBusy = false;
            }
        },
setLowPower(value){this.lowPowerDraft=Boolean(value);store.setLowPowerMode(value);},
        async refreshStorageEstimate(){this.storageBusy=true;try{let localBytes=0;for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i)||'';localBytes+=(key.length+(localStorage.getItem(key)||'').length)*2;}const estimate=navigator.storage?.estimate?await navigator.storage.estimate():null;this.storageEstimate={localBytes,usage:estimate?.usage??null,quota:estimate?.quota??null};}catch{this.storageEstimate={localBytes:null,usage:null,quota:null};}finally{this.storageBusy=false;}},
        formatBytes(value){const bytes=Number(value);if(!Number.isFinite(bytes)||bytes<0)return 'Unavailable';if(bytes<1024)return bytes+' B';const units=['KB','MB','GB','TB'];let amount=bytes/1024,index=0;while(amount>=1024&&index<units.length-1){amount/=1024;index++;}return amount.toFixed(1)+' '+units[index];},
        exportSettings() {
            this.error = '';
            try {
                const keys = [
                    'snalist-accent-color', 'snalist-background-overlay', 'snalist-ui-opacity',
                    'snalist-compact-mode', 'snalist-reduce-motion', 'snalist-low-power-mode',
                    'snalist-font-scale', 'snalist-wide-layout', 'snalist-sticky-headers',
                    'snalist-hide-avatars', 'snalist-simplified-visuals', 'snalist-corner-roundness',
                    'snalist-high-contrast', 'snalist-show-flags', 'snalist-show-points',
                    'snalist-avatar-size', 'snalist-nav-density', 'snalist-default-list-category',
                    'snalist-remember-list-filters', 'snalist-show-record-dates',
                    'snalist-confirm-destructive',
                ];
                const values = {};
                for (const key of keys) {
                    const value = localStorage.getItem(key);
                    if (value !== null) values[key] = value;
                }
                const file = new Blob([JSON.stringify({
                    schema: 'snalist-settings',
                    version: 1,
                    exportedAt: new Date().toISOString(),
                    settings: values,
                }, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(file);
                const link = document.createElement('a');
                link.href = url;
                link.download = 'snalist-settings.json';
                link.hidden = true;
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                this.message = 'Settings exported.';
            } catch (error) {
                this.error = error.message || 'Could not export settings.';
            }
        },
        async importSettings(event) {
            const file = event?.target?.files?.[0];
            if (!file) return;
            this.importBusy = true;
            this.error = '';
            this.message = '';
            try {
                if (file.size > 100000) throw new Error('Settings file is too large.');
                const parsed = JSON.parse(await file.text());
                if (parsed?.schema !== 'snalist-settings' || parsed?.version !== 1 ||
                    !parsed.settings || typeof parsed.settings !== 'object' || Array.isArray(parsed.settings)) {
                    throw new Error('Unsupported SNALIST settings file.');
                }

                const bools = new Set([
                    'snalist-compact-mode', 'snalist-reduce-motion', 'snalist-low-power-mode',
                    'snalist-wide-layout', 'snalist-sticky-headers', 'snalist-hide-avatars',
                    'snalist-simplified-visuals', 'snalist-high-contrast', 'snalist-show-flags',
                    'snalist-show-points', 'snalist-remember-list-filters', 'snalist-show-record-dates',
                    'snalist-confirm-destructive',
                ]);
                const allowed = new Set([
                    'snalist-accent-color', 'snalist-background-overlay', 'snalist-ui-opacity',
                    'snalist-compact-mode', 'snalist-reduce-motion', 'snalist-low-power-mode',
                    'snalist-font-scale', 'snalist-wide-layout', 'snalist-sticky-headers',
                    'snalist-hide-avatars', 'snalist-simplified-visuals', 'snalist-corner-roundness',
                    'snalist-high-contrast', 'snalist-show-flags', 'snalist-show-points',
                    'snalist-avatar-size', 'snalist-nav-density', 'snalist-default-list-category',
                    'snalist-remember-list-filters', 'snalist-show-record-dates',
                    'snalist-confirm-destructive',
                ]);
                const updates = [];
                for (const [key, value] of Object.entries(parsed.settings)) {
                    if (!allowed.has(key) || typeof value !== 'string' || value.length > 100) continue;
                    if (bools.has(key) && !['true', 'false'].includes(value)) continue;
                    if (key === 'snalist-accent-color' && !/^#[0-9a-f]{6}$/i.test(value)) continue;
                    if (key === 'snalist-background-overlay' && (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 75)) continue;
                    if (key === 'snalist-ui-opacity' && (!Number.isFinite(Number(value)) || Number(value) < 0.1 || Number(value) > 100)) continue;
                    if (key === 'snalist-font-scale' && !['90', '100', '110'].includes(value)) continue;
                    if (key === 'snalist-corner-roundness' && !['4', '8', '14'].includes(value)) continue;
                    if (key === 'snalist-avatar-size' && !['small', 'normal', 'large'].includes(value)) continue;
                    if (key === 'snalist-nav-density' && !['normal', 'compact'].includes(value)) continue;
                    if (key === 'snalist-default-list-category' && !['all', 'main', 'legacy'].includes(value)) continue;
                    updates.push([key, value]);
                }

                const previous = new Map(updates.map(([key]) => [key, localStorage.getItem(key)]));
                try {
                    for (const [key, value] of updates) localStorage.setItem(key, value);
                } catch (writeError) {
                    for (const [key, value] of previous) {
                        try {
                            if (value === null) localStorage.removeItem(key);
                            else localStorage.setItem(key, value);
                        } catch {}
                    }
                    throw writeError;
                }
                // Dark appearance is fixed on SNALIST; legacy theme keys in older backups are ignored.
                this.message = 'Settings imported. Reloading…';
                window.location.reload();
            } catch (error) {
                this.error = error.message || 'Could not import settings.';
            } finally {
                this.importBusy = false;
                if (event?.target) event.target.value = '';
            }
        },
        clearSavedFilters(){try{localStorage.removeItem('snalist-list-filters');this.message='Saved filters cleared. Account data and records were not changed.';}catch(error){this.error=error.message||'Could not clear saved filters.';}this.refreshStorageEstimate();},
        clearLocalDrafts(){try{for(const key of Object.keys(localStorage))if(/admin-draft|submission-draft|snalist-draft/i.test(key))localStorage.removeItem(key);this.message='Local drafts cleared. Account data and submitted records were not changed.';}catch(error){this.error=error.message||'Could not clear local drafts.';}this.refreshStorageEstimate();},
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
        setCornerRoundness(v) { this.cornerRoundnessDraft=Number(v); store.setCornerRoundness(v); },
        setHighContrast(v) { this.highContrastDraft=Boolean(v); store.setHighContrast(v); },
        setShowFlags(v) { this.showFlagsDraft=Boolean(v); store.setShowFlags(v); },
        setShowPoints(v) { this.showPointsDraft=Boolean(v); store.setShowLeaderboardPoints(v); },
        setAvatarSize(v) { this.avatarSizeDraft=v; store.setAvatarSize(v); },
        setNavDensity(v) { this.navDensityDraft=v; store.setNavDensity(v); },
        setDefaultListCategory(v) { this.defaultListCategoryDraft=v; store.setDefaultListCategory(v); if (store.rememberListFilters) { try { const saved = JSON.parse(localStorage.getItem('snalist-list-filters') || '{}'); saved.placementFilter = v; localStorage.setItem('snalist-list-filters', JSON.stringify(saved)); } catch {} } },
        setRememberFilters(v) {
            this.rememberFiltersDraft = Boolean(v);
            store.setRememberListFilters(v);
            if (!this.rememberFiltersDraft) {
                try { localStorage.removeItem('snalist-list-filters'); } catch {}
            }
        },
        setShowRecordDates(v) { this.showRecordDatesDraft=Boolean(v); store.setShowRecordDates(v); },
        resetAppearance() {
            store.resetAppearance();
            this.lowPowerDraft = store.lowPowerMode;
            this.accentDraft = store.accentColor;
            this.compactDraft = store.compactMode;
            this.reduceMotionDraft = store.reduceMotion;
            this.fontScaleDraft = store.fontScale;
            this.wideLayoutDraft = store.wideLayout;
            this.stickyHeadersDraft = store.stickyHeaders;
            this.hideAvatarsDraft = store.hideAvatars;
            this.simplifiedVisualsDraft = store.simplifiedVisuals;
            this.cornerRoundnessDraft = store.cornerRoundness; this.highContrastDraft = store.highContrast;
            this.showFlagsDraft = store.showFlags; this.showPointsDraft = store.showLeaderboardPoints;
            this.avatarSizeDraft = store.avatarSize; this.navDensityDraft = store.navDensity;
            this.defaultListCategoryDraft = store.defaultListCategory; this.rememberFiltersDraft = store.rememberListFilters;
            this.showRecordDatesDraft = store.showRecordDates;
            this.backgroundOverlayDraft = store.backgroundOverlay;
            this.uiOpacityDraft = store.uiOpacity;
            this.backgroundDragging = false;
            this.message = 'All settings are back to normal.';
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
                        <p>Change how SNALIST looks and works. Your choices are saved on this device.</p>
                    </div>
                </div>

                <p v-if="error" class="qol-error" role="alert">{{ error }}</p>
                <p v-if="message" class="qol-notification-banner" role="status">{{ message }}</p>

                <details class="snalist-settings-group snalist-settings-card">
                    <summary class="snalist-settings-card-heading">
                        <div><span class="qol-eyebrow">PROFILE</span><h2>Profile & username</h2><p>This is the name other players see next to your records and on your profile.</p></div>
                        <span class="snalist-settings-icon" aria-hidden="true">＠</span>
                    </summary>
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
                        <p class="snalist-settings-note">This changes the name people see. It does not change who owns your old records. Ask a staff member if your leaderboard account needs to be changed.</p>
                    </template>
                    <div v-else class="snalist-settings-signin">
                        <p>Sign in with Discord to change your name. You can change how the website looks without signing in.</p>
                        <button class="qol-button" type="button" @click="loginWithDiscord" :disabled="loginBusy">{{ loginBusy ? 'Connecting…' : 'Continue with Discord' }}</button>
                    </div>
                    <div class="snalist-settings-footer-link">
                        <router-link to="/account">Change your profile picture, banner, country, or bio ↗</router-link>
                    </div>
                </details>

                <details class="snalist-settings-group snalist-settings-card" open>
                    <summary class="snalist-settings-card-heading">
                        <div><span class="qol-eyebrow">APPEARANCE</span><h2>Dark appearance & background</h2><p>Dark mode is fixed. You can still customize the background image and highlight color.</p></div>
                        <span class="snalist-settings-icon" aria-hidden="true">◐</span>
                    </summary>

                    <div class="snalist-background-tools">
                        <div class="snalist-settings-control-copy">
                            <strong>Page background image</strong>
                            <small>Use your own picture behind the whole website. Drop a file here or paste a direct image link. It is saved only in this browser.</small>
                        </div>
                        <label class="snalist-background-upload" :class="{ 'is-dragging': backgroundDragging }"
                            @dragenter.prevent="backgroundDragging = true"
                            @dragover.prevent="backgroundDragging = true"
                            @dragleave.prevent="backgroundDragging = false"
                            @drop.prevent="dropBackgroundImage">
                            <span>{{ backgroundBusy ? 'Preparing image…' : 'Choose an image or drop it here' }}</span>
                            <small>JPG, PNG, or WEBP · up to 15 MB before automatic compression</small>
                            <input type="file" accept="image/*" :disabled="backgroundBusy" @change="uploadBackgroundImage">
                        </label>
                        <div class="snalist-background-url-row">
                            <label>Or paste an image link
                                <input v-model.trim="backgroundUrlDraft" type="url" placeholder="https://example.com/background.jpg" @keyup.enter="applyBackgroundUrl">
                            </label>
                            <button type="button" class="qol-button" @click="applyBackgroundUrl" :disabled="!backgroundUrlDraft.trim() || backgroundBusy">{{ backgroundBusy ? 'Preparing…' : 'Use image link' }}</button>
                        </div>
                        <p v-if="backgroundError" class="qol-error" role="alert">{{ backgroundError }}</p>
                        <div v-if="store.backgroundImage" class="snalist-background-current">
                            <div class="snalist-background-current-preview">
                                <img :src="store.backgroundImage" alt="Current website background preview"
                                    @load="store.setBackgroundImageStatus('loaded')"
                                    @error="store.setBackgroundImageStatus('error')">
                                <span v-if="store.backgroundImageStatus === 'loaded'">Background image is active</span>
                                <span v-else-if="store.backgroundImageStatus === 'error'">Image failed to load</span>
                                <span v-else>Loading background image…</span>
                            </div>
                            <p v-if="store.backgroundImageStatus === 'error'" class="qol-error" role="alert">The saved image could not be displayed. Try uploading it again or use a direct HTTPS image link.</p>
                            <button type="button" class="qol-button qol-button-subtle" @click="clearBackgroundImage" :disabled="backgroundBusy">Remove background image</button>
                        </div>
                        <div class="snalist-background-overlay">
                            <label for="snalist-background-overlay">Background shading</label>
                            <input id="snalist-background-overlay" type="range" min="0" max="75" step="5" :value="backgroundOverlayDraft" @input="setBackgroundOverlay($event.target.value)">
                            <small>{{ backgroundOverlayDraft }}% shading · More shading makes text easier to read.</small>
                        </div>
                        <div class="snalist-background-overlay snalist-ui-opacity-control">
                            <label for="snalist-ui-opacity">UI opacity</label>
                            <input id="snalist-ui-opacity" type="range" min="0.1" max="100" step="0.1" :value="uiOpacityDraft" @input="setUiOpacity($event.target.value)">
                            <small>{{ Number(uiOpacityDraft).toFixed(1) }}% opacity · Applies to the header, dropdowns, list panels and rows, cards, leaderboard, forms, tables, and other UI surfaces.</small>
                        </div>
                    </div>

                    <div class="snalist-settings-accent">
                        <div class="snalist-settings-control-copy"><strong>Highlight color</strong><small>This color appears on buttons, links, and selected items.</small></div>
                        <div class="snalist-settings-color-row">
                            <label class="snalist-color-picker">
                                <input type="color" :value="accentDraft" @input="setAccent($event.target.value)" aria-label="Choose accent color">
                                <span>{{ accentDraft.toUpperCase() }}</span>
                            </label>
                            <div class="snalist-settings-swatches" aria-label="Highlight color presets">
                                <button v-for="preset in colorPresets" :key="preset.value" type="button" :title="preset.name" :aria-label="preset.name + ' accent color'" :class="{ active: accentDraft.toLowerCase() === preset.value }" :style="{ '--swatch-color': preset.value }" @click="setAccent(preset.value)"></button>
                            </div>
                        </div>
                    </div>

                    
                </details>

                <details class="snalist-settings-group snalist-settings-card">
                    <summary class="snalist-settings-card-heading">
                        <div><span class="qol-eyebrow">PREFERENCES</span><h2>Layout & motion</h2><p>Change spacing, text size, and what you see on every page.</p></div>
                        <span class="snalist-settings-icon" aria-hidden="true">☷</span>
                    </summary>
                    <label class="snalist-settings-toggle">
                        <span><strong>Smaller spacing</strong><small>Fit more things on the screen by making spaces smaller.</small></span>
                        <input type="checkbox" :checked="compactDraft" @change="setCompact($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <label class="snalist-settings-toggle">
                        <span><strong>Low-Power Mode</strong><small>Reduce visual effects and transitions to lower CPU and GPU work.</small></span><input type="checkbox" :checked="lowPowerDraft" @change="setLowPower($event.target.checked)"><i aria-hidden="true"></i></label><label class="snalist-settings-toggle"><span><strong>Fewer animations</strong><small>Use less movement when changing pages or opening things.</small></span>
                        <input type="checkbox" :checked="reduceMotionDraft" @change="setReducedMotion($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <div class="snalist-settings-control snalist-settings-font-control">
                        <div class="snalist-settings-control-copy"><strong>Text size</strong><small>Make words smaller or bigger.</small></div>
                        <select :value="fontScaleDraft" @change="setFontScale($event.target.value)" aria-label="Website text size">
                            <option :value="90">Small</option>
                            <option :value="100">Default</option>
                            <option :value="110">Large</option>
                        </select>
                    </div>
                    <label class="snalist-settings-toggle">
                        <span><strong>Wider pages</strong><small>Make pages use more of your screen.</small></span>
                        <input type="checkbox" :checked="wideLayoutDraft" @change="setWideLayout($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <label class="snalist-settings-toggle">
                        <span><strong>Keep table titles visible</strong><small>Keep the table's top row on screen while you scroll.</small></span>
                        <input type="checkbox" :checked="stickyHeadersDraft" @change="setStickyHeaders($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <label class="snalist-settings-toggle">
                        <span><strong>Hide profile pictures</strong><small>Remove player pictures from lists and tables.</small></span>
                        <input type="checkbox" :checked="hideAvatarsDraft" @change="setHideAvatars($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                    <label class="snalist-settings-toggle">
                        <span><strong>Fewer decorations</strong><small>Remove extra shadows and background effects.</small></span>
                        <input type="checkbox" :checked="simplifiedVisualsDraft" @change="setSimplifiedVisuals($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                </details>

                <details class="snalist-settings-group snalist-settings-card">
                    <summary class="snalist-settings-card-heading"><div><span class="qol-eyebrow">PERSONALIZATION</span><h2>Display options</h2><p>Change corners, menus, and player pictures.</p></div><span class="snalist-settings-icon" aria-hidden="true">✦</span></summary>
                    <div class="snalist-settings-control"><div class="snalist-settings-control-copy"><strong>Rounded corners</strong><small>Choose how round buttons and boxes should look.</small></div><select :value="cornerRoundnessDraft" @change="setCornerRoundness($event.target.value)" aria-label="Rounded corners"><option :value="4">Sharp</option><option :value="8">Rounded</option><option :value="14">Extra rounded</option></select></div>
                    <label class="snalist-settings-toggle"><span><strong>Easier-to-see colors</strong><small>Make text and outlines stand out more.</small></span><input type="checkbox" :checked="highContrastDraft" @change="setHighContrast($event.target.checked)"><i aria-hidden="true"></i></label>
                    <div class="snalist-settings-control"><div class="snalist-settings-control-copy"><strong>Profile picture size</strong><small>Make player pictures smaller or bigger.</small></div><select :value="avatarSizeDraft" @change="setAvatarSize($event.target.value)" aria-label="Profile picture size"><option value="small">Small</option><option value="normal">Normal</option><option value="large">Large</option></select></div>
                    <div class="snalist-settings-control"><div class="snalist-settings-control-copy"><strong>Menu spacing</strong><small>Choose normal or smaller menu spacing.</small></div><select :value="navDensityDraft" @change="setNavDensity($event.target.value)" aria-label="Menu spacing"><option value="normal">Normal</option><option value="compact">Compact</option></select></div>
                    <label class="snalist-settings-toggle"><span><strong>Show country flags</strong><small>Show a small flag next to player names.</small></span><input type="checkbox" :checked="showFlagsDraft" @change="setShowFlags($event.target.checked)"><i aria-hidden="true"></i></label>
                    <label class="snalist-settings-toggle"><span><strong>Show leaderboard points</strong><small>Show or hide each player's points.</small></span><input type="checkbox" :checked="showPointsDraft" @change="setShowPoints($event.target.checked)"><i aria-hidden="true"></i></label>
                    <label class="snalist-settings-toggle"><span><strong>Show record dates</strong><small>Show or hide when records were sent in.</small></span><input type="checkbox" :checked="showRecordDatesDraft" @change="setShowRecordDates($event.target.checked)"><i aria-hidden="true"></i></label>
                </details>
                <details class="snalist-settings-group snalist-settings-card">
                    <summary class="snalist-settings-card-heading"><div><span class="qol-eyebrow">LIST & DATA</span><h2>List preferences</h2><p>Choose what appears first and whether your search filters are saved.</p></div><span class="snalist-settings-icon" aria-hidden="true">⌕</span></summary>
                    <div class="snalist-settings-control"><div class="snalist-settings-control-copy"><strong>Show this list first</strong><small>Choose which levels you see when you open the list.</small></div><select :value="defaultListCategoryDraft" @change="setDefaultListCategory($event.target.value)" aria-label="Show this list first"><option value="all">All placements</option><option value="main">Main · #1–75</option><option value="legacy">Legacy · #76+</option></select></div>
                    <label class="snalist-settings-toggle"><span><strong>Remember my filters</strong><small>Keep your search and filter choices next time you visit.</small></span><input type="checkbox" :checked="rememberFiltersDraft" @change="setRememberFilters($event.target.checked)"><i aria-hidden="true"></i></label>
                </details>
                <details class="snalist-settings-group snalist-settings-card snalist-settings-data-tools"><summary class="snalist-settings-card-heading"><div><span class="qol-eyebrow">DATA & PRIVACY</span><h2>Data & backups</h2><p>Inspect browser storage and manage local preferences without touching account data.</p></div></summary><div class="snalist-settings-storage-grid"><div><small>Local settings and filters</small><strong>{{ storageEstimate ? formatBytes(storageEstimate.localBytes) : 'Checking…' }}</strong></div><div><small>Browser site storage</small><strong>{{ storageEstimate && storageEstimate.usage !== null ? formatBytes(storageEstimate.usage) : 'Not available' }}</strong></div><div><small>Available quota</small><strong>{{ storageEstimate && storageEstimate.quota ? formatBytes(storageEstimate.quota) : 'Not reported' }}</strong></div></div><div class="snalist-settings-data-actions"><button type="button" class="qol-button qol-button-subtle" @click="refreshStorageEstimate" :disabled="storageBusy">Refresh estimate</button><button type="button" class="qol-button qol-button-subtle" @click="clearSavedFilters">Clear saved filters</button><button type="button" class="qol-button qol-button-subtle" @click="clearLocalDrafts">Clear local drafts</button></div><div class="snalist-settings-data-actions"><button type="button" class="qol-button" @click="exportSettings">Export settings JSON</button><label class="qol-button qol-button-subtle snalist-settings-import-label">Import settings JSON<input type="file" accept="application/json,.json" @change="importSettings" :disabled="importBusy" hidden></label></div><p class="qol-muted">Backups exclude passwords, sessions, profile data, records, and wallpaper image data.</p>
<div class="snalist-settings-bottom-actions"><span>These choices are saved on this device. Resetting settings keeps your wallpaper.</span><button type="button" class="qol-button qol-button-subtle" @click="resetAppearance">Reset settings</button></div></details><details class="snalist-settings-group snalist-settings-card">
                    <summary class="snalist-settings-card-heading"><div><span class="qol-eyebrow">BEHAVIOR</span><h2>Action confirmations</h2><p>Choose whether SNALIST asks before a staff action changes or removes saved data.</p></div></summary>
                    <label class="snalist-settings-toggle">
                        <span><strong>Confirm destructive actions</strong><small>Show a confirmation before removing records or levels, changing placements, or changing staff access.</small></span>
                        <input type="checkbox" :checked="store.confirmDestructiveActions" @change="store.setConfirmDestructiveActions($event.target.checked)">
                        <i aria-hidden="true"></i>
                    </label>
                </details>
            </section>
        </main>
    `,
};
