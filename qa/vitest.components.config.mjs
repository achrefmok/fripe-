// Tests de composants (Testing Library + jsdom), à part des tests unitaires de vitest.config.mts.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  root: fileURLToPath(new URL("../", import.meta.url)),
  resolve: { alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) } },
  test: { include: ["qa/components/**/*.test.jsx"], environment: "jsdom" },
});
