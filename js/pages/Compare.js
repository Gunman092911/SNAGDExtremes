import { fetchList } from '../content.js?v=editable-player-display-name-20261203';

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
            const [rawList, aredlResult, idlResult] = await Promise.all([
                fetchList(),
                fetch('https://api.aredl.net/v2/api/aredl/levels', { headers: { Accept: 'application/json' } })
                    .then(response => response.ok ? response.json() : Promise.reject(new Error('AREDL returned ' + response.status)))
                    .catch(error => { console.warn('Comparison AREDL data unavailable:', error); return null; }),
                fetch('./data/idl-levels.json', { cache: 'no-cache' })
                    .then(response => response.ok ? response.json() : Promise.reject(new Error('IDL snapshot unavailable')))
                    .catch(() => fetch('https://insanedemonlist.com/api/levels', { headers: { Accept: 'application/json' }, cache: 'no-cache' })
                        .then(response => response.ok ? response.json() : Promise.reject(new Error('IDL returned ' + response.status)))
                        .catch(error => { console.warn('Comparison IDL data unavailable:', error); return null; })),
            ]);
            if(!rawList) throw new Error('Could not load levels.');
            const arrayFrom = payload => Array.isArray(payload) ? payload : (payload?.data || payload?.levels || payload?.items || payload?.results || []);
            const normalize = value => String(value || '').toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[^a-z0-9]/g,'');
            const aredlById = new Map(), aredlByName = new Map(), idlByName = new Map();
            for(const item of arrayFrom(aredlResult)){
                const id=item.level_id ?? item.gd_level_id ?? item.gd_id ?? item.levelId ?? item.id;
                const rank=Number(item.position ?? item.rank ?? item.placement);
                if(!Number.isFinite(rank)||rank<=0) continue;
                if(id!==null && id!==undefined) aredlById.set(String(id),rank);
                const name=normalize(item.name ?? item.title ?? item.level_name);
                if(name) aredlByName.set(name,rank);
            }
            for(const item of arrayFrom(idlResult)){
                const rank=Number(item.position ?? item.rank ?? item.placement);
                const name=normalize(item.name ?? item.title ?? item.level_name);
                if(name && Number.isFinite(rank) && rank>0) idlByName.set(name,rank);
            }
            this.list=rawList.filter(([level])=>!!level).map(([level,error])=>{
                const aredlRank=aredlById.get(String(level.id)) ?? aredlByName.get(normalize(level.name)) ?? null;
                const idlRank=idlByName.get(normalize(level.name)) ?? null;
                return [{...level,aredlRank,idlRank,idlTier:idlRank===null?null:idlRank<=75?'Main':idlRank<=150?'Extended':'Legacy'},error];
            });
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