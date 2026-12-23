import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // Dossier de build du banc de test (pnpm test:app).
    ".next-test/**",
    // Build de production local du garde visuel (FRIPE_DIST_DIR=.next-prod, pnpm test:visual).
    ".next-prod/**",
    // Code tiers de MediaPipe, copié par scripts/mediapipe-assets.mjs (essayage virtuel).
    "public/mediapipe/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
