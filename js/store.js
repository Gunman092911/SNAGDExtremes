const DEFAULT_ACCENT = '#6654d9';

function surfaces(background, foreground, panel, panelSoft, header, border, muted, controlBg, controlBorder, controlHover) {
    return { background, foreground, panel, panelSoft, header, border, muted, controlBg, controlBorder, controlHover };
}

const CLASSIC_DARK = surfaces('#07090f', '#edf0f8', '#10131c', '#151a25', '#080a11', '#252b3a', '#a6aec2', '#0d1018', '#282e3d', '#181d29');
const CLASSIC_LIGHT = surfaces('#f5f6fa', '#202638', '#ffffff', '#f0f2f8', '#191d2d', '#e5e7ef', '#737b8e', '#ffffff', '#dfe2eb', '#f7f7fc');

export const THEME_PRESETS = [{"id":"classic","name":"SNALIST Classic","inspiredBy":"Original SNALIST look","description":"Clean slate with a balanced violet highlight.","accent":"#6654d9","dark":{"background":"#07090f","foreground":"#edf0f8","panel":"#10131c","panelSoft":"#151a25","header":"#080a11","border":"#252b3a","muted":"#a6aec2","controlBg":"#0d1018","controlBorder":"#282e3d","controlHover":"#181d29"},"light":{"background":"#f5f6fa","foreground":"#202638","panel":"#ffffff","panelSoft":"#f0f2f8","header":"#191d2d","border":"#e5e7ef","muted":"#737b8e","controlBg":"#ffffff","controlBorder":"#dfe2eb","controlHover":"#f7f7fc"}},{"id":"inferno","name":"Inferno","inspiredBy":"Inspired by Slaughterhouse","description":"A deep crimson-and-charcoal palette with a hellish edge.","accent":"#e04454","dark":{"background":"#0d070b","foreground":"#fff0f2","panel":"#1a1017","panelSoft":"#24131c","header":"#090509","border":"#49202d","muted":"#c09aa7","controlBg":"#100a10","controlBorder":"#5e2939","controlHover":"#321a25"},"light":{"background":"#fff4f5","foreground":"#32131c","panel":"#ffffff","panelSoft":"#ffe8eb","header":"#2b0b16","border":"#eccbd2","muted":"#875e69","controlBg":"#ffffff","controlBorder":"#e2b5bf","controlHover":"#ffe9ed"}},{"id":"bloodbath","name":"Bloodbath","inspiredBy":"Inspired by Bloodbath","description":"Blood red, dark stone, and a sharp scarlet highlight.","accent":"#d52b3c","dark":{"background":"#10070a","foreground":"#f8ebed","panel":"#1c0c11","panelSoft":"#291017","header":"#0b0508","border":"#4a1c26","muted":"#bf929b","controlBg":"#14090e","controlBorder":"#5b2632","controlHover":"#34151e"},"light":{"background":"#fff5f5","foreground":"#321016","panel":"#ffffff","panelSoft":"#ffebed","header":"#310912","border":"#edcbd0","muted":"#8b5961","controlBg":"#ffffff","controlBorder":"#e4b7bf","controlHover":"#ffe3e7"}},{"id":"tidal","name":"Tidal","inspiredBy":"Inspired by Tidal Wave","description":"Deep-sea navy with bright ocean-blue accents.","accent":"#27a9e8","dark":{"background":"#06121e","foreground":"#e8f6ff","panel":"#0b1d2b","panelSoft":"#10283a","header":"#04101a","border":"#1e4055","muted":"#8eafc4","controlBg":"#081724","controlBorder":"#28536c","controlHover":"#123249"},"light":{"background":"#eff9ff","foreground":"#122b3b","panel":"#ffffff","panelSoft":"#e2f4ff","header":"#08283b","border":"#c7e5f5","muted":"#587b90","controlBg":"#ffffff","controlBorder":"#c5e0ee","controlHover":"#ddf2ff"}},{"id":"limbo","name":"LIMBO","inspiredBy":"Inspired by LIMBO","description":"Midnight black with antique gold and quiet contrast.","accent":"#d4ad50","dark":{"background":"#090a0d","foreground":"#f3efdf","panel":"#15171a","panelSoft":"#202126","header":"#07080a","border":"#3d3829","muted":"#b4aa8c","controlBg":"#101115","controlBorder":"#4c4530","controlHover":"#2b281d"},"light":{"background":"#f8f5eb","foreground":"#2c281d","panel":"#fffdf7","panelSoft":"#f1ead8","header":"#252218","border":"#e4dbc3","muted":"#80765d","controlBg":"#fffdf7","controlBorder":"#dcd1b4","controlHover":"#eee6d1"}},{"id":"golden","name":"The Golden","inspiredBy":"Inspired by The Golden","description":"Warm gold, bronze, and dark umber.","accent":"#e5b338","dark":{"background":"#120e06","foreground":"#fff5d9","panel":"#21190b","panelSoft":"#2d220d","header":"#0b0803","border":"#514020","muted":"#c0aa79","controlBg":"#181105","controlBorder":"#67512a","controlHover":"#392a10"},"light":{"background":"#fff9e9","foreground":"#32250d","panel":"#ffffff","panelSoft":"#f8edcf","header":"#30220b","border":"#e9d9ac","muted":"#877044","controlBg":"#ffffff","controlBorder":"#e3d1a0","controlHover":"#f6e9c4"}},{"id":"white-space","name":"White Space","inspiredBy":"Inspired by White Space","description":"Soft paper whites, pale lavender, and a calm blue accent.","accent":"#7189b8","dark":{"background":"#10131c","foreground":"#eef1fb","panel":"#1a1e2b","panelSoft":"#242a39","header":"#0b0e16","border":"#363d51","muted":"#aeb8cd","controlBg":"#141927","controlBorder":"#404961","controlHover":"#2b3448"},"light":{"background":"#f7f8fc","foreground":"#252b3b","panel":"#ffffff","panelSoft":"#edf0f8","header":"#242b3e","border":"#dfe4f0","muted":"#778198","controlBg":"#ffffff","controlBorder":"#d6ddec","controlHover":"#e8edf8"}},{"id":"change-of-scene","name":"Change of Scene","inspiredBy":"Inspired by Change of Scene","description":"Bright pink, purple, and blue with a playful glow.","accent":"#d85ab7","dark":{"background":"#100d1c","foreground":"#f8efff","panel":"#1b1530","panelSoft":"#281d40","header":"#0b0816","border":"#46305e","muted":"#c0a7d4","controlBg":"#151026","controlBorder":"#594070","controlHover":"#34234e"},"light":{"background":"#fff4fb","foreground":"#321c38","panel":"#ffffff","panelSoft":"#f8e6f4","header":"#301b3d","border":"#ecd0e7","muted":"#8c648e","controlBg":"#ffffff","controlBorder":"#e5c5df","controlHover":"#f6e1f2"}},{"id":"nhelv","name":"Nhelv","inspiredBy":"Inspired by Nhelv","description":"Muted violet and cold midnight tones for a minimal, mysterious feel.","accent":"#9a78d8","dark":{"background":"#0b0a12","foreground":"#f0eaff","panel":"#171321","panelSoft":"#211a30","header":"#08070d","border":"#3b2d51","muted":"#b1a1c7","controlBg":"#100e19","controlBorder":"#49375f","controlHover":"#2c2140"},"light":{"background":"#f7f3fc","foreground":"#2b2039","panel":"#ffffff","panelSoft":"#eee6f7","header":"#241a35","border":"#e1d4ee","muted":"#79678f","controlBg":"#ffffff","controlBorder":"#d9c9e9","controlHover":"#ece2f5"}},{"id":"black-blizzard","name":"Black Blizzard","inspiredBy":"Inspired by Black Blizzard","description":"Icy blue highlights over a dark, stormy slate.","accent":"#83c5ed","dark":{"background":"#090f18","foreground":"#edf7ff","panel":"#121d2a","panelSoft":"#1b2a3b","header":"#070c13","border":"#2d465d","muted":"#9db7cb","controlBg":"#0d1722","controlBorder":"#38566f","controlHover":"#21394e"},"light":{"background":"#f1f8fc","foreground":"#1d3040","panel":"#ffffff","panelSoft":"#e5f1f8","header":"#152b3b","border":"#cbdde8","muted":"#627d8e","controlBg":"#ffffff","controlBorder":"#c8dce8","controlHover":"#e1f0f8"}},{"id":"rust","name":"Rust","inspiredBy":"Inspired by Rust and industrial-style levels","description":"Weathered copper, steel gray, and muted orange.","accent":"#cf7544","dark":{"background":"#120d0a","foreground":"#f4ece6","panel":"#201611","panelSoft":"#2d1f18","header":"#0c0806","border":"#513729","muted":"#bda091","controlBg":"#18100c","controlBorder":"#694633","controlHover":"#3a261b"},"light":{"background":"#faf3ed","foreground":"#34241b","panel":"#ffffff","panelSoft":"#f2e4d8","header":"#322016","border":"#e8d2c1","muted":"#856958","controlBg":"#ffffff","controlBorder":"#e2c8b4","controlHover":"#f4e5d9"}},{"id":"clubstep","name":"Clubstep","inspiredBy":"Inspired by Clubstep","description":"Classic demon purple with sharp violet highlights.","accent":"#9464e8","dark":{"background":"#0d0917","foreground":"#f1ebff","panel":"#19112a","panelSoft":"#24183b","header":"#090611","border":"#42305f","muted":"#b6a2d7","controlBg":"#120d20","controlBorder":"#513b75","controlHover":"#30204a"},"light":{"background":"#f7f2ff","foreground":"#2c1e43","panel":"#ffffff","panelSoft":"#eee5fb","header":"#24153d","border":"#ded0f2","muted":"#796393","controlBg":"#ffffff","controlBorder":"#d8c7ee","controlHover":"#eae0fa"}},{"id":"stereo-madness","name":"Stereo Madness","inspiredBy":"Inspired by Stereo Madness","description":"Fresh cyan and green accents with a bright, classic feel.","accent":"#27ad8a","dark":{"background":"#081410","foreground":"#eafff5","panel":"#10231c","panelSoft":"#183329","header":"#050e0b","border":"#285444","muted":"#91b9a8","controlBg":"#0b1b15","controlBorder":"#31644f","controlHover":"#204333"},"light":{"background":"#effbf5","foreground":"#163729","panel":"#ffffff","panelSoft":"#e0f5e9","header":"#123b2c","border":"#c8e7d4","muted":"#5b856f","controlBg":"#ffffff","controlBorder":"#c4e4d0","controlHover":"#def3e6"}},{"id":"deadlocked","name":"Deadlocked","inspiredBy":"Inspired by Deadlocked","description":"Electric red and blue against a deep, high-energy backdrop.","accent":"#ef5261","dark":{"background":"#0b0d19","foreground":"#f1f3ff","panel":"#151a2d","panelSoft":"#202943","header":"#070914","border":"#384365","muted":"#a2abc9","controlBg":"#101528","controlBorder":"#455477","controlHover":"#263452"},"light":{"background":"#f3f5ff","foreground":"#202846","panel":"#ffffff","panelSoft":"#e8edff","header":"#18213c","border":"#d3dcf4","muted":"#68769e","controlBg":"#ffffff","controlBorder":"#cad5f0","controlHover":"#e2e9ff"}},{"id":"the-eschaton","name":"The Eschaton","inspiredBy":"Inspired by atmospheric, lesser-known extreme levels","description":"Smoky charcoal, muted violet, and a restrained ember accent.","accent":"#bf718a","dark":{"background":"#0b090d","foreground":"#f1e9ef","panel":"#171218","panelSoft":"#211923","header":"#070609","border":"#3f2c3a","muted":"#b39cab","controlBg":"#100c12","controlBorder":"#51394a","controlHover":"#2b1e2a"},"light":{"background":"#f8f1f6","foreground":"#30232d","panel":"#ffffff","panelSoft":"#f0e4ed","header":"#2c1d29","border":"#e4d2df","muted":"#806b7b","controlBg":"#ffffff","controlBorder":"#ddc8d8","controlHover":"#efe1ec"}}];

