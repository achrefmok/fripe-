# Boîte à outils QA

Tests UX, UI, fonctionnels, d'accessibilité, de performance et visuels de Friptex. Tout est gratuit et tourne sur ta machine.

## Démarrer

```sh
pnpm qa verify     # tous les outils fonctionnent-ils ? (2 à 3 min, ne visite pas l'application)
pnpm apercu        # le site avec des données d'exemple, sur http://localhost:3300
pnpm qa ux --paths /,/catalogue
```

Dans Claude Code, demande simplement : « audite l'accessibilité du catalogue », ou tape `/accessibility-auditor`. Pour tout d'un coup : `/complete-ux-qa-audit`.

## Où sont les choses

| Dossier | Contenu |
|---|---|
| `qa/` | Commandes, configuration Playwright, pages d'essai |
| `.claude/skills/` | Les 8 compétences |
| `reports/qa-runs/` | Résultats, jamais commités |
| `~/.qa-tools/` | SynthUX, labrats et Tardigrade, hors du projet |

## Règles

- Les commandes refusent toute adresse qui n'est pas locale. `QA_ALLOW_REMOTE=1` lève ce refus pour les analyses en lecture ; les visiteurs simulés et SynthUX restent locaux dans tous les cas.
- Aucune API payante. `labrats auto` est bloqué.
- `playwright.config.ts` et `pnpm test:e2e` n'ont pas changé : ils servent aux tests sur la pile isolée. Les audits ont leur propre configuration, `qa/playwright.qa.config.mjs`.

Voir aussi [TOOLS.md](TOOLS.md), [SKILLS.md](SKILLS.md) et [INSTALLATION.md](INSTALLATION.md).
