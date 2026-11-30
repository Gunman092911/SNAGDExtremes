import { fetchList } from '../content.js?v=snalist-qol-20261129';

export default {
    data: () => ({ list: [], firstKey: '', secondKey: '', loading: true, error: '', copied: false }),
    computed: {
        first() { return this.list.find(([level]) => level?.path === this.firstKey)?.[0] || null; },
        second() { return this.list.find(([level]) => level?.path === this.secondKey)?.[0] || null; },
        firstRank() { return this.list.findIndex(([level]) => level?.path === this.firstKey) + 1; },
        secondRank() { return this.list.findIndex(([level]) => level?.path === this.secondKey) + 1; },
        comparisons() {
            const a=this.first,b=this.second;
            if(!a||!b) return [];
            return [
                {label:'SNALIST placement',a:'#'+this.firstRank,b:'#'+this.secondRank},
                {label:'AREDL placement',a:a.path==='aquaticauroras'?'free demon':(a.aredlRank?'#'+a.aredlRank:'—'),b:b.path==='aquaticauroras'?'free demon':(b.aredlRank?'#'+b.aredlRank:'—')},
                {label:'IDL placement',a:a.idlRank?'#'+a.idlRank:'—',b:b.idlRank?'#'+b.idlRank:'—'},
                {label:'Total records',a:(a.records||[]).length,b:(b.records||[]).length},
                {label:'Victors',a:(a.records||[]).filter(r=>Number(r.percent)>=100).length,b:(b.records||[]).filter(r=>Number(r.percent)>=100).length},
                {label:'Progress records',a:(a.records||[]).filter(r=>Number(r.percent)<100).length,b:(b.records||[]).filter(r=>Number(r.percent)<100).length},
            ];
        },
    },
    async mounted() {
        try {
            const list=await fetchList(); if(!list) throw new Error('Could not load levels.');
            this.list=list.filter(([level])=>!!level);
            this.firstKey=this.$route.query.first || this.list[0]?.[0]?.path || '';
            this.secondKey=this.$route.query.second || this.list[1]?.[0]?.path || this.firstKey;
        } catch(error) { this.error=error.message || 'Could not load comparison data.'; }
        finally { this.loading=false; }
    },
    methods: {
        updateUrl() { this.$router.replace({query:{first:this.firstKey,second:this.secondKey}}); },
        async copyCompareLink() {
            try {
                if (!navigator.clipboard?.writeText) throw new Error('Clipboard is unavailable');
                await navigator.clipboard.writeText(window.location.href);
                this.copied = true;
            } catch { this.error = 'Could not copy automatically. You can copy the page URL from your address bar.'; }
        },
    },
    template: `
        <main class="qol-page"><section class="qol-shell">
            <div class="qol-heading"><div><span class="qol-eyebrow">LIST TOOLS</span><h1>Compare levels</h1><p>Compare placements and public record totals side by side.</p></div><button class="qol-button" @click="copyCompareLink">{{ copied ? 'Link copied' : 'Copy comparison link' }}</button></div>
            <p v-if="loading" class="qol-muted">Loading levels...</p><p v-else-if="error" class="qol-error">{{ error }}</p>
            <template v-else>
                <div class="qol-compare-selects">
                    <label>First level<select v-model="firstKey" @change="updateUrl"><option v-for="[level] in list" :key="level.path" :value="level.path">{{ level.name }}</option></select></label>
                    <span class="qol-vs">VS</span>
                    <label>Second level<select v-model="secondKey" @change="updateUrl"><option v-for="[level] in list" :key="level.path" :value="level.path">{{ level.name }}</option></select></label>
                </div>
                <div v-if="first && second" class="qol-compare-grid">
                    <router-link class="qol-compare-title" :to="'/level/'+first.path"><strong>{{ first.name }}</strong><small>SNALIST #{{ firstRank }}</small></router-link>
                    <div class="qol-compare-labels"><span v-for="row in comparisons" :key="row.label">{{ row.label }}</span></div>
                    <div class="qol-compare-values"><span v-for="row in comparisons" :key="row.label">{{ row.a }}</span></div>
                    <div class="qol-compare-values"><span v-for="row in comparisons" :key="row.label">{{ row.b }}</span></div>
                    <router-link class="qol-compare-title" :to="'/level/'+second.path"><strong>{{ second.name }}</strong><small>SNALIST #{{ secondRank }}</small></router-link>
                </div>
            </template>
        </section></main>
    `,
};