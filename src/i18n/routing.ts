import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // L'arabe est la langue par défaut, à la racine des adresses ; le français est servi sous /fr.
  // On change de langue avec le bouton de l'en-tête ou du pied de page, sans détection automatique.
  locales: ["ar", "fr"],
  defaultLocale: "ar",
  localePrefix: "as-needed",
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];

export function directionOf(locale: string) {
  return locale === "ar" ? "rtl" : "ltr";
}
