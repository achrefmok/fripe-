import { ReceiptText } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Pagination } from "@/features/admin/components/pagination";
import { ReleaseReservationButton } from "@/features/orders/components/order-actions";
import { SellerOrderCard } from "@/features/orders/components/seller-order-card";
import { listShopOrders, listShopReservations, ORDER_PAGE_SIZE } from "@/features/orders/queries";
import { Link } from "@/i18n/navigation";
import { requireShopAccess } from "@/lib/permissions/viewer";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/utils/format";

const STATUSES = ["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"] as const;

export default async function ShopOrdersPage({
  params,
  searchParams,
}: PageProps<"/[locale]/vendeur/boutique/[shopId]/commandes">) {
  const { shopId } = await params;
  await requireShopAccess(shopId);

  const { statut, page } = await searchParams;
  const status = STATUSES.find((value) => value === statut) ?? null;
  const currentPage = Math.max(Number(page) || 1, 1);

  const [{ orders, total }, reservations, t, statusLabel, catalog, locale] =
    await Promise.all([
      listShopOrders(shopId, status, currentPage),
      listShopReservations(shopId),
      getTranslations("sellerShop"),
      getTranslations("orderStatus"),
      getTranslations("catalog"),
      getLocale(),
    ]);

  const base = `/vendeur/boutique/${shopId}/commandes`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {reservations.length ? (
        <section>
          <h2 className="font-display text-xl font-bold">{t("reservationsTitle")}</h2>
          <ul className="mt-2 divide-y border-y">
            {reservations.map((reservation) => (
              <li key={reservation.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{reservation.products?.title}</span>
                  <span className="block text-sm text-muted-foreground">
                    {t("reservationsUntil", { date: formatDateTime(reservation.expires_at, locale) })}
                  </span>
                </span>
                <ReleaseReservationButton reservationId={reservation.id} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h2 className="font-display text-xl font-bold">{t("ordersTitle")}</h2>
        <nav aria-label={t("ordersFilter")} className="seller-filter rail-scroll mt-2">
          {[null, ...STATUSES].map((value) => (
            <Link
              key={value ?? "all"}
              href={value ? `${base}?statut=${value}` : base}
              aria-current={value === status ? "true" : undefined}
              className={cn("seller-filter__item", value === status && "is-active")}
            >
              {value ? statusLabel(value) : catalog("all")}
            </Link>
          ))}
        </nav>

        {orders.length ? (
          <ul className="mt-3 grid gap-3">
            {orders.map((order) => (
              <li key={order.id}>
                <SellerOrderCard order={order} href={`${base}/${order.id}`} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="seller-empty mt-4">
            <ReceiptText className="size-7" aria-hidden="true" />
            <p>{status ? t("ordersEmpty") : t("noOrders")}</p>
          </div>
        )}

        <Pagination
          page={currentPage}
          total={total}
          pageSize={ORDER_PAGE_SIZE}
          basePath={base}
          params={status ? { statut: status } : {}}
        />
      </section>
    </div>
  );
}
