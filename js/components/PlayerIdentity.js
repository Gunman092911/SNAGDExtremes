import { showAvatarPreview } from '../avatarPreview.js?v=discord-dialog-avatar-20261205';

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
    watch: {
        imageSource() { this.imageFailed = false; },
    },
    methods: {
        openAvatarPreview() {
            if (this.imageSource && !this.imageFailed) {
                showAvatarPreview(
                    this.imageSource,
                    this.label,
                    this.routeUsername || this.username || 'player',
                    this.decorationSource,
                );
            }
        },
        handleAvatarError() {
            this.imageFailed = true;
        },
    },
    template: `
        <span class="snagd-player-identity" :class="identityClass">
            <button type="button"
                class="snagd-player-identity-avatar"
                :class="{ 'snagd-player-identity-avatar--previewable': imageSource && !imageFailed }"
                :disabled="!imageSource || imageFailed"
                :aria-label="'View full-size profile picture for ' + label"
                :title="imageSource && !imageFailed ? 'View full-size profile picture' : 'No profile picture uploaded'"
                @click="openAvatarPreview">
                <span class="snagd-player-identity-avatar__crop">
                    <img v-if="imageSource && !imageFailed"
                        class="snagd-player-identity-avatar__image"
                        :src="imageSource"
                        alt=""
                        loading="lazy"
                        @error="handleAvatarError">
                    <span v-else class="snagd-player-identity-fallback">{{ initial }}</span>
                </span>
                <img v-if="decorationSource"
                    class="snagd-player-identity-decoration"
                    :src="decorationSource"
                    alt=""
                    loading="lazy">
            </button>
            <router-link v-if="showName && routeUsername"
                class="snagd-player-identity-name-link"
                :to="{ name: 'player', params: { username: routeUsername } }"
                :aria-label="'View ' + label + ' player profile'"
                :title="'View ' + label + ' player profile'">
                <span class="snagd-player-identity-name">{{ label }}</span>
            </router-link>
            <span v-else-if="showName" class="snagd-player-identity-name">{{ label }}</span>
        </span>
    `,
};
