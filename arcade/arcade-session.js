/* Shared account gate for the Arcade hub and player. No demo/preview bypass. */
(function(){
 'use strict';
 const script=document.currentScript;
 const home=new URL(script.dataset.home||'../index.html',document.baseURI);
 const gate=document.getElementById('arcadeGate'),area=document.getElementById('arcadeProtected'),status=document.getElementById('arcadeGateStatus');
 const config=window.PSYLAB_CONFIG||{},key=config.anonKey||config.publishableKey||'';
 let client=null,user=null,revision=0,leaving=false;
 const tell=(type,detail)=>window.dispatchEvent(new CustomEvent(type,{detail}));
 function lock(message){area.hidden=true;gate.hidden=false;status.textContent=message;document.body.classList.remove('arcade-authenticated');user=null;tell('psylab:arcade-locked',{})}
 function login(){
  if(leaving)return;leaving=true;lock('Retrouvons votre session PSYLAB…');
  const target=new URL(home);target.searchParams.set('login','1');target.searchParams.set('next',location.pathname+location.search+location.hash);location.replace(target.href);
 }
 async function verify(){
  const ticket=++revision;
  try{
   const session=await client.auth.getSession();if(ticket!==revision||leaving)return;
   if(session.error)throw session.error;if(!session.data?.session){login();return}
   const identity=await client.auth.getUser();if(ticket!==revision||leaving)return;
   if(identity.error||!identity.data?.user){login();return}
   const verified=identity.data.user;
   if(typeof verified.id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(verified.id))throw new Error('Session invalide.');
   const changed=user?.id!==verified.id;if(changed&&user)lock('Changement de compte…');user=verified;
   gate.hidden=true;area.hidden=false;document.body.classList.add('arcade-authenticated');
   if(changed)tell('psylab:arcade-ready',{user});
  }catch(_){if(ticket!==revision||leaving)return;lock('La session ne peut pas être vérifiée. Réessayez ou revenez à la connexion.')}
 }
 async function logout(){
  if(!client||leaving)return;leaving=true;revision++;lock('Déconnexion…');
  try{const result=await client.auth.signOut();if(result.error)throw result.error;location.replace(home.href)}
  catch(_){leaving=false;lock('La déconnexion n’a pas pu être confirmée. Réessayez.')}
 }
 const api={
  get client(){return client},
  get user(){return user},
  storageKey(name){if(!user)throw new Error('Session PSYLAB requise.');return 'psylab-arcade-v1:'+user.id+':'+name},
  read(name){try{return JSON.parse(localStorage.getItem(this.storageKey(name))||'null')}catch(_){return null}},
  logout,verify
 };
 window.PSYLAB_ARCADE=api;
 document.querySelectorAll('[data-arcade-logout]').forEach(button=>button.addEventListener('click',logout));
 document.getElementById('arcadeRetry')?.addEventListener('click',()=>{if(client&&!leaving)verify();else location.reload()});
 document.querySelectorAll('[data-home-link]').forEach(a=>a.href=home.href);
 async function init(){
  lock('Vérification de votre session PSYLAB…');
  if(!config.url||!key||!window.supabase?.createClient){lock('La connexion PSYLAB est indisponible. Vérifiez votre connexion réseau, puis réessayez.');return}
  try{client=window.supabase.createClient(config.url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
   client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){revision++;lock('Session terminée.');login()}else if(['SIGNED_IN','TOKEN_REFRESHED','USER_UPDATED'].includes(event))setTimeout(verify,0)});
   await verify();
  }catch(_){lock('Impossible de préparer la connexion PSYLAB. Réessayez.')}
 }
 init();
})();
