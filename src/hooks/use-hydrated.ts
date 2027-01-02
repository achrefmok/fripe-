import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

// Faux dans le HTML du serveur, vrai dès que React répond : un bouton d'envoi attend ce moment.
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
