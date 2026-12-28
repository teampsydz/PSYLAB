(function(root){
 'use strict';
 const KEYS=['psylab-liaison-mentor-v53','psylab-liaison-school-v5','psylab-liaison-link-v4'];
 const stable=value=>JSON.stringify(value&&typeof value==='object'?(Array.isArray(value)?value.map(v=>JSON.parse(stable(v))):Object.fromEntries(Object.keys(value).sort().map(k=>[k,JSON.parse(stable(value[k]))]))):value);
 class LLSync{
  constructor(api,store,changed=()=>{}){this.api=api;this.store=store;this.changed=changed;this.user=api.user.id;this.prefix='psylab-arcade-v1:'+this.user+':';this.metaKey='psylab-ll-sync-v1:'+this.user;this.state={versions:{},baselines:{},pending:{},conflicts:{}};this.closed=false;this.busy=false;this.timer=null;this.error='';try{const s=JSON.parse(store.getItem(this.metaKey)||'null');if(s&&s.versions&&s.pending&&s.conflicts&&s.baselines)this.state=s}catch(_){this.error='Métadonnées locales illisibles.'}}
  local(key){try{const value=JSON.parse(this.store.getItem(this.prefix+key)||'null');return value&&typeof value==='object'&&!Array.isArray(value)?value:null}catch(_){return null}}
  persist(){try{this.store.setItem(this.metaKey,JSON.stringify(this.state));return true}catch(_){this.error='La file de sauvegarde n’a pas pu être enregistrée ici.';this.changed(this.summary());return false}}
  summary(){return {busy:this.busy,error:this.error,pending:KEYS.filter(k=>this.state.pending[k]).length,conflicts:KEYS.filter(k=>this.state.conflicts[k]),label:this.error?'Sauvegarde locale conservée · synchronisation en attente':KEYS.some(k=>this.state.conflicts[k])?'Deux versions à comparer':KEYS.some(k=>this.state.pending[k])?'Enregistré ici · en attente de synchronisation':'Progression synchronisée avec votre compte'}}
  async prepare(){
   const rows=await this.api.progress();if(this.closed)return;
   for(const key of KEYS){
    const remote=rows.find(r=>r.save_key===key),local=this.local(key),baseline=this.state.baselines[key],version=Number(this.state.versions[key]||0);
    if(!remote){if(local)this.state.pending[key]=true;else this.state.versions[key]=0;continue}
    if(!local){this.store.setItem(this.prefix+key,JSON.stringify(remote.payload));this.accept(key,remote);continue}
    if(stable(local)===stable(remote.payload)){this.accept(key,remote);continue}
    const localChanged=!!this.state.pending[key]||!baseline||stable(local)!==baseline;
    if(remote.version===version){this.state.pending[key]=true;delete this.state.conflicts[key]}
    else if(!localChanged){this.store.setItem(this.prefix+key,JSON.stringify(remote.payload));this.accept(key,remote)}
    else this.state.conflicts[key]={remoteVersion:remote.version};
   }
   this.persist();this.changed(this.summary());await this.flush();
  }
  accept(key,row){this.state.versions[key]=row.version;this.state.baselines[key]=stable(row.payload);delete this.state.pending[key];delete this.state.conflicts[key]}
  queue(key){if(this.closed||!KEYS.includes(key)||!this.local(key))return;this.state.pending[key]=true;this.persist();this.changed(this.summary());clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),700)}
  async flush(){
   if(this.closed||this.busy)return;this.busy=true;this.changed(this.summary());
   try{for(const key of KEYS){if(this.closed)return;if(!this.state.pending[key]||this.state.conflicts[key])continue;const payload=this.local(key);if(!payload)continue;
    const snapshot=stable(payload),reply=await this.api.saveProgress(key,payload,Number(this.state.versions[key]||0));if(this.closed)return;
    if(!reply.ok){this.state.conflicts[key]={remoteVersion:reply.version};continue}
    this.state.versions[key]=reply.version;this.state.baselines[key]=snapshot;delete this.state.conflicts[key];
    if(stable(this.local(key))===snapshot)delete this.state.pending[key];else this.state.pending[key]=true;
   }this.error=''}catch(_){if(!this.closed)this.error='Connexion indisponible.'}
   finally{this.busy=false;if(!this.closed){this.persist();this.changed(this.summary());if(!this.error&&KEYS.some(k=>this.state.pending[k]&&!this.state.conflicts[k])){clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),700)}}}
  }
  async compare(key){const rows=await this.api.progress();return {local:this.local(key),remote:rows.find(r=>r.save_key===key)||null}}
  async resolve(key,choice){
   if(this.closed||!KEYS.includes(key))throw Error('Session ou sauvegarde invalide.');
   const {local,remote}=await this.compare(key);if(this.closed)return;
   if(choice==='remote'){
    if(!remote)throw Error('Aucune sauvegarde distante disponible.');
    // Keep the replaced local copy; a failed backup never destroys the current one.
    if(local)this.store.setItem(this.prefix+'conflict-backup:'+key+':'+Date.now(),JSON.stringify(local));
    this.store.setItem(this.prefix+key,JSON.stringify(remote.payload));this.accept(key,remote);
   }else if(choice==='local'){
    if(!local)throw Error('Aucune sauvegarde locale disponible.');
    const reply=await this.api.saveProgress(key,local,remote?.version||0);if(!reply.ok)throw Error('La version distante a changé. Comparez à nouveau.');this.accept(key,{payload:local,version:reply.version});
   }else throw Error('Choix de sauvegarde invalide.');
   this.error='';this.persist();this.changed(this.summary());
  }
  close(){this.closed=true;clearTimeout(this.timer)}
 }
 LLSync.KEYS=KEYS;LLSync.stable=stable;root.PSYLAB_LL_SYNC=LLSync;
})(typeof window==='undefined'?globalThis:window);
