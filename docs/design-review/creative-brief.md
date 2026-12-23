# Creative brief: Friptex, "a Tunisian fashion magazine you can shop from"

Phase 1. To compare against the live lab: `/dev/design-lab` (dev only, 404 in production).
For each surface: **A, calm** (quiet refinement) or **B, expressive** (one signature moment per screen). You choose per surface.

## 1. What stays
- Palette and theme: warm brown, cream, orange, terracotta accent; dark by default. No new color.
- Logo, didone wordmark, Cairo for reading, Lalezar for Arabic titles.
- The "Editorial" card direction (4:5 photo, readable price, seller line).
- Restraint: decorations only where they inform (price, state, empty).

## 2. Typography
| Role | A, calm | B, expressive |
|---|---|---|
| Arabic titles (page, section) | Lalezar, **titles only** | same |
| Body text, UI | Cairo 15–16 px, 400/600/700 | same |
| **Latin** product titles and brands in an RTL page | Cairo, Latin glyphs, 600 | **Bodoni Moda** (already loaded for the wordmark: no new font) |
| Prices | Cairo 700, tabular numerals | Cairo 700 on the hang-tag |

- **Bidi rule**: every title, brand and size sits in its own isolated element (`dir="auto"`, `unicode-bidi: isolate`). The Latin font is applied automatically through `:dir(ltr)`. This fixes the stray "‹" in the breadcrumb and the Lalezar Latin.
- **Scale** (ratio ≈ 1.25, minimum 13 px): 13 · 15 · 17 · 20 · 24 · 32 · 44. Two weights per block at most.

## 3. Proportions and spacing
- **Photo first**: 4:5 everywhere (card, gallery). The photo always takes the widest column.
- 4 px grid (the existing `--space-1…8` tokens). Card: 12 px between photo and text; 22/12 px grid gap on mobile, 28/20 on desktop.
- Radii 12/16/24 (existing). Photos 16, sheets/drawers 24, pills 999.
- Elevation: 3 existing levels; shadows only on what floats (drawer, sticky bar, tag).

## 4. Signature motifs (two, no more)
1. **The price hang-tag** (kraft, eyelet, string). B: on the card photo and the product hero; A: only on the product hero, the card keeps a plain price.
2. **The clothing label** (woven, stitched) for states: "محجوزة" and "تباعت" sit on the photo like a sewn-in label, readable without being aggressive. A uses a soft pill instead.
- The **hanger** + paper grain serves only as the "no photo" placeholder, drawn rather than empty.

## 5. Motion personality
"Elegant & smooth"; one expressive moment per viewport (B: the tag that settles; A: the heart).
- Tokens: 90 / 160 / 240 / 400 / 500 ms; easings standard `(.2,0,0,1)`, emphasized `(.05,.7,.1,1)`, exit `(.3,0,.8,.15)`; one gentle spring for heart and cart.
- Hover (desktop only): photo 1.03, 400 ms. Press (touch): scale .98, 90 ms.
- Reveal: first 8 items only, 12 px + fade, 60 ms stagger, never above the fold on first paint.
- Drawer: bottom sheet on mobile, side panel on desktop that opens **from the right in RTL** (start side), backdrop fade.
- Cart: button → spinner → "تزادت للكوفة" ✓, the cart badge "bumps". No toast.
- `prefers-reduced-motion`: no movement, opacity only or instant. The lab has a toggle to check this.
- **PageCurtain**: kept for the frozen pages; on purchase pages (catalogue → product), a View Transition (photo shared between card and page) if feasible, otherwise none. Never two systems at once. Decided in Phase 7.

## 6. Editorial moments (data only)
- Catalogue: a light section opener (kicker + Lalezar title + **a single** count), then the grid.
- Product page: Latin title in the Latin font, price on a tag, clearly visible state, compact spec grid, a "ركّب لوك بالقطعة هذي" entry as a secondary link.
- Later, if you approve: a wider "featured" card every ~12 pieces, only when the piece has ≥ 3 photos.

## 7. Surfaces in the lab
| Surface | A, calm | B, expressive |
|---|---|---|
| ProductCard | borderless photo, price on top, soft state pill, drawn placeholder | price tag on the photo, sewn label for states, Bodoni Latin title |
| Product hero / buy box | snap gallery + counter, aligned title/price/state, 2×2 spec grid, one primary button | same + price tag, thumbnails, sticky buy bar on mobile |
| Drawer + chips | toolbar "count · sort · wilaya", chips with fade edges, bottom sheet with groups, sticky "شوف N قطعة" | sliding active pill, removable active-filter chips, side panel with folding sections |

## 8. Strings to approve (used only in the lab for now)
| key | current | proposed | why | confidence |
|---|---|---|---|---|
| `product.newBadge` | (none) | جديد | badge for pieces published < 48 h (reliable date) | high |
| `catalog.showResults` | (none) | شوف {results}, e.g. "شوف زوز قطع", "شوف 23 قطعة" | drawer button with the live count; reuses "شوف" and the existing `catalog.results` plural; at 0, the button is disabled and shows `catalog.emptyTitle` | medium |
| `catalog.clearAll` | (none) | امسح الكل | removes every active filter; reuses `catalog.reset` + `catalog.all` | high |

Everything else in the lab uses existing keys (`product.reserved`, `product.sold`, `product.addToCart`, `product.addedToCart`, `catalog.filters`, …).
