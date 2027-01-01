import { ExternalLink, Store } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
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

// « Stats » : la vitrine publique en tête, puis les chiffres de la boutique, chacun menant à sa liste.
// L'ajout d'article vit dans l'en-tête ; rien d'autre ici.
export default async function ShopOverviewPage({
  params,
}: PageProps<"/[locale]/vendeur/boutique/[shopId]">) {
  const { shopId } = await params;
  const { role } = await requireShopAccess(shopId);

  const [shop, stats, t, seller, locale] = await Promise.all([
    getShop(shopId),
    getShopStats(shopId),
    getTranslations("sellerShop"),
    getTranslations("seller"),
    getLocale(),
  ]);

  if (!shop) {
    notFound();
  }

  const base = `/vendeur/boutique/${shopId}`;

  const sales = [
    { label: t("statRevenue"), value: formatPrice(stats.delivered_revenue_millimes, locale), href: `${base}/commandes?statut=delivered` },
    { label: t("statSold"), value: stats.sold, href: `${base}/commandes?statut=delivered` },
    { label: t("statPending"), value: stats.pending_orders, href: `${base}/commandes?statut=pending` },
    { label: t("statActive"), value: stats.active_orders, href: `${base}/commandes` },
  ];
  const articles = [
    { label: t("statAvailable"), value: stats.available, href: `${base}/produits` },
    { label: t("statReserved"), value: stats.reserved, href: `${base}/commandes?statut=pending` },
    { label: t("statDrafts"), value: stats.drafts, href: `${base}/produits` },
    { label: t("statRequests"), value: stats.open_requests, href: `${base}/demandes` },
  ];

  return (
    <div className="seller-dash">
      <h2 className="sr-only">{t("navHome")}</h2>

      {/* La vitrine publique, en tête : c'est ce que voient les clients. */}
      {shop.status === "approved" ? (
        <Link href={`/boutique/${shop.slug}`} className="seller-showcase">
          <span className="seller-showcase__icon">
            <Store className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="seller-showcase__title">{t("showcaseTitle")}</span>
            <span className="seller-showcase__url" dir="ltr">/boutique/{shop.slug}</span>
          </span>
          <span className="seller-showcase__cta">
            {t("viewMyShop")}
            <ExternalLink className="size-4" aria-hidden="true" />
          </span>
        </Link>
      ) : null}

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

      {[
        { id: "stats-ventes", title: t("statsSales"), figures: sales },
        { id: "stats-articles", title: t("statsArticles"), figures: articles },
      ].map((group) => (
        <section key={group.id} aria-labelledby={group.id}>
          <h3 id={group.id} className="luxe-kicker">{group.title}</h3>
          <dl className="seller-kpis mt-2">
            {group.figures.map((figure) => (
              <div key={figure.label} className="seller-kpi relative">
                <dt>
                  <Link href={figure.href} aria-label={`${figure.label} ${figure.value}`} className="after:absolute after:inset-0">{figure.label}</Link>
                </dt>
                <dd>{figure.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
