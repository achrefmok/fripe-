import { setRequestLocale } from "next-intl/server";
import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export async function generateMetadata() {
  return legalMetadata("notice");
}

export default async function LegalNoticePage({ params }: PageProps<"/[locale]/mentions-legales">) {
  setRequestLocale((await params).locale);

  return <LegalPage slug="notice" />;
}
