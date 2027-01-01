import { setRequestLocale } from "next-intl/server";
import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export async function generateMetadata() {
  return legalMetadata("terms");
}

export default async function TermsPage({ params }: PageProps<"/[locale]/cgu">) {
  setRequestLocale((await params).locale);

  return <LegalPage slug="terms" />;
}
