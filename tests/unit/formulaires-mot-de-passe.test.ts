import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const folder = new URL("../../src/features/auth/components/", import.meta.url);

// Sans « method », un navigateur met les champs dans l'adresse, mot de passe compris.
describe("formulaires de compte", () => {
  it("s'envoient toujours en POST", () => {
    const forms = readdirSync(folder)
      .filter((name) => name.endsWith(".tsx"))
      .flatMap((name) => [...readFileSync(new URL(name, folder), "utf8").matchAll(/<form\b[^>]*?(?=onSubmit|>)/g)].map(([tag]) => `${name} ${tag}`));

    expect(forms.length).toBeGreaterThanOrEqual(8);
    expect(forms.filter((form) => !form.includes('method="post"'))).toEqual([]);
  });
});
