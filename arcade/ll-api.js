(function(root){
 'use strict';
 class LLApi{
  constructor(client,user){this.client=client;this.user=user;this.roles=[];this.online=false;this.closed=false;this.config=root.PSYLAB_LL_CONFIG||{enabled:false}}
  async init(){
   const cfg=this.config,base=root.PSYLAB_CONFIG||{};
   if(!cfg.enabled)return this;
   const host=root.location?.hostname||'',origin=root.location?.origin||'';
   const defaultPreview=host==='localhost'||host==='127.0.0.1'||host==='[::1]'||host.endsWith('.psylab.pages.dev');
   if(cfg.environment!=='test'||base.environment!=='test'||(cfg.allowedOrigins?.length?!cfg.allowedOrigins.includes(origin):!defaultPreview))throw Error('Cette intégration centralisée s’active uniquement dans une copie de test PSYLAB.');
   let project;try{project=new URL(base.url).hostname.split('.')[0]}catch(_){throw Error('Configurez le projet Supabase de test de cette copie PSYLAB.')}
   if((cfg.productionProjectRefs||[]).includes(project))throw Error('Le projet de production est exclu de cette intégration de test.');
   if(!this.client||!this.user?.id)throw Error('Session PSYLAB requise.');
   const data=await this.rpc('psylab_ll_capabilities');
   if(data.environment!=='test'||data.user_id!==this.user.id||!Array.isArray(data.roles))throw Error('Le contexte de test ne correspond pas au compte connecté.');
   this.roles=data.roles.filter(r=>['teacher','reviewer','publisher','admin'].includes(r));this.online=true;return this;
  }
  has(...roles){return this.online&&roles.some(r=>this.roles.includes(r))}
  get staff(){return this.has('teacher','reviewer','publisher','admin')}
  async rpc(name,args={}){if(this.closed)throw Error('Session terminée.');const {data,error}=await this.client.rpc(name,args);if(this.closed)throw Error('Session terminée.');if(error)throw Error(error.message||'Opération indisponible.');return data}
  async rows(table,build=q=>q){if(this.closed)throw Error('Session terminée.');const {data,error}=await build(this.client.from(table).select('*'));if(this.closed)throw Error('Session terminée.');if(error)throw Error(error.message||'Lecture indisponible.');return data||[]}
  progress(){return this.rows('psylab_ll_progress',q=>q.eq('user_id',this.user.id))}
  saveProgress(key,payload,version){return this.rpc('psylab_ll_save_progress',{p_save_key:key,p_payload:payload,p_expected_version:version})}
  missions(published=false){return this.rows('psylab_ll_missions',q=>(published?q.eq('status','published'):q).order('updated_at',{ascending:false}).limit(500))}
  async revision(id,revision){const rows=await this.rows('psylab_ll_revisions',q=>q.eq('mission_id',id).eq('revision',revision));if(rows.length!==1)throw Error('Révision introuvable ou accès refusé.');return rows[0]}
  async published(){const rows=await this.missions(true);return Promise.all(rows.map(async m=>({...m,...await this.revision(m.id,m.published_revision)})))}
  async mission(id,revision){const rows=await this.rows('psylab_ll_missions',q=>q.eq('id',id));if(rows.length!==1)throw Error('Mission introuvable ou accès refusé.');return {...rows[0],...await this.revision(id,revision||rows[0].revision)}}
  saveMission(data,id=null,revision=0){return this.rpc('psylab_ll_save_mission',{p_id:id,p_expected_revision:revision,p_payload:data.mission,p_objectives:data.objectives||'',p_ai_declaration:data.ai||'Non renseigné',p_contribution:data.author||'Contribution collective — préciser dans l’atelier'})}
  transition(id,revision,action){return this.rpc('psylab_ll_transition',{p_id:id,p_revision:revision,p_action:action})}
  review(id,revision,decision,notes,attest){return this.rpc('psylab_ll_review',{p_id:id,p_revision:revision,p_decision:decision,p_notes:notes,p_scientific_attestation:attest})}
  reviews(id){return this.rows('psylab_ll_reviews',q=>q.eq('mission_id',id).order('created_at',{ascending:false}))}
  events(id){return this.rows('psylab_ll_events',q=>q.eq('mission_id',id).order('id',{ascending:false}).limit(200))}
  rolesList(){return this.rows('psylab_ll_roles',q=>q.order('granted_at',{ascending:false}))}
  setRole(id,role,enabled,reason){return this.rpc('psylab_ll_set_role',{p_user_id:id,p_role:role,p_enabled:enabled,p_reason:reason})}
  close(){this.closed=true;this.online=false;this.roles=[]}
 }
 root.PSYLAB_LL_API=LLApi;
})(typeof window==='undefined'?globalThis:window);
