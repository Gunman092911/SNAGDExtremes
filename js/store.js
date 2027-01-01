const DEFAULT_ACCENT = '#f2c15a';

function surfaces(background, foreground, panel, panelSoft, header, border, muted, controlBg, controlBorder, controlHover, backgroundHover, foregroundHover, error, onError) {
    return { background, foreground, panel, panelSoft, header, border, muted, controlBg, controlBorder, controlHover, backgroundHover, foregroundHover, error, onError };
}

const CLASSIC_DARK = surfaces(
    '#090d13', '#eff2f6', '#111923', '#1a2532', '#070a0f', '#293644', '#a5b0bf',
    '#0d141e', '#2d3947', '#1c2a37', '#172330', '#ffffff', '#df7078', '#ffffff'
);
const CLASSIC_LIGHT = surfaces(
    '#f6f7fb', '#202638', '#ffffff', '#f1f3f8', '#ffffff', '#dfe2eb', '#626b80',
    '#ffffff', '#d7dce7', '#f5f7fc', '#eef1f7', '#202638', '#c43d55', '#ffffff'
);


const BACKGROUND_DATABASE_NAME = 'snalist-browser-preferences';
const BACKGROUND_DATABASE_VERSION = 1;
const BACKGROUND_OBJECT_STORE = 'assets';

function openBackgroundDatabase() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB is not available in this browser.'));
    return new Promise((resolve, reject) => {
        const request = window.indexedDB.open(BACKGROUND_DATABASE_NAME, BACKGROUND_DATABASE_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(BACKGROUND_OBJECT_STORE)) {
                db.createObjectStore(BACKGROUND_OBJECT_STORE);
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('Could not open browser image storage.'));
        request.onblocked = () => reject(new Error('Browser image storage is blocked by another tab.'));
    });
}

async function readBackgroundFromDatabase() {
    const db = await openBackgroundDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(BACKGROUND_OBJECT_STORE, 'readonly');
        const request = transaction.objectStore(BACKGROUND_OBJECT_STORE).get('page-background');
        let value = '';
        request.onsuccess = () => { value = typeof request.result === 'string' ? request.result : ''; };
        request.onerror = () => reject(request.error || new Error('Could not read the saved background image.'));
        transaction.oncomplete = () => { db.close(); resolve(value); };
        transaction.onerror = () => { db.close(); reject(transaction.error || new Error('Could not read the saved background image.')); };
        transaction.onabort = () => { db.close(); reject(transaction.error || new Error('Background image storage was interrupted.')); };
    });
}

async function writeBackgroundToDatabase(value) {
    const db = await openBackgroundDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(BACKGROUND_OBJECT_STORE, 'readwrite');
        transaction.objectStore(BACKGROUND_OBJECT_STORE).put(value, 'page-background');
        transaction.oncomplete = () => { db.close(); resolve(true); };
        transaction.onerror = () => { db.close(); reject(transaction.error || new Error('Could not save the background image.')); };
        transaction.onabort = () => { db.close(); reject(transaction.error || new Error('Background image saving was interrupted.')); };
    });
}

async function deleteBackgroundFromDatabase() {
    const db = await openBackgroundDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(BACKGROUND_OBJECT_STORE, 'readwrite');
        transaction.objectStore(BACKGROUND_OBJECT_STORE).delete('page-background');
        transaction.oncomplete = () => { db.close(); resolve(true); };
        transaction.onerror = () => { db.close(); reject(transaction.error || new Error('Could not remove the saved background image.')); };
        transaction.onabort = () => { db.close(); reject(transaction.error || new Error('Background image removal was interrupted.')); };
    });
}

function storedBackgroundImage() {
    try {
        const value = localStorage.getItem('snalist-background-image') || '';
        return value.length <= 2600000 ? value : '';
    } catch {
        return '';
    }
}
function storedBackgroundOverlay() {
    try {
        const value = Number(localStorage.getItem('snalist-background-overlay') || 42);
        return Number.isFinite(value) ? Math.max(0, Math.min(75, value)) : 42;
    } catch {
        return 42;
    }
}
function storedUiOpacity() {
    try {
        const raw = localStorage.getItem('snalist-ui-opacity');
        const value = Number(raw === null ? 88 : raw);
        return Number.isFinite(value) ? Math.round(Math.max(0.1, Math.min(100, value)) * 10) / 10 : 88;
    } catch {
        return 88;
    }
}

