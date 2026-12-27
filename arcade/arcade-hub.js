(function(){
 'use strict';
 function render(){const api=window.PSYLAB_ARCADE;if(!api?.user)return;
  const saved=api.read('psylab-liaison-mentor-v53');
  const completed=Array.isArray(saved?.cases)?saved.cases.slice(0,2).filter(c=>c?.done===true).length:0;
  const started=Array.isArray(saved?.observe)&&saved.observe.length>0||Array.isArray(saved?.cases)&&saved.cases.some(c=>c?.pos>0||Array.isArray(c?.completed)&&c.completed.length>0);
  document.getElementById('openLiaison').textContent=started||completed?'Retrouver mon parcours':'Entrer dans Liaison Link';
  document.getElementById('liaisonProgress').textContent=completed?completed+' parcours R1 terminé'+(completed>1?'s':'')+' sur 2 · sur cet appareil.':started?'Votre parcours est commencé. Retrouvez-le ici, sur cet appareil.':'Votre parcours commence ici.';
 }
 window.addEventListener('psylab:arcade-ready',render);
 window.addEventListener('storage',render);
 window.addEventListener('pageshow',render);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')render()});
})();
