import { expect, test, type Page } from "@playwright/test";
import { admin, createAdminUser, createConfirmedUser, enFrancais, signIn } from "./helpers";
import { createApprovedShop, seedProduct, unique } from "./market-helpers";

const IMAGE = "public/visuals/decouvrir/sac-rose.jpg";

test("publicités : l'administration publie, met en pause et supprime une annonce de l'accueil", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const boss = await createAdminUser();
  const title = `Offre ${unique("pub")}`;
  await signIn(page, boss.email, "/admin/publicites");
  await expect(page.getByRole("heading", { level: 1, name: "Publicités" })).toBeVisible();

  await page.getByRole("button", { name: "Nouvelle publicité" }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel("Annonceur").fill("Marque Test");
  await form.getByLabel("Titre en français").fill(title);
  await form.getByLabel("Titre en arabe").fill("عرض");
  await form.getByLabel("Lien").fill("javascript:alert(1)");
  await form.getByLabel("Image").setInputFiles(IMAGE);
  await form.getByRole("button", { name: "Enregistrer" }).click();
  await expect(form.getByText("Indique une page du site", { exact: false })).toBeVisible();
  // L'erreur ne vide pas le formulaire.
  await expect(form.getByLabel("Titre en français")).toHaveValue(title);
  await form.getByLabel("Lien").fill("/boutiques");
  await form.getByRole("button", { name: "Enregistrer" }).click();
  await expect(form).toHaveCount(0);

  const row = page.getByRole("listitem").filter({ hasText: title });
  await expect(row.getByText("En ligne")).toBeVisible();

  // Vu par un visiteur : l'annonce, son étiquette « Sponsorisé » et son lien.
  const visitor = await (await browser.newContext()).newPage();
  const ads = visitor.getByRole("region", { name: "Sponsorisé" });
  const seen = async (count: number) =>
    expect(async () => {
      await visitor.goto(enFrancais("/"));
      await expect(ads.getByRole("link").filter({ hasText: title })).toHaveCount(count, { timeout: 2000 });
    }).toPass({ timeout: 15_000 });
  await seen(1);
  await expect(ads.getByRole("link").filter({ hasText: title })).toHaveAttribute("href", "/fr/boutiques");

  await row.getByRole("button", { name: "Mettre en pause" }).click();
  await expect(row.getByText("En pause")).toBeVisible();
  await seen(0);

  const { data } = await admin.from("sponsored_ads").select("image_path").eq("title_fr", title).single();
  await row.getByRole("button", { name: "Supprimer" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Supprimer" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(row).toHaveCount(0);
  const { data: left } = await admin.storage.from("sponsored-ads").list("", { search: data!.image_path });
  expect(left).toEqual([]);
  await visitor.context().close();
});

test("panier : il s'ouvre dans un panneau, et seul « Passer la commande » change de page", async ({ page }) => {
  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id);
  const client = await createConfirmedUser("panneau");
  await signIn(page, client.email);
  await page.goto(enFrancais(`/produit/${product.id}`));
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await expect(page.getByRole("main").getByRole("button", { name: "Voir le panier" })).toBeVisible();

  await page.goto(enFrancais("/catalogue"));
  await page.getByRole("banner").getByRole("link", { name: /^Panier/ }).click();
  const panel = page.getByRole("dialog", { name: "Mon panier" });
  await expect(panel.getByText(product.title!)).toBeVisible();
  await expect(page).toHaveURL(/\/fr\/catalogue$/);

  await panel.getByRole("button", { name: `Retirer : ${product.title}` }).click();
  await expect(panel.getByText("Ton panier est vide")).toBeVisible();
  await panel.getByRole("button", { name: "Annuler" }).click();
  await expect(panel.getByText(product.title!)).toBeVisible();

  await panel.getByRole("button", { name: "Fermer" }).click();
  await expect(panel).toHaveCount(0);
  await expect(page).toHaveURL(/\/fr\/catalogue$/);

  await page.getByRole("banner").getByRole("link", { name: /^Panier/ }).click();
  await panel.getByRole("link", { name: "Passer la commande" }).click();
  await expect(page).toHaveURL(/\/fr\/commande$/);
  await expect(panel).toHaveCount(0);
});

test("panier sans compte : le panneau propose de se connecter et garde la page", async ({ page }) => {
  await page.goto(enFrancais("/catalogue"));
  await page.getByRole("banner").getByRole("link", { name: /^Panier/ }).click();
  await expect(page.getByRole("dialog").getByRole("link", { name: "Se connecter" })).toHaveAttribute("href", "/fr/connexion?next=%2Fcatalogue");
});

// Un onglet de test ne peut pas passer en mode « application installée » : on active la règle elle-même.
const installed = (page: Page) =>
  page.evaluate(() => {
    let found = 0;
    for (const sheet of document.styleSheets) {
      for (const rule of sheet.cssRules) {
        if (!(rule instanceof CSSMediaRule) || rule.media.mediaText !== "(display-mode: standalone)") continue;
        rule.media.mediaText = "all";
        found += 1;
      }
    }
    return found;
  });

test("application installée : pas de pied de page, mais l'aide et les réglages restent accessibles", async ({ page }) => {
  await page.goto(enFrancais("/"));
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expect(page.getByRole("link", { name: /^Aide et réglages/ })).toBeHidden();
  expect(await installed(page)).toBeGreaterThan(0);
  await expect(page.getByRole("contentinfo")).toBeHidden();
  await expect(page.getByRole("link", { name: /^Aide et réglages/ })).toHaveAttribute("href", "/fr/support");

  await page.goto(enFrancais("/support"));
  await installed(page);
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Mentions légales" })).toBeVisible();
  await expect(main.getByRole("button", { name: "Gérer mes cookies" })).toBeVisible();
  await expect(main.getByRole("button", { name: "Sombre" })).toBeVisible();
});
