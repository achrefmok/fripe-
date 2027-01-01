-- Aucun média public sans analyse du serveur, et aucune adresse de spectateur lisible par un tiers.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(22);

insert into auth.users (id, email, raw_user_meta_data) values
  ('e0000000-0000-0000-0000-00000000000a', 'media-vendeur@test.local', '{"display_name":"Vendeur"}'),
  ('e0000000-0000-0000-0000-00000000000b', 'media-autre@test.local', '{"display_name":"Autre"}');

insert into public.shops (id, slug, name, governorate_id, city_id, status, live_enabled)
select v.id::uuid, v.slug, v.name, c.governorate_id, c.id, 'approved', true
from (values
  ('e1000000-0000-0000-0000-00000000000a', 'media-a', 'Boutique Média A'),
  ('e1000000-0000-0000-0000-00000000000b', 'media-b', 'Boutique Média B')
) as v (id, slug, name)
cross join (select id, governorate_id from public.cities where slug = 'la-marsa') c;

insert into public.shop_members (shop_id, user_id, role) values
  ('e1000000-0000-0000-0000-00000000000a', 'e0000000-0000-0000-0000-00000000000a', 'owner'),
  ('e1000000-0000-0000-0000-00000000000b', 'e0000000-0000-0000-0000-00000000000b', 'owner');

insert into public.products (id, shop_id, reference, title, category_id, condition, price_millimes)
values ('e2000000-0000-0000-0000-00000000000a', 'e1000000-0000-0000-0000-00000000000a', 'MD-1', 'Jean Média',
  (select id from public.categories where slug = 'jeans'), 'good', 30000);

insert into public.videos (id, shop_id, description)
values ('e4000000-0000-0000-0000-00000000000a', 'e1000000-0000-0000-0000-00000000000a', 'Brouillon');

insert into public.lives (id, shop_id, title, status, started_at)
values ('e3000000-0000-0000-0000-00000000000a', 'e1000000-0000-0000-0000-00000000000a', 'Live Média', 'live', now());

create function pg_temp.login(p_id text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_id, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  set local role authenticated;
$$;

create function pg_temp.logout() returns void language sql as $$
  select set_config('request.jwt.claims', '', true);
  reset role;
$$;

create function pg_temp.finalize() returns void language sql as $$
  select public.finalize_video('e4000000-0000-0000-0000-00000000000a',
    'e1000000-0000-0000-0000-00000000000a/e4000000-0000-0000-0000-00000000000a/video.webm',
    'e1000000-0000-0000-0000-00000000000a/e4000000-0000-0000-0000-00000000000a/thumbnail.jpg', 10, 720, 1280);
$$;
grant execute on function pg_temp.finalize() to authenticated;

-- Photos et logos : la personne a le droit, mais seul le serveur dépose.
select pg_temp.login('e0000000-0000-0000-0000-00000000000a');
select throws_ok(
  $$insert into storage.objects (bucket_id, name, owner_id) values ('product-images', 'e1000000-0000-0000-0000-00000000000a/e2000000-0000-0000-0000-00000000000a/a.jpg', auth.uid()::text)$$,
  '42501', null, 'un vendeur ne dépose pas une photo de pièce sans passer par le serveur'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name, owner_id) values ('shop-assets', 'e1000000-0000-0000-0000-00000000000a/logo.png', auth.uid()::text)$$,
  '42501', null, 'ni un logo'
);
select ok(
  public.can_upload_media('product-images', 'e1000000-0000-0000-0000-00000000000a/e2000000-0000-0000-0000-00000000000a/a.jpg'),
  'le serveur apprend que le vendeur peut illustrer sa pièce'
);
select ok(public.can_upload_media('shop-assets', 'e1000000-0000-0000-0000-00000000000a/logo.png'), 'et changer son logo');
select ok(not public.can_upload_media('shop-videos', 'e1000000-0000-0000-0000-00000000000a/x.webm'), 'un autre stockage est refusé');
select pg_temp.logout();

select pg_temp.login('e0000000-0000-0000-0000-00000000000b');
select ok(
  not public.can_upload_media('product-images', 'e1000000-0000-0000-0000-00000000000a/e2000000-0000-0000-0000-00000000000a/a.jpg'),
  'une autre boutique n''a pas ce droit'
);
select pg_temp.logout();

