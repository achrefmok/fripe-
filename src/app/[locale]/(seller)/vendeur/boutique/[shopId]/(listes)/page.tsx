import { ArrowRight, Check, ExternalLink, MessageCircle, PackagePlus, Radio, ReceiptText, Video } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { canShopLive } from "@/features/live/queries";
import { listConversations } from "@/features/messaging/queries";
import { SellerOrderCard } from "@/features/orders/components/seller-order-card";
import { listShopOrders } from "@/features/orders/queries";
import { ResubmitButton } from "@/features/shops/components/shop-actions";
import { getShop, getShopStats } from "@/features/shops/queries";
import { Link } from "@/i18n/navigation";
import { requireShopAccess } from "@/lib/permissions/viewer";
import { formatPrice } from "@/lib/utils/price";

const HELP = {
  pending: "statusPendingHelp",
  approved: "statusApprovedHelp",
  rejected: "statusRejectedHelp",
  suspended: "statusSuspendedHelp",
  closed: "statusClosedHelp",
} as const;

// L'accueil vendeur, dans l'ordre où on s'en sert : les deux ou trois gestes principaux, ce qui attend
// une réponse, trois chiffres, puis les dernières commandes avec leur action. Rien d'autre.
export default async function ShopOverviewPage({
  params,
}: PageProps<"/[locale]/vendeur/boutique/[shopId]">) {
  const { shopId } = await params;
  const { role } = await requireShopAccess(shopId);

  const [shop, stats, recent, liveAllowed, conversations, t, seller, locale] = await Promise.all([
    getShop(shopId),
    getShopStats(shopId),
    listShopOrders(shopId, null, 1),
    canShopLive(shopId).catch(() => false),
    listConversations(shopId).catch(() => []),
    getTranslations("sellerShop"),
    getTranslations("seller"),
    getLocale(),
  ]);

  if (!shop) {
    notFound();
  }

  const base = `/vendeur/boutique/${shopId}`;
  const unread = conversations.filter((conversation) => conversation.unread > 0).length;

  const todos = [
    { count: stats.pending_orders, label: t("todoPending", { count: stats.pending_orders }), href: `${base}/commandes?statut=pending`, icon: ReceiptText },
    { count: unread, label: t("todoMessages", { count: unread }), href: `${base}/messages`, icon: MessageCircle },
    { count: stats.open_requests, label: t("todoRequests", { count: stats.open_requests }), href: `${base}/demandes`, icon: null },
    { count: stats.drafts, label: t("todoDrafts", { count: stats.drafts }), href: `${base}/produits`, icon: null },
  ].filter((todo) => todo.count > 0);

  const actions = [
    { href: `${base}/produits/nouveau`, label: t("addArticle"), hint: t("addArticleHint"), icon: PackagePlus, primary: true },
    { href: `${base}/videos/nouvelle`, label: t("createVideo"), hint: t("createVideoHint"), icon: Video, primary: false },
    ...(liveAllowed && role !== "staff"
      ? [{ href: `${base}/lives`, label: t("startLive"), hint: t("startLiveHint"), icon: Radio, primary: false }]
      : []),
  ];

  const figures = [
    { label: t("statRevenue"), value: formatPrice(stats.delivered_revenue_millimes, locale), href: `${base}/commandes?statut=delivered` },
    { label: t("statPendingShort"), value: stats.pending_orders, href: `${base}/commandes?statut=pending` },
    { label: t("statAvailable"), value: stats.available, href: `${base}/produits?onglet=published` },
  ];

  return (
    <div className="seller-dash">
      <h2 className="sr-only">{t("navHome")}</h2>

      {shop.status !== "approved" || shop.review_note ? (
        <div className="seller-note">
          <p>{seller(HELP[shop.status])}</p>
          {shop.review_note ? <p className="mt-1 font-medium">{seller("reviewNote", { note: shop.review_note })}</p> : null}
          {shop.status === "rejected" && role === "owner" ? (
            <div className="mt-3">
              <ResubmitButton shopId={shop.id} />
            </div>
          ) : null}
        </div>
      ) : (
        <p className="sr-only">{seller(HELP[shop.status])}</p>
      )}

      <section aria-labelledby="actions-principales">
        <h3 id="actions-principales" className="sr-only">{t("quickTitle")}</h3>
        <div className="seller-quick" data-count={actions.length}>
          {actions.map(({ href, label, hint, icon: Icon, primary }) => (
            <Link key={href} href={href} className={primary ? "seller-quick__item seller-quick__item--primary" : "seller-quick__item"}>
              <Icon className="size-6" aria-hidden="true" />
              <span className="grid gap-0.5">
                <span>{label}</span>
                <span className="seller-quick__hint">{hint}</span>
              </span>
            </Link>
          ))}
        </div>
        {shop.status === "approved" ? (
          <Link href={`/boutique/${shop.slug}`} className="seller-links__item mt-3">
            <ExternalLink className="size-4" aria-hidden="true" />
            {t("viewMyShop")}
          </Link>
        ) : null}
      </section>

      <section className="seller-todo" aria-labelledby="a-faire">
        <h3 id="a-faire" className="luxe-kicker">{t("todoTitle")}</h3>
        {todos.length ? (
          <ul className="mt-2 grid gap-2">
            {todos.map((todo) => (
              <li key={todo.href}>
                <Link href={todo.href} className="seller-todo__item">
                  <span className="seller-todo__count">{todo.count}</span>
                  <span className="min-w-0 flex-1">{todo.label}</span>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-goldink">
                    {t("todoGo")}
                    <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Check className="size-4 text-goldink" aria-hidden="true" />
            {t("todoNone")}
          </p>
        )}
      </section>

      <section aria-labelledby="chiffres">
        <h3 id="chiffres" className="luxe-kicker">{t("figuresTitle")}</h3>
        <dl className="seller-kpis seller-kpis--three mt-2">
          {figures.map((figure) => (
            <div key={figure.label}>
              <Link href={figure.href} className="seller-kpi">
                <dt>{figure.label}</dt>
                <dd>{figure.value}</dd>
              </Link>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="dernieres-commandes">
        <div className="flex items-baseline justify-between gap-3">
          <h3 id="dernieres-commandes" className="luxe-kicker">{t("recentOrders")}</h3>
          {recent.orders.length ? (
            <Link href={`${base}/commandes`} className="text-sm font-medium text-goldink underline underline-offset-4">{t("allOrders")}</Link>
          ) : null}
        </div>
        {recent.orders.length ? (
          <ul className="mt-2 grid gap-3">
            {recent.orders.slice(0, 4).map((order) => (
              <li key={order.id}>
                <SellerOrderCard order={order} href={`${base}/commandes/${order.id}`} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="seller-empty mt-2">
            <ReceiptText className="size-7" aria-hidden="true" />
            <p>{t("noOrders")}</p>
          </div>
        )}
      </section>
    </div>
  );
}
