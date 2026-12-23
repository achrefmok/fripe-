# Inventaire statique (généré)

Généré par `node scripts/design-review/inventory.mjs` le 2026-12-21. Ne pas éditer à la main : relancer le script.
Source CSS : `src/app/globals.css` (10255 lignes, 1292 règles, 36 @keyframes).

## 1. Animations et transitions

### 1.1 @keyframes (36)
| nom | ligne | contexte |
| --- | --- | --- |
| tag-settle | 349 | — |
| tag-swing | 367 | — |
| studio-blink | 567 | @layer components |
| rise-in | 1272 | — |
| pose | 1281 | — |
| card-rise | 1290 | — |
| arch-left | 2803 | — |
| arch-right | 2812 | — |
| fx-swing | 2821 | — |
| fx-sway | 2842 | — |
| lx-drawer-in | 2984 | @layer components |
| lx-drawer-in-rtl | 2995 | @layer components |
| lx-band-sway | 3414 | — |
| lx-curtain-lift | 4182 | — |
| lx-curtain-word | 4193 | — |
| walk-heart | 4569 | — |
| rack-drop | 5096 | — |
| rack-settle-a | 5116 | — |
| rack-settle-b | 5134 | — |
| rack-unhook | 5152 | — |
| vd-rise | 7757 | — |
| vd-scene | 7769 | — |
| vd-drop | 7781 | — |
| vd-curtain | 7793 | — |
| vd-rod | 7803 | — |
| vd-pop | 7813 | — |
| vd-marquee | 7825 | — |
| vd-marquee-rtl | 7831 | — |
| vd-pulse | 7837 | — |
| vd-spin | 7849 | — |
| vd-sway | 7855 | — |
| vd-settle | 7865 | — |
| vd-swing-in | 7887 | — |
| vd-beat | 7909 | — |
| live-pulse | 9340 | — |
| live-comment | 9353 | — |

### 1.2 Règles CSS qui animent (135) : 71 couvertes par un bloc `prefers-reduced-motion`, 10 en boucle infinie
« Couverte » : une de ses classes est reprise dans un bloc reduced-motion de globals.css (heuristique : à vérifier au cas par cas).

