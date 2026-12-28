/* Additive profile card; original identity/photo/preferences scripts untouched. */
(function(){
 'use strict';let ticket=0,api=null;
 async function render(context){
  const id=++ticket;if(!context?.user||!context.client)return;
  let section=document.getElementById('llProfileProgress');if(!section){section=document.createElement('section');section.id='llProfileProgress';section.className='ll-progress-profile';const parent=document.querySelector('.ps-profile-sections')||document.querySelector('main');if(!parent)return;parent.append(section)}
  section.innerHTML='<h2>Liaison Link</h2><p id="llProfileSummary">Lecture de votre progression…</p><a href="arcade/liaison-link/index.html">Reprendre mon parcours</a><a href="arcade/bank.html">Banque de l’équipe</a><small id="llProfileRights"></small>';
  let data=null,source='sur cet appareil';
  try{data=JSON.parse(localStorage.getItem('psylab-arcade-v1:'+context.user.id+':psylab-liaison-mentor-v53')||'null')}catch(_){}
  api?.close();api=new window.PSYLAB_LL_API(context.client,context.user);
  try{await api.init();if(id!==ticket)return;if(api.online){const rows=await api.progress();const remote=rows.find(r=>r.save_key==='psylab-liaison-mentor-v53');if(remote){data=remote.payload;source='dans la sauvegarde de votre compte'}document.getElementById('llProfileRights').textContent=api.roles.length?'Droits Liaison Link : '+api.roles.map(r=>({teacher:'rédaction',reviewer:'relecture scientifique',publisher:'publication',admin:'administration'}[r])).join(', ')+'.':'Accès résident. Les droits enseignants sont attribués séparément du statut professionnel.'}}
  catch(_){if(id===ticket)document.getElementById('llProfileRights').textContent='Synchronisation indisponible : vos données locales restent conservées.'}
  if(id!==ticket)return;const count=Array.isArray(data?.cases)?data.cases.slice(0,2).filter(c=>c?.done===true).length:0;
  document.getElementById('llProfileSummary').textContent=count+' parcours R1 terminé'+(count>1?'s':'')+' sur 2 '+source+'. Ce suivi décrit les étapes parcourues ; il ne certifie pas une compétence clinique.';
 }
 window.addEventListener('psylab:v60-page-ready',e=>render(e.detail));
 if(window.PSYLAB_V60_CONTEXT)render(window.PSYLAB_V60_CONTEXT);
})();