select ok(
  not has_function_privilege('anon', 'public.can_upload_media(text,text)', 'execute'),
  'un visiteur non plus'
);

-- Vidéos : le dépôt du brouillon reste direct, la publication exige l'approbation du serveur.
select pg_temp.login('e0000000-0000-0000-0000-00000000000a');
select lives_ok(
  $$insert into storage.objects (id, bucket_id, name, owner_id, metadata) values
    ('e5000000-0000-0000-0000-000000000001', 'shop-videos', 'e1000000-0000-0000-0000-00000000000a/e4000000-0000-0000-0000-00000000000a/video.webm', auth.uid()::text, '{"size":1000}'),
    ('e5000000-0000-0000-0000-000000000002', 'shop-videos', 'e1000000-0000-0000-0000-00000000000a/e4000000-0000-0000-0000-00000000000a/thumbnail.jpg', auth.uid()::text, '{"size":10}')$$,
  'le vendeur dépose son brouillon'
);
select throws_ok($$select pg_temp.finalize()$$, 'P0001', 'forbidden', 'sans analyse, la vidéo n''est pas publiée');
select throws_ok(
  $$select public.approve_video('e4000000-0000-0000-0000-00000000000a', 'e5000000-0000-0000-0000-000000000001', 'e5000000-0000-0000-0000-000000000002')$$,
  '42501', null, 'un vendeur ne s''approuve pas lui-même'
);
select throws_ok($$select * from private.video_approvals$$, '42501', null, 'ni ne lit les approbations');
select pg_temp.logout();

-- Le serveur a analysé un autre fichier que celui qui est en place (échangé entre-temps).
set local role service_role;
select lives_ok(
  $$select public.approve_video('e4000000-0000-0000-0000-00000000000a', 'e5000000-0000-0000-0000-000000000009', 'e5000000-0000-0000-0000-000000000002')$$,
  'le serveur approuve les fichiers qu''il a lus'
);
reset role;
select pg_temp.login('e0000000-0000-0000-0000-00000000000a');
select throws_ok($$select pg_temp.finalize()$$, 'P0001', 'forbidden', 'un fichier échangé après l''analyse n''est pas publié');
select pg_temp.logout();

set local role service_role;
select public.approve_video('e4000000-0000-0000-0000-00000000000a', 'e5000000-0000-0000-0000-000000000001', 'e5000000-0000-0000-0000-000000000002');
reset role;
select pg_temp.login('e0000000-0000-0000-0000-00000000000a');
select lives_ok($$select pg_temp.finalize()$$, 'analysée et approuvée, la vidéo est publiée');
select pg_temp.logout();
select is((select status::text from public.videos where id = 'e4000000-0000-0000-0000-00000000000a'), 'published', 'elle est bien publiée');

-- Signalisation du Live.
set local role anon;
select ok(not private.live_video_access('live-video:e3000000-0000-0000-0000-00000000000a', false), 'un visiteur ne lit pas les demandes des spectateurs');
select ok(private.live_video_access('live-video:e3000000-0000-0000-0000-00000000000a', true), 'il peut envoyer la sienne');
select ok(private.live_video_access('live-video:e3000000-0000-0000-0000-00000000000a:shop', false), 'et lire la réponse de la boutique');
select ok(not private.live_video_access('live-video:e3000000-0000-0000-0000-00000000000a:shop', true), 'sans pouvoir répondre à sa place');
reset role;

select pg_temp.login('e0000000-0000-0000-0000-00000000000b');
select ok(not private.live_video_access('live-video:e3000000-0000-0000-0000-00000000000a', false), 'une autre boutique ne lit pas les demandes');
select pg_temp.logout();

select pg_temp.login('e0000000-0000-0000-0000-00000000000a');
select ok(private.live_video_access('live-video:e3000000-0000-0000-0000-00000000000a', false), 'la boutique qui diffuse les lit');
select ok(private.live_video_access('live-video:e3000000-0000-0000-0000-00000000000a:shop', true), 'et y répond');
select pg_temp.logout();

select * from finish();
rollback;