| ligne | sélecteur | animation | transition | reduced-motion | infinie |
| --- | --- | --- | --- | --- | --- |
| 185 | input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-au |  | background-color 9999s ease-out 0s | **non** |  |
| 220 | .hangtag | tag-settle 1.5s cubic-bezier(0.22, 1, 0.36, 1) both |  | oui |  |
| 258 | a.hangtag:hover, a.hangtag:focus-visible | tag-swing 1.1s cubic-bezier(0.36, 0, 0.3, 1) |  | oui |  |
| 554 | .studio-timer__dot | studio-blink 1s steps(2) infinite |  | oui | **oui** |
| 562 | .studio-timer__dot.is-paused | none |  | oui |  |
| 581 | .studio-record |  | transform 0.15s ease | **non** |  |
| 623 | .studio-progress > span |  | width 0.25s linear | **non** |  |
| 650 | .chip |  | border-color 0.15s ease, background-color 0.15s ease, color  | **non** |  |
| 733 | .seller-nav__item |  | background-color 0.2s ease, color 0.2s ease | **non** |  |
| 766 | .seller-quick__item |  | transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-co | **non** |  |
| 806 | .shop-panel--link |  | border-color 0.2s ease | **non** |  |
| 859 | .arrival-pick__photo |  | box-shadow 0.15s ease | **non** |  |
| 955 | .card-rise | card-rise linear both |  | oui |  |
| 973 | .section-band__title | rise-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) both |  | oui |  |
| 998 | .section-chip |  | background-color 0.2s ease, color 0.2s ease | **non** |  |
| 1053 | .market-chip |  | background-color 0.2s ease, color 0.2s ease, border-color 0. | **non** |  |
| 1108 | .listing-bubble | rise-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) both |  | oui |  |
| 1147 | .delivery-toggle |  | border-color 0.2s ease | **non** |  |
| 1372 | .luxe-nav__link |  | color 0.2s ease, border-color 0.2s ease | **non** |  |
| 1391 | .luxe-icon-button |  | background-color 0.2s ease | **non** |  |
| 1405 | .luxe-install |  | background-color 0.2s ease | **non** |  |
| 1663 | .card-heart |  | transform 0.3s cubic-bezier(0.3, 1.7, 0.5, 1) | **non** |  |
| 1693 | .lx-segment__item |  | background-color 0.3s ease, color 0.3s ease | **non** |  |
| 1832 | .lx-tag |  | transform 0.5s cubic-bezier(0.3, 1.7, 0.5, 1) | oui |  |
| 1908 | .arch |  | transform 0.8s cubic-bezier(0.2, 0.7, 0.3, 1) | oui |  |
| 1940 | .arch__light |  | opacity 1.1s 0.5s | **non** |  |
| 1973 | .arch__item |  | transform 0.5s cubic-bezier(0.3, 1.7, 0.5, 1), opacity 0.6s | **non** |  |
| 1997 | .arch:not([data-state="closed"]) .arch__rack > li | fx-swing 2.6s cubic-bezier(0.3, 0.6, 0.4, 1) both |  | oui |  |
| 2023 | .arch__door |  | transform 1.4s var(--door-ease) | oui |  |
| 2053 | .arch[data-state="intro"] .arch__door--left | arch-left 1.4s var(--door-ease) 0.7s both |  | oui |  |
| 2057 | .arch[data-state="intro"] .arch__door--right | arch-right 1.4s var(--door-ease) 0.7s both |  | oui |  |
| 2293 | .lx-rack__piece[data-slot="1"] | fx-sway 4s ease-in-out infinite |  | oui | **oui** |
| 2331 | .lx-cabin__curtain |  | transform 0.7s cubic-bezier(0.6, 0, 0.2, 1) | oui |  |
| 2363 | .lx-story |  | transform 0.3s ease | **non** |  |
| 2487 | .lx-ring__carousel |  | transform 1.1s cubic-bezier(0.6, 0, 0.2, 1) | oui |  |
| 2499 | .lx-ring__card |  | opacity 0.8s | **non** |  |
| 2556 | .lx-ring__dots > span |  | all 0.5s | **non** |  |
| 2590 | .lx-shop |  | transform 0.3s ease, border-color 0.3s ease | **non** |  |
| 2672 | .lx-section__photo |  | transform 0.8s | **non** |  |
| 2723 | .lx-atelier__row |  | background-size 0.55s cubic-bezier(0.6, 0, 0.2, 1) | oui |  |
| 2854 | .lx-band |  | background-color 0.5s | oui |  |
| 2888 | .lx-band__garment | lx-band-sway 4s ease-in-out infinite |  | oui | **oui** |
| 2960 | .lx-drawer[open] | lx-drawer-in 0.25s ease-out |  | oui |  |
| 2991 | [dir="rtl"] .lx-drawer[open] | lx-drawer-in-rtl |  | oui |  |
| 3008 | .lx-chip |  | background-color 0.2s ease, color 0.2s ease | **non** |  |
| 3249 | .lx-flip__card |  | transform 0.9s cubic-bezier(0.6, 0, 0.2, 1) | oui |  |
| 3455 | .lx-sell |  | transform 0.8s cubic-bezier(0.3, 1.6, 0.5, 1) | oui |  |
| 3570 | .lx-accountrow |  | padding 0.3s ease | **non** |  |
| 3611 | .lx-authpanel__tag | lx-band-sway 5s ease-in-out infinite |  | oui | **oui** |
| 3686 | .lx-authform input:-webkit-autofill, .lx-authform input:-webkit-autofi |  | background-color 9999s ease-out 0s | **non** |  |
| 3838 | .lx-booth__curtain |  | transform 0.8s cubic-bezier(0.6, 0, 0.2, 1) | oui |  |
| 3940 | .lx-rackswipe__hanger |  | transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s | oui |  |
| 3972 | .lx-rackswipe__tag | lx-band-sway 3s ease-in-out infinite |  | oui | **oui** |
| 4020 | .lx-rackkeep |  | transform 0.2s ease | **non** |  |
| 4046 | .lx-kept__item | fx-swing 1.6s ease-out both |  | oui |  |
| 4162 | .lx-curtain | lx-curtain-lift 0.6s cubic-bezier(0.7, 0, 0.3, 1) both |  | oui |  |
| 4174 | .lx-curtain span | lx-curtain-word 0.6s ease both |  | oui |  |
| 4318 | .walk-slide__burst | walk-heart 0.8s ease-out forwards |  | oui |  |
| 4345 | .walk-pill |  | background-color 0.2s ease | **non** |  |
| 4397 | .walk-piece |  | transform 0.5s cubic-bezier(0.3, 1.7, 0.5, 1) | oui |  |
| 4429 | .walk-next |  | background-color 0.2s ease | **non** |  |
| 4509 | .walk-progress span |  | background-color 0.3s ease | **non** |  |
| 4589 | .lx-cabchip |  | background-color 0.2s ease, border-color 0.2s ease | **non** |  |
| 4663 | .lx-cabrail__piece |  | transform 0.5s cubic-bezier(0.3, 1.7, 0.5, 1) | oui |  |
| 4679 | .lx-cabrail__photo |  | transform 0.5s ease, border-color 0.2s ease | oui |  |
| 4720 | .lx-cabbtn |  | background-color 0.2s ease | **non** |  |
| 4769 | button.lx-booth__frame |  | border-color 0.2s ease | **non** |  |
| 4823 | .lx-swatch |  | border-color 0.2s ease, background-color 0.2s ease | **non** |  |
| 4929 | .lx-footer__link |  | color 0.2s ease | **non** |  |
| 4942 | .lx-footer__lang |  | border-color 0.2s ease, background-color 0.2s ease | **non** |  |
| 5001 | .lx-rackswipe__hanger |  | transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45 | oui |  |
| 5007 | .lx-rackswipe[data-dragging] .lx-rackswipe__hanger |  | opacity 0.45s ease | oui |  |
| 5025 | .lx-rackswipe[data-sway="in"] .lx-rackswipe__body | rack-drop 0.8s cubic-bezier(0.3, 1.4, 0.5, 1) both |  | oui |  |
| 5030 | .lx-rackswipe[data-sway="0"] .lx-rackswipe__body | rack-settle-a 0.9s cubic-bezier(0.3, 1, 0.4, 1) both |  | oui |  |
| 5035 | .lx-rackswipe[data-sway="1"] .lx-rackswipe__body | rack-settle-b 0.9s cubic-bezier(0.3, 1, 0.4, 1) both |  | oui |  |
| 5040 | .lx-rackswipe__hanger[data-leaving] .lx-rackswipe__body | rack-unhook 0.45s cubic-bezier(0.5, 0, 0.75, 0) forwards |  | oui |  |
| 5253 | .lx-mirror__edit |  | opacity 0.2s ease | **non** |  |
| 5343 | .vd-ticker__track | vd-marquee 60s linear infinite |  | oui | **oui** |
| 5390 | [dir="rtl"] .vd-ticker__track | vd-marquee-rtl |  | oui |  |
| 5395 | .vd-hero | vd-curtain 1.1s var(--vd-ease) both |  | oui |  |
| 5455 | .vd-live-dot::after | vd-pulse 2s ease-out infinite |  | oui | **oui** |
| 5492 | .vd-hero__cta, .vd-hero__ghost |  | transform 0.35s var(--vd-spring), background-color 0.2s ease | oui |  |
| 5557 | .vd-wardrobe | vd-rise 1s var(--vd-ease) 0.25s both |  | oui |  |
| 5566 | .vd-wardrobe__box |  | transform 0.7s var(--vd-ease) | oui |  |
| 5614 | .vd-wardrobe__light |  | opacity 1.4s ease 0.5s | oui |  |
| 5684 | .vd-wardrobe__door |  | transform 1.6s cubic-bezier(0.65, 0, 0.2, 1) | oui |  |
| 5754 | .vd-band | vd-curtain 0.8s var(--vd-ease) both |  | oui |  |
| 5798 | .vd-chip |  | transform 0.25s var(--vd-ease), background-color 0.2s ease,  | **non** |  |
| 5863 | .vd-active | vd-pop 0.35s var(--vd-spring) both |  | oui |  |
| 5956 | .vd-story__ring |  | transform 0.45s var(--vd-spring) | oui |  |
| 5969 | .vd-story[data-new] .vd-story__ring::before | vd-spin 5s linear infinite |  | oui | **oui** |
| 6039 | .vd-mood |  | transform 0.5s var(--vd-ease), box-shadow 0.5s ease | oui |  |
| 6057 | .vd-mood::after |  | transform 0.9s var(--vd-ease) | oui |  |
| 6086 | .vd-mood__arrow |  | opacity 0.3s ease, transform 0.4s var(--vd-ease) | oui |  |
| 6147 | .vd-view__option |  | background-color 0.25s ease, color 0.25s ease | **non** |  |
| 6192 | .vd-card |  | transform 0.5s var(--vd-ease), box-shadow 0.5s ease, border- | oui |  |
| 6224 | .vd-card__photo |  | transform 0.9s var(--vd-ease) | oui |  |
| 6292 | .vd-heart |  | transform 0.2s ease | **non** |  |
| 6382 | .vd-card__seller |  | color 0.2s ease | **non** |  |
| 6398 | .vd-card__offer |  | background-color 0.25s ease, color 0.25s ease, transform 0.3 | **non** |  |
| 6500 | .vd-crumbs a |  | color 0.2s ease | **non** |  |
| 6512 | .vd-closet | vd-curtain 1.1s var(--vd-ease) both |  | oui |  |
| 6528 | .vd-closet__rod | vd-rod 1.2s var(--vd-ease) 0.3s both |  | oui |  |
| 6564 | .vd-closet__brand |  | background-color 0.2s ease | **non** |  |
| 6648 | .vd-rack__hanger |  | translate 0.5s var(--vd-spring) | oui |  |
| 6664 | .vd-hang |  | translate 0.5s var(--vd-spring), border-color 0.3s ease, box | oui |  |
| 6710 | .vd-hang__media img |  | scale 0.9s var(--vd-ease) | **non** |  |
| 6733 | .vd-hang__mark |  | background-color 0.3s ease, color 0.3s ease, transform 0.4s  | **non** |  |
| 6785 | .vd-hang__see |  | color 0.2s ease, border-color 0.2s ease | **non** |  |
| 6858 | .vd-lot__progress span::after |  | transform 0.7s var(--vd-ease) | **non** |  |
| 6900 | .vd-lot__remove |  | background-color 0.2s ease | **non** |  |
| 6979 | .vd-lot__cta |  | transform 0.35s var(--vd-spring), box-shadow 0.35s ease, opa | oui |  |
| 7116 | .vd-sell__steps li |  | transform 0.5s var(--vd-ease), background-color 0.3s ease | oui |  |
| 7228 | .vd-crush__under |  | transform 0.45s var(--vd-ease) | **non** |  |
| 7362 | .vd-crush__btn |  | transform 0.35s var(--vd-spring), box-shadow 0.35s ease | oui |  |
| 7458 | .vd-crush__done-heart | vd-beat 1.6s ease-in-out infinite |  | oui | **oui** |
| 7970 | .seller-subnav__item |  | border-color 0.2s ease, background-color 0.2s ease | **non** |  |
| 8124 | .account-publish__item |  | border-color 0.2s ease | **non** |  |
| 8163 | .seller-showcase |  | border-color 0.2s ease, box-shadow 0.2s ease | **non** |  |
| 8241 | .seller-todo__item |  | transform 0.2s ease | **non** |  |
| 8286 | .seller-kpi |  | border-color 0.2s ease | **non** |  |
| 8425 | .live-badge__dot | live-pulse 1.4s ease-in-out infinite |  | oui | **oui** |
| 8508 | .live-card |  | transform 0.4s cubic-bezier(0.22, 1, 0.36, 1) | oui |  |
| 8528 | .live-card__photo |  | transform 0.7s cubic-bezier(0.22, 1, 0.36, 1) | oui |  |
| 8616 | .live-room__video |  | opacity 0.4s ease | **non** |  |
| 8766 | .live-chat__item | live-comment 0.3s ease both |  | oui |  |
| 8973 | .live-picker__photo |  | border-color 0.2s ease, transform 0.2s ease | **non** |  |
| 8997 | .live-picker__check |  | opacity 0.2s ease, scale 0.25s cubic-bezier(0.3, 1.6, 0.5, 1 | **non** |  |
| 9058 | .studio__ghost, .studio__open |  | border-color 0.2s ease | **non** |  |
| 9141 | .studio__cta |  | transform 0.2s ease | **non** |  |
| 9372 | .lx-garment |  | opacity 0.35s ease | oui |  |
| 9695 | .seller-head__icon |  | border-color 0.2s ease | **non** |  |
| 10092 | .luxe-header |  | box-shadow 0.2s ease | **non** |  |
| 10099 | .luxe-header__bar |  | height 0.2s ease | **non** |  |
| 10112 | .luxe-header .luxe-brand img |  | height 0.2s ease | **non** |  |

### 1.3 Mouvement dans les composants (37 fichiers)
| fichier | motion (lib) | classes Tailwind de mouvement | View Transitions | reduced-motion géré dans le fichier |
| --- | --- | --- | --- | --- |
| src/app/[locale]/(admin)/admin/page.tsx |  | 1 |  |  |
| src/app/[locale]/(client)/(listes)/compte/page.tsx |  | 1 |  |  |
| src/app/[locale]/(public)/catalogue/loading.tsx |  | 2 |  |  |
| src/app/[locale]/(public)/produit/[productId]/page.tsx |  | 1 |  |  |
| src/app/[locale]/(public)/vide-dressing/dressing/[sellerId]/page.tsx |  | 1 |  |  |
| src/components/layout/app-shell.tsx |  | 1 |  |  |
| src/components/ui/badge.tsx |  | 1 |  |  |
| src/components/ui/button.tsx |  | 1 |  |  |
| src/components/ui/dialog.tsx |  | 6 |  |  |
| src/components/ui/dropdown-menu.tsx |  | 6 |  |  |
| src/components/ui/input.tsx |  | 1 |  |  |
| src/components/ui/select.tsx |  | 5 |  |  |
| src/components/ui/sheet.tsx |  | 7 |  |  |
| src/components/ui/skeleton.tsx |  | 1 |  |  |
| src/components/ui/sonner.tsx |  | 1 |  |  |
| src/components/ui/table.tsx |  | 1 |  |  |
| src/components/ui/textarea.tsx |  | 1 |  |  |
| src/features/auth/components/welcome-dialog.tsx |  | 1 |  |  |
| src/features/catalog/components/product-card.tsx |  | 6 |  |  |
| src/features/catalog/components/product-gallery.tsx |  | 1 |  |  |
| src/features/dressing/components/crush-deck.tsx | oui | 4 |  | oui |
| src/features/dressing/components/dressing-closet.tsx | oui | 2 |  | oui |
| src/features/dressing/components/favorites.tsx | oui | 2 |  | oui |
| src/features/dressing/components/pieces-view.tsx |  | 1 | oui | oui |
| src/features/landing/fripex/fripex-landing.tsx |  | 15 |  |  |
| src/features/landing/fripex/stall.tsx |  | 1 |  |  |
| src/features/landing/fripex/tour.tsx |  | 2 |  |  |
| src/features/live/actions.ts |  | 4 |  |  |
| src/features/live/components/live-room.tsx | oui | 1 |  | oui |
| src/features/marketplace/components/market-card.tsx |  | 2 |  |  |
| src/features/orders/components/cart-list.tsx |  | 1 |  |  |
| src/features/shops/components/shop-location-form.tsx |  | 1 |  |  |
| src/features/shops/components/shop-location.tsx |  | 1 |  |  |
| src/features/stylist/components/fitting-booth.tsx | oui | 2 |  | oui |
| src/features/stylist/components/outfit-builder.tsx |  | 2 |  |  |
| src/features/stylist/tryon/fitting-stage.tsx |  | 2 |  |  |
| src/features/stylist/tryon/virtual-tryon.tsx |  | 2 |  |  |

## 2. Carte des dépendances : pages figées vs. périmètre

Graphe d'imports statique (relatifs et `@/`). Le layout racine (51 modules : en-tête, pied, rideau, fournisseurs) est commun à toutes les pages et n'est pas répété.

| page figée | modules (hors layout) |
| --- | --- |
| / | 37 |
| /decouvrir | 7 |
| welcome dialog | 0 |

La fenêtre de bienvenue est montée par le layout racine : ses modules (dont `features/auth/components/auth-forms.tsx` pour `GoogleButton`) sont comptés dans le layout. **auth-forms.tsx fait partie du layout : toute retouche des formulaires d'auth peut toucher la fenêtre de bienvenue.**

### 2.1 Modules partagés entre pages figées et périmètre (30) : toute modification touche les pages figées
- `src/features/catalog/actions.ts`
- `src/features/catalog/audience.ts`
- `src/features/catalog/card-item.ts`
- `src/features/catalog/category-scope.ts`
- `src/features/catalog/components/card-favorite.tsx`
- `src/features/catalog/components/product-card.tsx`
- `src/features/catalog/constants.ts`
- `src/features/catalog/csv-import.ts`
- `src/features/catalog/queries.ts`
- `src/features/catalog/schemas.ts`
- `src/features/dressing/actions.ts`
- `src/features/dressing/components/favorites.tsx`
- `src/features/dressing/components/hanger.tsx`
- `src/features/dressing/flags.ts`
- `src/features/home/components/garment.tsx`
- `src/features/home/universes.ts`
- `src/features/marketplace/actions.ts`
- `src/features/marketplace/schemas.ts`
- `src/features/media-moderation/ai-provenance.ts`
- `src/features/media-moderation/evaluate.ts`
- `src/features/media-moderation/moderate.ts`
- `src/features/media-moderation/policy.ts`
- `src/features/media-moderation/providers.ts`
- `src/features/shops/components/shop-mark.tsx`
- `src/lib/supabase/client.ts`
- `src/lib/supabase/public.ts`
- `src/lib/utils/format.ts`
- `src/lib/utils/image-file.ts`
- `src/lib/utils/price.ts`
- `src/lib/utils/storage.ts`

### 2.2 Classes de globals.css utilisées à la fois par les pages figées et par le périmètre (28)
`auth-or`, `card-heart`, `card-rise`, `dark`, `field-line`, `font-display`, `luxe-card`, `luxe-card__badge`, `luxe-card__body`, `luxe-card__brand`, `luxe-card__empty`, `luxe-card__hanger`, `luxe-card__media`, `luxe-card__meta`, `luxe-card__price`, `luxe-card__seller`, `luxe-card__title`, `luxe-card__verified`, `luxe-grid`, `lx-password`, `lx-password__toggle`, `rail-scroll`, `seller-person`, `shop-mark`, `text-muted-foreground`, `vd-hanger`, `vd-heart`, `vd-heart__ring`

## 3. Valeurs en dur sur le périmètre

### 3.1 Dans globals.css : règles des classes du périmètre avec couleur littérale ou font-size en px (66)
| ligne | sélecteur | propriété | valeur |
| --- | --- | --- | --- |
| 1083 | .seller-person | color | oklch(0.2 0.014 55) |
| 1083 | .seller-person | background | oklch(0.74 0.085 72) |
| 1350 | .luxe-universes__item | font-size | 13px |
| 1372 | .luxe-nav__link | font-size | 14px |
| 1405 | .luxe-install | font-size | 13px |
| 1471 | .luxe-tab | font-size | 13px |
| 1488 | .luxe-tab__sell | box-shadow | 0 6px 16px -8px oklch(0.5 0.09 72 / 0.8) |
| 1569 | .luxe-card__price | font-size | 18px |
| 1576 | .luxe-card__title | font-size | 14px |
| 1588 | .luxe-card__meta | font-size | 13px |
| 1596 | .luxe-card__seller | font-size | 13px |
| 1651 | .luxe-card__badge | font-size | 13px |
| 1693 | .lx-segment__item | font-size | 13px |
| 2867 | .lx-band__kicker | font-size | 13px |
| 2875 | .lx-band__title | font-size | clamp(34px, 5vw, 58px) |
| 2883 | .lx-band__subs | font-size | 14px |
| 2904 | .lx-filter-count | font-size | 13px |
| 2923 | .lx-select select | font-size | 14px |
| 2936 | .lx-field > label | font-size | 14px |
| 2956 | .lx-drawer::backdrop | background | rgb(0 0 0 / 0.5) |
| 3008 | .lx-chip | font-size | 13px |
| 3070 | .lx-gallery__unique | font-size | 15px |
| 3100 | .lx-gallery__count | font-size | 13px |
| 3114 | .lx-crumbs ol | font-size | 13px |
| 3159 | .lx-infobox | font-size | 14px |
| 3220 | .lx-hold-tip | font-size | 13px |
| 3293 | .lx-flip__key | font-size | 13px |
| 3304 | .lx-flip__value | font-size | 15px |
| 3309 | .lx-flip__hint | font-size | 13px |
| 3585 | .lx-authpanel | color | oklch(0.96 0.015 85) |
| 3585 | .lx-authpanel | background | oklch(0.16 0.01 55) |
| 3605 | .lx-authpanel__veil | background | linear-gradient(transparent 20%, oklch(0.12 0.01 55 / 0.9)) |
| 3620 | .lx-authpanel__thread | background | oklch(0.78 0.1 82) |
| 3628 | .lx-authpanel__label | color | oklch(0.17 0.008 60) |
| 3628 | .lx-authpanel__label | background | oklch(0.96 0.015 85) |
| 3628 | .lx-authpanel__label | font-size | 22px |
| 3640 | .lx-authpanel__label::before | background | oklch(0.78 0.1 82) |
| 3652 | .lx-authpanel__title | font-size | clamp(34px, 5vw, 58px) |
| 3659 | .lx-authpanel__title em | color | oklch(0.78 0.1 82) |
| 3664 | .lx-authform .field-line, .lx-authform input:not([type="chec | font-size | 16px |
| 4156 | .lx-shophero .text-muted-foreground | color | oklch(0.96 0.015 85 / 0.72) |
| 5173 | .dark .lx-booth[data-mode="mirror"] | background | linear-gradient(160deg, oklch(0.3 0.012 60), oklch(0.22 0.01 60) 55%,  |
| 6229 | .vd-placeholder | color | oklch(0.96 0.015 85 / 0.5) |
| 6229 | .vd-placeholder | background | repeating-linear-gradient(135deg, transparent 0 15px, oklch(1 0 0 / 0. |
| 6261 | .vd-card__state, .vd-card__reserved | font-size | 13px |
| 6275 | .vd-card__state | background | oklch(0.97 0.012 85 / 0.94) |
| 6292 | .vd-heart | color | oklch(0.2 0.014 55) |
| 6292 | .vd-heart | background | oklch(0.99 0.004 85 / 0.92) |
| 6292 | .vd-heart | box-shadow | 0 2px 8px oklch(0.17 0.008 60 / 0.16) |
| 6312 | .vd-heart__ring | border | 2px solid oklch(0.74 0.1 80) |
| 6337 | .vd-card__brand | font-size | 13px |
| 6349 | :lang(ar) .vd-card__brand | font-size | 13px |
| 6354 | .vd-card__size | font-size | 13px |
| 6367 | .vd-card__title | font-size | 14px |
| 6375 | .vd-card__price | font-size | 18px |
| 6382 | .vd-card__seller | font-size | 13px |
| 6398 | .vd-card__offer | font-size | 13px |
| 6428 | .vd-avatar | font-size | 18px |
| 6442 | .vd-avatar--xs | font-size | 13px |
| 7612 | .vd-pieces[data-view="grid"] .vd-card:hover, .vd-rail .vd-ca | border-color | oklch(0.74 0.1 80 / 0.5) |
| 7612 | .vd-pieces[data-view="grid"] .vd-card:hover, .vd-rail .vd-ca | box-shadow | 0 30px 46px -30px oklch(0.17 0.008 60 / 0.6) |
| 8146 | .auth-or | font-size | 13px |
| 9425 | .lx-mirror__piece.is-active .lx-garment[data-state="cut"] im | filter | drop-shadow(0 0 1px var(--gold)) drop-shadow(0 0 5px oklch(0.78 0.11 8 |
| 9429 | .lx-mirror__piece.is-active .lx-garment[data-state="plain"] | filter | drop-shadow(0 0 1px var(--gold)) drop-shadow(0 0 5px oklch(0.78 0.11 8 |
| 10126 | .luxe-header .luxe-nav__link | font-size | 15px |
| 10167 | .luxe-sell | font-size | 15px |

### 3.2 Valeurs arbitraires Tailwind dans les composants du périmètre
| fichier | nb | exemples |
| --- | --- | --- |
| src/components/layout/site-header.tsx | 2 | w-[1200px] px-[18px] |
| src/components/layout/header-nav.tsx | 1 | text-[15px] |
| src/components/ui/dropdown-menu.tsx | 1 | w-[96px] |
| src/components/layout/brand.tsx | 5 | rounded-[2px] h-[52px] text-[13px] |
| src/app/[locale]/(client)/(listes)/panier/page.tsx | 2 | text-[15px] text-[30px] |
| src/features/orders/components/cart-list.tsx | 3 | rounded-[20px] w-[78px] rounded-[14px] |
| src/app/[locale]/(auth)/layout.tsx | 7 | w-[1200px] px-[18px] gap-[18px] pt-[18px] w-[520px] |
| src/app/[locale]/(public)/produit/[productId]/page.tsx | 5 | w-[1200px] px-[18px] text-[13px] text-[30px] |
| src/features/catalog/components/flip-tag.tsx | 1 | text-[15px] |
| src/features/messaging/components/thread.tsx | 1 | text-[13px] |
| src/app/[locale]/(public)/catalogue/page.tsx | 3 | w-[1200px] px-[18px] pt-[18px] |
| src/features/catalog/components/search-suggest.tsx | 2 | rounded-[14px] text-[13px] |

### 3.3 Texte sous 13px (`text-xs` = 12px, `text-[9–12px]`) dans le périmètre
| fichier | occurrences |
| --- | --- |
| src/components/layout/install-button.tsx | 1 |
| src/components/ui/button.tsx | 1 |
| src/components/ui/dropdown-menu.tsx | 2 |
| src/app/[locale]/(public)/produit/[productId]/page.tsx | 1 |
| src/features/catalog/components/flip-tag.tsx | 1 |
| src/features/messaging/components/thread.tsx | 1 |
