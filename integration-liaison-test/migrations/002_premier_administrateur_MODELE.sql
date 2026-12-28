-- Run ONLY in the TEST project's SQL Editor AFTER 001.
-- Replace the all-zero UUID with the exact auth.users UUID of the intended
-- first administrator. No email, password or secret key is required here.
begin;
do $$
declare target_user uuid := '00000000-0000-0000-0000-000000000000';
begin
 if target_user='00000000-0000-0000-0000-000000000000'::uuid then
  raise exception 'Remplacez le UUID nul par celui du premier administrateur de test.';
 end if;
 if not exists(select 1 from public.psylab_ll_environment where singleton and environment='test') then
  raise exception 'Le module de test doit être installé avant son administration.';
 end if;
 if exists(select 1 from public.psylab_ll_roles where role='admin') then
  raise exception 'Un administrateur existe déjà : utilisez la gestion des droits de la banque.';
 end if;
 if not exists(select 1 from auth.users where id=target_user) then
  raise exception 'Compte de test introuvable dans auth.users.';
 end if;
 insert into public.psylab_ll_roles(user_id,role,granted_by) values(target_user,'admin',null);
 insert into public.psylab_ll_events(actor_id,kind,details)
 values(null,'bootstrap.admin',jsonb_build_object('target_user_id',target_user,'method','manual SQL Editor bootstrap','note','Opérateur non identifié par une session applicative.'));
end;
$$;
commit;
