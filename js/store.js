export const store = Vue.reactive({
    dark: JSON.parse(localStorage.getItem('dark') || 'false') === true,
    staff: false,
    get themeStyle() {
        return {
            '--color-primary': '#6654d9',
            '--color-on-primary': '#ffffff',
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
});
