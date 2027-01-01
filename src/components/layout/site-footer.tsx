import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ConsentButton } from "@/features/privacy/components/consent-banner";
import { Wordmark } from "./brand";
import { FooterTheme } from "./footer-theme";
import { InstallButton } from "./install-button";

const LINKS = [
  ["/support", "support"],
  ["/livraison", "delivery"],
  ["/retours", "returns"],
  ["/informations-vendeurs", "sellers"],
  ["/cgu", "terms"],
  ["/cgv", "sales"],
  ["/confidentialite", "privacy"],
  ["/cookies", "cookies"],
  ["/mentions-legales", "legal"],
] as const;

// L'aide, les textes légaux, les cookies et le thème : au pied du site, et dans la page Support pour
// l'application installée, qui n'a pas de pied de page.
export function HelpLinks() {
  const t = useTranslations("footer");

  return (
    <>
      <nav aria-label={t("help")}>
        <ul className="fx-foot__links">
          {LINKS.map(([href, key]) => (
            <li key={href}>
              <Link href={href} prefetch={false}>{t(key)}</Link>
            </li>
          ))}
          <li>
            <ConsentButton />
          </li>
        </ul>
      </nav>
      <FooterTheme />
    </>
  );
}

// Le pied de page du site : deux lignes. Les rubriques sont déjà dans le menu, la recherche et l'accueil.
export function SiteFooter() {
  return (
    <footer className="fx-foot">
      <p className="fx-foot__brand">
        <Wordmark className="text-xl" />
        {/* Signature de l'agence, en latin dans les deux langues comme la marque. */}
        <span dir="ltr" className="text-xs text-muted-foreground">by Technow</span>
        <span className="md:hidden">
          <InstallButton />
        </span>
      </p>
      <HelpLinks />
    </footer>
  );
}
