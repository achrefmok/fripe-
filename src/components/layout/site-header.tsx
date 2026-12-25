import { Heart, Search, ShoppingBag, UserRound } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { getPathname, Link } from "@/i18n/navigation";
import { BrandLink } from "./brand";
import { HeaderNav } from "./header-nav";
import { InstallButton } from "./install-button";
import { LocaleSwitch, ThemeToggle } from "./header-controls";
import { UniverseNav } from "./universe-nav";

// Pop Fripe : la marque, une vraie recherche en pilule, « بيع » en bordeaux, puis les gestes rapides.
// Les rubriques passent sur une seconde ligne, comme les rayons d'une friperie.
export function SiteHeader() {
  const t = useTranslations("nav");
  const home = useTranslations("home");
  const locale = useLocale();

  return (
    <>
      <header className="luxe-header">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-3 gap-y-2 px-[18px] py-2.5">
          <BrandLink />
          <form
            action={getPathname({ href: "/catalogue", locale })}
            role="search"
            className="pop-header__search flex-1 max-md:order-last max-md:basis-full"
          >
            <Search className="size-4 shrink-0" aria-hidden="true" />
            <input type="search" name="q" placeholder={home("searchPlaceholder")} aria-label={home("searchLabel")} />
          </form>
          <span className="ms-auto flex items-center gap-0.5 max-[359px]:gap-0 md:ms-0">
            <Link href="/vendre" className="pop-header__sell me-1 max-md:hidden">
              {t("sell")}
            </Link>
            <InstallButton />
            {/* Sur petit téléphone, le thème suit celui du système : place au choix de la langue. */}
            <span className="flex max-[429px]:hidden">
              <ThemeToggle />
            </span>
            <LocaleSwitch compact />
            <Link href="/compte/favoris" aria-label={t("favorites")} className="luxe-icon-button">
              <Heart className="size-[19px]" strokeWidth={1.8} />
            </Link>
            <Link href="/panier" aria-label={t("cart")} className="luxe-icon-button">
              <ShoppingBag className="size-[19px]" strokeWidth={1.8} />
            </Link>
            <Link href="/compte" aria-label={t("account")} className="luxe-icon-button max-md:hidden">
              <UserRound className="size-[19px]" strokeWidth={1.8} />
            </Link>
          </span>
        </div>
        <div className="pop-header__rubriques max-md:hidden">
          <div className="mx-auto max-w-[1200px] px-[18px]">
            <HeaderNav
              label={t("mainLabel")}
              links={[
                // Mode, Marketplace et Vide-Dressing vivent dans la barre des rubriques, juste dessous.
                { href: "/catalogue", label: t("catalog") },
                { href: "/boutiques", label: t("shops") },
                { href: "/walk", label: t("walk") },
                { href: "/lives", label: t("lives") },
                { href: "/chine", label: t("chine") },
                { href: "/tenues/nouvelle", label: t("cabine") },
                { href: "/stylist", label: t("stylist") },
              ]}
            />
          </div>
        </div>
      </header>
      <UniverseNav />
      <div className="zellige" aria-hidden="true" />
    </>
  );
}
