import { store } from './store.js?v=snagd-theme-switch-20261202';
import routes from './routes.js?v=editable-player-display-name-20261203b';
import { supabase, authRecoveryReady } from './supabase.js?v=discord-oauth-20261203';
import PlayerIdentity from './components/PlayerIdentity.js?v=global-player-identities-20261204';

// Finish exchanging an OAuth or password-recovery code before the app checks auth state.
await authRecoveryReady;

export { store };

const app = Vue.createApp({
    data: () => ({ store }),
});
const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes,
});

app.use(router);
app.component('PlayerIdentity', PlayerIdentity);
app.mount('#app');

// Check staff access on startup and whenever the Supabase session changes.
async function refreshStaffAccess(user) {
    if (!user) {
        store.staff = false;
        return;
    }
    const { data, error } = await supabase
        .from('snagd_staff')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();
    store.staff = !error && !!data;
}

supabase.auth.getSession().then(({ data }) => {
    refreshStaffAccess(data.session?.user);
});

supabase.auth.onAuthStateChange((_event, session) => {
    Promise.resolve().then(() => refreshStaffAccess(session?.user));
});

router.isReady().then(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset-password') === '1') router.replace('/reset-password');
});
