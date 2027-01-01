"use client";

import { useLocale } from "next-intl";
import type { CSSProperties, ReactNode, Ref } from "react";

const MARKS = [190, 180, 170, 160, 150];

// Le mannequin gris, debout, bras le long du corps. Sa boîte va du sommet du crâne à la plante des pieds.
function Mannequin() {
  return (
    <svg viewBox="0 0 200 400" className="fx-doll__body" aria-hidden="true">
      <defs>
        <linearGradient id="fx-doll" x1="0" x2="1">
          <stop offset="0" stopColor="#c9cacd" />
          <stop offset="0.38" stopColor="#f6f6f7" />
          <stop offset="0.7" stopColor="#e3e3e6" />
          <stop offset="1" stopColor="#a9abb0" />
        </linearGradient>
      </defs>
      <g fill="url(#fx-doll)">
        <path d="M100 0c13 0 19 11 18 25-1 13-7 24-18 24S83 38 82 25C81 11 87 0 100 0Z" />
        <path d="M92 44h16l1 14c10 5 24 6 31 11 7 6 8 16 9 29l7 58c1 8 4 24 3 32-1 6-7 6-8 0-2-9-5-22-7-32l-10-48-3 36c0 12 4 26 5 40l2 40-5 84c-1 20-5 44-7 62l8 20c1 5-14 6-17 0l-3-20-8-68-3-62h-6l-3 62-8 68-3 20c-3 6-18 5-17 0l8-20c-2-18-6-42-7-62l-5-84 2-40c1-14 5-28 5-40l-3-36-10 48c-2 10-5 23-7 32-1 6-7 6-8 0-1-8 2-24 3-32l7-58c1-13 2-23 9-29 7-5 21-6 31-11Z" />
      </g>
    </svg>
  );
}

// Le décor de la cabine : la barre noire, les rideaux orange, le fond ciel, la toise et le mannequin à la
// taille de la personne. Les vêtements viennent par-dessus, dans la boîte du mannequin : ils suivent sa taille.
export function BoothScene({
  height,
  closed = false,
  busy,
  label,
  pieces,
  children,
  ref,
}: {
  height: number;
  closed?: boolean;
  // Ce que dit le rideau fermé.
  busy?: string;
  label?: string;
  pieces?: ReactNode;
  // Une autre vue, à la place du mannequin : les cintres.
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}) {
  const locale = useLocale();
  const meters = new Intl.NumberFormat(locale === "ar" ? "ar-TN" : "fr", { minimumFractionDigits: 2 }).format(height / 100);

  return (
    <div ref={ref} className="fx-booth" data-closed={closed ? "" : undefined} style={{ "--h": height } as CSSProperties} role={label ? "group" : undefined} aria-label={label}>
      <span className="fx-booth__floor" aria-hidden="true" />
      {children ?? (
        <>
          <span className="fx-booth__shadow" aria-hidden="true" />
          <span className="fx-booth__ruler" dir="ltr" aria-hidden="true">
            {MARKS.map((mark) => (
              <span key={mark} style={{ "--m": mark } as CSSProperties}>{mark}</span>
            ))}
          </span>
          <span className="fx-booth__line" aria-hidden="true">
            <span>{locale === "ar" ? `${meters} م` : `${meters} m`}</span>
          </span>
          <div className="fx-doll">
            <Mannequin />
            {pieces}
          </div>
        </>
      )}
      <span className="fx-booth__curtain fx-booth__curtain--left" aria-hidden="true" />
      <span className="fx-booth__curtain fx-booth__curtain--right" aria-hidden="true" />
      <span className="fx-booth__bar" aria-hidden="true" />
      {closed && busy ? <span className="fx-booth__busy" role="status">{busy}</span> : null}
    </div>
  );
}
