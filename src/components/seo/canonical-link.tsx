"use client";

import { usePathname } from "next/navigation";
import { routing } from "@/i18n/routing";

// Les pages pré-générées gardent leur adresse interne (/ar/…) : la langue par défaut n'a pas de préfixe.
const DEFAULT_PREFIX = new RegExp(`^/${routing.defaultLocale}(?=/|$)`);

// Pour Google : l'adresse officielle de chaque page, sans paramètres (?q=, ?tri=…).
// React place ce <link> dans le <head>, rendu dès le serveur.
export function CanonicalLink({ site }: { site: string }) {
  const path = (usePathname() || "/").replace(DEFAULT_PREFIX, "").replace(/\/+$/, "") || "/";
  return <link rel="canonical" href={`${site}${path}`} />;
}
