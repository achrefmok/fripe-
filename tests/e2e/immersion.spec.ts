import { expect, test } from "@playwright/test";
import { enFrancais } from "./helpers";
import { createApprovedShop, seedProduct, unique } from "./market-helpers";

// L'accueil : la penderie des couleurs, les dernières pièces, vendre, les boutiques, puis le reste du site.
test.describe("accueil", () => {
  test.beforeAll(async () => {
    const shop = await createApprovedShop();
    for (const color of ["bleue", "rouge", "verte", "noire"]) await seedProduct(shop.id, { title: `Robe ${color} ${unique("x")}` });
  });

  test("la penderie se voit sans défiler, puis une pièce s'ouvre", async ({ page }) => {
    // Page statique revalidée chaque minute : la première visite peut précéder les pièces du test.
    await expect(async () => {
      await page.goto(enFrancais("/"));
      expect(await page.getByRole("main").locator(".luxe-card").count()).toBeGreaterThan(0);
      expect(await page.locator(".fx-penderie__band").count()).toBeGreaterThanOrEqual(4);
    }).toPass({ timeout: 90_000, intervals: [3000] });

    const last = await page.getByRole("main").getByRole("link", { name: "Rouge", exact: true }).boundingBox();
    expect(last!.y + last!.height).toBeLessThan(page.viewportSize()!.height);

    await page.getByRole("main").locator(".luxe-card__media").first().click();
    await expect(page).toHaveURL(/\/fr\/(produit|annonce)\//);
  });

  test("une couleur ouvre les pièces de cette couleur, et le filtre se retire", async ({ page }) => {
    await page.goto(enFrancais("/"));
    await page.getByRole("main").getByRole("link", { name: "Vert", exact: true }).click();
    await expect(page).toHaveURL(/\/catalogue\?couleur=vert/);
    await expect(page.getByRole("heading", { level: 1, name: "En vert" })).toBeVisible();
    await expect(page.locator(".luxe-card").filter({ hasText: "Robe verte" }).first()).toBeVisible();
    await expect(page.locator(".luxe-card").filter({ hasText: /Robe (bleue|rouge|noire)/ })).toHaveCount(0);

    await page.getByRole("button", { name: /^Filtres/ }).click();
    await expect(page.getByLabel("Couleur")).toHaveValue("vert");
    await page.getByRole("navigation", { name: "Filtres rapides" }).getByRole("link", { name: "Tout", exact: true }).click();
    await expect(page).not.toHaveURL(/couleur=/);
  });

  test("en arabe, le titre de l'accueil part de la droite", async ({ page }) => {
    await page.goto(enFrancais("/ar"));
    const title = await page.locator("#accueil-titre").boundingBox();
    expect(title!.x + title!.width).toBeGreaterThan(page.viewportSize()!.width * 0.6);
  });

  test("la vente s'ouvre depuis l'accueil", async ({ page }) => {
    await page.goto(enFrancais("/"));
    await page.getByRole("main").getByRole("link", { name: "Commencer à vendre" }).click();
    await expect(page).toHaveURL(/\/fr\/vendre$/);
  });
});

test("une catégorie inconnue reste un catalogue ordinaire", async ({ page }) => {
  await page.goto(enFrancais("/catalogue?categorie=inconnue"));
  await expect(page.getByRole("heading", { level: 1, name: "Tous les articles" })).toBeVisible();
});
