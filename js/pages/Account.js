// Public display names are user-editable; leaderboard_username preserves the approved record identity.
import { supabase } from '../supabase.js?v=supabase-singleton-20261205';
import { fetchPlayerProfiles } from '../content.js?v=pointercrate-points-20261205';
import { COUNTRIES, countryFlagUrl, countryName } from '../countries.js?v=player-ui-flight-20261203';

export default {
    data:()=>({
        user:null,displayName:'',leaderboardUsername:'',avatarUrl:'',bannerUrl:'',bio:'',countryCode:'',countries:COUNTRIES,submissions:[],submissionChannel:null,signup:null,requestedPlayerName:'',
        cropKind:'avatar',cropPreview:'',cropImage:null,cropZoom:1,cropOffset:{x:0,y:0},cropDrag:null,
        loading:true,busy:false,error:'',message:'',notification:'',
    }),
    computed:{playerProfileUrl(){return this.displayName?'/player/'+encodeURIComponent(this.displayName):'';}},
    watch:{cropZoom(){this.clampCropOffset();}},
    async mounted(){
        window.addEventListener('resize',this.handleCropResize,{passive:true});
        const {data}=await supabase.auth.getSession();
        if(data.session) await this.loadAccount(data.session.user);
        this.loading=false;
    },
    beforeUnmount(){
        window.removeEventListener('resize',this.handleCropResize);
        if(this.submissionChannel) supabase.removeChannel(this.submissionChannel);
        this.submissionChannel=null;
        if(this.cropPreview) URL.revokeObjectURL(this.cropPreview);
    },
    methods:{
        handleCropResize(){
            if(this.cropImage)this.$nextTick(()=>this.clampCropOffset());
        },
        chooseCropImage(kind,file){
            if(!file)return;
            const allowed=['image/jpeg','image/png','image/webp'];
            const maxSize=kind==='banner'?2*1024*1024:10*1024*1024;
            if(!allowed.includes(file.type)){this.error='Choose a JPG, PNG, or WebP image.';return;}
            if(file.size>maxSize){this.error=kind==='banner'?'Choose a banner smaller than 2 MB.':'Choose a profile picture smaller than 10 MB.';return;}
            this.error='';this.message='';
            const url=URL.createObjectURL(file),image=new Image();
            image.onload=()=>{
                if(this.cropPreview)URL.revokeObjectURL(this.cropPreview);
                this.cropKind=kind;
                this.cropPreview=url;
                this.cropImage=image;
                this.cropZoom=1;
                this.cropOffset={x:0,y:0};
                this.$nextTick(()=>this.clampCropOffset());
            };
            image.onerror=()=>{URL.revokeObjectURL(url);this.error='That image could not be opened.';};
            image.src=url;
        },
        onCropDrop(kind,event){
            event.preventDefault();
            this.chooseCropImage(kind,event.dataTransfer?.files?.[0]);
        },
        cropFrame(){
            const stage=this.$refs.cropStage;
            if(stage && stage.clientWidth && stage.clientHeight){
                return {width:stage.clientWidth,height:stage.clientHeight};
            }
            return this.cropKind==='banner'?{width:576,height:192}:{width:192,height:192};
        },
        cropPreviewStyle(){
            if(!this.cropImage)return {};
            const frame=this.cropFrame();
            const scale=Math.max(frame.width/this.cropImage.naturalWidth,frame.height/this.cropImage.naturalHeight)*this.cropZoom;
            return {
                width:(this.cropImage.naturalWidth*scale)+'px',
                height:(this.cropImage.naturalHeight*scale)+'px',
                transform:'translate(calc(-50% + '+this.cropOffset.x+'px), calc(-50% + '+this.cropOffset.y+'px))',
            };
        },
        clampCropOffset(){
            if(!this.cropImage)return;
            const frame=this.cropFrame();
            const scale=Math.max(frame.width/this.cropImage.naturalWidth,frame.height/this.cropImage.naturalHeight)*this.cropZoom;
            const maxX=Math.max(0,(this.cropImage.naturalWidth*scale-frame.width)/2);
            const maxY=Math.max(0,(this.cropImage.naturalHeight*scale-frame.height)/2);
            this.cropOffset={
                x:Math.max(-maxX,Math.min(maxX,this.cropOffset.x)),
                y:Math.max(-maxY,Math.min(maxY,this.cropOffset.y)),
            };
        },
        startCropDrag(event){
            if(!this.cropImage)return;
            event.preventDefault();
            this.cropDrag={x:event.clientX,y:event.clientY,offsetX:this.cropOffset.x,offsetY:this.cropOffset.y};
            if(event.currentTarget.setPointerCapture)event.currentTarget.setPointerCapture(event.pointerId);
        },
        moveCropDrag(event){
            if(!this.cropDrag||!this.cropImage)return;
            this.cropOffset={
                x:this.cropDrag.offsetX+event.clientX-this.cropDrag.x,
                y:this.cropDrag.offsetY+event.clientY-this.cropDrag.y,
            };
            this.clampCropOffset();
        },
        endCropDrag(){this.cropDrag=null;},
        resetCrop(){
            this.cropZoom=1;
            this.cropOffset={x:0,y:0};
            this.$nextTick(()=>this.clampCropOffset());
        },
        cancelCrop(){
            if(this.cropPreview)URL.revokeObjectURL(this.cropPreview);
            this.cropPreview='';
            this.cropImage=null;
            this.cropDrag=null;
            this.cropZoom=1;
            this.cropOffset={x:0,y:0};
        },
        async saveCropImage(){
            if(!this.user||!this.cropImage)return;
            const kind=this.cropKind;
            this.busy=true;this.error='';this.message='';
            try{
                const frame=this.cropFrame();
                const outputWidth=kind==='banner'?1200:512;
                const outputHeight=kind==='banner'?400:512;
                const scale=Math.max(frame.width/this.cropImage.naturalWidth,frame.height/this.cropImage.naturalHeight)*this.cropZoom;
                const canvas=document.createElement('canvas');
                canvas.width=outputWidth;canvas.height=outputHeight;
                const ctx=canvas.getContext('2d');
                if(!ctx)throw new Error('Your browser could not create the image crop.');
                ctx.fillStyle='#fff';ctx.fillRect(0,0,outputWidth,outputHeight);
                ctx.scale(outputWidth/frame.width,outputHeight/frame.height);
                ctx.drawImage(
                    this.cropImage,
                    (frame.width-this.cropImage.naturalWidth*scale)/2+this.cropOffset.x,
                    (frame.height-this.cropImage.naturalHeight*scale)/2+this.cropOffset.y,
                    this.cropImage.naturalWidth*scale,
                    this.cropImage.naturalHeight*scale,
                );
                const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('Could not crop that image.')),'image/jpeg',.92));
                const path=this.user.id+'/'+kind+'.jpg';
                const bucket=supabase.storage.from('snagd-avatars');
                const {error}=await bucket.upload(path,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'3600'});
                if(error)throw error;
                const url=bucket.getPublicUrl(path).data.publicUrl+'?v='+Date.now();
                if(kind==='avatar')this.avatarUrl=url;else this.bannerUrl=url;
                await this.saveProfile();
                if(!this.error){
                    this.message=kind==='avatar'?'Your profile picture has been cropped and saved.':'Your profile banner has been cropped and saved.';
                    this.cancelCrop();
                }
            }catch(error){
                this.error=error.message||'Could not save that image.';
            }finally{
                this.busy=false;
            }
        },
        async loadAccount(user){
            this.user=user;
            const [profile,submissions,signup]=await Promise.all([
                supabase.from('snagd_user_profiles').select('display_name,leaderboard_username,avatar_url,bio,country_code,banner_url').eq('user_id',user.id).maybeSingle(),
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
            const name=this.displayName.trim(),avatar=this.avatarUrl.trim(),banner=this.bannerUrl.trim(),bio=this.bio.trim(),countryCode=String(this.countryCode||'').toUpperCase();
            if(!name||name.length>32){this.error='Display name must be between 1 and 32 characters.';return;}
            if([avatar,banner].some(url=>url&&!/^https?:\/\//i.test(url))){this.error='Profile image URLs must begin with https:// or http://.';return;}
            if(bio.length>240){this.error='Biography must be 240 characters or fewer.';return;}
            if(countryCode && !COUNTRIES.some(country=>country.code===countryCode)){this.error='Choose a valid country.';return;}
            this.busy=true;
            try{
                const {error}=await supabase.from('snagd_user_profiles').upsert({
                    user_id:this.user.id,display_name:name,leaderboard_username:this.leaderboardUsername||null,avatar_url:avatar||null,banner_url:banner||null,avatar_decoration_url:null,bio,country_code:countryCode||null,updated_at:new Date().toISOString(),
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
                <div class="qol-account-card account-dashboard-card">
                    <section class="account-profile-overview">
                        <PlayerIdentity :username="leaderboardUsername || ''" :display-name="displayName" :avatar-url="avatarUrl" size="large" :show-name="false" />
                        <div class="account-profile-overview__copy">
                            <span class="qol-eyebrow">SIGNED IN WITH DISCORD</span>
                            <h2>{{displayName||'Discord user'}} <img v-if="countryCode" class="country-flag-image" :src="countryFlagUrl(countryCode)" :alt="countryName(countryCode)" :title="countryName(countryCode)"></h2>
                            <p>{{signup?.discord_global_name||signup?.discord_username||'Discord account connected'}}</p>
                        </div>
                        <router-link v-if="playerProfileUrl" class="account-public-profile-link" :to="playerProfileUrl">View public profile <span aria-hidden="true">↗</span></router-link>
                    </section>

                    <div class="account-image-grid">
                        <section class="account-image-card account-banner-card">
                            <div class="account-section-heading">
                                <div><span class="qol-eyebrow">PROFILE APPEARANCE</span><h3>Profile banner</h3><p>Choose a wide image to sit across the top of your public profile</p></div>
                                <span class="account-image-ratio">3:1</span>
                            </div>
                            <div v-if="bannerUrl" class="account-banner-preview"><img :src="bannerUrl" alt="Current profile banner"></div>
                            <div v-else class="account-banner-placeholder"><span aria-hidden="true">▧</span><strong>No banner yet</strong><small>A wide image makes your profile feel like yours</small></div>
                            <label class="account-file-button">
                                <input type="file" accept="image/png,image/jpeg,image/webp" @change="chooseCropImage('banner',$event.target.files[0]);$event.target.value=''">
                                <span>{{bannerUrl?'Change banner':'Upload banner'}}</span>
                            </label>
                            <small class="account-image-hint">JPG, PNG or WebP · up to 2 MB · drag to position and zoom before saving</small>
                        </section>

                        <section class="account-image-card account-avatar-card">
                            <div class="account-section-heading">
                                <div><span class="qol-eyebrow">PLAYER IDENTITY</span><h3>Profile picture</h3><p>This is shown beside your name across SNALIST</p></div>
                                <span class="account-image-ratio">1:1</span>
                            </div>
                            <div class="account-avatar-preview">
                                <PlayerIdentity :username="leaderboardUsername || ''" :display-name="displayName" :avatar-url="avatarUrl" size="large" :show-name="false" />
                            </div>
                            <label class="account-file-button">
                                <input type="file" accept="image/png,image/jpeg,image/webp" @change="chooseCropImage('avatar',$event.target.files[0]);$event.target.value=''">
                                <span>{{avatarUrl?'Change picture':'Upload picture'}}</span>
                            </label>
                            <small class="account-image-hint">JPG, PNG or WebP · up to 10 MB · square crop</small>
                        </section>
                    </div>

                    <section v-if="cropPreview" class="account-crop-editor">
                        <div class="account-section-heading">
                            <div><span class="qol-eyebrow">IMAGE ADJUSTMENT</span><h3>{{cropKind==='banner'?'Adjust profile banner':'Adjust profile picture'}}</h3><p>Drag the image to reposition it. Use the slider to zoom in or out.</p></div>
                            <button class="account-text-button" type="button" @click="cancelCrop" :disabled="busy">Cancel</button>
                        </div>
                        <div class="account-crop-layout">
                            <div class="avatar-crop-stage account-crop-stage" :class="'account-crop-stage--'+cropKind" :style="{aspectRatio:cropKind==='banner'?'3 / 1':'1 / 1'}" ref="cropStage" @pointerdown="startCropDrag" @pointermove="moveCropDrag" @pointerup="endCropDrag" @pointercancel="endCropDrag" @lostpointercapture="endCropDrag">
                                <img :src="cropPreview" :style="cropPreviewStyle()" alt="Image crop preview">
                                <span class="account-crop-guide" aria-hidden="true"></span>
                            </div>
                            <div class="account-crop-controls">
                                <label class="avatar-zoom"><span><strong>Zoom</strong><output>{{Math.round(cropZoom*100)}}%</output></span><input type="range" min="1" max="4" step="0.01" v-model.number="cropZoom"></label>
                                <div class="account-crop-tip"><span aria-hidden="true">✥</span><span>Drag anywhere on the preview to get the framing just right.</span></div>
                                <button class="qol-button qol-button-subtle" type="button" @click="resetCrop" :disabled="busy">Reset crop</button>
                                <button class="qol-button" type="button" @click="saveCropImage" :disabled="busy">{{busy?'Saving image…':'Save cropped image'}}</button>
                            </div>
                        </div>
                    </section>

                    <section class="account-details-section">
                        <div class="account-section-heading">
                            <div><span class="qol-eyebrow">PUBLIC PROFILE</span><h3>Player details</h3><p>Update the information other players see on your profile</p></div>
                        </div>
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
                            <label>Biography <textarea v-model.trim="bio" maxlength="240" rows="3" placeholder="A little about your Geometry Dash journey..."></textarea><small>{{bio.length}}/240 characters</small></label>
                            <div class="account-details-actions"><button class="qol-button" type="button" @click="saveProfile" :disabled="busy">{{busy?'Saving…':'Save profile details'}}</button></div>
                        </div>
                    </section>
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
