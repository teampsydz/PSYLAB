/* PSYLAB home authentication adapter.
   Uses the original public Supabase config, auth session and tables.
   No preview/hash bypass and no credential storage in the organiser. */
(function(){
 'use strict';
 const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
 const cfg=window.PSYLAB_CONFIG||{},key=cfg.anonKey||cfg.publishableKey||'';
 const statuses=new Set(['EXTERNE','INTERNE','R1','R2','R3','R4','ASSISTANT','PROFESSEUR']);
 let client=null,user=null,profile=null,ready=false,busy=false,epoch=0;
 const msg=(text,type='')=>{q('#authMessage').textContent=text;q('#authMessage').className='auth-feedback '+type};
 function controls(){qa('#loginBtn,#signupBtn,[data-oauth]').forEach(b=>b.disabled=!ready||busy)}
 function preferredLanguage(){try{return localStorage.getItem('psylab_lang_v59')==='en'?'en':'fr'}catch(_){return 'fr'}}
 function clearView(){window.PSYLAB_V60_CONTEXT=null;window.PSYLAB_V59_CONTEXT=null;window.PSYLAB_HOME.applyContext(null)}
 function signedOut(){epoch++;user=null;profile=null;qa('input[type=password]').forEach(e=>e.value='');q('#onboardingDialog').close();clearView()}
 async function readProfile(id){
  let r=await client.from('profiles').select('display_name,cohort_code,avatar_path,show_avatar_public,residency_year,professional_status,preferred_language').eq('id',id).maybeSingle();
  if(r.error){r=await client.from('profiles').select('display_name,cohort_code,avatar_path,show_avatar_public,residency_year,preferred_language').eq('id',id).maybeSingle();if(r.data)r.data.professional_status=r.data.residency_year||null}
  if(r.error)throw new Error('Votre profil n’a pas pu être chargé. Réessayez dans quelques instants.');
  if(!r.data)throw new Error('Votre compte est reconnu, mais votre profil n’est pas encore disponible. Réessayez ou contactez l’équipe PSYLAB.');
  return r.data;
 }
 function onboarding(){
  clearView();qa('dialog[open]').forEach(d=>d.close());
  q('#onboardingPseudo').value=String(profile?.display_name||user?.user_metadata?.display_name||'').slice(0,32);
  q('#onboardingStatus').value=profile?.professional_status||profile?.residency_year||'';
  q('#onboardingMessage').textContent='';q('#onboardingDialog').showModal();
 }
 function nextDestination(){
  try{const raw=new URLSearchParams(location.search).get('next');if(!raw||!raw.startsWith('/')||raw.startsWith('//'))return null;const url=new URL(raw,location.origin);if(url.origin!==location.origin||url.pathname.startsWith('//')||['/','/index.html'].includes(url.pathname))return null;return url.href}catch(_){return null}
 }
 async function refresh(){
  const ticket=++epoch;
  try{
   const sessionResult=await client.auth.getSession();if(ticket!==epoch)return;
   if(sessionResult.error)throw sessionResult.error;
   if(!sessionResult.data?.session){signedOut();msg('');return}
   // Verify the session against Supabase before revealing a personal dashboard.
   const identity=await client.auth.getUser();if(ticket!==epoch)return;
   if(identity.error||!identity.data?.user)throw new Error('La session n’a pas pu être vérifiée. Reconnectez-vous ou réessayez.');
   const verified=identity.data.user;
   if(user?.id&&user.id!==verified.id)clearView();
   const p=await readProfile(verified.id);if(ticket!==epoch)return;
   user=verified;profile=p;
   if(!statuses.has(profile.professional_status||profile.residency_year)){onboarding();return}
   let progress=[];
   try{const r=await client.from('course_progress').select('course_key,course_score,level_scores,trophy_count,updated_at').eq('user_id',user.id);if(!r.error)progress=r.data||[]}catch(_){/* Dashboard does not invent missing learning scores. */}
   if(ticket!==epoch)return;
   const context={client,user,profile,progress};window.PSYLAB_V60_CONTEXT=context;window.PSYLAB_V59_CONTEXT=context;
   qa('dialog[open]').forEach(d=>d.close());qa('input[type=password]').forEach(e=>e.value='');
   window.PSYLAB_HOME.applyContext(context);msg('');
   window.dispatchEvent(new CustomEvent('psylab:v59-ready',{detail:context}));window.dispatchEvent(new CustomEvent('psylab:v60-ready',{detail:context}));
   const next=nextDestination();if(next)location.replace(next);
  }catch(error){if(ticket!==epoch)return;clearView();qa('dialog[open]').forEach(d=>d.close());window.PSYLAB_HOME.openAuth('login');msg(error.message||'Connexion indisponible. Réessayez.','bad')}
 }
 async function detectProviders(){
  const raw=cfg.oauthProviders||cfg.socialProviders||cfg.oauth;
  if(Array.isArray(raw))return new Set(raw.map(p=>String(p).toLowerCase()));
  if(raw&&typeof raw==='object')return new Set(Object.keys(raw).filter(p=>raw[p]));
  try{const response=await fetch(cfg.url.replace(/\/$/,'')+'/auth/v1/settings',{headers:{apikey:key,Authorization:'Bearer '+key},signal:AbortSignal.timeout(10000)});if(response.ok){const json=await response.json(),external=json.external||json.external_providers||{};return new Set(['google','apple'].filter(p=>external[p]===true||external[p]?.enabled===true))}}catch(_){}
  return new Set();
 }
 async function submit(mode){
  if(!ready||busy){msg(ready?'Une opération est déjà en cours.':'La connexion n’est pas prête. Rechargez la page si nécessaire.','bad');return}
  const signup=mode==='signup',form=q(signup?'#signupForm':'#loginForm');if(!form.reportValidity())return;
  const email=form.elements.email.value.trim(),password=form.elements.password.value;
  busy=true;controls();msg(signup?'Création du compte…':'Connexion…');
  try{
   if(signup){
    const result=await client.auth.signUp({email,password,options:{data:{preferred_language:preferredLanguage()},emailRedirectTo:location.origin+'/index.html'}});
    if(result.error)throw result.error;
    if(result.data?.session)await refresh();
    else{window.PSYLAB_HOME.openAuth('login');msg('Compte créé. Vérifiez votre e-mail pour confirmer votre inscription, puis connectez-vous.','good')}
   }else{const result=await client.auth.signInWithPassword({email,password});if(result.error)throw result.error;await refresh()}
  }catch(error){msg(error.message||'La connexion n’a pas abouti. Réessayez.','bad')}
  finally{busy=false;controls()}
 }
 async function logout(){
  if(!client||busy)return;busy=true;controls();
  // Close personal notes immediately, even if the network sign-out later fails.
  signedOut();
  try{const r=await client.auth.signOut();if(r.error)throw r.error;msg('Vous êtes déconnecté.');history.replaceState({},'',location.pathname)}
  catch(_){msg('La déconnexion n’a pas pu être confirmée. Réessayez.','bad');window.PSYLAB_HOME.openAuth()}
  finally{busy=false;controls()}
 }
 q('#loginForm').addEventListener('submit',e=>{e.preventDefault();submit('login')});
 q('#signupForm').addEventListener('submit',e=>{e.preventDefault();submit('signup')});
 q('#onboardingDialog').addEventListener('cancel',e=>e.preventDefault());
 q('#onboardingForm').addEventListener('submit',async e=>{
  e.preventDefault();if(!user||busy||!e.currentTarget.reportValidity())return;
  const display_name=q('#onboardingPseudo').value.trim(),professional_status=q('#onboardingStatus').value;
  if(display_name.length<2||display_name.length>32||!statuses.has(professional_status))return;
  const originalId=user.id;busy=true;q('#onboardingSave').disabled=true;q('#onboardingMessage').textContent='Enregistrement…';
  try{const r=await client.from('profiles').update({display_name,professional_status,residency_year:/^R[1-4]$/.test(professional_status)?professional_status:null,preferred_language:preferredLanguage(),updated_at:new Date().toISOString()}).eq('id',originalId).select('display_name,professional_status').maybeSingle();if(r.error)throw r.error;if(!r.data)throw new Error('Le profil n’a pas pu être enregistré. Réessayez.');if(user?.id===originalId){q('#onboardingDialog').close();await refresh()}}
  catch(error){q('#onboardingMessage').textContent=error.message||'Le profil n’a pas pu être enregistré.'}
  finally{busy=false;q('#onboardingSave').disabled=false;controls()}
 });
 document.addEventListener('click',async e=>{
  if(e.target.closest('[data-logout]')){logout();return}
  const provider=e.target.closest('[data-oauth]');if(!provider||provider.hidden||provider.disabled||!client)return;
  busy=true;controls();msg('Ouverture de la connexion…');
  try{const r=await client.auth.signInWithOAuth({provider:provider.dataset.oauth,options:{redirectTo:location.origin+'/index.html'}});if(r.error)throw r.error}
  catch(error){msg(error.message||'Ce mode de connexion est indisponible.','bad');busy=false;controls()}
 });
 window.PsyLabAuthV60={logout};window.PsyLabAuthV59=window.PsyLabAuthV60;
 async function init(){
  clearView();controls();
  if(!cfg.url||!key||!window.supabase?.createClient){msg('La connexion PSYLAB n’est pas disponible. Vérifiez la configuration et votre connexion réseau, puis rechargez la page.','bad');return}
  try{
   client=window.supabase.createClient(cfg.url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});ready=true;controls();
   client.auth.onAuthStateChange((event)=>{
    if(event==='SIGNED_OUT'){signedOut();return}
    // Supabase calls stay outside the auth callback, so its internal lock is free.
    if(['SIGNED_IN','TOKEN_REFRESHED','USER_UPDATED'].includes(event))setTimeout(refresh,0);
   });
   await refresh();
   detectProviders().then(enabled=>{qa('[data-oauth]').forEach(b=>b.hidden=!enabled.has(b.dataset.oauth));q('#socialBlock').hidden=!qa('[data-oauth]').some(b=>!b.hidden)});
   if(new URLSearchParams(location.search).get('login')==='1'&&!user)window.PSYLAB_HOME.openAuth();
  }catch(_){ready=false;controls();clearView();msg('Impossible d’initialiser la connexion. Rechargez la page.','bad')}
 }
 init();
})();
