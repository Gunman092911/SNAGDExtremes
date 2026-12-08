import List from './pages/List.js?v=expanded-preferences-final-20261208';
import Leaderboard from './pages/Leaderboard.js?v=pointercrate-points-20261205';
import Roulette from './pages/Roulette.js?v=snagd-list-script-repair-20261130';
import Submit from './pages/Submit.js?v=aredl-rules-sections-20261206b';
import Admin from './pages/Admin.js?v=expanded-preferences-20261208';
import ResetPassword from './pages/ResetPassword.js?v=snagd-list-script-repair-20261130';
import Players from './pages/Players.js?v=global-player-identities-20261204b';
import Player from './pages/Player.js?v=medal-clips-20261206';
import Compare from './pages/Compare.js?v=editable-player-display-name-20261203b';
import Records from './pages/Records.js?v=medal-clips-20261206';
import TimeMachine from './pages/TimeMachine.js?v=snagd-list-script-repair-20261130';
import Changelog from './pages/Changelog.js?v=global-player-identities-20261204';
import Account from './pages/Account.js?v=account-image-editor-20261206';
import Settings from './pages/Settings.js?v=expanded-settings-final-20261208';
import Dashillion from './pages/Dashillion.js?v=native-dashillion-release-20261208';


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
    { path: '/settings', name: 'settings', component: Settings },
    { path: '/dashillion', name: 'dashillion', component: Dashillion },
    { path: '/leaderboard', name: 'leaderboard', component: Leaderboard },
    { path: '/roulette', component: Roulette },
    { path: '/submit', component: Submit },
    { path: '/admin', component: Admin },
    { path: '/reset-password', component: ResetPassword },
];
