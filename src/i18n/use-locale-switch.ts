"use client";

import type { MouseEvent } from "react";
import { usePathname, useRouter } from "./navigation";
import type { Locale } from "./routing";

// Changer de langue en gardant la recherche et les filtres (?q=…, #…). Ils sont lus au clic : les lire
// au rendu empêcherait de pré-générer les pages. Un clic du milieu ou avec Ctrl suit le lien simple.
export function useLocaleSwitch() {
  const pathname = usePathname();
  const router = useRouter();

  return {
    pathname,
    onSwitch: (event: MouseEvent, locale: Locale) => {
      const extra = window.location.search + window.location.hash;
      if (!extra || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      router.replace(pathname + extra, { locale });
    },
  };
}
