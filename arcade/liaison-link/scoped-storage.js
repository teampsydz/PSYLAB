/* Account-scoped adapter around the unchanged V5.3 game. */
(function(){
 'use strict';
 const script=document.currentScript,user=script.dataset.user,origin=new URL(script.src,document.baseURI).origin;
 const send=(type,extra={})=>parent.postMessage({type,...extra},origin);
 if(!/^[a-zA-Z0-9_-]{1,100}$/.test(user||'')){send('psylab:liaison-failed');return}
 let context={};try{context=JSON.parse(document.getElementById('llContext')?.textContent||'{}')}catch(_){}
 const prefix='psylab-arcade-v1:'+user+':',preview=context.startup?.preview===true;
 let exportIntent=false,exportConsumed=false;
 function isolated(native){
  let target=native;if(preview){const map=new Map();for(let i=0;i<native.length;i++){const k=native.key(i);if(k?.startsWith(prefix))map.set(k,native.getItem(k))}target={get length(){return map.size},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}}
  const keys=()=>{const a=[];for(let i=0;i<target.length;i++){const k=target.key(i);if(k?.startsWith(prefix))a.push(k.slice(prefix.length))}return a};
  return Object.freeze({get length(){return keys().length},key:i=>keys()[i]??null,getItem:k=>target.getItem(prefix+String(k)),setItem(k,v){target.setItem(prefix+String(k),String(v));if(!preview)send('psylab:liaison-progress',{key:String(k)})},removeItem(k){target.removeItem(prefix+String(k))},clear(){for(const k of keys())target.removeItem(prefix+k)}});
 }
 try{
  for(const name of ['localStorage','sessionStorage']){let value;try{value=isolated(window[name])}catch(_){value={getItem(){throw Error('Sauvegarde indisponible')},setItem(){throw Error('Sauvegarde indisponible')},removeItem(){throw Error('Sauvegarde indisponible')},clear(){throw Error('Sauvegarde indisponible')},key:()=>null,length:0}}Object.defineProperty(window,name,{value,configurable:true})}
  const anchorClick=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
   if(this.download&&this.href.startsWith('blob:')){const anchor=this,share=exportIntent;exportIntent=false;if(share)exportConsumed=true;
    fetch(anchor.href).then(r=>r.blob()).then(async blob=>{if(share){const draft=JSON.parse(await blob.text());draft.author=document.querySelector('#ed53-author')?.value||'';draft.objectives=document.querySelector('#ed53-objectives')?.value??draft.objectives;draft.ai=document.querySelector('#ed53-ai')?.value??draft.ai;send('psylab:ll-draft',{draft})}else send('psylab:liaison-export',{blob,name:anchor.download})}).catch(()=>{if(share)send('psylab:ll-share-error',{message:'Le brouillon n’a pas pu être préparé.'});else anchorClick.call(anchor)});return}
   return anchorClick.call(this);
  };
  let failed=false;const failure=()=>{failed=true};window.addEventListener('error',failure);
  const scripts=[...document.querySelectorAll('script[type="application/x-psylab-game"]')];if(scripts.length!==4)throw Error('Version inattendue.');
  for(const original of scripts){const active=document.createElement('script');active.textContent=original.textContent;original.replaceWith(active);if(failed)throw Error('Initialisation interrompue.')}
  window.removeEventListener('error',failure);if(!document.getElementById('mentor-app'))throw Error('Parcours indisponible.');
  const sourceIDs=new Set(originalMissions.map(m=>m.id));
  const extras=[...(context.published||[])];if(context.startup?.kind==='play'&&!extras.some(m=>m.id===context.startup.record.payload.id))extras.push(context.startup.record.payload);
  function installCentral(){for(const mission of extras){if(sourceIDs.has(mission.id)||validMission(mission).length)continue;const i=MISSIONS.findIndex(m=>m.id===mission.id);if(i<0)MISSIONS.push(JSON.parse(JSON.stringify(mission)))}}
  const originalRender=render;render=function(){installCentral();return originalRender.apply(this,arguments)};installCentral();
  const teacherControls='[data-mentor="teacher"],[data-school="teacher"],[data-nav="teacher"],[data-ed53="workshop"]';
  const labels=()=>{for(const e of document.querySelectorAll('#mentor-app p,#mentor-app small,#mentor-app span'))if(e.textContent==='Cas fictifs · Apprentissage sous supervision · Aucun compte requis')e.textContent='Cas fictifs · Apprentissage sous supervision · Session PSYLAB';if(context.cloud){for(const e of document.querySelectorAll('#app p'))if(e.textContent==='Le travail d’équipe en réseau nécessitera une intégration sécurisée à PSYLAB.')e.textContent='L’atelier conserve vos brouillons locaux. Utilisez « Partager ce brouillon », puis la banque de l’équipe pour la relecture authentifiée et la publication collective.'}if(context.cloud&&!context.canTeach)for(const e of document.querySelectorAll(teacherControls))e.hidden=true};
  labels();new MutationObserver(labels).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',e=>{if(context.cloud&&!context.canTeach&&e.target.closest(teacherControls)){e.preventDefault();e.stopImmediatePropagation()}},true);
  window.addEventListener('message',event=>{if(event.source!==parent||event.origin!==origin||event.data?.type!=='psylab:ll-share-request')return;
   if(!context.cloud||!context.canTeach||preview){send('psylab:ll-share-error',{message:'Partage réservé aux rédacteurs habilités.'});return}
   const button=document.querySelector('[data-ed53="exportOne"]');if(!button||button.disabled){send('psylab:ll-share-error',{message:'Créez et enregistrez d’abord une mission dans l’atelier.'});return}
   exportIntent=true;exportConsumed=false;button.click();if(!exportConsumed){exportIntent=false;send('psylab:ll-share-error',{message:document.getElementById('ed53-status')?.textContent||'Vérifiez les champs de la mission.'})}
  });
  if(context.startup?.kind==='edit'){
   if(!context.canTeach)throw Error('Rédaction non autorisée.');document.querySelector('#mentor-app [data-mentor="teacher"]').click();
   const before=new Set([...document.querySelectorAll('[data-ed53="load"]')].map(b=>b.dataset.key));
   const observe=new MutationObserver(()=>{const added=[...document.querySelectorAll('[data-ed53="load"]')].find(b=>!before.has(b.dataset.key));if(added){observe.disconnect();added.click()}});observe.observe(document.getElementById('app'),{childList:true,subtree:true});
   const r=context.startup.record,file=new File([JSON.stringify({mission:r.payload,objectives:r.objectives})],'PSYLAB-revision-centrale.json',{type:'application/json'}),transfer=new DataTransfer();transfer.items.add(file);const input=document.getElementById('ed53-import');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
  }else if(context.startup?.kind==='play'){
   const i=MISSIONS.findIndex(m=>m.id===context.startup.record.payload.id);if(i<0)throw Error('Mission non disponible.');document.getElementById('mentor-app').hidden=true;document.body.classList.remove('mentor-active','school-active');document.getElementById('school-app').hidden=true;start(i);if(preview){V3.demo=true;V4.preview=true}
  }else if(script.dataset.mode==='teacher'&&(!context.cloud||context.canTeach))document.querySelector('#mentor-app [data-mentor="teacher"]')?.click();
  send('psylab:liaison-ready');
 }catch(_){send('psylab:liaison-failed')}
})();
