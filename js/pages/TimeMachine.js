import { supabase } from '../supabase.js?v=snagd-list-script-repair-20261130';

export default {
    data:()=>({snapshots:[],selectedDate:'',loading:true,error:''}),
    computed:{
        selectedSnapshot(){return this.snapshots.find(snapshot=>snapshot.snapshot_date===this.selectedDate)||null;},
        snapshotLevels(){return this.selectedSnapshot?.levels||[];},
    },
    async mounted(){
        try{
            const {data,error}=await supabase.from('snagd_list_snapshots').select('snapshot_date,snapshot_at,level_count,levels').order('snapshot_at',{ascending:false});
            if(error) throw error;
            this.snapshots=data||[];
            this.selectedDate=this.snapshots[0]?.snapshot_date||'';
        }catch(error){this.error=error.message||'Historical snapshots are not available.';}
        finally{this.loading=false;}
    },
    template:`
        <main class="qol-page"><section class="qol-shell">
            <div class="qol-heading"><div><span class="qol-eyebrow">LIST ARCHIVE</span><h1>SNALIST Time Machine</h1><p>Explore saved versions of the list and revisit past placements.</p></div><span class="qol-pill">{{ snapshots.length }} SNAPSHOTS</span></div>
            <label class="qol-date-select">Snapshot date<select v-model="selectedDate"><option v-for="snapshot in snapshots" :key="snapshot.snapshot_date" :value="snapshot.snapshot_date">{{ new Date(snapshot.snapshot_date+'T12:00:00').toLocaleDateString() }} · {{ snapshot.level_count }} levels</option></select></label>
            <p v-if="loading" class="qol-muted">Loading list history...</p><p v-else-if="error" class="qol-error">{{ error }}</p>
            <div v-else-if="!selectedSnapshot" class="qol-empty"><strong>No snapshots yet.</strong><p>The first snapshot is captured automatically the next time a list administrator opens the dashboard. New snapshots are refreshed when the public order is saved.</p></div>
            <template v-else>
                <div class="qol-section-heading"><h2>{{ new Date(selectedSnapshot.snapshot_date+'T12:00:00').toLocaleDateString() }}</h2><span>{{ snapshotLevels.length }} saved placements</span></div>
                <div class="qol-table-wrap"><table class="qol-table"><thead><tr><th>Rank then</th><th>Level</th><th>AREDL</th><th>IDL</th><th>Victors</th></tr></thead><tbody>
                    <tr v-for="level in snapshotLevels" :key="level.path"><td class="qol-number">#{{ level.rank }}</td><td><router-link :to="'/level/'+level.path">{{ level.name }}</router-link></td><td>{{ level.aredlRank?'#'+level.aredlRank:'—' }}</td><td>{{ level.idlRank?'#'+level.idlRank:'—' }}</td><td>{{ level.victors ?? '—' }}</td></tr>
                </tbody></table></div>
            </template>
            <p class="qol-footnote">Snapshots preserve the saved SNALIST order at the time they were captured. Dates before the snapshot system was introduced cannot be reconstructed automatically.</p>
        </section></main>
    `,
};