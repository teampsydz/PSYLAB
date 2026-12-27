(function(){
 'use strict';
 const frame=document.getElementById('liaisonFrame'),loading=document.getElementById('playerLoading'),status=document.getElementById('playerStatus'),retry=document.getElementById('playerRetry');
 let mountedUser=null,mountTimer;
 function clear(){clearTimeout(mountTimer);mountedUser=null;frame.hidden=true;frame.removeAttribute('srcdoc');frame.src='about:blank';loading.hidden=false;status.textContent='Préparation de votre espace de jeu…';retry.hidden=true}
 function mount(){const user=window.PSYLAB_ARCADE?.user;if(!user||mountedUser===user.id)return;
  clear();mountedUser=user.id;
  try{
   const encoded=JSON.parse(document.getElementById('liaisonSource').textContent);
   let source=new TextDecoder().decode(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)));
   // The four supplied scripts are activated only after account-scoped storage.
   source=source.replace(/<script>/g,'<script type="application/x-psylab-game">');
   const bridge=new URL('scoped-storage.js?v=1',location.href).href;
   const mode=new URLSearchParams(location.search).get('mode')==='atelier'?'teacher':'';
   source=source.replace('</body>','<script src="'+bridge+'" data-user="'+user.id+'" data-mode="'+mode+'"></'+'script></body>');
   frame.srcdoc=source;
   mountTimer=setTimeout(()=>{status.textContent='Le jeu prend plus de temps à démarrer. Vous pouvez réessayer.';retry.hidden=false},15000);
  }catch(_){status.textContent='Le jeu n’a pas pu être préparé. Réessayez.';retry.hidden=false}
 }
 window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!==location.origin||!mountedUser)return;
  if(event.data?.type==='psylab:liaison-ready'){clearTimeout(mountTimer);loading.hidden=true;frame.hidden=false}
  if(event.data?.type==='psylab:liaison-export'&&event.data.blob instanceof Blob){
   const url=URL.createObjectURL(event.data.blob),a=document.createElement('a');a.href=url;a.download=String(event.data.name||'PSYLAB-export.txt').replace(/[\\/\u0000-\u001f]/g,'_').slice(0,180);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  if(event.data?.type==='psylab:liaison-failed'){clearTimeout(mountTimer);status.textContent='Le jeu n’a pas pu démarrer. Réessayez ou revenez à Psy Arcade.';retry.hidden=false;frame.hidden=true}
 });
 window.addEventListener('psylab:arcade-ready',mount);window.addEventListener('psylab:arcade-locked',clear);
 retry.addEventListener('click',()=>{mountedUser=null;mount()});
 document.querySelector('[data-fullscreen]').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.getElementById('arcadeProtected').requestFullscreen()}catch(_){status.textContent='Le mode plein écran n’est pas disponible dans ce navigateur.'}});
})();
