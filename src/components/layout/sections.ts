// Les cinq rubriques de Friptex et leurs onglets : Acheter, Balles, Vendre, Cabine, Moi. Une seule carte
// du site pour l'en-tête, les onglets et la barre du bas. Sans dépendance au navigateur : testée telle
// quelle (tests/unit/navigation.test.ts).
type Tab = { key: string; href: string; prefixes: readonly string[] };
type Section = { key: string; href: string; tabs: readonly Tab[] };

export const SECTIONS = [
  {
    key: "buy",
    href: "/",
    tabs: [
      { key: "home", href: "/", prefixes: [] },
      { key: "pieces", href: "/catalogue", prefixes: ["/catalogue", "/produit"] },
      { key: "shops", href: "/boutiques", prefixes: ["/boutiques", "/boutique"] },
      { key: "dressings", href: "/vide-dressing", prefixes: ["/vide-dressing"] },
      { key: "objects", href: "/marketplace", prefixes: ["/marketplace"] },
    ],
  },
  {
    key: "bales",
    href: "/lives",
    tabs: [
      { key: "toOpen", href: "/lives", prefixes: ["/lives"] },
      { key: "live", href: "/lives/direct", prefixes: ["/lives/direct"] },
      { key: "walk", href: "/walk", prefixes: ["/walk"] },
    ],
  },
  {
    key: "sell",
    href: "/vendre",
    tabs: [
      { key: "sellStart", href: "/vendre", prefixes: ["/vendre"] },
      { key: "sellNew", href: "/compte/annonces/nouvelle", prefixes: ["/compte/annonces/nouvelle"] },
      { key: "sellMine", href: "/compte/annonces", prefixes: ["/compte/annonces"] },
    ],
  },
  {
    key: "cabin",
    href: "/tenues/nouvelle",
    tabs: [
      { key: "booth", href: "/tenues/nouvelle", prefixes: ["/tenues/nouvelle"] },
      { key: "stylist", href: "/stylist", prefixes: ["/stylist"] },
      { key: "dig", href: "/chine", prefixes: ["/chine"] },
      { key: "outfits", href: "/tenues", prefixes: ["/tenues"] },
    ],
  },
  {
    key: "me",
    href: "/compte",
    tabs: [
      { key: "account", href: "/compte", prefixes: ["/compte"] },
      { key: "orders", href: "/compte/commandes", prefixes: ["/compte/commandes"] },
      { key: "favorites", href: "/compte/favoris", prefixes: ["/compte/favoris"] },
      { key: "messages", href: "/compte/messages", prefixes: ["/compte/messages", "/compte/echanges"] },
      { key: "reservations", href: "/compte/reservations", prefixes: ["/compte/reservations"] },
    ],
  },
] as const satisfies readonly Section[];

export type SectionKey = (typeof SECTIONS)[number]["key"];
export type TabKey = (typeof SECTIONS)[number]["tabs"][number]["key"];

// La rubrique et l'onglet ouverts : le préfixe le plus précis l'emporte, « /compte/annonces » (Vendre)
// avant « /compte » (Moi). Hors rubrique (panier, pages légales), rien n'est allumé.
export function activePlace(pathname: string): { section: SectionKey; tab: TabKey } | null {
  if (pathname === "/") return { section: "buy", tab: "home" };

  let best: { section: SectionKey; tab: TabKey; length: number } | null = null;
  for (const section of SECTIONS) {
    for (const tab of section.tabs) {
      for (const prefix of tab.prefixes as readonly string[]) {
        const inside = pathname === prefix || pathname.startsWith(`${prefix}/`);
        if (inside && (!best || prefix.length > best.length)) best = { section: section.key, tab: tab.key, length: prefix.length };
      }
    }
  }
  return best && { section: best.section, tab: best.tab };
}

// Les onglets montrés sous l'en-tête : ceux de la rubrique ouverte, sinon ceux d'Acheter.
export function visibleTabs(pathname: string) {
  const place = activePlace(pathname);
  return SECTIONS.find((section) => section.key === (place?.section ?? "buy"))!;
}
