const DEFAULT_ACCENT = '#6654d9';

function storedBoolean(key, fallback = false) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value === 'true';
    } catch {
        return fallback;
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
function storedAccent() {
    try {
        const value = localStorage.getItem('snalist-accent-color') || DEFAULT_ACCENT;
        return /^#[0-9a-f]{6}$/i.test(value) ? value : DEFAULT_ACCENT;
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
    if (!document.body) return;
    document.body.classList.toggle('snalist-compact', store.compactMode);
    document.body.classList.toggle('snalist-reduced-motion', store.reduceMotion);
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
    dark: storedBoolean('dark', false),
    accentColor: storedAccent(),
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
        return {
            '--color-primary': this.accentColor,
            '--color-on-primary': accentForeground(this.accentColor),
            '--snagd-accent-soft': `color-mix(in srgb, ${this.accentColor} 12%, transparent)`,
            '--snagd-accent-border': `color-mix(in srgb, ${this.accentColor} 38%, transparent)`,
            '--snagd-focus-ring': `color-mix(in srgb, ${this.accentColor} 20%, transparent)`,
            '--color-background': this.dark ? '#07090f' : '#f5f6fa',
            '--color-on-background': this.dark ? '#edf0f8' : '#202638',
            '--snagd-panel': this.dark ? '#10131c' : '#ffffff',
            '--snagd-header': this.dark ? '#080a11' : '#191d2d',
            '--snagd-border': this.dark ? '#252b3a' : '#e5e7ef',
            '--snagd-muted': this.dark ? '#a6aec2' : '#737b8e',
            '--snagd-control-bg': this.dark ? '#0d1018' : '#ffffff',
            '--snagd-control-border': this.dark ? '#282e3d' : '#dfe2eb',
            '--snagd-control-hover': this.dark ? '#181d29' : '#f7f7fc',
        };
    },
    setDark(value) {
        const next = Boolean(value);
        if (next === this.dark) return;
        this.dark = next;
        localStorage.setItem('dark', JSON.stringify(next));
        document.body.classList.add('theme-transitioning');
        window.clearTimeout(this.themeTransitionTimer);
        this.themeTransitionTimer = window.setTimeout(() => {
            document.body.classList.remove('theme-transitioning');
        }, 520);
    },
    toggleDark() {
        this.setDark(!this.dark);
    },
    setAccentColor(value) {
        const next = String(value || '').trim();
        if (!/^#[0-9a-f]{6}$/i.test(next)) return false;
        this.accentColor = next.toLowerCase();
        localStorage.setItem('snalist-accent-color', this.accentColor);
        return true;
    },
    setCompactMode(value) {
        this.compactMode = Boolean(value);
        localStorage.setItem('snalist-compact-mode', JSON.stringify(this.compactMode));
        syncPreferenceClasses();
    },
    setReduceMotion(value) {
        this.reduceMotion = Boolean(value);
        localStorage.setItem('snalist-reduce-motion', JSON.stringify(this.reduceMotion));
        syncPreferenceClasses();
    },
    setFontScale(value) {
        const next = Number(value);
        if (![90, 100, 110].includes(next)) return false;
        this.fontScale = next;
        localStorage.setItem('snalist-font-scale', String(next));
        syncPreferenceClasses();
        return true;
    },
    setWideLayout(value) {
        this.wideLayout = Boolean(value);
        localStorage.setItem('snalist-wide-layout', JSON.stringify(this.wideLayout));
        syncPreferenceClasses();
    },
    setStickyHeaders(value) {
        this.stickyHeaders = Boolean(value);
        localStorage.setItem('snalist-sticky-headers', JSON.stringify(this.stickyHeaders));
        syncPreferenceClasses();
    },
    setHideAvatars(value) {
        this.hideAvatars = Boolean(value);
        localStorage.setItem('snalist-hide-avatars', JSON.stringify(this.hideAvatars));
        syncPreferenceClasses();
    },
    setSimplifiedVisuals(value) {
        this.simplifiedVisuals = Boolean(value);
        localStorage.setItem('snalist-simplified-visuals', JSON.stringify(this.simplifiedVisuals));
        syncPreferenceClasses();
    },
    setCornerRoundness(value) { const n = Number(value); if (![4,8,14].includes(n)) return; this.cornerRoundness=n; localStorage.setItem('snalist-corner-roundness',String(n)); syncPreferenceClasses(); },
    setHighContrast(value) { this.highContrast=Boolean(value); localStorage.setItem('snalist-high-contrast',String(this.highContrast)); syncPreferenceClasses(); },
    setShowFlags(value) { this.showFlags=Boolean(value); localStorage.setItem('snalist-show-flags',String(this.showFlags)); syncPreferenceClasses(); },
    setShowLeaderboardPoints(value) { this.showLeaderboardPoints=Boolean(value); localStorage.setItem('snalist-show-points',String(this.showLeaderboardPoints)); syncPreferenceClasses(); },
    setAvatarSize(value) { if (!['small','normal','large'].includes(value)) return; this.avatarSize=value; localStorage.setItem('snalist-avatar-size',value); syncPreferenceClasses(); },
    setNavDensity(value) { if (!['normal','compact'].includes(value)) return; this.navDensity=value; localStorage.setItem('snalist-nav-density',value); syncPreferenceClasses(); },
    setDefaultListCategory(value) { if (!['all','main','legacy'].includes(value)) return; this.defaultListCategory=value; localStorage.setItem('snalist-default-list-category',value); },
    setRememberListFilters(value) { this.rememberListFilters=Boolean(value); localStorage.setItem('snalist-remember-list-filters',String(this.rememberListFilters)); },
    setShowRecordDates(value) { this.showRecordDates=Boolean(value); localStorage.setItem('snalist-show-record-dates',String(this.showRecordDates)); syncPreferenceClasses(); },
    resetAppearance() {
        try { localStorage.removeItem('snalist-list-filters'); } catch {}
        this.setDark(false);
        this.setAccentColor(DEFAULT_ACCENT);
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
    },
});

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncPreferenceClasses, { once: true });
} else {
    syncPreferenceClasses();
}
