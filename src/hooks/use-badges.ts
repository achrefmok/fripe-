"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "@/i18n/navigation";

type Badges = { total: number; cart: number };

const EMPTY: Badges = { total: 0, cart: 0 };
const listeners = new Set<() => void>();
let badges = EMPTY;
let asked: string | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Lu seulement pour une session ouverte : les pages publiques restent statiques et sans appel.
function load() {
  if (!document.cookie.includes("sb-")) {
    badges = EMPTY;
    listeners.forEach((listener) => listener());
    return;
  }

  fetch("/api/badges", { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : EMPTY))
    .then((data: Partial<Badges>) => {
      badges = { total: data.total ?? 0, cart: data.cart ?? 0 };
      listeners.forEach((listener) => listener());
    })
    .catch(() => undefined);
}

// À appeler après un ajout ou un retrait : le compteur du panier suit sans changer de page.
export function refreshBadges() {
  load();
}

// L'en-tête et la barre du bas partagent la même réponse : un seul appel par page ouverte.
function useAllBadges() {
  const pathname = usePathname();

  useEffect(() => {
    if (asked === pathname) return;
    asked = pathname;
    load();
  }, [pathname]);

  return useSyncExternalStore(subscribe, () => badges, () => EMPTY);
}

export function useBadges() {
  return useAllBadges().total;
}

export function useCartCount() {
  return useAllBadges().cart;
}
