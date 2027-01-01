import { shareMetadata } from "@/components/seo/share-metadata";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LiveCard } from "@/features/live/components/live-card";
import { listPublicLives } from "@/features/live/queries";
import { Link } from "@/i18n/navigation";

export const revalidate = 30;

export async function generateMetadata() {
  const [t, meta] = await Promise.all([getTranslations("live"), getTranslations("meta.pages")]);
  return shareMetadata({ title: t("openTitle"), description: meta("lives") });
}

// Les Lives : ce qui passe en ce moment d'abord, puis ce qui arrive, puis ce qui vient de se terminer.
export default async function LivesPage({ params }: PageProps<"/[locale]/lives">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [lives, t] = await Promise.all([
    listPublicLives().catch(() => ({ live: [], scheduled: [], ended: [] })),
    getTranslations("live"),
  ]);

  const sections = [
    { id: "direct", title: t("liveNowTitle"), items: lives.live },
    { id: "bientot", title: t("scheduledTitle"), items: lives.scheduled },
    { id: "termines", title: t("endedTitle"), items: lives.ended },
  ].filter((section) => section.items.length);

  return (
    <div className="fx-page fx-pad">
      <h1 className="fx-title">{t("openTitle")}</h1>
      <p className="fx-lead">{t("lead")}</p>

      {sections.length ? (
        sections.map((section) => (
          <section key={section.id} className="mt-9" aria-labelledby={`lives-${section.id}`}>
            <h2 id={`lives-${section.id}`} className="fx-title fx-title--small">{section.title}</h2>
            <ul className="lives-grid">
              {section.items.map((live) => (
                <li key={live.id}>
                  <LiveCard live={live} />
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <div className="vd-empty mt-9">
          <h2 className="fx-title fx-title--small">{t("emptyTitle")}</h2>
          <p className="mt-2 max-w-md">{t("emptyBody")}</p>
          <Link href="/boutiques" className="fx-btn mt-4">{t("seeShops")}</Link>
        </div>
      )}
    </div>
  );
}
