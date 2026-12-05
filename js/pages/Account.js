// Public display names are user-editable; leaderboard_username preserves the approved record identity.
import { supabase } from '../supabase.js?v=snagd-list-script-repair-20261130';
import { fetchPlayerProfiles } from '../content.js?v=global-player-identities-20261204';
import { COUNTRIES, countryFlagUrl, countryName } from '../countries.js?v=player-ui-flight-20261203';

export default {
    data:()=>({
        user:null,displayName:'',leaderboardUsername:'',avatarUrl:'',bannerUrl:'',avatarDecorationUrl:'',bio:'',countryCode:'',countries:COUNTRIES,submissions:[],submissionChannel:null,signup:null,requestedPlayerName:'',
        avatarPreview:'',avatarImage:null,cropSize:192,avatarZoom:1,avatarOffset:{x:0,y:0},avatarDrag:null,
        loading:true,busy:false,error:'',message:'',notification:'',
    }),
    computed:{playerProfileUrl(){return this.displayName?'/player/'+encodeURIComponent(this.displayName):'';}},
    watch:{avatarZoom(){this.clampAvatarOffset();}},
    async mounted(){
        const {data}=await supabase.auth.getSession();
        if(data.session) await this.loadAccount(data.session.user);
        this.loading=false;
    },
    beforeUnmount(){
        if(this.submissionChannel) supabase.removeChannel(this.submissionChannel);
        this.submissionChannel=null;
        if(this.avatarPreview) URL.revokeObjectURL(this.avatarPreview);
    },
    methods:{
        chooseAvatar(file){
            if(!file)return;
            if(!['image/jpeg','image/png','image/webp'].includes(file.type)){this.error='Choose a JPG, PNG, or WebP image.';return;}
            if(file.size>10*1024*1024){this.error='Choose an image smaller than 10 MB.';return;}
            this.error='';
            const url=URL.createObjectURL(file),image=new Image();
            image.onload=()=>{if(this.avatarPreview)URL.revokeObjectURL(this.avatarPreview);this.avatarPreview=url;this.avatarImage=image;this.avatarZoom=1;this.avatarOffset={x:0,y:0};};
            image.onerror=()=>{URL.revokeObjectURL(url);this.error='That image could not be opened.';};
            image.src=url;
        },
        onAvatarDrop(event){event.preventDefault();this.chooseAvatar(event.dataTransfer?.files?.[0]);},
        cropPreviewStyle(){
            if(!this.avatarImage)return {};
            const size=this.cropSize;
            const scale=Math.max(size/this.avatarImage.naturalWidth,size/this.avatarImage.naturalHeight)*this.avatarZoom;
            return {width:(this.avatarImage.naturalWidth*scale)+'px',height:(this.avatarImage.naturalHeight*scale)+'px',transform:'translate(calc(-50% + '+this.avatarOffset.x+'px), calc(-50% + '+this.avatarOffset.y+'px))'};
        },
        clampAvatarOffset(){
            if(!this.avatarImage)return;
            const size=this.cropSize;
            const scale=Math.max(size/this.avatarImage.naturalWidth,size/this.avatarImage.naturalHeight)*this.avatarZoom;
            const maxX=Math.max(0,(this.avatarImage.naturalWidth*scale-size)/2);
            const maxY=Math.max(0,(this.avatarImage.naturalHeight*scale-size)/2);
            this.avatarOffset={x:Math.max(-maxX,Math.min(maxX,this.avatarOffset.x)),y:Math.max(-maxY,Math.min(maxY,this.avatarOffset.y))};
        },
        startAvatarDrag(event){
            if(!this.avatarImage)return;
            event.preventDefault();
            this.avatarDrag={x:event.clientX,y:event.clientY,offsetX:this.avatarOffset.x,offsetY:this.avatarOffset.y};
            event.currentTarget.setPointerCapture(event.pointerId);
        },
        moveAvatarDrag(event){
            if(!this.avatarDrag||!this.avatarImage)return;
            this.avatarOffset={x:this.avatarDrag.offsetX+event.clientX-this.avatarDrag.x,y:this.avatarDrag.offsetY+event.clientY-this.avatarDrag.y};
            this.clampAvatarOffset();
        },
        endAvatarDrag(){this.avatarDrag=null;},
        async uploadAvatar(){
            if(!this.user||!this.avatarImage)return;
            this.busy=true;this.error='';this.message='';
            try{
                const size=512,cropSize=this.cropSize,scale=Math.max(cropSize/this.avatarImage.naturalWidth,cropSize/this.avatarImage.naturalHeight)*this.avatarZoom,canvas=document.createElement('canvas');
                canvas.width=size;canvas.height=size;
                const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.scale(size/cropSize,size/cropSize);
                ctx.drawImage(this.avatarImage,(cropSize-this.avatarImage.naturalWidth*scale)/2+this.avatarOffset.x,(cropSize-this.avatarImage.naturalHeight*scale)/2+this.avatarOffset.y,this.avatarImage.naturalWidth*scale,this.avatarImage.naturalHeight*scale);
                const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('Could not crop that image.')),'image/jpeg',.9));
                const path=this.user.id+'/avatar.jpg';
                const {error}=await supabase.storage.from('snagd-avatars').upload(path,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'3600'});
                if(error)throw error;
                this.avatarUrl=supabase.storage.from('snagd-avatars').getPublicUrl(path).data.publicUrl+'?v='+Date.now();
                await this.saveProfile();
                if(!this.error)this.message='Your cropped profile picture has been saved.';
            }catch(error){this.error=error.message||'Could not upload your profile picture.';}
            finally{this.busy=false;}
        },
        async uploadProfileArt(kind,file){
            if(!this.user||!file)return;
            if(!['image/png','image/jpeg','image/webp'].includes(file.type)){this.error='Choose a PNG, JPG, or WebP image.';return;}
            if(file.size>2*1024*1024){this.error='Choose an image smaller than 2 MB.';return;}
            this.busy=true;this.error='';this.message='';
            try{
                const extension=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';
                const path=this.user.id+'/'+kind+'.'+extension;
                const bucket=supabase.storage.from('snagd-avatars');
                const {error}=await bucket.upload(path,file,{upsert:true,contentType:file.type,cacheControl:'3600'});
                if(error)throw error;
                const url=bucket.getPublicUrl(path).data.publicUrl+'?v='+Date.now();
                if(kind==='banner')this.bannerUrl=url;else this.avatarDecorationUrl=url;
                await this.saveProfile();
                if(!this.error)this.message=kind==='banner'?'Your profile banner has been saved.':'Your avatar decoration has been saved.';
            }catch(error){this.error=error.message||'Could not upload profile artwork.';}
            finally{this.busy=false;}
        },
        async loadAccount(user){
            this.user=user;
            const [profile,submissions,signup]=await Promise.all([
                supabase.from('snagd_user_profiles').select('display_name,leaderboard_username,avatar_url,bio,country_code,banner_url,avatar_decoration_url').eq('user_id',user.id).maybeSingle(),
                supabase.from('snagd_submissions').select('id,username,level_name,percent,status,reviewer_notes,response_notes,response_proof_url,responded_at,created_at,reviewed_at,requested_changes_at,proof_url').eq('user_id',user.id).order('created_at',{ascending:false}),
                supabase.from('snagd_player_signups').select('discord_user_id,discord_username,discord_global_name,requested_player_name,linked_player_name,status,created_at,reviewed_at').eq('user_id',user.id).maybeSingle(),
            ]);
            if(profile.error) this.error=profile.error.message;
            if(signup.error) this.error=signup.error.message;
            this.signup=signup.data||null;
            this.requestedPlayerName=this.signup?.requested_player_name||'';
            this.leaderboardUsername=profile.data?.leaderboard_username||this.signup?.linked_player_name||'';
            this.displayName=profile.data?.display_name||this.signup?.linked_player_name||user.user_metadata?.custom_claims?.global_name||user.user_metadata?.global_name||user.user_metadata?.full_name||user.user_metadata?.name||'Discord user';
            this.avatarUrl=profile.data?.avatar_url||user.user_metadata?.avatar_url||user.user_metadata?.picture||'';
            this.bannerUrl=profile.data?.banner_url||'';
            this.avatarDecorationUrl=profile.data?.avatar_decoration_url||'';
            this.bio=profile.data?.bio||'';
            this.countryCode=profile.data?.country_code||'';
            if(this.submissionChannel) supabase.removeChannel(this.submissionChannel);
            this.submissionChannel=supabase.channel('account-submissions-'+user.id)
                .on('postgres_changes',{event:'UPDATE',schema:'public',table:'snagd_submissions',filter:'user_id=eq.'+user.id},payload=>this.handleSubmissionUpdate(payload))
                .subscribe();
            if(submissions.error) this.error=submissions.error.message;
            else {
                const { byName } = await fetchPlayerProfiles();
                this.submissions=(submissions.data||[]).map(item=>({...item,playerProfile:byName.get(String(item.username||'').trim().toLowerCase())||null}));
            }
        },
        async loginWithDiscord(){
            this.error='';this.message='';this.busy=true;
            try{
                const redirectTo=window.location.origin+window.location.pathname+'#/account';
                const {error}=await supabase.auth.signInWithOAuth({
                    provider:'discord',
                    options:{redirectTo,scopes:'identify'},
                });
                if(error)throw error;
            }catch(error){
                this.error=error.message||'Could not start Discord sign-in.';
                this.busy=false;
            }
        },
        async saveProfile(){
            if(!this.user)return;
            this.error='';this.message='';
            const name=this.displayName.trim(),avatar=this.avatarUrl.trim(),banner=this.bannerUrl.trim(),decoration=this.avatarDecorationUrl.trim(),bio=this.bio.trim(),countryCode=String(this.countryCode||'').toUpperCase();
            if(!name||name.length>32){this.error='Display name must be between 1 and 32 characters.';return;}
            if([avatar,banner,decoration].some(url=>url&&!/^https?:\/\//i.test(url))){this.error='Profile image URLs must begin with https:// or http://.';return;}
            if(bio.length>240){this.error='Biography must be 240 characters or fewer.';return;}
            if(countryCode && !COUNTRIES.some(country=>country.code===countryCode)){this.error='Choose a valid country.';return;}
            this.busy=true;
            try{
                const {error}=await supabase.from('snagd_user_profiles').upsert({
                    user_id:this.user.id,display_name:name,leaderboard_username:this.leaderboardUsername||null,avatar_url:avatar||null,banner_url:banner||null,avatar_decoration_url:decoration||null,bio,country_code:countryCode||null,updated_at:new Date().toISOString(),
                },{onConflict:'user_id'});
                if(error)throw error;
                if(this.signup && this.signup.status==='pending'){
                    const requestedName=this.requestedPlayerName.trim();
                    if(requestedName.length>32)throw new Error('Leaderboard name must be 32 characters or fewer.');
                    const {data:signupData,error:signupError}=await supabase.from('snagd_player_signups')
                        .update({requested_player_name:requestedName||null})
                        .eq('user_id',this.user.id)
                        .select('discord_user_id,discord_username,discord_global_name,requested_player_name,linked_player_name,status,created_at,reviewed_at')
                        .maybeSingle();
                    if(signupError)throw signupError;
                    if(signupData)this.signup=signupData;
                }
                this.message=this.signup?.status==='approved'?'Your profile has been saved. Your leaderboard identity remains linked.':'Your profile has been saved.';
            }catch(error){this.error=error.message||'Could not save your profile.';}
            finally{this.busy=false;}
        },
        async refreshSubmissions(){
            if(!this.user)return;
            const {data,error}=await supabase.from('snagd_submissions').select('id,username,level_name,percent,status,reviewer_notes,response_notes,response_proof_url,responded_at,created_at,reviewed_at,requested_changes_at,proof_url').eq('user_id',this.user.id).order('created_at',{ascending:false});
            if(error)this.error=error.message;else {
                const { byName } = await fetchPlayerProfiles(true);
                this.submissions=(data||[]).map(item=>({...item,playerProfile:byName.get(String(item.username||'').trim().toLowerCase())||null}));
            }
        },
        async handleSubmissionUpdate(payload){
            const changed = this.submissions.find(item => item.id === payload?.new?.id);
            const next = payload?.new || {};
            if(changed){
                if(changed.status !== next.status){
                    const labels = {
                        under_review: 'is now under consideration',
                        needs_info: 'needs additional proof or clarification',
                        approved: 'has been accepted',
                        rejected: 'has been rejected',
                    };
                    const label = labels[next.status];
                    if(label) this.notification = next.level_name + ' (' + next.percent + '%) ' + label + '.';
                } else if(next.status === 'needs_info' && next.requested_changes_at && next.requested_changes_at !== changed.requested_changes_at){
                    this.notification = 'A moderator requested more proof for ' + next.level_name + '. Check the review note below.';
                }
            }
            await this.refreshSubmissions();
        },
        async respondToRequest(item){
            if(!this.user || item.status!=='needs_info') return;
            const notes=String(item.response_notes||'').trim();
            const proof=String(item.response_proof_url||'').trim();
            if(!notes && !proof){this.error='Add a response or updated proof link before sending.';return;}
            if(proof && !/^https?:\/\//i.test(proof)){this.error='The updated proof link must begin with https:// or http://.';return;}
            this.error='';this.message='';this.busy=true;
            try{
                const {data,error}=await supabase.from('snagd_submissions').update({
                    response_notes:notes||null,
                    response_proof_url:proof||null,
                    responded_at:new Date().toISOString(),
                }).eq('id',item.id).eq('user_id',this.user.id).eq('status','needs_info').select('id').maybeSingle();
                if(error) throw error;
                if(!data) throw new Error('This request is no longer awaiting a response. Refresh your submissions.');
                this.message='Your response was sent to the list moderators.';
                await this.refreshSubmissions();
            }catch(error){this.error=error.message||'Could not send your response.';}
            finally{this.busy=false;}
        },
        async logout(){
            if(this.submissionChannel) supabase.removeChannel(this.submissionChannel);
            this.submissionChannel=null;
            await supabase.auth.signOut();this.user=null;this.signup=null;this.submissions=[];this.message='You have signed out.';
        },
        statusLabel(item){if(item.responded_at && item.status==='needs_info') return 'Response sent';const status=item.status;return status==='approved'?'Accepted':status==='rejected'?'Rejected':status==='under_review'?'Under consideration':status==='needs_info'?'More proof requested':'Pending review';},
        statusHelp(item){if(item.responded_at && item.status==='needs_info') return 'Your response is waiting for staff to review it.';const status=item.status;return status==='needs_info'?'Staff requested additional proof or clarification.':status==='under_review'?'A moderator is reviewing this submission.':status==='approved'?'This record has been accepted.':status==='rejected'?'This submission was declined.':'Waiting for a moderator to review this submission.';},
        countryFlagUrl, countryName,
        formatDate(value){return value?new Date(value).toLocaleString():'—';},
    },
    template:`
        <main class="qol-page"><section class="qol-shell">
            <div class="qol-heading"><div><span class="qol-eyebrow">YOUR SNALIST</span><h1>Account & submissions</h1><p>Manage your public player identity and keep track of record submissions.</p></div></div>
            <p v-if="loading" class="qol-muted">Checking your account...</p>
            <template v-else-if="!user">
                <div class="qol-account-auth">
                    <h2>Sign in with Discord</h2>
                    <p class="qol-muted">Use your Discord account to create or access your SNALIST player profile. This does not grant staff or admin permissions.</p>
                    <button class="qol-button" type="button" @click="loginWithDiscord" :disabled="busy">{{busy?'Connecting to Discord...':'Continue with Discord'}}</button>
                </div>
            </template>
            <template v-else>
                <div class="qol-account-card">
                    <div class="qol-profile-hero">
                        <PlayerIdentity v-if="leaderboardUsername" :username="leaderboardUsername" :display-name="displayName" :avatar-url="avatarUrl" :avatar-decoration-url="avatarDecorationUrl" size="large" />
                        <div v-else class="snagd-profile-avatar-wrap"><img v-if="avatarUrl" :src="avatarUrl" alt="" class="qol-profile-avatar"><span v-else class="qol-profile-avatar qol-avatar-fallback">{{(displayName||'S').slice(0,1).toUpperCase()}}</span><img v-if="avatarDecorationUrl" :src="avatarDecorationUrl" alt="" class="snagd-avatar-decoration"></div>
                        <div><span class="qol-eyebrow">SIGNED IN WITH DISCORD</span><h2>{{displayName||'Discord user'}} <img v-if="countryCode" class="country-flag-image" :src="countryFlagUrl(countryCode)" :alt="countryName(countryCode)" :title="countryName(countryCode)"></h2><p>{{signup?.discord_global_name||signup?.discord_username||'Discord account connected'}}</p></div>
                    </div>
                    <section class="snagd-profile-art-editor">
                        <label>Profile banner <input type="file" accept="image/png,image/jpeg,image/webp" @change="uploadProfileArt('banner',$event.target.files[0]);$event.target.value=''"><small>Wide image shown across the top of your public profile. PNG, JPG, or WebP · up to 2 MB.</small></label>
                        <div v-if="bannerUrl" class="snagd-banner-preview"><img :src="bannerUrl" alt="Current profile banner"></div>
                        <label>Avatar decoration <input type="file" accept="image/png,image/jpeg,image/webp" @change="uploadProfileArt('decoration',$event.target.files[0]);$event.target.value=''"><small>Upload a transparent overlay/frame to sit around your avatar. PNG recommended · up to 2 MB.</small></label>
                        <div v-if="avatarDecorationUrl" class="snagd-decoration-preview"><img :src="avatarDecorationUrl" alt="Current avatar decoration preview"><button class="qol-button qol-button-subtle" type="button" @click="avatarDecorationUrl='';saveProfile()" :disabled="busy">Remove decoration</button></div>
                    </section>
                    <section class="avatar-editor">
                        <label class="avatar-dropzone" @dragover.prevent @drop="onAvatarDrop">
                            <input type="file" accept="image/jpeg,image/png,image/webp" @change="chooseAvatar($event.target.files[0]); $event.target.value=''">
                            <strong>Drop a profile picture here</strong><span>or choose a JPG, PNG, or WebP image (up to 10 MB)</span>
                        </label>
                        <div v-if="avatarPreview" class="avatar-crop-tools">
                            <div class="avatar-crop-stage" @pointerdown="startAvatarDrag" @pointermove="moveAvatarDrag" @pointerup="endAvatarDrag" @pointercancel="endAvatarDrag" @lostpointercapture="endAvatarDrag">
                                <img :src="avatarPreview" :style="cropPreviewStyle()" alt="Crop preview">
                            </div>
                            <label class="avatar-zoom">Zoom <input type="range" min="1" max="3" step="0.01" v-model.number="avatarZoom"></label>
                            <button class="qol-button" type="button" @click="uploadAvatar" :disabled="busy">{{busy?'Uploading…':'Crop and save picture'}}</button>
                        </div>
                    </section>
                    <div class="qol-form">
                        <label>Public display name<input v-model.trim="displayName" maxlength="32"><small>This is the name shown on your public profile. Your leaderboard records stay linked to the player identity approved by staff.</small></label>
                        <label v-if="signup && signup.status==='pending'">Existing leaderboard name to link (optional)
                            <input v-model.trim="requestedPlayerName" maxlength="32" placeholder="Exact current leaderboard username">
                            <small>Staff will review this request. Your old records will not be changed until it is approved.</small>
                        </label>
                        <p v-if="signup?.status==='pending'" class="qol-notification-banner">{{requestedPlayerName?'Your leaderboard link request is pending staff approval.':'Your Discord account is registered. You can request a link to your existing leaderboard name above.'}}</p>
                        <p v-else-if="signup?.status==='approved'" class="qol-notification-banner">Linked to leaderboard player: <strong>{{signup.linked_player_name}}</strong>. New approved records submitted from this account can be grouped with that player.</p>
                        <p v-else-if="signup?.status==='rejected'" class="qol-notification-banner">Your previous leaderboard link request was not approved. Contact SNALIST staff for help.</p>
                        <label>Country
                            <select v-model="countryCode">
                                <option value="">No country selected</option>
                                <option v-for="country in countries" :key="country.code" :value="country.code">{{country.name}}</option>
                            </select>
                            <small>Your flag appears beside your name on leaderboards, player pages, and record lists.</small>
                        </label>
                        <label>Biography <textarea v-model.trim="bio" maxlength="240" rows="3" placeholder="A little about your Geometry Dash journey..."></textarea><small>{{ bio.length }}/240 characters</small></label>
                        <button class="qol-button" type="button" @click="saveProfile" :disabled="busy">Save profile</button>
                        <router-link v-if="playerProfileUrl" :to="playerProfileUrl">View public stats profile ↗</router-link>
                    </div>
                </div>
                <p v-if="notification" class="qol-notification-banner" role="status">{{ notification }}</p>
                <div class="qol-section-heading"><h2>My record submissions</h2><button class="qol-button qol-button-subtle" @click="refreshSubmissions">Refresh</button></div>
                <p v-if="!submissions.length" class="qol-muted">No submissions are linked to this account yet. Sign in before submitting a record to track it here.</p>
                <div v-else class="qol-table-wrap"><table class="qol-table"><thead><tr><th>Level</th><th>Progress</th><th>Status</th><th>Submitted</th><th>Reviewed</th><th>Proof</th></tr></thead>
                    <tbody><tr v-for="item in submissions" :key="item.id"><td><span>{{item.level_name}}</span><small class="account-submission-player"><PlayerIdentity :username="item.username" :profile="item.playerProfile" size="small" /></small></td><td>{{item.percent}}%</td>
                    <td><span class="qol-status" :class="item.responded_at && item.status==='needs_info' ? 'under_review' : item.status">{{statusLabel(item)}}</span><small class="qol-status-help">{{statusHelp(item)}}</small><p v-if="item.reviewer_notes" class="qol-reviewer-note">{{item.reviewer_notes}}</p>
                        <p v-if="item.response_notes" class="qol-reviewer-note"><strong>Your response:</strong> {{item.response_notes}}</p>
                        <p v-if="item.response_proof_url" class="qol-reviewer-note"><a :href="item.response_proof_url" target="_blank" rel="noopener">Open updated proof ↗</a></p>
                        <div v-if="item.status==='needs_info' && !item.responded_at" class="qol-response-form">
                            <label>Your response<textarea v-model.trim="item.response_notes" maxlength="1000" rows="2" placeholder="Reply to the moderator..."></textarea></label>
                            <label>Updated proof link<input v-model.trim="item.response_proof_url" type="url" placeholder="https://..."></label>
                            <button class="qol-button" type="button" @click="respondToRequest(item)" :disabled="busy">Send response</button>
                        </div></td>
                    <td>{{formatDate(item.created_at)}}</td><td>{{formatDate(item.reviewed_at)}}</td>
                    <td><a :href="item.proof_url" target="_blank" rel="noopener">Watch ↗</a></td></tr></tbody>
                </table></div>
                <button class="qol-button qol-button-subtle" type="button" @click="logout">Sign out</button>
            </template>
            <p v-if="error" class="qol-error">{{error}}</p><p v-if="message" class="qol-success">{{message}}</p>
            <p class="qol-footnote">You can still submit without an account, but signing in with Discord lets you track your submissions and request a link to your existing leaderboard name.</p>
        </section></main>
    `,
};
