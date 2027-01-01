// Visiteurs simulés sans API payante : un modèle Ollama local, Tardigrade, ou labrats.
import { chromium, devices } from "@playwright/test";
import { existsSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { EXTERNAL, OLLAMA, ROOT, isLocal, outDir, run, save, targets, visitorCookies } from "../lib.mjs";

export async function models() {
  const res = await fetch(`${OLLAMA}/api/tags`, { signal: AbortSignal.timeout(5000) }).catch(() => null);
  if (!res?.ok) throw new Error("Ollama ne répond pas : lancer `ollama serve` dans un autre terminal.");
  return (await res.json()).models;
}

export const PERSONAS = {
  acheteuse: "Amira, 24 ans, étudiante, sur téléphone. Petit budget, pressée, lit peu.",
  vendeur: "Sami, 41 ans, tient une friperie. Peu à l'aise avec le numérique, craint de se tromper.",
  prudente: "Leïla, 58 ans, première visite. Cherche des preuves de confiance avant d'acheter.",
};

const SCHEMA = {
  type: "object",
  properties: {
    pensee: { type: "string" }, action: { type: "string", enum: ["click", "type", "scroll", "back", "finish", "give_up"] },
    ref: { type: "integer" }, texte: { type: "string" }, gene: { type: "string" },
  },
  required: ["pensee", "action", "ref"],
};

function perceive() {
  let n = 0;
  const items = [];
  document.querySelectorAll("[data-qa-ref]").forEach((e) => e.removeAttribute("data-qa-ref"));
  for (const e of document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,[role=button]")) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || getComputedStyle(e).visibility === "hidden") continue;
    if (++n > 35) break;
    e.setAttribute("data-qa-ref", n);
    items.push(`[${n}] ${e.tagName.toLowerCase()} "${(e.getAttribute("aria-label") || e.innerText || e.placeholder || "").trim().replace(/\s+/g, " ").slice(0, 50)}"`);
  }
  return { items, text: document.body.innerText.replace(/\s+/g, " ").slice(0, 900), title: document.title };
}

export async function persona(args) {
  const [target] = targets(args);
  if (!isLocal(target.url)) throw new Error("Visiteur simulé : adresses locales uniquement, il clique et remplit des champs.");
  const model = args.model ?? "qwen3:1.7b";
  if (!(await models()).some((m) => m.name === model)) throw new Error(`Modèle ${model} absent d'Ollama.`);
  const id = args.persona ?? "acheteuse";
  if (!PERSONAS[id]) throw new Error(`Persona inconnu : ${id}. Choix : ${Object.keys(PERSONAS).join(", ")}`);
  const task = args.task ?? "Trouver un article qui te plaît et l'ajouter au panier.";
  const maxSteps = Number(args.steps ?? 8);
  const deadline = Date.now() + Number(args.seconds ?? 60) * 1000;
  const dir = outDir("persona");
  const browser = await chromium.launch();
  const steps = [];
  let outcome = "budget_epuise";
  try {
    const context = await browser.newContext(devices["Pixel 7"]);
    await context.addCookies(visitorCookies(target.url));
    // Il n'écrit nulle part hors de cette machine.
    await context.route("**/*", (route) => (isLocal(route.request().url()) || route.request().method() === "GET" ? route.continue() : route.abort()));
    const page = await context.newPage();
    await page.goto(target.url, { waitUntil: "load", timeout: 60_000 });
    for (let i = 1; i <= maxSteps && Date.now() < deadline; i++) {
      await page.waitForTimeout(400);
      const view = await page.evaluate(perceive);
      const screenshot = join(dir, `${id}-${String(i).padStart(2, "0")}.png`);
      await page.screenshot({ path: screenshot });
      const res = await fetch(`${OLLAMA}/api/chat`, {
        method: "POST", signal: AbortSignal.timeout(90_000),
        body: JSON.stringify({
          model, stream: false, think: false, format: SCHEMA, options: { temperature: 0.2, seed: 7, num_predict: 220 },
          messages: [
            { role: "system", content: `Tu joues un visiteur de site : ${PERSONAS[id]} Tu ne vois que ce qui est donné. Une action à la fois, en JSON. "ref" : le numéro entre crochets de l'élément visé (0 si aucun). Pour "type", mets le texte dans "texte". "gene" : ce qui te gêne à l'écran, sinon vide. "finish" seulement si l'écran prouve que la tâche est faite.` },
            { role: "user", content: `Tâche : ${task}\nPage : ${view.title} (${new URL(page.url()).pathname})\nTexte visible : ${view.text}\nÉléments :\n${view.items.join("\n")}\nDéjà fait : ${steps.map((s) => `${s.action} ${s.label ?? ""} → ${s.result}`).join(" ; ") || "rien"}\nNe répète pas une action déjà réussie.` },
          ],
        }),
      });
      if (!res.ok) throw new Error(`Ollama : ${res.status} ${await res.text()}`);
      let move;
      try { move = JSON.parse((await res.json()).message.content); } catch { steps.push({ step: i, action: "invalide", result: "réponse illisible du modèle", screenshot }); continue; }
      const step = { step: i, url: page.url(), ...move, label: view.items[move.ref - 1], screenshot, result: "ok" };
      steps.push(step);
      console.log(`${i}. ${move.action} ${step.label ?? ""} · ${move.pensee}`);
      if (move.action === "finish" || move.action === "give_up") { outcome = move.action === "finish" ? "dit_avoir_fini" : "abandon"; break; }
      try {
        const el = page.locator(`[data-qa-ref="${move.ref}"]`);
        if (move.action === "click") await el.click({ timeout: 4000 });
        else if (move.action === "type") await el.fill(move.texte ?? "", { timeout: 4000 });
        else if (move.action === "scroll") await page.mouse.wheel(0, 600);
        else await page.goBack({ timeout: 5000 });
      } catch (e) { step.result = `échec : ${e.message.split("\n")[0]}`; }
      // Tâche visiblement faite : inutile de continuer, même si le modèle ne s'en rend pas compte.
      if (args.success && (await page.locator("body").innerText()).includes(args.success)) { outcome = "reussi"; break; }
    }
    // Le modèle peut se tromper sur sa réussite : seul ce texte à l'écran fait foi.
    await page.waitForTimeout(400);
    const verified = args.success ? (await page.locator("body").innerText()).includes(args.success) : null;
    const report = { model, persona: id, task, url: target.url, outcome, verified, steps };
    console.log(`Issue : ${outcome} · vérifiée à l'écran : ${verified ?? "non demandé (--success \"texte\")"}\nDétail : ${save("persona", `${id}.json`, report)}`);
    return report;
  } finally { await browser.close(); }
}

// Faux modèle au format OpenAI : vérifie Tardigrade de bout en bout (navigateur, actions, notes) sans aucune IA.
// Son propre mode MOCK_LLM est cassé en amont : sa réponse factice ne passe plus sa validation.
async function scriptedModel() {
  const moves = [
    { type: "scroll", deltaX: 0, deltaY: 200, reasoning: "Essai du défilement" },
    { type: "terminate", status: "success", summary: "Essai terminé" },
  ];
  let calls = 0;
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => { body += d; });
    req.on("end", () => {
      const user = JSON.stringify(JSON.parse(body).messages.at(-1).content);
      const answer = user.includes("Session summary:")
        ? { summary: "Évaluation factice", completed: true, findings: [{ category: "task", title: "Essai", description: "Note factice", severity: "info", score: 1, maxScore: 1, evidence: [{ type: "screenshot", frameIndex: 0, explanation: "Essai" }] }] }
        : moves[Math.min(calls++, moves.length - 1)];
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ id: "x", object: "chat.completion", choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: JSON.stringify(answer) } }], usage: { total_tokens: 1 } }));
    });
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${server.address().port}/v1`, close: () => { server.closeAllConnections(); server.close(); } };
}

export async function tardigrade(args) {
  const [target] = targets(args);
  if (!isLocal(target.url)) throw new Error("Tardigrade : adresses locales uniquement.");
  const cwd = join(EXTERNAL, "tardigrade/packages/backend");
  if (!existsSync(cwd)) throw new Error("Tardigrade absent : voir docs/qa-toolkit/INSTALLATION.md");
  const model = args.model ?? "qwen3-vl:2b";
  if (!args.mock) {
    const found = (await models()).find((m) => m.name === model);
    if (!found?.capabilities?.includes("vision")) throw new Error(`Tardigrade lit des captures d'écran : il lui faut un modèle avec vision. ${model} n'est pas disponible (ollama pull ${model}).`);
  }
  const stub = args.mock ? await scriptedModel() : null;
  const res = await run(process.execPath, [join(EXTERNAL, "tardigrade/node_modules/tsx/dist/cli.mjs"), join(ROOT, "qa/scripts/tardigrade-run.mjs"), target.url, args.task ?? "Trouver un article et l'ajouter au panier.", String(args.steps ?? 10), String(args.seconds ?? 300)], {
    cwd, echo: Boolean(args.verbose), timeout: (Number(args.seconds ?? 300) + 120) * 1000,
    env: {
      // Sans ces réglages, Tardigrade appellerait Cerebras en ligne. Profil à part : aucun réglage personnel relu.
      LLM_BASE_URL: stub?.url ?? `${OLLAMA}/v1`, LLM_API_KEY: "ollama-local", LLM_MODEL: model, LLM_PROVIDER: "custom", LLM_IMAGE_MODE: "minimal",
      CEREBRAS_API_KEY: "", USERPROFILE: outDir("tardigrade"), HOME: outDir("tardigrade"),
      PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH ?? join(process.env.LOCALAPPDATA ?? "", "ms-playwright"),
    },
  });
  stub?.close();
  if (res.code !== 0) throw new Error(`Tardigrade : code ${res.code}\n${res.output.slice(-600)}`);
  const line = res.output.split("\n").find((l) => l.startsWith("QA_RESULT "));
  if (!line) throw new Error(`Tardigrade n'a rendu aucun résultat.\n${res.output.slice(-600)}`);
  const report = { mock: Boolean(args.mock), model: args.mock ? "aucun (réponses écrites d'avance)" : model, ...JSON.parse(line.slice(10)) };
  console.log(`Parcours : ${report.status} · tâche faite selon le modèle : ${report.completed}\n${report.summary}`);
  for (const f of report.findings) console.log(`  [${f.severity}] ${f.title} (${f.score}/${f.max_score})`);
  console.log(`Détail : ${save("tardigrade", "results.json", report)}`);
  return res;
}

// labrats impose de vraies limites (clavier seul, lecteur d'écran…). Claude Code joue le visiteur, sans clé API.
export async function labrats(argv, options = {}) {
  if (argv[0] === "auto") throw new Error("`labrats auto` passe par l'API payante d'Anthropic : interdit ici.");
  const i = argv.indexOf("--url");
  if (i >= 0 && !isLocal(argv[i + 1])) throw new Error("labrats : adresses locales uniquement.");
  const cli = join(EXTERNAL, "npm/node_modules/labrats/dist/cli.js");
  if (!existsSync(cli)) throw new Error("labrats absent : voir docs/qa-toolkit/INSTALLATION.md");
  return run(process.execPath, [cli, ...argv], { cwd: outDir("labrats"), echo: true, timeout: 120_000, env: { ANTHROPIC_API_KEY: "" }, ...options });
}
