# Compétences Claude Code

Tape la commande, ou décris ce que tu veux : Claude choisit la compétence. Chacune lance de vrais outils, garde des preuves dans `reports/qa-runs/` et ne modifie pas l'application.

| Commande | Quand l'utiliser | Outils lancés |
|---|---|---|
| `/ux-auditor` | Les gens se perdent, une page n'est pas claire | `ux`, `synthux` |
| `/ui-design-auditor` | Le style n'est pas cohérent | `ui` |
| `/ai-user-simulator` | Voir si des profils variés finissent une tâche | `labrats`, `persona`, `tardigrade` |
| `/functional-qa-tester` | Chercher des bugs, vérifier un parcours | `test`, `html`, `components` |
| `/accessibility-auditor` | Clavier, lecteur d'écran, contraste, WCAG | `axe`, `pa11y`, `html`, `lint-a11y` |
| `/performance-auditor` | Le site est lent, comparer avant et après | `lighthouse` |
| `/visual-regression-tester` | Vérifier qu'un changement n'a rien cassé à l'écran | `visual` |
| `/complete-ux-qa-audit` | Audit complet, long | Les sept autres |

Exemples :

```text
/accessibility-auditor le catalogue et une fiche produit, en arabe
/ai-user-simulator une dame de 72 ans ajoute une veste au panier
/complete-ux-qa-audit
```

Gravité, la même partout : **Critical** (tâche principale impossible), **High** (beaucoup de gens bloqués), **Medium** (gêne), **Low** (finition).

Après avoir modifié une compétence : `pnpm qa skills`.
