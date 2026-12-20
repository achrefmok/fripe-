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
