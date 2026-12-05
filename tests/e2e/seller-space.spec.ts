import { expect, test, type Page } from "@playwright/test";
import { admin, createAdminUser, createConfirmedUser, signIn } from "./helpers";
import { clientFor, createApprovedShop, PNG, seedProduct } from "./market-helpers";

const sections = (page: Page) => page.getByRole("navigation", { name: "Sections de la boutique" });

test("espace vendeur : barre du bas, accueil essentiel, boutique et compte", async ({ page }) => {
  const shop = await createApprovedShop();
  await signIn(page, shop.owner.email, `/vendeur/boutique/${shop.id}`);

  // Cinq destinations, sans LIVE pour une boutique non autorisée.
  for (const name of ["Accueil", "Articles", "Commandes", "Vidéos", "Boutique"]) {
    await expect(sections(page).getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(sections(page).getByRole("link", { name: "LIVE" })).toHaveCount(0);
  await expect(sections(page).getByRole("link", { name: "Accueil", exact: true })).toHaveAttribute("aria-current", "page");

  // La barre est en bas de l'écran sur téléphone.
  const bar = await sections(page).boundingBox();
  const viewport = page.viewportSize()!;
  expect(bar!.y + bar!.height).toBeGreaterThan(viewport.height - 40);

  // Accueil : deux gestes principaux, pas de LIVE, et les messages à portée de main.
  await expect(page.getByRole("link", { name: /Ajouter un article/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Créer une vidéo/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Lancer un LIVE/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Messages", exact: true })).toHaveAttribute("href", /\/messages$/);

  await sections(page).getByRole("link", { name: "Articles", exact: true }).click();
  await expect(page).toHaveURL(/\/produits$/);
  await expect(page.getByRole("navigation", { name: "Articles" }).getByRole("link", { name: "Collections" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Publication rapide" })).toBeVisible();

  // « Boutique » : infos, page publique et compte.
  await sections(page).getByRole("link", { name: "Boutique", exact: true }).click();
  await expect(page).toHaveURL(/\/reglages$/);
  await expect(page.getByRole("link", { name: "Mon compte" })).toHaveAttribute("href", /\/compte$/);
  await page.getByRole("link", { name: "Voir ma boutique" }).click();
  await expect(page).toHaveURL(new RegExp(`/boutique/${shop.slug}$`));
});

test("ajout d'article : photos obligatoires, l'essentiel d'abord, aperçu", async ({ page }) => {
  const shop = await createApprovedShop();
  // Trois pièces en ligne dans la catégorie : le prix habituel peut être proposé.
  for (const price of [20000, 30000, 40000]) await seedProduct(shop.id, { price, categorySlug: "baskets" });

  await signIn(page, shop.owner.email, `/vendeur/boutique/${shop.id}/produits/nouveau`);

  // Page de travail : la barre du bas s'efface.
  await expect(sections(page)).toBeHidden();

  // Chaussures : des pointures, pas de tailles de vêtement.
  await page.getByRole("radiogroup", { name: "Catégorie · Mode" }).getByText("Chaussures", { exact: true }).click();
  await expect(page.getByRole("radiogroup", { name: "Pointures" })).toBeVisible();
  await expect(page.getByRole("radiogroup", { name: "Tailles" })).toHaveCount(0);
  await page.getByRole("radiogroup", { name: "Pointures" }).getByText("42", { exact: true }).click();
  await expect(page.locator("#size")).toHaveValue("42");

  // Prix habituel tiré des pièces en ligne de la sous-catégorie.
  await page.getByRole("radiogroup", { name: "Précise" }).getByText("Baskets", { exact: true }).click();
  const hint = page.getByRole("button", { name: /Prix habituel ici/ });
  await expect(hint).toBeVisible();
  await hint.click();
  await expect(page.getByLabel("Prix (DT)")).not.toHaveValue("");

  // Trois états proposés, les autres à un geste.
  const condition = page.getByRole("radiogroup", { name: "État" });
  await expect(condition.getByText("Comme neuf")).toHaveCount(0);
  await condition.getByRole("button", { name: "Plus d'états" }).click();
  await expect(condition.getByText("Comme neuf")).toBeVisible();
  await condition.getByText("Très bon état", { exact: true }).click();

  // Les détails secondaires sont repliés : marque et titre proposé.
  await page.getByText("Plus de détails", { exact: true }).click();
  await page.getByRole("radiogroup", { name: "Marques suggérées" }).getByText("Nike", { exact: true }).click();
  await page.getByRole("button", { name: /Titre proposé : Baskets Nike/ }).click();
  await expect(page.getByLabel("Nom de l'article")).toHaveValue("Baskets Nike");

  // L'aperçu suit la saisie.
  const preview = page.getByRole("region", { name: "Aperçu" });
  await expect(preview).toContainText("Baskets Nike");
  await expect(preview).toContainText("42");

  // Sans photo, rien ne part : le formulaire le dit et garde la saisie.
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("Ajoute au moins une photo de l'article.")).toBeVisible();
  await expect(page.getByLabel("Nom de l'article")).toHaveValue("Baskets Nike");

  // Avec une photo : le brouillon est créé, la fiche s'ouvre.
  await page.locator('input[type="file"]:not([capture])').first().setInputFiles({ name: "piece.png", mimeType: "image/png", buffer: PNG });
  await page.getByRole("button", { name: /Enregistrer avec 1 photo/ }).click();
  await expect(page).toHaveURL(/\/produits\/[0-9a-f-]{36}$/);
});

test("commandes : une carte par commande, et l'action suivante dessus", async ({ page }) => {
  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id, { title: "Veste en jean" });
  const client = await createConfirmedUser("acheteuse", "Salma Client");
  const supabase = await clientFor(client.email);
  const order = await supabase.rpc("place_order", {
    p_product_ids: [product.id],
    p_pickup_shop_ids: [shop.id],
    p_recipient_name: "Salma Client",
    p_phone: "+21622123456",
    p_governorate_id: 0,
    p_city_id: 0,
    p_address_line: "",
  });
  expect(order.error).toBeNull();

  await signIn(page, shop.owner.email, `/vendeur/boutique/${shop.id}`);

  // L'accueil signale la commande à confirmer, et le compteur s'affiche sur « Commandes ».
  await expect(page.getByRole("link", { name: /1 commande à confirmer/ })).toBeVisible();

  await sections(page).getByRole("link", { name: /Commandes/ }).click();
  const card = page.getByRole("article").filter({ hasText: "Salma Client" });
  await expect(card).toContainText("Veste en jean");
  await expect(card).toContainText("En attente");
  await card.getByRole("button", { name: "Confirmer" }).click();
  await expect(card).toContainText("Confirmée");
  await expect(card.getByRole("button", { name: "Lancer la préparation" })).toBeVisible();
});

test("LIVE : refusé sans autorisation, même par l'API ; ouvert puis retiré par l'administration", async ({ page, browser }) => {
  const shop = await createApprovedShop();
  const product = await seedProduct(shop.id, { title: "Pull du Live" });
  const seller = await clientFor(shop.owner.email);

  // Sans autorisation : rien dans l'interface…
  await signIn(page, shop.owner.email, `/vendeur/boutique/${shop.id}/lives`);
  await expect(page.getByText("Le LIVE n'est pas activé pour ta boutique")).toBeVisible();
  await expect(page.getByText("Lancer un LIVE")).toHaveCount(0);

  // … et un appel direct à la base est refusé.
  const direct = await seller.rpc("save_live", {
    p_live_id: null as unknown as string,
    p_shop_id: shop.id,
    p_title: "Live pirate",
    p_description: "",
    p_scheduled_at: null as unknown as string,
    p_product_ids: [product.id],
    p_cover_product_id: null as unknown as string,
  });
  expect(direct.error?.message).toBe("live_not_allowed");

  // La boutique ne peut pas s'autoriser elle-même.
  await seller.from("shops").update({ live_enabled: true } as never).eq("id", shop.id);
  const { data: unchanged } = await admin.from("shops").select("live_enabled").eq("id", shop.id).single();
  expect(unchanged?.live_enabled).toBe(false);

  // L'administration active l'accès depuis la liste des boutiques.
  const manager = await createAdminUser();
  const adminContext = await browser.newContext({ baseURL: "http://localhost:3100", locale: "fr-FR" });
  const adminPage = await adminContext.newPage();
  await signIn(adminPage, manager.email, "/admin/boutiques");
  const toggle = adminPage.getByRole("switch", { name: `Accès au LIVE de ${shop.name}` });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");

  // La boutique voit le LIVE et en crée un.
  await page.goto(`/vendeur/boutique/${shop.id}`);
  await expect(sections(page).getByRole("link", { name: "LIVE" })).toBeVisible();
  await page.getByRole("link", { name: /Lancer un LIVE/ }).click();
  await expect(page).toHaveURL(/\/lives$/);
  await page.getByLabel("Titre").fill("Arrivage du samedi");
  await page.getByText("Pull du Live", { exact: true }).click();
  await page.getByRole("button", { name: "Enregistrer le Live" }).click();
  await expect(page).toHaveURL(/\/lives\/[0-9a-f-]{36}$/);

  // Retrait : effet immédiat, côté interface comme côté base.
  adminPage.once("dialog", (dialog) => dialog.accept());
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");

  const { data: lives } = await admin.from("lives").select("id").eq("shop_id", shop.id);
  const start = await seller.rpc("start_live", { p_live_id: lives![0].id });
  expect(start.error?.message).toBe("live_not_allowed");

  await page.goto(`/vendeur/boutique/${shop.id}/lives/${lives![0].id}`);
  await expect(page).toHaveURL(/\/lives$/);
  await expect(page.getByText("Le LIVE n'est pas activé pour ta boutique")).toBeVisible();
  await expect(sections(page).getByRole("link", { name: "LIVE" })).toHaveCount(0);
  await adminContext.close();
});

test("arabe : navigation vendeur de droite à gauche et formulaire d'article", async ({ page }) => {
  const shop = await createApprovedShop();
  await signIn(page, shop.owner.email, `/ar/vendeur/boutique/${shop.id}`);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const nav = page.getByRole("navigation", { name: "أقسام المحل" });
  for (const name of ["الرئيسية", "المنتجات", "الطلبات", "الفيديوهات", "المحل"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: /إضافة منتج/ }).first()).toBeVisible();

  await page.goto(`/ar/vendeur/boutique/${shop.id}/produits/nouveau`);
  await page.getByRole("radiogroup", { name: "الصنف · الموضة" }).getByText("ملابس سفلية", { exact: true }).click();
  await expect(page.getByRole("radiogroup", { name: "المقاسات" })).toBeVisible();
  await page.getByText("تفاصيل أكثر", { exact: true }).click();
  await expect(page.getByRole("radiogroup", { name: "الألوان" }).getByText("أزرق", { exact: true })).toBeVisible();
});
