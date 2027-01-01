-- Index sur les clés étrangères des tables qui grossissent. Sans eux, supprimer un compte, une pièce
-- ou une boutique parcourt chaque table entière. Les tables de référence (villes, catégories…) sont
-- laissées telles quelles : on n'y supprime presque jamais rien.
create index if not exists inventory_movements_shop_idx on public.inventory_movements (shop_id);
create index if not exists listing_messages_sender_idx on public.listing_messages (sender_id);
create index if not exists live_comments_user_idx on public.live_comments (user_id);
create index if not exists lives_cover_product_idx on public.lives (cover_product_id);
create index if not exists lives_pinned_product_idx on public.lives (pinned_product_id);
create index if not exists messages_product_idx on public.messages (product_id);
create index if not exists messages_sender_idx on public.messages (sender_id);
create index if not exists messages_stock_request_idx on public.messages (stock_request_id);
create index if not exists notifications_alert_idx on public.notifications (alert_id);
create index if not exists notifications_listing_thread_idx on public.notifications (listing_thread_id);
create index if not exists notifications_media_event_idx on public.notifications (media_event_id);
create index if not exists notifications_product_idx on public.notifications (product_id);
create index if not exists order_items_product_idx on public.order_items (product_id);
create index if not exists person_blocks_blocked_idx on public.person_blocks (blocked_id);
create index if not exists reports_reporter_idx on public.reports (reporter_id);
create index if not exists reservations_product_idx on public.reservations (product_id);
create index if not exists reviews_shop_all_idx on public.reviews (shop_id);
create index if not exists user_blocks_shop_idx on public.user_blocks (shop_id);
