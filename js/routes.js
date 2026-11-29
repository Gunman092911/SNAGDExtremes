import List from './pages/List.js?v=list-profile-welcome-20261128';
import Leaderboard from './pages/Leaderboard.js?v=top-three-trophies-20261111';
import Roulette from './pages/Roulette.js';
import Submit from './pages/Submit.js';
import Admin from './pages/Admin.js?v=admin-control-center-20261129';
import ResetPassword from './pages/ResetPassword.js';

export default [
    { path: '/', component: List },
    { path: '/leaderboard', component: Leaderboard },
    { path: '/roulette', component: Roulette },
    { path: '/submit', component: Submit },
    { path: '/admin', component: Admin },
    { path: '/reset-password', component: ResetPassword },
];
