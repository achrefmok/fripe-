import { expect, test } from "@playwright/test";
import { enFrancais, forgetSession, admin, createAdminUser, createConfirmedUser, signIn } from "./helpers";
import { createApprovedShop, seedProduct, unique } from "./market-helpers";

test.describe("recherche de l'en-tête", () => {
  test("« Articles » ouvre les catégories, et Hommes devient « Rechercher dans Hommes »", async ({ page }) => {
    await page.goto(enFrancais("/"));
    const search = page.getByRole("banner").getByRole("search");
    await search.getByRole("button", { name: "Articles" }).click();
    const categories = search.getByRole("navigation", { name: "Catégories" });
    for (const name of ["Femmes", "Hommes", "Enfants", "Chaussures", "Sacs", "Sport", "Maison", "High-tech"]) {
      await expect(categories.getByRole("link", { name })).toBeVisible();
    }

    await categories.getByRole("link", { name: "Hommes" }).click();
    await expect(page).toHaveURL(/\/catalogue\?pour=homme$/);
    await expect(page.getByRole("heading", { level: 1, name: "Hommes" })).toBeVisible();
    await expect(categories).toHaveCount(0);

    // Le texte cherché reste dans la catégorie.
    const field = search.getByRole("combobox");
    await expect(field).toHaveAttribute("placeholder", "Rechercher dans Hommes");
    await field.fill("jean");
    await search.getByRole("button", { name: "Lancer la recherche" }).click();
    await expect(page).toHaveURL(/pour=homme/);
    await expect(page).toHaveURL(/q=jean/);
  });

  test("le premier mot change où l'on cherche, et le panneau se ferme au clavier", async ({ page }) => {
    await page.goto(enFrancais("/catalogue"));
    const search = page.getByRole("banner").getByRole("search");
    await search.getByRole("combobox").focus();
    await search.getByRole("navigation", { name: "Où chercher" }).getByRole("link", { name: "Boutiques" }).click();
    await expect(page).toHaveURL(/\/boutiques$/);
    await expect(search.getByRole("combobox")).toHaveAttribute("placeholder", "Rechercher une boutique");

    await search.getByRole("button", { name: "Boutiques" }).click();
    await expect(search.getByRole("navigation", { name: "Catégories" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(search.getByRole("navigation", { name: "Catégories" })).toHaveCount(0);
  });

  test("arabe : la recherche est en RTL et traduite", async ({ page }) => {
    await page.goto(enFrancais("/ar/catalogue"));
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    const search = page.getByRole("banner").getByRole("search");
    await search.getByRole("button", { name: "الملابس" }).click();
    await search.getByRole("link", { name: "رجال" }).click();
    await expect(search.getByRole("combobox")).toHaveAttribute("placeholder", "ابحث في رجال");
  });
});

test.describe("filtre Femme, Homme, Enfant", () => {
  test("le catalogue Mode filtre par public, les pièces mixtes allant aux adultes", async ({ page }) => {
    const shop = await createApprovedShop();
    const tag = unique("pour");
    const pieces: Record<string, string> = {};

    for (const genre of ["femme", "homme", "mixte", "enfant"]) {
      const product = await seedProduct(shop.id, { title: `Jean ${tag} ${genre}`, categorySlug: "jeans" });
      await admin.from("products").update({ attributes: { genre } }).eq("id", product.id);
      pieces[genre] = product.title!;
    }

    const expectOnly = async (visible: string[]) => {
      for (const [genre, title] of Object.entries(pieces)) {
        await expect(page.getByText(title)).toHaveCount(visible.includes(genre) ? 1 : 0);
      }
    };

    await page.goto(enFrancais(`/catalogue?q=${tag}`));
    await expectOnly(["femme", "homme", "mixte", "enfant"]);

    // Sur téléphone, « Pour qui » se choisit dans le panneau Filtres.
    const choose = async (audience: string) => {
      await page.getByRole("button", { name: /^Filtres/ }).click();
      await page.locator("#pour").selectOption({ label: audience });
      await page.locator("#catalog-filters").getByRole("button", { name: "Appliquer" }).click();
    };
    await choose("Homme");
    await expect(page).toHaveURL(/pour=homme/);
    await expectOnly(["homme", "mixte"]);

    await choose("Enfant");
    await expect(page).toHaveURL(/pour=enfant/);
    await expectOnly(["enfant"]);

    await page.goto(enFrancais(`/catalogue?q=${tag}&pour=femme`));
    await expectOnly(["femme", "mixte"]);

    // Une valeur inconnue est ignorée : tout reste affiché.
    await page.goto(enFrancais(`/catalogue?q=${tag}&pour=inconnu`));
    await expectOnly(["femme", "homme", "mixte", "enfant"]);
  });

  test("le Vide-Dressing propose le même filtre", async ({ page }) => {
    await page.goto(enFrancais("/vide-dressing?pour=femme"));
    const audience = page.getByRole("navigation", { name: "Pour qui" });
    await expect(audience.getByRole("link", { name: "Femme" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("link", { name: /Retirer le filtre/ }).filter({ hasText: "Femme" })).toBeVisible();
  });
});

test.describe("essayage sur mobile", () => {
  test("le vêtement ne recouvre plus l'écran et le bouton Fermer reste accessible", async ({ page }) => {
    const shop = await createApprovedShop();
    await seedProduct(shop.id, { title: `Haut ${unique("e")}`, categorySlug: "t-shirts" });
    await seedProduct(shop.id, { title: `Jean ${unique("e")}`, categorySlug: "jeans" });

    // En test : invisible pour un visiteur et pour un client, visible pour un administrateur.
    await page.goto(enFrancais("/tenues/nouvelle"));
    await page.getByRole("button", { name: "Au hasard" }).click();
    await expect(page.getByRole("button", { name: "Essayer la tenue" })).toHaveCount(0);
    const client = await createConfirmedUser("essai");
    await signIn(page, client.email, "/tenues/nouvelle");
    await page.getByRole("button", { name: "Au hasard" }).click();
    await expect(page.getByRole("button", { name: "Essayer la tenue" })).toHaveCount(0);
    await forgetSession(page);
    const manager = await createAdminUser();
    await signIn(page, manager.email, "/tenues/nouvelle");

    for (const size of [{ width: 320, height: 568 }, { width: 390, height: 664 }]) {
      await page.setViewportSize(size);
      await page.goto(enFrancais("/tenues/nouvelle"));
      await page.getByRole("button", { name: "Au hasard" }).click();
      await page.getByRole("button", { name: "Essayer la tenue" }).click();

      const dialog = page.getByTestId("tryon-dialog");
      await expect(dialog).toBeVisible();
      // Premier essai : on choisit le mannequin ; ensuite le choix est mémorisé (sélecteur radio).
      await dialog.getByRole("button", { name: "Femme" }).or(dialog.getByRole("radio", { name: "Femme" })).first().click();

      const box = await dialog.boundingBox();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(size.height + 1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(size.width + 1);

      const close = dialog.getByRole("button", { name: "Fermer" });
      await expect(close).toBeInViewport();

      // Le corps défile, l'en-tête et son bouton Fermer restent en place.
      await dialog.locator(".vt-dialog__body").evaluate((body) => body.scrollTo(0, body.scrollHeight));
      await expect(close).toBeInViewport();

      await close.click();
      await expect(dialog).toHaveCount(0);
    }
  });
});
