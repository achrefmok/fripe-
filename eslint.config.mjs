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
    ".next-prod/**",
    // Compétences et outils installés à côté du projet, pas du code de l'application.
    ".agents/**",
    ".claude/**",
    // Code tiers de MediaPipe, copié par scripts/mediapipe-assets.mjs (essayage virtuel).
    "public/mediapipe/**",
    // Résultats de la boîte à outils QA (pnpm qa).
    "reports/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
