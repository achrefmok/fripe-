import { shareMetadata } from "@/components/seo/share-metadata";
import { getTranslations } from "next-intl/server";
import { StylistForm } from "@/features/stylist/components/stylist-form";
import { getViewer } from "@/lib/permissions/viewer";

export async function generateMetadata() {
  const [t, meta] = await Promise.all([getTranslations("stylist"), getTranslations("meta.pages")]);
  return shareMetadata({ title: t("title"), description: meta("stylist") });
}

export default async function StylistPage() {
  const [viewer, t] = await Promise.all([getViewer(), getTranslations("stylist")]);

  return (
    <div className="fx-page">
      <header className="fx-pad mb-6">
        <h1 className="fx-title">{t("heading")}</h1>
        <p className="fx-lead">{t("lead")}</p>
        <p className="mt-1 max-w-2xl text-[15px] text-muted-foreground">{t("honesty")}</p>
      </header>
      <StylistForm signedIn={Boolean(viewer)} />
    </div>
  );
}
