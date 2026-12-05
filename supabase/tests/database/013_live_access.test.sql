begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(17);

insert into auth.users (id, email, raw_user_meta_data) values
  ('d0000000-0000-0000-0000-00000000000a', 'live-autorise@test.local', '{"display_name":"Autorisée"}'),
  ('d0000000-0000-0000-0000-00000000000b', 'live-refuse@test.local', '{"display_name":"Refusée"}'),
  ('d0000000-0000-0000-0000-00000000000c', 'live-admin@test.local', '{"display_name":"Admin"}');

insert into auth.mfa_factors (id, user_id, factor_type, status, created_at, updated_at)
values (gen_random_uuid(), 'd0000000-0000-0000-0000-00000000000c', 'totp', 'verified', now(), now());
insert into public.platform_admins (user_id) values ('d0000000-0000-0000-0000-00000000000c');

insert into public.shops (id, slug, name, governorate_id, city_id, status)
select v.id::uuid, v.slug, v.name, c.governorate_id, c.id, 'approved'
from (values
  ('d1000000-0000-0000-0000-00000000000a', 'live-a', 'Boutique Live A'),
  ('d1000000-0000-0000-0000-00000000000b', 'live-b', 'Boutique Live B')
) as v (id, slug, name)
cross join (select id, governorate_id from public.cities where slug = 'la-marsa') c;

insert into public.shop_members (shop_id, user_id, role) values
  ('d1000000-0000-0000-0000-00000000000a', 'd0000000-0000-0000-0000-00000000000a', 'owner'),
  ('d1000000-0000-0000-0000-00000000000b', 'd0000000-0000-0000-0000-00000000000b', 'owner');

insert into public.products (id, shop_id, reference, title, category_id, condition, price_millimes, publication_status, published_at)
select v.id::uuid, v.shop::uuid, v.ref, v.title, (select id from public.categories where slug = 'jeans'), 'good', 30000, 'published', now()
from (values
  ('d2000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-00000000000a', 'LV-1', 'Jean Live A'),
  ('d2000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-00000000000b', 'LV-2', 'Jean Live B')
) as v (id, shop, ref, title);

-- Un Live déjà programmé par la boutique B, avant toute autorisation (données existantes).
insert into public.lives (id, shop_id, title) values
  ('d3000000-0000-0000-0000-00000000000b', 'd1000000-0000-0000-0000-00000000000b', 'Live ancien B');

create function pg_temp.login(p_id text, p_aal text default 'aal1') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_id, 'role', 'authenticated', 'aal', p_aal)::text, true);
  set local role authenticated;
$$;

create function pg_temp.logout() returns void language sql as $$
  select set_config('request.jwt.claims', '', true);
  reset role;
$$;

-- Par défaut, aucune boutique n'est autorisée.
select is(
  (select count(*)::int from public.shops where id::text like 'd1000000-%' and live_enabled),
  0, 'les boutiques partent sans accès au Live'
);

-- La boutique ne peut pas s'autoriser elle-même, ni par la table, ni par la fonction.
select pg_temp.login('d0000000-0000-0000-0000-00000000000a');
select throws_ok(
  $$update public.shops set live_enabled = true where id = 'd1000000-0000-0000-0000-00000000000a'$$,
  '42501', null, 'la boutique ne peut pas modifier live_enabled'
);
select throws_ok(
  $$select public.set_shop_live_access('d1000000-0000-0000-0000-00000000000a', true)$$,
  'P0001', 'forbidden', 'seul un administrateur change l''autorisation'
);

-- Sans autorisation : ni création, ni démarrage, même par un appel direct.
select throws_ok(
  $$select public.save_live(null, 'd1000000-0000-0000-0000-00000000000a', 'Mon Live', '', null, array['d2000000-0000-0000-0000-000000000001']::uuid[], null)$$,
  'P0001', 'live_not_allowed', 'création refusée sans autorisation'
);
select pg_temp.logout();

select pg_temp.login('d0000000-0000-0000-0000-00000000000b');
select throws_ok(
  $$select public.start_live('d3000000-0000-0000-0000-00000000000b')$$,
  'P0001', 'live_not_allowed', 'démarrage refusé sans autorisation, même pour un Live existant'
);
-- La boutique garde la main pour retirer un ancien Live.
select lives_ok(
  $$select public.withdraw_live('d3000000-0000-0000-0000-00000000000b')$$,
  'un Live programmé peut toujours être supprimé'
);
select pg_temp.logout();

-- Un administrateur sans second facteur ne peut rien changer.
select pg_temp.login('d0000000-0000-0000-0000-00000000000c', 'aal1');
select throws_ok(
  $$select public.set_shop_live_access('d1000000-0000-0000-0000-00000000000a', true)$$,
  'P0001', 'forbidden', 'l''administration exige le second facteur'
);
select pg_temp.logout();

select pg_temp.login('d0000000-0000-0000-0000-00000000000c', 'aal2');
select lives_ok(
  $$select public.set_shop_live_access('d1000000-0000-0000-0000-00000000000a', true)$$,
  'l''administrateur autorise la boutique A'
);
select pg_temp.logout();

select ok(
  (select live_enabled from public.shops where id = 'd1000000-0000-0000-0000-00000000000a'),
  'la boutique A est autorisée'
);
select ok(
  exists (select 1 from public.audit_logs where action = 'shop.live_enabled' and entity_id = 'd1000000-0000-0000-0000-00000000000a'),
  'l''autorisation est journalisée'
);

-- Boutique autorisée : créer, démarrer, mettre une pièce en avant.
select pg_temp.login('d0000000-0000-0000-0000-00000000000a');
create temp table live_a (id uuid) on commit drop;
grant all on live_a to authenticated;
insert into live_a
select public.save_live(null, 'd1000000-0000-0000-0000-00000000000a', 'Mon Live', '', null, array['d2000000-0000-0000-0000-000000000001']::uuid[], null);
select lives_ok($$select public.start_live((select id from live_a))$$, 'la boutique autorisée démarre son Live');
select lives_ok(
  $$select public.pin_live_product((select id from live_a), 'd2000000-0000-0000-0000-000000000001')$$,
  'la boutique autorisée met une pièce en avant'
);
select ok(
  private.live_video_access('live-video:' || (select id from live_a) || ':shop', true),
  'la boutique autorisée diffuse sur son canal vidéo'
);
select pg_temp.logout();

-- Retrait : effet immédiat, le direct en cours se termine.
select pg_temp.login('d0000000-0000-0000-0000-00000000000c', 'aal2');
select lives_ok(
  $$select public.set_shop_live_access('d1000000-0000-0000-0000-00000000000a', false)$$,
  'l''administrateur retire l''autorisation'
);
select pg_temp.logout();

select is(
  (select status::text from public.lives where id = (select id from live_a)),
  'ended', 'le direct en cours est terminé au retrait'
);

select pg_temp.login('d0000000-0000-0000-0000-00000000000a');
select throws_ok(
  $$select public.save_live(null, 'd1000000-0000-0000-0000-00000000000a', 'Encore un Live', '', null, '{}'::uuid[], null)$$,
  'P0001', 'live_not_allowed', 'après le retrait, plus de création'
);
select ok(
  not private.live_video_access('live-video:' || (select id from live_a) || ':shop', true),
  'après le retrait, plus de diffusion'
);
select pg_temp.logout();

select * from finish();
rollback;
