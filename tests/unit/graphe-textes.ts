import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const SRC = resolve(__dirname, "../../src");

function resolveImport(from: string, target: string) {
  if (!target.startsWith("@/") && !target.startsWith(".")) return null;
  const base = target.startsWith("@/") ? join(SRC, target.slice(2)) : resolve(dirname(from), target);
  return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")].find((file) => /\.tsx?$/.test(file) && existsSync(file)) ?? null;
}

export function files(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}

const cache = new Map<string, { client: boolean; action: boolean; imports: string[]; namespaces: string[] }>();
function read(file: string) {
  const known = cache.get(file);
  if (known) return known;
  const source = readFileSync(file, "utf8");
  const targets = [...source.matchAll(/(?:from\s+|import\s*\(\s*|import\s+)"([^"]+)"/g)].map((match) => match[1]);
  const info = {
    client: /^\s*["']use client["']/.test(source),
    action: /^\s*["']use server["']/.test(source),
    imports: targets.map((target) => resolveImport(file, target)).filter((path): path is string => path !== null),
    namespaces: [...source.matchAll(/\buseTranslations\(\s*(?:"([^"]*)")?/g)].map((match) => match[1]?.split(".")[0] ?? "*"),
  };
  cache.set(file, info);
  return info;
}

// Les espaces de textes qu'un groupe de pages lit dans le navigateur : tout ce qui se trouve
// derrière une frontière « use client », imports différés compris.
export function clientNamespaces(entries: string[]) {
  const found = new Set<string>();
  const seen = new Set<string>();
  const walk = (file: string, inBrowser: boolean) => {
    const info = read(file);
    const browser = inBrowser || info.client;
    if (info.action || seen.has(`${file}|${browser}`)) return;
    seen.add(`${file}|${browser}`);
    if (browser) info.namespaces.forEach((name) => found.add(name));
    info.imports.forEach((next) => walk(next, browser));
  };
  entries.forEach((file) => walk(file, false));
  return found;
}

export const APP = join(SRC, "app/[locale]");
