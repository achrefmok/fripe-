# Souk créatif : le langage de /decouvrir étendu au reste de l'app

Étape 1 (analyse seulement, aucun code modifié). Source lue : ce que /decouvrir rend réellement.

- `src/app/[locale]/(landing)/decouvrir/page.tsx` rend `SimpleLanding`.
- `simple/simple-landing.tsx` et `simple/simple.css` : fond, en-tête, portes, étapes, frise, fin.
- `simple/simple-dock.tsx` : Friptex qui suit la visite.
- `fripex/stall.tsx` : l'étal 3D.
- `fripex/tour.tsx` : la « دورة », avec la plaque de rue, le polaroïd et le chemin pointillé.
- `fripex/mascot.ts` : la mascotte.
- `fripex/fripex.css` : les animations.

`landing.css` n'est pas chargé par /decouvrir : il sert à l'ancienne `components/landing.tsx`.
Rien sous `src/features/landing/` ne sera modifié : on recopie les valeurs dans `globals.css`, on n'importe pas `simple.css`.

## 1. Palette réelle (hex lus dans le code)

| Rôle | Hex | Où | Contraste mesuré |
|---|---|---|---|
| Papier (fond haut) | `#f3e7d3` | `--sl-paper`, `.fx-root` | texte encre 13.3:1 |
| Papier (bas du dégradé) | `#efe0c6` → `#ead8bc` → `#e6d2b2` | fond `.sl-root` | encre 11.0:1 |
| Carte papier | `#fbf4e8` (et `#fbf4e6` pour le polaroïd) | `--sl-card` | encre 14.9:1 |
| Encre | `#2e1c10` | `--sl-ink`, bordures, ombres pleines | — |
| Texte secondaire | `#6a4a32` (aussi `#5a3c26`, `#4a2c18`) | `--sl-muted` | 6.5:1 sur papier, 5.4:1 sur `#e6d2b2` |
| Rouge brique | `#9c3b25` | `--sl-red`, CTA, mots en relief | 5.6:1 sur papier ; blanc dessus 6.85:1 |
| Moutarde | `#d39b3f` | `--sl-gold`, CTA secondaire, frise, focus | encre dessus 6.6:1 ; **en texte sur papier : 2.0:1 (interdit)** |
| Bleu ardoise (plaques) | `#2f4a66` (étal : `#36506b`, `#5b7a96`) | plaque « نهج الدورة » | papier dessus 7.5:1 |
| Rouille (lambrequin) | `#b8743a` | festons de l'en-tête, ombre du bouton | décor seulement |
| Kraft (bulles, étiquettes) | `#d9bf94`, `#e8d3ae`, `#c9a676` | bulle du dock, encadré de la دورة | encre dessus 9.2:1 |
| Brun frise | `#4a2c18` | filets de la frise, étapes déjà vues | décor |
| Pointillé | `#7a4a2a` | chemin de la دورة | 6.0:1 |

Correction de vocabulaire : il n'y a **pas de sarcelle** dans /decouvrir. Le « bleu » du souk est un bleu ardoise (`#2f4a66`), réservé aux plaques de rue. Il y a aussi un olive (`#7a7944`, `#55542c`) dans l'étal uniquement.

## 2. Polices (`src/app/[locale]/layout.tsx`)

- **Lalezar** (`--font-souk-title`) : tous les titres h1 à h3, les numéros d'étape, le logo. Graisse 400 seulement.
- **Cairo** (`--font-cairo`) : le texte courant, en 18 px (17 px sous 760 px), interligne 1.6, gras 700 pour les liens et les boutons.
- **Aref Ruqaa** (`--font-souk-script`) : la « main » du vendeur. Accroche rouge (20 px), bulles de Friptex (17 px, 15 px mobile), légende du polaroïd, étiquettes de prix de l'étal.
- Bodoni Moda (`--font-wordmark`) : déjà utilisée par l'app pour les titres latins. Absente de /decouvrir.

## 3. Textures et motifs

