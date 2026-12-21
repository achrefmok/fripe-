"use client";

import { usePathname } from "next/navigation";

// Pour Google : l'adresse officielle de chaque page, sans paramètres (?q=, ?tri=…).
// React place ce <link> dans le <head>, rendu dès le serveur.
export function CanonicalLink({ site }: { site: string }) {
  const pathname = usePathname() || "/";
  const path = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return <link rel="canonical" href={`${site}${path}`} />;
}
