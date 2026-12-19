"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { activeUniverse, UNIVERSES, type UniverseKey } from "./universe-links";

// Les onglets de rubrique ne s'affichent que sur les trois pages de rubrique (et leurs sous-pages).
const SHOWN_ON = ["/catalogue", "/marketplace", "/vide-dressing"];

// Les trois rubriques de FRIPE : la Marketplace (tout le reste), la Mode des boutiques,
// le Vide-Dressing des particuliers.
export function UniverseNav() {
  const home = useTranslations("home");
  const market = useTranslations("market");
  const pathname = usePathname();
  const active = activeUniverse(pathname);
  if (!SHOWN_ON.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) return null;
  const labels: Record<UniverseKey, string> = {
    marketplace: market("marketplaceTitle"),
    mode: home("rubriqueMode"),
    videDressing: market("videDressingTitle"),
  };

  return (
    <div className="luxe-universes">
      <nav aria-label={home("rubriquesLabel")} className="lx-segment luxe-universes__nav">
        {UNIVERSES.map(({ key, href }) => (
          <Link
            key={key}
            href={href}
            aria-current={active === key ? "page" : undefined}
            className="lx-segment__item luxe-universes__item"
          >
            {labels[key]}
          </Link>
        ))}
      </nav>
    </div>
  );
}
