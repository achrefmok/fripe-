# Journal de design : élévation créative

Décisions et raisons, dans l'ordre. Une entrée par décision ; les questions ouvertes vont dans `docs/todo-questions.md`.

## Phase 0 : référence et audit (2026-12-22)

- **Captures sur le build de production local**, dossier séparé `.next-prod` (`FRIPE_DIST_DIR`), port 3200, à côté de `pnpm dev`. Raison : rendu stable et proche de la prod, sans toucher au serveur de développement en cours.
- **Une capture à la fois.** Trois navigateurs en parallèle saturaient le Supabase local (délais de requêtes `57014`, images en `544`) : pages d'erreur et images cassées dans les captures. Chaque capture est maintenant vérifiée (pas de page d'erreur, pas d'image cassée) et refaite jusqu'à 3 fois.
- **Garde visuelle à part** (`playwright.visual.config.ts`, `tests/visual/`) : la config e2e existante refuse tout ce qui n'est pas le stack de test isolé (port 55321), à raison. La garde vise le Supabase local + `pnpm demo:seed`, et refuse le reste.
- **Garde déterministe** : horloge du navigateur simulée et arrêtée, avancée de durées fixes ; `Math.random` à graine fixe ; animations CSS désactivées par Playwright ; cookies `fripe_decouvert` / `fripe_bienvenue` posés. Tolérance 0 pixel.
- **Identifiants des pièces de démo** retrouvés par leur référence `demo-*` (ils changent à chaque seed) avec la clé secrète locale, en lecture seule : la table `products` n'est pas lisible par le rôle anonyme.
- **Lighthouse via `npx lighthouse@13.9.1`** (version figée), sans l'ajouter au `package.json` : pas de nouvelle dépendance.
- **Lighthouse limité à l'accessibilité.** La catégorie Performance échoue en `NO_NAVSTART` partout (13.9.1 et 12.8.2, Chromium Playwright et Edge). Les Web Vitals viennent d'un protocole de labo Playwright aux réglages du profil mobile Lighthouse (CPU 4×, 150 ms, 1,6 Mbit/s), médiane de 3. À comparer phase contre phase, pas avec un score Lighthouse.
- **Stabilité de la garde.** Un seul navigateur (en parallèle, Supabase local dépasse ses délais et les pages ISR `revalidate = 60` se régénèrent incomplètes), tramée logicielle sur un fil, attente du décodage de toutes les images, délai de stabilisation de 20 s. Dates de publication de démo rendues uniques (décalage d'une minute par pièce) : le tri des aperçus de boutiques n'a pas de départage.
- **Photo de la cabine masquée dans la garde** (`.lx-cabin img` sur `/`) : elle alterne entre deux rééchantillonnages (écart ≤ 52 niveaux) malgré tout le reste. C'est une donnée de démo, pas du code. Le reste de la page reste comparé au pixel près. Résultat : 3 passes à 20/20.

## Phase 1 : direction créative et labo (2026-12-22)

- **Labo** `src/app/[locale]/dev/design-lab/page.tsx` + `src/features/design-lab/` : `notFound()` quand `NODE_ENV === "production"` (vérifié : 404 sur le build `.next-prod`, en AR et en FR), `noindex`, lié nulle part. Son CSS (`.dl-*`) est chargé par cette seule route (vérifié : absent de `/`, `/decouvrir`, `/catalogue`). Rien dans `globals.css` ni dans les composants partagés. À retirer ou à garder derrière ce garde avant tout commit.
- **Colonne « Actuel »** : la vraie `ProductCard` pour les cartes ; les captures Phase 0 pour la fiche et le tiroir, parce que le site refuse l'iframe (`X-Frame-Options: DENY`, non modifié).
- **Police latine choisie par attribut** (`data-script="latin"`, calculé sur le texte) et non par `:dir(ltr)` : la chaîne CSS récrit `:dir()` en `:lang()`, et `lang="ar"` sur la page ne le fait jamais correspondre au latin. À reprendre tel quel en Phase 2.
- **Titres latins** : élément à part avec `dir="auto"` + `unicode-bidi: isolate` (points de suspension du bon côté), aligné à droite en arabe. Même règle pour le fil d'Ariane (le séparateur appartient à l'élément suivant) : corrige le « ‹ » orphelin.
- **Bodoni Moda** pour le latin en B : déjà chargée pour le mot-symbole, donc ni nouvelle police ni nouvelle dépendance.
- **Mouvement** : jetons `--dl-*` (90/160/240/400/500 ms, 3 courbes, un ressort en `linear()`), réduit = opacité seule (tiroir) ou instantané ; bascule dans le labo en plus du vrai réglage système.
- Garde : 20/20 après reconstruction du build de production.

