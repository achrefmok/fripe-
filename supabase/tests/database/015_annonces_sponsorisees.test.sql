-- Annonces sponsorisées : le public ne lit que celles en cours, seule l'administration écrit.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(17);

insert into auth.users (id, email, raw_user_meta_data) values
  ('f5000000-0000-0000-0000-00000000000a', 'pub-admin@test.local', '{"display_name":"Admin"}'),
  ('f5000000-0000-0000-0000-00000000000b', 'pub-client@test.local', '{"display_name":"Client"}');

insert into auth.mfa_factors (id, user_id, factor_type, status, created_at, updated_at) values
  ('f6000000-0000-0000-0000-00000000000a', 'f5000000-0000-0000-0000-00000000000a', 'totp', 'verified', now(), now());
insert into auth.sessions (id, user_id, created_at, updated_at, aal) values
  ('f7000000-0000-0000-0000-00000000000a', 'f5000000-0000-0000-0000-00000000000a', now(), now(), 'aal2');
insert into public.platform_admins (user_id) values ('f5000000-0000-0000-0000-00000000000a');
update public.platform_admins set created_at = now() - interval '1 hour' where user_id = 'f5000000-0000-0000-0000-00000000000a';

create function pg_temp.login(p_id text, p_aal text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_id, 'role', 'authenticated', 'aal', p_aal,
    'iat', extract(epoch from now())::bigint, 'session_id', 'f7000000-0000-0000-0000-00000000000a')::text, true);
  set local role authenticated;
$$;

create function pg_temp.today() returns date language sql as $$ select (now() at time zone 'Africa/Tunis')::date $$;

create function pg_temp.ad(p_name text, p_link text, p_start integer, p_end integer, p_active boolean) returns void language sql as $$
  insert into public.sponsored_ads (advertiser, title_fr, title_ar, image_path, link, starts_on, ends_on, is_active)
  values (p_name, 'Titre', 'عنوان', 'image.jpg', p_link, pg_temp.today() + p_start, pg_temp.today() + p_end, p_active);
$$;
grant execute on all functions in schema pg_temp to anon, authenticated;

delete from public.sponsored_ads;
select pg_temp.ad('En cours', '/boutiques', 0, 0, true);
select pg_temp.ad('Sans fin', 'https://exemple.tn/a', -3, null, true);
select pg_temp.ad('Pause', '/boutiques', 0, 5, false);
select pg_temp.ad('Demain', '/boutiques', 1, 5, true);
select pg_temp.ad('Finie', '/boutiques', -5, -1, true);

set local role anon;
select bag_eq('select advertiser from public.sponsored_ads', array['En cours', 'Sans fin'], 'un visiteur ne lit que les annonces en cours');
select throws_ok($$select pg_temp.ad('Pirate', '/', 0, 1, true)$$, '42501', null, 'un visiteur ne publie rien');
reset role;

select pg_temp.login('f5000000-0000-0000-0000-00000000000b', 'aal1');
select is((select count(*)::integer from public.sponsored_ads), 2, 'un client ne lit que les annonces en cours');
select throws_ok($$select pg_temp.ad('Pirate', '/', 0, 1, true)$$, '42501', null, 'un client ne publie rien');
select is_empty('update public.sponsored_ads set link = ''/pirate'' returning id', 'un client ne modifie rien');
select is_empty('delete from public.sponsored_ads returning id', 'un client ne supprime rien');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('sponsored-ads', 'x.jpg')$$, '42501', null, 'un client ne dépose pas d''image');
reset role;

select pg_temp.login('f5000000-0000-0000-0000-00000000000a', 'aal1');
select is((select count(*)::integer from public.sponsored_ads), 2, 'un admin sans second facteur est un client ordinaire');
reset role;

select pg_temp.login('f5000000-0000-0000-0000-00000000000a', 'aal2');
select is((select count(*)::integer from public.sponsored_ads), 5, 'l''administration les lit toutes');
select lives_ok($$select pg_temp.ad('Nouvelle', '/', 0, 1, true)$$, 'l''administration publie');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('sponsored-ads', 'x.jpg')$$, 'l''administration dépose une image');
select throws_ok($$select pg_temp.ad('Script', 'javascript:alert(1)', 0, 1, true)$$, '23514', null, 'pas de lien javascript');
select throws_ok($$select pg_temp.ad('Relatif', '//pirate.tn', 0, 1, true)$$, '23514', null, 'pas de lien « // »');
select throws_ok($$select pg_temp.ad('Barre', '/\pirate.tn', 0, 1, true)$$, '23514', null, 'pas de lien « /\ »');
select throws_ok($$select pg_temp.ad('Http', 'http://exemple.tn', 0, 1, true)$$, '23514', null, 'pas de lien http');
select throws_ok($$select pg_temp.ad('Dates', '/', 3, 1, true)$$, '23514', null, 'la fin ne précède pas le début');
reset role;

select ok(exists (select 1 from public.audit_logs where action = 'sponsored_ads.insert' and metadata ->> 'advertiser' = 'Nouvelle'), 'chaque publication est journalisée');

select * from finish();
rollback;