const THEME_PRESET_IDS = [...THEME_PRESETS.map(theme => theme.id), 'custom'];

const THEME_SCENES = {
    classic: 'radial-gradient(ellipse at 50% 0%, rgba(102,84,217,.20), transparent 42%), linear-gradient(135deg,#080a12,#17162a 52%,#080a12)',
    inferno: 'radial-gradient(ellipse at 78% 16%,rgba(224,68,84,.34),transparent 34%),radial-gradient(ellipse at 18% 88%,rgba(132,22,39,.34),transparent 38%),linear-gradient(135deg,#080509,#2b0b17 54%,#090509)',
    bloodbath: 'radial-gradient(ellipse at 18% 20%,rgba(213,43,60,.30),transparent 36%),radial-gradient(ellipse at 88% 90%,rgba(105,8,23,.36),transparent 40%),linear-gradient(145deg,#080507,#26090f 55%,#090507)',
    tidal: 'radial-gradient(ellipse at 50% -8%,rgba(39,169,232,.36),transparent 42%),repeating-linear-gradient(112deg,transparent 0 12%,rgba(71,190,235,.045) 13%,transparent 15%),linear-gradient(160deg,#04101d,#0a2d47 48%,#04101c)',
    limbo: 'radial-gradient(ellipse at 50% 0%,rgba(212,173,80,.20),transparent 42%),linear-gradient(145deg,#08090c,#242116 55%,#090a0d)',
    golden: 'radial-gradient(ellipse at 78% 22%,rgba(229,179,56,.30),transparent 36%),radial-gradient(ellipse at 16% 88%,rgba(150,93,21,.24),transparent 38%),linear-gradient(145deg,#0b0803,#30210a 54%,#0b0803)',
    "white-space": 'radial-gradient(ellipse at 18% 20%,rgba(157,182,230,.22),transparent 40%),radial-gradient(ellipse at 84% 84%,rgba(198,183,235,.19),transparent 42%),linear-gradient(145deg,#111522,#242d43 55%,#111522)',
    "change-of-scene": 'radial-gradient(ellipse at 12% 16%,rgba(239,98,190,.30),transparent 38%),radial-gradient(ellipse at 85% 26%,rgba(105,102,231,.30),transparent 40%),radial-gradient(ellipse at 60% 100%,rgba(62,149,230,.24),transparent 42%),linear-gradient(145deg,#0d0a19,#21152f 52%,#0c0b1b)',
    nhelv: 'radial-gradient(ellipse at 48% 0%,rgba(154,120,216,.28),transparent 40%),linear-gradient(145deg,#08070e,#21182e 52%,#090811)',
    "black-blizzard": 'radial-gradient(ellipse at 50% 0%,rgba(131,197,237,.24),transparent 40%),repeating-linear-gradient(125deg,transparent 0 17%,rgba(131,197,237,.035) 18%,transparent 20%),linear-gradient(145deg,#070c13,#152b3d 55%,#070c13)',
    rust: 'radial-gradient(ellipse at 80% 18%,rgba(207,117,68,.28),transparent 38%),linear-gradient(145deg,#0b0806,#2e1d14 55%,#0b0806)',
    clubstep: 'radial-gradient(ellipse at 76% 20%,rgba(148,100,232,.30),transparent 36%),radial-gradient(ellipse at 16% 88%,rgba(65,36,129,.28),transparent 40%),linear-gradient(145deg,#090611,#21153b 55%,#090611)',
    "stereo-madness": 'radial-gradient(ellipse at 22% 24%,rgba(39,173,138,.26),transparent 38%),radial-gradient(ellipse at 82% 84%,rgba(53,185,162,.18),transparent 40%),linear-gradient(145deg,#050e0b,#12352a 55%,#050e0b)',
    deadlocked: 'radial-gradient(ellipse at 15% 25%,rgba(239,82,97,.28),transparent 36%),radial-gradient(ellipse at 86% 76%,rgba(65,105,224,.26),transparent 38%),linear-gradient(145deg,#070914,#19203b 56%,#080915)',
    "the-eschaton": 'radial-gradient(ellipse at 48% 16%,rgba(191,113,138,.24),transparent 38%),radial-gradient(ellipse at 80% 90%,rgba(98,53,86,.25),transparent 40%),linear-gradient(145deg,#070609,#211620 55%,#08070a)'
};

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
function storedThemePreset() {
    try {
        const saved = localStorage.getItem('snalist-theme-preset');
        if (THEME_PRESET_IDS.includes(saved)) return saved;
        return localStorage.getItem('snalist-accent-color') ? 'custom' : 'classic';
    } catch {
        return 'classic';
    }
}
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
    themePreset: storedThemePreset(),
    backgroundImage: storedBackgroundImage(),
    backgroundOverlay: storedBackgroundOverlay(),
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
        const selected = THEME_PRESETS.find(theme => theme.id === this.themePreset);
        const palette = selected ? selected[this.dark ? 'dark' : 'light'] : (this.dark ? CLASSIC_DARK : CLASSIC_LIGHT);
        return {
            '--color-primary': this.accentColor,
            '--color-on-primary': accentForeground(this.accentColor),
            '--snagd-accent-soft': `color-mix(in srgb, ${this.accentColor} 12%, transparent)`,
            '--snagd-accent-border': `color-mix(in srgb, ${this.accentColor} 38%, transparent)`,
            '--snagd-focus-ring': `color-mix(in srgb, ${this.accentColor} 20%, transparent)`,
            '--color-background': palette.background,
            '--color-on-background': palette.foreground,
            '--snagd-panel': `color-mix(in srgb, ${palette.panel} 91%, transparent)`,
            '--snagd-panel-soft': `color-mix(in srgb, ${palette.panelSoft} 86%, transparent)`,
            '--snalist-theme-scene': this.dark
                ? (THEME_SCENES[this.themePreset] || THEME_SCENES.classic)
                : `radial-gradient(ellipse at 18% 8%, color-mix(in srgb, ${this.accentColor} 14%, transparent), transparent 46%), linear-gradient(135deg, ${palette.background}, ${palette.panelSoft} 54%, ${palette.background})`,
            '--snalist-wallpaper-image': this.backgroundImage ? `url(${JSON.stringify(this.backgroundImage)})` : 'none',
            '--snalist-wallpaper-tint': this.dark ? `rgba(5, 7, 12, ${this.backgroundOverlay / 100})` : `rgba(248, 250, 255, ${Math.max(0.12, this.backgroundOverlay / 140)})`,
            '--snagd-header': palette.header,
            '--snagd-border': palette.border,
            '--snagd-muted': palette.muted,
            '--snagd-control-bg': palette.controlBg,
            '--snagd-control-border': palette.controlBorder,
            '--snagd-control-hover': palette.controlHover,
            'color-scheme': this.dark ? 'dark' : 'light',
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
    setThemePreset(id) {
        const selected = THEME_PRESETS.find(theme => theme.id === id);
        if (!selected) return false;
        this.themePreset = selected.id;
        this.accentColor = selected.accent;
        localStorage.setItem('snalist-theme-preset', selected.id);
        localStorage.setItem('snalist-accent-color', selected.accent);
        document.body.classList.add('theme-transitioning');
        window.clearTimeout(this.themeTransitionTimer);
        this.themeTransitionTimer = window.setTimeout(() => document.body.classList.remove('theme-transitioning'), 520);
        return true;
    },
    setBackgroundImage(value) {
        const next = String(value || '').trim();
        if (!next) return this.clearBackgroundImage();
        const isDataImage = /^data:image\/(?:webp|jpeg|png);base64,[a-z0-9+/=]+$/i.test(next) && next.length <= 2600000;
        let safeUrl = '';
        if (!isDataImage) {
            try {
                const parsed = new URL(next, window.location.href);
                if (!['http:', 'https:'].includes(parsed.protocol)) return false;
                safeUrl = parsed.href;
            } catch {
                return false;
            }
        }
        const stored = isDataImage ? next : safeUrl;
        try {
            localStorage.setItem('snalist-background-image', stored);
            this.backgroundImage = stored;
            return true;
        } catch (error) {
            console.warn('Could not save the background image on this device:', error.message);
            return false;
        }
    },
    clearBackgroundImage() {
        try { localStorage.removeItem('snalist-background-image'); } catch {}
        this.backgroundImage = '';
        return true;
    },
    setBackgroundOverlay(value) {
        const next = Number(value);
        if (!Number.isFinite(next) || next < 0 || next > 75) return false;
        this.backgroundOverlay = Math.round(next);
        try { localStorage.setItem('snalist-background-overlay', String(this.backgroundOverlay)); } catch {}
        return true;
    },
    setAccentColor(value) {
        const next = String(value || '').trim();
        if (!/^#[0-9a-f]{6}$/i.test(next)) return false;
        this.accentColor = next.toLowerCase();
        this.themePreset = 'custom';
        localStorage.setItem('snalist-accent-color', this.accentColor);
        localStorage.setItem('snalist-theme-preset', 'custom');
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
        this.setThemePreset('classic');
        this.clearBackgroundImage();
        this.setBackgroundOverlay(42);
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
