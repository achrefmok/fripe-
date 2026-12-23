# Référence (Phase 0), mesures du 2026-12-22

Build de production local, données de démonstration locales (`pnpm demo:seed`). Ces chiffres servent de point de comparaison pour les phases suivantes : on refait les mêmes mesures, de la même façon, après chaque phase.

## Procédure

1. `pnpm demo:seed`. Supabase local uniquement : le script refuse toute autre URL. Il affiche le mot de passe de démo, qui change à chaque passage.
2. `FRIPE_DIST_DIR=.next-prod pnpm exec next build`. Ce build va dans un dossier séparé, pour ne pas toucher au `pnpm dev`. `tsconfig.test.json` et `.next-prod` sont ignorés par git.
3. `FRIPE_DIST_DIR=.next-prod pnpm exec next start -p 3200`
4. Captures : `DEMO_PASSWORD=… node --env-file=.env.local scripts/design-review/capture.mjs before`, puis `node scripts/design-review/contact-sheet.mjs before`.
5. Mesures : `DEMO_PASSWORD=… node --env-file=.env.local scripts/design-review/metrics.mjs`.
6. Inventaires : `node scripts/design-review/inventory.mjs`, qui produit `inventory.md`.
7. Garde des zones figées : `pnpm test:visual`.

## Captures (`before/`)

- 264 captures pleine page en JPEG q70, plus 22 planches dans `before/_sheets/` (6 largeurs × 2 thèmes, haut de page).
- Matrice : 360, 390, 768, 1024, 1280 et 1440 px × sombre/clair, en AR. Le FR est capturé aussi pour le catalogue, la fiche produit, la connexion et le panier.
- Pages :
  - accueil et Découvrir
  - catalogue : normal, tiroir de filtres ouvert, filtres actifs, aucun résultat
  - fiche produit : disponible, réservée, vendue, 1 photo, sans photo, et disponible en étant connecté
  - connexion, inscription
  - panier rempli et panier vide
  - Vide-dressing, Marketplace

## Poids JS par route

JS transféré (gzip), mobile 390 px, cache désactivé.

| Route | Fichiers | KB |
|---|---|---|
| `/` | 28 | 639,7 |
| `/decouvrir` | 25 | 460,9 |
| `/catalogue` | 30 | 648,8 |
| `/produit/[id]` | 29 | 647,7 |
| `/connexion` | 27 | 637,6 |
| `/inscription` | 27 | 637,6 |
| `/panier` (connecté) | 28 | 639,6 |

Environ 600 KB sont communs à toutes les routes : layout racine, en-tête, fenêtre de bienvenue, police. Le poids propre à chaque page reste petit.

## Performance de laboratoire (mobile)

Mesuré avec Playwright Chromium à 390 px : CPU ralenti 4×, latence 150 ms, 1,6 Mbit/s en descente et 750 kbit/s en montée. Médiane de 3 passages.

| Page | FCP | LCP | CLS | TBT (approx.) | load |
|---|---|---|---|---|---|
| `/catalogue` | 2 440 ms | 4 488 ms | 0 | 1 210 ms | 4 973 ms |
| `/produit/[id]` | 2 436 ms | 3 656 ms | 0 | 724 ms | 5 289 ms |

Le TBT est approché par la somme des (durée − 50 ms) des longues tâches après le FCP. L'INP n'est pas mesurable sans interaction, donc ce TBT sert d'indicateur.

## Accessibilité (Lighthouse 13.9.1, mobile)

| Page | Score | Audits en échec |
|---|---|---|
| `/catalogue` | 96 | `color-contrast` |
| `/produit/[id]` | 100 | — |

## Écarts par rapport au brief

- **Lighthouse Performance n'est pas disponible ici.** Il échoue en `NO_NAVSTART` sur toutes les pages, avec les versions 13.9.1 et 12.8.2, et aussi bien avec Chromium Playwright qu'avec Edge. Lighthouse ne sert donc qu'à la catégorie Accessibilité. Les métriques Web Vitals viennent du protocole de laboratoire ci-dessus, avec les mêmes réglages que le profil mobile de Lighthouse. Il faut comparer ces chiffres entre eux d'une phase à l'autre, pas avec un score Lighthouse.
- **Le débordement horizontal n'est pas détecté par `_overflow.json`** : l'émulation mobile élargit le viewport de mise en page, donc la mesure donne 0. Il est en revanche visible sur les captures. Toutes les captures 360/390 des pages publiques font 421 px de large en AR et 446–447 px en FR. La barre `nav.luxe-tabbar` (423 px) et les commandes de l'en-tête débordent. C'est un constat pour la PART 3 (en-tête hors périmètre), voir `audit.md`.
- **Captures pleine page** : la barre d'onglets mobile, en position fixe, apparaît au milieu de la page. C'est un artefact de capture, pas un bug.
- Les photos de démo peuvent porter des marques. On ne juge rien sur elles.

