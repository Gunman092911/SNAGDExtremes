import { supabase } from '../supabase.js?v=snagd-list-script-repair-20261130';
import { fetchPlayerProfiles } from '../content.js?v=global-player-identities-20261204';

export default {
    data:()=>({events:[],loading:true,error:''}),
    async mounted(){
        try{
            const [history,submissions]=await Promise.all([
                supabase.from('snagd_placement_history').select('id,level_key,level_name,event_type,previous_rank,new_rank,reason,changed_at').order('changed_at',{ascending:false}).limit(80),
                supabase.from('snagd_submissions').select('id,username,level_key,level_name,percent,reviewed_at,created_at').eq('status','approved').order('reviewed_at',{ascending:false}).limit(50),
            ]);
            if(history.error) throw history.error;
            if(submissions.error && submissions.error.code!=='42P01') console.warn('Approved record activity could not be loaded:',submissions.error.message);
            const changes=(history.data||[]).map(item=>({
                id:'placement-'+item.id,date:item.changed_at,kind:'placement',levelKey:item.level_key,levelName:item.level_name,
                title:item.event_type==='added'?'Level added':item.event_type==='removed'?'Level removed':'Placement updated',
                detail:item.event_type==='removed'?'Removed from #'+(item.previous_rank??'?'):item.previous_rank==null?'Added at #'+(item.new_rank??'?'):'#'+item.previous_rank+' → #'+item.new_rank,
                reason:item.reason,
            }));
            const { byName } = await fetchPlayerProfiles();
            const records=(submissions.data||[]).map(item=>({
                id:'record-'+item.id,date:item.reviewed_at||item.created_at,kind:'record',levelKey:item.level_key,levelName:item.level_name,
                title:'Record accepted',username:item.username,playerProfile:byName.get(String(item.username||'').trim().toLowerCase())||null,detail:item.percent+'%',
            }));
            this.events=[...changes,...records].sort((a,b)=>new Date(b.date)-new Date(a.date));
        }catch(error){this.error=error.message||'Could not load public activity.';}
        finally{this.loading=false;}
    },
    methods:{formatDate(value){return value?new Date(value).toLocaleString():'Date unavailable';}},
    template:`
        <main class="qol-page"><section class="qol-shell">
            <div class="qol-heading"><div><span class="qol-eyebrow">WHAT'S NEW</span><h1>SNALIST Changelog</h1><p>Recent placements, level changes, and approved records.</p></div><span class="qol-pill">{{ events.length }} EVENTS</span></div>
            <p v-if="loading" class="qol-muted">Loading list activity...</p><p v-else-if="error" class="qol-error">{{ error }}</p><p v-else-if="!events.length" class="qol-muted">No public changes have been recorded yet.</p>
            <ol v-else class="qol-activity-list"><li v-for="event in events" :key="event.id">
                <span class="qol-activity-dot" :class="event.kind"></span><div><div class="qol-activity-meta"><strong>{{ event.title }}</strong><time>{{ formatDate(event.date) }}</time></div>
                <p><router-link :to="'/level/'+event.levelKey">{{ event.levelName }}</router-link> · <PlayerIdentity v-if="event.username" :username="event.username" :profile="event.playerProfile" size="small" /> {{ event.detail }}</p><small v-if="event.reason">{{ event.reason }}</small></div>
            </li></ol>
        </section></main>
    `,
};