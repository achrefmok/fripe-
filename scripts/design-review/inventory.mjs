// Inventaire statique pour la relecture du design (Phase 0) : animations, dépendances des pages figées,
// couleurs et tailles de texte en dur sur les pages du périmètre. Lecture seule.
//   node scripts/design-review/inventory.mjs  →  docs/design-review/inventory.md
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SRC = join(ROOT, "src");
const rel = (file) => relative(ROOT, file).replaceAll("\\", "/");

// --- Graphe d'imports (relatifs et @/…), fichiers .ts/.tsx/.css ------------------------------------
const EXTS = ["", ".tsx", ".ts", "/index.tsx", "/index.ts"];
function resolveImport(from, spec) {
  let base;
  if (spec.startsWith("@/")) base = join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(from), spec);
  else return null;
  for (const ext of EXTS) {
    const file = base + ext;
    if (existsSync(file) && statSync(file).isFile()) return file;
  }
  return null;
}

function graph(entries) {
  const seen = new Set();
  const stack = entries.map((entry) => join(SRC, entry));
  while (stack.length) {
    const file = stack.pop();
    if (seen.has(file) || !existsSync(file)) continue;
    seen.add(file);
    if (file.endsWith(".css")) continue;
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/(?:import|export)[^"']*?from\s*["']([^"']+)["']|import\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
      const target = resolveImport(file, match[1] ?? match[2] ?? match[3]);
      if (target) stack.push(target);
    }
  }
  return seen;
}

// Le layout racine (en-tête, pied, rideau, fournisseurs) est commun à tout : compté à part.
const LAYOUT = ["app/[locale]/layout.tsx", "app/[locale]/(public)/layout.tsx"];
const FROZEN = {
  "/": ["app/[locale]/(public)/page.tsx"],
  "/decouvrir": ["app/[locale]/(landing)/decouvrir/page.tsx", "app/[locale]/(landing)/layout.tsx"],
  "welcome dialog": ["features/auth/components/welcome-dialog.tsx"],
};
const IN_SCOPE = [
  "app/[locale]/(public)/catalogue/page.tsx",
  "app/[locale]/(public)/catalogue/loading.tsx",
  "app/[locale]/(public)/produit/[productId]/page.tsx",
  "app/[locale]/(auth)/connexion/page.tsx",
  "app/[locale]/(auth)/inscription/page.tsx",
  "app/[locale]/(auth)/layout.tsx",
  "app/[locale]/(client)/(listes)/panier/page.tsx",
  "app/[locale]/(client)/layout.tsx",
  "features/dressing/components/dressing-card.tsx",
];

const layoutGraph = graph(LAYOUT);
const frozenGraphs = Object.fromEntries(Object.entries(FROZEN).map(([name, entries]) => [name, graph(entries)]));
const frozenAll = new Set(Object.values(frozenGraphs).flatMap((set) => [...set]));
const scopeGraph = graph(IN_SCOPE.filter((entry) => existsSync(join(SRC, entry))));
const sharedModules = [...scopeGraph].filter((file) => frozenAll.has(file) && !layoutGraph.has(file)).map(rel).sort();

