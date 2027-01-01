-- Annonces sponsorisées en haut de l'accueil, gérées par l'administration.
--
-- Additif : une table et un espace de stockage neufs. Aucune donnée existante n'est touchée. Le code
-- fonctionne sans cette migration (l'accueil n'affiche alors aucune annonce).

create table public.sponsored_ads (
  id uuid primary key default gen_random_uuid(),
  advertiser text not null check (char_length(advertiser) between 2 and 60),
  title_fr text not null check (char_length(title_fr) between 2 and 80),
  title_ar text not null check (char_length(title_ar) between 2 and 80),
  image_path text not null check (char_length(image_path) between 5 and 200),
  -- Une page du site (« /boutique/… ») ou une adresse https. Rien d'autre : ni script, ni « //autre-site ».
  link text not null check (char_length(link) <= 500 and (link ~ '^/([^/\\]|$)' or link ~* '^https://[^/\s]')),
  starts_on date not null default ((now() at time zone 'Africa/Tunis')::date),
  ends_on date,
  is_active boolean not null default true,
  position smallint not null default 0 check (position between 0 and 999),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on)
);

create index sponsored_ads_order_idx on public.sponsored_ads (position, created_at desc) where is_active;

create trigger sponsored_ads_set_updated_at
  before update on public.sponsored_ads
  for each row execute function private.set_updated_at();

create function private.audit_sponsored_ad()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row jsonb := to_jsonb(coalesce(new, old));
begin
  perform private.log_audit(
    'sponsored_ads.' || lower(tg_op),
    'sponsored_ads',
    v_row ->> 'id',
    jsonb_build_object('advertiser', v_row ->> 'advertiser', 'link', v_row ->> 'link', 'is_active', v_row -> 'is_active')
  );

  return null;
end;
$$;

revoke all on function private.audit_sponsored_ad() from public;

create trigger sponsored_ads_audit
  after insert or update or delete on public.sponsored_ads
  for each row execute function private.audit_sponsored_ad();

alter table public.sponsored_ads enable row level security;

revoke all on public.sponsored_ads from anon, authenticated;
grant select on public.sponsored_ads to anon, authenticated;
grant insert, update, delete on public.sponsored_ads to authenticated;

-- Le public ne lit que les annonces en cours ; l'administration les lit toutes.
create policy sponsored_ads_select_running on public.sponsored_ads
  for select to anon, authenticated
  using (
    (
      is_active
      and starts_on <= (now() at time zone 'Africa/Tunis')::date
      and (ends_on is null or ends_on >= (now() at time zone 'Africa/Tunis')::date)
    )
    or (select private.is_platform_admin())
  );

create policy sponsored_ads_insert_admin on public.sponsored_ads
  for insert to authenticated
  with check ((select private.is_platform_admin()));

create policy sponsored_ads_update_admin on public.sponsored_ads
  for update to authenticated
  using ((select private.is_platform_admin()))
  with check ((select private.is_platform_admin()));

create policy sponsored_ads_delete_admin on public.sponsored_ads
  for delete to authenticated
  using ((select private.is_platform_admin()));

-- Les images : lisibles par tous, déposées et retirées par la seule administration.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sponsored-ads', 'sponsored-ads', true, 3145728, array['image/jpeg', 'image/png', 'image/webp']);

create policy sponsored_ads_files_select_admin on storage.objects
  for select to authenticated
  using (bucket_id = 'sponsored-ads' and (select private.is_platform_admin()));

create policy sponsored_ads_files_insert_admin on storage.objects
  for insert to authenticated
  with check (bucket_id = 'sponsored-ads' and (select private.is_platform_admin()));

create policy sponsored_ads_files_delete_admin on storage.objects
  for delete to authenticated
  using (bucket_id = 'sponsored-ads' and (select private.is_platform_admin()));
