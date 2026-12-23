# Audit : opportunités par page et par composant (Phase 0)

Ce document part du §6 du brief et y ajoute les constats faits sur les captures `before/`, les mesures (`baseline.md`) et l'inventaire (`inventory.md`).

**Légende des colonnes**

- **Impact** : H/M/L.
- **Effort** : S/M/L.
- **Risque figé** :
  - **0** : aucun lien avec `/`, `/decouvrir` ou la fenêtre de bienvenue.
  - **lié** : le module ou la classe est partagé avec une zone figée (voir `inventory.md` §2).
  - **direct** : on touche une zone figée.
- **Appro.** : il faut ton accord avant de faire (Y/N).

## Points bloquants à trancher avant les phases suivantes

1. **La carte produit est partagée avec l'accueil figé.**
   - `/` affiche `ProductGrid`, construite sur la `ProductCard` canonique. Toute retouche de la carte change donc l'accueil.
   - Les classes partagées sont `luxe-card*`, `luxe-grid`, `card-heart` et `card-rise`.
   - Il y a trois options :
     - (a) une variante de carte, via une prop ou une classe, réservée au périmètre ; l'accueil garde l'actuelle ;
     - (b) tu acceptes que l'accueil suive la nouvelle carte, et on recapture la référence ;
     - (c) on ne touche pas la carte.
   - Je recommande (a).
2. **La fenêtre de bienvenue utilise `GoogleButton`** (`auth-forms.tsx`). Retoucher les boutons des pages d'authentification la change aussi. Même choix : variante (recommandé) ou nouvelle référence.
3. **Les jetons et `globals.css` sont communs à tout le site.** Il y a 28 classes partagées. Une modification de jeton passe la garde seulement si l'accueil n'utilise pas ce jeton. Les nouveaux styles iront sous des classes propres au périmètre.

## Carte produit (ProductCard)

| # | Opportunité | Impact | Effort | Risque figé | Appro. |
|---|---|---|---|---|---|
| C1 | Proportions éditoriales 4:5 sur les grilles du périmètre | H | M | lié | Y |
| C2 | Prix présenté comme une étiquette, toujours via `formatPrice` | M | S | lié | N (si variante) |
| C3 | Ligne taille + état : typographie plus lisible, ≥ 13 px | M | S | lié | N (si variante) |
| C4 | Pastilles « محجوزة » et « تباعت » sur la photo : nettes sans être agressives. Aujourd'hui la pièce réservée n'a aucune pastille sur la photo | H | S | lié | N (si variante) |
| C5 | Image de remplacement (cintre + nom) dessinée comme un vrai visuel. Elle apparaît aujourd'hui sur la fiche « sans photo » et dans la cabine de l'accueil | M | S | lié | Y |
| C6 | Titres longs coupés à 2 lignes partout, y compris les titres latins | M | S | lié | N |
| C7 | Pastille « جديد » seulement si la date de publication est fiable (`published_at`) | L | S | lié | Y |
| C8 | Badge « boutique vérifiée » : interrupteur coupé tant qu'aucun champ en base ne le justifie (déjà fait en PART 2) | — | — | 0 | — |

## Catalogue

| # | Opportunité | Impact | Effort | Risque figé | Appro. |
|---|---|---|---|---|---|
| K1 | Le bandeau d'univers reste noir en thème clair : passer aux jetons du thème | H | S | 0 | N |
| K2 | « 38 قطعة » est affiché deux fois (accroche du bandeau + compteur de résultats) : n'en garder qu'un | M | S | 0 | N |
| K3 | Une seule barre d'outils : nombre de résultats, tri et wilaya | H | M | 0 | N |
| K4 | Champ de recherche souligné puis bouton rond « لوّج » : harmoniser avec les champs encadrés | M | S | 0 | N |
| K5 | Tiroir de filtres : champs soulignés différents de ceux de l'authentification, grand vide sur mobile, ouverture par la gauche en RTL (à vérifier : il devrait s'ouvrir depuis la droite ou d'en bas) | H | M | 0 | Y (sens d'ouverture) |
| K6 | Résumé des filtres actifs sous forme de pastilles qu'on peut retirer, sans changer les paramètres d'URL | H | M | 0 | N |
| K7 | Puces de catégories horizontales avec un fondu sur les bords | M | M | 0 | N |
| K8 | État vide avec suggestions (effacer les filtres, catégories proches) | M | S | 0 | N |
| K9 | En-tête façon ouverture de rubrique de magazine, gardé léger | M | M | 0 | Y |
| K10 | Contraste : Lighthouse signale `color-contrast` (score 96) | H | S | 0 | N |
| K11 | Performance : LCP 4,5 s, TBT ≈ 1,2 s (labo mobile). Piste : priorité de l'image LCP, moins de JS client sur la grille | M | M | lié | N |
| K12 | Bande « lookbook » éditoriale, seulement à partir de données réelles | L | L | 0 | Y |

## Fiche produit

