import { setRequestLocale } from "next-intl/server";
import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export async function generateMetadata() {
  return legalMetadata("sellers");
}

export default async function SellersPage({ params }: PageProps<"/[locale]/informations-vendeurs">) {
  setRequestLocale((await params).locale);

  return <LegalPage slug="sellers" />;
}
