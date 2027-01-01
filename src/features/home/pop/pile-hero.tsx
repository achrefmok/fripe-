"use client";

import { Shuffle } from "lucide-react";
import { useState } from "react";
import { CutPhoto } from "@/components/piece/cut-photo";
import { Link } from "@/i18n/navigation";
import { productImageUrl } from "@/lib/utils/storage";

export type PilePiece = { id: string; title: string; price: string; imagePath: string };

// Les places du tas : position depuis le début de la ligne, hauteur, rotation, largeur et profondeur.
const SLOTS = [
  { x: 0, y: 6, r: -9, w: 17, z: 3 },
  { x: 12, y: 22, r: 7, w: 15, z: 2 },
  { x: 25, y: 0, r: -4, w: 16, z: 4 },
  { x: 34, y: 16, r: 10, w: 15, z: 1 },
  { x: 44, y: 2, r: -12, w: 17, z: 5 },
  { x: 55, y: 20, r: 5, w: 14, z: 2 },
  { x: 64, y: 4, r: -6, w: 16, z: 4 },
  { x: 74, y: 18, r: 11, w: 14, z: 1 },
  { x: 83, y: 3, r: -8, w: 16, z: 3 },
  { x: 90, y: 24, r: 6, w: 12, z: 2 },
];

function shuffled(length: number) {
  const order = Array.from({ length }, (_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order;
}

// Le tas : des pièces détourées, empilées sur un aplat jaune. On le remue, ou on tire une pièce du tas :
// elle passe dans l'étiquette en haut, avec son prix et le lien vers sa fiche.
export function PileHero({
  pieces,
  labels,
  children,
}: {
  pieces: PilePiece[];
  labels: { title: string; lead: string; shuffle: string; featured: string; seePiece: string };
  children: React.ReactNode;
}) {
  const [order, setOrder] = useState(() => pieces.map((_, index) => index));
  const [picked, setPicked] = useState(0);
  const [stir, setStir] = useState(0);
  const featured = pieces[picked];

  function stirPile() {
    const next = shuffled(pieces.length);
    setOrder(next);
    setPicked(next[0] ?? 0);
    setStir((count) => count + 1);
  }

  return (
    <section className="pp-hero" aria-labelledby="pp-hero-titre">
      <div className="pp-hero__inner">
        <div className="pp-hero__copy">
          <h2 id="pp-hero-titre" className="pp-hero__title">{labels.title}</h2>
          <p className="pp-hero__lead">{labels.lead}</p>
        </div>

        {featured ? (
          <div className="pp-tag" key={featured.id} aria-live="polite">
            <span className="pp-tag__kicker">{labels.featured}</span>
            <span className="pp-tag__row">
              <span className="pp-tag__name" dir="auto">{featured.title}</span>
              <span className="pp-tag__price">{featured.price}</span>
            </span>
            <Link prefetch={false} href={`/produit/${featured.id}`} className="pp-btn pp-btn--maroon">
              {labels.seePiece}
            </Link>
          </div>
        ) : null}

        <div className="pp-pile" data-stir={stir % 2}>
          {pieces.map((piece, index) => {
            const slot = SLOTS[order.indexOf(index) % SLOTS.length];
            const isPicked = index === picked;
            return (
              <button
                key={piece.id}
                type="button"
                onClick={() => setPicked(index)}
                aria-label={piece.title}
                aria-pressed={isPicked}
                className="pp-pile__piece"
                style={
                  {
                    "--x": `${slot.x}%`,
                    "--y": `${slot.y}%`,
                    "--r": `${slot.r}deg`,
                    "--w": `${slot.w}%`,
                    zIndex: isPicked ? 20 : slot.z,
                  } as React.CSSProperties
                }
              >
                <span className="pp-sticker">
                  <CutPhoto src={productImageUrl(piece.imagePath)} alt="" sizes="(min-width: 768px) 200px, 30vw" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pp-hero__bar">
        <div className="pp-hero__bar-inner">
          {children}
          {pieces.length > 1 ? (
            <button type="button" onClick={stirPile} className="pp-btn pp-btn--orange pp-hero__stir">
              <Shuffle className="size-4" aria-hidden="true" />
              {labels.shuffle}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
