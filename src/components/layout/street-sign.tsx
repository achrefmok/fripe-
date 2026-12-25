import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export type SignPlace = "catalogue" | "videDressing" | "marketplace" | "cart";

/*
 * Plaque de rue (langage de /decouvrir, « نهج الدورة / RUE DE LA BALADE ») : une seule par page, en ouverture.
 * La ligne latine n'apparaît qu'en arabe ; en français le nom suffit. Couleurs : jetons --souk-sign* (.souk-paper).
 */
export function StreetSign({ place, className }: { place: SignPlace; className?: string }) {
  const t = useTranslations("souk.signs");
  const locale = useLocale();

  return (
    <p className={cn("souk-sign", className)}>
      <span className="souk-sign__name">{t(`${place}.name`)}</span>
      {locale === "ar" ? (
        <span className="souk-sign__latin" dir="ltr" lang="fr">
          {t(`${place}.latin`)}
        </span>
      ) : null}
    </p>
  );
}
