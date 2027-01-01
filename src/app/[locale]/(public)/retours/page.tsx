import { setRequestLocale } from "next-intl/server";
import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export async function generateMetadata() {
  return legalMetadata("returns");
}

export default async function ReturnsPage({ params }: PageProps<"/[locale]/retours">) {
  setRequestLocale((await params).locale);

  return <LegalPage slug="returns" />;
}
