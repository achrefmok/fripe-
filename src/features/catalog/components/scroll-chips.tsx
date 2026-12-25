"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Rangée de pastilles qui défile à l'horizontale : un fondu apparaît du côté où il reste des pastilles cachées
// (data-more-start / data-more-end, en logique de lecture : marche en arabe comme en français), et la pastille
// active est amenée dans le champ au chargement.
export function ScrollChips({ className, children, ...props }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ start: false, end: false });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const active = element.querySelector<HTMLElement>('[aria-current="page"], [aria-current="true"]');
    if (active) {
      // Défilement de la rangée seulement, jamais de la page.
      const box = element.getBoundingClientRect();
      const chip = active.getBoundingClientRect();
      if (chip.left < box.left || chip.right > box.right) {
        element.scrollLeft += chip.left + chip.width / 2 - (box.left + box.width / 2);
      }
    }

    const update = () => {
      // En RTL, scrollLeft va de 0 à des valeurs négatives : on raisonne en distance parcourue.
      const travelled = Math.abs(element.scrollLeft);
      const room = element.scrollWidth - element.clientWidth;
      setMore({ start: travelled > 4, end: room - travelled > 4 });
    };

    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn("ct-scroll rail-scroll", className)}
      data-more-start={more.start || undefined}
      data-more-end={more.end || undefined}
      {...props}
    >
      {children}
    </div>
  );
}
