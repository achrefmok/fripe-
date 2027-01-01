// Configuration des audits QA. Elle ne remplace pas playwright.config.ts, réservé à `pnpm test:e2e`
// et à sa pile de test isolée. Le serveur visé doit déjà tourner (`pnpm apercu`).
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";
import { DEFAULT_BASE, RUNS, assertTarget, outDir, visitorCookies } from "./lib.mjs";

const baseURL = assertTarget(process.env.QA_BASE_URL ?? DEFAULT_BASE);
const name = process.env.QA_RUN_NAME ?? "playwright";
const out = outDir(name);
const cookies = visitorCookies(baseURL).map(({ name, value }) => ({
  name, value, domain: new URL(baseURL).hostname, path: "/", expires: -1, httpOnly: false, secure: false, sameSite: "Lax",
}));

export default defineConfig({
  testDir: "./specs",
  testMatch: "**/*.spec.mjs",
  outputDir: join(out, "artifacts"),
  // Peu de navigateurs à la fois : le serveur de développement et la mémoire du poste suivent mal au-delà.
  workers: Number(process.env.QA_WORKERS ?? 2),
  fullyParallel: true,
  timeout: 60_000,
  expect: { timeout: 10_000, toHaveScreenshot: { animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.01 } },
  snapshotPathTemplate: join(process.env.QA_BASELINES ?? join(RUNS, "..", "..", "qa", "visual-baselines"), "{projectName}", "{arg}{ext}"),
  reporter: [["list"], ["html", { outputFolder: join(out, "html"), open: "never" }], ["json", { outputFile: join(out, "results.json") }]],
  use: {
    baseURL,
    actionTimeout: 15_000,
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "retain-on-failure",
    storageState: { cookies, origins: [] },
  },
  projects: [
    { name: "desktop-chrome", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
    { name: "mobile-safari", use: { ...devices["iPhone 14"] } },
  ],
});
