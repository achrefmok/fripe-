// Outils communs de la boîte à outils QA : cible locale obligatoire, dossiers de sortie, navigateur.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../", import.meta.url));
export const RUNS = join(ROOT, "reports", "qa-runs");
export const EXTERNAL = process.env.QA_TOOLS_DIR ?? join(homedir(), ".qa-tools");
export const OLLAMA = "http://127.0.0.1:11434";
export const DEFAULT_BASE = "http://localhost:3300"; // `pnpm apercu` : données d'exemple, aucune vraie base.

const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);
export const isLocal = (url) => LOCAL.has(new URL(url).hostname);

// Jamais la production par erreur : hors de la machine, il faut le demander explicitement.
export function assertTarget(url) {
  if (!isLocal(url) && process.env.QA_ALLOW_REMOTE !== "1") {
    throw new Error(`Refus : ${url} n'est pas une adresse locale. QA_ALLOW_REMOTE=1 pour l'autoriser, avec l'accord du propriétaire.`);
  }
  return url;
}

// --base http://… --paths /,/catalogue --runs 3 --flag
export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) out._.push(argv[i]);
    else if (argv[i + 1] === undefined || argv[i + 1].startsWith("--")) out[argv[i].slice(2)] = true;
    else out[argv[i].slice(2)] = argv[++i];
  }
  return out;
}

export function targets(args) {
  const base = assertTarget(args.base ?? process.env.QA_BASE_URL ?? DEFAULT_BASE);
  const paths = String(args.paths ?? process.env.QA_PATHS ?? "/").split(",")
    .map((p) => p.trim().replace(/^[A-Z]:\/.*?\/Git(?=\/)/i, "")) // Git Bash change « /page » en « C:/Program Files/Git/page ».
    .filter(Boolean);
  return paths.map((path) => ({ path, url: new URL(path, base).href, slug: slug(path) }));
}

export const slug = (path) => path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "accueil";

export function outDir(tool) {
  const dir = join(RUNS, tool);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(RUNS, ".gitignore"), "*\n"); // Les résultats ne se commitent pas.
  return dir;
}

export function save(tool, name, data) {
  const file = join(outDir(tool), name);
  writeFileSync(file, typeof data === "string" ? data : JSON.stringify(data, null, 2));
  return file;
}

// Sans eux, « / » redirige vers /decouvrir et la fenêtre de bienvenue couvre la page.
export const VISITOR = { fripe_decouvert: "1", fripe_bienvenue: "1", fripe_mesure: "non" };
export const cookieHeader = Object.entries(VISITOR).map(([k, v]) => `${k}=${v}`).join("; ");
export const visitorCookies = (url) => Object.entries(VISITOR).map(([name, value]) => ({ name, value, url: new URL(url).origin }));

export async function chromePath() {
  const { chromium } = await import("@playwright/test");
  const path = process.env.CHROME_PATH ?? chromium.executablePath();
  if (!existsSync(path)) throw new Error("Chromium absent : pnpm exec playwright install chromium");
  return path;
}

export function run(command, args, { cwd = ROOT, env = {}, timeout = 60_000, echo = false } = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, ...env }, windowsHide: true });
    let output = "";
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeout);
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => { output += d; if (echo) process.stdout.write(d); });
    child.on("error", (e) => { output += e.message; });
    child.on("close", (code) => { clearTimeout(timer); resolve({ code: timedOut ? 124 : code, output, timedOut }); });
  });
}

// Petit serveur des pages d'essai : il sert à vérifier les outils, pas l'application.
export async function serveFixtures(port = 0) {
  const dir = join(dirname(fileURLToPath(import.meta.url)), "fixtures");
  const server = createServer(async (req, res) => {
    const path = normalize(new URL(req.url, "http://x").pathname).replace(/^[\\/]+/, "") || "clean.html";
    try {
      const body = await readFile(join(dir, path));
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/html" }).end("<!doctype html><title>404</title>");
    }
  });
  await new Promise((ok) => server.listen(port, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); server.close(); } };
}

const RANK = ["critical", "high", "medium", "low"];
export const bySeverity = (a, b) => RANK.indexOf(a.severity) - RANK.indexOf(b.severity);
export function summary(findings) {
  return Object.fromEntries(RANK.map((s) => [s, findings.filter((f) => f.severity === s).length]));
}