function storedBoolean(key, fallback = false) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value === 'true';
    } catch {
        return fallback;
    }
}

function persistPreference(key, value) {
    try {
        localStorage.setItem(key, String(value));
        return true;
    } catch {
        // Keep the in-memory preference active when browser storage is unavailable.
        return false;
    }
}

function storedFontScale() {
    try {
        const value = Number(localStorage.getItem('snalist-font-scale') || 100);
        return [90, 100, 110].includes(value) ? value : 100;
    } catch {
        return 100;
    }
}

function storedChoice(key, allowed, fallback) { try { const value = localStorage.getItem(key); return allowed.includes(value) ? value : fallback; } catch { return fallback; } }

const THEME_MODE_KEY = 'snalist-theme-mode';
// SNALIST now uses a fixed dark appearance; legacy saved light/system values are ignored.
const THEME_MODES = ['dark'];

function readThemeModePreference() {
    persistThemeMode('dark', true);
    return 'dark';
}

function resolveThemeDark() {
    return true;
}

function persistThemeMode(mode, dark) {
    try {
        localStorage.setItem(THEME_MODE_KEY, mode);
        // Keep the older key in sync for existing settings exports and older clients.
        localStorage.setItem('dark', JSON.stringify(Boolean(dark)));
    } catch {
        // The in-memory Vue state still works when browser storage is unavailable.
    }
}

function syncDocumentColorScheme(dark) {
    if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    }
}

const initialThemeMode = readThemeModePreference();
const initialThemeDark = resolveThemeDark(initialThemeMode);
function storedAccent() {
    try {
        const retiredPreset = localStorage.getItem('snalist-theme-preset');
        if (retiredPreset && retiredPreset !== 'custom') {
            localStorage.setItem('snalist-accent-color', DEFAULT_ACCENT);
            localStorage.removeItem('snalist-theme-preset');
            return DEFAULT_ACCENT;
        }
        localStorage.removeItem('snalist-theme-preset');
        const savedAccent = localStorage.getItem('snalist-accent-color');
        // Migrate the former built-in purple to the new default gold, but keep
        // any accent color the user explicitly selected.
        if (!savedAccent || savedAccent.toLowerCase() === '#6654d9') {
            localStorage.setItem('snalist-accent-color', DEFAULT_ACCENT);
            return DEFAULT_ACCENT;
        }
        return /^#[0-9a-f]{6}$/i.test(savedAccent) ? savedAccent : DEFAULT_ACCENT;
    } catch {
        return DEFAULT_ACCENT;
    }
}

function accentForeground(hex) {
    const value = String(hex || DEFAULT_ACCENT).replace('#', '');
    const red = parseInt(value.slice(0, 2), 16);
    const green = parseInt(value.slice(2, 4), 16);
    const blue = parseInt(value.slice(4, 6), 16);
    const luminance = (0.299 * red + 0.587 * green + 0.114 * blue);
    return luminance > 160 ? '#171923' : '#ffffff';
}

