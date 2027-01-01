import { expect, test } from "@playwright/test";
import { enFrancais, forgetSession, admin, createAdminUser, createConfirmedUser, signIn } from "./helpers";
import { createApprovedShop, PNG, productStatus, seedProduct, unique, resetDeliveryGrid, setDeliveryGrid } from "./market-helpers";

test("favoris : ajout, liste, compteur de popularité, retrait", async ({ page }) => {
  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id, { title: `Aimee ${unique("f")}` });
  const client = await createConfirmedUser("favori");

  await signIn(page, client.email, `/produit/${product.id}`);
  await page.getByRole("button", { name: "Ajouter aux favoris" }).click();
  await expect(page.getByRole("button", { name: "Retirer des favoris" })).toBeVisible();

  const { data } = await admin.from("products").select("favorite_count").eq("id", product.id).single();
  expect(data?.favorite_count).toBe(1);

  await page.goto(enFrancais("/compte/favoris"));
  await expect(page.getByRole("link", { name: new RegExp(product.title!) }).first()).toBeVisible();

  await page.goto(enFrancais(`/produit/${product.id}`));
  await page.getByRole("button", { name: "Retirer des favoris" }).click();
  await expect(page.getByRole("button", { name: "Ajouter aux favoris" })).toBeVisible();

  await page.goto(enFrancais("/compte/favoris"));
  await expect(page.getByRole("heading", { name: "Aucun favori" })).toBeVisible();
});

test("partage : le lien est copié quand le partage natif est absent", async ({ page, context }) => {
  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id);

  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
  });

  await page.goto(enFrancais(`/produit/${product.id}`));
  await page.getByRole("button", { name: "Partager" }).click();
  await expect(page.getByText("Lien copié")).toBeVisible();
});

test("panier : retrait d'une pièce et pièce devenue indisponible", async ({ page }) => {
  const shop = await createApprovedShop();
  const kept = await seedProduct(shop.id, { title: `Gardee ${unique("g")}` });
  const removed = await seedProduct(shop.id, { title: `Retiree ${unique("r")}` });
  const client = await createConfirmedUser("panier");

  await admin.from("cart_items").insert([
    { user_id: client.id, product_id: kept.id },
    { user_id: client.id, product_id: removed.id },
  ]);

  await signIn(page, client.email, "/panier");
  await page.getByRole("listitem").filter({ hasText: removed.title! }).getByRole("button", { name: "Retirer" }).click();
  await expect(page.getByText(removed.title!)).toHaveCount(0);

  await admin.from("products").update({ status: "sold" }).eq("id", kept.id);
  await page.reload();
  await expect(page.getByText("Plus disponible")).toBeVisible();
  await expect(page.getByRole("link", { name: "Passer la commande" })).toHaveCount(0);
});

