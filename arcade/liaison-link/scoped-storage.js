/* The game's unmodified storage calls are scoped to its verified PSYLAB account.
   No credentials, cookies, learning records or other accounts are rewritten. */
(function(){
 'use strict';
 const script=document.currentScript,user=script.dataset.user;
 // about:srcdoc has location.origin "null" even with an inherited same origin.
 const origin=new URL(script.src,document.baseURI).origin;
 const notify=type=>parent.postMessage({type},origin);
 if(!/^[a-zA-Z0-9_-]{1,100}$/.test(user||'')){notify('psylab:liaison-failed');return}
 const prefix='psylab-arcade-v1:'+user+':';
 function scope(native){
  const keys=()=>{const a=[];for(let i=0;i<native.length;i++){const k=native.key(i);if(k?.startsWith(prefix))a.push(k.slice(prefix.length))}return a};
  return Object.freeze({get length(){return keys().length},key(i){return keys()[i]??null},getItem(k){return native.getItem(prefix+String(k))},setItem(k,v){native.setItem(prefix+String(k),String(v))},removeItem(k){native.removeItem(prefix+String(k))},clear(){for(const k of keys())native.removeItem(prefix+k)}});
 }
 try{
  for(const name of ['localStorage','sessionStorage']){
   let scoped;try{scoped=scope(window[name])}catch(_){scoped=Object.freeze({getItem(){throw Error('Sauvegarde indisponible')},setItem(){throw Error('Sauvegarde indisponible')},removeItem(){throw Error('Sauvegarde indisponible')},clear(){throw Error('Sauvegarde indisponible')},key(){return null},length:0})}
   Object.defineProperty(window,name,{value:scoped,configurable:true});
  }
  // Downloads are handled by the parent page to work across the iframe boundary.
  const anchorClick=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
   if(this.download&&this.href.startsWith('blob:')){
    const anchor=this;
    fetch(anchor.href).then(response=>response.blob()).then(blob=>parent.postMessage({type:'psylab:liaison-export',blob,name:anchor.download},origin)).catch(()=>anchorClick.call(anchor));
    return;
   }
   return anchorClick.call(this);
  };
  let failed=false;const failure=()=>{failed=true};window.addEventListener('error',failure);
  const scripts=[...document.querySelectorAll('script[type="application/x-psylab-game"]')];
  if(scripts.length!==4)throw Error('Version de jeu inattendue.');
  for(const original of scripts){const active=document.createElement('script');active.textContent=original.textContent;original.replaceWith(active);if(failed)throw Error('Initialisation du jeu interrompue.');}
  window.removeEventListener('error',failure);
  if(!document.getElementById('mentor-app'))throw Error('Parcours indisponible.');
  // Standalone invitation wording is adapted to the surrounding PSYLAB account.
  const label=()=>{for(const e of document.querySelectorAll('#mentor-app p,#mentor-app small,#mentor-app span'))if(e.textContent==='Cas fictifs · Apprentissage sous supervision · Aucun compte requis')e.textContent='Cas fictifs · Apprentissage sous supervision · Session PSYLAB'};
  label();new MutationObserver(label).observe(document.getElementById('mentor-app'),{childList:true,subtree:true});
  if(script.dataset.mode==='teacher')document.querySelector('#mentor-app [data-mentor="teacher"]')?.click();
  notify('psylab:liaison-ready');
 }catch(_){notify('psylab:liaison-failed')}
})();