- **Treillis en losanges** : deux `repeating-linear-gradient` à ±45°, filet de 1.5 px `rgba(122,74,42,.055)` tous les 48 px.
- **Points** : points brique (9 %) et moutarde (16 %) en quinconce tous les 68 px.
- **Grain** : point d'encre de 1 px à 4 % tous les 6 px.
- **Bandes de rideau** : une triple bande horizontale brique/moutarde tous les 640 px.
- **Kilim** (`.sl-section-alt`) : rayures horizontales de 2 px à 3 % d'encre sur papier clair à 82 %.
- **Trame** du polaroïd : demi-teinte de points de 1 px tous les 4 px, en `multiply`, plus `sepia(.3) saturate(.85)` sur la photo.
- **Rouge final** (`.sl-final`) : brique avec treillis noir à 6 % et points moutarde.

Tous les motifs restent sous 6 % d'opacité derrière le texte : c'est la règle de lisibilité à garder.

## 4. Ornements

- **Lambrequin (awning)** : festons rouille/papier de 22 px sous l'en-tête encre (`.sl-header::after`). L'en-tête lui-même est encre avec de fines lattes verticales (bois).
- **Frise zigzag** : 26 px, moutarde sur brique entre deux filets bruns (`.sl-frieze`). Elle encadre la bande kilim et précède la section de fin.
- **Fleuron** « ✦ ✦ ✦ » sous chaque titre de section, en brique à 70 % (moutarde sur fond rouge).
- **Chemin pointillé numéroté** : filet `3px dotted #7a4a2a`. Pastilles rondes de 40 px, bordure encre de 2 px, chiffres arabes-indiens en Lalezar. Trois états : brique pour l'étape active, brun pour les étapes vues, papier pour les étapes à venir.

## 5. Ombres, bordures, rayons

