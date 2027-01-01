"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { activePlace, visibleTabs } from "./sections";

// Les onglets de la rubrique ouverte, sous l'en-tête. Rien pour Acheter : la recherche et le menu y mènent
// déjà. L'onglet courant est noir ; sur téléphone, la
// rangée défile et se place d'elle-même sur lui.
export function SectionTabs() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const section = visibleTabs(pathname);
  const active = activePlace(pathname)?.tab;
  const row = useRef<HTMLElement>(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const current = row.current?.querySelector<HTMLElement>("[aria-current]");
      // Le premier onglet est toujours visible : rien à mesurer.
      if (!row.current || !current || current === row.current.firstElementChild) return;
      const box = row.current.getBoundingClientRect();
      const chip = current.getBoundingClientRect();
      if (chip.left < box.left || chip.right > box.right) {
        row.current.scrollBy({ left: chip.left + chip.width / 2 - (box.left + box.width / 2) });
      }
    };
    // Mesurer pendant l'activation de la page forcerait un calcul de mise en page : on attend l'image suivante.
    const center = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    center();
    // La police du site élargit les onglets : on recentre quand elle est là.
    void document.fonts?.ready.then(center);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  if (section.key === "buy") return null;

  return (
    <nav ref={row} aria-label={t("tabsLabel", { section: t(`sections.${section.key}`) })} className="fx-tabs">
      {section.tabs.map((tab) => (
        <Link key={tab.key} href={tab.href} aria-current={tab.key === active ? "page" : undefined} className="fx-chip">
          {t(`tabs.${tab.key}`)}
        </Link>
      ))}
    </nav>
  );
}
