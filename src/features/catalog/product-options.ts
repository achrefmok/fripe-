// Les choix proposés au vendeur, selon le type de pièce. Aucune saisie n'est imposée :
// une taille ou une marque absente des listes reste possible en texte libre.

export type ProductKind = "clothing" | "shoes" | "accessories" | "other";

const CLOTHING_ROOTS = new Set(["hauts", "bas", "vestes-manteaux", "robes"]);

export function productKind(rootSlug: string | null | undefined): ProductKind {
  if (!rootSlug) return "other";
  if (CLOTHING_ROOTS.has(rootSlug)) return "clothing";
  // Sneakers regroupe les baskets depuis la migration 20261116000001 : mêmes pointures que Chaussures.
  if (rootSlug === "chaussures" || rootSlug === "sneakers") return "shoes";
  if (rootSlug === "accessoires") return "accessories";
  return "other";
}

export const LETTER_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
export const NUMBER_SIZES = ["34", "36", "38", "40", "42", "44", "46", "48"];
export const SHOE_SIZES = ["35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46"];
export const ONE_SIZE = { fr: "Taille unique", ar: "مقاس موحد" };

// La valeur enregistrée reste le nom français, stable pour la recherche ; l'affichage suit la langue.
export const COLORS = [
  { value: "Noir", ar: "أسود", swatch: "#1d1a17" },
  { value: "Blanc", ar: "أبيض", swatch: "#f7f4ec" },
  { value: "Gris", ar: "رمادي", swatch: "#8d8a85" },
  { value: "Beige", ar: "بيج", swatch: "#d9c7a3" },
  { value: "Marron", ar: "بني", swatch: "#6e4a2f" },
  { value: "Bleu", ar: "أزرق", swatch: "#2f5fa8" },
  { value: "Marine", ar: "كحلي", swatch: "#1f2c4d" },
  { value: "Vert", ar: "أخضر", swatch: "#3f7a4a" },
  { value: "Kaki", ar: "كاكي", swatch: "#77704a" },
  { value: "Rouge", ar: "أحمر", swatch: "#b8322a" },
  { value: "Bordeaux", ar: "عنابي", swatch: "#6d1f2b" },
  { value: "Rose", ar: "وردي", swatch: "#e59bb0" },
  { value: "Jaune", ar: "أصفر", swatch: "#e8c23a" },
  { value: "Orange", ar: "برتقالي", swatch: "#e2792f" },
  { value: "Violet", ar: "بنفسجي", swatch: "#6b4a8f" },
  { value: "Multicolore", ar: "متعدد الألوان", swatch: "conic-gradient(#b8322a, #e8c23a, #3f7a4a, #2f5fa8, #6b4a8f, #b8322a)" },
] as const;

export function colorLabel(value: string | null | undefined, locale: string) {
  if (!value) return value ?? null;
  const known = COLORS.find((color) => color.value.toLowerCase() === value.toLowerCase());
  return known && locale === "ar" ? known.ar : value;
}

const BRANDS: Record<ProductKind, string[]> = {
  clothing: [
    "Zara",
    "H&M",
    "Mango",
    "Pull&Bear",
    "Bershka",
    "Stradivarius",
    "Massimo Dutti",
    "Oysho",
    "Primark",
    "Shein",
    "Kiabi",
    "LC Waikiki",
    "Defacto",
    "Koton",
    "Mavi",
    "Celio",
    "Jules",
    "Promod",
    "Naf Naf",
    "Camaïeu",
    "Springfield",
    "Cortefiel",
    "Benetton",
    "Esprit",
    "Gap",
    "Uniqlo",
    "C&A",
    "Only",
    "Vero Moda",
    "Jack & Jones",
    "Levi's",
    "Wrangler",
    "Lee",
    "Diesel",
    "Pepe Jeans",
    "G-Star",
    "Calvin Klein",
    "Tommy Hilfiger",
    "Ralph Lauren",
    "Lacoste",
    "Hugo Boss",
    "Guess",
    "Armani",
    "Michael Kors",
    "Superdry",
    "Carhartt",
    "The North Face",
    "Columbia",
    "Patagonia",
    "Nike",
    "Adidas",
    "Puma",
    "Reebok",
    "Under Armour",
    "Fila",
    "Kappa",
    "Champion",
    "Decathlon",
    "Gucci",
    "Louis Vuitton",
    "Dior",
    "Chanel",
    "Prada",
    "Burberry",
    "Versace",
    "Dolce & Gabbana",
    "Sandro",
    "Maje",
    "Zadig & Voltaire",
  ],
  shoes: [
    "Nike",
    "Adidas",
    "Puma",
    "New Balance",
    "Asics",
    "Converse",
    "Vans",
    "Reebok",
    "Fila",
    "Skechers",
    "Under Armour",
    "Jordan",
    "Timberland",
    "Dr. Martens",
    "Clarks",
    "Geox",
    "Ecco",
    "Birkenstock",
    "Crocs",
    "UGG",
    "Salomon",
    "Merrell",
    "Lacoste",
    "Tommy Hilfiger",
    "Calvin Klein",
    "Guess",
    "Zara",
    "Mango",
    "Bershka",
    "Pull&Bear",
    "Stradivarius",
    "Aldo",
    "Bata",
    "Kiabi",
    "LC Waikiki",
    "Defacto",
    "Gucci",
    "Louis Vuitton",
    "Dior",
    "Prada",
  ],
  accessories: [
    "Ray-Ban",
    "Oakley",
    "Michael Kors",
    "Guess",
    "Fossil",
    "Casio",
    "Swatch",
    "Tissot",
    "Seiko",
    "Daniel Wellington",
    "Longchamp",
    "Furla",
    "Kipling",
    "Eastpak",
    "Herschel",
    "Lacoste",
    "Tommy Hilfiger",
    "Calvin Klein",
    "Zara",
    "Mango",
    "H&M",
    "Parfois",
    "Accessorize",
    "Swarovski",
    "Pandora",
    "Gucci",
    "Louis Vuitton",
    "Dior",
    "Chanel",
    "Prada",
    "Hermès",
    "Céline",
    "Fendi",
    "Coach",
  ],
  other: [
    "Apple",
    "Samsung",
    "Xiaomi",
    "Huawei",
    "Oppo",
    "Sony",
    "LG",
    "Philips",
    "Bosch",
    "Moulinex",
    "Tefal",
    "Braun",
    "Dyson",
    "IKEA",
    "Lego",
    "Fisher-Price",
    "Chicco",
    "Canon",
    "Nikon",
    "JBL",
  ],
};

// Les marques déjà utilisées par la boutique d'abord, puis toutes celles du type, par ordre alphabétique.
export function brandSuggestions(kind: ProductKind, shopBrands: string[]) {
  const seen = new Set<string>();
  const known = [...BRANDS[kind]].sort((a, b) => a.localeCompare(b, "fr", { sensitivity: "base" }));
  return [...shopBrands, ...known].filter((brand) => {
    const key = brand.toLowerCase();
    if (!brand || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
