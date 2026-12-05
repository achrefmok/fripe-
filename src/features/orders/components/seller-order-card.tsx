import { ChevronRight, Package } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/utils/format";
import { formatPrice } from "@/lib/utils/price";
import { productImageUrl } from "@/lib/utils/storage";
import type { listShopOrders } from "../queries";
import { nextOrderStatus } from "../schemas";
import { OrderActions } from "./order-actions";
import { OrderStatusTag } from "./order-status-tag";

type ShopOrder = Awaited<ReturnType<typeof listShopOrders>>["orders"][number];

// Une commande, une carte : la pièce, la cliente, le prix, la date, le statut, et le geste suivant
// directement sur la carte. L'annulation et le détail restent sur la fiche de la commande.
export async function SellerOrderCard({ order, href }: { order: ShopOrder; href: string }) {
  const [t, locale] = await Promise.all([getTranslations("sellerShop"), getLocale()]);
  const first = order.order_items[0];
  const extra = order.order_items.length - 1;
  const next = ["delivered", "cancelled"].includes(order.status) ? null : nextOrderStatus(order.status, order.fulfillment);

  return (
    <article className="order-card">
      <Link href={href} className="order-card__main">
        <span className="order-card__photo">
          {first?.image_path ? (
            <Image src={productImageUrl(first.image_path)} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <Package className="size-6 text-muted-foreground" aria-hidden="true" />
          )}
          {extra > 0 ? <span className="order-card__more">+{extra}</span> : null}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate font-medium" dir="auto">
            {order.order_groups?.recipient_name ?? order.order_groups?.reference}
          </span>
          <span className="truncate text-sm text-muted-foreground" dir="auto">{first?.title}</span>
          <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <OrderStatusTag status={order.status} />
            {formatDate(order.created_at, locale)}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="font-display text-lg tabular-nums">{formatPrice(order.total_millimes, locale)}</span>
          <ChevronRight className="size-4 text-muted-foreground rtl:-scale-x-100" aria-hidden="true" />
        </span>
      </Link>
      {next ? (
        <div className="order-card__action">
          <OrderActions orderId={order.id} next={next} canCancel={false} />
          <Link href={href} className="text-sm font-medium underline underline-offset-4">{t("orderDetails")}</Link>
        </div>
      ) : null}
    </article>
  );
}
