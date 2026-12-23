"use client";

import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { productImageUrl } from "@/lib/utils/storage";

export type ColorSwatch = {
  key: string;
  label: string;
  hex: string;
  pieces: { id: string; title: string; price: string; imagePath: string }[];
};

// « La couleur du jour » : une pastille par couleur, et trois pièces de cette couleur qui sautent en place.
export function ColorOfDay({ title, label, swatches }: { title: string; label: string; swatches: ColorSwatch[] }) {
  const [active, setActive] = useState(swatches[0]?.key);
  const current = swatches.find((swatch) => swatch.key === active) ?? swatches[0];

  if (!current) return null;

  return (
    <section className="pp-color" aria-labelledby="pp-color-titre">
      <div className="pp-wrap">
        <div className="pp-color__head">
          <h2 id="pp-color-titre" className="pp-color__title">{title}</h2>
          <div role="radiogroup" aria-label={label} className="pp-color__swatches">
            {swatches.map((swatch) => (
              <button
                key={swatch.key}
                type="button"
                role="radio"
                aria-checked={swatch.key === current.key}
                onClick={() => setActive(swatch.key)}
                className="pp-swatch"
              >
                <span className="pp-swatch__dot" style={{ background: swatch.hex }} />
                <span className="pp-swatch__label">{swatch.label}</span>
              </button>
            ))}
          </div>
        </div>

        <ul className="pp-color__pieces" key={current.key}>
          {current.pieces.map((piece, index) => (
            <li key={piece.id} style={{ "--i": index } as React.CSSProperties}>
              <Link prefetch={false} href={`/produit/${piece.id}`} className="pp-color__piece">
                <span className="pp-sticker pp-sticker--big">
                  <Image src={productImageUrl(piece.imagePath)} alt="" fill sizes="(min-width: 768px) 280px, 30vw" className="object-cover" />
                </span>
                <span className="pp-color__name" dir="auto">{piece.title}</span>
                <span className="pp-color__price">{piece.price}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
