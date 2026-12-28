-- OPTIONAL: minimal identity scaffold for a NEW, EMPTY Supabase TEST project.
-- Do not run on an existing PSYLAB schema. This is not a production schema dump.
-- The complete online backends of other modules are not recreated here.
begin;
do $$begin
 if to_regclass('public.profiles') is not null or to_regclass('public.course_progress') is not null then
  raise exception 'Schéma PSYLAB existant détecté : ne pas exécuter le socle optionnel 000.';
 end if;
end$$;
create schema psylab_test_identity;
revoke all on schema psylab_test_identity from public,anon,authenticated;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text,
 cohort_code text,
 avatar_path text,
 show_avatar_public boolean not null default false,
 residency_year text,
 professional_status text,
 preferred_language text not null default 'fr' check(preferred_language in ('fr','en')),
 updated_at timestamptz not null default now()
);
-- Read contract used by the existing home/dashboard. Course-specific write RPCs
-- belong to the original PSYLAB backend and are intentionally not invented.
create table public.course_progress (
 user_id uuid not null references auth.users(id) on delete cascade,
 course_key text not null,
 course_score numeric not null default 0,
 level_scores jsonb not null default '{}'::jsonb,
 trophy_count integer not null default 0,
 updated_at timestamptz not null default now(),
 primary key(user_id,course_key)
);
alter table public.profiles enable row level security;
alter table public.course_progress enable row level security;
create policy test_profile_read on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy test_profile_update on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy test_course_progress_read on public.course_progress for select to authenticated using(user_id=(select auth.uid()));
revoke all on public.profiles,public.course_progress from public,anon,authenticated;
grant select on public.profiles,public.course_progress to authenticated;
grant update(display_name,cohort_code,avatar_path,show_avatar_public,residency_year,professional_status,preferred_language,updated_at) on public.profiles to authenticated;
create function psylab_test_identity.new_user() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,display_name)
 values(new.id,left(coalesce(nullif(btrim(new.raw_user_meta_data->>'display_name'),''),'Compte de test'),80));
 return new;
end;
$$;
revoke all on function psylab_test_identity.new_user() from public,anon,authenticated;
create trigger psylab_test_profile_created after insert on auth.users for each row execute function psylab_test_identity.new_user();
insert into public.profiles(id,display_name)
 select id,left(coalesce(nullif(btrim(raw_user_meta_data->>'display_name'),''),'Compte de test'),80) from auth.users;
comment on table public.profiles is 'Socle optionnel PSYLAB TEST : identité uniquement ; aucun droit enseignant dérivé du profil.';
commit;
