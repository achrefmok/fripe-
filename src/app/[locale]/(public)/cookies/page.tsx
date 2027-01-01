import { setRequestLocale } from "next-intl/server";
import { ConsentButton } from "@/features/privacy/components/consent-banner";
import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export async function generateMetadata() {
  return legalMetadata("cookies");
}

export default async function CookiesPage({ params }: PageProps<"/[locale]/cookies">) {
  setRequestLocale((await params).locale);

  return (
    <LegalPage slug="cookies">
      <ConsentButton className="min-h-11 justify-self-start rounded-full border px-5 font-semibold" />
    </LegalPage>
  );
}
