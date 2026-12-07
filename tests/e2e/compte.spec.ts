import { expect, test } from "@playwright/test";
import { createConfirmedUser, signIn } from "./helpers";
import { createApprovedShop } from "./market-helpers";

const HIDDEN = ["Mes réservations", "Mes demandes", "Échanges", "Drop Alert"];

test("compte client : sections claires, publication directe, outils en test masqués", async ({ page }) => {
  const client = await createConfirmedUser("compte");
  await signIn(page, client.email, "/compte");

  for (const name of ["Vendre", "Mes achats et mon suivi", "Mon compte"]) {
    await expect(page.getByRole("heading", { name })).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: /Outils administrateur/ })).toHaveCount(0);
  for (const name of HIDDEN) {
    await expect(page.getByRole("link", { name: new RegExp(name) })).toHaveCount(0);
  }

  await expect(page.getByRole("link", { name: /Publier dans la Marketplace/ })).toHaveAttribute("href", /rubrique=marketplace$/);
  await expect(page.getByRole("link", { name: /Publier au Vide-Dressing/ })).toHaveAttribute("href", /rubrique=vide_dressing$/);

  // Pas encore vendeur : pas de carte « Espace vendeur », seulement l'ouverture d'une boutique.
  await expect(page.getByRole("link", { name: /Espace vendeur/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Ouvrir une boutique/ })).toHaveAttribute("href", /\/vendeur$/);
});

test("compte vendeur : la carte « Espace vendeur » apparaît", async ({ page }) => {
  const shop = await createApprovedShop();
  await signIn(page, shop.owner.email, "/compte");
  await expect(page.getByRole("link", { name: /Espace vendeur/ })).toHaveAttribute("href", /\/vendeur$/);
  await expect(page.getByRole("link", { name: /Ouvrir une boutique/ })).toHaveCount(0);
});
