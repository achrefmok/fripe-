import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Garde visuelle des zones figées (accueil, Découvrir, fenêtre de bienvenue) pendant la relecture du design.
// Base locale + données de démonstration uniquement : `pnpm demo:seed`, puis `pnpm test:visual`.
// Voir docs/design-review/baseline.md (procédure, limites, re-capture de la référence).
if (existsSync(".env.local") && !process.env.NEXT_PUBLIC_SUPABASE_URL) process.loadEnvFile(".env.local");
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
if (!/^http:\/\/(127\.0\.0\.1|localhost):54321$/.test(supabase)) {
  throw new Error("Refus : la garde visuelle tourne sur le Supabase local (127.0.0.1:54321) avec pnpm demo:seed.");
}

const PORT = 3200;

export default defineConfig({
  testDir: "tests/visual",
  // Contenu ISR stabilisé avant la première capture (voir tests/visual/warmup.ts).
  globalSetup: "./tests/visual/warmup.ts",
  snapshotPathTemplate: "{testDir}/__snapshots__/{arg}{ext}",
  // Un seul navigateur : en parallèle, le Supabase local dépasse ses délais (57014) et les pages ISR
  // (revalidate = 60) se régénèrent à moitié, ce qui change la capture.
  workers: 1,
  timeout: 90_000,
  reporter: [["list"]],
  expect: {
    // Zéro pixel de différence : la moindre retouche des pages figées doit faire échouer la garde.
    toHaveScreenshot: { maxDiffPixels: 0, threshold: 0, animations: "disabled", caret: "hide", scale: "css" },
  },
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "ar-TN",
    timezoneId: "Africa/Tunis",
    deviceScaleFactor: 1,
    // Tramée logicielle, sur un seul fil, sans anticrénelage sous-pixel : même image d'une passe à l'autre.
    launchOptions: {
      args: [
        "--disable-gpu",
        "--disable-gpu-rasterization",
        "--disable-partial-raster",
        "--disable-threaded-animation",
        "--disable-threaded-scrolling",
        "--disable-checker-imaging",
        "--disable-lcd-text",
        "--disable-skia-runtime-opts",
        "--font-render-hinting=none",
        "--force-color-profile=srgb",
        "--num-raster-threads=1",
      ],
    },
  },
  // Le build de production séparé (.next-prod), à côté de `pnpm dev` : `FRIPE_DIST_DIR=.next-prod pnpm exec next build`.
  webServer: {
    command: `pnpm exec next start -p ${PORT}`,
    env: { FRIPE_DIST_DIR: ".next-prod" },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
