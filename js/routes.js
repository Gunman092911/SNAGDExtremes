import List from './pages/List.js?v=snalist-qol-date-label-20261129';
import Leaderboard from './pages/Leaderboard.js?v=snalist-public-safe-20261129';
import Roulette from './pages/Roulette.js?v=snalist-public-safe-20261129';
import Submit from './pages/Submit.js?v=snalist-completion-only-20261130';
import Admin from './pages/Admin.js?v=snalist-qol-public-safe-20261129';
import ResetPassword from './pages/ResetPassword.js';
import Players from './pages/Players.js?v=snalist-public-safe-20261129';
import Player from './pages/Player.js?v=snalist-qol-date-label-20261129';
import Compare from './pages/Compare.js?v=snalist-public-safe-20261129';
import Records from './pages/Records.js?v=snalist-public-safe-20261129';
import TimeMachine from './pages/TimeMachine.js?v=snalist-qol-final-2-20261129';
import Changelog from './pages/Changelog.js?v=snalist-qol-final-2-20261129';
import Account from './pages/Account.js?v=snalist-qol-final-4-20261129';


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
    { path: '/leaderboard', component: Leaderboard },
    { path: '/roulette', component: Roulette },
    { path: '/submit', component: Submit },
    { path: '/admin', component: Admin },
    { path: '/reset-password', component: ResetPassword },
];
