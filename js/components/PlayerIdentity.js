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
    data: () => ({ imageFailed: false, avatarPreviewOpen: false }),
    computed: {
        routeUsername() { return String(this.profile?.leaderboard_username || this.username || '').trim(); },
        label() { return String(this.displayName || this.profile?.display_name || this.username || 'Unknown player').trim(); },
        imageSource() { return this.avatarUrl || this.profile?.avatar_url || ''; },
        decorationSource() { return this.avatarDecorationUrl || this.profile?.avatar_decoration_url || ''; },
        initial() { return this.label.charAt(0).toUpperCase() || '?'; },
        identityClass() { return 'snagd-player-identity--' + (['tiny', 'small', 'medium', 'large'].includes(this.size) ? this.size : 'small'); },
    },
    watch: { imageSource() { this.imageFailed = false; this.avatarPreviewOpen = false; } },
    methods: {
        openAvatarPreview() {
            if (this.imageSource && !this.imageFailed) this.avatarPreviewOpen = true;
        },
    },
    template: `
        <router-link v-if="routeUsername" class="snagd-player-identity" :class="identityClass"
            :to="{ name: 'player', params: { username: routeUsername } }"
            :aria-label="'View ' + label + ' player profile'" :title="'View ' + label + ' player profile'">
            <span class="snagd-player-identity-avatar"
                :class="{ 'snagd-player-identity-avatar--previewable': imageSource && !imageFailed }"
                @click.stop.prevent="openAvatarPreview"
                :title="imageSource && !imageFailed ? 'View full-size profile picture' : 'View player profile'">
                <img v-if="imageSource && !imageFailed" :src="imageSource" alt="" loading="lazy" @error="imageFailed = true">
                <span v-else class="snagd-player-identity-fallback">{{ initial }}</span>
                <img v-if="decorationSource" class="snagd-player-identity-decoration" :src="decorationSource" alt="" loading="lazy">
            </span>
            <span v-if="showName" class="snagd-player-identity-name">{{ label }}</span>
        </router-link>
        <span v-else class="snagd-player-identity snagd-player-identity--static" :class="identityClass">
            <span class="snagd-player-identity-avatar"
                :class="{ 'snagd-player-identity-avatar--previewable': imageSource && !imageFailed }"
                @click.stop="openAvatarPreview"
                :title="imageSource && !imageFailed ? 'View full-size profile picture' : ''">
                <img v-if="imageSource && !imageFailed" :src="imageSource" alt="" loading="lazy" @error="imageFailed = true">
                <span v-else class="snagd-player-identity-fallback">{{ initial }}</span>
                <img v-if="decorationSource" class="snagd-player-identity-decoration" :src="decorationSource" alt="" loading="lazy">
            </span>
            <span v-if="showName" class="snagd-player-identity-name">{{ label }}</span>
        </span>
        <div v-if="avatarPreviewOpen && imageSource && !imageFailed" class="snagd-avatar-lightbox"
            role="dialog" aria-modal="true" :aria-label="label + ' profile picture preview'"
            @click.self="avatarPreviewOpen = false">
            <button class="snagd-avatar-lightbox-close" type="button" aria-label="Close image preview"
                @click="avatarPreviewOpen = false">×</button>
            <div class="snagd-avatar-lightbox-content" @click.stop>
                <img class="snagd-avatar-lightbox-image" :src="imageSource" :alt="label">
                <div class="snagd-avatar-lightbox-actions">
                    <a :href="imageSource" target="_blank" rel="noopener" class="snagd-avatar-lightbox-action">Open original</a>
                    <a :href="imageSource" :download="routeUsername + '-avatar'" class="snagd-avatar-lightbox-action">Save image</a>
                </div>
            </div>
        </div>
    `,
};
