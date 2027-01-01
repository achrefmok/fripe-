import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { AdActions } from "@/features/ads/components/ad-actions";
import { AdFormButton } from "@/features/ads/components/ad-form";
import { listAds } from "@/features/ads/queries";
import { adStatus, todayInTunis } from "@/features/ads/schemas";
import { requireAdmin } from "@/lib/permissions/viewer";
import { adImageUrl } from "@/lib/utils/storage";

export default async function AdminAdsPage() {
  await requireAdmin("/admin/publicites");

  const [ads, t, locale] = await Promise.all([listAds(), getTranslations("ads"), getLocale()]);
  const today = todayInTunis();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">{t("adminTitle")}</h1>
        {ads ? <AdFormButton today={today} /> : null}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{t("adminHint")}</p>

      {ads?.length ? (
        <ul className="mt-5 divide-y border-y">
          {ads.map((ad) => (
            <li key={ad.id} className="flex flex-wrap items-center gap-4 py-4">
              <span className="relative aspect-[2/1] w-36 shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image src={adImageUrl(ad.image_path)} alt="" fill sizes="144px" className="object-cover" />
              </span>
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-semibold" dir="auto">{locale === "ar" ? ad.title_ar : ad.title_fr}</p>
                <p className="text-sm text-muted-foreground" dir="auto">{ad.advertiser}</p>
                <p className="text-sm">
                  <strong>{t(`status.${adStatus(ad, today)}`)}</strong> · {t(ad.ends_on ? "dates" : "datesOpen", { start: ad.starts_on, end: ad.ends_on ?? "" })}
                </p>
                <p className="truncate text-sm text-muted-foreground" dir="ltr">{ad.link}</p>
              </div>
              <div className="flex flex-wrap gap-1">
                <AdFormButton ad={ad} today={today} />
                <AdActions id={ad.id} title={locale === "ar" ? ad.title_ar : ad.title_fr} active={ad.is_active} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 border-y py-8 text-muted-foreground">{t(ads ? "empty" : "notReady")}</p>
      )}
    </>
  );
}