## Garde des zones figées

- `tests/visual/frozen.spec.ts`, config `playwright.visual.config.ts`, références dans `tests/visual/__snapshots__/`.
- Ce qui est capturé :
  - `/` et `/decouvrir` en AR : 360, 768, 1280 et 1440 px × sombre/clair, en pleine page
  - la fenêtre de bienvenue : 360 et 1280 px × sombre/clair
- Tolérance : 0 pixel.
- Déterminisme :
  - horloge simulée arrêtée, avancée de durées fixes
  - `Math.random` à graine fixe
  - animations CSS désactivées
  - tramée logicielle sur un seul fil
  - attente de toutes les images décodées, puis 1,5 s réelles pour la repeinte
  - un seul navigateur à la fois
- Une seule zone masquée : la photo de la cabine de l'accueil (`.lx-cabin img`). C'est une donnée, et Chromium la rééchantillonne de deux façons d'une passe à l'autre. Son cadre et ses rideaux restent comparés.
- Vérification : 3 passes consécutives à 20/20 sans mise à jour de la référence (2026-12-22).
- Les références dépendent des données de démo. Après un nouveau `pnpm demo:seed`, les photos et dates changent : on recapture alors la référence **avant** toute modification du code, avec `pnpm test:visual --update-snapshots`, en vérifiant que `git diff` ne touche que des fichiers hors `src/`. Ne jamais mettre à jour la référence pour faire passer une régression.
- Limites : la garde voit l'AR à ces 4 largeurs, sans interaction (survol, menu ouvert). Elle s'appuie sur le build `.next-prod`, qu'il faut reconstruire après chaque modification avant de la lancer.

## Stabilisation de la garde (2026-12-23)

Constat : 5/20 → 1/20 → 20/20 d'échecs sur un code identique. Deux causes distinctes, aucune liée au code :

1. **Contenu ISR variable** (cause principale). `/` et `/decouvrir` sont en ISR (`revalidate = 60`) : le HTML servi au
   premier appel peut venir du build ou d'une régénération faite pendant un ralentissement de Supabase (pages de
   moitié moins hautes, tuile « حوايج متنوّعة » sans sa photo). → `tests/visual/warmup.ts` (globalSetup) appelle chaque
   page figée jusqu'à obtenir deux fois de suite le même HTML, à 3 s d'écart ; sinon la garde s'arrête au lieu de capturer.
2. **Images en retard**. L'ancienne attente ignorait les images paresseuses encore en cours de chargement. → toutes les
   images sont attendues et décodées (`img.decode()`) ; celles jamais approchées (rails horizontaux) passent en `eager` ;
   on recommence tant que de nouvelles images apparaissent ; puis polices (`document.fonts.ready`) et réseau au repos.

Et : CSS injecté qui met animations et transitions à durée nulle (état final conservé, rien n'est retiré), défilement
complet de la page puis retour en haut. Tolérance inchangée : 0 pixel, seuil 0. Aucun masque global ; le seul masque
reste la photo de la cabine (rééchantillonnage alterné de Chromium, documenté plus haut).

La procédure de capture ayant changé, la référence a été recapturée une fois, **sur le build d'avant la Phase 2**
(aucun fichier source hors labo modifié depuis la référence précédente ; ancienne référence gardée hors dépôt).

## Re-baseline Phase 3 (2026-12-23)

Build neuf incluant la Phase 3. Références reprises (6 sur 20), tolérance zéro inchangée, aucun masque ajouté :
- home-ar-{dark,light}-360 : correctif d'en-tête approuvé (document 421 → 360 px).
- bienvenue-ar-{dark,light}-360 : même cause ; la fenêtre se recentre sur un document de 360 px au lieu de 421.
- bienvenue-ar-{dark,light}-1280 : 0 pixel modifié à l'intérieur de la fenêtre (forme arrondie, retrait de 2 px) ;
  les ~220 pixels différents sont dans les 4 coins, où l'on voit le /catalogue derrière (cartes éditoriales, hors zone figée).
/decouvrir 360 et toutes les autres vues : inchangés. Ensuite, 3 passes consécutives : 20/20, 20/20, 20/20.
Anciennes références : scratchpad snapshots-v2.
