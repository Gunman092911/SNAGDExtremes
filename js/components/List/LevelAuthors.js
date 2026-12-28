export default {
    props: {
        author: { type: String, required: true },
        creators: { type: Array, required: true },
        verifier: { type: String, required: true },
        publisher: { type: String, default: '' },
        profileMap: { type: Object, default: () => ({}) },
    },
    computed: {
        creatorEntries() {
            return (this.creators || []).map(value => {
                const name = typeof value === 'string' ? value.trim() : String(value?.global_name || value?.name || value?.username || '').trim();
                return { name, profile: this.getProfile(name) };
            }).filter(item => item.name);
        },
        selfVerified() { return this.author === this.verifier && this.creatorEntries.length === 0; },
    },
    methods: {
        getProfile(name) { return this.profileMap?.[String(name || '').trim().toLowerCase()] || null; },
    },
    template: `
        <div class="level-authors">
            <template v-if="selfVerified">
                <div class="type-title-sm">Creator & Verifier</div>
                <p class="type-body"><PlayerIdentity :username="author" :profile="getProfile(author)" size="small" :show-fallback-avatar="false" /></p>
            </template>
            <template v-else-if="creatorEntries.length === 0">
                <div class="type-title-sm">Creator</div>
                <p class="type-body"><PlayerIdentity :username="author" :profile="getProfile(author)" size="small" :show-fallback-avatar="false" /></p>
                <div class="type-title-sm">Verifier</div>
                <p class="type-body"><PlayerIdentity :username="verifier" :profile="getProfile(verifier)" size="small" :show-fallback-avatar="false" /></p>
            </template>
            <template v-else>
                <div class="type-title-sm">Creators</div>
                <p class="type-body level-author-identities">
                    <template v-for="(creator, index) in creatorEntries" :key="'creator-' + creator.name">
                        <PlayerIdentity :username="creator.name" :profile="creator.profile" size="small" :show-fallback-avatar="false" />
                        <span v-if="index < creatorEntries.length - 1">, </span>
                    </template>
                </p>
                <div class="type-title-sm">Verifier</div>
                <p class="type-body"><PlayerIdentity :username="verifier" :profile="getProfile(verifier)" size="small" :show-fallback-avatar="false" /></p>
            </template>
            <div class="type-title-sm">Publisher</div>
            <p class="type-body"><PlayerIdentity :username="publisher || author" :profile="getProfile(publisher || author)" size="small" :show-fallback-avatar="false" /></p>
        </div>
    `,
};
