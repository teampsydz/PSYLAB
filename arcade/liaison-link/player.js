(function(){
 'use strict';
 const frame=document.getElementById('liaisonFrame'),loading=document.getElementById('playerLoading'),status=document.getElementById('playerStatus'),retry=document.getElementById('playerRetry');
 const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let mountedUser=null,mountTimer,epoch=0,api=null,sync=null,edit=null,sharing=false;
 const bar=document.createElement('div');bar.className='ll-cloud-bar';bar.innerHTML='<span id="llSyncStatus" role="status">Sauvegarde locale sur cet appareil.</span><div class="ll-cloud-buttons"><a href="../bank.html">Banque de l’équipe</a><button id="llShare" hidden>Partager ce brouillon</button><button id="llConflicts" hidden>Comparer les versions</button></div>';document.querySelector('.player-bar').after(bar);
 const syncStatus=document.getElementById('llSyncStatus'),share=document.getElementById('llShare'),conflicts=document.getElementById('llConflicts');
 function clear(){epoch++;clearTimeout(mountTimer);mountedUser=null;api?.close();sync?.close();api=null;sync=null;edit=null;sharing=false;share.hidden=true;conflicts.hidden=true;frame.hidden=true;frame.removeAttribute('srcdoc');frame.src='about:blank';loading.hidden=false;status.textContent='Préparation de votre espace de jeu…';retry.hidden=true}
 function showSync(state){syncStatus.textContent=state.label;conflicts.hidden=!state.conflicts.length}
 async function mount(){const user=window.PSYLAB_ARCADE?.user;if(!user||mountedUser===user.id)return;clear();mountedUser=user.id;const ticket=epoch;
  try{
   const params=new URLSearchParams(location.search);let published=[],startup=null,cloud=false,canTeach=false;
   api=new window.PSYLAB_LL_API(window.PSYLAB_ARCADE.client,user);
   try{await api.init();if(ticket!==epoch)return;if(api.online){cloud=true;canTeach=api.has('teacher','admin');published=await api.published();if(ticket!==epoch)return;
    if(api.config.syncProgress!==false){sync=new window.PSYLAB_LL_SYNC(api,localStorage,showSync);
     try{await sync.prepare()}catch(_){syncStatus.textContent='Enregistré ici · serveur momentanément indisponible.'}
    }else syncStatus.textContent='Sauvegarde locale · synchronisation du compte désactivée pour ce test.';
   }}catch(error){syncStatus.textContent=error.message+' Progression locale conservée.'}
   if(ticket!==epoch)return;
   if(params.has('edit')){if(!api.online||!canTeach)throw Error('Le droit de rédaction et la banque de test sont requis.');const id=params.get('edit'),r=Number(params.get('revision'));edit=await api.mission(id,Number.isInteger(r)&&r>0?r:null);if(edit.owner_id!==user.id&&!api.has('admin'))throw Error('La modification est réservée au rédacteur ou à l’administrateur.');startup={kind:'edit',record:edit}}
   else if(params.has('mission')){if(!api.online)throw Error('La banque centrale doit être disponible pour ouvrir cette mission.');const record=await api.mission(params.get('mission'));const preview=record.status!=='published'||params.get('preview')==='1';if(preview&&!api.staff)throw Error('Aperçu réservé à l’équipe pédagogique.');startup={kind:'play',record,preview}}
   share.hidden=!cloud||!canTeach||startup?.preview===true;
   if(startup?.preview)syncStatus.textContent='Aperçu enseignant · aucune progression enregistrée.';
   const context={cloud,canTeach,staff:api.staff,published:published.map(m=>m.payload),startup};
   let source=new TextDecoder().decode(Uint8Array.from(atob(JSON.parse(document.getElementById('liaisonSource').textContent)),c=>c.charCodeAt(0)));
   source=source.replace(/<script>/g,'<script type="application/x-psylab-game">');
   const bridge=new URL('scoped-storage.js?v=2',location.href).href,mode=params.get('mode')==='atelier'?'teacher':'';
   source=source.replace('</body>','<script id="llContext" type="application/json">'+JSON.stringify(context).replace(/</g,'\\u003c')+'</'+'script><script src="'+bridge+'" data-user="'+user.id+'" data-mode="'+mode+'"></'+'script></body>');
   if(ticket!==epoch)return;frame.srcdoc=source;
   mountTimer=setTimeout(()=>{status.textContent='Le jeu prend plus de temps à démarrer. Vous pouvez réessayer.';retry.hidden=false},15000);
  }catch(error){if(ticket!==epoch)return;status.textContent=error.message||'Le jeu n’a pas pu être préparé.';retry.hidden=false}
 }
 function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=String(name||'PSYLAB-export.txt').replace(/[\\/\u0000-\u001f]/g,'_').slice(0,180);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
 window.addEventListener('message',async event=>{
  if(event.source!==frame.contentWindow||event.origin!==location.origin||!mountedUser)return;const data=event.data;
  if(data?.type==='psylab:liaison-ready'){clearTimeout(mountTimer);loading.hidden=true;frame.hidden=false}
  if(data?.type==='psylab:liaison-export'&&data.blob instanceof Blob)download(data.blob,data.name);
  if(data?.type==='psylab:liaison-progress'&&sync)sync.queue(data.key);
  if(data?.type==='psylab:ll-share-error'){sharing=false;share.disabled=false;syncStatus.textContent=data.message||'Vérifiez le brouillon dans l’atelier.'}
  if(data?.type==='psylab:ll-draft'&&sharing){sharing=false;share.disabled=false;
   try{if(!api?.has('teacher','admin'))throw Error('Droit de rédaction requis.');const saved=await api.saveMission(data.draft,edit?.mission_id||null,edit?.revision||0);syncStatus.textContent='Brouillon central enregistré · révision '+saved.revision+'. Soumettez-le à relecture dans la banque.';edit={mission_id:saved.id,revision:saved.revision,owner_id:mountedUser}}
   catch(error){syncStatus.textContent=error.message+' Votre brouillon local est conservé.'}
  }
  if(data?.type==='psylab:liaison-failed'){clearTimeout(mountTimer);status.textContent='Le jeu n’a pas pu démarrer. Réessayez ou revenez à Psy Arcade.';retry.hidden=false;frame.hidden=true}
 });
 share.addEventListener('click',()=>{if(sharing||!api?.has('teacher','admin'))return;sharing=true;share.disabled=true;frame.contentWindow.postMessage({type:'psylab:ll-share-request'},location.origin);setTimeout(()=>{if(sharing){sharing=false;share.disabled=false;syncStatus.textContent='Enregistrez votre brouillon dans l’atelier, puis réessayez le partage.'}},10000)});
 conflicts.addEventListener('click',async()=>{
  if(!sync)return;let dialog=document.getElementById('llConflictDialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='llConflictDialog';dialog.setAttribute('aria-label','Versions de progression');document.body.append(dialog)}
  const keys=sync.summary().conflicts,parts=[];
  for(const key of keys){const {local,remote}=await sync.compare(key);parts.push(`<section><h3>${E({'psylab-liaison-mentor-v53':'Parcours R1','psylab-liaison-school-v5':'École de liaison','psylab-liaison-link-v4':'Missions avancées'}[key])}</h3><p>Version serveur ${remote?.version||0}${remote?.updated_at?' · '+E(new Date(remote.updated_at).toLocaleString('fr-FR')):''}. Choisissez la sauvegarde à conserver. Une copie locale de secours est gardée avant tout remplacement.</p><div class="actions"><button class="btn outline" data-backup="${key}">Exporter ma copie locale</button><button class="btn" data-resolve="local" data-key="${key}">Utiliser cette version locale</button><button class="btn outline" data-resolve="remote" data-key="${key}">Reprendre la version serveur</button></div><p class="ll-error" data-conflict-error></p></section>`)}
  dialog.innerHTML='<div class="dialog-top"><span>Comparer les sauvegardes</span><button class="close-dialog" id="llConflictClose" aria-label="Fermer">×</button></div><div class="dialog-inner ll-detail">'+parts.join('')+'</div>';dialog.showModal();document.getElementById('llConflictClose').onclick=()=>dialog.close();
  dialog.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.backup){download(new Blob([JSON.stringify(sync.local(b.dataset.backup),null,2)],{type:'application/json'}),'PSYLAB-copie-locale.json');return}if(!b.dataset.resolve)return;try{await sync.resolve(b.dataset.key,b.dataset.resolve);dialog.close();mountedUser=null;await mount()}catch(error){b.closest('section').querySelector('[data-conflict-error]').textContent=error.message}};
 });
 window.addEventListener('online',()=>sync?.flush());window.addEventListener('psylab:arcade-ready',mount);window.addEventListener('psylab:arcade-locked',clear);
 retry.addEventListener('click',()=>{mountedUser=null;mount()});
 document.querySelector('[data-fullscreen]').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.getElementById('arcadeProtected').requestFullscreen()}catch(_){syncStatus.textContent='Le plein écran n’est pas disponible dans ce navigateur.'}});
})();
