import { supabase } from '../supabase.js?v=supabase-singleton-20261205';
import { store } from '../store.js?v=expanded-preferences-final-20261208';
import { QUESTIONS, TIERS, CATEGORIES, PACKS, getQuestion, getCategory, getPackQuestions } from '../dashillion/questions.js?v=expanded-bank-20261208';

const GUEST_KEY = 'snalist-dashillion-guest';
const LOCAL_PROGRESS_PREFIX = 'snalist-dashillion-progress:';
const LOCAL_RESULTS_KEY = 'snalist-dashillion-results';
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function uuid() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
}
function guestId() {
    try {
        let id = localStorage.getItem(GUEST_KEY);
        if (!id) { id = uuid(); localStorage.setItem(GUEST_KEY, id); }
        return id;
    } catch { return uuid(); }
}
function normalize(value) {
    return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]/g, '');
}
function distance(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const current = [i];
        for (let j = 1; j <= b.length; j++) {
            current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        previous = current;
    }
    return previous[b.length];
}
function seededRandom(seed) {
    let value = 2166136261;
    for (let i = 0; i < String(seed).length; i++) value = Math.imul(value ^ String(seed).charCodeAt(i), 16777619);
    return () => {
        value += 0x6D2B79F5;
        let t = value;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function shuffleSeeded(values, seed) {
    const result = [...values];
    const random = seededRandom(seed);
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
function dateKey(date) {
    return [date.getUTCFullYear(), String(date.getUTCMonth() + 1).padStart(2, '0'), String(date.getUTCDate()).padStart(2, '0')].join('-');
}
function activeDailyDate(now = new Date()) {
    const resetAdjusted = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    return dateKey(resetAdjusted);
}
function dailyQuestions(day) {
    const byCategory = CATEGORIES.map(category => QUESTIONS.filter(q => q.category === category.id));
    const rng = seededRandom('snalist-daily:' + day);
    const picks = byCategory.map(group => group[Math.floor(rng() * group.length)]?.id).filter(Boolean);
    const extraPool = QUESTIONS.filter(q => !picks.includes(q.id));
    const extra = extraPool[Math.floor(rng() * extraPool.length)];
    return shuffleSeeded([...picks, extra?.id].filter(Boolean), 'daily-order:' + day).slice(0, 7);
}

function randomizedQuestions(pool, seed) {
    const groups = CATEGORIES.map(category => pool.filter(question => question.category === category.id)).filter(group => group.length);
    const rng = seededRandom('snalist-personal-run:' + seed);
    const picked = groups.map(group => group[Math.floor(rng() * group.length)]?.id).filter(Boolean);
    const remaining = pool.filter(question => !picked.includes(question.id));
    const extras = shuffleSeeded(remaining.map(question => question.id), 'snalist-personal-extra:' + seed)
        .slice(0, Math.max(0, 7 - picked.length));
    return shuffleSeeded([...picked, ...extras], 'snalist-personal-order:' + seed).slice(0, 7);
}

function archiveDates() {
    const today = activeDailyDate();
    const base = new Date(today + 'T03:00:00.000Z');
    return Array.from({ length: 15 }, (_, index) => {
        const date = new Date(base.getTime() - index * 86400000);
        return dateKey(date);
    });
}
function localResults() {
    try {
        const value = JSON.parse(localStorage.getItem(LOCAL_RESULTS_KEY) || '[]');
        return Array.isArray(value) ? value : [];
    } catch { return []; }
}

export default {
    data: () => ({
        store,
        tiers: TIERS,
        categories: CATEGORIES,
        packs: PACKS,
        questionsCount: QUESTIONS.length,
        answerCount: QUESTIONS.reduce((sum, q) => sum + q.answers.length, 0),
        communityPickStats: {},
        communityTotals: {},
        communityResponseCount: 0,
        communityRarityMinimum: 25,
        user: null,
        profile: null,
        participantKey: guestId(),
        playerName: 'GD Player',
        nameDraft: '',
        profilePath: '',
        loading: true,
        busy: false,
        error: '',
        notice: '',
        view: 'home',
        activeSection: 'daily',
        mode: 'daily',
        challengeKey: '',
        packId: '',
        selectedPack: null,
        selectedCategory: 'all',
        archiveDate: '',
        roomCode: '',
        roomPromptIds: [],
        roomFormat: 'classic',
        roomShareUrl: '',
        roomScores: [],
        roomSubscription: null,
        dailyLeaderboardChannel: null,
        runPromptIds: [],
        questionIndex: 0,
        currentInput: '',
        answers: [],
        scoreTotal: 0,
        remainingTime: 30,
        deadline: 0,
        timerInterval: null,
        clockInterval: null,
        timerSeconds: 30,
        answeredCurrent: false,
        feedback: '',
        feedbackKind: '',
        suggestion: null,
        hintUsed: false,
        boostUsed: false,
        gadgetsEnabled: true,
        firstLetterHint: '',
        usedAnswers: [],
        rareStreak: 0,
        bestStreak: 0,
        goldenRound: false,
        soundEnabled: true,
        musicEnabled: false,
        musicContext: null,
        musicOscillators: [],
        fullscreen: false,
        beatTarget: Number(new URLSearchParams(window.location.hash.split('?')[1] || '').get('beat')) || null,
        showAnswerExplorer: false,
        explorerSearch: '',
        explorerTier: 'all',
        explorerCategory: 'all',
        explorerSpoilerGuard: true,
        leaderboard: [],
        leaderboardLoading: false,
        leaderboardScope: 'daily',
        leaderboardProfiles: {},
        dailyComplete: false,
        dailyLoading: false,
        history: [],
        stats: { runs: 0, best: 0, average: 0 },
        clockNow: Date.now(),
        selectedModeCategory: 'all',
        guestSaved: false,
        savedProgressAvailable: false,
        savedChallengeKey: '',
        copied: '',
    }),
    computed: {
        currentQuestion() { return getQuestion(this.runPromptIds[this.questionIndex]) || null; },
        currentCategory() { return getCategory(this.currentQuestion?.category); },
        currentTier() { return this.answers[this.questionIndex]?.points ? TIERS.find(t => t.points === this.answers[this.questionIndex].points) : null; },
        answeredCount() { return this.answers.filter(a => a && a.resolved).length; },
        progressPercent() { return (this.questionIndex / 7) * 100; },
        timerPercent() { return Math.max(0, Math.min(100, this.remainingTime / this.timerSeconds * 100)); },
        formattedTimer() { return this.remainingTime.toFixed(1); },
        distanceMeters() { return this.scoreTotal * 10; },
        dailyDate() { return activeDailyDate(new Date(this.clockNow)); },
        dailyCountdown() {
            const now = new Date(this.clockNow);
            const next = new Date(activeDailyDate(now) + 'T03:00:00.000Z');
            next.setUTCDate(next.getUTCDate() + 1);
            const seconds = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
            return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
        },
        archiveList() {
            return archiveDates().map((day, index) => ({ day, label: index === 0 ? 'Today' : index === 1 ? 'Yesterday' : new Date(day + 'T12:00:00Z').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), index, available: index > 0 }));
        },
        explorerRows() {
            const query = normalize(this.explorerSearch);
            const hidden = this.explorerSpoilerGuard && this.activeDailyIds;
            const rows = [];
            for (const question of QUESTIONS) {
                if (this.explorerCategory !== 'all' && question.category !== this.explorerCategory) continue;
                if (hidden?.has(question.id)) continue;
                for (const answer of question.answers) {
                    const points = this.communityPointsFor(question.id, answer);
                    if (this.explorerTier !== 'all' && String(points) !== this.explorerTier) continue;
                    const haystack = normalize([answer.name, ...(answer.aliases || []), question.prompt].join(' '));
                    if (query && !haystack.includes(query)) continue;
                    rows.push({ ...answer, points, questionId: question.id, question: question.prompt, category: getCategory(question.category) });
                }
            }
            return rows;
        },
        activeDailyIds() { return new Set(dailyQuestions(this.dailyDate)); },
        tierBreakdown() { return TIERS.map(tier => ({ ...tier, count: this.answers.filter(a => a?.points === tier.points).length })); },
        streakLabel() { return this.rareStreak >= 2 ? 'RARE STREAK' : this.rareStreak === 1 ? 'RARE PICK' : 'READY TO JUMP'; },
        resultsEmoji() { return this.answers.map(a => !a?.points ? '⬛' : a.points >= 100 ? '🟨' : a.points >= 85 ? '🟧' : a.points >= 60 ? '🟪' : a.points >= 30 ? '🟩' : a.points >= 15 ? '🟦' : '⬜').join(''); },
        canUseHint() { return this.mode === 'unlimited' && this.gadgetsEnabled && !this.hintUsed && !this.answeredCurrent; },
        canUseBoost() { return this.mode === 'unlimited' && this.gadgetsEnabled && !this.boostUsed && !this.answeredCurrent; },
        modeTitle() {
            return ({ daily:'Daily Run', unlimited:'Unlimited Practice', pack:'Themed Pack', archive:'Daily Archive', versus:'1v1 Versus' })[this.mode] || 'Daily Run';
        },
    },
    watch: {
        dailyDate(next, previous) {
            if (next && previous && next !== previous) { this.dailyComplete = false; this.loadDailyStatus(); this.loadDailyLeaderboard(this.leaderboardScope); }
        },
    },
    async mounted() {
        this.loading = true;
        this.nameDraft = this.playerName;
        try {
            const { data: session } = await supabase.auth.getSession();
            this.user = session?.session?.user || null;
            if (this.user) {
                const { data } = await supabase.from('snagd_user_profiles')
                    .select('display_name, leaderboard_username, avatar_url, avatar_decoration_url')
                    .eq('user_id', this.user.id).maybeSingle();
                this.profile = data || null;
                this.playerName = data?.display_name || this.user.user_metadata?.global_name || this.user.user_metadata?.name || this.user.email?.split('@')[0] || 'GD Player';
                this.nameDraft = this.playerName;
                this.profilePath = data?.leaderboard_username ? '/player/' + encodeURIComponent(data.leaderboard_username) : '';
            } else {
                const guestName = localStorage.getItem('snalist-dashillion-name');
                if (guestName) this.playerName = guestName;
                this.nameDraft = this.playerName;
            }
            await this.loadCommunityRarity();
            await this.loadStats();
            await this.loadDailyStatus();
            await this.findResumeProgress();
            await this.loadDailyLeaderboard();
            this.watchDailyLeaderboard();
            const room = String(this.$route.query.room || '').toUpperCase();
            if (room) {
                this.activeSection = 'versus';
                this.roomCode = room;
                await this.joinRoom(room);
            }
        } catch (error) {
            this.error = error.message || 'Could not initialize the trivia console.';
        } finally {
            this.loading = false;
            this.clockNow = Date.now();
            this.startClock();
            window.addEventListener('keydown', this.onGameKeydown);
        }
    },
    beforeUnmount() {
        window.removeEventListener('keydown', this.onGameKeydown);
        this.stopTimer();
        this.stopMusic();
        if (this.clockInterval) clearInterval(this.clockInterval);
        if (this.roomSubscription) supabase.removeChannel(this.roomSubscription);
        if (this.dailyLeaderboardChannel) supabase.removeChannel(this.dailyLeaderboardChannel);
    },
    methods: {
        onGameKeydown(event) {
            if (this.view !== 'game') return;
            if (event.key === 'Escape' && !this.answeredCurrent) {
                event.preventDefault();
                this.skipQuestion(false);
                return;
            }
            if (event.key === 'Enter' && !this.answeredCurrent && event.target?.tagName !== 'INPUT' && event.target?.tagName !== 'TEXTAREA') {
                event.preventDefault();
                this.submitAnswer();
            }
        },
        formatDate(day) {
            const date = new Date(day + 'T12:00:00Z');
            return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
        },
        startClock() {
            if (this.clockInterval) clearInterval(this.clockInterval);
            this.clockInterval = setInterval(() => { this.clockNow = Date.now(); }, 1000);
        },
        stopTimer() {
            if (this.timerInterval) clearInterval(this.timerInterval);
            this.timerInterval = null;
        },
        watchDailyLeaderboard() {
            if (this.dailyLeaderboardChannel) supabase.removeChannel(this.dailyLeaderboardChannel);
            const channel = supabase.channel('dashillion-global-leaderboard')
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'snagd_dashillion_runs' }, payload => {
                    const row = payload?.new;
                    if (row?.challenge_key === 'daily:' + this.dailyDate || this.leaderboardScope === 'all-time') {
                        this.loadDailyLeaderboard(this.leaderboardScope);
                    }
                });
            this.dailyLeaderboardChannel = Vue.markRaw(channel);
            this.dailyLeaderboardChannel.subscribe();
        },
        async loadCommunityRarity() {
            try {
                const { data, error } = await supabase.from('snagd_dashillion_answer_stats')
                    .select('question_id, answer_key, pick_count');
                if (error) throw error;
                const picks = {};
                const totals = {};
                let grandTotal = 0;
                for (const row of data || []) {
                    const questionId = String(row.question_id || '');
                    const answerKey = String(row.answer_key || '');
                    const count = Math.max(0, Number(row.pick_count) || 0);
                    if (!questionId || !answerKey || !count) continue;
                    if (!picks[questionId]) picks[questionId] = {};
                    picks[questionId][answerKey] = count;
                    totals[questionId] = (totals[questionId] || 0) + count;
                    grandTotal += count;
                }
                this.communityPickStats = picks;
                this.communityTotals = totals;
                this.communityResponseCount = grandTotal;
            } catch (error) {
                console.warn('Community rarity data unavailable; using curated starter tiers:', error.message);
            }
        },
        communityPointsFor(questionId, answer) {
            const total = Number(this.communityTotals[questionId]) || 0;
            if (total < this.communityRarityMinimum) return Number(answer.points) || 10;
            const key = String(answer.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const count = Number(this.communityPickStats[questionId]?.[key]) || 0;
            const share = count / total;
            if (share >= 0.30) return 10;
            if (share >= 0.15) return 15;
            if (share >= 0.05) return 30;
            if (share >= 0.01) return 60;
            if (share >= 0.0025) return 85;
            return 100;
        },
        communityPercentFor(questionId, answerName) {
            const total = Number(this.communityTotals[questionId]) || 0;
            if (total < this.communityRarityMinimum) return 'building community data';
            const key = String(answerName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const count = Number(this.communityPickStats[questionId]?.[key]) || 0;
            return (count / total * 100).toFixed(1) + '% of SNALIST picks';
        },
        async loadDailyStatus() {
            const key = 'daily:' + this.dailyDate;
            const local = localResults().some(run => run.challenge_key === key && run.participant_key === this.participantKey);
            this.dailyComplete = local;
            if (this.user) {
                const { data, error } = await supabase.from('snagd_dashillion_runs')
                    .select('id').eq('user_id', this.user.id).eq('challenge_key', key).limit(1);
                if (!error && data?.length) this.dailyComplete = true;
            } else {
                const { data, error } = await supabase.from('snagd_dashillion_runs')
                    .select('id').eq('participant_key', this.participantKey).eq('challenge_key', key).limit(1);
                if (!error && data?.length) this.dailyComplete = true;
            }
        },
        async loadStats() {
            const local = localResults();
            let rows = local;
            let totalRuns = local.length;
            if (this.user) {
                const { data, error, count } = await supabase.from('snagd_dashillion_runs')
                    .select('score, challenge_key, completed_at, mode, pack_id', { count: 'exact' })
                    .eq('user_id', this.user.id).order('completed_at', { ascending:false }).limit(1000);
                if (!error && (data?.length || count > 0)) {
                    rows = data || [];
                    totalRuns = Number(count ?? rows.length);
                }
            }
            const scores = rows.map(r => Number(r.score) || 0);
            this.stats = {
                runs: totalRuns,
                best: scores.length ? Math.max(...scores) : 0,
                average: scores.length ? Math.round(scores.reduce((a,b)=>a+b,0) / scores.length) : 0,
            };
            this.history = rows;
        },
        async loadDailyLeaderboard(scope = this.leaderboardScope) {
            this.leaderboardLoading = true;
            this.leaderboardScope = scope === 'all-time' ? 'all-time' : 'daily';
            try {
                let query = supabase.from('snagd_dashillion_runs').select('id, user_id, participant_key, player_name, score, meters, completed_at, mode');
                if (this.leaderboardScope === 'daily') query = query.eq('mode', 'daily').eq('challenge_key', 'daily:' + this.dailyDate);
                const { data, error } = await query.order('score', { ascending: false }).order('completed_at', { ascending: true }).limit(250);
                if (error) throw error;
                const best = new Map();
                for (const row of data || []) { const key = row.user_id || row.participant_key || row.player_name; if (!best.has(key)) best.set(key, row); }
                this.leaderboard = [...best.values()].slice(0, 20);
                await this.loadLeaderboardProfiles(this.leaderboard);
            } catch (error) { console.warn('Trivia leaderboard unavailable:', error.message); }
            finally { this.leaderboardLoading = false; }
        },
        async loadLeaderboardProfiles(rows) {
            const ids = [...new Set((rows || []).map(row => row.user_id).filter(Boolean))];
            if (!ids.length) { this.leaderboardProfiles = {}; return; }
            const { data, error } = await supabase.from('snagd_user_profiles')
                .select('user_id, display_name, leaderboard_username, avatar_url, avatar_decoration_url')
                .in('user_id', ids);
            if (error) return;
            this.leaderboardProfiles = Object.fromEntries((data || []).map(row => [row.user_id, row]));
        },
        async loadRoomScores() {
            if (!this.roomCode) return;
            const { data, error } = await supabase.from('snagd_dashillion_runs')
                .select('id, user_id, participant_key, player_name, score, meters, completed_at')
                .eq('room_code', this.roomCode).order('score', { ascending: false }).limit(100);
            if (error) { console.warn('Could not refresh room podium:', error.message); return; }
            const best = new Map();
            for (const row of data || []) {
                const key = row.participant_key || row.user_id || row.player_name;
                if (!best.has(key)) best.set(key, row);
            }
            this.roomScores = [...best.values()].sort((a,b) => b.score - a.score || new Date(a.completed_at) - new Date(b.completed_at));
            await this.loadLeaderboardProfiles(this.roomScores);
        },
        async watchRoom(code) {
            if (this.roomSubscription) supabase.removeChannel(this.roomSubscription);
            const channel = supabase.channel('dashillion-room-' + code)
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'snagd_dashillion_runs', filter: 'room_code=eq.' + code }, () => this.loadRoomScores());
            this.roomSubscription = Vue.markRaw(channel);
            this.roomSubscription.subscribe();
            await this.loadRoomScores();
        },
        async joinRoom(code) {
            this.error = '';
            const { data, error } = await supabase.rpc('snagd_dashillion_get_room', { p_room_code: code });
            const room = Array.isArray(data) ? data[0] : data;
            if (error || !room || new Date(room.expires_at).getTime() <= Date.now()) {
                this.error = 'That battle room does not exist or has expired.';
                this.view = 'home';
                return;
            }
            this.roomCode = room.room_code;
            this.roomFormat = room.format;
            this.roomPromptIds = room.prompt_ids;
            this.roomShareUrl = this.makeRoomUrl(code);
            await this.watchRoom(code);
            this.view = 'home';
            this.activeSection = 'versus';
        },
        makeRoomUrl(code) {
            return window.location.origin + window.location.pathname + '#/dashillion?room=' + encodeURIComponent(code);
        },
        async createRoomWithName() { const name = String(this.nameDraft || '').trim(); if (!name || name.length > 32) { this.error = 'Choose a name between 1 and 32 characters.'; return; } await this.setPlayerName(); await this.createRoom(); },
        async createRoom(promptOverride = null) {
            if (this.busy) return;
            this.busy = true; this.error = ''; this.notice = '';
            try {
                const code = Array.from({ length: 6 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
                const promptIds = Array.isArray(promptOverride) && promptOverride.length === 7 ? [...promptOverride] : shuffleSeeded(QUESTIONS.map(q => q.id), 'versus:' + code).slice(0, 7);
                const expires = new Date(Date.now() + 14 * 86400000).toISOString();
                const { error } = await supabase.from('snagd_dashillion_rooms').insert({
                    room_code: code, prompt_ids: promptIds, format: this.roomFormat,
                    created_by: this.user?.id || null, expires_at: expires,
                });
                if (error) throw error;
                this.roomCode = code;
                this.roomPromptIds = promptIds;
                this.roomShareUrl = this.makeRoomUrl(code);
                await this.$router.replace({ path: '/dashillion', query: { room: code } });
                await this.watchRoom(code);
                this.notice = 'Your room is ready. Send the invite link to your friend.';
            } catch (error) {
                this.error = error.message || 'Could not create the battle room.';
            } finally { this.busy = false; }
        },
        async copyText(value, label) {
            try {
                await navigator.clipboard.writeText(value);
                this.copied = label;
                setTimeout(() => { if (this.copied === label) this.copied = ''; }, 1800);
            } catch {
                this.error = 'Clipboard access was blocked. Copy the text manually: ' + value;
            }
        },
        async copyRoomLink() { if (this.roomShareUrl) await this.copyText(this.roomShareUrl, 'Room link copied'); },
        beginRoom() {
            if (!this.roomCode || !this.roomPromptIds?.length) { this.error = 'Create or join a room first.'; return; }
            this.startGame('versus', this.roomPromptIds, 'v:' + this.roomCode + ':' + this.participantKey, null, this.roomCode, this.roomFormat === 'blitz' ? 15 : 30);
        },
        async startDaily() {
            if (this.dailyComplete) { this.notice = 'You already completed today\'s ranked Daily Run.'; return; }
            const key = 'daily:' + this.dailyDate;
            const ids = dailyQuestions(this.dailyDate);
            const saved = await this.loadSavedProgress(key);
            if (saved) { this.restoreProgress(saved); return; }
            this.startGame('daily', ids, key);
        },
        async startArchive(day) {
            if (day === this.dailyDate) { await this.startDaily(); return; }
            this.archiveDate = day;
            const key = 'archive:' + day;
            let done = localResults().some(run => run.challenge_key === key && run.participant_key === this.participantKey);
            if (this.user) {
                const { data } = await supabase.from('snagd_dashillion_runs').select('id')
                    .eq('user_id', this.user.id).eq('challenge_key', key).limit(1);
                if (data?.length) done = true;
            } else {
                const { data } = await supabase.from('snagd_dashillion_runs').select('id')
                    .eq('participant_key', this.participantKey).eq('challenge_key', key).limit(1);
                if (data?.length) done = true;
            }
            if (done) { this.notice = 'You already replayed this archived day.'; return; }
            const saved = await this.loadSavedProgress(key);
            if (saved) { this.restoreProgress(saved); return; }
            this.startGame('archive', dailyQuestions(day), key);
        },
        startUnlimited() {
            let pool = QUESTIONS;
            if (this.selectedModeCategory !== 'all') pool = pool.filter(q => q.category === this.selectedModeCategory);
            const ids = randomizedQuestions(pool, this.participantKey + ':' + uuid());
            this.startGame('unlimited', ids, 'unlimited:' + Date.now());
        },
        startPack(pack) {
            const ids = shuffleSeeded(getPackQuestions(pack.id), 'pack-order:' + pack.id).slice(0, 7);
            this.selectedPack = pack;
            this.startGame('pack', ids, 'pack:' + pack.id, pack.id);
        },
        async findResumeProgress() {
            let key = '';
            if (this.user) {
                const { data, error } = await supabase.from('snagd_dashillion_progress')
                    .select('challenge_key').eq('user_id', this.user.id)
                    .order('saved_at', { ascending: false }).limit(1).maybeSingle();
                if (!error) key = data?.challenge_key || '';
            }
            if (!key) {
                try { key = localStorage.getItem(LOCAL_PROGRESS_PREFIX + 'last') || ''; } catch {}
            }
            if (!key) { this.savedProgressAvailable = false; this.savedChallengeKey = ''; return; }
            const saved = await this.loadSavedProgress(key);
            this.savedChallengeKey = saved ? key : '';
        },
        async resumeLastRun() {
            this.error = '';
            if (!this.savedChallengeKey) return;
            const saved = await this.loadSavedProgress(this.savedChallengeKey);
            if (!saved) { this.savedProgressAvailable = false; this.savedChallengeKey = ''; this.notice = 'That saved run is no longer available.'; return; }
            if (saved.mode === 'versus') {
                const savedRoom = String(saved.challengeKey || '').split(':')[1] || '';
                if (!savedRoom) { this.error = 'That saved battle run is missing its room code.'; return; }
                if (this.roomCode !== savedRoom) await this.joinRoom(savedRoom);
                if (this.error) return;
            }
            this.restoreProgress(saved);
        },
        async loadSavedProgress(key) {
            let saved = null;
            if (this.user) {
                const { data, error } = await supabase.from('snagd_dashillion_progress')
                    .select('state').eq('user_id', this.user.id).eq('challenge_key', key).maybeSingle();
                if (!error) saved = data?.state || null;
            }
            if (!saved) {
                try { saved = JSON.parse(localStorage.getItem(LOCAL_PROGRESS_PREFIX + key) || 'null'); } catch {}
            }
            this.savedProgressAvailable = !!saved;
            return saved;
        },
        restoreProgress(saved) {
            if (!saved?.promptIds?.length || !saved?.challengeKey) return;
            this.stopTimer();
            this.savedChallengeKey = saved.challengeKey;
            this.mode = saved.mode; this.challengeKey = saved.challengeKey; this.packId = saved.packId || '';
            this.runPromptIds = saved.promptIds; this.questionIndex = Math.max(0, Math.min(6, Number(saved.questionIndex) || 0));
            this.answers = Array.isArray(saved.answers) ? saved.answers : []; this.scoreTotal = Number(saved.scoreTotal) || 0;
            this.timerSeconds = Math.max(15, Number(saved.timerSeconds) || 30);
            this.answeredCurrent = !!saved.answeredCurrent;
            const savedDeadline = Number(saved.deadline);
            const deadlineExpired = !Number.isFinite(savedDeadline) || savedDeadline <= Date.now();
            // A paused or reloaded tab must not reopen an unanswered question at zero seconds.
            this.deadline = deadlineExpired && !this.answeredCurrent
                ? Date.now() + this.timerSeconds * 1000
                : (Number.isFinite(savedDeadline) ? savedDeadline : Date.now() + this.timerSeconds * 1000);
            this.remainingTime = this.answeredCurrent ? 0 : Math.max(0, (this.deadline - Date.now()) / 1000);
            this.usedAnswers = Array.isArray(saved.usedAnswers) ? saved.usedAnswers : [];
            this.rareStreak = Number(saved.rareStreak) || 0;
            this.bestStreak = Number(saved.bestStreak) || 0;
            this.hintUsed = !!saved.hintUsed; this.boostUsed = !!saved.boostUsed;
            this.currentInput = ''; this.suggestion = null;
            this.view = 'game';
            if (!this.answeredCurrent) this.startTimer();
        },
        snapshotProgress() {
            return {
                mode:this.mode, challengeKey:this.challengeKey, packId:this.packId, promptIds:this.runPromptIds,
                questionIndex:this.questionIndex, answers:this.answers, scoreTotal:this.scoreTotal,
                timerSeconds:this.timerSeconds, deadline:this.deadline, usedAnswers:this.usedAnswers,
                rareStreak:this.rareStreak, bestStreak:this.bestStreak, hintUsed:this.hintUsed,
                boostUsed:this.boostUsed, answeredCurrent:this.answeredCurrent,
            };
        },
        async persistProgress() {
            const key = this.challengeKey;
            if (!key || !this.runPromptIds.length) return;
            const state = this.snapshotProgress();
            this.savedChallengeKey = key;
            this.savedProgressAvailable = true;
            try { localStorage.setItem(LOCAL_PROGRESS_PREFIX + 'last', key); } catch {}
            try { localStorage.setItem(LOCAL_PROGRESS_PREFIX + key, JSON.stringify(state)); this.guestSaved = true; }
            catch (error) { console.warn('Local game progress could not be saved:', error); }
            if (this.user) {
                const { error } = await supabase.from('snagd_dashillion_progress').upsert({
                    user_id:this.user.id, challenge_key:key, state, saved_at:new Date().toISOString(),
                }, { onConflict:'user_id,challenge_key' });
                if (error) console.warn('Cloud progress save failed:', error.message);
            }
        },
        startGame(mode, promptIds, challengeKey, packId = null, roomCode = null, timerSeconds = 30) {
            if (!promptIds || promptIds.length !== 7 || promptIds.some(id => !getQuestion(id))) {
                this.error = 'This run does not contain seven valid questions.';
                return;
            }
            this.stopTimer();
            this.mode = mode; this.challengeKey = challengeKey; this.packId = packId || '';
            if (roomCode) this.roomCode = roomCode;
            this.runPromptIds = [...promptIds]; this.questionIndex = 0; this.answers = [];
            this.scoreTotal = 0; this.timerSeconds = timerSeconds; this.remainingTime = timerSeconds;
            this.deadline = Date.now() + timerSeconds * 1000; this.answeredCurrent = false;
            this.currentInput = ''; this.feedback = ''; this.feedbackKind = ''; this.suggestion = null;
            this.hintUsed = false; this.boostUsed = false; this.firstLetterHint = '';
            this.usedAnswers = []; this.rareStreak = 0; this.bestStreak = 0; this.goldenRound = false;
            this.view = 'game'; this.error = ''; this.notice = '';
            this.startTimer();
            this.persistProgress();
            this.playTone(480, 0.08);
        },
        startTimer() {
            this.stopTimer();
            const now = Date.now();
            if (!Number.isFinite(Number(this.deadline)) || Number(this.deadline) <= now) {
                this.deadline = now + this.timerSeconds * 1000;
                this.remainingTime = this.timerSeconds;
            }
            this.timerInterval = setInterval(() => {
                if (this.answeredCurrent || this.view !== 'game') return;
                this.remainingTime = Math.max(0, (this.deadline - Date.now()) / 1000);
                if (this.remainingTime <= 0) this.skipQuestion(true);
            }, 100);
        },
        playTone(frequency = 520, duration = 0.08, type = 'sine') {
            if (!this.soundEnabled) return;
            try {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (!AudioContext) return;
                const context = new AudioContext();
                const oscillator = context.createOscillator();
                const gain = context.createGain();
                oscillator.type = type; oscillator.frequency.value = frequency;
                gain.gain.setValueAtTime(0.0001, context.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.045, context.currentTime + 0.01);
                gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
                oscillator.connect(gain); gain.connect(context.destination);
                oscillator.start(); oscillator.stop(context.currentTime + duration + 0.02);
                oscillator.onended = () => context.close();
            } catch {}
        },
        findAnswer(input) {
            const query = normalize(input);
            const question = this.currentQuestion;
            if (!query || !question) return { exact:null, close:null };
            for (const answer of question.answers) {
                const candidates = [answer.name, ...(answer.aliases || [])].map(normalize);
                if (candidates.includes(query)) return { exact:answer, close:null };
            }
            let close = null; let best = Infinity;
            for (const answer of question.answers) {
                const candidates = [answer.name, ...(answer.aliases || [])].map(normalize);
                for (const candidate of candidates) {
                    if (Math.abs(candidate.length - query.length) > 2 || Math.min(candidate.length, query.length) < 5) continue;
                    const d = distance(query, candidate);
                    const limit = candidate.length >= 10 ? 2 : 1;
                    if (d > 0 && d <= limit && d < best) { best = d; close = answer; }
                }
            }
            return { exact:null, close };
        },
        submitAnswer() {
            if (this.view !== 'game' || this.answeredCurrent) return;
            this.suggestion = null;
            const text = String(this.currentInput || '').trim();
            if (!text) { this.feedback = 'Type an answer first, or skip this prompt.'; this.feedbackKind = 'neutral'; return; }
            const result = this.findAnswer(text);
            if (result.exact) { this.acceptAnswer(result.exact); return; }
            if (result.close) {
                this.suggestion = result.close;
                this.feedback = 'Did you mean ' + result.close.name + '?';
                this.feedbackKind = 'suggestion';
                return;
            }
            this.feedback = 'That answer is not in this prompt’s accepted list. Try another answer.';
            this.feedbackKind = 'wrong';
            this.playTone(170, 0.12, 'triangle');
        },
        confirmSuggestion() {
            if (this.suggestion) this.acceptAnswer(this.suggestion);
        },
        acceptAnswer(answer) {
            const key = normalize(answer.name);
            if (this.usedAnswers.includes(key)) {
                this.feedback = 'You already used that answer in this run. Try a different pick.';
                this.feedbackKind = 'wrong'; this.suggestion = null; return;
            }
            this.answeredCurrent = true;
            this.stopTimer();
            const points = this.communityPointsFor(this.currentQuestion.id, answer);
            const tier = TIERS.find(item => item.points === points) || TIERS[0];
            this.answers[this.questionIndex] = {
                questionId:this.currentQuestion.id, answer:answer.name, points,
                tier:tier.name, resolved:true, skipped:false, elapsed:Math.max(0, this.timerSeconds - this.remainingTime),
            };
            this.scoreTotal += points;
            this.usedAnswers.push(key);
            this.rareStreak = points >= 60 ? this.rareStreak + 1 : 0;
            this.bestStreak = Math.max(this.bestStreak, this.rareStreak);
            this.goldenRound = points === 100;
            this.feedback = answer.name + ' · ' + tier.name + ' · +' + points + ' pts';
            this.feedbackKind = 'correct'; this.suggestion = null; this.currentInput = '';
            this.playTone(points >= 85 ? 880 : 620, 0.12);
            if (this.rareStreak === 2) this.playTone(980, 0.18, 'triangle');
            this.persistProgress();
        },
        skipQuestion(timeout = false) {
            if (this.view !== 'game' || this.answeredCurrent) return;
            this.answeredCurrent = true;
            this.stopTimer();
            this.answers[this.questionIndex] = {
                questionId:this.currentQuestion?.id, answer:'', points:0, tier:'Skipped',
                resolved:true, skipped:true, timeout, elapsed:Math.max(0, this.timerSeconds - this.remainingTime),
            };
            this.rareStreak = 0; this.goldenRound = false;
            this.feedback = timeout ? 'TIME UP · Try again or move to the next question.' : 'SECTOR SKIPPED · 0 points';
            this.feedbackKind = 'skipped';
            this.playTone(130, 0.18, 'sawtooth');
            this.persistProgress();
        },
        retryQuestion() {
            if (this.view !== 'game' || !this.answeredCurrent || !this.answers[this.questionIndex]?.timeout) return;
            this.stopTimer();
            // Remove only this unanswered score slot; no points were awarded for a timeout.
            this.answers[this.questionIndex] = null;
            this.answeredCurrent = false;
            this.currentInput = '';
            this.feedback = 'Question restarted. You have another chance.';
            this.feedbackKind = 'neutral';
            this.suggestion = null;
            this.hintUsed = false;
            this.firstLetterHint = '';
            this.boostUsed = false;
            this.timerSeconds = this.mode === 'versus' && this.roomFormat === 'blitz' ? 15 : 30;
            this.remainingTime = this.timerSeconds;
            this.deadline = Date.now() + this.timerSeconds * 1000;
            this.startTimer();
            this.persistProgress();
        },
        useHint() {
            if (!this.canUseHint) return;
            const candidates = this.currentQuestion?.answers || [];
            this.hintUsed = true;
            this.firstLetterHint = candidates.map(a => a.name[0].toUpperCase()).filter((v,i,a) => a.indexOf(v) === i).join(' / ');
            this.feedback = 'First-letter clue: ' + this.firstLetterHint;
            this.feedbackKind = 'neutral';
            this.persistProgress();
        },
        useTimeBoost() {
            if (!this.canUseBoost) return;
            this.boostUsed = true; this.deadline += 10000; this.timerSeconds += 10;
            this.remainingTime = Math.max(0, (this.deadline - Date.now()) / 1000);
            this.feedback = '+10 seconds added.';
            this.feedbackKind = 'neutral';
            this.playTone(720, 0.1);
            this.persistProgress();
        },
        async nextQuestion() {
            if (!this.answeredCurrent) return;
            if (this.questionIndex >= 6) { await this.finishRun(); return; }
            this.questionIndex += 1; this.currentInput = ''; this.feedback = ''; this.feedbackKind = '';
            this.suggestion = null; this.hintUsed = false; this.firstLetterHint = '';
            this.timerSeconds = this.mode === 'versus' && this.roomFormat === 'blitz' ? 15 : (this.mode === 'versus' ? 30 : 30);
            this.remainingTime = this.timerSeconds; this.deadline = Date.now() + this.timerSeconds * 1000;
            this.answeredCurrent = false;
            this.startTimer(); this.persistProgress();
            this.playTone(520, 0.07);
        },
        async finishRun() {
            this.stopTimer(); this.answeredCurrent = true;
            this.view = 'results';
            await this.saveRun();
            if (this.mode === 'daily') this.dailyComplete = true;
            if (this.mode === 'versus') await this.loadRoomScores();
            await this.loadStats();
            await this.loadDailyLeaderboard();
        },
        async saveRun() {
            const row = {
                user_id:this.user?.id || null, participant_key:this.participantKey,
                player_name:String(this.playerName || 'GD Player').trim().slice(0,32) || 'GD Player',
                mode:this.mode, challenge_key:this.challengeKey, pack_id:this.packId || null,
                room_code:this.roomCode && this.mode === 'versus' ? this.roomCode : null,
                score:this.scoreTotal, meters:this.scoreTotal * 10, answers:this.answers,
            };
            const local = { ...row, completed_at:new Date().toISOString() };
            const stored = localResults();
            stored.unshift(local);
            try { localStorage.setItem(LOCAL_RESULTS_KEY, JSON.stringify(stored.slice(0,100))); } catch {}
            let cloudSaved = false;
            try {
                const { error } = await supabase.from('snagd_dashillion_runs').insert(row);
                if (error) throw error;
                cloudSaved = true;
            } catch (error) {
                console.warn('Game result saved locally; cloud submission failed:', error.message);
                this.notice = 'Your result is saved on this device. Cloud leaderboard sync was unavailable.';
            }
            if (cloudSaved) await this.loadCommunityRarity();
            await this.clearProgress();
        },
        async clearProgress() {
            if (this.user && this.challengeKey) {
                await supabase.from('snagd_dashillion_progress').delete()
                    .eq('user_id', this.user.id).eq('challenge_key', this.challengeKey);
            }
            try {
                localStorage.removeItem(LOCAL_PROGRESS_PREFIX + this.challengeKey);
                if (localStorage.getItem(LOCAL_PROGRESS_PREFIX + 'last') === this.challengeKey) localStorage.removeItem(LOCAL_PROGRESS_PREFIX + 'last');
            } catch {}
            if (this.savedChallengeKey === this.challengeKey) { this.savedChallengeKey = ''; this.savedProgressAvailable = false; }
        },
        resultText() {
            return 'SNALIST DASHILLION\n' + this.modeTitle + '\n' + this.scoreTotal + '/700 PTS · ' + (this.scoreTotal * 10).toLocaleString() + 'm\n' + this.resultsEmoji + '\n' + this.playerName;
        },
        async shareResult() {
            await this.copyText(this.resultText(), 'Result copied');
        },
        async shareBeatChallenge() {
            const url = window.location.origin + window.location.pathname + '#/dashillion?beat=' + this.scoreTotal;
            await this.copyText(url, 'Beat-my-score link copied');
        },
        shareToX() {
            const url = window.location.origin + window.location.pathname + '#/dashillion';
            const text = this.resultText() + '\n' + url;
            window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
        },
        shareToReddit() {
            const url = window.location.origin + window.location.pathname + '#/dashillion';
            const title = 'I scored ' + this.scoreTotal + '/700 in SNALIST Dashillion';
            window.open('https://www.reddit.com/submit?title=' + encodeURIComponent(title) + '&url=' + encodeURIComponent(url), '_blank', 'noopener,noreferrer');
        },

        async restartRun() {
            if (this.mode === 'daily') { this.dailyComplete = false; await this.loadDailyStatus(); if (this.dailyComplete) { this.notice = 'Daily Run is already complete. Try Unlimited or a Pack.'; this.view = 'home'; return; } return this.startDaily(); }
            if (this.mode === 'pack') return this.startPack(this.packs.find(p => p.id === this.packId) || this.selectedPack);
            if (this.mode === 'versus') return this.beginRoom();
            if (this.mode === 'archive') { this.view = 'home'; this.activeSection = 'archive'; this.notice = 'Each archive date can be played once. Try Unlimited Practice instead.'; return; }
            return this.startUnlimited();
        },
        toggleSound() { this.soundEnabled = !this.soundEnabled; if (this.soundEnabled) this.playTone(540, 0.09); },
        stopMusic() {
            for (const oscillator of this.musicOscillators || []) { try { oscillator.stop(); } catch {} }
            this.musicOscillators = [];
            if (this.musicContext) { try { this.musicContext.close(); } catch {} }
            this.musicContext = null;
            this.musicEnabled = false;
        },
        toggleMusic() {
            if (this.musicEnabled) { this.stopMusic(); return; }
            try {
                const Context = window.AudioContext || window.webkitAudioContext;
                if (!Context) { this.notice = 'Background audio is unavailable in this browser.'; return; }
                const context = new Context();
                const master = context.createGain();
                master.gain.value = 0.018;
                master.connect(context.destination);
                const oscillators = [];
                [110, 164.81, 220].forEach((frequency, index) => {
                    const oscillator = context.createOscillator();
                    const volume = context.createGain();
                    oscillator.type = index === 1 ? 'triangle' : 'sine';
                    oscillator.frequency.value = frequency;
                    volume.gain.value = [0.85, 0.32, 0.18][index];
                    oscillator.connect(volume); volume.connect(master); oscillator.start();
                    oscillators.push(oscillator);
                });
                this.musicContext = Vue.markRaw(context);
                this.musicOscillators = oscillators.map(oscillator => Vue.markRaw(oscillator));
                this.musicEnabled = true;
            } catch (error) { this.notice = 'Could not start background audio.'; }
        },
        async oneClickDuel() {
            this.view = 'home'; this.activeSection = 'versus'; this.roomFormat = 'classic';
            await this.createRoom(this.runPromptIds);
            if (this.roomCode && this.roomShareUrl) await this.copyRoomLink();
        },
        packBest(packId) {
            const rows = [...localResults(), ...(this.history || [])];
            const scores = rows.filter(row => row.mode === 'pack' && row.pack_id === packId).map(row => Number(row.score) || 0);
            return scores.length ? Math.max(...scores) : null;
        },
        saveScoreCard() {
            try {
                const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 630;
                const ctx = canvas.getContext('2d');
                const bg = ctx.createLinearGradient(0, 0, 1200, 630);
                bg.addColorStop(0, '#11182e'); bg.addColorStop(.58, '#192542'); bg.addColorStop(1, '#172d3a');
                ctx.fillStyle = bg; ctx.fillRect(0, 0, 1200, 630);
                ctx.fillStyle = 'rgba(105,228,238,.10)'; ctx.beginPath(); ctx.arc(1000, 70, 250, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#69e4ee'; ctx.font = 'bold 24px Arial'; ctx.fillText('SNALIST  /  DASHILLION', 72, 76);
                ctx.fillStyle = '#aab7d0'; ctx.font = 'bold 18px Arial'; ctx.fillText(this.modeTitle.toUpperCase() + '  ·  ' + (this.playerName || 'GD PLAYER'), 74, 117);
                ctx.fillStyle = '#f4d56a'; ctx.font = '900 116px Arial'; ctx.fillText(String(this.scoreTotal), 70, 280);
                ctx.fillStyle = '#aab7d0'; ctx.font = 'bold 32px Arial'; ctx.fillText('/ 700 POINTS', 365, 276);
                ctx.fillStyle = '#69e4ee'; ctx.font = 'bold 28px Arial'; ctx.fillText((this.scoreTotal * 10).toLocaleString() + ' METERS JUMPED', 76, 338);
                ctx.fillStyle = '#24344f'; ctx.fillRect(76, 380, 1048, 18);
                const bar = ctx.createLinearGradient(76, 0, 1124, 0); bar.addColorStop(0, '#9275ff'); bar.addColorStop(.55, '#69e4ee'); bar.addColorStop(1, '#f4d56a');
                ctx.fillStyle = bar; ctx.fillRect(76, 380, 1048 * this.scoreTotal / 700, 18);
                const colors = {10:'#9ba5b8',15:'#62a5df',30:'#52bd83',60:'#bd79e8',85:'#ed9c48',100:'#f1d05b'};
                this.answers.forEach((answer, index) => {
                    const x = 76 + index * 150;
                    ctx.fillStyle = answer?.points ? colors[answer.points] : '#59657c';
                    ctx.fillRect(x, 445, 124, 70);
                    ctx.fillStyle = '#101827'; ctx.font = 'bold 32px Arial';
                    ctx.fillText(answer?.points ? String(answer.points) : 'PASS', x + 16, 490);
                    ctx.fillStyle = '#dce5f6'; ctx.font = 'bold 13px Arial';
                    ctx.fillText('ROUND ' + (index + 1), x + 5, 540);
                });
                ctx.fillStyle = '#8897b2'; ctx.font = '16px Arial';
                ctx.fillText('Independent SNALIST fan-made trivia mode · Not affiliated with RobTop Games or Dashillion', 76, 592);
                canvas.toBlob(blob => {
                    if (!blob) { this.error = 'Could not generate the score card.'; return; }
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url; link.download = 'snalist-dashillion-score.png'; link.click();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                }, 'image/png');
            } catch (error) { this.error = 'Could not generate the score card.'; }
        },
        async toggleFullscreen() {
            try {
                if (!document.fullscreenElement) { await document.documentElement.requestFullscreen(); this.fullscreen = true; }
                else { await document.exitFullscreen(); this.fullscreen = false; }
            } catch (error) { this.notice = 'Fullscreen is not available in this browser.'; }
        },
        async setPlayerName() {
            const name = String(this.nameDraft || '').trim();
            if (!name || name.length > 32) { this.error = 'Choose a name between 1 and 32 characters.'; return; }
            if (this.user && this.profile?.display_name) {
                this.playerName = this.profile.display_name;
                this.notice = 'Your SNALIST account display name is used for leaderboard entries. Change it in Settings.';
                return;
            }
            this.playerName = name;
            localStorage.setItem('snalist-dashillion-name', name);
            this.notice = 'Guest nickname saved on this device.';
            this.error = '';
        },
        practiceCategory(categoryId) {
            if (!this.categories.some(category => category.id === categoryId)) return;
            this.selectedModeCategory = categoryId;
            this.activeSection = 'unlimited';
            this.view = 'home';
            this.notice = 'Unlimited Practice is filtered to ' + getCategory(categoryId).name + '.';
        },
        async copyAnswerExplorer() {
            const text = this.explorerRows.map(row => row.name + ' · ' + row.points + ' pts · ' + row.question).join('\n');
            await this.copyText(text, 'Answer list copied');
        },
    },
    template: `
        <main class="qol-page dashillion-page" :class="{ dark: store.dark }">
            <section class="dashillion-shell">
                <header class="dash-topbar">
                    <div class="dash-brand"><span class="dash-brand-cube">◆</span><span>SNALIST <b>DASHILLION</b></span><small>GD RARITY TRIVIA</small></div>
                    <div class="dash-top-actions">
                        <button type="button" @click="toggleSound" :aria-pressed="soundEnabled" :title="soundEnabled ? 'Mute sound effects' : 'Enable sound effects'">{{ soundEnabled ? 'SFX ON' : 'SFX OFF' }}</button>
                        <button type="button" @click="toggleMusic" :aria-pressed="musicEnabled" :title="musicEnabled ? 'Mute background music' : 'Enable background music'">{{ musicEnabled ? 'MUSIC ON' : 'MUSIC OFF' }}</button>
                        <button type="button" @click="toggleFullscreen">{{ fullscreen ? 'EXIT FULLSCREEN' : 'FULLSCREEN' }}</button>
                    </div>
                </header>
                <p v-if="error" class="dash-alert dash-alert-error" role="alert">{{ error }}</p>
                <p v-if="notice" class="dash-alert" role="status">{{ notice }} <button type="button" @click="notice = ''">×</button></p>

                <div v-if="loading" class="dash-loading-state" role="status"><span class="dash-loading-cube">◆</span><strong>Preparing your run</strong><small>Loading your stats, saved progress, and daily board…</small></div>

                <template v-else-if="view === 'home'">
                    <div class="dash-hero">
                        <div class="dash-hero-copy">
                            <span class="dash-kicker">DAILY GEOMETRY DASH TRIVIA</span>
                            <h1>How rare can<br><em>you go?</em></h1>
                            <p>Seven prompts. Thirty seconds each. Name the Geometry Dash answers nobody else thinks of.</p>
                            <div class="dash-hero-actions">
                                <button class="dash-primary" type="button" @click="startDaily" :disabled="dailyLoading || dailyComplete">{{ dailyComplete ? 'DAILY COMPLETED ✓' : 'BEGIN DAILY RUN ↗' }}</button>
                                <button class="dash-secondary" type="button" @click="activeSection = 'packs'">EXPLORE PACKS · 18</button>
                            </div>
                            <div class="dash-daily-clock"><span>DAILY RESET IN</span><strong>{{ dailyCountdown }}</strong><small>03:00 UTC · SAME PROMPTS FOR EVERYONE</small></div>
                        </div>
                        <div class="dash-hero-stage">
                            <div class="dash-stage-stars"></div><div class="dash-stage-sun"></div>
                            <div class="dash-stage-track"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
                            <div class="dash-stage-cube">◆</div>
                            <div class="dash-stage-sign">700 PTS <span>→</span> 7,000 M</div>
                            <div class="dash-stage-caption">RARE ANSWERS. BIGGER JUMPS.</div>
                        </div>
                    </div>
                    <nav class="dash-mode-tabs" aria-label="Game modes">
                        <button :class="{active:activeSection==='daily'}" @click="activeSection='daily'">DAILY</button>
                        <button :class="{active:activeSection==='unlimited'}" @click="activeSection='unlimited'">UNLIMITED</button>
                        <button :class="{active:activeSection==='packs'}" @click="activeSection='packs'">PACKS · 18</button>
                        <button :class="{active:activeSection==='archive'}" @click="activeSection='archive'">14D ARCHIVE</button>
                        <button :class="{active:activeSection==='versus'}" @click="activeSection='versus'">1V1 VERSUS</button>
                        <button :class="{active:activeSection==='answers'}" @click="activeSection='answers'">ANSWERS</button>
                    </nav>

                    <div v-if="savedProgressAvailable && savedChallengeKey" class="dash-resume-banner"><span><b>RUN IN PROGRESS</b><small>{{ savedChallengeKey }} · progress is saved</small></span><button type="button" class="dash-primary" @click="resumeLastRun">RESUME RUN →</button></div>

                    <section v-if="activeSection==='daily'" class="dash-home-grid">
                        <article class="dash-panel dash-daily-panel">
                            <div class="dash-panel-head"><span class="dash-kicker">RANKED · TODAY</span><span class="dash-live-dot">● LIVE</span></div>
                            <h2>Daily Run</h2><p>One chance a day. Everyone gets the same seven prompts.</p>
                            <div class="dash-stats-strip"><div><b>07</b><small>PROMPTS</small></div><div><b>30s</b><small>PER PROMPT</small></div><div><b>700</b><small>MAX POINTS</small></div></div>
                            <button class="dash-primary dash-wide" type="button" @click="startDaily" :disabled="dailyComplete">{{ dailyComplete ? 'COMPLETED FOR TODAY' : 'PLAY TODAY’S DAILY →' }}</button>
                            <small class="dash-muted">Daily progress saves automatically. Signed-in players sync across devices.</small>
                        </article>
                        <article class="dash-panel dash-stats-panel">
                            <span class="dash-kicker">YOUR GD CAREER</span><h2>Run statistics</h2>
                            <div class="dash-person"><span v-if="store.hideAvatars || !(profile?.avatar_url || store.currentUserAvatar)" class="dash-person-fallback" aria-hidden="true">◆</span><img v-else :src="profile?.avatar_url || store.currentUserAvatar" alt=""><div><strong>{{ playerName }}</strong><small>{{ user ? 'SNALIST ACCOUNT' : 'GUEST PLAYER' }}</small></div><router-link v-if="profilePath" :to="profilePath">PROFILE ↗</router-link></div>
                            <div class="dash-stats-strip"><div><b>{{ stats.runs }}</b><small>RUNS</small></div><div><b>{{ stats.best }}</b><small>BEST</small></div><div><b>{{ stats.average }}</b><small>AVERAGE</small></div></div>
                            <div v-if="history.length" class="dash-history"><div class="dash-history-head">RECENT RUNS <small>LAST {{ Math.min(history.length, 5) }}</small></div><div v-for="row in history.slice(0,5)" :key="row.completed_at + '-' + row.challenge_key" class="dash-history-row"><span>{{ (row.mode || 'run').toUpperCase() }}</span><time>{{ row.completed_at ? new Date(row.completed_at).toLocaleDateString() : 'Saved locally' }}</time><strong>{{ row.score }}/700</strong></div></div>
                            <div class="dash-name-edit" v-if="!user"><input v-model="nameDraft" maxlength="32" aria-label="Guest nickname" placeholder="Choose a nickname"><button type="button" @click="setPlayerName">SAVE</button></div>
                        </article>
                        <article class="dash-panel dash-board-panel">
                            <div class="dash-panel-head"><span class="dash-kicker">{{ leaderboardScope==='daily' ? 'WORLDWIDE · ' + dailyDate : 'ALL-TIME TOP RUNS' }}</span><div class="dash-board-actions"><button type="button" :class="{active:leaderboardScope==='daily'}" @click="loadDailyLeaderboard('daily')">DAILY</button><button type="button" :class="{active:leaderboardScope==='all-time'}" @click="loadDailyLeaderboard('all-time')">ALL-TIME</button><button type="button" @click="loadDailyLeaderboard(leaderboardScope)">REFRESH ↻</button></div></div>
                            <h2>{{ leaderboardScope==='daily' ? 'Daily leaderboard' : 'All-time leaderboard' }}</h2>
                            <p v-if="leaderboardLoading" class="dash-muted">Loading results…</p>
                            <p v-else-if="!leaderboard.length" class="dash-muted">No scores yet for this leaderboard. Take the first jump.</p>
                            <ol v-else class="dash-leaderboard">
                                <li v-for="(row,index) in leaderboard" :key="row.id">
                                    <span class="dash-rank">{{ String(index+1).padStart(2,'0') }}</span>
                                    <img v-if="leaderboardProfiles[row.user_id]?.avatar_url" :src="leaderboardProfiles[row.user_id].avatar_url" alt="">
                                    <span class="dash-player-link"><router-link v-if="leaderboardProfiles[row.user_id]?.leaderboard_username" :to="'/player/'+encodeURIComponent(leaderboardProfiles[row.user_id].leaderboard_username)">{{ leaderboardProfiles[row.user_id].display_name || row.player_name }}</router-link><b v-else>{{ row.player_name }}</b><small>{{ row.completed_at ? new Date(row.completed_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : '' }}</small></span>
                                    <strong>{{ row.score }}<small>/700</small></strong>
                                </li>
                            </ol>
                        </article>
                    </section>

                    <section v-if="activeSection==='unlimited'" class="dash-panel dash-choice-panel">
                        <span class="dash-kicker">ENDLESS PRACTICE</span><h2>Unlimited mode</h2><p>Train with randomized prompts. No ranked daily attempt is used.</p>
                        <label class="dash-field">FOCUS CATEGORY<select v-model="selectedModeCategory"><option value="all">All six categories</option><option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
                        <label class="dash-gadget"><input type="checkbox" v-model="gadgetsEnabled"><span><b>Practice gadgets</b><small>1× first-letter hint and 1× +10 second time boost per run.</small></span></label>
                        <button class="dash-primary" type="button" @click="startUnlimited">START UNLIMITED RUN →</button>
                    </section>

                    <section v-if="activeSection==='packs'" class="dash-packs-section">
                        <div class="dash-section-title"><div><span class="dash-kicker">6 CATEGORIES · 18 PACKS</span><h2>Choose a pack</h2><p>Seven questions per set. Replay to beat your personal best.</p></div></div>
                        <div v-for="category in categories" :key="category.id" class="dash-pack-category">
                            <div class="dash-category-heading"><span>{{ category.icon }}</span><div><h3>{{ category.name }}</h3><small>{{ category.description }}</small></div></div>
                            <div class="dash-pack-grid">
                                <button v-for="pack in packs.filter(p=>p.category===category.id)" :key="pack.id" class="dash-pack-card" type="button" @click="startPack(pack)">
                                    <span class="dash-kicker">{{ pack.id.toUpperCase() }} · 07 QUESTIONS</span><strong>{{ pack.name }}</strong><small>{{ pack.description }}</small><small v-if="packBest(pack.id)!==null">PERSONAL BEST · {{ packBest(pack.id) }}/700</small><i>START PACK ↗</i>
                                </button>
                            </div>
                        </div>
                    </section>

                    <section v-if="activeSection==='archive'" class="dash-panel dash-choice-panel">
                        <span class="dash-kicker">14 PREVIOUS DAILY RUNS</span><h2>Replay past daily runs</h2><p>Play the same date-specific seven prompts from the previous 14 days. Each archive date can be replayed once per player.</p>
                        <div class="dash-archive-grid">
                            <button v-for="item in archiveList" :key="item.day" type="button" :disabled="item.index===0" @click="startArchive(item.day)">
                                <small>{{ item.label }}</small><strong>{{ formatDate(item.day) }}</strong><span>{{ item.index===0 ? 'TODAY · DAILY TAB' : 'PLAY ARCHIVE →' }}</span>
                            </button>
                        </div>
                    </section>

                    <section v-if="activeSection==='versus'" class="dash-panel dash-choice-panel">
                        <span class="dash-kicker">MULTIPLAYER DUELS</span><h2>1v1 Battle rooms</h2><p>Share a room link. Every player receives the same seven prompts and joins a live room podium. Rooms last 14 days.</p>
                        <div class="dash-versus-form">
                            <label class="dash-field">YOUR NICKNAME<input v-model="nameDraft" maxlength="32" :placeholder="playerName"></label>
                            <label class="dash-field">FORMAT<select v-model="roomFormat"><option value="classic">Classic · 30 seconds</option><option value="blitz">Speed Blitz · 15 seconds</option></select></label>
                            <button class="dash-primary" type="button" @click="createRoomWithName" :disabled="busy">CREATE BATTLE ROOM →</button>
                        </div>
                        <div v-if="roomCode" class="dash-room-card">
                            <div class="dash-panel-head"><span class="dash-kicker">BATTLE ROOM</span><strong>{{ roomCode }}</strong></div>
                            <div class="dash-room-share"><input :value="roomShareUrl" readonly aria-label="Room invite link"><button type="button" @click="copyRoomLink">{{ copied || 'COPY INVITE' }}</button></div>
                            <button type="button" class="dash-primary" @click="beginRoom">START RUN →</button>
                            <h3>Room podium</h3><p v-if="!roomScores.length" class="dash-muted">No players have finished a run yet.</p>
                            <ol v-else class="dash-leaderboard"><li v-for="(row,i) in roomScores" :key="row.id"><span class="dash-rank">{{ i+1 }}</span><img v-if="leaderboardProfiles[row.user_id]?.avatar_url" :src="leaderboardProfiles[row.user_id].avatar_url" alt=""><span class="dash-player-link"><router-link v-if="leaderboardProfiles[row.user_id]?.leaderboard_username" :to="'/player/'+encodeURIComponent(leaderboardProfiles[row.user_id].leaderboard_username)">{{ leaderboardProfiles[row.user_id].display_name || row.player_name }}</router-link><b v-else>{{ row.player_name }}</b></span><strong>{{ row.score }}<small>/700</small></strong></li></ol>
                        </div>
                    </section>

                    <section v-if="activeSection==='answers'" class="dash-panel dash-explorer-panel">
                        <div class="dash-panel-head"><div><span class="dash-kicker">LOOKUP TOOL</span><h2>Answer explorer</h2></div><label class="dash-spoiler"><input type="checkbox" v-model="explorerSpoilerGuard"> HIDE TODAY’S PROMPTS</label></div>
                        <p>Search the curated SNALIST answer bank and compare rarity tiers. Daily prompt spoilers are hidden by default.</p>
                        <div class="dash-explorer-controls"><input v-model="explorerSearch" type="search" placeholder="Search a level, creator, song, or abbreviation…"><select v-model="explorerCategory"><option value="all">All categories</option><option v-for="category in categories" :value="category.id">{{ category.name }}</option></select><select v-model="explorerTier"><option value="all">All tiers</option><option v-for="tier in tiers" :value="String(tier.points)">{{ tier.points }} pts · {{ tier.name }}</option></select><button type="button" @click="copyAnswerExplorer">COPY RESULTS</button></div>
                        <div class="dash-explorer-table"><div v-for="row in explorerRows" :key="row.questionId+'-'+row.name" class="dash-explorer-row"><span class="dash-explorer-category">{{ row.category.short }}</span><span><b>{{ row.name }}</b><small>{{ row.question }} · {{ communityPercentFor(row.questionId,row.name) }}</small></span><strong :class="'tier-'+row.points">{{ row.points }}<small>PTS</small></strong><button type="button" @click="practiceCategory(row.category.id)">PRACTICE →</button></div></div>
                        <p class="dash-muted">{{ explorerRows.length }} matching answer entries · {{ questionsCount }} prompts · curated starter bank</p>
                    </section>

                    <section class="dash-bottom-info">
                        <div><span class="dash-kicker">SCORE TIERS</span><div class="dash-tier-strip"><span v-for="tier in tiers" :key="tier.points" :class="'tier-'+tier.points"><b>{{ tier.points }}</b><small>{{ tier.name }}</small></span></div></div>
                        <small>Each point adds 10 meters. Rarity measures how uncommon a pick is, not level difficulty. Once a prompt has 25 SNALIST picks, tiers are calculated from its observed answer distribution; before that, curated starter tiers are used. This is SNALIST community data, not Dashillion's proprietary percentages. {{ communityResponseCount.toLocaleString() }} total accepted picks recorded.</small>
                    </section>
                </template>

                <template v-else-if="view==='game'">
                    <div class="dash-game-top">
                        <div><span class="dash-kicker">{{ modeTitle.toUpperCase() }} · {{ challengeKey }}</span><h1>SECTOR {{ String(questionIndex+1).padStart(2,'0') }} <small>/ 07</small></h1></div>
                        <div class="dash-score-box"><b>{{ scoreTotal }}</b><small>/ 700 PTS</small><span>{{ distanceMeters.toLocaleString() }} M</span></div>
                    </div>
                    <div class="dash-run-progress"><i :style="{width:progressPercent+'%'}"></i><span v-for="n in 7" :key="n" :class="{passed:n<=questionIndex,active:n===questionIndex+1}">{{ String(n).padStart(2,'0') }}</span></div>
                    <div class="dash-runway" :class="{'golden':goldenRound,'rare-streak':rareStreak>=2}">
                        <div class="dash-runway-sky"><i v-for="n in 14" :key="n" :style="{left:(n*7)+'%',top:((n*37)%76)+'%'}"></i></div>
                        <div class="dash-runway-track"><i v-for="n in 7" :key="n" :style="{left:(n*13)+'%'}"></i><span class="dash-distance-marker">{{ distanceMeters.toLocaleString() }}m</span></div>
                        <div class="dash-runway-cube" :class="{'dash-cube-jump':feedbackKind==='correct','dash-cube-gold':goldenRound}" :style="{left:'calc(3% + '+(scoreTotal/700*82)+'%)'}">◆</div>
                        <div class="dash-runway-stat"><span>{{ streakLabel }}</span><strong>{{ distanceMeters.toLocaleString() }} M</strong></div>
                    </div>
                    <section class="dash-question-panel">
                        <div class="dash-question-head"><span class="dash-category-chip">{{ currentCategory.icon }} {{ currentCategory.short }}</span><span class="dash-timer" :class="{danger:remainingTime<=5}">{{ formattedTimer }} SEC</span></div>
                        <div class="dash-timer-bar"><i :class="{danger:remainingTime<=5}" :style="{width:timerPercent+'%'}"></i></div>
                        <h2>{{ currentQuestion?.prompt }}</h2>
                        <p class="dash-question-help">{{ answeredCurrent && answers[questionIndex]?.timeout ? 'The timer ran out. Try this question again or continue.' : 'Think beyond the obvious. One valid answer locks this sector.' }}</p>
                        <form class="dash-answer-form" @submit.prevent="submitAnswer">
                            <input v-model="currentInput" type="text" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="answeredCurrent" :placeholder="answeredCurrent ? 'Question completed' : 'Start typing…'" aria-label="Your Geometry Dash answer">
                            <button class="dash-primary" type="submit" :disabled="answeredCurrent || !currentInput.trim()">SEND ↗</button>
                        </form>
                        <div v-if="feedback" class="dash-feedback" :class="feedbackKind" role="status">
                            <span>{{ feedback }}</span><button v-if="suggestion" type="button" @click="confirmSuggestion">USE {{ suggestion.name.toUpperCase() }} ↗</button>
                        </div>
                        <div v-if="firstLetterHint" class="dash-hint-reveal">FIRST LETTERS: <strong>{{ firstLetterHint }}</strong></div>
                        <div class="dash-game-actions">
                            <button type="button" @click="useHint" :disabled="!canUseHint">💡 HINT ({{ hintUsed ? 0 : 1 }})</button>
                            <button type="button" @click="useTimeBoost" :disabled="!canUseBoost">⏱ +10S ({{ boostUsed ? 0 : 1 }})</button>
                            <span></span>
                            <button type="button" @click="skipQuestion(false)" :disabled="answeredCurrent">SKIP ↵</button>
                        </div>
                        <div v-if="answeredCurrent" class="dash-next-actions">
                            <button v-if="answers[questionIndex]?.timeout" type="button" class="dash-secondary dash-retry" @click="retryQuestion">↻ TRY AGAIN</button>
                            <button type="button" class="dash-primary dash-next" @click="nextQuestion">{{ questionIndex===6 ? 'VIEW RESULTS →' : 'NEXT SECTOR →' }}</button>
                        </div>
                    </section>
                </template>

                <template v-else-if="view==='results'">
                    <section class="dash-results-hero">
                        <span class="dash-kicker">{{ modeTitle.toUpperCase() }} · RUN COMPLETE</span>
                        <h1>{{ scoreTotal }}<small> / 700</small></h1>
                        <h2>{{ (scoreTotal*10).toLocaleString() }} METERS JUMPED</h2>
                        <div class="dash-result-track"><i :style="{width:(scoreTotal/700*100)+'%'}"></i><span>0 M</span><b>7,000 M</b></div>
                        <div class="dash-result-emojis">{{ resultsEmoji }}</div>
                        <div v-if="beatTarget" class="dash-beat-target">{{ scoreTotal>=beatTarget ? 'YOU BEAT THE TARGET BY ' + (scoreTotal-beatTarget) : 'TARGET MISSED BY ' + (beatTarget-scoreTotal) }} PTS · TARGET {{ beatTarget }}/700</div><div class="dash-results-actions"><button class="dash-primary" type="button" @click="shareResult">{{ copied || 'COPY RESULT' }}</button><button class="dash-secondary" type="button" @click="shareBeatChallenge">CHALLENGE A FRIEND</button><button class="dash-secondary" type="button" @click="shareToX">POST TO X</button><button class="dash-secondary" type="button" @click="shareToReddit">POST TO REDDIT</button><button class="dash-secondary" type="button" @click="activeSection='answers';view='home'">ANSWER EXPLORER</button><button class="dash-secondary" type="button" @click="oneClickDuel">1-CLICK 1V1</button><button class="dash-secondary" type="button" @click="saveScoreCard">SAVE PNG CARD</button></div>
                    </section>
                    <section class="dash-panel dash-breakdown">
                        <div class="dash-panel-head"><div><span class="dash-kicker">YOUR ANSWERS</span><h2>Run breakdown</h2></div><strong>{{ scoreTotal }}/700</strong></div>
                        <div v-for="(result,index) in answers" :key="runPromptIds[index]" class="dash-breakdown-row">
                            <span class="dash-breakdown-index">{{ String(index+1).padStart(2,'0') }}</span>
                            <div><strong>{{ result?.answer || 'Skipped / timed out' }}</strong><small>{{ getQuestion(runPromptIds[index])?.prompt }}</small></div>
                            <span v-if="result?.points" :class="'tier-'+result.points">{{ result.tier }}</span><b>{{ result?.points || 0 }}<small>PTS</small></b>
                        </div>
                        <div class="dash-tier-summary"><template v-for="tier in tierBreakdown" :key="tier.points"><span v-if="tier.count"><b>{{ tier.count }}×</b><small>{{ tier.points }} PTS</small></span></template></div>
                    </section>
                    <section v-if="mode==='versus'" class="dash-panel"><span class="dash-kicker">LIVE ROOM</span><h2>Battle podium · {{ roomCode }}</h2><ol class="dash-leaderboard"><li v-for="(row,index) in roomScores" :key="row.id"><span class="dash-rank">{{ index+1 }}</span><img v-if="leaderboardProfiles[row.user_id]?.avatar_url" :src="leaderboardProfiles[row.user_id].avatar_url" alt=""><span class="dash-player-link"><router-link v-if="leaderboardProfiles[row.user_id]?.leaderboard_username" :to="'/player/'+encodeURIComponent(leaderboardProfiles[row.user_id].leaderboard_username)">{{ leaderboardProfiles[row.user_id].display_name || row.player_name }}</router-link><b v-else>{{ row.player_name }}</b></span><strong>{{ row.score }}/700</strong></li></ol></section>
                    <div class="dash-bottom-buttons"><button class="dash-primary" type="button" @click="restartRun">PLAY AGAIN / REMATCH →</button><button class="dash-secondary" type="button" @click="view='home';activeSection='daily'">BACK TO DASHILLION</button></div>
                </template>

                <footer class="dash-footer"><span>SNALIST DASHILLION · AN INDEPENDENT GD TRIVIA MODE</span><span>Not affiliated with RobTop Games or Dashillion.</span><span>{{ questionsCount }} curated prompts · {{ answerCount }} accepted answer entries</span></footer>
            </section>
        </main>
    `,
};