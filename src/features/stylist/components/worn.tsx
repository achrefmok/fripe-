import { productImageUrl } from "@/lib/utils/storage";
import type { FitFamily } from "@/features/fit/size";
import type { Slot, StyleItem } from "../engine";
import { Garment } from "./garment";

// Le tableau des tailles dont relève chaque emplacement ; un accessoire n'a pas de taille.
export const FAMILY_OF_SLOT: Record<Slot, FitFamily | null> = { top: "top", outer: "top", dress: "top", bottom: "bottom", shoes: "shoes", accessory: null };

// La tenue sur le mannequin, à regarder seulement (le styliste) ; en cabine, chaque pièce est un bouton.
export function WornPieces({ items }: { items: StyleItem[] }) {
  return items.map((item) => (
    <span key={item.id} className={`fx-worn fx-worn--${item.slot}`} aria-hidden="true">
      {item.imagePath ? <Garment src={productImageUrl(item.imagePath)} sizes="18rem" slot={item.slot} /> : null}
    </span>
  ));
}
