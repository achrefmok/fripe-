import type { Metadata, Viewport } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Alexandria, Amiri, Aref_Ruqaa, Bodoni_Moda, Figtree, Lalezar, Syne } from "next/font/google";
import { notFound } from "next/navigation";
import { PageCurtain } from "@/components/layout/page-curtain";
import { Providers } from "@/components/layout/providers";
import { CanonicalLink } from "@/components/seo/canonical-link";
import { ClientMessages } from "@/i18n/client-messages";
import { JsonLd } from "@/components/seo/json-ld";
import { SHARE_IMAGE } from "@/components/seo/share-metadata";
import { directionOf, routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/env";
import { ConsentBanner } from "@/features/privacy/components/consent-banner";
import { Contentsquare } from "./contentsquare";
import "../globals.css";
import "../pop.css";

// Un didone gardé pour quelques vues anciennes ; il n'est pas préchargé.
const display = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-wordmark",
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  preload: false,
});

// Figtree pour lire, Syne très grasse et très large pour les titres et les prix.
const body = Figtree({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});

const pop = Syne({
  subsets: ["latin"],
  weight: ["800"],
  variable: "--font-pop",
  display: "swap",
});

const arabic = Alexandria({
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
});

// Rue de la Fripe (page Découvrir) : chargées seulement là où elles servent. Amiri pour lire, Lalezar pour les titres, Aref Ruqaa pour l'écriture à la main.
const soukBody = Amiri({ weight: ["400", "700"], subsets: ["arabic", "latin"], variable: "--font-souk-body", display: "swap", preload: false });
const soukTitle = Lalezar({ weight: "400", subsets: ["arabic", "latin"], variable: "--font-souk-title", display: "swap", preload: false });
const soukScript = Aref_Ruqaa({ weight: ["400", "700"], subsets: ["arabic", "latin"], variable: "--font-souk-script", display: "swap", preload: false });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });

  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: t("title"), template: "%s · Friptex" },
    description: t("description"),
    applicationName: "Friptex",
    appleWebApp: { capable: true, title: "Friptex", statusBarStyle: "default" },
    openGraph: { siteName: "Friptex", type: "website", images: [SHARE_IMAGE], locale: locale === "fr" ? "fr_TN" : "ar_TN" },
    // Code de vérification de Google Search Console (balise HTML), renseigné sur Vercel.
    verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#14130f" },
  ],
  viewportFit: "cover",
  // Le clavier virtuel réduit la mise en page au lieu de recouvrir les champs (Android Chrome).
  interactiveWidget: "resizes-content",
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const dir = directionOf(locale);
  const site = getSiteUrl().replace(/\/$/, "");

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${pop.variable} ${arabic.variable} ${soukBody.variable} ${soukTitle.variable} ${soukScript.variable}`}
    >
      <body className="flex min-h-svh flex-col">
        <Contentsquare />
        <CanonicalLink site={site} />
        {/* Pour Google : le nom du site, son logo et sa recherche. */}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              { "@type": "Organization", "@id": `${site}/#organisation`, name: "Friptex", url: site, logo: `${site}/icons/icon-512.png` },
              {
                "@type": "WebSite",
                "@id": `${site}/#site`,
                name: "Friptex",
                url: site,
                inLanguage: ["ar-TN", "fr-TN"],
                publisher: { "@id": `${site}/#organisation` },
                potentialAction: {
                  "@type": "SearchAction",
                  target: `${site}/catalogue?q={search_term_string}`,
                  "query-input": "required name=search_term_string",
                },
              },
            ],
          }}
        />
        <ClientMessages group="base">
          <Providers dir={dir}>
            {children}
            <PageCurtain />
            <ConsentBanner />
          </Providers>
        </ClientMessages>
      </body>
    </html>
  );
}
