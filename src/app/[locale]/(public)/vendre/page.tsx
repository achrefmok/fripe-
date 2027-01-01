import { shareMetadata } from "@/components/seo/share-metadata";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function generateMetadata() {
  const [t, meta] = await Promise.all([getTranslations("market"), getTranslations("meta.pages")]);
  return shareMetadata({ title: t("sellTitle"), description: meta("vendre") });
}

// Un seul compte, trois façons de vendre : trois aplats, un bouton chacun.
export default async function SellPage() {
  const t = await getTranslations("market");

  const paths = [
    { href: "/vendeur", name: t("sellShopTitle"), body: t("sellShopBody"), cta: t("sellShopCta"), tone: "lime" },
    { href: "/compte/annonces/nouvelle?rubrique=vide_dressing", name: t("sellDressingTitle"), body: t("sellDressingBody"), cta: t("sellCta"), tone: "orange" },
    { href: "/compte/annonces/nouvelle?rubrique=marketplace", name: t("sellMarketTitle"), body: t("sellMarketBody"), cta: t("sellCta"), tone: "sky" },
  ];

  return (
    <div className="fx-page">
      <h1 className="fx-title fx-pad">
        {t.rich("sellTitleRich", { em: (chunks) => chunks })}
      </h1>
      <p className="fx-lead fx-pad">{t("sellLead")}</p>
      <ul className="fx-sell">
        {paths.map((path) => (
          <li key={path.href} className="fx-block" data-tone={path.tone}>
            <h2 className="fx-display">{path.name}</h2>
            <p>{path.body}</p>
            <Link href={path.href} className="fx-btn fx-btn--big">{path.cta}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
