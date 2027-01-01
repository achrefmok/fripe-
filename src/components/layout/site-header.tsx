import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BrandLink } from "./brand";
import { LocaleSwitch, ThemeToggle } from "./header-controls";
import { CartLink, HeaderNav, MineNav } from "./header-nav";
import { HeartHanger } from "./heart-hanger";
import { HeaderSearch } from "./header-search";
import { InstallButton } from "./install-button";
import { SectionTabs } from "./section-tabs";

// Sur téléphone : la marque, la langue et le panier, puis la recherche sur toute la largeur. Sur grand
// écran, une ligne pour chercher et une ligne de menu. Les onglets n'apparaissent que dans une rubrique
// qui en a besoin (Lives, Vendre, Essayer, Compte).
export function SiteHeader() {
  const t = useTranslations("nav");

  return (
    <header className="luxe-header fx-header">
      <div className="fx-bar">
        <BrandLink />
        <HeaderSearch />
        <MineNav label={t("mineLabel")} />
        <span className="fx-tools">
          <Link href="/compte/favoris" aria-label={t("favorites")} className="luxe-icon-button max-md:hidden">
            <HeartHanger className="size-[21px]" />
          </Link>
          <LocaleSwitch compact />
          <CartLink />
        </span>
      </div>
      <div className="fx-bar fx-bar--menu max-md:hidden">
        <HeaderNav label={t("mainLabel")} />
        <span className="fx-tools">
          <InstallButton />
          <ThemeToggle />
        </span>
      </div>
      <SectionTabs />
    </header>
  );
}
