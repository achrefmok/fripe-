// Captures de relecture du design (Phase 0 : AVANT ; Phase 8 : APRÈS), sur le build de production local
// et les données de démonstration (`pnpm demo:seed`). Lecture seule : rien n'est écrit en base.
//
//   node --env-file=.env.local scripts/design-review/capture.mjs [before|after] [--only=catalogue,produit-dispo]
//
// Serveur attendu : FRIPE_DIST_DIR=.next-prod pnpm exec next start -p 3200 (voir docs/design-review/baseline.md).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const BASE = process.env.REVIEW_BASE_URL ?? "http://localhost:3200";
const SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
// Lecture seule des références demo- : la table products n'est pas lisible par le rôle anonyme.
const KEY = process.env.SUPABASE_SECRET_KEY ?? "";
const PASSWORD = process.env.DEMO_PASSWORD ?? "";

if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(SUPABASE) || !/^http:\/\/localhost:/.test(BASE)) {
  throw new Error("Refus : uniquement le site et le Supabase locaux.");
}

const phase = process.argv[2] === "after" ? "after" : "before";
const only = process.argv.find((arg) => arg.startsWith("--only="))?.slice(7).split(",");
const OUT = new URL(`../../docs/design-review/${phase}/`, import.meta.url);
mkdirSync(OUT, { recursive: true });

const WIDTHS = [360, 390, 768, 1024, 1280, 1440];
const HEIGHT = { 360: 780, 390: 844, 768: 1024, 1024: 768, 1280: 800, 1440: 900 };
const THEMES = ["dark", "light"];

// Les pièces de démonstration, retrouvées par leur référence (les identifiants changent à chaque seed).
async function productId(reference) {
  const response = await fetch(`${SUPABASE}/rest/v1/products?select=id&reference=eq.${reference}`, {
    headers: { apikey: KEY },
  });
  const [row] = await response.json();
  if (!row) throw new Error(`Pièce ${reference} introuvable : lancer pnpm demo:seed.`);
  return row.id;
}

const ids = {
  available: await productId("demo-dar-1"),
  reserved: await productId("demo-sfax-5"),
  sold: await productId("demo-gafsa-7"),
  onePhoto: await productId("demo-gafsa-4"),
  noPhoto: await productId("demo-sfax-8"),
};

// [nom, chemin, compte (null | "buyer" | "empty"), action, aussi en FR ?]
const PAGES = [
  ["home", "/", null, null, false],
  ["decouvrir", "/decouvrir", null, null, false],
  ["catalogue", "/catalogue", null, null, true],
  ["catalogue-tiroir", "/catalogue", null, "drawer", false],
  ["catalogue-filtres", "/catalogue?etat=good&tri=price_asc", null, null, false],
  ["catalogue-vide", "/catalogue?q=zzzqqq", null, null, false],
  ["produit-dispo", `/produit/${ids.available}`, null, null, true],
  ["produit-reserve", `/produit/${ids.reserved}`, null, null, false],
  ["produit-vendu", `/produit/${ids.sold}`, null, null, false],
  ["produit-1photo", `/produit/${ids.onePhoto}`, null, null, false],
  ["produit-sansphoto", `/produit/${ids.noPhoto}`, null, null, false],
  ["produit-dispo-connecte", `/produit/${ids.available}`, "buyer", null, false],
  ["connexion", "/connexion", null, null, true],
  ["inscription", "/inscription", null, null, false],
  ["panier", "/panier", "buyer", null, true],
  ["panier-vide", "/panier", "empty", null, false],
  ["vide-dressing", "/vide-dressing", null, null, false],
  ["marketplace", "/marketplace", null, null, false],
].filter(([name]) => !only || only.includes(name));

const COOKIES = [
  { name: "fripe_decouvert", value: "1", url: BASE },
  { name: "fripe_bienvenue", value: "1", url: BASE },
];

const browser = await chromium.launch();

