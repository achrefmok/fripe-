// Régression visuelle. Références créées une fois avec --update-snapshots, à relire avant de les garder.
import { expect, test } from "@playwright/test";
import { slug } from "../lib.mjs";

for (const path of (process.env.QA_PATHS ?? "/").split(",")) {
  test(`visuel ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    // Permet de vérifier que l'outil voit bien un changement (qa verify).
    if (process.env.QA_VISUAL_MUTATE === "1") await page.addStyleTag({ content: "body{background:#0a7 !important}" });
    await page.waitForTimeout(500);
    // Ce qui bouge toujours (vidéo, WebGL) est masqué.
    await expect(page).toHaveScreenshot(`${slug(path)}.png`, { mask: [page.locator("video, canvas")] });
  });
}
