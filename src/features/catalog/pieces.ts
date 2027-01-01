import "server-only";
import { decodeFit, fitFamily, type FitFamily, type FitLabels } from "@/features/fit/size";
import { createPublicClient } from "@/lib/supabase/public";
import { parsePriceToMillimes } from "@/lib/utils/price";
import { listingImageUrl, productImageUrl } from "@/lib/utils/storage";
import { AUDIENCE_COLUMN, audienceValues } from "./audience";
import { categoryScope } from "./category-scope";
import { CATALOG_PAGE_SIZE, type ProductCondition } from "./constants";
import { colorPattern, colorsIn } from "./colors";
import { getCategories, searchTokens } from "./queries";
import type { CatalogFilters } from "./schemas";

// Une pièce, qu'elle vienne d'une friperie ou d'un particulier : ce que le carreau affiche.
export type CatalogPiece = {
  kind: "product" | "listing";
  id: string;
  href: string;
  title: string;
  priceMillimes: number;
  condition: ProductCondition | null;
  size: string | null;
  imageUrl: string | null;
  reserved: boolean;
  sellerName: string;
  sellerLogoPath: string | null;
  pro: boolean;
  family?: FitFamily | null;
  gender?: string | null;
};

type Categories = Awaited<ReturnType<typeof getCategories>>;

// La famille de taille (haut, bas, pieds) de chaque catégorie, lue sur sa catégorie racine.
export function familiesOf(categories: Categories) {
  const slugs = new Map(categories.map((category) => [category.id, category.slug]));
  return new Map(categories.map((category) => [category.id, fitFamily(category.parentId ? slugs.get(category.parentId) : category.slug)]));
}

// Les deux catalogues sont lus depuis le début jusqu'à la page demandée, puis fondus : au-delà, les
// filtres servent mieux que la pagination. (La base rend au plus 1 000 lignes par lecture.)
export const MERGED_MAX_PAGES = 40;

const PRODUCT_COLUMNS =
  "id, title, size, condition, price_millimes, status, published_at, favorite_count, category_id, attributes, shops!inner (name, logo_path, governorate_id), product_images (path, position), categories!inner (section)";
const LISTING_COLUMNS =
  "id, title, size, condition, price_millimes, status, published_at, favorite_count, category_id, attributes, seller_name, listing_images (path, position)";

type Row = {
  id: string;
  title: string | null;
  size: string | null;
  condition: ProductCondition | null;
  price_millimes: number | null;
  status: string;
  published_at: string | null;
  favorite_count: number;
  category_id: string | null;
  attributes: Record<string, unknown> | null;
};
type ProductRow = Row & { shops: { name: string; logo_path: string | null }; product_images: { path: string; position: number }[] };
type ListingRow = Row & { seller_name: string; listing_images: { path: string; position: number }[] };
type Found = { piece: CatalogPiece; publishedAt: string; favorites: number };

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");
const firstImage = (images: { path: string; position: number }[]) => [...images].sort((a, b) => a.position - b.position)[0]?.path;

// « À ma taille » : la taille du haut pour les hauts, vestes et robes, celle du bas pour les bas, la
// pointure pour les chaussures. La taille est cherchée comme un mot entier : « M / 38 », « W33 L32 ».
export function fitClause(categories: Categories, labels: FitLabels) {
  const families = familiesOf(categories);
  return (Object.keys(labels) as FitFamily[])
    .flatMap((family) => {
      const ids = [...families].filter(([, value]) => value === family).map(([id]) => id);
      return ids.length ? [`and(category_id.in.(${ids.join(",")}),size.imatch."(^|[^a-z0-9])(${labels[family].join("|")})([^a-z0-9]|$)")`] : [];
    })
    .join(",");
}

function common(row: Row, families: Map<string, FitFamily | null>) {
  return {
    id: row.id,
    title: row.title ?? "",
    priceMillimes: row.price_millimes ?? 0,
    condition: row.condition,
    size: row.size?.trim() || null,
    reserved: row.status === "reserved",
    family: families.get(row.category_id ?? "") ?? null,
    gender: typeof row.attributes?.genre === "string" ? row.attributes.genre : null,
  };
}

// Les couleurs présentes dans les dernières pièces en vente, pour la penderie de l'accueil.
export async function getStockColors() {
  const supabase = createPublicClient();
  const recent = 500;
  const [products, listings] = await Promise.all([
    supabase
      .from("products")
      .select("search_text, categories!inner (section)")
      .eq("categories.section", "mode")
      .eq("publication_status", "published")
      .in("status", ["available", "reserved"])
      .order("published_at", { ascending: false })
      .limit(recent),
    supabase
      .from("listings")
      .select("search_text")
      .eq("section", "vide_dressing")
      .eq("publication_status", "published")
      .in("status", ["available", "reserved"])
      .order("published_at", { ascending: false })
      .limit(recent),
  ]);
  return colorsIn([...(products.data ?? []), ...(listings.data ?? [])].map((row) => row.search_text));
}

