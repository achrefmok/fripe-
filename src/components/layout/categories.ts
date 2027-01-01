// Les huit catégories montrées en images rondes dans la recherche. Les trois premières
// disent pour qui, les autres quoi. Le reste (livres, électroménager…) se trouve sous « Objets ».
export const CATEGORIES = [
  { key: "women", pathname: "/catalogue", query: { pour: "femme" }, image: "rayons/robe-fleurs.webp", cut: true },
  { key: "men", pathname: "/catalogue", query: { pour: "homme" }, image: "rayons/chemise-carreaux.webp", cut: true },
  { key: "kids", pathname: "/catalogue", query: { pour: "enfant" }, image: "rayons/doudoune.webp", cut: true },
  { key: "shoes", pathname: "/catalogue", query: { categorie: "chaussures" }, image: "rayons/baskets.webp", cut: true },
  { key: "bags", pathname: "/catalogue", query: { categorie: "sacs" }, image: "decouvrir/sac-rose.jpg", cut: false },
  { key: "sport", pathname: "/marketplace", query: { categorie: "sport-loisirs" }, image: "decouvrir/baskets-couleurs.jpg", cut: false },
  { key: "home", pathname: "/marketplace", query: { categorie: "maison-decoration" }, image: "decouvrir/canape-vert.jpg", cut: false },
  { key: "tech", pathname: "/marketplace", query: { categorie: "informatique-electronique" }, image: "decouvrir/casque-audio.jpg", cut: false },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]["key"];

// Où l'on cherche : le premier mot de la barre de recherche.
export const SCOPES = [
  { key: "articles", href: "/catalogue" },
  { key: "shops", href: "/boutiques" },
  { key: "dressings", href: "/vide-dressing" },
  { key: "objects", href: "/marketplace" },
] as const;

export type ScopeKey = (typeof SCOPES)[number]["key"];

// La page ouverte décide : sur « Boutiques », on cherche une boutique ; ailleurs, un article.
export function searchScope(pathname: string) {
  return SCOPES.find((scope) => scope.href === pathname) ?? SCOPES[0];
}

// La catégorie déjà choisie : « Rechercher dans Hommes » garde Hommes.
export function activeCategory(pathname: string, params: { get(name: string): string | null }) {
  return CATEGORIES.find(
    (category) => category.pathname === pathname && Object.entries(category.query).every(([name, value]) => params.get(name) === value),
  );
}
