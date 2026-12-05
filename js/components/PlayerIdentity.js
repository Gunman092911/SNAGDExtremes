export default {
    props: {
        username: { type: String, default: '' },
        displayName: { type: String, default: '' },
        avatarUrl: { type: String, default: '' },
        avatarDecorationUrl: { type: String, default: '' },
        profile: { type: Object, default: null },
        size: { type: String, default: 'small' },
        showName: { type: Boolean, default: true },
    },
    data: () => ({ imageFailed: false, previewOpen: false }),
    computed: {
        routeUsername() { return String(this.profile?.leaderboard_username || this.username || '').trim(); },
        label() { return String(this.displayName || this.profile?.display_name || this.username || 'Unknown player').trim(); },
        imageSource() { return this.avatarUrl || this.profile?.avatar_url || ''; },
        decorationSource() { return this.avatarDecorationUrl || this.profile?.avatar_decoration_url || ''; },
        initial() { return this.label.charAt(0).toUpperCase() || '?'; },
        identityClass() { return 'snagd-player-identity--' + (['tiny', 'small', 'medium', 'large'].includes(this.size) ? this.size : 'small'); },
    },
    watch: {
        imageSource() {
            this.imageFailed = false;
            this.previewOpen = false;
        },
    },
    methods: {
        openPreview() {
            if (this.imageSource && !this.imageFailed) this.previewOpen = true;
        },
        handleImageError() {
            this.imageFailed = true;
            this.previewOpen = false;
        },
        closePreview() {
            this.previewOpen = false;
        },
    },
    template: `
        <span class="snagd-player-identity" :class="identityClass">
            <button type="button" class="snagd-player-identity-avatar"
                :class="{ 'snagd-player-identity-avatar--previewable': imageSource && !imageFailed }"
                :disabled="!imageSource || imageFailed"
                :aria-label="'View full-size profile picture for ' + label"
                :title="imageSource && !imageFailed ? 'View full-size profile picture' : 'No profile picture uploaded'"
                @click="openPreview">
                <span class="snagd-player-identity-avatar__crop">
                    <img v-if="imageSource && !imageFailed" class="snagd-player-identity-avatar__image"
                        :src="imageSource" :alt="label" loading="lazy"
                        @error="handleImageError">
                    <span v-else class="snagd-player-identity-fallback">{{ initial }}</span>
                </span>
                <img v-if="decorationSource" class="snagd-player-identity-decoration"
                    :src="decorationSource" alt="" loading="lazy">
            </button>
            <router-link v-if="showName && routeUsername" class="snagd-player-identity-name-link"
                :to="{ name: 'player', params: { username: routeUsername } }"
                :aria-label="'View ' + label + ' player profile" :title="'View ' + label + ' player profile'">
                <span class="snagd-player-identity-name">{{ label }}</span>
            </router-link>
            <span v-else-if="showName" class="snagd-player-identity-name">{{ label }}</span>
            <span v-if="previewOpen && imageSource && !imageFailed" class="snagd-avatar-lightbox"
                role="dialog" aria-modal="true" :aria-label="label + ' profile picture preview'"
                @click.self="closePreview">
                <button class="snagd-avatar-lightbox-close" type="button" aria-label="Close image preview"
                    @click="closePreview">×</button>
                <span class="snagd-avatar-lightbox-card">
                    <img class="snagd-avatar-lightbox-image" :src="imageSource" :alt="label">
                    <strong class="snagd-avatar-lightbox-name">{{ label }}</strong>
                    <span class="snagd-avatar-lightbox-actions">
                        <a :href="imageSource" target="_blank" rel="noopener" class="snagd-avatar-lightbox-action">Open original</a>
                        <a :href="imageSource" :download="(routeUsername || label) + '-avatar'" class="snagd-avatar-lightbox-action">Save image</a>
                    </span>
                </span>
            </span>
        </span>
    `,
};
