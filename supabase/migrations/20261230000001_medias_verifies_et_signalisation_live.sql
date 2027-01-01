-- Deux failles constatées pendant l'audit du 30/12/2026.
--
-- 1. Médias : un vendeur pouvait déposer lui-même ses photos dans le stockage, ou publier sa vidéo en
--    appelant directement finalize_video, sans passer par l'analyse automatique du serveur. Les photos
--    et logos ne sont plus déposés que par le serveur, après analyse. Une vidéo ne se publie qu'avec
--    une approbation du serveur, attachée aux fichiers exacts qui ont été analysés.
-- 2. Live : n'importe qui pouvait écouter les demandes vidéo des spectateurs, qui contiennent leur
--    adresse réseau. Seule l'équipe de la boutique les lit désormais ; les spectateurs y écrivent.
--
-- Additif pour les données : une table, deux fonctions. Aucune ligne ni aucun fichier existant n'est
-- modifié. À appliquer APRÈS le déploiement du code qui l'accompagne : l'ancien code déposait les
-- photos avec la session du vendeur, ce que cette migration refuse.

-- Photos et logos -------------------------------------------------------------------------------

drop policy product_images_insert_members on storage.objects;
drop policy listing_images_insert_sellers on storage.objects;
drop policy shop_assets_insert_managers on storage.objects;

-- Le serveur pose la question avec la session de la personne, puis dépose le fichier lui-même : les
-- mêmes règles qu'avant (boutique, annonce, nombre de fichiers), sans droit de dépôt direct.
create function public.can_upload_media(p_bucket text, p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    case p_bucket
      when 'product-images' then private.product_image_upload_allowed(p_name)
      when 'listing-images' then private.listing_image_upload_allowed(p_name)
      when 'shop-assets' then private.shop_asset_upload_allowed(p_name)
    end,
    false
  );
$$;

revoke all on function public.can_upload_media(text, text) from public, anon;
grant execute on function public.can_upload_media(text, text) to authenticated;

-- Vidéos ----------------------------------------------------------------------------------------

create table private.video_approvals (
  video_id uuid primary key references public.videos (id) on delete cascade,
  video_object uuid not null,
  thumbnail_object uuid not null,
  approved_at timestamptz not null default now()
);

alter table private.video_approvals enable row level security;
revoke all on private.video_approvals from public, anon, authenticated;

-- Réservée au serveur, après analyse. Les identifiants sont ceux des objets lus AVANT l'analyse : un
-- fichier effacé puis redéposé au même nom en a un autre, et l'approbation ne vaut plus.
create function public.approve_video(p_video_id uuid, p_video_object uuid, p_thumbnail_object uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into private.video_approvals (video_id, video_object, thumbnail_object)
  values (p_video_id, p_video_object, p_thumbnail_object)
  on conflict (video_id) do update
  set video_object = excluded.video_object,
      thumbnail_object = excluded.thumbnail_object,
      approved_at = now();
$$;

revoke all on function public.approve_video(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.approve_video(uuid, uuid, uuid) to service_role;

-- Corps identique à la version précédente, avec l'approbation en plus.
create or replace function public.finalize_video(
  p_video_id uuid,
  p_video_path text,
  p_thumbnail_path text,
  p_duration_seconds integer,
  p_width integer,
  p_height integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_video public.videos%rowtype;
  v_size bigint;
  v_max_size bigint;
  v_max_seconds integer;
  v_prefix text;
begin
  select * into v_video from public.videos v where v.id = p_video_id for update;

  if v_video.id is null or v_video.shop_id not in (select private.my_writable_shop_ids()) then
    raise exception 'forbidden';
  end if;

  if v_video.moderated_at is not null then
    raise exception 'moderated';
  end if;

  if not exists (select 1 from public.shops s where s.id = v_video.shop_id and s.status = 'approved') then
    raise exception 'shop_not_approved';
  end if;

  v_prefix := v_video.shop_id::text || '/' || v_video.id::text || '/';

  if not starts_with(p_video_path, v_prefix) or not starts_with(p_thumbnail_path, v_prefix) then
    raise exception 'forbidden';
  end if;

  select (o.metadata ->> 'size')::bigint into v_size
  from storage.objects o
  where o.bucket_id = 'shop-videos' and o.name = p_video_path;

  if v_size is null
    or not exists (
      select 1 from storage.objects o
      where o.bucket_id = 'shop-videos' and o.name = p_thumbnail_path
    ) then
    raise exception 'video_missing';
  end if;

  if not exists (
    select 1
    from private.video_approvals a
    join storage.objects v on v.id = a.video_object and v.bucket_id = 'shop-videos' and v.name = p_video_path
    join storage.objects t on t.id = a.thumbnail_object and t.bucket_id = 'shop-videos' and t.name = p_thumbnail_path
    where a.video_id = v_video.id
  ) then
    raise exception 'forbidden';
  end if;

  select (s.value #>> '{}')::bigint into v_max_size
  from public.platform_settings s where s.key = 'max_video_bytes';

  select (s.value #>> '{}')::integer into v_max_seconds
  from public.platform_settings s where s.key = 'max_video_seconds';

  if v_size > coalesce(v_max_size, 52428800) then
    raise exception 'video_too_large';
  end if;

  if p_duration_seconds < 1 or p_duration_seconds > coalesce(v_max_seconds, 60) then
    raise exception 'video_too_long';
  end if;

  update public.videos v
  set video_path = p_video_path,
      thumbnail_path = p_thumbnail_path,
      duration_seconds = p_duration_seconds,
      size_bytes = v_size,
      width = p_width,
      height = p_height,
      status = 'published',
      published_at = coalesce(v.published_at, now())
  where v.id = p_video_id;
end;
$$;

-- Signalisation du Live --------------------------------------------------------------------------

create or replace function private.live_video_access(p_topic text, p_write boolean)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_parts text[];
  v_shop uuid;
begin
  v_parts := regexp_match(
    coalesce(p_topic, ''),
    '^live-video:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(:shop)?$',
    'i'
  );

  if v_parts is null then
    return false;
  end if;

  select shop_id into v_shop from public.lives where id = v_parts[1]::uuid and status = 'live';

  if v_shop is null then
    return false;
  end if;

  -- Ouvert à tous les spectateurs : écrire une demande, lire les réponses de la boutique.
  -- Réservé à la boutique : lire les demandes, écrire les réponses.
  if (v_parts[2] is null) = p_write then
    return true;
  end if;

  return private.has_shop_role(v_shop, array['owner', 'manager', 'staff']::public.shop_role[])
    and private.shop_can_live(v_shop);
end;
$$;
