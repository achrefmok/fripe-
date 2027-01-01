import { setRequestLocale } from "next-intl/server";
import { HelpLinks } from "@/components/layout/site-footer";
import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export async function generateMetadata() {
  return legalMetadata("support");
}

export default async function SupportPage({ params }: PageProps<"/[locale]/support">) {
  setRequestLocale((await params).locale);

  return (
    <LegalPage slug="support">
      <div className="fx-only-app fx-foot fx-foot--inpage">
        <HelpLinks />
      </div>
    </LegalPage>
  );
}
