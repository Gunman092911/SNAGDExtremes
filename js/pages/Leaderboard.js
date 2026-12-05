import { fetchLeaderboard } from '../content.js?v=global-player-identities-20261204';
import { localize } from '../util.js';
import { countryFlagUrl, countryName } from '../countries.js?v=country-ownership-display-fix-20261203';

import Spinner from '../components/Spinner.js';

export default {
    components: {
        Spinner,
    },
    data: () => ({
        leaderboard: [],
        loading: true,
        selected: 0,
        err: [],
    }),
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-leaderboard-container">
            <div class="page-leaderboard">
                <div class="error-container">
                    <p class="error" v-if="err.length > 0">
                        Leaderboard may be incorrect, as the following levels could not be loaded: {{ err.join(', ') }}
                    </p>
                </div>
                <div class="board-container">
                    <table class="board">
                        <tr v-for="(ientry, i) in leaderboard" :key="ientry.username || i">
                            <td class="rank">
                                <p class="type-label-lg">#{{ i + 1 }}</p>
                            </td>
                            <td class="total">
                                <p class="type-label-lg">{{ localize(ientry.total) }}</p>
                            </td>
                            <td class="user" :class="{ 'active': selected == i }">
                                <div class="leaderboard-player-identity-cell">
                                    <PlayerIdentity :username="ientry.username" :display-name="ientry.user" :avatar-url="ientry.avatarUrl" :avatar-decoration-url="ientry.avatarDecorationUrl" size="medium" />
                                    <button class="leaderboard-player-stats-button" type="button" @click="selected = i" :aria-label="'Show leaderboard details for ' + ientry.user">Stats</button>
                                    <img v-if="ientry.countryCode" class="country-flag-image" :src="countryFlagUrl(ientry.countryCode)" :alt="countryName(ientry.countryCode)" :title="countryName(ientry.countryCode)">
                                </div>
                            </td>
                        </tr>
                    </table>
                </div>
                <div class="player-container">
                    <div v-if="entry" class="player">
                        <h1 class="leaderboard-selected-player"><span>#{{ selected + 1 }}</span><PlayerIdentity :username="entry.username" :display-name="entry.user" :avatar-url="entry.avatarUrl" :avatar-decoration-url="entry.avatarDecorationUrl" size="large" /><img v-if="entry.countryCode" class="country-flag-image" :src="countryFlagUrl(entry.countryCode)" :alt="countryName(entry.countryCode)" :title="countryName(entry.countryCode)"></h1>
                        <h3>{{ entry.total }}</h3>
                        <h2 v-if="entry.verified.length > 0">Verified ({{ entry.verified.length}})</h2>
                        <table class="table">
                            <tr v-for="score in entry.verified">
                                <td class="rank">
                                    <p>#{{ score.rank }}</p>
                                </td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="score.link">{{ score.level }}</a>
                                </td>
                                <td class="score">
                                    <p>+{{ localize(score.score) }}</p>
                                </td>
                            </tr>
                        </table>
                        <h2 v-if="entry.completed.length > 0">Completed ({{ entry.completed.length }})</h2>
                        <table class="table">
                            <tr v-for="score in entry.completed">
                                <td class="rank">
                                    <p>#{{ score.rank }}</p>
                                </td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="score.link">{{ score.level }}</a>
                                </td>
                                <td class="score">
                                    <p>+{{ localize(score.score) }}</p>
                                </td>
                            </tr>
                        </table>
                        <h2 v-if="entry.progressed.length > 0">Progressed ({{entry.progressed.length}})</h2>
                        <table class="table">
                            <tr v-for="score in entry.progressed">
                                <td class="rank">
                                    <p>#{{ score.rank }}</p>
                                </td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="score.link">{{ score.percent }}% {{ score.level }}</a>
                                </td>
                                <td class="score">
                                    <p>+{{ localize(score.score) }}</p>
                                </td>
                            </tr>
                        </table>
                    </div>
                    <p v-else class="qol-muted">No leaderboard players are available right now.</p>
                </div>
            </div>
        </main>
    `,
    computed: {
        entry() {
            return this.leaderboard[this.selected] || null;
        },
    },
    async mounted() {
        try {
            const [leaderboard, err] = await fetchLeaderboard();
            this.leaderboard = Array.isArray(leaderboard) ? leaderboard : [];
            this.err = Array.isArray(err) ? err : [];
            this.selected = Math.min(this.selected, Math.max(0, this.leaderboard.length - 1));
        } catch (error) {
            console.error('Could not load leaderboard:', error);
            this.leaderboard = [];
            this.err = ['Leaderboard data could not be loaded.'];
        } finally {
            this.loading = false;
        }
    },
    methods: {
        localize,
        countryFlagUrl, countryName,
    },
};