function syncPreferenceClasses() {
const hidden=document.visibilityState==='hidden';document.documentElement?.classList.toggle('snalist-low-power',Boolean(store.lowPowerMode));document.documentElement?.classList.toggle('snalist-tab-hidden',hidden);
    if (!document.body) return;
    document.body.classList.toggle('snalist-compact', store.compactMode);
    document.body.classList.toggle('snalist-reduced-motion', store.reduceMotion || store.systemReducedMotion);
    document.body.classList.toggle('snalist-low-power', store.lowPowerMode);
    document.body.classList.toggle('snalist-tab-hidden', document.visibilityState === 'hidden');
    document.body.classList.toggle('snalist-wide-layout', store.wideLayout);
    document.body.classList.toggle('snalist-sticky-headers', store.stickyHeaders);
    document.body.classList.toggle('snalist-hide-avatars', store.hideAvatars);
    document.body.classList.toggle('snalist-simplified-visuals', store.simplifiedVisuals);
    document.body.classList.toggle('snalist-high-contrast', store.highContrast);
    document.body.classList.toggle('snalist-hide-flags', !store.showFlags);
    document.body.classList.toggle('snalist-hide-leaderboard-points', !store.showLeaderboardPoints);
    document.body.classList.toggle('snalist-nav-compact', store.navDensity === 'compact');
    document.body.classList.toggle('snalist-hide-record-dates', !store.showRecordDates);
    document.documentElement.style.setProperty('--snalist-corner-radius', store.cornerRoundness + 'px');
    document.documentElement.style.setProperty('--snalist-avatar-scale', store.avatarSize === 'small' ? '.82' : (store.avatarSize === 'large' ? '1.2' : '1'));
    document.documentElement.style.setProperty('--snalist-font-scale', String(store.fontScale / 100));
}

