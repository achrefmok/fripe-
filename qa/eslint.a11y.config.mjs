// Règles jsx-a11y strictes, en plus de celles d'eslint-config-next. Rapport seulement : `pnpm lint` ne change pas.
import jsxA11y from "eslint-plugin-jsx-a11y";
import nextTs from "eslint-config-next/typescript";

const { parser } = nextTs.find((c) => c.languageOptions?.parser).languageOptions;

const config = [
  {
    files: ["**/*.{jsx,tsx}"],
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    linterOptions: { reportUnusedDisableDirectives: "off" },
    plugins: { "jsx-a11y": jsxA11y },
    rules: jsxA11y.flatConfigs.strict.rules,
  },
];

export default config;
