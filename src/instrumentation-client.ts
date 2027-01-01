import { isMeasuredPath, isMeasuring } from "@/features/privacy/consent";

// Une fois chargé, le script de mesure reste en mémoire d'une page à l'autre. Avant d'entrer dans une
// page privée (commande, messages, compte, vendeur, administration…), on la recharge entièrement :
// elle démarre sans lui.
export function onRouterTransitionStart(url: string) {
  if (isMeasuring() && !isMeasuredPath(url)) window.location.assign(url);
}
