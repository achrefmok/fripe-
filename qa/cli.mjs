// Point d'entrée unique : `pnpm qa <commande> --base http://localhost:3300 --paths /,/catalogue`
import { join } from "node:path";
import { ROOT, parseArgs, run, serveFixtures, targets } from "./lib.mjs";

const HELP = `pnpm qa <commande> [--base http://localhost:3300] [--paths /,/catalogue] [--fixtures]

  ux            heuristiques d'utilisabilité mesurées dans la page
  ui            cohérence visuelle (polices, couleurs, rayons, espacements)
  synthux       SynthUX, moteur AX [--pack ecommerce|nielsen-10|saas|fintech]
  test          parcours fonctionnels Playwright [--project desktop-chrome]
  axe           axe-core par Playwright [--project …]
  pa11y         Pa11y (HTML_CodeSniffer)
  html          html-validate
  lint-a11y     eslint-plugin-jsx-a11y strict sur src/
  lighthouse    Lighthouse [--runs 3] [--desktop]
  visual        régression visuelle [--update] [--project …]
  components    Testing Library + Vitest
  persona       visiteur simulé, Ollama local [--persona acheteuse|vendeur|prudente] [--task "…"] [--success "…"]
  tardigrade    Tardigrade, Ollama local avec vision [--model …] [--mock]
  labrats …     labrats, joué par Claude Code (commande auto interdite)
  skills        valide les SKILL.md
  verify        essais rapides de tous les outils sur des pages d'essai`;

const [command, ...rest] = process.argv.slice(2);
const args = parseArgs(rest);
const node = (file, argv, env) => run(process.execPath, [join(ROOT, "node_modules", file), ...argv], { echo: true, timeout: 900_000, env });

async function playwright(spec, extra = []) {
  const list = targets(args);
  const projects = args.project ? String(args.project).split(",").map((p) => `--project=${p}`) : [];
  return node("@playwright/test/cli.js", ["test", spec, "-c", "qa/playwright.qa.config.mjs", ...projects, ...extra], {
    QA_BASE_URL: new URL(list[0].url).origin, QA_PATHS: list.map((t) => t.path).join(","), QA_RUN_NAME: process.env.QA_RUN_NAME ?? `playwright-${spec}`,
  });
}

const commands = {
  ux: async () => (await import("./scripts/scan.mjs")).scan("ux", args),
  ui: async () => (await import("./scripts/scan.mjs")).scan("ui", args),
  synthux: async () => (await import("./scripts/audits.mjs")).synthux(args),
  pa11y: async () => (await import("./scripts/audits.mjs")).pa11y(args),
  html: async () => (await import("./scripts/audits.mjs")).html(args),
  lighthouse: async () => (await import("./scripts/audits.mjs")).lighthouse(args),
  persona: async () => (await import("./scripts/ai-users.mjs")).persona(args),
  tardigrade: async () => (await import("./scripts/ai-users.mjs")).tardigrade(args),
  labrats: async () => (await import("./scripts/ai-users.mjs")).labrats(rest),
  test: () => playwright("functional"),
  axe: () => playwright("a11y"),
  visual: () => playwright("visual", args.update ? ["--update-snapshots=all"] : []),
  components: () => node("vitest/vitest.mjs", ["run", "--config", "qa/vitest.components.config.mjs"]),
  "lint-a11y": () => node("eslint/bin/eslint.js", ["--config", "qa/eslint.a11y.config.mjs", ...(args._.length ? args._ : ["src"])]),
  help: () => console.log(HELP),
  skills: async () => (await import("./scripts/skills.mjs")).validate(),
  verify: async () => (await import("./scripts/verify.mjs")).verify(),
};

if (!commands[command]) {
  console.log(HELP);
  process.exitCode = command && command !== "help" ? 1 : 0;
} else {
  // --fixtures : vise les pages d'essai de qa/fixtures, servies le temps de la commande.
  const fixtures = args.fixtures ? await serveFixtures() : null;
  if (fixtures) args.base = fixtures.url;
  try {
    const result = await commands[command]();
    if (typeof result?.code === "number") process.exitCode = result.code;
  } catch (e) {
    console.error(`Échec : ${e.message}`);
    process.exitCode = 1;
  } finally {
    fixtures?.close();
  }
}
