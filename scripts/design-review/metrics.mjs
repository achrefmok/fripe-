// Mesures de référence de la relecture du design, sur le build de production local (port 3200) :
//  1. JS transféré (compressé) par page, à froid, en mobile (Playwright + protocole DevTools) ;
//  2. Lighthouse mobile (3 passages, médiane) sur /catalogue et une fiche pièce.
// Lighthouse passe par npx (version figée), sans l'ajouter aux dépendances du projet.
//   node --env-file=.env.local scripts/design-review/metrics.mjs  →  JSON sur la sortie standard
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.REVIEW_BASE_URL ?? "http://localhost:3200";
const SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.SUPABASE_SECRET_KEY ?? "";
const PASSWORD = process.env.DEMO_PASSWORD ?? "";
const OUT = process.env.METRICS_TMP ?? join(process.env.TEMP ?? "/tmp", "friptex-metrics");
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(SUPABASE) || !/^http:\/\/localhost:/.test(BASE)) throw new Error("Refus : local uniquement.");
mkdirSync(OUT, { recursive: true });

const response = await fetch(`${SUPABASE}/rest/v1/products?select=id&reference=eq.demo-dar-1`, { headers: { apikey: KEY } });
const [{ id: productId }] = await response.json();
const ROUTES = { "/": "/", "/decouvrir": "/decouvrir", "/catalogue": "/catalogue", "/produit/[id]": `/produit/${productId}`, "/connexion": "/connexion", "/inscription": "/inscription", "/panier (connecté)": "/panier" };
const COOKIES = [
  { name: "fripe_decouvert", value: "1", url: BASE },
  { name: "fripe_bienvenue", value: "1", url: BASE },
];

const browser = await chromium.launch();

async function session() {
  const context = await browser.newContext();
  await context.addCookies(COOKIES);
  const page = await context.newPage();
  await page.goto(`${BASE}/connexion`);
  await page.locator("#email").fill("demo-client@friptex.test");
  await page.locator("#password").fill(PASSWORD);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL((url) => !url.pathname.includes("connexion"));
  const state = await context.storageState();
  await context.close();
  return state;
}
const buyer = PASSWORD ? await session() : undefined;

const js = {};
for (const [name, path] of Object.entries(ROUTES)) {
  if (name.includes("connecté") && !buyer) continue;
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: name.includes("connecté") ? buyer : undefined });
  await context.addCookies(COOKIES);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  const scripts = new Map();
  cdp.on("Network.responseReceived", (event) => {
    if (event.type === "Script") scripts.set(event.requestId, 0);
  });
  cdp.on("Network.loadingFinished", (event) => {
    if (scripts.has(event.requestId)) scripts.set(event.requestId, event.encodedDataLength);
  });
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1_000);
  const bytes = [...scripts.values()].reduce((sum, value) => sum + value, 0);
  js[name] = { files: scripts.size, kb: Math.round(bytes / 102.4) / 10 };
  await context.close();
}
// Performance de laboratoire (remplace la catégorie Performance de Lighthouse, dont l'enregistrement de trace
// échoue sur ce poste : NO_NAVSTART avec Lighthouse 12 et 13, Chromium et Edge). Mobile 390 px, processeur
// ralenti 4×, réseau « 4G lente » simulé, cache vide ; 3 passages, médiane.
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const PAGES = { "/catalogue": "/catalogue", "/produit/[id]": `/produit/${productId}` };

async function labRun(path) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await context.addCookies(COOKIES);
  await context.addInitScript(() => {
    window.__lab = { lcp: 0, cls: 0, longTasks: [] };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__lab.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__lab.cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__lab.longTasks.push([entry.startTime, entry.duration]);
    }).observe({ type: "longtask", buffered: true });
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto(`${BASE}${path}`, { waitUntil: "load", timeout: 120_000 });
  await page.waitForTimeout(5_000);
  const result = await page.evaluate(() => {
    const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
    const tbt = window.__lab.longTasks.filter(([start]) => start >= fcp).reduce((sum, [, duration]) => sum + Math.max(0, duration - 50), 0);
    const navigation = performance.getEntriesByType("navigation")[0];
    return { fcp: Math.round(fcp), lcp: Math.round(window.__lab.lcp), cls: Number(window.__lab.cls.toFixed(3)), tbt: Math.round(tbt), load: Math.round(navigation.loadEventEnd) };
  });
  await context.close();
  return result;
}

const lab = {};
for (const [name, path] of Object.entries(PAGES)) {
  const runs = [];
  for (let run = 0; run < 3; run += 1) runs.push(await labRun(path));
  lab[name] = Object.fromEntries(Object.keys(runs[0]).map((key) => [key, median(runs.map((entry) => entry[key]))]));
}
await browser.close();

// Lighthouse : catégorie Accessibilité seulement (elle ne dépend pas de la trace), mobile par défaut.
const CHROME = chromium.executablePath();
const HEADERS = join(OUT, "headers.json");
writeFileSync(HEADERS, JSON.stringify({ Cookie: "fripe_decouvert=1; fripe_bienvenue=1" }));
const accessibility = {};
for (const [name, path] of Object.entries(PAGES)) {
  const file = join(OUT, `lh-${name.replace(/\W+/g, "_")}.json`);
  rmSync(file, { force: true });
  // Sous Windows, Lighthouse sort souvent en erreur en nettoyant son profil temporaire alors que le rapport est écrit.
  try {
    execFileSync(
      process.platform === "win32" ? "npx.cmd" : "npx",
      ["-y", "lighthouse@13.9.1", `${BASE}${path}`, "--quiet", "--output=json", `--output-path=${file}`, "--only-categories=accessibility", `--chrome-path=${CHROME}`, "--chrome-flags=--headless=new", `--extra-headers=${HEADERS}`],
      { stdio: "ignore", shell: process.platform === "win32" },
    );
  } catch (error) {
    if (!existsSync(file)) throw error;
  }
  const report = JSON.parse(readFileSync(file, "utf8"));
  const failing = Object.values(report.audits).filter((audit) => audit.score === 0 && audit.scoreDisplayMode === "binary").map((audit) => audit.id);
  accessibility[name] = { score: Math.round(report.categories.accessibility.score * 100), failing };
}

console.log(JSON.stringify({ date: new Date().toISOString(), js, lab, accessibility }, null, 2));
