import { ChevronRight, Package, Shirt } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { Link } from "@/i18n/navigation";
import { requireViewer } from "@/lib/permissions/viewer";

export async function generateMetadata() {
  const t = await getTranslations("account");
  return { title: t("title") };
}

export default async function AccountPage() {
  const viewer = await requireViewer("/compte");
  const [t, orders, reservations, favorites, requests, messaging, social, outfits, market] = await Promise.all([
    getTranslations("account"),
    getTranslations("orders"),
    getTranslations("reservations"),
    getTranslations("favorites"),
    getTranslations("requests"),
    getTranslations("messaging"),
    getTranslations("social"),
    getTranslations("outfits"),
    getTranslations("market"),
  ]);

  type Row = { href: string; label: string; hint: string };

  // Les achats et le suivi de la cliente.
  const buying: Row[] = [
    { href: "/compte/commandes", label: orders("title"), hint: orders("emptyBody") },
    { href: "/compte/favoris", label: favorites("title"), hint: favorites("emptyBody") },
    { href: "/compte/messages", label: messaging("title"), hint: t("messagesHint") },
    { href: "/compte/notifications", label: social("notificationsTitle"), hint: t("notificationsHint") },
    { href: "/compte/suivis", label: social("followingTitle"), hint: t("followingHint") },
    { href: "/tenues", label: outfits("title"), hint: t("outfitsHint") },
  ];

  const settings: Row[] = [
    { href: "/compte/profil", label: t("profileLink"), hint: t("profileHint") },
    { href: "/compte/blocages", label: messaging("blocksTitle"), hint: t("blocksHint") },
    ...(viewer.isAdmin ? [{ href: "/compte/securite", label: t("securityLink"), hint: t("securityHint") }] : []),
  ];

  // Réservations, demandes, échanges et Drop Alert restent en test : visibles des seuls administrateurs.
  const adminTools: Row[] = viewer.isAdmin
    ? [
        { href: "/admin", label: t("adminLink"), hint: t("adminHint") },
        { href: "/compte/reservations", label: reservations("title"), hint: reservations("emptyBody") },
        { href: "/compte/demandes", label: requests("title"), hint: requests("emptyBody") },
        { href: "/compte/echanges", label: market("threadsLink"), hint: market("threadsHint") },
        { href: "/compte/alertes", label: social("alertsTitle"), hint: t("alertsHint") },
      ]
    : [];

  const rows = (items: Row[]) => (
    <ul className="border-t">
      {items.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className="lx-accountrow group">
            <span className="flex-1">
              <span className="block text-base">{link.label}</span>
              <span className="block text-sm text-muted-foreground">{link.hint}</span>
            </span>
            <ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {/* Friptex Luxe : le médaillon, le nom en Bodoni, puis les liens sur filets. */}
      <div className="mb-5 flex items-center gap-3.5">
        <span className="lx-avatar" aria-hidden="true">{Array.from(viewer.displayName.trim())[0]?.toLocaleUpperCase() ?? "F"}</span>
        <div className="min-w-0">
          <h1 className="font-display text-[32px] font-normal leading-tight" dir="auto">
            {t("greeting", { name: viewer.displayName })}
          </h1>
          <p className="truncate text-[13px] text-muted-foreground" dir="ltr">{viewer.email}</p>
        </div>
      </div>

      {/* Vendre : deux façons de publier entre particuliers, puis la boutique pour les vendeurs. */}
      <section aria-labelledby="compte-vendre" className="account-section">
        <h2 id="compte-vendre" className="luxe-kicker">{t("sectionSell")}</h2>
        <div className="account-publish">
          <Link href="/compte/annonces/nouvelle?rubrique=marketplace" className="account-publish__item">
            <Package className="size-6" aria-hidden="true" />
            <span className="font-semibold">{t("publishMarket")}</span>
            <span className="text-sm text-muted-foreground">{market("sellMarketBody")}</span>
          </Link>
          <Link href="/compte/annonces/nouvelle?rubrique=vide_dressing" className="account-publish__item">
            <Shirt className="size-6" aria-hidden="true" />
            <span className="font-semibold">{t("publishDressing")}</span>
            <span className="text-sm text-muted-foreground">{market("sellDressingBody")}</span>
          </Link>
        </div>
        {rows([{ href: "/compte/annonces", label: market("myListingsLink"), hint: market("myListingsHint") }])}

        {viewer.shopCount ? (
          <Link href="/vendeur" className="lx-sellercard mt-4">
            <span className="luxe-kicker">{t("sellerKicker")}</span>
            <span className="font-display text-[28px] leading-tight">{t("sellLink")}</span>
            <span className="text-sm opacity-80">{t("sellHint", { count: viewer.shopCount })}</span>
            <span className="mt-3 font-semibold underline underline-offset-4">{t("open")} <span aria-hidden="true" className="inline-block rtl:-scale-x-100">→</span></span>
          </Link>
        ) : (
          rows([{ href: "/vendeur", label: t("openShop"), hint: market("sellShopBody") }])
        )}
      </section>

      <section aria-labelledby="compte-achats" className="account-section">
        <h2 id="compte-achats" className="luxe-kicker">{t("sectionBuy")}</h2>
        {rows(buying)}
      </section>

      <section aria-labelledby="compte-reglages" className="account-section">
        <h2 id="compte-reglages" className="luxe-kicker">{t("sectionAccount")}</h2>
        {rows(settings)}
      </section>

      {adminTools.length ? (
        <section aria-labelledby="compte-admin" className="account-section">
          <h2 id="compte-admin" className="luxe-kicker">{t("sectionAdmin")}</h2>
          {rows(adminTools)}
        </section>
      ) : null}

      <div className="mt-4 -ms-3">
        <SignOutButton />
      </div>
    </>
  );
}
