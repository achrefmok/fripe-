-- Live Shopping sur autorisation : seule une boutique explicitement autorisée par l'administration
-- peut programmer, modifier, démarrer et animer un Live. L'autorisation vit dans la base et chaque
-- fonction du Live la vérifie : masquer un bouton dans l'interface ne suffit pas, un appel direct à
-- l'API est refusé de la même façon.
--
-- Additif : une colonne, deux fonctions. Les fonctions existantes gardent leur corps à l'identique,
-- avec une vérification de plus. Aucune donnée existante n'est modifiée : toutes les boutiques
-- partent non autorisées, l'administration active celles qu'elle choisit.

alter table public.shops add column live_enabled boolean not null default false;

-- La colonne n'entre pas dans les colonnes que la boutique peut modifier elle-même
-- (grant update (name, description, phone, governorate_id, city_id, logo_path, cover_path)) :
-- seule set_shop_live_access la change.

create function private.shop_can_live(p_shop uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.shops s where s.id = p_shop and s.status = 'approved' and s.live_enabled
  );
$$;

revoke all on function private.shop_can_live(uuid) from public;
grant execute on function private.shop_can_live(uuid) to anon, authenticated, service_role;

-- Activer ou retirer l'accès au Live d'une boutique. Le retrait prend effet tout de suite : un direct
-- en cours est terminé, ce qui ferme aussi ses canaux vidéo.
create function public.set_shop_live_access(p_shop_id uuid, p_enabled boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ended integer := 0;
begin
  if not private.is_platform_admin() then
    raise exception 'forbidden';
  end if;

  if p_enabled is null then
    raise exception 'invalid_input';
  end if;

  update public.shops set live_enabled = p_enabled where id = p_shop_id;
  if not found then
    raise exception 'not_found';
  end if;

  if not p_enabled then
    update public.lives
    set status = 'ended', ended_at = now(), pinned_product_id = null
    where shop_id = p_shop_id and status = 'live';
    get diagnostics v_ended = row_count;
  end if;

  perform private.log_audit(
    case when p_enabled then 'shop.live_enabled' else 'shop.live_disabled' end,
    'shop', p_shop_id::text, jsonb_build_object('ended_lives', v_ended)
  );
end;
$$;

revoke all on function public.set_shop_live_access(uuid, boolean) from public, anon;
grant execute on function public.set_shop_live_access(uuid, boolean) to authenticated;

-- save_live : identique, plus la vérification de l'autorisation.
create or replace function public.save_live(
  p_live_id uuid,
  p_shop_id uuid,
  p_title text,
  p_description text,
  p_scheduled_at timestamptz,
  p_product_ids uuid[],
  p_cover_product_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid := p_live_id;
  v_shop uuid := p_shop_id;
  v_status public.live_status;
  v_ids uuid[] := coalesce(p_product_ids, '{}'::uuid[]);
begin
  if p_live_id is not null then
    select shop_id, status into v_shop, v_status from public.lives where id = p_live_id for update;
    if v_shop is null then
      raise exception 'not_found';
    end if;
  end if;

  if not private.has_shop_role(v_shop, array['owner', 'manager']::public.shop_role[]) then
    raise exception 'forbidden';
  end if;

  if not exists (select 1 from public.shops s where s.id = v_shop and s.status = 'approved') then
    raise exception 'shop_not_approved';
  end if;

  if not private.shop_can_live(v_shop) then
    raise exception 'live_not_allowed';
  end if;

  if v_status in ('ended', 'cancelled') then
    raise exception 'invalid_transition';
  end if;

  if char_length(btrim(coalesce(p_title, ''))) not between 3 and 80 then
    raise exception 'live_title';
  end if;

  if char_length(coalesce(p_description, '')) > 500 then
    raise exception 'live_title';
  end if;

  if p_scheduled_at is not null and v_status is distinct from 'live'
     and (p_scheduled_at < now() - interval '5 minutes' or p_scheduled_at > now() + interval '60 days') then
    raise exception 'live_schedule';
  end if;

  if p_cover_product_id is not null and not (p_cover_product_id = any (v_ids)) then
    raise exception 'live_pieces';
  end if;

  if p_live_id is null then
    perform private.enforce_rate_limit('save_live', 12, 86400);

    insert into public.lives (shop_id, title, description, scheduled_at)
    values (v_shop, btrim(p_title), btrim(coalesce(p_description, '')), p_scheduled_at)
    returning id into v_id;

    perform private.log_audit('live.created', 'live', v_id::text, jsonb_build_object('shop_id', v_shop));
  else
    update public.lives
    set title = case when v_status = 'live' then title else btrim(p_title) end,
        description = btrim(coalesce(p_description, '')),
        scheduled_at = case when v_status = 'live' then scheduled_at else p_scheduled_at end
    where id = v_id;
  end if;

  perform private.set_live_products(v_id, v_shop, v_ids);

  update public.lives
  set cover_product_id = coalesce(p_cover_product_id, v_ids[1]),
      pinned_product_id = case when pinned_product_id = any (v_ids) then pinned_product_id else null end
  where id = v_id;

  return v_id;
end;
$$;

-- start_live : identique, plus la vérification de l'autorisation.
create or replace function public.start_live(p_live_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop uuid;
  v_status public.live_status;
begin
  select shop_id, status into v_shop, v_status from public.lives where id = p_live_id for update;

  if v_shop is null or not private.has_shop_role(v_shop, array['owner', 'manager']::public.shop_role[]) then
    raise exception 'forbidden';
  end if;

  if not exists (select 1 from public.shops s where s.id = v_shop and s.status = 'approved') then
    raise exception 'shop_not_approved';
  end if;

  if not private.shop_can_live(v_shop) then
    raise exception 'live_not_allowed';
  end if;

  if v_status <> 'scheduled' then
    raise exception 'invalid_transition';
  end if;

  if exists (select 1 from public.lives l where l.shop_id = v_shop and l.status = 'live') then
    raise exception 'live_running';
  end if;

  update public.lives set status = 'live', started_at = now() where id = p_live_id;
  perform private.log_audit('live.started', 'live', p_live_id::text, jsonb_build_object('shop_id', v_shop));
end;
$$;

-- pin_live_product : identique, plus la vérification de l'autorisation.
create or replace function public.pin_live_product(p_live_id uuid, p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_shop uuid;
  v_status public.live_status;
begin
  select shop_id, status into v_shop, v_status from public.lives where id = p_live_id for update;

  if v_shop is null or not private.has_shop_role(v_shop, array['owner', 'manager', 'staff']::public.shop_role[]) then
    raise exception 'forbidden';
  end if;

  if not private.shop_can_live(v_shop) then
    raise exception 'live_not_allowed';
  end if;

  if v_status <> 'live' then
    raise exception 'live_not_live';
  end if;

  if p_product_id is not null and not exists (
    select 1 from public.live_products lp where lp.live_id = p_live_id and lp.product_id = p_product_id
  ) then
    raise exception 'live_pieces';
  end if;

  update public.lives set pinned_product_id = p_product_id where id = p_live_id;
end;
$$;

-- Canal vidéo : seule une boutique autorisée peut y diffuser. Identique, plus la vérification.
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

  -- Le sujet des demandes est ouvert à tous les spectateurs.
  if v_parts[2] is null or not p_write then
    return true;
  end if;

  return private.has_shop_role(v_shop, array['owner', 'manager', 'staff']::public.shop_role[])
    and private.shop_can_live(v_shop);
end;
$$;

-- end_live, withdraw_live, report_live_viewers et la modération des commentaires restent ouverts à
-- une boutique dont l'accès a été retiré : elle peut toujours terminer, nettoyer et modérer.
