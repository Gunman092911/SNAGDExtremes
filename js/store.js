const accentColors = {
    violet: '#6654d9',
    blue: '#3976d5',
    teal: '#168b83',
    rose: '#c45b73',
};

export const store = Vue.reactive({
    dark: JSON.parse(localStorage.getItem('dark') || 'false') === true,
    accent: accentColors[localStorage.getItem('snagdAccent')] ? localStorage.getItem('snagdAccent') : 'violet',
    compact: localStorage.getItem('snagdCompact') === 'true',
    staff: false,
    get themeStyle() {
        return {
            '--color-primary': accentColors[this.accent] || accentColors.violet,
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
        this.dark = Boolean(value);
        localStorage.setItem('dark', JSON.stringify(this.dark));
    },
    toggleDark() {
        this.setDark(!this.dark);
    },
    setAccent(value) {
        if (!Object.prototype.hasOwnProperty.call(accentColors, value)) return;
        this.accent = value;
        localStorage.setItem('snagdAccent', value);
    },
    setCompact(value) {
        this.compact = Boolean(value);
        localStorage.setItem('snagdCompact', String(this.compact));
    },
});
