import { expect, test } from "@playwright/test";
import { enFrancais } from "./helpers";

test("l'accueil affiche le message et les actions en français", async ({ page }) => {
  await page.goto(enFrancais("/"));
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("h1#accueil-titre")).toBeVisible();
  await expect(page.getByRole("link", { name: "Bleu", exact: true })).toHaveAttribute("href", "/fr/catalogue?couleur=bleu");
  await expect(page.getByRole("heading", { level: 2, name: "À découvrir aussi" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Commencer à vendre" })).toHaveAttribute("href", "/fr/vendre");
});

test("l'arabe s'affiche en RTL, et la langue se change depuis l'en-tête", async ({ page }) => {
  await page.goto(enFrancais("/"));
  await page.getByRole("link", { name: "Passer en arabe" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.getByRole("navigation", { name: "ما لونك اليوم؟" })).toBeVisible();
});

test("le thème sombre se choisit et persiste au rechargement", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(enFrancais("/"));
  await page.getByRole("contentinfo").getByRole("button", { name: "Sombre" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("une page inconnue répond 404 avec une page FRIPE", async ({ page }) => {
  const response = await page.goto(enFrancais("/cette-page-n-existe-pas"));
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Rien sur ce cintre" })).toBeVisible();
});

test("les en-têtes de sécurité sont présents", async ({ request }) => {
  const response = await request.get("/");
  expect(response.headers()["x-frame-options"]).toBe("DENY");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response.headers()["x-powered-by"]).toBeUndefined();
});
