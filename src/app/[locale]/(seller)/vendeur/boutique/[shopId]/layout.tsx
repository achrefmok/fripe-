import { MessageCircle, Plus } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { StatusTag } from "@/components/layout/status-tag";
import { Button } from "@/components/ui/button";
import { canShopLive } from "@/features/live/queries";
import { listConversations } from "@/features/messaging/queries";
import { ShopMark } from "@/features/shops/components/shop-mark";
import { ShopTabs } from "@/features/shops/components/shop-tabs";
import { getShop, getShopStats } from "@/features/shops/queries";
import { Link } from "@/i18n/navigation";
import { requireShopAccess } from "@/lib/permissions/viewer";
import { localizedName } from "@/lib/utils/format";

// L'en-tête vendeur tient sur une ligne : la boutique, les messages, et le geste le plus fréquent,
// ajouter un article. Le reste vit dans la navigation.
export default async function SellerShopLayout({
  children,
  params,
}: LayoutProps<"/[locale]/vendeur/boutique/[shopId]">) {
  const { shopId } = await params;
  await requireShopAccess(shopId);

  const [shop, stats, liveAllowed, conversations, t, locale] = await Promise.all([
    getShop(shopId),
    getShopStats(shopId).catch(() => null),
    canShopLive(shopId).catch(() => false),
    listConversations(shopId).catch(() => []),
    getTranslations("sellerShop"),
    getLocale(),
  ]);

  if (!shop) {
    notFound();
  }

  const unread = conversations.filter((conversation) => conversation.unread > 0).length;
  const base = `/vendeur/boutique/${shopId}`;

  return (
    <div className="seller-space">
      <header className="seller-head">
        <ShopMark name={shop.name} logoPath={shop.logo_path} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <h1 className="min-w-0 truncate font-display text-xl font-normal leading-tight" dir="auto">{shop.name}</h1>
            {shop.status !== "approved" ? <StatusTag status={shop.status} /> : null}
          </div>
          {shop.cities ? <p className="truncate text-xs text-muted-foreground">{localizedName(shop.cities, locale)}</p> : null}
        </div>
        <Link
          href={`${base}/messages`}
          className="seller-head__icon"
          aria-label={unread ? t("messagesUnread", { count: unread }) : t("messages")}
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          {unread ? <span className="seller-nav__badge">{unread > 99 ? "99+" : unread}</span> : null}
        </Link>
        <Button asChild className="seller-head__add">
          <Link href={`${base}/produits/nouveau`}>
            <Plus aria-hidden="true" />
            <span>{t("addShort")}</span>
          </Link>
        </Button>
      </header>
      <ShopTabs
        shopId={shopId}
        liveAllowed={liveAllowed}
        badges={{ orders: (stats?.pending_orders ?? 0) + (stats?.open_requests ?? 0), shop: unread }}
        labels={{
          sections: t("sections"),
          home: t("navHome"),
          articles: t("navArticles"),
          orders: t("navOrders"),
          videos: t("navVideos"),
          live: t("navLive"),
          shop: t("navShop"),
          myArticles: t("navMyArticles"),
          collections: t("collections"),
          arrivals: t("arrivals"),
          stock: t("stock"),
          requests: t("requests"),
          settings: t("navShopInfo"),
          messages: t("messages"),
          reviews: t("reviews"),
          blocks: t("blocks"),
        }}
      />
      <div className="mt-5">{children}</div>
    </div>
  );
}
