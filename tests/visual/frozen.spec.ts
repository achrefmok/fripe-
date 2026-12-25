import { expect, test, type Page } from "@playwright/test";

// Les zones figées de la relecture du design : elles doivent rester identiques au pixel près.
// Référence : tests/visual/__snapshots__ (capturée en Phase 0 ; `pnpm test:visual --update-snapshots`
// seulement sur décision explicite, jamais pour faire passer une régression).

const VIEWPORTS = [
  { width: 360, height: 780 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
];
const THEMES = ["dark", "light"] as const;
// Le samedi 19 décembre 2026 à 10 h (heure de Tunis) : le salut de l'accueil et les dates restent fixes côté navigateur.
const FIXED_TIME = new Date("2026-12-19T10:00:00+01:00");

async function prepare(page: Page, theme: (typeof THEMES)[number], { welcome = false } = {}) {
  const cookies = [{ name: "fripe_decouvert", value: "1", url: "http://localhost:3200" }];
  if (!welcome) cookies.push({ name: "fripe_bienvenue", value: "1", url: "http://localhost:3200" });
  await page.context().addCookies(cookies);
  await page.addInitScript((value) => {
    localStorage.setItem("theme", value);
    // Hasard reproductible (petits décalages de la page Découvrir).
    let seed = 42;
    Math.random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }, theme);
  // Horloge simulée et arrêtée : elle n'avance que de durées fixes (voir settle), capture après capture.
  await page.clock.install({ time: FIXED_TIME });
  await page.clock.pauseAt(FIXED_TIME);
}

// Animations et transitions figées : durées nulles, elles sautent à leur état final (fill-mode compris)
// au lieu d'être retirées (une apparition « opacity 0 → 1 » reste donc visible).
const FREEZE_MOTION = `*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0s !important;
  transition-delay: 0s !important;
  scroll-behavior: auto !important;
  caret-color: transparent !important;
}`;

// Fait défiler la page pour déclencher les apparitions et les images paresseuses, en avançant l'horloge
// d'une durée fixe à chaque pas (minuteries et animations JS progressent toujours de la même façon),
// puis revient en haut et attend polices, réseau et images.
async function settle(page: Page) {
  await page.addStyleTag({ content: FREEZE_MOTION });
  await page.clock.runFor(2_000);
  const height = await page.evaluate(() => document.body.scrollHeight);
  const step = (page.viewportSize()?.height ?? 800) * 0.8;
  for (let y = 0; y < height; y += step) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.clock.runFor(400);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.clock.runFor(1_000);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
  await imagesDecoded(page);
}

// Toutes les images chargées et décodées, sans exception : une photo produit arrivée en retard ne peut plus
// être capturée à moitié (ou pas du tout) d'un passage à l'autre. Les images paresseuses jamais approchées
// (rails horizontaux) sont passées en « eager ». On recommence tant que de nouvelles images apparaissent.
async function imagesDecoded(page: Page) {
  let previous = -1;
  for (let round = 0; round < 5; round += 1) {
    const count = await page.evaluate(async () => {
      const images = [...document.images];
      for (const image of images) if (!image.complete && image.loading === "lazy") image.loading = "eager";
      await Promise.all(
        images.map((image) =>
          (image.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                image.addEventListener("load", resolve, { once: true });
                image.addEventListener("error", resolve, { once: true });
              })
          ).then(() => image.decode().catch(() => undefined)),
        ),
      );
      return images.length;
    });
    await page.waitForLoadState("networkidle");
    if (count === previous) break;
    previous = count;
  }
  await page.evaluate(() => document.fonts.ready);
  // Temps réel (pas l'horloge simulée), pour laisser le compositeur finir sa repeinte.
  await page.waitForTimeout(1_500);
}

for (const viewport of VIEWPORTS) {
  for (const theme of THEMES) {
    test.describe(`${viewport.width}px ${theme}`, () => {
      test.use({ viewport, isMobile: viewport.width < 768, hasTouch: viewport.width < 1024 });

      test(`accueil /`, async ({ page }) => {
        await prepare(page, theme);
        await page.goto("/", { waitUntil: "networkidle" });
        await settle(page);
        await expect(page).toHaveScreenshot(`home__ar__${theme}__${viewport.width}.png`, {
          fullPage: true,
          timeout: 20_000,
          // La photo de la cabine (une donnée, pas du code) alterne entre deux rééchantillonnages de Chromium :
          // elle seule est masquée ; son cadre et ses rideaux restent comparés.
          mask: [page.locator(".lx-cabin img")],
        });
      });

      test(`/decouvrir`, async ({ page }) => {
        await prepare(page, theme);
        await page.goto("/decouvrir", { waitUntil: "networkidle" });
        await settle(page);
        await expect(page).toHaveScreenshot(`decouvrir__ar__${theme}__${viewport.width}.png`, { fullPage: true, timeout: 20_000 });
      });
    });
  }
}

// La fenêtre de bienvenue, en mobile et en bureau. Elle est posée sur l'accueil (zone figée) : les coins de sa capture
// laissent voir la page derrière, qui ne doit donc jamais bouger quand une phase change une page hors zone figée.
for (const viewport of [VIEWPORTS[0], VIEWPORTS[2]]) {
  for (const theme of THEMES) {
    test(`fenêtre de bienvenue ${viewport.width}px ${theme}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: "ar-TN", timezoneId: "Africa/Tunis" });
      const page = await context.newPage();
      await prepare(page, theme, { welcome: true });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.addStyleTag({ content: FREEZE_MOTION });
      await page.clock.runFor(1_500);
      await page.waitForLoadState("networkidle");
      await imagesDecoded(page);
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveScreenshot(`bienvenue__ar__${theme}__${viewport.width}.png`);
      await context.close();
    });
  }
}