## Phase 1 bis — prototype « pull-tag » (labo, 2026-12-22)

- Section d du labo : `src/features/design-lab/pull-tag.tsx` + `pull-tag.css` (préfixe `.pt-`, importés par le labo seul). Aucun fichier partagé modifié.
- Physique sans dépendance : ressort amorti (Euler semi-implicite, sous-pas 1/240 s), une boucle rAF par démo qui écrit `transform` directement, dort au repos (0 rAF mesuré) et s'arrête hors écran (IntersectionObserver, 0 rAF mesuré). ~61 rAF/s pendant le balancement.
- Étiquette : élastique `tanh`, angle du fil suivant le doigt, retournement au relâcher d'un tirage profond, au tap, Entrée ou Espace (`<button>`), focus déplacé sur la face visible (l'autre est `inert`). Sens du retournement inversé en RTL.
- Dos : état, défauts (ou `noDefects`), description du vendeur. Pas de bloc « mesures » : aucune colonne en base (attributs = genre, coupe, matière).
- Couleur dominante : `sharp().stats().dominant` sur le centre de la 1re photo, côté serveur, cache mémoire par URL. Teintes mélangées aux jetons ; contrôle WCAG ≥ 4.5:1 sinon variable vide = palette par défaut (vérifié : #181818 en thème clair → repli du survol CTA à 4.3:1).
- Mouvement réduit (bascule du labo ou préférence système) : aucune boucle, étiquette fixe, retournement en fondu, galerie qui saute sans ressort.
- Aucune nouvelle chaîne : flipTag, flipBack, condition, defects, description, noDefects, uniquePiece, buy, reserveTwoHours, addToCart existent déjà.

## Décisions après la Phase 1 (2026-12-22)

- Carte : A. Fiche produit : B (cintre, étiquette pendue, un seul balancement au chargement ; titre latin en Bodoni). Filtres : A (titre latin de carte en Cairo).
- Libellés approuvés : « جديد », « شوف {N} قطعة » (pluriels ICU), « امسح الكل ».
- Tiroir : du côté de son bouton. En RTL, le bouton filtres passe au début de la barre ; tiroir depuis la droite sur bureau, feuille du bas sur mobile.
- `.next-prod/**` ajouté aux ignores ESLint (`pnpm lint` propre sans option).
- Fiche B du labo (section b) : l'étiquette fixe est remplacée par `HangTag` (même composant que la section d : tirer, balancer, retourner, clavier, mouvement réduit, pause hors écran).
- Garde sur build de production neuf : 1er passage 15/20 (serveur froid), 2e 19/20, 3e 20/20. Les écarts touchaient uniquement des photos produit chargées ou non : hauteurs et texte identiques, aucun fichier importé par l'accueil n'a changé.

## Phase 2 — Fondations (2026-12-23)

**Garde stabilisée** (voir baseline.md) : warm-up ISR + toutes les images décodées + mouvement figé ; référence
recapturée une fois sur le build d'avant la Phase 2 ; 3 passages consécutifs 20/20.

**Jetons ajoutés** (globals.css, bloc « Fondations ») — aucune valeur existante modifiée :
- Type : `--fs-xs…3xl` = 13·15·17·20·24·32·44, `--lh-tight/snug/body`.
- Latin : `--font-latin-display` (Bodoni Moda, déjà chargée pour le logo ; aucun chargement de police en plus),
  `--font-latin-text` (Cairo). Règles `.fx-type [data-script="latin"]` (isolement bidi) et
  `.fx-type .fx-display[data-script="latin"]` (Bodoni) : hors @layer pour primer sur l'utilitaire `font-display`,
  mais scopées par `.fx-type` → jamais sur `/` ni `/decouvrir`. Posé sur la fiche produit et le catalogue.
- Rayons `--radius-pill`, bordure `--border-w`, cible `--tap-min` 44 px, focus `--focus-w/offset/color` (valeurs
  identiques à la règle de base, qui les utilise désormais), mouvement `--dur-*`, `--ease-standard/enter/exit/spring`.
  `--ease-out` évité : il écraserait l'utilitaire Tailwind `ease-out` (utilisé par la carte de l'accueil).
