// Contrôles fonctionnels de base, page par page. QA_PATHS="/,/catalogue" choisit les pages.
import { expect, test } from "@playwright/test";
import { slug } from "../lib.mjs";

for (const path of (process.env.QA_PATHS ?? "/").split(",")) {
  test(`fonctionnel ${path}`, async ({ page, request, baseURL }, info) => {
    const errors = [];
    const failed = [];
    const origin = new URL(baseURL).origin;
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("response", (r) => r.status() >= 400 && r.url().startsWith(origin) && failed.push(`${r.status()} ${r.url()}`));

    const response = await page.goto(path, { waitUntil: "load" });
    await page.waitForTimeout(500);
    await info.attach(`${slug(path)}.png`, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });

    expect.soft(response.status(), "statut de la page").toBeLessThan(400);
    expect.soft(await page.title(), "titre de la page").not.toBe("");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect.soft(overflow, "débordement horizontal en pixels").toBeLessThanOrEqual(1);

    // Lecture seule : des GET sur les liens internes, sans rien soumettre. Déconnexion et API exclues.
    const links = await page.$$eval("a[href]", (as) => [...new Set(as.map((a) => a.href.split("#")[0]))]);
    const internal = links.filter((l) => l.startsWith(origin) && !/logout|deconnexion|\/auth\/|\/api\//.test(l)).slice(0, 25);
    const broken = [];
    for (const link of internal) {
      const r = await request.get(link).catch((e) => ({ status: () => e.message }));
      if (!(r.status() < 400)) broken.push(`${r.status()} ${link}`);
    }
    expect.soft(broken, "liens internes cassés").toEqual([]);
    expect.soft(failed, "requêtes en échec").toEqual([]);
    expect.soft(errors, "erreurs JavaScript").toEqual([]);
  });
}
