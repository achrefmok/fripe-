## GLOBAL RULES (also written to CLAUDE.md in PART 0)
- Work on branch `ui-redesign` from `staging`. Never push. No commits unless I ask.
- UI only: CSS/tokens, markup, messages, empty/loading states, a11y. DO NOT touch: Supabase migrations/RPC (delivery_quote, place_order, reserve_product…), auth/proxy/middleware, checkout/order logic, server actions behavior, route names/IDs.
- Test/demo content (Live titles "sss/sqf/zddq", "Karim harrabi", "Pièce fictive de démonstration", demo shop covers, accessories/toys in the clothing catalogue) lives in the DATABASE. Do NOT edit the DB. Add graceful empty states and list DB cleanup items in `docs/todo-questions.md`.
- Keep FR working. Verify RTL (ar), dark + light, 375px mobile + 1366px desktop.
- Language switch: the old "keep the FR switcher hidden" rule is superseded for the header AR/FR toggle only (approved 2026-12-24, Souk step 4). No switcher anywhere else, never on /decouvrir.

## TARGET DESIGN SYSTEM (single source of truth in globals.css)
Dark default. Light = warm cream, same accents.

| Token | Dark | Light |
|---|---|---|
| bg | #241610 | #FBF4EA |
| surface | #33211A | #FFFDF9 |
| border | #4A3328 | #E3D3BD |
| text | #F6EBDD | #2E1C10 |
| text-muted | #CDB8A0 | #6B5744 |
| primary (CTA, dark text on it) | #F2A65A | #E8963F |
| accent (terracotta) | #B8473A | #A63D30 |
| success | #7FA06B | #5C7F48 |

- Contrast ≥ 4.5:1 for all text.
- Body font: Arabic sans-serif via next/font (Cairo), 15–16px. Display font for titles only. Min text size 13px everywhere (pills, labels, captions).
- Radius scale 12/16/24, one shadow scale, one spacing scale, all as tokens.
- Remove the blue (marketplace) and black (walk) full-page themes. Section color only as a small accent.
- Ornaments: awning only in the home hero, zigzag only in the footer.
- Buttons: one primary per section, clear secondary/ghost/destructive, tap target ≥ 44×44px.
- Prices everywhere via `formatPrice`: integers without decimals ("3 د.ت", "12 د.ت").

## CHECKS (decisions)
- Final check for every part: `pnpm lint && pnpm typecheck` (never `pnpm tsc --noEmit`).
- Commits only when asked; sign them as "aya".
