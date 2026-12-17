import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SimpleLanding } from "@/features/landing/simple/simple-landing";

export const revalidate = 60;

// Version claire de Découvrir, à comparer avec /decouvrir avant de la remplacer : pas indexée.
export async function generateMetadata({ params }: PageProps<"/[locale]/decouvrir-simple">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  return {
    title: { absolute: t("metaTitle") },
    description: t("metaDescription"),
    robots: { index: false, follow: false },
  };
}

export default async function SimpleDiscoverPage({ params }: PageProps<"/[locale]/decouvrir-simple">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SimpleLanding />;
}
