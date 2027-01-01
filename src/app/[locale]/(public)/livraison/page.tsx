import { setRequestLocale } from "next-intl/server";
import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export async function generateMetadata() {
  return legalMetadata("delivery");
}

export default async function DeliveryPage({ params }: PageProps<"/[locale]/livraison">) {
  setRequestLocale((await params).locale);

  return <LegalPage slug="delivery" />;
}
