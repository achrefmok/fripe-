import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CLIENT_NAMESPACES } from "@/i18n/client-messages";
import { APP, clientNamespaces, files } from "./graphe-textes";

const entries = readdirSync(APP).map((name) => join(APP, name));
const groups = entries.filter((path) => /\(\w+\)$/.test(path) && statSync(path).isDirectory());

describe("textes envoyés au navigateur", () => {
  it("couvre chaque groupe de pages", () => {
    expect(groups.map((path) => path.match(/\((\w+)\)$/)![1]).sort()).toEqual(Object.keys(CLIENT_NAMESPACES).filter((key) => key !== "base").sort());
  });

  it("donne à la racine tout ce qu'elle lit", () => {
    const needed = clientNamespaces(entries.filter((path) => !statSync(path).isDirectory()));
    expect([...needed].filter((name) => !(CLIENT_NAMESPACES.base as readonly string[]).includes(name))).toEqual([]);
  });

  it.each(groups.map((path) => [path.match(/\((\w+)\)$/)![1], path]))("donne au groupe %s tout ce que ses composants lisent", (group, path) => {
    const sent = CLIENT_NAMESPACES[group as keyof typeof CLIENT_NAMESPACES] as readonly string[];
    const needed = clientNamespaces(files(path));
    expect(needed.size).toBeGreaterThan(0);
    expect([...needed].filter((name) => !sent.includes(name))).toEqual([]);
  });
});
