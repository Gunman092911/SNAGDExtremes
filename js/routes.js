import List from './pages/List.js?v=snagd-list-script-repair-20261130';
import Leaderboard from './pages/Leaderboard.js?v=snagd-leaderboard-name-overrides-20261202';
import Roulette from './pages/Roulette.js?v=snagd-list-script-repair-20261130';
import Submit from './pages/Submit.js?v=snagd-leaderboard-name-overrides-20261202';
import Admin from './pages/Admin.js?v=snagd-leaderboard-name-overrides-20261202';
import ResetPassword from './pages/ResetPassword.js?v=snagd-list-script-repair-20261130';
import Players from './pages/Players.js?v=snagd-list-script-repair-20261130';
import Player from './pages/Player.js?v=snagd-list-script-repair-20261130';
import Compare from './pages/Compare.js?v=snagd-list-script-repair-20261130';
import Records from './pages/Records.js?v=snagd-list-script-repair-20261130';
import TimeMachine from './pages/TimeMachine.js?v=snagd-list-script-repair-20261130';
import Changelog from './pages/Changelog.js?v=snagd-list-script-repair-20261130';
import Account from './pages/Account.js?v=snagd-account-syntax-fix-20261130';


export default [
    { path: '/', name: 'list', component: List },
    { path: '/level/:levelKey', name: 'level', component: List },
    { path: '/players', name: 'players', component: Players },
    { path: '/player/:username', name: 'player', component: Player },
    { path: '/compare', name: 'compare', component: Compare },
    { path: '/records', name: 'records', component: Records },
    { path: '/time-machine', name: 'timeMachine', component: TimeMachine },
    { path: '/changelog', name: 'changelog', component: Changelog },
    { path: '/account', name: 'account', component: Account },
    { path: '/leaderboard', name: 'leaderboard', component: Leaderboard },
    { path: '/roulette', component: Roulette },
    { path: '/submit', component: Submit },
    { path: '/admin', component: Admin },
    { path: '/reset-password', component: ResetPassword },
];
