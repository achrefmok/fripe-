import { getTranslations, setRequestLocale } from "next-intl/server";
import { shareMetadata } from "@/components/seo/share-metadata";
import { LiveCard } from "@/features/live/components/live-card";
import { listPublicLives } from "@/features/live/queries";
import { Link } from "@/i18n/navigation";

export const revalidate = 30;

export async function generateMetadata() {
  const [t, meta] = await Promise.all([getTranslations("live"), getTranslations("meta.pages")]);
  return shareMetadata({ title: t("liveNowTitle"), description: meta("lives") });
}

// « En direct » : ce qui passe maintenant, et rien d'autre. Sinon, le prochain rendez-vous.
export default async function LiveNowPage({ params }: PageProps<"/[locale]/lives/direct">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [lives, t] = await Promise.all([
    listPublicLives().catch(() => ({ live: [], scheduled: [], ended: [] })),
    getTranslations("live"),
  ]);
  const next = lives.scheduled.slice(0, 3);

  return (
    <div className="fx-page fx-pad">
      <h1 className="fx-title">{t("liveNowTitle")}</h1>
      {lives.live.length ? (
        <ul className="lives-grid">
          {lives.live.map((live) => (
            <li key={live.id}>
              <LiveCard live={live} />
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="fx-lead">{t("nothingLive")}</p>
          <Link href="/lives" className="fx-btn mt-4">{t("seeUpcoming")}</Link>
        </>
      )}
      {!lives.live.length && next.length ? (
        <section className="mt-9" aria-labelledby="lives-next">
          <h2 id="lives-next" className="fx-title fx-title--small">{t("scheduledTitle")}</h2>
          <ul className="lives-grid">
            {next.map((live) => (
              <li key={live.id}>
                <LiveCard live={live} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
