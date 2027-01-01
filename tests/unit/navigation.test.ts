import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { activePlace, SECTIONS, visibleTabs } from "@/components/layout/sections";
import { activeCategory, CATEGORIES, SCOPES, searchScope } from "@/components/layout/categories";
import ar from "@/messages/ar.json";
import fr from "@/messages/fr.json";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

describe("rubriques du site", () => {
  it("propose Acheter, Balles, Vendre, Cabine et Moi, dans cet ordre", () => {
    expect(SECTIONS.map((section) => section.key)).toEqual(["buy", "bales", "sell", "cabin", "me"]);
  });

  it("mène à toutes les pages que l'ancien menu proposait", () => {
    const hrefs = SECTIONS.flatMap((section) => section.tabs.map((tab) => tab.href as string));
    for (const href of ["/", "/catalogue", "/boutiques", "/vide-dressing", "/marketplace", "/lives", "/walk", "/chine", "/tenues/nouvelle", "/stylist", "/vendre", "/compte", "/compte/favoris"]) {
      expect(hrefs).toContain(href);
    }
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("allume la rubrique et l'onglet ouverts, fiches comprises", () => {
    expect(activePlace("/")).toEqual({ section: "buy", tab: "home" });
    expect(activePlace("/produit/123")).toEqual({ section: "buy", tab: "pieces" });
    expect(activePlace("/boutique/el-ksar")).toEqual({ section: "buy", tab: "shops" });
    expect(activePlace("/vide-dressing/coup-de-foudre")).toEqual({ section: "buy", tab: "dressings" });
    expect(activePlace("/lives/123")).toEqual({ section: "bales", tab: "toOpen" });
    expect(activePlace("/lives/direct")).toEqual({ section: "bales", tab: "live" });
    expect(activePlace("/tenues")).toEqual({ section: "cabin", tab: "outfits" });
    expect(activePlace("/tenues/nouvelle")).toEqual({ section: "cabin", tab: "booth" });
  });

  it("le préfixe le plus précis l'emporte : une annonce relève de Vendre, le reste du compte de Moi", () => {
    expect(activePlace("/compte/annonces/nouvelle")).toEqual({ section: "sell", tab: "sellNew" });
    expect(activePlace("/compte/annonces/123")).toEqual({ section: "sell", tab: "sellMine" });
    expect(activePlace("/compte/commandes/123")).toEqual({ section: "me", tab: "orders" });
    expect(activePlace("/compte/profil")).toEqual({ section: "me", tab: "account" });
  });

  it("n'allume rien ailleurs, ni sur une adresse qui commence pareil, et garde les onglets d'Acheter", () => {
    expect(activePlace("/panier")).toBeNull();
    expect(activePlace("/catalogue-ancien")).toBeNull();
    expect(visibleTabs("/panier").key).toBe("buy");
  });

  it("a un nom dans les deux langues pour chaque rubrique et chaque onglet", () => {
    for (const messages of [fr, ar]) {
      const sections: Record<string, string> = messages.nav.sections;
      const tabs: Record<string, string> = messages.nav.tabs;
      for (const section of SECTIONS) {
        expect(sections[section.key]).toBeTruthy();
        for (const tab of section.tabs) expect(tabs[tab.key]).toBeTruthy();
      }
    }
  });

  it("n'a plus de bandeau de version de test", () => {
    expect(read("src/app/[locale]/layout.tsx")).not.toContain("StagingBanner");
    expect(fr).not.toHaveProperty("staging");
    expect(ar).not.toHaveProperty("staging");
  });
});

describe("recherche par catégorie", () => {
  it("reconnaît la catégorie ouverte, et elle seule", () => {
    expect(activeCategory("/catalogue", new URLSearchParams("pour=homme&tri=recent"))?.key).toBe("men");
    expect(activeCategory("/marketplace", new URLSearchParams("categorie=sport-loisirs"))?.key).toBe("sport");
    expect(activeCategory("/catalogue", new URLSearchParams("categorie=sport-loisirs"))).toBeUndefined();
    expect(activeCategory("/catalogue", new URLSearchParams())).toBeUndefined();
  });

  it("cherche là où l'on est, sinon parmi les articles", () => {
    expect(searchScope("/boutiques").key).toBe("shops");
    expect(searchScope("/compte").key).toBe("articles");
  });

  it("a un nom dans les deux langues pour chaque catégorie et chaque endroit", () => {
    for (const { nav } of [fr, ar]) {
      for (const { key } of CATEGORIES) expect(nav.categories[key]).toBeTruthy();
      for (const { key } of SCOPES) expect(nav.scopes[key] && nav.searchHint[key]).toBeTruthy();
    }
  });
});

describe("essayage sur mobile", () => {
  const button = read("src/features/stylist/tryon/tryon-button.tsx");
  const css = read("src/features/stylist/tryon/tryon.css");

  it("le bouton Fermer est dans l'en-tête fixe, hors de la zone qui défile", () => {
    const head = button.indexOf("vt-dialog__head");
    const close = button.indexOf("<DialogClose");
    const body = button.indexOf("vt-dialog__body");
    expect(button).toContain("showCloseButton={false}");
    expect(head).toBeGreaterThan(-1);
    expect(close).toBeGreaterThan(head);
    expect(close).toBeLessThan(body);
  });

  it("la fenêtre tient dans l'écran et seul son corps défile", () => {
    const rule = (selector: string) => css.match(new RegExp(`${selector.replace(/[.]/g, "\\.")} \\{([^}]*)\\}`))?.[1] ?? "";
    expect(rule(".vt-dialog")).toMatch(/max-height: calc\(100dvh/);
    expect(rule(".vt-dialog")).toMatch(/overflow: hidden/);
    expect(rule(".vt-dialog__head")).toMatch(/flex: none/);
    expect(rule(".vt-dialog__body")).toMatch(/overflow-y: auto/);
    expect(rule(".vt-dialog__close")).toMatch(/min-height: 44px/);
  });

  it("le mannequin et la photo sont bornés en hauteur", () => {
    expect(css).toMatch(/\.vt-dialog \.vt-viewport \{[^}]*100dvh/);
    expect(css).toMatch(/\.vt-dialog \.vt-canvas \{[^}]*max-height: calc\(100dvh/);
  });
});
