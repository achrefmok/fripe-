"use client";

import { useSyncExternalStore } from "react";

// Le panneau du panier s'ouvre depuis l'en-tête, une fiche ou un Live : un seul état pour toute la page.
let open = false;
const listeners = new Set<() => void>();

export function setCartPanel(next: boolean) {
  open = next;
  listeners.forEach((listener) => listener());
}

export function useCartPanel() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => open,
    () => false,
  );
}
