import { GridSkeleton } from "@/features/catalog/components/product-card";

// Le gabarit du catalogue pendant le chargement : bandeau, pastilles, recherche, barre d'outils, grille.
// Mêmes marges et mêmes hauteurs que la page, pour qu'elle arrive sans décalage.
export default function Loading() {
  return (
    <div className="souk-paper mx-auto max-w-[1200px] px-[18px] pb-24 pt-[18px] md:pb-16" aria-busy="true">
      <div className="fx-skeleton h-[182px] rounded-[26px]" />
      <div className="ct-scroll ct-cats" aria-hidden="true">
        {[64, 88, 76, 96, 70].map((width) => (
          <div key={width} className="fx-skeleton h-11 shrink-0 rounded-full" style={{ width }} />
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <div className="fx-skeleton h-12 flex-1" />
        <div className="fx-skeleton h-12 w-20" />
      </div>
      <div className="ct-toolbar">
        <div className="fx-skeleton h-11 w-28" />
        <div className="fx-skeleton h-11 w-40" />
        <div className="fx-skeleton ms-auto h-5 w-16" />
      </div>
      <div className="mt-4">
        <GridSkeleton variant="editorial" />
      </div>
    </div>
  );
}
