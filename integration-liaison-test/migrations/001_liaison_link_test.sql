-- PSYLAB / Liaison Link integration 0.2.0 — install ONLY in a test Supabase project.
-- Additive: no modification of profiles, course_progress or other PSYLAB modules.
begin;
create schema if not exists psylab_ll_private;
revoke all on schema psylab_ll_private from public;
grant usage on schema psylab_ll_private to authenticated;

create table public.psylab_ll_environment (
 singleton boolean primary key default true check(singleton),
 environment text not null check(environment='test'),
 integration_version text not null,
 source_sha256 text not null,
 installed_at timestamptz not null default now()
);
insert into public.psylab_ll_environment values(true,'test','0.2.0','c014381ec130d3f8be87ab88c9dc1c32db34515d2ece80ad974ea8bbec31bb97',now());

create table public.psylab_ll_roles (
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null check(role in ('teacher','reviewer','publisher','admin')),
 granted_by uuid references auth.users(id), granted_at timestamptz not null default now(),
 primary key(user_id,role)
);
create table public.psylab_ll_progress (
 user_id uuid not null references auth.users(id) on delete cascade,
 save_key text not null check(save_key in ('psylab-liaison-mentor-v53','psylab-liaison-school-v5','psylab-liaison-link-v4')),
 payload jsonb not null check(jsonb_typeof(payload)='object'),
 version bigint not null default 0 check(version>=0),
 source_version text not null default 'V5.3',updated_at timestamptz not null default now(),
 primary key(user_id,save_key)
);
create table public.psylab_ll_missions (
 id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id),
 title text not null check(char_length(title) between 1 and 200),
 status text not null default 'draft' check(status in ('draft','in_review','changes_requested','validated','published','archived')),
 revision integer not null check(revision>=1), published_revision integer,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check(published_revision is null or published_revision=revision),
 check((status='published')=(published_revision is not null))
);
create table public.psylab_ll_revisions (
 mission_id uuid not null references public.psylab_ll_missions(id),revision integer not null check(revision>=1),
 payload jsonb not null check(jsonb_typeof(payload)='object'),objectives text not null,
 ai_declaration text not null,contribution text not null,
 source_version text not null default 'V5.3',created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),primary key(mission_id,revision)
);
create table public.psylab_ll_reviews (
 id uuid primary key default gen_random_uuid(),mission_id uuid not null,revision integer not null,
 reviewer_id uuid not null references auth.users(id),
 decision text not null check(decision in ('changes_requested','validated')),
 notes text not null check(char_length(btrim(notes))>=20),
 scientific_attestation boolean not null,
 created_at timestamptz not null default now(),
 foreign key(mission_id,revision) references public.psylab_ll_revisions(mission_id,revision),
 check(decision<>'validated' or scientific_attestation)
);
create table public.psylab_ll_events (
 id bigint generated always as identity primary key,
 actor_id uuid references auth.users(id),mission_id uuid references public.psylab_ll_missions(id),
 revision integer,kind text not null,details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),integration_version text not null default '0.2.0'
);
create index psylab_ll_missions_status_idx on public.psylab_ll_missions(status,updated_at desc);
create index psylab_ll_reviews_revision_idx on public.psylab_ll_reviews(mission_id,revision);
create index psylab_ll_events_mission_idx on public.psylab_ll_events(mission_id,id);

create function psylab_ll_private.has_role(wanted text[]) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.psylab_ll_roles r where r.user_id=auth.uid() and r.role=any(wanted));
$$;
create function psylab_ll_private.staff() returns boolean
language sql stable security definer set search_path='' as $$
 select psylab_ll_private.has_role(array['teacher','reviewer','publisher','admin']);
$$;
create function psylab_ll_private.can_read(mid uuid,rev integer) returns boolean
language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and (psylab_ll_private.staff() or exists(
 select 1 from public.psylab_ll_missions m where m.id=mid and m.status='published' and m.published_revision=rev));
$$;
create function psylab_ll_private.event(mid uuid,rev integer,action text,meta jsonb default '{}'::jsonb) returns void
language sql security definer set search_path='' as $$
 insert into public.psylab_ll_events(actor_id,mission_id,revision,kind,details) values(auth.uid(),mid,rev,action,meta);
