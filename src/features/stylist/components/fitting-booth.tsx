"use client";

import { Pencil, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { productImageUrl } from "@/lib/utils/storage";
import type { Slot, StyleItem } from "../engine";
import { BoothScene } from "./booth-scene";
import { Garment } from "./garment";

const PLACES: Record<Slot, string> = {
  top: "lx-booth__slot--top",
  outer: "lx-booth__slot--outer",
  dress: "lx-booth__slot--dress",
  bottom: "lx-booth__slot--bottom",
  accessory: "lx-booth__slot--accessory",
  shoes: "lx-booth__slot--shoes",
};

// Devant le miroir, les pièces détourées se superposent comme on s'habille : le bas, la robe, le haut
// qui retombe dessus, la veste par-dessus, les chaussures au sol, l'accessoire à portée de main.
const LOOK_ORDER: Slot[] = ["bottom", "dress", "top", "outer", "shoes", "accessory"];

function HangerHook() {
  return (
    <svg viewBox="0 0 100 40" className="lx-hook lx-booth__hook" aria-hidden="true">
      <path d="M50 3c4 0 6 4 3 7-2 1-3 2-3 5" />
      <path d="M50 15 8 36h84z" />
    </svg>
  );
}

// La cabine d'essayage. Le mannequin, à la taille de la personne, porte la tenue ; toucher un vêtement
// choisit ce qu'on veut changer. « Retour aux cintres » ferme le rideau, qui se rouvre sur la tringle :
// chaque pièce à son cintre, un emplacement par catégorie, une croix pour la retirer.
export function FittingBooth({
  pieces,
  activeSlot,
  onSelect,
  onRemove,
  height,
  children,
}: {
  pieces: Partial<Record<Slot, StyleItem>>;
  activeSlot: Slot;
  onSelect: (slot: Slot) => void;
  onRemove: (slot: Slot) => void;
  // La taille de la personne, en cm : celle du mannequin.
  height: number;
  children?: ReactNode;
}) {
  const t = useTranslations("outfits");
  const reduced = useReducedMotion();
  const [closed, setClosed] = useState(false);
  const [mode, setMode] = useState<"booth" | "mirror">("mirror");
  const frame = useRef<HTMLDivElement>(null);

  // Rideau fermé : on change de décor derrière lui, puis il se rouvre.
  useEffect(() => {
    if (!closed) return;
    const swap = window.setTimeout(() => setMode((current) => (current === "booth" ? "mirror" : "booth")), reduced ? 0 : 750);
    const open = window.setTimeout(() => setClosed(false), reduced ? 50 : 1300);
    return () => {
      window.clearTimeout(swap);
      window.clearTimeout(open);
    };
  }, [closed, reduced]);

  function pull() {
    setClosed(true);
    frame.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  }

  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 22 };

  return (
    <div className="flex w-full flex-col items-center gap-3.5">
      <BoothScene
        ref={frame}
        height={height}
        closed={closed}
        busy={t("busy")}
        label={t(mode === "mirror" ? "mirrorTitle" : "hangersTitle")}
        pieces={
<>
            <AnimatePresence initial>
              {LOOK_ORDER.map((slot, order) => {
                const piece = pieces[slot];
                if (!piece) return null;
                const label = t(`slots.${slot}`);
                return (
                  <motion.button
                    key={`${slot}-${piece.id}`}
                    type="button"
                    className={cn("fx-worn", `fx-worn--${slot}`, activeSlot === slot && "is-active")}
                    aria-label={`${t("selectSlot", { slot: label })} : ${piece.title}`}
                    onClick={() => onSelect(slot)}
                    disabled={closed}
                    initial={{ opacity: 0, y: 36, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={reduced ? { duration: 0 } : { ...spring, delay: 0.12 * order }}
                    whileHover={reduced ? undefined : { scale: 1.04 }}
                    whileTap={reduced ? undefined : { scale: 0.97 }}
                  >
                    {piece.imagePath ? <Garment src={productImageUrl(piece.imagePath)} sizes="18rem" slot={slot} /> : null}
                    <span className="fx-worn__edit" aria-hidden="true">
                      <Pencil className="size-3" />
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
</>
}
      >
        {mode === "booth" ? (
<div className="lx-hangers">
            <span className="lx-booth__bar" aria-hidden="true" />
            <ul className="lx-booth__grid">
              {(Object.keys(PLACES) as Slot[]).map((slot) => {
                const piece = pieces[slot];
                const label = t(`slots.${slot}`);
                return (
                  <li key={slot} className={`lx-booth__slot ${PLACES[slot]}`}>
                    <HangerHook />
                    <button
                      type="button"
                      className={cn("lx-booth__frame", activeSlot === slot && "is-active")}
                      data-empty={piece ? undefined : ""}
                      aria-pressed={activeSlot === slot}
                      aria-label={t("selectSlot", { slot: label })}
                      onClick={() => onSelect(slot)}
                      disabled={closed}
                    >
                      <AnimatePresence initial={false}>
                        {piece?.imagePath ? (
                          <motion.span
                            key={piece.id}
                            className="absolute inset-0"
                            initial={{ opacity: 0, y: -18, rotate: -4 }}
                            animate={{ opacity: 1, y: 0, rotate: 0 }}
                            exit={{ opacity: 0, y: 14, scale: 0.94 }}
                            transition={spring}
                          >
                            <Image src={productImageUrl(piece.imagePath)} alt={piece.title} fill sizes="10rem" className="object-cover" />
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                      <span className="lx-booth__label">{label}</span>
                    </button>
                    {piece ? (
                      <button type="button" className="lx-booth__remove" aria-label={`${t("remove")} ${label}`} onClick={() => onRemove(slot)} disabled={closed}>
                        <X className="size-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
</div>) : undefined}
      </BoothScene>

      <div className="flex w-full flex-wrap gap-2.5 px-[18px] md:ps-[24px] md:pe-0">
        <button type="button" className="fx-btn fx-btn--big flex-[2_1_190px]" onClick={pull} disabled={closed}>
          {t(mode === "mirror" ? "toHangers" : "tryOn")}
        </button>
        {children}
      </div>
    </div>
  );
}