- États `--state-available/reserved/sold/new/error/success` + `--state-tint` 14 %. Contrastes mesurés (texte sur fond,
  surface, crème, teinte) : light ≥ 4.84, dark ≥ 4.64. Deux couleurs actuelles échouaient en texte : succès clair
  (4.19 sur fond) et terracotta sombre (3.34) → dérivées par mélange avec la couleur du texte (80 % et 55 %).
  « Stock faible » : sans objet (chaque pièce est unique).
- `--kraft-ink` (#3b2614, ≥ 7:1 sur le kraft des deux thèmes).

**Primitives** (src/components/ui, classes `fx-`) : `StateBadge`, `Chip` (44 px, aria-pressed, carrée pour les tailles,
retirable), `PriceTag`, `ImagePlaceholder` (cintre 4/5), `SoftSkeleton` (pulsation arrêtée en mouvement réduit),
`scriptOf()` (src/lib/utils/script.ts). Boutons et champs shadcn inchangés : variantes primaire / outline / ghost /
destructive déjà là, h-11 (44 px) par défaut, champ h-12 ; leurs tailles sm/xs (< 44 px) servent ailleurs : à ne pas
utiliser sur les surfaces du périmètre. Planche visible dans le labo, section e.

**Valeurs codées en dur remplacées** (règles CSS du périmètre : luxe-card, lx-crumbs, lx-drawer, lx-chip(s), lx-infobox,
lx-hold-*, lx-band, lx-filter-count, lx-select, lx-flip, lx-field, lx-gallery, card-heart…) : 135 → 83, uniquement par
des jetons de même valeur (46 déclarations : rayons, tailles de texte, espacements). Restent hors échelle (ex. 10, 14,
18, 22, 26 px ; durées 0.2 s / 0.5 s) : ils changeront avec les Phases 3–5 et 7, pas en Phase 2, pour garder l'accueil
identique (luxe-card y est partagée). TSX : `text-[13px]`/`text-[15px]` → `text-(length:--fs-*)` sur fiche et flip-tag.

**Constat hors périmètre** : à 360–375 px, le groupe d'icônes de l'en-tête (`luxe-icon-button`) déborde (largeur de
document 421 px, accueil compris, déjà dans la référence). En-tête = PART 3.

### Faisabilité des motifs de référence (données réelles)
| Motif | Données | Verdict |
|---|---|---|
| Grille de tailles carrées | `taille` texte libre (ilike exact) | Oui : raccourcis vers le même paramètre, sans compteurs par taille |
| Pastilles de couleur | colonne `color` mais aucun paramètre de filtre | Non sans toucher la requête (interdit) |
| Curseur prix double | `prixMin`/`prixMax` existent ; aucune borne min/max servie | Partiel : bornes = requête d'agrégat à ajouter (à valider), sinon champs actuels |
| Puces de tri | `tri` = recent / popular / price_asc / price_desc | Oui |
| « شوف {N} قطعة » en direct | `count: exact` pour les filtres appliqués | Oui au chargement ; en direct pendant l'édition = appel de comptage en lecture seule réutilisant searchProducts (à valider) |
| Fiche : photo pleine largeur + actions flottantes (retour, partage, favori) | oui | Oui |
| Vignettes verticales « +N » | `product_images` | Oui |
| Barre d'achat collante | oui | Oui |
| Guide des tailles | aucune mesure en base | Générique par catégorie seulement ; mesures réelles = migration (todo-questions) |
| Écran de succès commande | `/commande/confirmation/[groupId]` existe | Oui, couche visuelle |
| Étapes numérotées du paiement | page commande existante | Oui, couche visuelle sans changer la logique |
| Espace compte / thème personnel | — | Phase ultérieure, non commencée |

## Phase 3 — ProductCard (2026-12-23)

- **Une architecture, deux variantes.** `ProductCard`/`ProductGrid`/`ProductRail`/`GridSkeleton` prennent `variant`,
  par défaut `"legacy"` : la carte historique (.luxe-card), JSX inchangé, pour l'accueil (`(public)/page.tsx`,
  `new-home.tsx`). `"editorial"` = carte A (`editorial-card.tsx`, classes `pc-`) : catalogue (+ squelette de
  chargement), rails « même boutique » et « similaires » de la fiche, favoris, Vide-Dressing (`DressingGrid`,
  `DressingRail` de /annonce), Marketplace (`MarketGrid`, `MarketRail`). Adaptateurs `fromDressingItem`,
  `fromMarketItem` → même `Piece`. Boutique et suivis gardent la carte historique (Boutiques hors périmètre).