// --- Classes CSS utilisées par chaque graphe -----------------------------------------------------
function classesOf(files) {
  const classes = new Map();
  for (const file of files) {
    if (file.endsWith(".css")) continue;
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/class(?:Name)?=\{?[`"']([^`"']+)[`"']|cn\(([^)]*)\)/g)) {
      const text = match[1] ?? match[2] ?? "";
      for (const token of text.match(/[a-z][a-z0-9]*(?:-{1,2}[a-z0-9]+)*(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?/g) ?? []) {
        if (!classes.has(token)) classes.set(token, new Set());
        classes.get(token).add(rel(file));
      }
    }
  }
  return classes;
}

// --- Lecture de globals.css : règles, @keyframes, blocs reduced-motion ------------------------------
const CSS_FILE = join(SRC, "app/globals.css");
const css = readFileSync(CSS_FILE, "utf8");
const rules = [];
const keyframes = [];
{
  const stack = [];
  let start = 0;
  let line = 1;
  let selectorLine = 1;
  let comment = false;
  for (let index = 0; index < css.length; index += 1) {
    const char = css[index];
    if (char === "\n") line += 1;
    if (comment) {
      if (char === "*" && css[index + 1] === "/") {
        comment = false;
        index += 1;
        start = index + 1;
      }
      continue;
    }
    if (char === "/" && css[index + 1] === "*") {
      comment = true;
      continue;
    }
    if (char === "{") {
      const head = css.slice(start, index).trim();
      stack.push({ head, line: selectorLine, body: index + 1 });
      start = index + 1;
    } else if (char === "}") {
      const block = stack.pop();
      if (block) {
        const context = stack.map((entry) => entry.head);
        if (block.head.startsWith("@keyframes")) keyframes.push({ name: block.head.split(/\s+/)[1], line: block.line, context });
        else if (!block.head.startsWith("@") && !context.some((entry) => entry.startsWith("@keyframes"))) {
          rules.push({ selector: block.head.replace(/\s+/g, " "), line: block.line, body: css.slice(block.body, index), context });
        }
      }
      start = index + 1;
    } else if (char === ";" && stack.length) {
      start = index + 1;
    } else if (!/\s/.test(char) && css.slice(start, index).trim() === "") {
      selectorLine = line;
    }
  }
}

const reduced = (rule) => rule.context.some((entry) => entry.includes("prefers-reduced-motion"));
const reducedSelectors = rules.filter(reduced).map((rule) => rule.selector).join(" ");
const classTokens = (selector) => new Set((selector.match(/\.([a-zA-Z_][\w-]*)/g) ?? []).map((token) => token.slice(1)));

// --- Inventaire des animations -----------------------------------------------------------------
const motionRules = rules
  .filter((rule) => !reduced(rule) && /(^|;|\s)(animation(-name)?|transition(-property)?)\s*:/.test(rule.body))
  .map((rule) => {
    const animation = rule.body.match(/animation(?:-name)?\s*:\s*([^;]+)/)?.[1]?.trim();
    const transition = rule.body.match(/transition(?:-property)?\s*:\s*([^;]+)/)?.[1]?.replace(/\s+/g, " ").trim();
    const tokens = [...classTokens(rule.selector)];
    const guarded = tokens.length > 0 && tokens.some((token) => reducedSelectors.includes(`.${token}`));
    const infinite = /infinite/.test(animation ?? "");
    return { ...rule, animation, transition, guarded, infinite };
  });

const tsxMotion = [];
function walk(directory) {
  for (const entry of readdirSync(directory)) {
    const file = join(directory, entry);
    if (statSync(file).isDirectory()) walk(file);
    else if (/\.(tsx|ts)$/.test(entry)) {
      const source = readFileSync(file, "utf8");
      const framer = /from ["']motion\/react["']|from ["']framer-motion["']/.test(source);
      const tw = (source.match(/\b(animate-[a-z-]+|transition(?:-[a-z]+)?|duration-\d+)\b/g) ?? []).length;
      const viewTransition = /startViewTransition|ViewTransition/.test(source);
      const reducedHook = /useReducedMotion|prefers-reduced-motion/.test(source);
      if (framer || tw || viewTransition) tsxMotion.push({ file: rel(file), framer, tw, viewTransition, reducedHook });
    }
  }
}
walk(SRC);

// --- Dépendances CSS des pages figées vs. périmètre ----------------------------------------------
const frozenClasses = classesOf(frozenAll);
const scopeClasses = classesOf(scopeGraph);
const cssClasses = new Set(rules.flatMap((rule) => [...classTokens(rule.selector)]));
const sharedClasses = [...scopeClasses.keys()].filter((name) => frozenClasses.has(name) && cssClasses.has(name)).sort();

// --- Valeurs en dur sur le périmètre -------------------------------------------------------------
const scopeOnlyClasses = new Set([...scopeClasses.keys()].filter((name) => cssClasses.has(name)));
const LITERAL_COLOR = /(#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\([^)]*\))/g;
const hardCoded = [];
for (const rule of rules) {
  const tokens = [...classTokens(rule.selector)];
  if (!tokens.some((token) => scopeOnlyClasses.has(token))) continue;
  for (const declaration of rule.body.split(";")) {
    const [property, ...rest] = declaration.split(":");
    const value = rest.join(":").trim();
    if (!property || !value || property.trim().startsWith("--")) continue;
    const colors = (value.replace(/var\([^)]*\)/g, "").match(LITERAL_COLOR) ?? []).length;
    const size = property.trim() === "font-size" && /\d+px/.test(value) ? value : null;
    if (colors || size) hardCoded.push({ selector: rule.selector, line: rule.line, property: property.trim(), value: value.replace(/\s+/g, " ").slice(0, 70) });
  }
}

const tsxLiterals = [];
for (const file of scopeGraph) {
  if (!/\.tsx$/.test(file) || frozenAll.has(file) && !IN_SCOPE.some((entry) => file.endsWith(entry.replaceAll("/", "\\")))) continue;
  const source = readFileSync(file, "utf8");
  const matches = source.match(/\b(?:text|bg|border|from|to|fill|stroke)-\[(?:#[0-9a-fA-F]{3,8}|\d+(?:\.\d+)?px)\]|\b(?:rounded|p[xytrbl]?|m[xytrbl]?|gap|w|h)-\[\d+(?:\.\d+)?px\]/g) ?? [];
  if (matches.length) tsxLiterals.push({ file: rel(file), count: matches.length, sample: [...new Set(matches)].slice(0, 8).join(" ") });
}
const smallText = [];
for (const file of scopeGraph) {
  if (!/\.tsx$/.test(file)) continue;
  const source = readFileSync(file, "utf8");
  const tiny = source.match(/\btext-(?:xs|\[(?:9|10|11|12)px\])\b/g) ?? [];
  if (tiny.length) smallText.push({ file: rel(file), count: tiny.length });
}

// --- Rapport ------------------------------------------------------------------------------------
const table = (head, rows) => [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n");
const esc = (text) => String(text ?? "").replaceAll("|", "\\|");

const report = `# Inventaire statique (généré)

Généré par \`node scripts/design-review/inventory.mjs\` le ${new Date().toISOString().slice(0, 10)}. Ne pas éditer à la main : relancer le script.
Source CSS : \`src/app/globals.css\` (${css.split("\n").length} lignes, ${rules.length} règles, ${keyframes.length} @keyframes).

## 1. Animations et transitions

### 1.1 @keyframes (${keyframes.length})
${table(["nom", "ligne", "contexte"], keyframes.map((entry) => [entry.name, entry.line, esc(entry.context.join(" › ") || "—")]))}

### 1.2 Règles CSS qui animent (${motionRules.length}) : ${motionRules.filter((rule) => rule.guarded).length} couvertes par un bloc \`prefers-reduced-motion\`, ${motionRules.filter((rule) => rule.infinite).length} en boucle infinie
« Couverte » : une de ses classes est reprise dans un bloc reduced-motion de globals.css (heuristique : à vérifier au cas par cas).

${table(["ligne", "sélecteur", "animation", "transition", "reduced-motion", "infinie"], motionRules.map((rule) => [rule.line, esc(rule.selector.slice(0, 70)), esc(rule.animation ?? ""), esc(rule.transition?.slice(0, 60) ?? ""), rule.guarded ? "oui" : "**non**", rule.infinite ? "**oui**" : ""]))}

### 1.3 Mouvement dans les composants (${tsxMotion.length} fichiers)
${table(["fichier", "motion (lib)", "classes Tailwind de mouvement", "View Transitions", "reduced-motion géré dans le fichier"], tsxMotion.sort((a, b) => a.file.localeCompare(b.file)).map((entry) => [entry.file, entry.framer ? "oui" : "", entry.tw || "", entry.viewTransition ? "oui" : "", entry.reducedHook ? "oui" : ""]))}

## 2. Carte des dépendances : pages figées vs. périmètre

Graphe d'imports statique (relatifs et \`@/\`). Le layout racine (${layoutGraph.size} modules : en-tête, pied, rideau, fournisseurs) est commun à toutes les pages et n'est pas répété.

${table(["page figée", "modules (hors layout)"], Object.entries(frozenGraphs).map(([name, set]) => [name, [...set].filter((file) => !layoutGraph.has(file)).length]))}

La fenêtre de bienvenue est montée par le layout racine : ses modules (dont \`features/auth/components/auth-forms.tsx\` pour \`GoogleButton\`) sont comptés dans le layout. ${[...layoutGraph].some((file) => file.endsWith("auth-forms.tsx")) ? "**auth-forms.tsx fait partie du layout : toute retouche des formulaires d'auth peut toucher la fenêtre de bienvenue.**" : ""}

### 2.1 Modules partagés entre pages figées et périmètre (${sharedModules.length}) : toute modification touche les pages figées
${sharedModules.map((file) => `- \`${file}\``).join("\n")}

### 2.2 Classes de globals.css utilisées à la fois par les pages figées et par le périmètre (${sharedClasses.length})
${sharedClasses.map((name) => `\`${name}\``).join(", ")}

## 3. Valeurs en dur sur le périmètre

### 3.1 Dans globals.css : règles des classes du périmètre avec couleur littérale ou font-size en px (${hardCoded.length})
${table(["ligne", "sélecteur", "propriété", "valeur"], hardCoded.map((entry) => [entry.line, esc(entry.selector.slice(0, 60)), entry.property, esc(entry.value)]))}

### 3.2 Valeurs arbitraires Tailwind dans les composants du périmètre
${table(["fichier", "nb", "exemples"], tsxLiterals.map((entry) => [entry.file, entry.count, esc(entry.sample)]))}

### 3.3 Texte sous 13px (\`text-xs\` = 12px, \`text-[9–12px]\`) dans le périmètre
${table(["fichier", "occurrences"], smallText.map((entry) => [entry.file, entry.count]))}
`;

writeFileSync(join(ROOT, "docs/design-review/inventory.md"), report);
console.log(`inventory.md : ${keyframes.length} keyframes, ${motionRules.length} règles animées, ${sharedModules.length} modules et ${sharedClasses.length} classes partagés avec les pages figées, ${hardCoded.length} valeurs CSS en dur.`);