// Le catalogue de la mode, friperies et particuliers réunis, avec un seul jeu de filtres.
export async function searchPieces(filters: CatalogFilters) {
  const categories = await getCategories();
  const families = familiesOf(categories);
  const scope = filters.categorie ? (categoryScope(categories, filters.categorie)?.ids ?? []) : null;
  const fit = decodeFit(filters.mataille);
  const clause = fit ? fitClause(categories, fit.labels) : "";
  const page = Math.min(filters.page, MERGED_MAX_PAGES);
  const last = page * CATALOG_PAGE_SIZE - 1;
  const minimum = parsePriceToMillimes(filters.prixMin);
  const maximum = parsePriceToMillimes(filters.prixMax);
  const supabase = createPublicClient();

  async function read(table: "products" | "listings"): Promise<{ found: Found[]; count: number }> {
    if (filters.vendeur && filters.vendeur !== (table === "products" ? "pro" : "particulier")) return { found: [], count: 0 };

    // Les deux tables portent les mêmes colonnes utiles : une seule suite de filtres pour les deux.
    let query =
      table === "products"
        ? supabase
            .from("products")
            .select(PRODUCT_COLUMNS, { count: "exact" })
            .eq("categories.section", "mode")
            .eq("publication_status", "published")
            .in("status", ["available", "reserved"])
            .order("position", { referencedTable: "product_images" })
            .limit(1, { referencedTable: "product_images" })
        : (supabase
            .from("listings")
            .select(LISTING_COLUMNS, { count: "exact" })
            .eq("section", "vide_dressing")
            .eq("publication_status", "published")
            .in("status", ["available", "reserved"])
            .order("position", { referencedTable: "listing_images" })
            .limit(1, { referencedTable: "listing_images" }) as never);

    for (const token of searchTokens(filters.q)) query = query.ilike("search_text", `%${escapeLike(token)}%`);
    if (filters.couleur) query = query.filter("search_text", "imatch", colorPattern(filters.couleur));
    if (scope) query = query.in("category_id", scope);
    if (filters.taille) query = query.ilike("size", escapeLike(filters.taille));
    if (filters.marque) query = query.ilike("brand", `%${escapeLike(filters.marque)}%`);
    if (filters.etat) query = query.eq("condition", filters.etat);
    if (filters.pour) query = query.in(AUDIENCE_COLUMN, audienceValues(filters.pour));
    if (filters.gouvernorat) {
      query = query.eq(table === "products" ? "shops.governorate_id" : ("governorate_id" as never), Number(filters.gouvernorat) || 0);
    }
    if (minimum !== null) query = query.gte("price_millimes", minimum);
    if (maximum !== null) query = query.lte("price_millimes", maximum);
    if (fit && clause) {
      query = query.or(clause);
      // Une pièce sans précision reste proposée ; celle qui vise un autre public, non.
      query = query.or(`${AUDIENCE_COLUMN}.is.null,${AUDIENCE_COLUMN}.in.(${audienceValues(fit.gender).join(",")})`);
    }

    query =
      filters.tri === "recent"
        ? query.order("published_at", { ascending: false })
        : filters.tri === "popular"
          ? query.order("favorite_count", { ascending: false }).order("published_at", { ascending: false })
          : query.order("price_millimes", { ascending: filters.tri === "price_asc" });

    const { data, count, error } = await query.order("id").range(0, last);
    if (error) throw error;

    const found = (data as unknown as (ProductRow | ListingRow)[]).map((row): Found => {
      const shop = "shops" in row;
      const path = firstImage(shop ? row.product_images : row.listing_images);
      return {
        piece: {
          ...common(row, families),
          kind: shop ? "product" : "listing",
          href: shop ? `/produit/${row.id}` : `/annonce/${row.id}`,
          imageUrl: path ? (shop ? productImageUrl(path) : listingImageUrl(path)) : null,
          sellerName: shop ? row.shops.name : row.seller_name,
          sellerLogoPath: shop ? row.shops.logo_path : null,
          pro: shop,
        },
        publishedAt: row.published_at ?? "",
        favorites: row.favorite_count,
      };
    });
    return { found, count: count ?? 0 };
  }

  const [products, listings] = await Promise.all([read("products"), read("listings")]);
  const newest = (a: Found, b: Found) => b.publishedAt.localeCompare(a.publishedAt);
  const order =
    filters.tri === "recent"
      ? newest
      : filters.tri === "popular"
        ? (a: Found, b: Found) => b.favorites - a.favorites || newest(a, b)
        : (a: Found, b: Found) => (a.piece.priceMillimes - b.piece.priceMillimes) * (filters.tri === "price_asc" ? 1 : -1);
  const pieces = [...products.found, ...listings.found]
    .sort((a, b) => order(a, b) || a.piece.id.localeCompare(b.piece.id))
    .slice(last + 1 - CATALOG_PAGE_SIZE, last + 1)
    .map(({ piece }) => piece);

  return { pieces, total: products.count + listings.count, page };
}
