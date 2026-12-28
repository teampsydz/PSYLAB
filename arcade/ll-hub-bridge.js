(function(){
 'use strict';let api=null,epoch=0;
 const strip=document.getElementById('llHubStrip');
 window.addEventListener('psylab:arcade-ready',async event=>{const ticket=++epoch;try{
  api=new window.PSYLAB_LL_API(window.PSYLAB_ARCADE.client,event.detail.user);await api.init();if(ticket!==epoch)return;
  if(!api.online){strip.querySelector('p').textContent='La banque centrale est désactivée. Le parcours de référence reste disponible.';return}
  const [rows,progress]=await Promise.all([api.missions(true),api.progress()]);if(ticket!==epoch)return;
  strip.querySelector('p').textContent=rows.length?rows.length+' mission(s) publiée(s) par l’équipe. Chaque publication conserve sa révision et sa relecture.':'La banque de l’équipe attend ses premières missions relues. Le parcours de référence reste disponible.';
  const remote=progress.find(r=>r.save_key==='psylab-liaison-mentor-v53')?.payload;
  if(remote){const n=Array.isArray(remote.cases)?remote.cases.slice(0,2).filter(c=>c?.done===true).length:0;const label=document.getElementById('liaisonProgress');label.textContent=n?n+' parcours R1 terminé'+(n>1?'s':'')+' sur 2 · sauvegarde de votre compte.':'Votre progression personnelle est disponible dans le jeu.'}
 }catch(_){if(ticket===epoch)strip.querySelector('p').textContent='La banque et la synchronisation nécessitent le projet Supabase de test configuré. Votre progression locale reste conservée.'}});
 window.addEventListener('psylab:arcade-locked',()=>{epoch++;api?.close();api=null});
})();
