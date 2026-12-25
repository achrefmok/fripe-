# Todo & questions

Open questions, DB cleanup items and future features found during the redesign.

## PART 1
- Panier : le total affiche « {sous-total} + التوصيل » (le prix de livraison n'est connu qu'à la commande). Libellé à valider.
- En-tête desktop : « البورتان » (/chine) et « ركّب لوك » (/tenues/nouvelle) n'y sont plus (toujours dans la barre mobile et le pied de page). À confirmer.
- `pnpm lint` échoue sur des dossiers non suivis hors `src/` (`rapports/`, `.claude/`, copie `fripe-/`) : `src/` est propre. Les exclure d'ESLint ?

## PART 2
- Fonctions à venir, CTA masqués (code conservé, interrupteur `SHOW_OFFER_AND_LOT` dans `src/features/dressing/flags.ts`) :
  - « اعرض سومك » (carte Vide-Dressing, panneau du dressing, avantages du hero).
  - « باقات ذكية » (avantages du hero, bandeau « باقة ذكية » de /vide-dressing, bouton du dressing d'un vendeur). Le panneau de sélection de lot dans le dressing (`dressing-closet.tsx`) envoie déjà un message au vendeur : il reste visible. Le masquer aussi ?
- Libellés à faire relire (darija) : « ورّي كلمة السر » / « خبّي كلمة السر » (œil du mot de passe), « المسار » (nom du fil d'Ariane, lu par les lecteurs d'écran).
- Fiche pièce : « احجزها ساعتين » n'apparaît que si la durée de réservation vaut 120 min ; sinon « احجز ». L'explication reprend « القطعة تتخبّالك {duration}. », où Intl écrit « ساعتان » (arabe standard). Libellé dédié à fournir ?
- Fiche pièce : le bloc livraison/retours reste générique (pas de délai ni de prix par pièce en base) et renvoie vers /livraison et /retours.
- Inscription : la mention CGU/confidentialité existe déjà (sans case à cocher), donc pas de case ajoutée.
- Catalogue : les raccourcis de taille (S, M, L, 38, 41) et « pour qui » sont passés dans le tiroir « الفلاتر ». Les paramètres d'URL n'ont pas changé.
- Badge « حانوت مثبّت فيه » (boutique vérifiée) masqué partout : en-tête de /boutique, fiche pièce, cartes. La base n'a pas de champ « vérifié », donc le badge s'affichait pour toute boutique. Interrupteur `SHOW_VERIFIED_SHOP` dans `src/features/dressing/flags.ts`. À réactiver quand un vrai champ (p. ex. `shops.verified_at`) existera.

## Relecture du design : Phase 0 (2026-12-22)
- **À trancher avant la Phase 3 :** la `ProductCard` est aussi celle de l'accueil figé. Variante réservée au périmètre (recommandé), nouvelle référence de l'accueil, ou carte inchangée ? Même question pour `GoogleButton`, partagé avec la fenêtre de bienvenue.
- Fiche pièce : un « ‹ » en trop après le dernier élément du fil d'Ariane quand le titre est latin (`dir="auto"`). Bug de la PART 2, à corriger.
- PART 3 (en-tête, hors mission) :
  - débordement horizontal mobile : 421 px en AR et 446 px en FR à 360/390, causé par `nav.luxe-tabbar` et les commandes de l'en-tête ; l'accueil est touché aussi ;
  - « by Technow » à l'étroit ;
  - deux CTA dans l'en-tête (« بيع », « نزّل التطبيق »).
- Glossaire : `docs/tunisian-glossary.md` écrit « توّة », l'application écrit « توّا ». Laquelle garder ?
- Requête des aperçus de boutiques de l'accueil : tri par `published_at` seul, sans départage. L'ordre peut changer entre deux dates égales. C'est de la logique de requête, je n'y touche pas.
- Lighthouse Performance ne tourne pas ici (`NO_NAVSTART`) : les mesures de labo le remplacent (voir `docs/design-review/baseline.md`).

## Relecture du design : Phase 1
- Libellés proposés (utilisés dans le labo seulement, à valider avant `ar.json`) : `product.newBadge` « جديد », `catalog.showResults` « شوف {results} », `catalog.clearAll` « امسح الكل ». Détails dans `docs/design-review/creative-brief.md` §8.
- La pastille « جديد » (< 48 h) suppose `published_at` fiable : c'est le cas en base. À confirmer pour l'affichage réel en Phase 3.
- Le tiroir actuel s'ouvre par la gauche en RTL ; la proposition l'ouvre par la droite (côté début), en feuille du bas sur mobile. À valider.

## Pull-tag (labo, 2026-12-22)

- Mesures réelles au dos de l'étiquette : aucune donnée en base aujourd'hui. Faut-il un champ « mesures » côté vendeur (hors périmètre UI : migration) ?
- Couleur dominante : calculée au rendu du labo. En production il faudrait la stocker à l'envoi de la photo (hors périmètre UI : colonne + traitement), sinon calcul à chaque rendu ISR.

## Phase 2 (2026-12-23)

- Guide des tailles : seulement générique par catégorie ; des mesures réelles demandent un champ en base (migration, hors UI).
- Curseur de prix double : il faudrait les bornes min/max du catalogue (requête d'agrégat en lecture seule). À valider, sinon on garde les deux champs.
- Compteur « شوف {N} قطعة » en direct pendant l'édition du tiroir : appel de comptage en lecture seule réutilisant searchProducts. À valider (charge Supabase).
- Filtre couleur : la colonne existe mais pas le paramètre ; l'ajouter touche la requête (hors périmètre).
- En-tête (PART 3) : débordement horizontal à 360–375 px (largeur de document 421 px) dû au groupe d'icônes.

## Phase 3 (2026-12-23)

- En-tête entre 400 et 420 px : la page fait encore 421 px de large (seuil du correctif fixé sous 400 px). Étendre le seuil ?
- Marketplace : pas de date de publication dans MarketItem, donc jamais « جديد ». L'ajouter à la lecture ?
- Boutique (/boutique/[slug]) et « suivis » gardent la carte historique : à basculer quand Boutiques entrera dans le périmètre.

## Phase 4 (2026-12-23)

- Compte en direct : la route appelle searchProducts (24 cartes lues pour un total). Si le trafic le demande, une
  requête « head: true » partageant les filtres avec searchProducts (refactor, à approuver).
- Tailles en pastilles : liste fixe (XS…XXL, 38…44) + champ libre ; une liste tirée des tailles réellement en stock
  demanderait une requête de plus.
- Le paramètre `taille` ne prend qu'une valeur : pas de choix multiple sans changer le contrat d'URL.
- Pagination : composant de l'admin réutilisé ; un « charger plus » serait un changement de comportement.
- Marketplace : jamais « جديد » (décision du 2026-12-23 : pas de changement de base).

## Souk papier, étapes 2+3 (2026-12-23)

- Plaques de rue : libellés composés de « نهج » + noms existants (« نهج الكاتالوغ », « نهج Vide-Dressing »,
  « نهج الحوايج المتنوّعة », « نهج الكوفة »). À valider à l'étape 5, surtout « نهج الكوفة » et le mélange arabe/latin.
- Favoris : pas de plaque (« نهج اللي عجبوني » sonne mal) ; une idée de libellé ?
- Chemin pointillé numéroté du panier (proposé à l'étape 1) : non fait, il supposerait des étapes de commande que
  l'interface ne montre pas encore. À décider avec le tunnel de commande.
- Succès (commande envoyée) : pas de Friptex, la page de commande est hors périmètre de cette étape.
- Sombre : l'ombre pleine des cartes (#070504) est discrète sur l'encre profonde. Assez lisible, ou passer à un trait plus chaud ?
- Captures de docs/design-review/souk-creative/ en .jpg : non ignorées par .gitignore (seuls les .png le sont). Les ignorer ?
