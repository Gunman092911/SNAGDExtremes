import { store } from './store.js?v=list-inline-no-shadow-centered-search-20270101';
import routes from './routes.js?v=list-inline-no-shadow-centered-search-20270101';
import { supabase, authRecoveryReady } from './supabase.js?v=supabase-singleton-20261205';
import PlayerIdentity from './components/PlayerIdentity.js?v=hide-initial-avatars-20261228';

// Finish exchanging an OAuth or password-recovery code before the app checks auth state.
await authRecoveryReady;

export { store };

let headerProfileRequest = 0;

async function refreshHeaderProfile(user) {
    const requestId = ++headerProfileRequest;
    if (!user) {
        store.currentUserAvatar = '';
        store.currentUserDisplayName = 'Guest';
        store.currentUserSignedIn = false;
        return;
    }

    store.currentUserSignedIn = true;
    const metadata = user.user_metadata || {};
    store.currentUserDisplayName = metadata.global_name
        || metadata.custom_claims?.global_name
        || metadata.full_name
        || metadata.name
        || 'Discord user';
    store.currentUserAvatar = metadata.avatar_url || metadata.picture || '';

    try {
        const { data, error } = await supabase
            .from('snagd_user_profiles')
            .select('display_name, avatar_url')
            .eq('user_id', user.id)
            .maybeSingle();
        if (error) throw error;
        if (requestId !== headerProfileRequest) return;
        if (data?.display_name) store.currentUserDisplayName = data.display_name;
        if (data?.avatar_url) store.currentUserAvatar = data.avatar_url;
    } catch (error) {
        console.warn('Could not load the header account picture:', error.message);
    }
}

const app = Vue.createApp({
    data: () => ({ store }),
    methods: {
        async onProfileMenuToggle(event) {
            if (!event?.target?.open) return;
            try {
                const { data, error } = await supabase.auth.getSession();
                if (error) throw error;
                await refreshHeaderProfile(data.session?.user || null);
            } catch (error) {
                console.warn('Could not refresh the header account menu:', error.message);
            }
        },
        closeProfileMenu() {
            if (this.$refs.profileMenu) this.$refs.profileMenu.open = false;
        },
    },
});
const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes,
});

router.beforeEach((to, from, next) => {
    const featureByRoute = {
        players: 'player_directory',
        player: 'player_directory',
        compare: 'compare_tools',
        timeMachine: 'time_machine',
        roulette: 'roulette',
    };
    const feature = featureByRoute[to.name] || (to.path === '/submit' ? 'submissions' : null);
    if (feature && store.siteConfig?.feature_flags?.[feature] === false) return next('/');
    next();
});
app.use(router);
app.component('PlayerIdentity', PlayerIdentity);
app.mount('#app');

// Check staff access and refresh the profile picture whenever the auth session changes.
async function refreshStaffAccess(user) {
    if (!user) {
        store.staff = false;
        await refreshHeaderProfile(null);
        return;
    }
    const { data, error } = await supabase
        .from('snagd_staff')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();
    store.staff = !error && !!data;
    await refreshHeaderProfile(user);
}

supabase.auth.getSession().then(({ data }) => {
    refreshStaffAccess(data.session?.user);
});

supabase.auth.onAuthStateChange((_event, session) => {
    Promise.resolve().then(() => refreshStaffAccess(session?.user));
});

supabase.from('snagd_site_config').select('announcement_enabled,announcement_title,announcement_message,announcement_tone,maintenance_notice_enabled,maintenance_notice,feature_flags').eq('id',1).maybeSingle().then(({data,error})=>{if(!error&&data)store.siteConfig=data;}).catch(error=>console.warn('Could not load site configuration:',error.message));
supabase.from('snagd_site_config').select('announcement_enabled,announcement_title,announcement_message,announcement_tone,maintenance_notice_enabled,maintenance_notice,feature_flags').eq('id',1).maybeSingle().then(({data,error})=>{if(!error&&data)store.siteConfig=data;}).catch(error=>console.warn('Could not load site configuration:',error.message));
router.isReady().then(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset-password') === '1') router.replace('/reset-password');
});
