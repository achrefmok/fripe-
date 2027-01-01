// Essai réel de chaque outil sur les pages de qa/fixtures : la page saine doit passer, la page cassée être signalée.
// L'application n'est jamais visitée. Trois essais à la fois ; Lighthouse seul, pour ne pas fausser ses mesures.
import { readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { ROOT, RUNS, run, save, serveFixtures } from "../lib.mjs";
import { check as checkSkills } from "./skills.mjs";

const qa = (argv, { env, timeout = 90_000 } = {}) => run(process.execPath, [join(ROOT, "qa/cli.mjs"), ...argv], { env, timeout });
const read = (path) => JSON.parse(readFileSync(join(RUNS, path), "utf8"));
const must = (ok, message) => { if (!ok) throw new Error(message); };
const files = (dir) => readdirSync(join(RUNS, dir), { recursive: true }).map(String);
const BOTH = ["--fixtures", "--paths", "/broken.html,/clean.html"];

const flat = (suites) => suites.flatMap((s) => [...(s.specs ?? []).flatMap((x) => x.tests.map((t) => ({ title: x.title, project: t.projectName, status: t.results.at(-1).status }))), ...flat(s.suites ?? [])]);

const LIGHT = {
  "Analyse UX": async () => {
    must((await qa(["ux", ...BOTH])).code === 0, "commande en échec");
    const r = read("ux-scan/results.json");
    const bad = r.find((x) => x.path === "/broken.html").findings.length, good = r.filter((x) => x.path === "/clean.html").flatMap((x) => x.findings).length;
    must(bad >= 10 && good === 0, `cassée ${bad}, saine ${good}`);
    return `${bad} défauts trouvés sur la page cassée, 0 sur la saine`;
  },
  "Analyse UI": async () => {
    must((await qa(["ui", "--fixtures", "--paths", "/messy.html,/clean.html"])).code === 0, "commande en échec");
    const r = read("ui-scan/results.json");
    must(r[0].findings.length >= 4 && r.at(-1).findings.length === 0, "écarts non repérés");
    return `${r[0].findings.length} incohérences trouvées, 0 sur la page saine`;
  },
  SynthUX: async () => {
    must((await qa(["synthux", ...BOTH])).code === 0, "commande en échec");
    const [bad, good] = read("synthux/results.json");
    must(bad.mode === "cdp-direct" && bad.axResults.score < good.axResults.score, "scores inattendus");
    return `score ${bad.axResults.score} (cassée) contre ${good.axResults.score} (saine), lecture directe par CDP`;
  },
  Pa11y: async () => {
    must((await qa(["pa11y", ...BOTH])).code === 0, "commande en échec");
    const [bad, good] = read("pa11y/results.json");
    must(bad.issues.length >= 5 && good.issues.length === 0, "résultats inattendus");
    return `${bad.issues.length} erreurs contre 0`;
  },
  "html-validate": async () => {
    must((await qa(["html", ...BOTH])).code === 0, "commande en échec");
    const [bad, good] = read("html-validate/results.json");
    must(bad.messages.length >= 4 && good.messages.length === 0, "résultats inattendus");
    return `${bad.messages.length} erreurs contre 0`;
  },
  "axe-core": async () => {
    const env = { QA_RUN_NAME: "verify-axe" };
    const r = await qa(["axe", ...BOTH, "--project", "desktop-chrome"], { env });
    const t = flat(read("verify-axe/results.json").suites);
    must(r.code === 1 && t.find((x) => x.title.includes("clean")).status === "passed" && t.find((x) => x.title.includes("broken")).status === "failed", "résultats inattendus");
    return `${read("verify-axe/axe-broken-html-desktop-chrome.json").violations.length} règles violées contre 0 bloquante`;
  },
  "Testing Library + Vitest": async () => {
    must((await qa(["components"])).code === 0, "test de composant en échec");
    return "composant Button rendu et cliqué dans jsdom";
  },
  "eslint jsx-a11y": async () => {
    must((await qa(["lint-a11y", "src/components/ui/button.tsx"])).code === 0, "composant sain refusé");
    const { ESLint } = await import("eslint");
    const [bad] = await new ESLint({ cwd: ROOT, overrideConfigFile: join(ROOT, "qa/eslint.a11y.config.mjs") }).lintText('export const Bad = () => <img src="/x.png" />;', { filePath: "qa/bad.jsx" });
    must(bad.messages.some((m) => m.ruleId === "jsx-a11y/alt-text"), "défaut non signalé");
    return "image sans texte de remplacement signalée, composant sain accepté";
  },
  "Régression visuelle": async () => {
    const base = join(RUNS, "verify-visual-baselines");
    rmSync(base, { recursive: true, force: true });
    const argv = ["visual", "--fixtures", "--paths", "/clean.html", "--project", "desktop-chrome"];
    const env = { QA_BASELINES: base, QA_RUN_NAME: "verify-visual" };
    must((await qa([...argv, "--update"], { env })).code === 0, "création de la référence en échec");
    must((await qa(argv, { env })).code === 0, "page inchangée signalée à tort");
    must((await qa(argv, { env: { ...env, QA_VISUAL_MUTATE: "1" } })).code === 1, "changement non détecté");
    const f = files("verify-visual/artifacts");
    must(f.some((x) => x.endsWith("-diff.png")) && f.some((x) => x.endsWith("trace.zip")) && f.some((x) => x.endsWith(".webm")), `preuves absentes : ${f}`);
    return "page inchangée acceptée, changement détecté ; image des écarts, trace et vidéo enregistrées";
  },
  Tardigrade: async () => {
    const r = await qa(["tardigrade", "--fixtures", "--paths", "/clean.html", "--mock"]);
    must(r.code === 0, r.output.slice(-300));
    const t = read("tardigrade/results.json");
    must(t.mock && t.status === "success" && t.findings[0]?.title === "Essai", JSON.stringify(t).slice(0, 300));
    return "navigateur, actions et notes : ok avec un faux modèle local (aucune IA)";
  },
  labrats: async () => {
    const site = await serveFixtures();
    const lab = (argv) => qa(["labrats", ...argv], { timeout: 45_000 });
    try {
      const start = await lab(["run", "start", "--url", `${site.url}/clean.html`, "--task", "Ajouter la théière au panier", "--success-text", "Article ajouté"]);
      must(start.code === 0, start.output.slice(-200));
      const session = await lab(["session", "start", "--persona", "keyboard-only"]);
      const id = /keyboard-only-[0-9a-f]+/.exec(session.output)?.[0];
      must(id, session.output.slice(-200));
      const button = /button "Ajouter au panier" \[(\w+)\]/.exec(session.output)?.[1];
      const click = await lab(["act", id, "click", String(button), "--thought", "Je clique."]);
      must(/not possible for you/i.test(click.output), `le clic aurait dû être refusé : ${click.output.slice(-200)}`);
      await lab(["act", id, "press", "Tab", "--thought", "Je cherche le bouton."]);
      await lab(["act", id, "press", "Tab", "--thought", "Voilà le bouton."]);
      const added = await lab(["act", id, "press", "Enter", "--thought", "J'ajoute."]);
      must(added.output.includes("Article ajouté"), added.output.slice(-300));
      await lab(["end", id, "--outcome", "success", "--reason", "Article ajouté au panier."]);
      must((await lab(["report", "--no-gif"])).code === 0, "rapport en échec");
      return "visiteur au clavier seul : clic refusé, tâche réussie avec Tab et Entrée, rapport produit";
    } finally { await lab(["daemon", "stop"]); site.close(); }
  },
  Compétences: async () => {
    const bad = checkSkills().filter((s) => s.problems.length);
    must(!bad.length, bad.map((b) => `${b.name} : ${b.problems}`).join(" | "));
    return "8 SKILL.md valides";
  },
};

const HEAVY = {
  "Playwright (5 profils)": async () => {
    const r = await qa(["test", ...BOTH], { env: { QA_RUN_NAME: "verify-playwright" }, timeout: 150_000 });
    const t = flat(read("verify-playwright/results.json").suites);
    const good = t.filter((x) => x.title.includes("clean") && x.status === "passed"), bad = t.filter((x) => x.title.includes("broken") && x.status === "failed");
    must(r.code === 1 && good.length === 5 && bad.length === 5, `saine ${good.length}/5, cassée ${bad.length}/5`);
    must(files("verify-playwright/html").includes("index.html"), "rapport HTML absent");
    const trace = files("verify-playwright/artifacts").find((f) => f.endsWith("trace.zip"));
    must(trace, "trace absente");
    // La visionneuse de traces doit répondre (variable d'essai de Playwright : ne pas ouvrir d'onglet).
    const viewer = run(process.execPath, [join(ROOT, "node_modules/@playwright/test/cli.js"), "show-trace", "--host", "127.0.0.1", "--port", "9777", join(RUNS, "verify-playwright/artifacts", trace)], { env: { PWTEST_UNDER_TEST: "1" }, timeout: 8000 });
    let served = false;
    for (let i = 0; i < 14 && !served; i++) { await new Promise((ok) => setTimeout(ok, 500)); served = (await fetch("http://127.0.0.1:9777/trace/index.html").catch(() => null))?.ok ?? false; }
    await viewer;
    must(served, "visionneuse de traces muette");
    return `${good.map((x) => x.project).join(", ")} : page saine acceptée, page cassée signalée ; rapport HTML présent, visionneuse de traces ouverte`;
  },
  "Visiteur Ollama": async () => {
    const r = await qa(["persona", "--fixtures", "--paths", "/clean.html", "--task", "Ajouter la théière au panier", "--success", "Article ajouté", "--steps", "5"], { timeout: 150_000 });
    must(r.code === 0, r.output.slice(-200));
    const p = read("persona/acheteuse.json");
    must(p.verified === true, `tâche non vérifiée en ${p.steps.length} étapes (${p.outcome})`);
    return `${p.model} : tâche vérifiée à l'écran en ${p.steps.length} étape(s), modèle : ${p.outcome}`;
  },
  Lighthouse: async () => {
    const r = await qa(["lighthouse", "--fixtures", "--paths", "/clean.html", "--runs", "1"], { timeout: 120_000 });
    must(r.code === 0, r.output.slice(-200));
    const [l] = read("lighthouse/results.json");
    must(Object.values(l.scores).every((s) => typeof s === "number"), JSON.stringify(l.scores));
    return `Lighthouse ${l.version} : ${JSON.stringify(l.scores)}`;
  },
};

export async function verify() {
  const results = [];
  const attempt = async ([name, job]) => {
    const start = Date.now();
    let entry;
    try { entry = { name, ok: true, detail: await job() }; } catch (e) { entry = { name, ok: false, detail: e.message }; }
    entry.seconds = Math.round((Date.now() - start) / 1000);
    results.push(entry);
    console.log(`${entry.ok ? "ok   " : "ÉCHEC"} ${name} (${entry.seconds}s) : ${entry.detail}`);
  };
  const queue = Object.entries(LIGHT);
  await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await attempt(queue.shift()); }));
  for (const job of Object.entries(HEAVY)) await attempt(job);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} réussis · ${save("verify", "results.json", { date: new Date().toISOString(), results })}`);
  return { code: failed ? 1 : 0 };
}
