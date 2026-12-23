// Planches contact des captures (Phase 0 et 8) : pour chaque page et langue, une ligne par thème,
// une colonne par largeur, le haut de page (premier écran et demi) à la même échelle.
//   node scripts/design-review/contact-sheet.mjs [before|after]  →  docs/design-review/<phase>/_sheets/
import { mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const phase = process.argv[2] === "after" ? "after" : "before";
const DIR = fileURLToPath(new URL(`../../docs/design-review/${phase}/`, import.meta.url));
const OUT = `${DIR}_sheets/`;
mkdirSync(OUT, { recursive: true });

const WIDTHS = [360, 390, 768, 1024, 1280, 1440];
const THEMES = ["dark", "light"];
const CELL_W = 300;
const CELL_H = 460;
const LABEL = 28;

const files = readdirSync(DIR).filter((file) => file.endsWith(".jpg"));
const groups = new Map();
for (const file of files) {
  const [page, locale] = file.split("__");
  const key = `${page}__${locale}`;
  if (!groups.has(key)) groups.set(key, new Set());
  groups.get(key).add(file);
}

for (const [key, set] of groups) {
  const composites = [];
  for (const [row, theme] of THEMES.entries()) {
    for (const [column, width] of WIDTHS.entries()) {
      const file = `${key}__${theme}__${width}.jpg`;
      if (!set.has(file)) continue;
      const image = sharp(`${DIR}${file}`);
      const { height } = await image.metadata();
      // Le haut de page sur 1,5 écran, ramené à la largeur de la cellule.
      const viewport = { 360: 780, 390: 844, 768: 1024, 1024: 768, 1280: 800, 1440: 900 }[width];
      const crop = await sharp(`${DIR}${file}`)
        .extract({ left: 0, top: 0, width, height: Math.min(height, Math.round(viewport * 1.5)) })
        .resize({ width: CELL_W, height: CELL_H, fit: "contain", position: "top", background: "#777" })
        .toBuffer();
      const label = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${CELL_W}" height="${LABEL}"><text x="8" y="19" font-family="sans-serif" font-size="15" fill="#fff">${theme} · ${width}px</text></svg>`,
      );
      composites.push({ input: label, left: column * CELL_W, top: row * (CELL_H + LABEL) });
      composites.push({ input: crop, left: column * CELL_W, top: row * (CELL_H + LABEL) + LABEL });
    }
  }
  await sharp({ create: { width: CELL_W * WIDTHS.length, height: (CELL_H + LABEL) * THEMES.length, channels: 3, background: "#333" } })
    .composite(composites)
    .jpeg({ quality: 72 })
    .toFile(`${OUT}${key}.jpg`);
}
console.log(`${groups.size} planches dans docs/design-review/${phase}/_sheets/`);
