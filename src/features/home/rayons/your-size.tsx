"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { FitSummary } from "@/features/fit/components/fit-chip";
import { encodeFit, type FitFamily, suitsFit } from "@/features/fit/size";
import { useFit } from "@/features/fit/use-fit";
import { Link } from "@/i18n/navigation";

export type SizedTile = { key: string; size: string | null; family: FitFamily | null; gender: string | null; tile: ReactNode };

const SHOWN = 8;

// « À ta taille » : parmi les dernières pièces, celles qui vont à la personne. Sans taille donnée, ou si
// aucune ne convient, les dernières arrivées, sous leur vrai nom.
export function YourSize({ tiles }: { tiles: SizedTile[] }) {
  const t = useTranslations("homeShop");
  const { profile, labels, known } = useFit();
  const fitting = known ? tiles.filter((tile) => suitsFit(tile, labels, profile.gender)) : [];
  const mine = fitting.length > 0;

  return (
    <section className="fx-section" aria-labelledby="fx-taille">
      <div className="fx-head fx-pad">
        <h2 id="fx-taille" className="fx-title fx-title--small">{t(mine ? "yourSize" : "latest")}</h2>
        <FitSummary />
      </div>
      {known && !mine ? <p className="fx-pad mb-4">{t("noneYet")}</p> : null}
      <ul className="luxe-grid luxe-grid--wide">
        {(mine ? fitting : tiles).slice(0, SHOWN).map((tile) => (
          <li key={tile.key}>{tile.tile}</li>
        ))}
      </ul>
      <p className="fx-pad mt-3">
        <Link prefetch={false} href={mine ? { pathname: "/catalogue", query: { mataille: encodeFit(profile) } } : "/catalogue"} className="fx-link">
          {t(mine ? "allYourSize" : "allPieces")}
        </Link>
      </p>
    </section>
  );
}
