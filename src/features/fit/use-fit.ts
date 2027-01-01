"use client";

import { useMemo, useSyncExternalStore } from "react";
import { DEFAULT_FIT, type FitProfile, labelsOf, parseFit, sizesOf } from "./size";

// La taille de la personne, gardée sur son appareil seulement : l'accueil, le catalogue, la cabine et
// le styliste la partagent. Rien n'est envoyé au serveur tant qu'elle ne filtre pas une liste.
const KEY = "friptex:taille";
const EVENT = "friptex:taille";
let raw: string | null = null;
let profile: FitProfile | null = null;

function read(): FitProfile | null {
  let next = raw;
  try {
    next = localStorage.getItem(KEY);
  } catch {
    // Stockage indisponible : la taille vit le temps de la page.
  }
  if (next !== raw) {
    raw = next;
    profile = parseFit(next);
  }
  return profile;
}

export function saveFit(next: FitProfile) {
  raw = JSON.stringify(next);
  profile = next;
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    // Voir read().
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(listener: () => void) {
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useFit() {
  const saved = useSyncExternalStore(subscribe, read, () => null);
  const current = saved ?? DEFAULT_FIT.homme;
  const sizes = useMemo(() => sizesOf(current), [current]);
  const labels = useMemo(() => labelsOf(sizes), [sizes]);
  // `known` : la personne a donné sa taille ; sinon les curseurs partent d'un corps moyen.
  return { profile: current, sizes, labels, known: saved !== null };
}
