"use client";

import { injectContentsquareScript } from "@contentsquare/tag-sdk";
import { useEffect } from "react";

// Une seule injection par chargement : en développement, React rejoue les effets deux fois.
let injected = false;

// Le tag Contentsquare (analyse des parcours), chargé dans le navigateur seulement, jamais au rendu serveur.
// Il pèse près de 600 Ko : on attend que la page soit affichée et que le navigateur soit libre.
export function Contentsquare() {
  useEffect(() => {
    if (injected) return;

    let idle = 0;
    let timer = 0;
    const inject = () => {
      if (injected) return;
      injected = true;
      injectContentsquareScript({ clientId: "7e0d37ffe51e8" });
    };
    const whenIdle = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(inject, { timeout: 4000 });
      else timer = setTimeout(inject, 2500) as unknown as number;
    };

    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    return () => {
      window.removeEventListener("load", whenIdle);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) clearTimeout(timer);
    };
  }, []);

  return null;
}