// Une session par compte, réutilisée pour toutes les tailles et tous les thèmes.
async function signIn(email) {
  if (!PASSWORD) throw new Error("DEMO_PASSWORD requis (affiché par pnpm demo:seed).");
  const context = await browser.newContext();
  await context.addCookies(COOKIES);
  const page = await context.newPage();
  await page.goto(`${BASE}/connexion`);
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(PASSWORD);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL((url) => !url.pathname.includes("connexion"), { timeout: 20_000 });
  const state = await context.storageState();
  await context.close();
  return state;
}

const needs = new Set(PAGES.map(([, , account]) => account).filter(Boolean));
const sessions = {};
if (needs.has("buyer")) sessions.buyer = await signIn("demo-client@friptex.test");
if (needs.has("empty")) sessions.empty = await signIn("demo-dressing-meriem@friptex.test");

// Fait défiler la page pour déclencher les apparitions au défilement, puis revient en haut.
async function settle(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.8) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.waitForTimeout(400);
}

// Titres de la page d'erreur (src/app/[locale]/error.tsx) : une capture qui les montre est refaite.
const ERROR_TITLES = ["ar", "fr"].map((locale) => JSON.parse(readFileSync(new URL(`../../src/messages/${locale}.json`, import.meta.url), "utf8")).errors.pageTitle);

// Une capture n'est valable que sans page d'erreur et sans image cassée.
async function problems(page) {
  return page.evaluate((titles) => {
    const found = [];
    const text = document.body.innerText;
    if (titles.some((title) => text.includes(title))) found.push("page d'erreur");
    const broken = [...document.images].filter((image) => image.currentSrc && image.complete && image.naturalWidth === 0).length;
    if (broken) found.push(`${broken} image(s) cassée(s)`);
    return found;
  }, ERROR_TITLES);
}

let shots = 0;
const failures = [];
// Débordement horizontal par capture (constat d'audit) : largeur du document au-delà de la fenêtre.
const overflow = [];

async function capture(width, theme, locale, [name, path, account, action]) {
  const file = `${name}__${locale}__${theme}__${width}.jpg`;
  let last = "";
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const context = await browser.newContext({
      viewport: { width, height: HEIGHT[width] },
      deviceScaleFactor: 1,
      isMobile: width < 768,
      hasTouch: width < 1024,
      storageState: account ? sessions[account] : undefined,
    });
    await context.addCookies(COOKIES);
    await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
    const page = await context.newPage();
    try {
      await page.goto(`${BASE}${locale === "fr" ? "/fr" : ""}${path}`, { waitUntil: "networkidle", timeout: 60_000 });
      await settle(page);
      const found = await problems(page);
      if (found.length) throw new Error(found.join(", "));
      if (action === "drawer") {
        // Un élément fixe (barre mobile, toast) peut intercepter le clic : repli sur un clic DOM.
        const button = page.locator('button[aria-controls="catalog-filters"]');
        await button.click({ timeout: 8_000 }).catch(() => button.evaluate((element) => element.click()));
        await page.waitForTimeout(400);
      }
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (extra > 0) overflow.push({ file, extraPx: extra });
      await page.screenshot({ path: fileURLToPath(new URL(file, OUT)), fullPage: action !== "drawer", type: "jpeg", quality: 70, animations: "disabled" });
      shots += 1;
      await context.close();
      return;
    } catch (error) {
      last = error.message.split("\n")[0];
      await context.close();
      await new Promise((resolve) => setTimeout(resolve, 3_000));
    }
  }
  failures.push(`${file}: ${last}`);
}

// Une capture à la fois : la base locale sature au-delà (délais d'images et de requêtes).
for (const width of WIDTHS) {
  for (const theme of THEMES) {
    for (const locale of ["ar", "fr"]) {
      for (const entry of PAGES) {
        if (locale === "fr" && !entry[4]) continue;
        await capture(width, theme, locale, entry);
      }
    }
  }
}

await browser.close();
writeFileSync(new URL("_overflow.json", OUT), `${JSON.stringify(overflow, null, 2)}\n`);
console.log(`${shots} captures dans docs/design-review/${phase}/ (${overflow.length} avec débordement horizontal)`);
if (failures.length) {
  console.log(`${failures.length} échecs :`);
  for (const failure of failures) console.log(`  ${failure}`);
  process.exitCode = 1;
}
