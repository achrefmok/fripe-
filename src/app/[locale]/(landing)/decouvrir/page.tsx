import { SHARE_IMAGE } from "@/components/seo/share-metadata";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SimpleLanding } from "@/features/landing/simple/simple-landing";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/decouvrir">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  return {
    title: { absolute: t("metaTitle") },
    description: t("metaDescription"),
    alternates: { languages: { ar: "/decouvrir", fr: "/fr/decouvrir" } },
    openGraph: { siteName: "Friptex", title: t("metaTitle"), description: t("metaDescription"), type: "website", images: [SHARE_IMAGE] },
  };
}

export default async function DiscoverPage({ params }: PageProps<"/[locale]/decouvrir">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SimpleLanding />;
}