- **États** : disponible, réservée et vendue (`StateBadge`, prix barré et photo désaturée si vendue), « جديد »
  (`product.newBadge`, approuvé) seulement avec `published_at` < 48 h et pièce disponible — produits et annonces ;
  jamais en Marketplace (pas de date dans MarketItem) ni dans « suivis » (requête sans date) ; photo absente (cintre,
  `ImagePlaceholder`), photo en erreur (`CardImage`, onError → cintre), titres longs AR/latin (2 lignes, `dir="auto"`,
  isolés, Cairo), sans marque / sans taille (lignes omises), squelette au gabarit exact.
- **Donnée** : `published_at` ajouté à la lecture des cartes (CARD_COLUMNS) ; aucun filtre, tri ni paramètre changé.
- Favoris 44 px dans la carte (34 et 40 px ailleurs, inchangés). Texte ≥ 13 px, aucun débordement (375 et 1366 px).
- **En-tête < 400 px** (exception approuvée) : `.luxe-sell` (hors couche) l'emportait sur `max-md:hidden` ; sous 400 px,
  « بيع » quitte la grappe d'icônes (la barre du bas le porte). Largeur de document 421 → 360 / 375. À 400–420 px le
  débordement reste (hors du seuil autorisé). Captures : docs/design-review/header-fix/ (avant/après, 360 et 375).
- Garde : 6 références reprises (détail dans baseline.md), puis 3 passes 20/20.

## Décisions après la Phase 3 (2026-12-23)

