import { expect, test, type Page } from "@playwright/test";
import { createConfirmedUser, PASSWORD, signIn } from "./helpers";

const SECRET = "secret-jamais-dans-l-adresse";
const SCRIPTS = /\/_next\/static\/.*\.js/;

// Toutes les adresses demandées par la page. Seul un booléen sort d'ici : jamais une adresse affichée.
function watch(page: Page) {
  const urls: string[] = [];
  page.on("request", (request) => urls.push(request.url()));
  page.on("framenavigated", (frame) => urls.push(frame.url()));
  return () => urls.some((url) => decodeURIComponent(url).includes(SECRET) || /[?&]password=/.test(url));
}

// Tout ce qu'une personne ou un gestionnaire de mots de passe peut faire : bouton, touche Entrée, envoi direct.
async function tryToSend(page: Page) {
  await page.locator("#password").fill(SECRET);
  await expect(page.locator("form:has(#password)")).toHaveAttribute("method", "post");
  const button = page.locator("form:has(#password) button[type=submit]");
  await expect(button).toBeDisabled();
  await button.click({ force: true });
  await page.locator("#password").press("Enter");
  await page.waitForTimeout(300);
  await expect(page.locator("#password")).toHaveValue(SECRET);

  const answer = page.waitForResponse((response) => response.request().isNavigationRequest());
  await page.locator("form:has(#password)").evaluate((form) => (form as HTMLFormElement).submit());
  const response = await answer;
  expect(response.request().method()).toBe("POST");
  expect(response.status()).toBeLessThan(500);
  await page.waitForLoadState("domcontentloaded");
}

for (const path of ["/fr/connexion", "/connexion", "/fr/inscription", "/inscription"]) {
  test(`${path} : envoyé avant le chargement, le mot de passe reste hors de l'adresse`, async ({ page }) => {
    const leaked = watch(page);
    await page.route(SCRIPTS, (route) => route.abort());
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await tryToSend(page);
    expect(leaked()).toBe(false);
  });
}

for (const path of ["/fr/nouveau-mot-de-passe", "/nouveau-mot-de-passe"]) {
  test(`${path} : même protection pour le nouveau mot de passe`, async ({ page }) => {
    const { email } = await createConfirmedUser("adresse");
    await signIn(page, email);
    await expect(page).toHaveURL(/\/compte$/);
    const leaked = watch(page);
    await page.route(SCRIPTS, (route) => route.abort());
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await tryToSend(page);
    expect(leaked()).toBe(false);
  });
}

test("JavaScript désactivé : rien ne part, et la page l'explique", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  const leaked = watch(page);

  for (const path of ["/fr/connexion", "/fr/inscription"]) {
    await page.goto(path);
    // getByText ignore le contenu d'un <noscript>.
    await expect(page.locator("noscript p")).toHaveText("Active JavaScript dans ton navigateur pour continuer.");
    await expect(page.locator("noscript p")).toBeVisible();
    await page.locator("#password").fill(SECRET);
    await page.locator("#password").press("Enter");
    await page.locator("form:has(#password) button[type=submit]").click({ force: true });
    await page.waitForTimeout(300);
    expect(new URL(page.url()).search).toBe("");
  }
  expect(leaked()).toBe(false);
  await context.close();
});

test("page lente : saisir trop tôt n'empêche pas de se connecter ensuite", async ({ page }) => {
  const { email } = await createConfirmedUser("lent");
  await page.route(SCRIPTS, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2500));
    await route.continue();
  });
  await page.goto("/fr/connexion", { waitUntil: "commit" });
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(PASSWORD);
  await page.locator("#password").press("Enter");
  // Le bouton s'active seul quand la page est prête ; Playwright l'attend comme le ferait une personne.
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/fr\/compte$/);
});
