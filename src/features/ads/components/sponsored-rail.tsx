import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { adImageUrl } from "@/lib/utils/storage";
import type { getHomeAds } from "../queries";
import { AdSlides } from "./ad-slides";

type Ad = Awaited<ReturnType<typeof getHomeAds>>[number];

// « À l'affiche » : les annonces payées, en haut de l'accueil, une bannière à la fois. « Sponsorisé » est
// toujours écrit : le public doit savoir que cette place est achetée.
export function SponsoredRail({ ads }: { ads: Ad[] }) {
  const t = useTranslations("ads");
  const locale = useLocale();
  if (!ads.length) return null;

  return (
    <section aria-labelledby="affiche-titre affiche-sponsor" className="fx-affiche fx-pad">
      <div className="fx-affiche__head">
        <p id="affiche-titre" className="fx-affiche__label">{t("spotlight")}</p>
        <span id="affiche-sponsor" className="fx-affiche__pill">{t("sponsored")}</span>
      </div>
      <AdSlides labels={ads.map((ad) => (locale === "ar" ? ad.title_ar : ad.title_fr))}>
        {ads.map((ad, index) => (
          <li key={ad.id}>
            <AdLink href={ad.link}>
              <Image
                src={adImageUrl(ad.image_path)}
                alt=""
                fill
                sizes="(min-width: 1280px) 1216px, 94vw"
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
              />
              <span className="fx-banner__text">
                <span className="fx-banner__title" dir="auto">{locale === "ar" ? ad.title_ar : ad.title_fr}</span>
                <span className="fx-banner__by" dir="auto">{ad.advertiser}</span>
              </span>
              <span className="fx-banner__go">{t("discover")}</span>
            </AdLink>
          </li>
        ))}
      </AdSlides>
    </section>
  );
}

function AdLink({ href, children }: { href: string; children: ReactNode }) {
  return href.startsWith("/") ? (
    <Link prefetch={false} href={href} className="fx-banner">{children}</Link>
  ) : (
    <a href={href} target="_blank" rel="sponsored noopener noreferrer" className="fx-banner">{children}</a>
  );
}