test("frais de livraison : le tarif fixé par FRIPE s'applique à la commande", async ({ page }) => {
  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id, { price: 30000 });
  const client = await createConfirmedUser("frais");
  await setDeliveryGrid(8000, { tunis: 5500 });

  // Les frais de livraison ne sont visibles que par l'admin : la boutique ne les voit plus.
  await signIn(page, shop.owner.email, `/vendeur/boutique/${shop.id}/reglages`);
  await expect(page.getByRole("heading", { name: "Frais de livraison" })).toHaveCount(0);
  await forgetSession(page);

  await admin.from("cart_items").insert({ user_id: client.id, product_id: product.id });
  await signIn(page, client.email, "/commande");
  await page.getByLabel("Téléphone").fill("22123456");
  await page.getByLabel("Gouvernorat").selectOption({ label: "Tunis" });
  await page.getByLabel("Ville").selectOption({ label: "La Marsa" });
  await page.getByLabel("Rue, numéro, immeuble").fill("12 rue de la Fripe");
  await expect(page.getByText("35,500 DT", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Confirmer la commande" }).click();
  await expect(page.getByRole("heading", { name: "Commande envoyée" })).toBeVisible();

  const { data } = await admin.from("orders").select("delivery_fee_millimes, total_millimes").eq("client_id", client.id).single();
  expect(data).toEqual({ delivery_fee_millimes: 5500, total_millimes: 35500 });
  await resetDeliveryGrid();
});

test("annulation par le vendeur, et retrait en boutique sans expédition", async ({ page }) => {
  const shop = await createApprovedShop();
  const cancelled = await seedProduct(shop.id);
  const collected = await seedProduct(shop.id);
  const client = await createConfirmedUser("vendeur-annule");

  const place = async (productId: string) => {
    await admin.from("cart_items").insert({ user_id: client.id, product_id: productId });
    await signIn(page, client.email, "/commande");
    await page.getByLabel("Téléphone").fill("22123456");
    await page.getByLabel("Retrait en boutique").check();
    await page.getByRole("button", { name: "Confirmer la commande" }).click();
    await expect(page.getByRole("heading", { name: "Commande envoyée" })).toBeVisible();
    await forgetSession(page);

    const { data } = await admin
      .from("order_items")
      .select("order_id")
      .eq("product_id", productId)
      .single();

    return data!.order_id;
  };

  const first = await place(cancelled.id);
  const second = await place(collected.id);

  await signIn(page, shop.owner.email, `/vendeur/boutique/${shop.id}/commandes/${first}`);
  await page.getByRole("button", { name: "Annuler la commande" }).click();
  await page.getByLabel("Motif").fill("Pièce abîmée");
  await page.getByRole("dialog").getByRole("button", { name: "Confirmer" }).click();
  await expect(page.getByText("Annulée", { exact: true })).toBeVisible();
  expect(await productStatus(cancelled.id)).toBe("available");

  await page.goto(enFrancais(`/vendeur/boutique/${shop.id}/commandes/${second}`));
  await page.getByRole("button", { name: "Confirmer", exact: true }).click();
  await expect(page.getByText("Confirmée", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Lancer la préparation" }).click();
  await expect(page.getByText("En préparation", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Marquer expédiée" })).toHaveCount(0);
  await page.getByRole("button", { name: "Marquer livrée" }).click();
  await expect(page.getByText("Livrée", { exact: true })).toBeVisible();

  await page.goto(enFrancais(`/vendeur/boutique/${shop.id}`));
  await expect(page.getByRole("link", { name: "Livré 30 DT" })).toBeVisible();
});

test("annulation par l'administrateur", async ({ page }) => {
  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id);
  const client = await createConfirmedUser("admin-annule");
  const manager = await createAdminUser();

  await admin.from("cart_items").insert({ user_id: client.id, product_id: product.id });
  await signIn(page, client.email, "/commande");
  await page.getByLabel("Téléphone").fill("22123456");
  await page.getByLabel("Retrait en boutique").check();
  await page.getByRole("button", { name: "Confirmer la commande" }).click();
  await expect(page.getByRole("heading", { name: "Commande envoyée" })).toBeVisible();
  await forgetSession(page);

  await signIn(page, manager.email, "/admin/commandes?statut=pending");
  await page.getByRole("listitem").filter({ hasText: shop.name }).getByRole("button", { name: "Annuler la commande" }).click();
  await page.getByLabel("Motif de l'annulation").fill("Fraude suspectée");
  await page.getByRole("dialog").getByRole("button", { name: "Confirmer" }).click();
  await expect(page.getByText("Commande annulée")).toBeVisible();
  expect(await productStatus(product.id)).toBe("available");
});

test("vendeur : réservation libérée, vente en magasin, remise en rayon", async ({ page }) => {
  const shop = await createApprovedShop();
  const reserved = await seedProduct(shop.id, { title: `Bloquee ${unique("b")}` });
  const instore = await seedProduct(shop.id, { title: `Magasin ${unique("m")}` });
  const client = await createConfirmedUser("libere");

  await signIn(page, client.email, `/produit/${reserved.id}`);
  await page.getByRole("button", { name: "Réserver" }).click();
  await expect(page.getByText("Réservée pour toi jusqu'à")).toBeVisible();
  await forgetSession(page);

  await signIn(page, shop.owner.email, `/vendeur/boutique/${shop.id}/commandes`);
  await expect(page.getByText(reserved.title!)).toBeVisible();
  await page.getByRole("button", { name: "Libérer" }).click();
  await expect(page.getByText(reserved.title!)).toHaveCount(0);
  expect(await productStatus(reserved.id)).toBe("available");

  await page.goto(enFrancais(`/vendeur/boutique/${shop.id}/produits`));
  const row = page.getByRole("listitem").filter({ hasText: instore.title! });
  await row.getByRole("button", { name: "Vendue en magasin" }).click();
  await expect(row).toHaveCount(0);
  expect(await productStatus(instore.id)).toBe("sold");

  // Vendue, la pièce passe dans l'historique, d'où on peut la remettre en vente.
  await page.goto(enFrancais(`/vendeur/boutique/${shop.id}/produits?onglet=history`));
  await row.getByRole("button", { name: "Remettre en rayon" }).click();
  await expect(row).toHaveCount(0);
  expect(await productStatus(instore.id)).toBe("available");
});

test("vendeur : mes articles, suppression vers l'historique, restauration et photo", async ({ page }) => {
  const shop = await createApprovedShop();
  const { data: draft } = await admin
    .from("products")
    .insert({ shop_id: shop.id, reference: "BROUILLON-1", title: "Brouillon à supprimer" })
    .select("id")
    .single();
  const online = await seedProduct(shop.id, { title: `En vente ${unique("v")}` });

  // Deux onglets seulement ; brouillons et pièces en ligne sont ensemble.
  await signIn(page, shop.owner.email, `/vendeur/boutique/${shop.id}/produits`);
  for (const name of ["Brouillons", "En ligne", "Archivés"]) {
    await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0);
  }
  await expect(page.getByRole("link", { name: "Historique", exact: true })).toBeVisible();
  const draftRow = page.getByRole("listitem").filter({ hasText: "Brouillon à supprimer" });
  await expect(draftRow).toContainText("Brouillon");
  await expect(page.getByRole("listitem").filter({ hasText: online.title! })).toContainText("En ligne");

  // Modifier ouvre la fiche, où l'on peut aussi gérer les photos.
  await draftRow.getByRole("link", { name: "Modifier" }).click();
  await expect(page).toHaveURL(new RegExp(`/produits/${draft!.id}$`));
  await page.waitForLoadState("networkidle");
  await page.locator('input[type="file"]:not([capture])').first().setInputFiles({ name: "a.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByRole("button", { name: "Supprimer la photo" })).toHaveCount(1);
  await page.getByRole("button", { name: "Supprimer la photo" }).click();
  await expect(page.getByRole("button", { name: "Supprimer la photo" })).toHaveCount(0);

  // Supprimer : confirmation, puis la pièce passe dans l'historique (archivée, pas effacée).
  await page.goto(enFrancais(`/vendeur/boutique/${shop.id}/produits`));
  page.once("dialog", (dialog) => dialog.accept());
  await draftRow.getByRole("button", { name: /Supprimer/ }).click();
  await expect(draftRow).toHaveCount(0);
  await expect
    .poll(async () => (await admin.from("products").select("publication_status").eq("id", draft!.id).single()).data?.publication_status)
    .toBe("archived");

  await page.getByRole("link", { name: "Historique", exact: true }).click();
  await expect(draftRow).toContainText("Supprimé");
  await draftRow.getByRole("button", { name: "Remettre dans mes articles" }).click();
  await expect(draftRow).toHaveCount(0);
  await expect
    .poll(async () => (await admin.from("products").select("publication_status").eq("id", draft!.id).single()).data?.publication_status)
    .toBe("draft");
});

test("responsive : aucune page ne déborde en largeur sur téléphone", async ({ page }) => {
  test.setTimeout(180_000);
  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id, { title: `Pièce au titre vraiment très long ${unique("l")} `.repeat(2).trim().slice(0, 100) });
  const reserved = await seedProduct(shop.id, { title: `Réservée ${unique("r")}` });
  const client = await createConfirmedUser("large");

  await admin.from("reservations").insert({
    product_id: reserved.id,
    shop_id: shop.id,
    client_id: client.id,
    expires_at: new Date(Date.now() + 3_600_000).toISOString(),
  });
  await admin.from("products").update({ status: "reserved" }).eq("id", reserved.id);

  const expectNoOverflow = async (paths: string[]) => {
    for (const path of paths) {
      await page.goto(enFrancais(path), { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect.soft(overflow, path).toBeLessThanOrEqual(0);
    }
  };

  const publicPaths = ["/", "/catalogue", "/boutiques", `/boutique/${shop.slug}`, `/produit/${product.id}`];
  const base = `/vendeur/boutique/${shop.id}`;
  const sellerPaths = [
    base,
    `${base}/produits?onglet=published`,
    `${base}/produits/nouveau`,
    `${base}/commandes`,
    `${base}/demandes`,
    `${base}/reglages`,
  ];

  await expectNoOverflow(publicPaths);
  await expectNoOverflow(publicPaths.map((path) => `/ar${path === "/" ? "" : path}`));

  await signIn(page, shop.owner.email);
  await expectNoOverflow(sellerPaths);
  await expectNoOverflow(sellerPaths.map((path) => `/ar${path}`));
  await forgetSession(page);

  await admin.from("cart_items").insert({ user_id: client.id, product_id: product.id });
  await signIn(page, client.email);
  const clientPaths = ["/compte", "/panier", "/commande", "/compte/reservations", "/compte/commandes", "/compte/favoris", "/compte/demandes"];
  await expectNoOverflow(clientPaths);
  await expectNoOverflow(clientPaths.map((path) => `/ar${path}`));
  await forgetSession(page);

  const manager = await createAdminUser();
  await signIn(page, manager.email);
  await expectNoOverflow(["/admin", "/admin/boutiques", "/admin/produits", "/admin/commandes", "/admin/utilisateurs", "/admin/audit"]);
});

test("états : aucune donnée de la boutique suspendue n'est publique", async ({ page }) => {
  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id, { title: `Suspendue ${unique("s")}` });

  await admin.from("shops").update({ status: "suspended" }).eq("id", shop.id);

  await page.goto(enFrancais(`/produit/${product.id}`));
  await expect(page.getByRole("heading", { name: "Rien sur ce cintre" })).toBeVisible();

  await page.goto(enFrancais(`/catalogue?q=${encodeURIComponent(product.title!)}`));
  await expect(page.getByRole("heading", { name: "Rien ne correspond" })).toBeVisible();
});

test("accueil : les sections affichent le vrai catalogue après mise à jour du cache", async ({ page, request }) => {
  test.setTimeout(150_000);

  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id, { title: `Accueil ${unique("h")}` });
  await admin.from("favorites").insert({
    user_id: (await createConfirmedUser("aime")).id,
    product_id: product.id,
  });

  // Page statique revalidée toutes les 60 secondes : la première visite déclenche la régénération.
  await expect
    .poll(
      async () => {
        await request.get(enFrancais("/"));
        await new Promise((resolve) => setTimeout(resolve, 3000));
        return (await (await request.get(enFrancais("/"))).text()).includes(product.title!);
      },
      { timeout: 90_000, intervals: [2000] },
    )
    .toBe(true);

  await page.goto(enFrancais("/"));
  await expect(page.getByRole("heading", { name: "Dernières arrivées" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Boutiques", exact: true })).toBeVisible();
  await expect(page.locator("h1#accueil-titre")).toBeVisible();
});