- **Carte « porte »** : bordure encre de 2 px, rayon 12, **ombre décalée pleine `5px 5px 0 #2e1c10`**. Au survol : `translate(-2px,-2px)` et ombre de 7 px.
- **Boutons** : rayon 6 (3 dans la دورة). Ombre pleine vers le bas `0 3px 0 rgba(46,28,16,.35)` ou `0 4px 0 #b8743a`. Hauteur 44 px, 56 px pour le grand bouton.
- **Polaroïd** : pas de rayon, ombre douce `0 12px 26px rgba(46,28,16,.22)`, rotation de −3°.
- **Encadré** de la دورة : rayon 4, double filet intérieur (`inset 0 0 0 8px` papier puis 1.5 px d'encre à 35 %).
- Rayons dans l'ensemble : petits (2 à 12 px). L'app utilise 12/16/24 : on garde l'échelle de l'app, avec 12 pour les éléments du souk.

## 6. Composants signature

- **Plaque de rue** : fond `#2f4a66`, texte papier. Double filet `inset 0 0 0 3px #2f4a66, inset 0 0 0 5px #f3e7d3`, ombre `0 4px 0 rgba(46,28,16,.25)`, rayon 7. Deux lignes : arabe en 18 px gras, latin en 13 px LTR avec un interlettrage de 0.14em.
- **Tampon ou ruban** : « النصبة ١ » en brique, texte papier en 15 px gras, rotation de −6°, déborde de l'angle du polaroïd. L'étal porte aussi une étiquette kraft « الكل / بـ ٥ د » : dégradé kraft, bordure de 1.5 px `#6a4a32`, Ruqaa.
  Il n'existe pas de vrai tampon encreur à bord irrégulier : la version « stamp » de l'app sera ce ruban incliné, en contour.
- **Polaroïd** : cadre `#fbf4e6` avec des marges de 10/10/42 px, photo en 4:5, légende Ruqaa de 20 px dans la marge basse.
- **Bulle de Friptex** : kraft `#d9bf94`, bordure de 1.5 px, rayon 6, Ruqaa. Dans la دورة, la bulle est en papier avec un rayon `16 16 16 2` (queue côté mascotte).
- **Portes** : photo carrée de 140 px plus titre Lalezar 30, sur une carte à ombre décalée.

## 7. Mascotte

- Pas de fichier image : Friptex est dessiné en CSS par `fx(mood, size)` dans `src/features/landing/fripex/mascot.ts`.
- Humeurs : `hello`, `talk`, `wink`, `think`, `yes`, `sad`, `love`, `point`, `sell`.
- Ses animations (`fxBlink`, `fxWave`, `fxTalk`…) sont dans `fripex/fripex.css`. Ce fichier est **déjà chargé dans l'app** par `welcome-dialog.tsx` : on peut réutiliser `fx()` sans rien toucher sous `landing/`.
- Tailles vues : 0.34 (chemin), 0.48 (dock), 0.5 (dialogue de bienvenue, دورة).

## 8. Mouvement

- Survol des cartes et boutons : 150 ms (`translate` et ombre).
- Marqueur de la دورة : 700 ms avec rebond `cubic-bezier(.3,1.3,.5,1)`.
- Boucles de la mascotte : clignement 4.2 s, coucou 1 s, parole 0.32 s.
- Défilement doux.
- Tout est coupé sous `prefers-reduced-motion` (déjà en place).

## 9. Correspondance avec les pages concernées

| Élément du souk | Équivalent proposé | Pages |
|---|---|---|
| Papier `#f3e7d3`, dégradé, treillis, grain | Fond `body` en clair : papier plus treillis et grain à ≤ 4 %. Pas de points ni de bandes de rideau (trop chargés derrière une grille de photos). | toutes |
| Carte papier `#fbf4e8` | `--surface` | cartes, tiroir, panier, auth |
| Encre / texte secondaire | `--fx-text` `#2e1c10`, `--fx-text-muted` `#6a4a32` (au lieu de `#6b5744`) | toutes |
| Moutarde (CTA, encre dessus) | `--fx-primary` `#d39b3f` (au lieu de `#e8963f`) ; `--goldink` reste pour la moutarde en texte | boutons principaux |
| Brique | `--fx-accent` `#9c3b25` (au lieu de `#a63d30`) | prix, liens forts, « تباعت » |
| Ombre décalée | Carte éditoriale : la photo reçoit un cadre d'encre de 2 px et une ombre de 4 px sur desktop, 3 px sur mobile, **sur l'image seulement**. Le texte reste à plat sous la photo. Survol −2 px. | catalogue, similaires, Vide-Dressing, Marketplace |
| Plaque de rue | Ouvreur de section (« نهج الكاتالوغ / RUE DU CATALOGUE », etc.) en tête de page, à la place du kicker actuel. Une seule par page. | catalogue, Vide-Dressing, Marketplace, panier |
| Ruban/tampon | Badges d'état en contour incliné de −4° : « جديد » moutarde, « محجوزة » ardoise, « تباعت » brique | cartes, fiche produit |
| Étiquette kraft | L'étiquette de prix existante (hang-tag) reste telle quelle : elle parle déjà ce langage | cartes, fiche produit |
| Polaroïd | Vignettes de la galerie produit et cartes « قطع شبيهة » : marges de 6/6/22 px, sans rotation sur la vignette active, ±1.5° sinon. Photo **sans** sépia (le vendeur doit voir la vraie couleur). | fiche produit |
| Chemin pointillé numéroté | Étapes du panier et de la commande (« الشكارة → التوصيل → الخلاص »). Pastilles de 40 px dans une cible de 44 px, sans la mascotte qui court. | panier (affichage seulement, aucune logique) |
| Friptex et bulle | États vides, sans résultat, erreur et succès : `fx("think")`, `fx("sad")`, `fx("yes")` en 0.4, bulle kraft Ruqaa ≥ 17 px | catalogue vide, panier vide, favoris vides, 404/erreur, commande envoyée |
| Fleuron ✦ ✦ ✦ | Sous les titres d'état vide et de succès seulement | moments |
| Lambrequin | **Accueil seulement**, comme aujourd'hui (`.souk-awning`). En-tête bois inchangé. | `/` |
| Frise zigzag | **Pied de page seulement**, comme aujourd'hui | toutes |
| Portes à ombre décalée | Choix « اشري / بيع » dans l'auth (inscription), sinon rien | auth |
| Titres Lalezar | h1 de page et titres d'état vide ; Cairo partout ailleurs. Les titres latins de carte restent en Cairo (décision Phase 3). | toutes |

## 10. Dosage : ce qui apparaît partout ou seulement dans les « moments »

**Partout (le grain de fond, discret) :**
- papier, treillis et grain à ≤ 4 % ;
- palette encre / brique / moutarde ;
- ombre décalée sur les photos de cartes ;
- étiquette de prix kraft ;
- badges en ruban ;
- frise du pied de page.

**Une fois par page (l'ouverture) :**
- une plaque de rue en tête ;
- un titre Lalezar ;
- au plus un bouton moutarde par section.

**Seulement dans les moments** (vide, aucun résultat, erreur, succès, première visite d'une section) :
- Friptex et sa bulle ;
- le fleuron ;
- le polaroïd incliné ;
- le chemin numéroté (panier uniquement).
- Un seul Friptex visible à la fois, jamais en dock flottant dans l'app.

**Jamais hors de /decouvrir :**
- l'étal 3D ;
- les points et bandes de rideau ;
- la bande rouge finale ;
- le sépia sur les photos des vendeurs ;
- le lambrequin ailleurs que sur `/`.

## 11. Contraintes relevées pour la suite

- La moutarde en texte sur papier fait 2.0:1. On garde `--goldink` (`#8a5a24`) pour la moutarde lisible.
- La brique sur le bas du dégradé (`#e6d2b2`) fait 4.64:1 : on l'évite sous 18 px gras. Le fond de l'app restera sur `#f3e7d3` et `#efe0c6`, sans descendre plus sombre.
- L'accueil `/` est dans le garde-fou, en sombre et en clair. Changer les jetons clairs (`--fx-*`) dans `:root` ferait donc bouger les références claires de `/` et du dialogue de bienvenue.
  À l'étape 2, les nouvelles valeurs claires seront donc portées par une classe de portée (`.souk-paper`) sur les pages concernées, pas par `:root`. Sinon il faut une reprise de référence, à demander d'abord.

## Étape 4 : audit FR (avant tout sélecteur de langue), 2026-12-24

Méthode : comparaison clé à clé de `fr.json` et `ar.json` ; recherche de l'arabe codé en dur dans le code ; rendu des
pages FR en dev (1280) avec relevé des textes arabes visibles, en séparant l'interface et les contenus vendeurs.

| Zone (espaces de noms) | Clés | Manquantes | Non traduites | Arabe dans FR | Variables ICU |
|---|---|---|---|---|---|
| Catalogue (catalog, conditions, audience) | 55 | 0 | 0 | 0 | 0 |
| Fiche produit (product) | 61 | 0 | 0 | 0 | 0 |
| Panier (cart, checkout) | 49 | 0 | 0 | 0 | 0 |
| Favoris (favorites) | 3 | 0 | 0 | 0 | 0 |
| Vide-Dressing (dressing) | 144 | 0 | 1 (« Vide-Dressing », nom propre) | 0 | 0 |
| Marketplace (market) | 167 | 0 | 2 (« Vide-Dressing ») | 0 | 0 |
| Auth (auth, validation) | 97 | 0 | 0 | 0 | 0 |
| Commun (common, nav, footer, errors, souk) | 152 | 0 | 6 (noms propres, plaques) | 2 | 0 |
| **Tout le fichier** | **2 285** | **0** | **17 (tous des noms propres ou des marques)** | **2** | **0** |

- Les 2 textes arabes dans FR : `common.language` (« العربية », normal pour un sélecteur) et `footer.languageHint` (phrase
  en arabe pour les lecteurs arabophones sur la version FR : voulu ?).
- Arabe codé en dur dans le code des pages concernées : 0 qui fuit. Les 5 occurrences (couleurs, séparateur « ، »,
  suffixe « د.ت », nom de langue) sont toutes conditionnées à la locale.
- Pages FR rendues (catalogue, catalogue vide, fiche, Vide-Dressing, Marketplace, connexion, inscription, mot de passe,
  panier, panier vide, favoris) : `lang="fr"`, `dir="ltr"`, **0 texte d'interface en arabe**.
  L'arabe visible vient des contenus vendeurs : 5 titres au catalogue, 1 description et 2 titres sur la fiche, 3 au
  Vide-Dressing (dont le bandeau défilant « Ines vient d'ajouter بونشو… »), 2 aux favoris. Ils sont isolés par `dir="auto"`.
- Qualité du français (728 chaînes relues automatiquement, catalogue, fiche, panier, Vide-Dressing et auth lus) :
  - registre « tu » cohérent ; 1 écart : `market.safetyBody` « Rencontrez-vous… vérifiez » (vouvoiement à l'impératif). Les autres « vous » désignent les deux parties, c'est correct ;
  - typographie : 39 espaces simples contre 9 insécables avant `; : ? !` (risque de ponctuation seule en début de ligne), et 86 apostrophes droites contre 11 courbes ;
  - rien d'anglais ni de calque relevé.
