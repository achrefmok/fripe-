# Outils

## Installés

| Outil | Version | Licence | Commande | Sert à |
|---|---|---|---|---|
| Playwright Test, rapport HTML, visionneuse de traces | 1.64.1 | Apache-2.0 | `pnpm qa test` | Tests dans 5 profils de navigateur |
| Chromium / Firefox / WebKit | 156 / 157 / 27.2 | BSD et autres / MPL-2.0 / LGPL et BSD | (par Playwright) | Navigateurs |
| axe-core, @axe-core/playwright | 4.14.1 | MPL-2.0 | `pnpm qa axe` | WCAG 2.2 AA |
| Pa11y | 10.0.0 | LGPL-3.0 | `pnpm qa pa11y` | WCAG, second moteur |
| html-validate | 11.30.0 | MIT | `pnpm qa html` | Validité du HTML |
| eslint-plugin-jsx-a11y | 6.10.2 | MIT | `pnpm qa lint-a11y` | Accessibilité dans le code |
| Lighthouse, chrome-launcher | 13.9.1, 1.2.3 | Apache-2.0 | `pnpm qa lighthouse` | Vitesse, SEO, bonnes pratiques |
| Vitest | 5.0.5 | MIT | `pnpm test` | Tests unitaires (déjà présent) |
| Testing Library, jsdom | 16.3.3, 31.3.0 | MIT | `pnpm qa components` | Tests de composants |
| SynthUX (`synthux-mcp`) | 2.3.2 | MIT | `pnpm qa synthux` | Lisibilité de la page, moteur AX |
| labrats | 0.3.0 | MIT | `pnpm qa labrats` | Visiteurs aux limites imposées |
| Tardigrade | commit 9f46c06 | MIT | `pnpm qa tardigrade` | Visiteur IA à partir des captures |
| Ollama | 0.40.21 | MIT | `ollama serve` | IA locale (déjà présent) |
| Analyses UX et UI, visiteur local | maison | | `pnpm qa ux`, `ui`, `persona` | Heuristiques, cohérence, parcours |

La régression visuelle (`pnpm qa visual`) utilise Playwright, sans outil de plus.

## Écartés

| Outil | Raison |
|---|---|
| Lighthouse CI | Utile avec une intégration continue. Lighthouse seul suffit ici. |
| Storybook | Aucune « story » dans le projet, et beaucoup de dépendances. À reconsidérer si une bibliothèque de composants se construit. |
| Chromatic | Service en ligne payant au-delà d'un quota. |
| ux-swarm | Même rôle que labrats et Tardigrade. |

## Limites connues

- **SynthUX** : sa vraie application est une [extension Chrome](https://github.com/synthuxapp/synthux). Son audit UX par personas demande cette extension, à installer à la main. Sans elle, seul le moteur AX tourne, et il note surtout la lisibilité pour un agent IA. Son serveur MCP ne démarre pas sous Windows en 2.3.2.
- **Tardigrade** : exige un modèle capable de lire des images, absent pour l'instant. Son mode `MOCK_LLM` et son script d'exemple sont cassés en amont ; `pnpm qa tardigrade` les contourne. Projet jeune, sans commit depuis juin 2026.
- **Visiteur local** : `qwen3:1.7b` est un petit modèle. Ses échecs sont des pistes à rejouer, pas des preuves. Il est sous Apache-2.0 ; `qwen2.5:3b`, aussi présent sur ce poste, est réservé à la recherche non commerciale : ne pas l'utiliser pour Friptex.
- **WebKit sous Windows** n'est pas exactement Safari.
- **Outils d'accessibilité** : ils ne voient qu'une partie des problèmes. Un résultat vide ne veut pas dire « conforme ».
- **Vitesse** : `pnpm apercu` est un serveur de développement, donc lent. Mesurer sur une version de production.
- **Analyse UI** : les seuils (3 polices, 10 tailles…) sont des repères, pas des règles.
