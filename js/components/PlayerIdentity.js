import { showAvatarPreview } from '../avatarPreview.js?v=discord-avatar-preview-20261205b';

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
    data: () => ({ imageFailed: false }),
    computed: {
        routeUsername() { return String(this.profile?.leaderboard_username || this.username || '').trim(); },
        label() { return String(this.displayName || this.profile?.display_name || this.username || 'Unknown player').trim(); },
        imageSource() { return this.avatarUrl || this.profile?.avatar_url || ''; },
        decorationSource() { return this.avatarDecorationUrl || this.profile?.avatar_decoration_url || ''; },
        initial() { return this.label.charAt(0).toUpperCase() || '?'; },
        identityClass() { return 'snagd-player-identity--' + (['tiny', 'small', 'medium', 'large'].includes(this.size) ? this.size : 'small'); },
    },
    watch: { imageSource() { this.imageFailed = false; } },
    methods: {
        openAvatarPreview() {
            if (this.imageSource && !this.imageFailed) {
                showAvatarPreview(this.imageSource, this.label, this.routeUsername || this.username || 'player');
            }
        },
    },
    template: `
        <router-link v-if="routeUsername" class="snagd-player-identity" :class="identityClass"
            :to="{ name: 'player', params: { username: routeUsername } }"
            :aria-label="'View ' + label + ' player profile'" :title="'View ' + label + ' player profile'">
            <span class="snagd-player-identity-avatar"
                :class="{ 'snagd-player-identity-avatar--previewable': imageSource && !imageFailed }"
                role="button" tabindex="0"
                :aria-label="'View full-size profile picture for ' + label"
                @click.stop.prevent="openAvatarPreview"
                @keydown.enter.stop.prevent="openAvatarPreview"
                @keydown.space.stop.prevent="openAvatarPreview">
                <img v-if="imageSource && !imageFailed" :src="imageSource" alt="" loading="lazy" @error="imageFailed = true">
                <span v-else class="snagd-player-identity-fallback">{{ initial }}</span>
                <img v-if="decorationSource" class="snagd-player-identity-decoration" :src="decorationSource" alt="" loading="lazy">
            </span>
            <span v-if="showName" class="snagd-player-identity-name">{{ label }}</span>
        </router-link>
        <span v-else class="snagd-player-identity snagd-player-identity--static" :class="identityClass">
            <span class="snagd-player-identity-avatar"
                :class="{ 'snagd-player-identity-avatar--previewable': imageSource && !imageFailed }"
                role="button" tabindex="0"
                :aria-label="'View full-size profile picture for ' + label"
                @click.stop.prevent="openAvatarPreview"
                @keydown.enter.stop.prevent="openAvatarPreview"
                @keydown.space.stop.prevent="openAvatarPreview">
                <img v-if="imageSource && !imageFailed" :src="imageSource" alt="" loading="lazy" @error="imageFailed = true">
                <span v-else class="snagd-player-identity-fallback">{{ initial }}</span>
                <img v-if="decorationSource" class="snagd-player-identity-decoration" :src="decorationSource" alt="" loading="lazy">
            </span>
            <span v-if="showName" class="snagd-player-identity-name">{{ label }}</span>
        </span>
    `,
};
