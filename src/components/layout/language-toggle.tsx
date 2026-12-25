"use client";

import { useLocale, useTranslations } from "next-intl";
import type { MouseEvent } from "react";
import { getPathname, usePathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const SHORT: Record<Locale, string> = { ar: "ع", fr: "FR" };

// Bascule AR/FR de l'en-tête (seul sélecteur de langue du site, jamais sur /decouvrir).
// Lien vers la même page dans l'autre langue ; la requête et l'ancre sont ajoutées au clic,
// puis chargement complet (la direction du document change). La langue courante est soulignée.
export function LanguageToggle({ className }: Readonly<{ className?: string }>) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const t = useTranslations("common");
  const target = routing.locales.find((item) => item !== locale) ?? routing.defaultLocale;
  const href = getPathname({ href: pathname, locale: target });

  function keepQuery(event: MouseEvent<HTMLAnchorElement>) {
    event.currentTarget.href = href + window.location.search + window.location.hash;
  }

  return (
    <a
      href={href}
      hrefLang={target}
      lang={target}
      aria-label={t("language")}
      onClick={keepQuery}
      className={["luxe-lang", className].filter(Boolean).join(" ")}
    >
      {routing.locales.map((item, index) => (
        <span key={item} aria-hidden="true" className="contents">
          {index > 0 ? <span className="luxe-lang__dot">·</span> : null}
          <span className="luxe-lang__item" lang={item} data-current={item === locale ? "" : undefined}>
            {SHORT[item]}
          </span>
        </span>
      ))}
    </a>
  );
}
