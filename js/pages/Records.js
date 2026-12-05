import { fetchList } from '../content.js?v=global-player-identities-20261204';
import { countryFlagUrl, countryName } from '../countries.js?v=country-ownership-display-fix-20261203';

const norm=value=>String(value||'').toLowerCase();

export default {
    data:()=>({records:[],query:'',progressFilter:'all',sortKey:'rank',loading:true,error:''}),
    computed:{
        visibleRecords(){
            const q=norm(this.query);
            return this.records.filter(item=>{
                const match=!q||[item.user,item.levelName].some(value=>norm(value).includes(q));
                const progress=this.progressFilter==='all'||(this.progressFilter==='victories'?item.percent>=100:item.percent<100);
                return match&&progress;
            }).sort((a,b)=>{
                if(this.sortKey==='player') return a.user.localeCompare(b.user);
                if(this.sortKey==='percent') return b.percent-a.percent||a.rank-b.rank;
                return a.rank-b.rank||b.percent-a.percent;
            });
        },
    },
    async mounted(){
        try{
            const list=await fetchList(); if(!list) throw new Error('Could not load the level list.');
            this.records=list.flatMap(([level],index)=>(level?.records||[]).map(record=>({
                user:String(record.user||'Unknown'),displayName:record.displayName||record.user||'Unknown',avatarUrl:record.avatarUrl||'',avatarDecorationUrl:record.avatarDecorationUrl||'',countryCode:record.countryCode||'',levelName:level.name,levelKey:level.path,rank:index+1,
                percent:Number(record.percent)||0,link:record.link||'',createdAt:record.createdAt||null,
            })));
        }catch(error){this.error=error.message||'Could not load records.';}
        finally{this.loading=false;}
    },
    methods:{ countryFlagUrl, countryName },
    template:`
        <main class="qol-page"><section class="qol-shell">
            <div class="qol-heading"><div><span class="qol-eyebrow">COMMUNITY RECORDS</span><h1>Record browser</h1><p>Search every currently listed completion and progress record.</p></div><span class="qol-pill">{{ records.length }} RECORDS</span></div>
            <div class="qol-filter-bar">
                <label class="qol-search"><svg class="level-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><input v-model.trim="query" type="search" placeholder="Search players or levels..."></label>
                <label>Record type<select v-model="progressFilter"><option value="all">All records</option><option value="victories">Victories only</option><option value="progress">Progress only</option></select></label>
                <label>Sort by<select v-model="sortKey"><option value="rank">Level placement</option><option value="percent">Progress</option><option value="player">Player</option></select></label>
            </div>
            <p v-if="loading" class="qol-muted">Collecting public records...</p><p v-else-if="error" class="qol-error">{{ error }}</p><p v-else-if="!visibleRecords.length" class="qol-muted">No records match those filters.</p>
            <div v-else class="qol-table-wrap"><table class="qol-table"><thead><tr><th>Player</th><th>Level</th><th>Placement</th><th>Progress</th><th>Submitted</th><th>Proof</th></tr></thead>
                <tbody><tr v-for="(record,index) in visibleRecords" :key="record.levelKey+'-'+record.user+'-'+record.percent+'-'+index">
                    <td><PlayerIdentity :username="record.user" :display-name="record.displayName" :avatar-url="record.avatarUrl" :avatar-decoration-url="record.avatarDecorationUrl" size="medium" /><img v-if="record.countryCode" class="country-flag-image" :src="countryFlagUrl(record.countryCode)" :alt="countryName(record.countryCode)" :title="countryName(record.countryCode)"></td>
                    <td><router-link :to="'/level/'+record.levelKey">{{ record.levelName }}</router-link></td>
                    <td class="qol-number">#{{ record.rank }}</td><td>{{ record.percent }}%</td>
                    <td>{{ record.createdAt?new Date(record.createdAt).toLocaleDateString():'—' }}</td>
                    <td><a v-if="record.link" :href="record.link" target="_blank" rel="noopener">Watch ↗</a><span v-else>—</span></td>
                </tr></tbody>
            </table></div>
        </section></main>
    `,
};
