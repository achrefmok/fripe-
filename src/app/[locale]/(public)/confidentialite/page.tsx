import { setRequestLocale } from "next-intl/server";
import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export async function generateMetadata() {
  return legalMetadata("privacy");
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/confidentialite">) {
  setRequestLocale((await params).locale);

  return <LegalPage slug="privacy" />;
}