- En-tête : correctif étendu à < 422 px (largeur naturelle de l'en-tête). Mesuré sur l'accueil : largeur du document
  = viewport à 360, 375, 400, 414, 421 ; « بيع » revient à 422 px, inchangé au-delà. Aucune vue de la garde n'est sous
  422 px hormis 360, où le correctif s'appliquait déjà : pas de référence à reprendre pour lui.
- Carte vendue : plus de prix barré (réservé aux vraies remises vérifiées) ; prix normal atténué, badge « تباعت », photo grisée.
- Garde : la fenêtre de bienvenue est posée sur l'accueil (zone figée) et non plus sur /catalogue. Toute reprise de
  référence se demande d'abord.
- Marketplace sans « جديد » (pas de date, pas de changement de base) ; Boutique et « suivis » gardent l'ancienne carte.

## Phase 4 — Catalogue (2026-12-23)

- **Pastilles de catégorie** : primitive fx-chip, rangée qui défile avec fondu du côté où il reste des pastilles
  (ScrollChips, logique début/fin : AR et FR), pastille active amenée dans le champ. `lx-chips` reste à Boutiques.
- **Barre d'outils** (un seul formulaire GET, paramètres inchangés) : « الفلاتر » en début de ligne (droite en arabe),
  wilaya (appliquée au changement), tri en pastilles (liens ; rangée à part sur mobile, dans la barre dès 1024 px),
  nombre de pièces en fin de ligne.
- **Tiroir** (dialog natif : focus piégé, Échap, retour du focus au bouton) : du côté du bouton sur grand écran,
  feuille du bas sur mobile ; translate + opacité (240 ms, sortie en ease-exit), fond en fondu, rien en mouvement réduit.
  Groupes : tailles en grille carrée (XS…XXL, 38…44) + champ libre ; prix ; état ; pour qui ; marque.
  Pied collant : « امسح الكل » (vide le tiroir) et « شوف {N} قطعة ».
- **Prix** : double curseur sur les bornes réelles (getPriceBounds : min/max en lecture seule, unstable_cache 10 min),
  doublé des champs prixMin / prixMax (en dinars, comme avant) ; sans bornes, les champs seuls. Curseur en butée =
  pas de filtre. Bouton visible 28 px dans une cible de 44 px.
- **Compte en direct** : GET /api/catalogue/compte (nouvelle route, lecture seule) → searchProducts inchangée, page 1,
  total seul ; anti-rebond 350 ms ; plus de 1,5 s ou erreur → « طبّق ». 0 pièce → « ما لقينا شي », bouton désactivé.
  searchProducts lit aussi les 24 cartes : une requête « head » ferait moins, mais dupliquerait la logique de filtre.
- **Filtres actifs** : pastilles-liens qui retirent chacune leur filtre (sans JavaScript), « امسح الكل » garde
  catégorie et tri. Recherche, taille, prix (formatPrice), état, pour qui, marque, wilaya.
- **Aucun résultat** : titre et texte existants, filtres actifs à retirer, « امسح الكل », univers à explorer.
- **Squelette** : même gabarit que la page (bandeau 182 px, pastilles, recherche, barre, grille éditoriale).
- **Rythme** : pas de carte « à la une » ni de bande lookbook : aucune donnée de mise en avant ne le justifie.
- Pagination existante (composant partagé avec l'admin) : cibles portées à 44 px dans le catalogue seulement.
- Messages ajoutés : catalog.clearAll (« امسح الكل », approuvé), catalog.showResults (« شوف {N} قطعة », pluriels ICU
  calqués sur catalog.results), catalog.price (« السوم », déjà employé par le tri).
- Vérifié (dev) : 375 sombre et 1366 clair, AR et FR ; 0 débordement, 0 texte < 13 px, 0 cible < 44 px ; tiroir à
  droite en arabe, à gauche en français ; compte 38 → 5 → 4. Ancien CSS du tiroir (lx-drawer, lx-select, lx-field,
  lx-filter-count, catalogue seul) supprimé.

## Souk papier : étapes 2+3 (2026-12-23)

- **Portée** : classe `.souk-paper` sur catalogue (et son squelette), fiche produit, Vide-Dressing, Marketplace,
  favoris, panier, layout auth, pages d'erreur et 404. Le fond de page passe par `body:has(.souk-paper)`. L'accueil,
  /decouvrir, le dialogue de bienvenue, l'en-tête et le pied de page gardent `:root`. Mécanisme de thème inchangé (sombre par défaut).
- **Jetons** : `--fx-*` redéfinis dans la portée, et tous les jetons dérivés (`--background`, `--primary`, `--state-*`,
  `--focus-color`…) redéclarés, car ils sont résolus sur `:root`.
  Clair : papier `#f3e7d3`, carte `#fbf4e8`, encre `#2e1c10`, texte secondaire `#6a4a32`, moutarde `#d39b3f` (fond seulement), brique `#9c3b25`,
  gold-ink `#7f511f` (ajusté : 4.45 → ≥ 4.5 sur la teinte du badge), champ `#8f7457` (≥ 3:1).
  Sombre : encre `#17110c`, carte `#241a13`, moutarde `#e6ad55`, brique `#d9704f`. Tous les textes sont ≥ 4.5:1 (script de contrôle des paires).
- **Langage** :
  - photo des cartes éditoriales, des cartes Marketplace et grande photo produit : trait d'encre de 2 px et ombre pleine de 4 px (3 px sous 640 px, 6 px pour la fiche) ;
  - badges d'état en tampon (contour, papier plein, −4°) ;
  - vignettes de galerie en polaroïd, sans filtre ;
  - plaques de rue ardoise (une par page : catalogue, Vide-Dressing, Marketplace, panier) ; le liseré bleu de Marketplace passe à la moutarde dans la portée ;
  - Friptex (`fx()` importée seule, immobile, dans une arche kraft) dans les états vides du catalogue, de Vide-Dressing, de Marketplace, des favoris et du panier, et sur les pages d'erreur et 404.
- **Sans effet hors portée** : `EmptyState` et `MessagePage` gardent leur rendu sans `mood`. Les nouvelles classes
  (`pg-*`, `mk-card__media`) n'ont aucun style hors `.souk-paper`.
- Vérifié en dev (AR, 390 et 1280, clair et sombre) : 0 débordement, 0 texte < 13 px. Captures : `docs/design-review/souk-creative/`.