export const store = Vue.reactive({
    dark: initialThemeDark,
    themeMode: initialThemeMode,systemReducedMotion:Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),lowPowerMode:storedBoolean('snalist-low-power-mode',false),confirmDestructiveActions:storedBoolean('snalist-confirm-destructive',true),siteConfig:null,
    accentColor: storedAccent(),
    backgroundImage: storedBackgroundImage(),
    backgroundImageStatus: storedBackgroundImage() ? 'loading' : 'idle',
    backgroundOverlay: storedBackgroundOverlay(),
    uiOpacity: storedUiOpacity(),
    compactMode: storedBoolean('snalist-compact-mode', false),
    reduceMotion: storedBoolean('snalist-reduce-motion', false),
    fontScale: storedFontScale(),
    wideLayout: storedBoolean('snalist-wide-layout', false),
    stickyHeaders: storedBoolean('snalist-sticky-headers', false),
    hideAvatars: storedBoolean('snalist-hide-avatars', false),
    simplifiedVisuals: storedBoolean('snalist-simplified-visuals', false),
    cornerRoundness: Number(storedChoice('snalist-corner-roundness', ['4','8','14'], '8')),
    highContrast: storedBoolean('snalist-high-contrast', false),
    showFlags: storedBoolean('snalist-show-flags', true),
    showLeaderboardPoints: storedBoolean('snalist-show-points', true),
    avatarSize: storedChoice('snalist-avatar-size', ['small','normal','large'], 'normal'),
    navDensity: storedChoice('snalist-nav-density', ['normal','compact'], 'normal'),
    defaultListCategory: storedChoice('snalist-default-list-category', ['all','main','legacy'], 'all'),
    rememberListFilters: storedBoolean('snalist-remember-list-filters', true),
    showRecordDates: storedBoolean('snalist-show-record-dates', true),
    currentUserAvatar: '',
    currentUserDisplayName: 'Guest',
    currentUserSignedIn: false,
    staff: false,
    get themeStyle() {
        const palette = this.dark ? CLASSIC_DARK : CLASSIC_LIGHT;
        return {
            '--color-primary': this.accentColor,
            '--color-on-primary': accentForeground(this.accentColor),
            '--snagd-accent-soft': `color-mix(in srgb, ${this.accentColor} 12%, transparent)`,
            '--snagd-accent-border': `color-mix(in srgb, ${this.accentColor} 38%, transparent)`,
            '--snagd-focus-ring': `color-mix(in srgb, ${this.accentColor} 20%, transparent)`,
            '--color-background': palette.background,
            '--color-on-background': palette.foreground,
            '--color-background-hover': palette.backgroundHover,
            '--color-on-background-hover': palette.foregroundHover,
            '--color-error': palette.error,
            '--color-on-error': palette.onError,
            '--snagd-panel': `color-mix(in srgb, ${palette.panel} ${this.uiOpacity}%, transparent)`,
            '--snagd-panel-soft': `color-mix(in srgb, ${palette.panelSoft} ${this.uiOpacity}%, transparent)`,
            // Keep legacy surface tokens in sync with the global UI opacity.
            // These are used by list, leaderboard, forms, admin panels and menus.
            '--snagd-panel-solid': `color-mix(in srgb, ${palette.panel} ${this.uiOpacity}%, transparent)`,
            '--snagd-panel-soft-solid': `color-mix(in srgb, ${palette.panelSoft} ${this.uiOpacity}%, transparent)`,
            '--snagd-border-solid': palette.border,
            '--snagd-muted-solid': palette.muted,
            '--snagd-control-bg-solid': `color-mix(in srgb, ${palette.controlBg} ${this.uiOpacity}%, transparent)`,
            '--snagd-control-hover-solid': `color-mix(in srgb, ${palette.controlHover} ${this.uiOpacity}%, transparent)`,
            '--snalist-shadow-soft': this.dark ? '0 2px 7px rgba(255,255,255,.13), 0 1px 2px rgba(255,255,255,.08)' : '0 2px 7px rgba(0,0,0,.12), 0 1px 2px rgba(0,0,0,.07)',
            '--snalist-shadow-medium': this.dark ? '0 8px 22px rgba(255,255,255,.10), 0 2px 5px rgba(255,255,255,.06)' : '0 8px 22px rgba(0,0,0,.11), 0 2px 5px rgba(0,0,0,.06)',
            '--snalist-shadow-raised': this.dark ? '0 16px 40px rgba(255,255,255,.12), 0 4px 12px rgba(255,255,255,.07)' : '0 16px 40px rgba(0,0,0,.15), 0 4px 12px rgba(0,0,0,.08)',
            '--snalist-level-row-shadow': this.dark ? '0 3px 9px rgba(255,255,255,.14), 0 1px 2px rgba(255,255,255,.09)' : '0 3px 9px rgba(0,0,0,.14), 0 1px 2px rgba(0,0,0,.08)',
            // Keep custom wallpapers visually consistent with the selected color mode.
            // Dark mode always gets a readable dark wash; light mode stays bright.
            '--snalist-wallpaper-tint': this.dark
                ? `rgba(5, 7, 12, ${this.backgroundOverlay / 100})`
                : `rgba(248, 250, 255, ${Math.max(0.14, this.backgroundOverlay / 140)})`,
            '--snagd-header': `color-mix(in srgb, ${palette.header} ${this.uiOpacity}%, transparent)`,
            '--snagd-header-text': palette.foreground,
            '--snagd-border': palette.border,
            '--snagd-muted': palette.muted,
            '--snagd-control-bg': `color-mix(in srgb, ${palette.controlBg} ${this.uiOpacity}%, transparent)`,
            '--snagd-control-border': palette.controlBorder,
            '--snagd-control-hover': `color-mix(in srgb, ${palette.controlHover} ${this.uiOpacity}%, transparent)`,
            'color-scheme': this.dark ? 'dark' : 'light',
        };
    },
    setDark() {
        this.setThemeMode('dark');
    },
    toggleDark() {
        // Retained for compatibility with any older callers; dark mode is fixed.
        this.setThemeMode('dark');
    },
    setThemeMode() {
        const changed = !this.dark;
        this.themeMode = 'dark';
        this.dark = true;
        persistThemeMode('dark', true);
        syncDocumentColorScheme(true);
        if (changed && typeof document !== 'undefined' && document.body) {
            document.body.classList.add('theme-transitioning');
            window.clearTimeout(this.themeTransitionTimer);
            this.themeTransitionTimer = window.setTimeout(() => {
                document.body.classList.remove('theme-transitioning');
            }, 520);
        }
        return true;
    },
    setLowPowerMode(value){this.lowPowerMode=Boolean(value);persistPreference('snalist-low-power-mode',this.lowPowerMode);syncPreferenceClasses();},
    setConfirmDestructiveActions(value){this.confirmDestructiveActions=Boolean(value);persistPreference('snalist-confirm-destructive',this.confirmDestructiveActions);},
    async hydrateBackgroundImage() {
        const legacyImage = this.backgroundImage;
        try {
            const savedImage = await readBackgroundFromDatabase();
            if (this.backgroundImage !== legacyImage) return;
            if (savedImage) {
                this.backgroundImage = savedImage;
                this.backgroundImageStatus = 'loading';
                try { localStorage.removeItem('snalist-background-image'); } catch {}
                return;
            }
            if (legacyImage) {
                try {
                    await writeBackgroundToDatabase(legacyImage);
                    try { localStorage.removeItem('snalist-background-image'); } catch {}
                } catch (error) {
                    console.warn('Keeping the older locally saved background because IndexedDB is unavailable:', error.message);
                }
            }
        } catch (error) {
            console.warn('Could not load the saved wallpaper from IndexedDB:', error.message);
        }
    },
    setBackgroundImageStatus(status) {
        if (!['idle', 'loading', 'loaded', 'error'].includes(status)) return;
        this.backgroundImageStatus = status;
    },
    async setBackgroundImage(value) {
        const next = String(value || '').trim();
        if (!next) {
                return true;
        }
        const isDataImage = /^data:image\/(?:webp|jpeg|png|avif);base64,[a-z0-9+/=]+$/i.test(next) && next.length <= 18000000;
        let safeUrl = '';
        if (!isDataImage) {
            try {
                const parsed = new URL(next, window.location.href);
                if (parsed.protocol !== 'https:') return false;
                safeUrl = parsed.href;
            } catch {
                return false;
            }
        }
        const stored = isDataImage ? next : safeUrl;
        try {
            await writeBackgroundToDatabase(stored);
            try { localStorage.removeItem('snalist-background-image'); } catch {}
            this.backgroundImage = stored;
            this.backgroundImageStatus = 'loading';
            return true;
        } catch (error) {
            // Keep compatibility with browsers where IndexedDB is blocked, but only
            // fall back to localStorage for small image payloads or normal HTTPS URLs.
            if (stored.length > 1800000) {
                console.warn('Could not save this wallpaper in browser storage:', error.message);
                return false;
            }
            try {
                localStorage.setItem('snalist-background-image', stored);
                this.backgroundImage = stored;
                this.backgroundImageStatus = 'loading';
                return true;
            } catch (fallbackError) {
                console.warn('Could not save this background image on this device:', fallbackError.message);
                return false;
            }
        }
    },
    clearBackgroundImage() {
        try { localStorage.removeItem('snalist-background-image'); } catch {}
        this.backgroundImage = '';
        this.backgroundImageStatus = 'idle';
        deleteBackgroundFromDatabase().catch(error => console.warn('Could not remove the saved wallpaper:', error.message));
        return true;
    },
    setBackgroundOverlay(value) {
        const next = Number(value);
        if (!Number.isFinite(next) || next < 0 || next > 75) return false;
        this.backgroundOverlay = Math.round(next);
        try { localStorage.setItem('snalist-background-overlay', String(this.backgroundOverlay)); } catch {}
        return true;
    },
    setUiOpacity(value) {
        const next = Number(value);
        if (!Number.isFinite(next) || next < 0.1 || next > 100) return false;
        this.uiOpacity = Math.round(next * 10) / 10;
        try { localStorage.setItem('snalist-ui-opacity', this.uiOpacity.toFixed(1)); } catch {}
        return true;
    },
    setAccentColor(value) {
        const next = String(value || '').trim();
        if (!/^#[0-9a-f]{6}$/i.test(next)) return false;
        this.accentColor = next.toLowerCase();
        persistPreference('snalist-accent-color', this.accentColor);
        return true;
    },
    setCompactMode(value) {
        this.compactMode = Boolean(value);
        persistPreference('snalist-compact-mode', this.compactMode);
        syncPreferenceClasses();
    },
    setReduceMotion(value) {
        this.reduceMotion = Boolean(value);
        persistPreference('snalist-reduce-motion', this.reduceMotion);
        syncPreferenceClasses();
    },
    setFontScale(value) {
        const next = Number(value);
        if (![90, 100, 110].includes(next)) return false;
        this.fontScale = next;
        persistPreference('snalist-font-scale', next);
        syncPreferenceClasses();
        return true;
    },
    setWideLayout(value) {
        this.wideLayout = Boolean(value);
        persistPreference('snalist-wide-layout', this.wideLayout);
        syncPreferenceClasses();
    },
    setStickyHeaders(value) {
        this.stickyHeaders = Boolean(value);
        persistPreference('snalist-sticky-headers', this.stickyHeaders);
        syncPreferenceClasses();
    },
    setHideAvatars(value) {
        this.hideAvatars = Boolean(value);
        persistPreference('snalist-hide-avatars', this.hideAvatars);
        syncPreferenceClasses();
    },
    setSimplifiedVisuals(value) {
        this.simplifiedVisuals = Boolean(value);
        persistPreference('snalist-simplified-visuals', this.simplifiedVisuals);
        syncPreferenceClasses();
    },
    setCornerRoundness(value) { const n = Number(value); if (![4,8,14].includes(n)) return; this.cornerRoundness=n; persistPreference('snalist-corner-roundness',n); syncPreferenceClasses(); },
    setHighContrast(value) { this.highContrast=Boolean(value); persistPreference('snalist-high-contrast',this.highContrast); syncPreferenceClasses(); },
    setShowFlags(value) { this.showFlags=Boolean(value); persistPreference('snalist-show-flags',this.showFlags); syncPreferenceClasses(); },
    setShowLeaderboardPoints(value) { this.showLeaderboardPoints=Boolean(value); persistPreference('snalist-show-points',this.showLeaderboardPoints); syncPreferenceClasses(); },
    setAvatarSize(value) { if (!['small','normal','large'].includes(value)) return; this.avatarSize=value; persistPreference('snalist-avatar-size',value); syncPreferenceClasses(); },
    setNavDensity(value) { if (!['normal','compact'].includes(value)) return; this.navDensity=value; persistPreference('snalist-nav-density',value); syncPreferenceClasses(); },
    setDefaultListCategory(value) { if (!['all','main','legacy'].includes(value)) return; this.defaultListCategory=value; persistPreference('snalist-default-list-category',value); },
    setRememberListFilters(value) { this.rememberListFilters=Boolean(value); persistPreference('snalist-remember-list-filters',this.rememberListFilters); },
    setShowRecordDates(value) { this.showRecordDates=Boolean(value); persistPreference('snalist-show-record-dates',this.showRecordDates); syncPreferenceClasses(); },
    resetAppearance() {
        try { localStorage.removeItem('snalist-list-filters'); } catch {}
        this.setThemeMode('dark');
        try { localStorage.removeItem('snalist-theme-preset'); } catch {}
        this.setAccentColor(DEFAULT_ACCENT);
        this.setBackgroundOverlay(42);
        this.setUiOpacity(88);
        this.setCompactMode(false);
        this.setReduceMotion(false);
        this.setFontScale(100);
        this.setWideLayout(false);
        this.setStickyHeaders(false);
        this.setHideAvatars(false);
        this.setSimplifiedVisuals(false);
        this.setCornerRoundness(8);
        this.setHighContrast(false);
        this.setShowFlags(true);
        this.setShowLeaderboardPoints(true);
        this.setAvatarSize('normal');
        this.setNavDensity('normal');
        this.setDefaultListCategory('all');
        this.setRememberListFilters(true);
        this.setShowRecordDates(true);
        this.setLowPowerMode(false);
        this.setConfirmDestructiveActions(true);
    },
});

store.hydrateBackgroundImage();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncPreferenceClasses, { once: true });
} else {
    syncPreferenceClasses();
}

syncDocumentColorScheme(store.dark);

if (typeof window !== 'undefined') {
    window.addEventListener('storage', event => {
        if (event.key !== THEME_MODE_KEY && event.key !== 'dark' && event.key !== null) return;
        store.themeMode = 'dark';
        store.dark = true;
        syncDocumentColorScheme(true);
    });

    if (window.matchMedia) {
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        motion.addEventListener?.('change', event => {
            store.systemReducedMotion = event.matches;
            syncPreferenceClasses();
        });
    }
    document.addEventListener('visibilitychange', syncPreferenceClasses, { passive: true });
}