$$;

-- These checks validate the game format, never clinical correctness.
create function psylab_ll_private.assert_payload(p jsonb) returns void
language plpgsql set search_path='' as $$
declare k text;item jsonb;observation jsonb;
begin
 if jsonb_typeof(p) is distinct from 'object' or octet_length(p::text)>1000000 then raise exception 'Format ou taille de mission invalide.' using errcode='22023';end if;
 foreach k in array array['id','title','ward','room','patient','intro','call','diagnosis','summary','pitfall'] loop
  if jsonb_typeof(p->k) is distinct from 'string' or char_length(btrim(p->>k))=0 then raise exception 'Champ obligatoire : %',k using errcode='22023';end if;
 end loop;
 if (p->>'id')!~'^LL-[A-Z0-9-]+$' or p->'fiction' is distinct from 'true'::jsonb then raise exception 'Une mission fictive avec un identifiant LL-… est requise.' using errcode='22023';end if;
 if (p->>'level')!~'^[1-4]$' or jsonb_typeof(p->'level') is distinct from 'number' then raise exception 'Niveau 1 à 4 requis.' using errcode='22023';end if;
 foreach k in array array['anchors','gameAnchors'] loop
  if jsonb_typeof(p->k) is distinct from 'array' or jsonb_array_length(p->k)<>3 then raise exception 'Trois axes sont requis.' using errcode='22023';end if;
  for item in select value from jsonb_array_elements(p->k) loop if jsonb_typeof(item)<>'string' or btrim(item#>>'{}')='' then raise exception 'Axe invalide.' using errcode='22023';end if;end loop;
 end loop;
 foreach k in array array['docs','dialogues'] loop
  if jsonb_typeof(p->k) is distinct from 'array' or jsonb_array_length(p->k)<>4 then raise exception 'Quatre documents ou interlocuteurs sont requis.' using errcode='22023';end if;
  for item in select value from jsonb_array_elements(p->k) loop
   if jsonb_typeof(item)<>'array' or jsonb_array_length(item)<>3 or jsonb_typeof(item->0)<>'string' or jsonb_typeof(item->1)<>'string' or jsonb_typeof(item->2)<>'array' or jsonb_array_length(item->2)<>2 then raise exception 'Structure de document ou dialogue invalide.' using errcode='22023';end if;
   for observation in select value from jsonb_array_elements(item->2) loop
    if jsonb_typeof(observation)<>'array' or jsonb_array_length(observation)<>(case when k='docs' then 3 else 4 end) then raise exception 'Structure d’indice invalide.' using errcode='22023';end if;
    if k='dialogues' then
     if jsonb_typeof(observation->0)<>'string' then raise exception 'Question invalide.' using errcode='22023';end if;
     observation=observation-0;
    end if;
    if jsonb_typeof(observation->0)<>'string' or (observation->>1)!~'^(-1|0|1|2)$' or jsonb_typeof(observation->1)<>'number' or jsonb_typeof(observation->2)<>'string' then raise exception 'Indice ou classification invalide.' using errcode='22023';end if;
   end loop;
  end loop;
 end loop;
 if jsonb_typeof(p->'actions') is distinct from 'array' or jsonb_array_length(p->'actions')<>6 then raise exception 'Six interventions requises.' using errcode='22023';end if;
 for item in select value from jsonb_array_elements(p->'actions') loop
  if jsonb_typeof(item)<>'array' or jsonb_array_length(item)<>3 or jsonb_typeof(item->0)<>'string' or (item->>1)!~'^[0-2]$' or jsonb_typeof(item->1)<>'number' or jsonb_typeof(item->2)<>'string' then raise exception 'Intervention invalide.' using errcode='22023';end if;
 end loop;
 if jsonb_typeof(p->'refs') is distinct from 'array' or jsonb_array_length(p->'refs')<1 then raise exception 'Référence requise.' using errcode='22023';end if;
 for item in select value from jsonb_array_elements(p->'refs') loop
  if jsonb_typeof(item)<>'array' or jsonb_array_length(item)<>2 or jsonb_typeof(item->0)<>'string' or jsonb_typeof(item->1)<>'string' or (item->>1)!~'^https?://' then raise exception 'Référence HTTP(S) requise.' using errcode='22023';end if;
 end loop;
 if jsonb_typeof(p#>'{differential,hypotheses}') is distinct from 'array' or jsonb_array_length(p#>'{differential,hypotheses}')<>3 or jsonb_typeof(p#>'{differential,rows}') is distinct from 'array' or jsonb_array_length(p#>'{differential,rows}')<1 then raise exception 'Différentiel invalide.' using errcode='22023';end if;
 for item in select value from jsonb_array_elements(p#>'{differential,hypotheses}') loop if jsonb_typeof(item) is distinct from 'string' or btrim(item#>>'{}')='' then raise exception 'Hypothèse invalide.' using errcode='22023';end if;end loop;
 for item in select value from jsonb_array_elements(p#>'{differential,rows}') loop
  if (item->>'id')!~'^[0-7]$' or jsonb_typeof(item->'id') is distinct from 'number' or jsonb_typeof(item->'expected') is distinct from 'array' or jsonb_array_length(item->'expected')<>3 then raise exception 'Ligne différentielle invalide.' using errcode='22023';end if;
  for observation in select value from jsonb_array_elements(item->'expected') loop if observation#>>'{}' not in ('+','-','?') then raise exception 'Relation différentielle invalide.' using errcode='22023';end if;end loop;
 end loop;
 if jsonb_typeof(p#>'{tool,title}') is distinct from 'string' or jsonb_typeof(p#>'{tool,items}') is distinct from 'array' or jsonb_array_length(p#>'{tool,items}')<1 then raise exception 'Trousse clinique invalide.' using errcode='22023';end if;
 for item in select value from jsonb_array_elements(p#>'{tool,items}') loop
  if jsonb_typeof(item)<>'array' or jsonb_array_length(item)<>3 or jsonb_typeof(item->0)<>'string' or jsonb_typeof(item->1)<>'string' or jsonb_typeof(item->2) is distinct from 'number' or (item->>2)!~'^[0-7]$' then raise exception 'Élément de trousse invalide.' using errcode='22023';end if;
 end loop;
 if p ? 'alternatives' then
  if jsonb_typeof(p->'alternatives') is distinct from 'object' then raise exception 'Alternatives invalides.' using errcode='22023';end if;
  for item in select value from jsonb_each(p->'alternatives') loop
   if jsonb_typeof(item)<>'array' or jsonb_array_length(item)=0 then raise exception 'Alternative invalide.' using errcode='22023';end if;
   for observation in select value from jsonb_array_elements(item) loop if jsonb_typeof(observation) is distinct from 'number' or observation#>>'{}' !~'^[0-2]$' then raise exception 'Classe alternative invalide.' using errcode='22023';end if;end loop;
  end loop;
 end if;
end;
$$;

create function public.psylab_ll_capabilities() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Connexion requise.' using errcode='42501';end if;
 return jsonb_build_object('environment','test','integration_version','0.2.0','user_id',auth.uid(),'roles',coalesce((select jsonb_agg(r.role order by r.role) from public.psylab_ll_roles r where r.user_id=auth.uid()),'[]'::jsonb));
end;
$$;

create function public.psylab_ll_save_progress(p_save_key text,p_payload jsonb,p_expected_version bigint) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid=auth.uid();current_row public.psylab_ll_progress;
begin
 if u is null then raise exception 'Connexion requise.' using errcode='42501';end if;
 if p_save_key not in ('psylab-liaison-mentor-v53','psylab-liaison-school-v5','psylab-liaison-link-v4') or jsonb_typeof(p_payload) is distinct from 'object' or octet_length(p_payload::text)>2000000 or p_expected_version is null or p_expected_version<0 then raise exception 'Sauvegarde invalide.' using errcode='22023';end if;
 insert into public.psylab_ll_progress(user_id,save_key,payload,version) values(u,p_save_key,'{}',0) on conflict do nothing;
 select * into current_row from public.psylab_ll_progress where user_id=u and save_key=p_save_key for update;
 if current_row.version<>p_expected_version and current_row.payload<>p_payload then return jsonb_build_object('ok',false,'reason','conflict','version',current_row.version);end if;
 if current_row.payload<>p_payload or current_row.version=0 then
  update public.psylab_ll_progress set payload=p_payload,version=version+1,updated_at=clock_timestamp() where user_id=u and save_key=p_save_key returning * into current_row;
 end if;
 return jsonb_build_object('ok',true,'version',current_row.version,'updated_at',current_row.updated_at);
end;
$$;

create function public.psylab_ll_save_mission(p_id uuid,p_expected_revision integer,p_payload jsonb,p_objectives text,p_ai_declaration text,p_contribution text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare m public.psylab_ll_missions;u uuid=auth.uid();next_revision integer;data jsonb;
begin
 if u is null or not psylab_ll_private.has_role(array['teacher','admin']) then raise exception 'Droit de rédaction requis.' using errcode='42501';end if;
 perform psylab_ll_private.assert_payload(p_payload);
 if p_objectives is null or p_ai_declaration is null or p_contribution is null or char_length(p_objectives)>10000 or char_length(p_contribution)>2000 or char_length(p_ai_declaration)>2000 then raise exception 'Métadonnées invalides.' using errcode='22023';end if;
 if p_id is null then
  if coalesce(p_expected_revision,0)<>0 then raise exception 'Révision initiale invalide.' using errcode='22023';end if;
  insert into public.psylab_ll_missions(owner_id,title,revision) values(u,left(p_payload->>'title',200),1) returning * into m;next_revision=1;
 else
  select * into m from public.psylab_ll_missions where id=p_id for update;
  if not found then raise exception 'Mission introuvable.' using errcode='P0002';end if;
  if m.owner_id<>u and not psylab_ll_private.has_role(array['admin']) then raise exception 'Seul le rédacteur ou l’administrateur peut créer une révision.' using errcode='42501';end if;
  if m.revision is distinct from p_expected_revision then raise exception 'Conflit de révision : rechargez avant de modifier.' using errcode='40001';end if;
  next_revision=m.revision+1;
  update public.psylab_ll_missions set title=left(p_payload->>'title',200),revision=next_revision,status='draft',published_revision=null,updated_at=clock_timestamp() where id=m.id;
 end if;
 -- A revised mission has its own game identifier: old completions must not
 -- appear as completions of new clinical content.
 data=jsonb_set(p_payload,'{id}',to_jsonb('LL-C-'||upper(m.id::text)||'-R'||next_revision));
 insert into public.psylab_ll_revisions(mission_id,revision,payload,objectives,ai_declaration,contribution,created_by) values(m.id,next_revision,data,p_objectives,p_ai_declaration,p_contribution,u);
 perform psylab_ll_private.event(m.id,next_revision,'revision.created',jsonb_build_object('source_version','V5.3','assistance_ai_declared',p_ai_declaration));
 return jsonb_build_object('id',m.id,'revision',next_revision,'status','draft');
end;
$$;

create function public.psylab_ll_transition(p_id uuid,p_revision integer,p_action text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare m public.psylab_ll_missions;r public.psylab_ll_revisions;target text;
begin
 if auth.uid() is null then raise exception 'Connexion requise.' using errcode='42501';end if;
 select * into m from public.psylab_ll_missions where id=p_id for update;
 if not found then raise exception 'Mission introuvable.' using errcode='P0002';end if;
 if m.revision is distinct from p_revision then raise exception 'Conflit de révision.' using errcode='40001';end if;
 select * into r from public.psylab_ll_revisions where mission_id=p_id and revision=p_revision;
 if p_action='submit' then
  if not psylab_ll_private.has_role(array['teacher','admin']) or (m.owner_id<>auth.uid() and not psylab_ll_private.has_role(array['admin'])) then raise exception 'Droit de rédaction requis.' using errcode='42501';end if;
  if m.status not in ('draft','changes_requested') then raise exception 'Mission non soumissible dans cet état.' using errcode='22023';end if;
  perform psylab_ll_private.assert_payload(r.payload);
  if char_length(btrim(r.objectives))<10 or btrim(r.ai_declaration) in ('','Non renseigné') or r.payload::text ~* '(À RÉDIGER|A REDIGER|example\.invalid)' then raise exception 'Complétez les contenus, les objectifs et la déclaration IA avant la relecture.' using errcode='22023';end if;
  target='in_review';
 elsif p_action='publish' then
  if not psylab_ll_private.has_role(array['publisher','admin']) then raise exception 'Droit de publication requis.' using errcode='42501';end if;
  if m.status<>'validated' or not exists(select 1 from public.psylab_ll_reviews v where v.mission_id=m.id and v.revision=m.revision and v.decision='validated' and v.scientific_attestation) then raise exception 'Une validation scientifique de cette révision est requise.' using errcode='22023';end if;
  target='published';
 elsif p_action='withdraw' then
  if not psylab_ll_private.has_role(array['publisher','admin']) or m.status<>'published' then raise exception 'Retrait non autorisé.' using errcode='42501';end if;
  target='validated';
 elsif p_action='archive' then
  if not psylab_ll_private.has_role(array['publisher','admin']) then raise exception 'Archivage non autorisé.' using errcode='42501';end if;
  target='archived';
 else raise exception 'Action inconnue.' using errcode='22023';end if;
 update public.psylab_ll_missions set status=target,published_revision=case when target='published' then revision else null end,updated_at=clock_timestamp() where id=p_id;
 perform psylab_ll_private.event(p_id,p_revision,'mission.'||p_action,jsonb_build_object('from',m.status,'to',target));
 return jsonb_build_object('id',p_id,'revision',p_revision,'status',target);
end;
$$;

create function public.psylab_ll_review(p_id uuid,p_revision integer,p_decision text,p_notes text,p_scientific_attestation boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare m public.psylab_ll_missions;r public.psylab_ll_revisions;
begin
 if auth.uid() is null or not psylab_ll_private.has_role(array['reviewer']) then raise exception 'Droit de relecture scientifique requis.' using errcode='42501';end if;
 select * into m from public.psylab_ll_missions where id=p_id for update;
 if not found then raise exception 'Mission introuvable.' using errcode='P0002';end if;
 select * into r from public.psylab_ll_revisions where mission_id=p_id and revision=p_revision;
 if m.revision is distinct from p_revision or r.mission_id is null then raise exception 'Conflit de révision.' using errcode='40001';end if;
 if m.status<>'in_review' then raise exception 'La mission doit être en relecture.' using errcode='22023';end if;
 if auth.uid() in (m.owner_id,r.created_by) then raise exception 'La relecture requiert un compte distinct de celui du rédacteur de la mission et de la révision.' using errcode='42501';end if;
 if p_decision not in ('changes_requested','validated') or p_notes is null or char_length(btrim(p_notes))<20 or p_scientific_attestation is null or (p_decision='validated' and not p_scientific_attestation) then raise exception 'Compte rendu et attestation de relecture requis.' using errcode='22023';end if;
 insert into public.psylab_ll_reviews(mission_id,revision,reviewer_id,decision,notes,scientific_attestation) values(p_id,p_revision,auth.uid(),p_decision,p_notes,p_scientific_attestation);
 update public.psylab_ll_missions set status=p_decision,updated_at=clock_timestamp() where id=p_id;
 perform psylab_ll_private.event(p_id,p_revision,'review.'||p_decision,jsonb_build_object('scientific_attestation',p_scientific_attestation));
 return jsonb_build_object('id',p_id,'revision',p_revision,'status',p_decision);
end;
$$;

create function public.psylab_ll_set_role(p_user_id uuid,p_role text,p_enabled boolean,p_reason text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not psylab_ll_private.has_role(array['admin']) then raise exception 'Administration requise.' using errcode='42501';end if;
 if p_role not in ('teacher','reviewer','publisher','admin') or p_reason is null or char_length(btrim(p_reason))<10 or p_enabled is null then raise exception 'Rôle et motif explicite requis.' using errcode='22023';end if;
 perform pg_advisory_xact_lock(90425301);
 if not p_enabled and p_role='admin' and exists(select 1 from public.psylab_ll_roles where user_id=p_user_id and role='admin') and (select count(*)from public.psylab_ll_roles where role='admin')<=1 then raise exception 'Conservez au moins un administrateur.' using errcode='22023';end if;
 if p_enabled then insert into public.psylab_ll_roles(user_id,role,granted_by) values(p_user_id,p_role,auth.uid()) on conflict do nothing;
 else delete from public.psylab_ll_roles where user_id=p_user_id and role=p_role;end if;
 perform psylab_ll_private.event(null,null,case when p_enabled then 'role.granted' else 'role.revoked' end,jsonb_build_object('user_id',p_user_id,'role',p_role,'reason',p_reason));
end;
$$;

-- RLS remains effective even if a caller skips all interface controls.
alter table public.psylab_ll_environment enable row level security;
alter table public.psylab_ll_roles enable row level security;
alter table public.psylab_ll_progress enable row level security;
alter table public.psylab_ll_missions enable row level security;
alter table public.psylab_ll_revisions enable row level security;
alter table public.psylab_ll_reviews enable row level security;
alter table public.psylab_ll_events enable row level security;
create policy ll_environment_read on public.psylab_ll_environment for select to authenticated using(true);
create policy ll_roles_read on public.psylab_ll_roles for select to authenticated using(user_id=(select auth.uid()) or psylab_ll_private.has_role(array['admin']));
create policy ll_progress_read on public.psylab_ll_progress for select to authenticated using(user_id=(select auth.uid()));
create policy ll_missions_read on public.psylab_ll_missions for select to authenticated using(status='published' or psylab_ll_private.staff());
create policy ll_revisions_read on public.psylab_ll_revisions for select to authenticated using(psylab_ll_private.can_read(mission_id,revision));
create policy ll_reviews_read on public.psylab_ll_reviews for select to authenticated using(psylab_ll_private.staff());
create policy ll_events_read on public.psylab_ll_events for select to authenticated using(psylab_ll_private.staff());
revoke all on public.psylab_ll_environment,public.psylab_ll_roles,public.psylab_ll_progress,public.psylab_ll_missions,public.psylab_ll_revisions,public.psylab_ll_reviews,public.psylab_ll_events from public,anon,authenticated;
grant select on public.psylab_ll_environment,public.psylab_ll_roles,public.psylab_ll_progress,public.psylab_ll_missions,public.psylab_ll_revisions,public.psylab_ll_reviews,public.psylab_ll_events to authenticated;
revoke all on all functions in schema psylab_ll_private from public,anon,authenticated;
grant execute on function psylab_ll_private.has_role(text[]),psylab_ll_private.staff(),psylab_ll_private.can_read(uuid,integer) to authenticated;
revoke all on function public.psylab_ll_capabilities(),public.psylab_ll_save_progress(text,jsonb,bigint),public.psylab_ll_save_mission(uuid,integer,jsonb,text,text,text),public.psylab_ll_transition(uuid,integer,text),public.psylab_ll_review(uuid,integer,text,text,boolean),public.psylab_ll_set_role(uuid,text,boolean,text) from public,anon,authenticated;
grant execute on function public.psylab_ll_capabilities(),public.psylab_ll_save_progress(text,jsonb,bigint),public.psylab_ll_save_mission(uuid,integer,jsonb,text,text,text),public.psylab_ll_transition(uuid,integer,text),public.psylab_ll_review(uuid,integer,text,text,boolean),public.psylab_ll_set_role(uuid,text,boolean,text) to authenticated;
comment on table public.psylab_ll_reviews is 'Déclaration scientifique par un compte distinct habilité ; la plateforme ne certifie pas à elle seule son expertise.';
comment on table public.psylab_ll_events is 'Traçabilité éditoriale ; aucun suivi automatique des résidents à des fins de recherche.';
commit;