| # | Opportunité | Impact | Effort | Risque figé | Appro. |
|---|---|---|---|---|---|
| P1 | **Bug PART 2** : un « ‹ » en trop après le dernier élément du fil d'Ariane. Le `dir="auto"` du titre latin place son `::before` du mauvais côté | M | S | 0 | N |
| P2 | Titre latin affiché en Lalezar (`--font-display`). Prévoir une police d'affichage pour l'écriture latine, ou la police du corps | M | S | lié (`font-display`) | Y |
| P3 | « موجودة » en texte brut : en faire une pastille d'état, avec ses variantes réservée et vendue | M | S | 0 | N |
| P4 | Déconnecté, un seul bouton générique « ادخل باش تحجز ولا تشري ». Rendre l'action plus claire, sans rien changer à la logique de réservation | H | S | 0 | Y (libellé) |
| P5 | Hiérarchie des boutons : « ركّب لوك » (contour) concurrence l'action principale, et « Partager » est isolé. Un seul bouton principal ; les autres en secondaire ou fantôme | H | S | 0 | N |
| P6 | Point d'entrée « compléter le look » vers le composeur de looks existant | M | S | 0 | Y |
| P7 | Bloc de confiance calme (livraison, retours) à partir de données réelles uniquement. Aujourd'hui générique, voir PART 2 | M | S | 0 | N |
| P8 | Fil d'Ariane : non masqué en haut de page (≈ 35 px sous l'en-tête). À revérifier une fois la page défilée | L | S | 0 | N |
| P9 | La catégorie « سترات رياضية » sur la veste en cuir vient des données de démo. Pas un bug | — | — | — | — |

## Authentification

| # | Opportunité | Impact | Effort | Risque figé | Appro. |
|---|---|---|---|---|---|
| A1 | Sur mobile, le panneau photo occupe le premier écran et repousse le formulaire sous la ligne de flottaison. Formulaire d'abord, visuel réduit | H | S | 0 | N |
| A2 | Moment de marque sur le panneau latéral sans distraire du formulaire (desktop) | M | M | 0 | Y |
| A3 | Messages d'erreur plus clairs et retour visuel de réussite. Les textes passent par le tableau de libellés à valider | M | S | 0 | Y (textes) |
| A4 | Bouton Google : partagé avec la fenêtre de bienvenue, voir bloquant n° 2 | — | — | lié | Y |

## Panier

| # | Opportunité | Impact | Effort | Risque figé | Appro. |
|---|---|---|---|---|---|
| CA1 | Hiérarchie des lignes : photo, titre, boutique, prix ; états de disponibilité (réservée, vendue) visibles | H | M | 0 | N |
| CA2 | Récapitulatif lisible, contraste vérifié (les montants étaient invisibles sur fond doré) | H | S | 0 | N |
| CA3 | État vide calme, avec un seul bouton principal vers le catalogue | M | S | 0 | N |
| CA4 | Valeurs arbitraires (`rounded-[20px]`, `rounded-[14px]`, `w-[78px]`, `text-[30px]`) : passer aux jetons de rayon et d'échelle | L | S | 0 | N |

## Vide-dressing / Marketplace

| # | Opportunité | Impact | Effort | Risque figé | Appro. |
|---|---|---|---|---|---|
| V1 | Reprendre le système de carte, sans toucher à leur hero ni à leur structure | M | M | lié | N (si variante) |
| V2 | `vd-ticker` : se met déjà en pause au survol et au focus. Vérifier la pause hors écran | L | S | 0 | N |

## États système

| # | Opportunité | Impact | Effort | Risque figé | Appro. |
|---|---|---|---|---|---|
| S1 | Un même langage visuel pour chargement, vide, erreur, succès, désactivé, hors ligne, image en échec et aucun résultat | H | M | 0 | N |
| S2 | Image en échec : même rendu que l'image de remplacement C5 | M | S | lié | Y |

## Système : mouvement, jetons, typographie

| # | Opportunité | Impact | Effort | Risque figé | Appro. |
|---|---|---|---|---|---|
| M1 | 135 règles animées, dont 64 sans bloc `prefers-reduced-motion` reconnu (heuristique) : à vérifier une par une sur le périmètre | M | M | lié | N |
| M2 | 10 animations infinies : toutes ont un bloc de mouvement réduit. `hang3d`, en ligne dans `stall.tsx` (page figée), est hors périmètre | L | S | direct | — |
| M3 | Rideau de page `lx-curtain` (0,6 s à chaque changement de rubrique) : garder, ou le réduire sur les pages d'achat ? | M | S | lié | Y |
| T1 | 66 valeurs en dur (couleurs littérales, tailles en px) dans les règles du périmètre : passer aux jetons | M | M | lié | N |
| T2 | Texte sous 13 px dans 6 fichiers du périmètre (`text-xs`, `text-[12px]`) : remonter à 13 px minimum | M | S | lié (`button.tsx`) | N |
| T3 | `w-[1200px] px-[18px]` répété dans 4 pages : jeton de largeur de contenu | L | S | 0 | N |
| T4 | JS commun ≈ 600 KB gzip sur chaque route : à surveiller, hors mission (aucun changement de comportement) | L | L | lié | Y |

## Constats hors mission (PART 3) : listés seulement

| # | Constat | Impact |
|---|---|---|
| X1 | **Débordement horizontal sur mobile** : toutes les pages publiques font 421 px de large à 360/390 px en AR, et 446 px en FR. En cause : `nav.luxe-tabbar` (423 px) et le groupe de commandes de l'en-tête. L'accueil figé est touché aussi | H |
| X2 | La mention « by Technow » est à l'étroit à côté du logo | L |
| X3 | Deux CTA dans l'en-tête (« بيع » et « نزّل التطبيق ») : contraire à la règle d'un seul bouton principal | M |
| X4 | Les onglets d'univers du catalogue relèvent de l'en-tête | M |
| X5 | Le glossaire prescrit « توّة », l'application écrit « توّا » : à trancher | L |
| X6 | La requête des aperçus de boutiques sur l'accueil (`getHomeFeed`, `previews`) trie seulement par `published_at`, sans départage : l'ordre peut varier entre deux dates égales. C'est de la logique de requête, à ne pas toucher dans cette mission | L |
