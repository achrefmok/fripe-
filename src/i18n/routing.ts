import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // Le site parle derja : l'arabe est la langue par défaut, à la racine des adresses.
  // Le français reste servi sous /fr, sans lien ni détection automatique.
  locales: ["ar", "fr"],
  defaultLocale: "ar",
  localePrefix: "as-needed",
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];

export function directionOf(locale: string) {
  return locale === "ar" ? "rtl" : "ltr";
}
