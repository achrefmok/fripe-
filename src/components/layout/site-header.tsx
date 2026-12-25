import { Heart, ShoppingBag, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BrandLink } from "./brand";
import { ThemeToggle } from "./header-controls";
import { HeaderNav } from "./header-nav";
import { HeaderShell, HomeAwning } from "./header-shell";
import { InstallButton } from "./install-button";
import { LanguageToggle } from "./language-toggle";
import { UniverseNav } from "./universe-nav";

// L'en-tête : la marque, quatre rubriques (Vidéo regroupe Walk et Live), « بيع » en bouton plein,
// puis les gestes rapides. Les onglets de rubrique n'apparaissent que sur les pages de rubrique.
export function SiteHeader() {
  const t = useTranslations("nav");

  return (
    <>
      <HeaderShell>
        <div className="luxe-header__bar mx-auto flex max-w-[1200px] items-center gap-3 px-[18px]">
          <BrandLink className="luxe-brand" />
          <HeaderNav
            label={t("mainLabel")}
            items={[
              { href: "/catalogue", label: t("mode") },
              { href: "/boutiques", label: t("shops") },
              {
                label: t("video"),
                children: [
                  { href: "/walk", label: t("walk") },
                  { href: "/lives", label: t("lives") },
                ],
              },
              { href: "/vide-dressing", label: t("videDressing") },
            ]}
          />
          <span className="ms-auto flex items-center gap-0.5 max-[359px]:gap-0">
            <Link href="/vendre" className="luxe-sell me-1 max-md:hidden">
              {t("sell")}
            </Link>
            <InstallButton />
            <LanguageToggle />
            <ThemeToggle className="luxe-theme" />
            <Link href="/compte/favoris" aria-label={t("favorites")} className="luxe-icon-button">
              <Heart className="size-5" strokeWidth={1.6} />
            </Link>
            <Link href="/panier" aria-label={t("cart")} className="luxe-icon-button">
              <ShoppingBag className="size-5" strokeWidth={1.6} />
            </Link>
            <Link href="/compte" aria-label={t("account")} className="luxe-icon-button max-md:hidden">
              <UserRound className="size-5" strokeWidth={1.6} />
            </Link>
          </span>
        </div>
      </HeaderShell>
      <HomeAwning />
      <UniverseNav />
    </>
  );
}
