// Vérifie les compétences de la boîte à outils : en-tête lisible, sections attendues, commandes et liens réels.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../lib.mjs";

export const SKILLS = ["ux-auditor", "ui-design-auditor", "ai-user-simulator", "functional-qa-tester", "accessibility-auditor", "performance-auditor", "visual-regression-tester", "complete-ux-qa-audit"];
const SECTIONS = ["Objectives", "Required tools", "Installation", "Execution", "Methodology", "Evidence", "Output format", "Failure handling", "Severity"];

export function check() {
  const cli = readFileSync(join(ROOT, "qa/cli.mjs"), "utf8");
  return SKILLS.map((name) => {
    const problems = [];
    const file = join(ROOT, ".claude/skills", name, "SKILL.md");
    if (!existsSync(file)) return { name, problems: ["SKILL.md absent"] };
    const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text);
    if (!front) return { name, problems: ["en-tête YAML absent"] };
    const meta = Object.fromEntries(front[1].split("\n").map((l) => /^([\w-]+): (.*)$/.exec(l)).filter(Boolean).map((m) => [m[1], m[2]]));
    if (meta.name !== name) problems.push(`name « ${meta.name} » différent du dossier`);
    if (!meta.description || meta.description.length > 1024) problems.push("description absente ou trop longue");
    if (/^[^"'].*: /.test(meta.description ?? "")) problems.push("description : « : » à mettre entre guillemets en YAML");
    for (const s of SECTIONS) if (!new RegExp(`^## ${s}`, "m").test(text)) problems.push(`section « ${s} » absente`);
    for (const [, c] of text.matchAll(/pnpm qa ([\w-]+)/g)) if (!cli.includes(`  ${c}:`) && !cli.includes(`"${c}":`)) problems.push(`commande inconnue : ${c}`);
    for (const [, p] of text.matchAll(/`((?:docs|qa|src|\.claude)\/[\w./()[\]-]+)`/g)) if (!existsSync(join(ROOT, p))) problems.push(`chemin absent : ${p}`);
    return { name, problems };
  });
}

export function validate() {
  const results = check();
  for (const { name, problems } of results) console.log(`${problems.length ? "ÉCHEC" : "ok   "} ${name}${problems.length ? ` : ${problems.join(" ; ")}` : ""}`);
  return { code: results.some((r) => r.problems.length) ? 1 : 0 };
}
