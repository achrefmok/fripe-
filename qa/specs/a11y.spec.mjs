// axe-core, WCAG 2.0 à 2.2 AA. Échoue sur les violations critiques et sérieuses ; tout est joint au rapport.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { save, slug } from "../lib.mjs";

for (const path of (process.env.QA_PATHS ?? "/").split(",")) {
  test(`accessibilité ${path}`, async ({ page }, info) => {
    await page.goto(path, { waitUntil: "load" });
    await page.waitForTimeout(500);
    const { violations, incomplete } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze();
    const report = { path, project: info.project.name, violations, incomplete: incomplete.map(({ id, help, nodes }) => ({ id, help, nodes: nodes.length })) };
    const file = save(process.env.QA_RUN_NAME ?? "axe", `axe-${slug(path)}-${info.project.name}.json`, report);
    await info.attach("axe.json", { path: file, contentType: "application/json" });
    const blocking = violations.filter((v) => ["critical", "serious"].includes(v.impact)).map((v) => `${v.impact} ${v.id} ×${v.nodes.length} : ${v.nodes[0].target}`);
    expect(blocking).toEqual([]);
  });
}
