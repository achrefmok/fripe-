import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { parsePriceToMillimes } from "@/lib/utils/price";
import { AUDIENCE_COLUMN, audienceValues } from "./audience";
import { CATALOG_PAGE_SIZE } from "./constants";
import type { CategoryOption } from "./csv-import";
import { categoryScope } from "./category-scope";
import type { CatalogFilters } from "./schemas";

const CARD_COLUMNS =
  "id, title, brand, size, condition, price_millimes, status, published_at, shops!inner (name, slug, logo_path, governorate_id), product_images (path, position)";

// Le catalogue mode ne montre que des vêtements, même si une boutique vend aussi en Marketplace.
const MODE_CARD_COLUMNS = `${CARD_COLUMNS}, categories!inner (section)`;

type RawCard = {
  id: string;
  title: string | null;
  brand: string | null;
  size: string | null;
  condition: string | null;
  price_millimes: number | null;
  status: "available" | "reserved" | "sold";
  published_at: string | null;
  shops: { name: string; slug: string; logo_path: string | null; governorate_id: number };
  product_images: { path: string; position: number }[];
};

export type ProductCardData = ReturnType<typeof toCard>;

function toCard(row: RawCard) {
  return {
    id: row.id,
    title: row.title ?? "",
    brand: row.brand,
    size: row.size,
    condition: row.condition,
    priceMillimes: row.price_millimes ?? 0,
    status: row.status,
    // Lecture seule, pour la pastille « جديد » de la carte éditoriale (< 48 h) ; aucun filtre ni tri ne change.
    publishedAt: row.published_at,
    shopName: row.shops.name,
    shopSlug: row.shops.slug,
    shopLogoPath: row.shops.logo_path,
    imagePath: [...row.product_images].sort((a, b) => a.position - b.position)[0]?.path ?? null,
  };
}

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}

// Même normalisation que le déclencheur SQL prepare_product.
export function searchTokens(query: string) {
  return query
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6);
}

// Réservé aux membres de la boutique et aux administrateurs : la vue filtre selon la session.
export async function getReferences(productIds: string[]) {
  if (!productIds.length) return new Map<string, string>();

  const supabase = await createClient();
  const { data } = await supabase
    .from("product_references")
    .select("product_id, reference")
    .in("product_id", productIds);

  return new Map(data?.map((row) => [row.product_id!, row.reference!]));
}

async function withReferences<T extends { id: string }>(rows: T[]) {
  const references = await getReferences(rows.map((row) => row.id));
  return rows.map((row) => ({ ...row, reference: references.get(row.id) ?? "" }));
}

export async function getReservationTtlMinutes() {
  const { data } = await createPublicClient().rpc("reservation_ttl_minutes");
  return data ?? 120;
}

export type CategorySection = "mode" | "marketplace";

// La mode par défaut : le catalogue, les alertes et les demandes ne voient jamais la Marketplace.
// Les formulaires des boutiques demandent « all », une boutique pouvant vendre dans les deux.
export async function getCategories(
  section: CategorySection | "all" = "mode",
): Promise<(CategoryOption & { parentId: string | null; section: CategorySection })[]> {
  const supabase = createPublicClient();
  let query = supabase
    .from("categories")
    .select("id, slug, name_fr, name_ar, parent_id, section")
    .eq("is_active", true)
    .order("position");

  if (section !== "all") query = query.eq("section", section);

  const { data, error } = await query;
  if (error) throw error;

  return data.map((category) => ({
    id: category.id,
    slug: category.slug,
    nameFr: category.name_fr,
    nameAr: category.name_ar,
    parentId: category.parent_id,
    section: category.section,
  }));
}

export async function searchProducts(filters: CatalogFilters) {
  const supabase = createPublicClient();
  const from = (filters.page - 1) * CATALOG_PAGE_SIZE;

  let query = supabase
    .from("products")
    .select(MODE_CARD_COLUMNS, { count: "exact" })
    .eq("categories.section", "mode")
    .eq("publication_status", "published")
    .in("status", ["available", "reserved"])
    .order("position", { referencedTable: "product_images" })
    .limit(1, { referencedTable: "product_images" });

  for (const token of searchTokens(filters.q)) {
    query = query.ilike("search_text", `%${escapeLike(token)}%`);
  }

  if (filters.categorie) {
    // « Chaussures » englobe aussi l'univers Sneakers : voir category-scope.ts.
    const scope = categoryScope(await getCategories(), filters.categorie);
    query = query.in("category_id", scope?.ids ?? []);
  }

  if (filters.taille) query = query.ilike("size", escapeLike(filters.taille));
  if (filters.marque) query = query.ilike("brand", `%${escapeLike(filters.marque)}%`);
  if (filters.etat) query = query.eq("condition", filters.etat);
  if (filters.pour) query = query.in(AUDIENCE_COLUMN, audienceValues(filters.pour));

  if (filters.gouvernorat) {
    query = query.eq("shops.governorate_id", Number(filters.gouvernorat) || 0);
  }

  const minimum = parsePriceToMillimes(filters.prixMin);
  const maximum = parsePriceToMillimes(filters.prixMax);
  if (minimum !== null) query = query.gte("price_millimes", minimum);
  if (maximum !== null) query = query.lte("price_millimes", maximum);

  query =
    filters.tri === "recent"
      ? query.order("published_at", { ascending: false })
      : filters.tri === "popular"
        ? // Les pièces les plus mises en favoris, puis les plus récentes à égalité.
          query.order("favorite_count", { ascending: false }).order("published_at", { ascending: false })
        : query.order("price_millimes", { ascending: filters.tri === "price_asc" });

  const { data, count, error } = await query
    .order("id")
    .range(from, from + CATALOG_PAGE_SIZE - 1);

  if (error) throw error;

  return { products: (data as unknown as RawCard[]).map(toCard), total: count ?? 0 };
}

// Bornes du curseur de prix du catalogue : le prix le plus bas et le plus haut des pièces que le catalogue peut montrer
// (mêmes conditions de base que searchProducts, sans les filtres). Lecture seule, en cache 10 minutes ; null si le
// catalogue est vide ou la lecture échoue : le tiroir garde alors les deux champs numériques.
export const getPriceBounds = unstable_cache(
  async (): Promise<{ min: number; max: number } | null> => {
    const supabase = createPublicClient();
    const edge = (ascending: boolean) =>
      supabase
        .from("products")
        .select("price_millimes, categories!inner (section)")
        .eq("categories.section", "mode")
        .eq("publication_status", "published")
        .in("status", ["available", "reserved"])
        .not("price_millimes", "is", null)
        .order("price_millimes", { ascending })
        .limit(1)
        .maybeSingle();

    const [low, high] = await Promise.all([edge(true), edge(false)]);
    const min = low.data?.price_millimes;
    const max = high.data?.price_millimes;
    if (low.error || high.error || min == null || max == null || max <= min) return null;
    return { min, max };
  },
  ["catalog-price-bounds"],
  { revalidate: 600 },
);

async function feed(
  order: "published_at" | "favorite_count",
  limit: number,
  offset = 0,
  extra?: { popularOnly?: boolean },
) {
  const supabase = createPublicClient();

  let query = supabase
    .from("products")
    .select(MODE_CARD_COLUMNS)
    .eq("categories.section", "mode")
    .eq("publication_status", "published")
    .in("status", ["available", "reserved"])
    .order("position", { referencedTable: "product_images" })
    .limit(1, { referencedTable: "product_images" })
    .order(order, { ascending: false })
    .order("id")
    .range(offset, offset + limit - 1);

  if (extra?.popularOnly) query = query.gt("favorite_count", 0);

  const { data, error } = await query;
  if (error) throw error;

  return (data as unknown as RawCard[]).map(toCard);
}

export async function getHomeFeed() {
  const supabase = createPublicClient();

  const [arrivals, recent, popular, categories, shops] = await Promise.all([
    feed("published_at", 10),
    feed("published_at", 8, 10),
    feed("favorite_count", 8, 0, { popularOnly: true }),
    getCategories(),
    supabase.rpc("top_shops", { p_limit: 6 }),
  ]);

  if (shops.error) throw shops.error;

  // Chaque boutique se présente par son logo et ses trois dernières pièces.
  const shopIds = shops.data.map((shop) => shop.id);
  const [logos, previews] = shopIds.length
    ? await Promise.all([
        supabase.from("shops").select("id, logo_path").in("id", shopIds),
        supabase
          .from("products")
          .select("shop_id, product_images (path, position)")
          .in("shop_id", shopIds)
          .eq("publication_status", "published")
          .in("status", ["available", "reserved"])
          .order("position", { referencedTable: "product_images" })
          .limit(1, { referencedTable: "product_images" })
          .order("published_at", { ascending: false })
          .limit(shopIds.length * 8),
      ])
    : [{ data: [], error: null }, { data: [], error: null }];

  if (logos.error) throw logos.error;
  if (previews.error) throw previews.error;

  return {
    arrivals,
    recent,
    popular,
    categories: categories.filter((category) => !category.parentId),
    // Classement factuel : les boutiques qui proposent le plus de pièces publiées.
    shops: shops.data.map((shop) => ({
      ...shop,
      logoPath: logos.data.find((entry) => entry.id === shop.id)?.logo_path ?? null,
      previews: previews.data
        .filter((product) => product.shop_id === shop.id)
        .flatMap((product) => product.product_images.slice(0, 1).map((image) => image.path))
        .slice(0, 3),
    })),
  };
}

export async function getProduct(productId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, shop_id, category_id, title, description, brand, size, color, condition, defects, price_millimes, status, publication_status, published_at, moderated_at, favorite_count, shops (id, name, slug, status, logo_path, governorates (name_fr, name_ar), cities (name_fr, name_ar)), categories (slug, name_fr, name_ar), product_images (id, path, position)",
    )
    .eq("id", productId)
    .order("position", { referencedTable: "product_images" })
    .maybeSingle();

  if (error) throw error;

  return data;
}

// Les autres pièces en vente de la même boutique, pour la fiche produit.
export async function getShopOtherProducts(shopId: string, excludeId: string, limit = 8) {
  const { data, error } = await createPublicClient()
    .from("products")
    .select(CARD_COLUMNS)
    .eq("publication_status", "published")
    .in("status", ["available", "reserved"])
    .eq("shop_id", shopId)
    .neq("id", excludeId)
    .order("position", { referencedTable: "product_images" })
    .limit(1, { referencedTable: "product_images" })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as unknown as RawCard[]).map(toCard);
}

export async function getSimilarProducts(product: {
  id: string;
  category_id: string | null;
  price_millimes: number | null;
}) {
  if (!product.category_id) return [];

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(CARD_COLUMNS)
    .eq("publication_status", "published")
    .eq("status", "available")
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .order("position", { referencedTable: "product_images" })
    .limit(1, { referencedTable: "product_images" })
    .order("published_at", { ascending: false })
    .limit(4);

  if (error) throw error;

  return (data as unknown as RawCard[]).map(toCard);
}

export async function getViewerProductState(productId: string, viewerId: string) {
  const supabase = await createClient();

  const [favorite, cart, reservation] = await Promise.all([
    supabase
      .from("favorites")
      .select("product_id")
      .eq("product_id", productId)
      .eq("user_id", viewerId)
      .maybeSingle(),
    supabase
      .from("cart_items")
      .select("product_id")
      .eq("product_id", productId)
      .eq("user_id", viewerId)
      .maybeSingle(),
    supabase
      .from("reservations")
      .select("id, expires_at")
      .eq("product_id", productId)
      .eq("client_id", viewerId)
      .eq("status", "active")
      .maybeSingle(),
  ]);

  return {
    isFavorite: Boolean(favorite.data),
    inCart: Boolean(cart.data),
    reservation: reservation.data,
  };
}

export async function getFavorites(viewerId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("favorites")
    .select(`created_at, products (${CARD_COLUMNS})`)
    .eq("user_id", viewerId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data as unknown as { products: RawCard | null }[])
    .flatMap((row) => (row.products ? [toCard(row.products)] : []));
}

export async function getShopCatalog(shopId: string, page: number) {
  const supabase = createPublicClient();
  const from = (page - 1) * CATALOG_PAGE_SIZE;

  const { data, count, error } = await supabase
    .from("products")
    .select(CARD_COLUMNS, { count: "exact" })
    .eq("shop_id", shopId)
    .eq("publication_status", "published")
    .in("status", ["available", "reserved"])
    .order("position", { referencedTable: "product_images" })
    .limit(1, { referencedTable: "product_images" })
    .order("published_at", { ascending: false })
    .order("id")
    .range(from, from + CATALOG_PAGE_SIZE - 1);

  if (error) throw error;

  return { products: (data as unknown as RawCard[]).map(toCard), total: count ?? 0 };
}

export async function getPublicShop(slug: string) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("shops")
    .select(
      "id, name, slug, description, phone, logo_path, cover_path, follower_count, rating_count, rating_sum, governorates (name_fr, name_ar), cities (name_fr, name_ar)",
    )
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();

  if (error) throw error;

  return data;
}

export type PublicShopFilters = { q?: string; governorateId?: number };

// L'annuaire : chaque boutique se présente comme sur l'accueil, par ses trois dernières pièces.
export async function listPublicShops(page: number, filters: PublicShopFilters = {}) {
  const supabase = createPublicClient();
  const from = (page - 1) * CATALOG_PAGE_SIZE;

  let query = supabase
    .from("shops")
    .select(
      "id, name, slug, logo_path, cover_path, description, governorate_id, cities (name_fr, name_ar), governorates (name_fr, name_ar)",
      { count: "exact" },
    )
    .eq("status", "approved");

  const search = filters.q?.replace(/[%_,()\\]/g, " ").trim();
  if (search) query = query.ilike("name", `%${search}%`);
  if (filters.governorateId) query = query.eq("governorate_id", filters.governorateId);

  const { data, count, error } = await query.order("name").range(from, from + CATALOG_PAGE_SIZE - 1);
  if (error) throw error;

  const shopIds = data.map((shop) => shop.id);
  const online = (shopId: string) =>
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("shop_id", shopId)
      .eq("publication_status", "published")
      .in("status", ["available", "reserved"]);

  // Un comptage par boutique : les droits par colonne de products ne permettent pas un comptage imbriqué.
  const [counts, previews] = await Promise.all([
    Promise.all(shopIds.map(online)),
    shopIds.length
      ? supabase
          .from("products")
          .select("shop_id, product_images (path, position)")
          .in("shop_id", shopIds)
          .eq("publication_status", "published")
          .in("status", ["available", "reserved"])
          .order("position", { referencedTable: "product_images" })
          .limit(1, { referencedTable: "product_images" })
          .order("published_at", { ascending: false })
          .limit(shopIds.length * 6)
      : { data: [], error: null },
  ]);
  if (previews.error) throw previews.error;
  const failed = counts.find((result) => result.error);
  if (failed?.error) throw failed.error;

  return {
    shops: data.map((shop, index) => ({
      id: shop.id,
      name: shop.name,
      slug: shop.slug,
      logoPath: shop.logo_path,
      coverPath: shop.cover_path,
      description: shop.description,
      city: shop.cities,
      governorate: shop.governorates,
      productCount: counts[index].count ?? 0,
      previews: previews.data
        .filter((product) => product.shop_id === shop.id)
        .flatMap((product) => product.product_images.slice(0, 1).map((image) => image.path))
        .slice(0, 3),
    })),
    total: count ?? 0,
  };
}

// Les gouvernorats où au moins une boutique est ouverte : le filtre ne propose rien de vide.
export async function listShopGovernorates() {
  const { data, error } = await createPublicClient()
    .from("shops")
    .select("governorate_id, governorates (name_fr, name_ar)")
    .eq("status", "approved");
  if (error) throw error;

  const seen = new Map<number, { id: number; name_fr: string; name_ar: string; count: number }>();
  for (const shop of data) {
    if (!shop.governorates) continue;
    const entry = seen.get(shop.governorate_id) ?? { id: shop.governorate_id, ...shop.governorates, count: 0 };
    entry.count += 1;
    seen.set(shop.governorate_id, entry);
  }
  return [...seen.values()].sort((a, b) => a.name_fr.localeCompare(b.name_fr, "fr"));
}

const HISTORY = "or(publication_status.eq.archived,status.eq.sold)";

// Espace vendeur : client de session, donc limité par RLS aux boutiques du vendeur.
// « Mes articles » : brouillons et pièces en vente. « Historique » : pièces vendues ou supprimées (archivées).
export async function listShopProducts(
  shopId: string,
  view: "mine" | "history",
  search: string,
  page: number,
) {
  const supabase = await createClient();
  const from = (page - 1) * CATALOG_PAGE_SIZE;

  let query = supabase
    .from("products")
    .select(
      "id, title, price_millimes, size, status, publication_status, category_id, condition, moderated_at, product_images (path, position)",
      { count: "exact" },
    )
    .eq("shop_id", shopId)
    .order("position", { referencedTable: "product_images" })
    .limit(1, { referencedTable: "product_images" })
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + CATALOG_PAGE_SIZE - 1);

  if (search) {
    const { data: matches } = await supabase
      .from("product_references")
      .select("product_id")
      .eq("shop_id", shopId)
      .ilike("reference", `%${escapeLike(search.trim())}%`)
      .limit(50);

    const text = searchTokens(search)
      .map((token) => `search_text.ilike.%${token.replace(/[,()\\%_]/g, "")}%`)
      .join(",");
    const ids = matches?.length
      ? `id.in.(${matches.map((match) => match.product_id).join(",")})`
      : null;

    const matching = ids ? `or(and(${text}),${ids})` : `and(${text})`;
    query = query.or(view === "history" ? `and(${HISTORY},${matching})` : matching);
  } else if (view === "history") {
    query = query.or(HISTORY.slice(3, -1));
  }

  if (view === "mine") {
    query = query.in("publication_status", ["draft", "published"]).neq("status", "sold");
  }

  const { data, count, error } = await query;
  if (error) throw error;

  return { products: await withReferences(data), total: count ?? 0 };
}

// Les marques déjà saisies par la boutique, les plus fréquentes d'abord : proposées en premier.
export async function getShopBrands(shopId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("brand")
    .eq("shop_id", shopId)
    .not("brand", "is", null)
    .order("created_at", { ascending: false })
    .limit(300);

  if (error) return [];

  const counts = new Map<string, number>();
  for (const { brand } of data) {
    const value = brand?.trim();
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([brand]) => brand);
}

export async function getProductForEdit(shopId: string, productId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, shop_id, category_id, title, description, brand, size, color, condition, defects, attributes, price_millimes, status, publication_status, published_at, moderated_at, favorite_count, product_images (id, path, position)")
    .eq("id", productId)
    .eq("shop_id", shopId)
    .order("position", { referencedTable: "product_images" })
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const [product] = await withReferences([data]);
  return product;
}

export async function listOfferableProducts(shopId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, title, price_millimes")
    .eq("shop_id", shopId)
    .eq("publication_status", "published")
    .eq("status", "available")
    .order("published_at", { ascending: false })
    .limit(200);

  if (error) throw error;

  return withReferences(data);
}

// Accueil : les dernières pièces de chaque catégorie racine, sous-catégories comprises.
export async function getUniverseShelves(perShelf = 4) {
  const supabase = createPublicClient();
  const categories = await getCategories();
  const roots = categories.filter((category) => !category.parentId);

  return Promise.all(
    roots.map(async (root) => {
      const children = categories.filter((category) => category.parentId === root.id);
      const { data, count, error } = await supabase
        .from("products")
        .select(CARD_COLUMNS, { count: "exact" })
        .eq("publication_status", "published")
        .in("status", ["available", "reserved"])
        .in("category_id", [root.id, ...children.map((child) => child.id)])
        .order("position", { referencedTable: "product_images" })
        .limit(1, { referencedTable: "product_images" })
        .order("published_at", { ascending: false })
        .order("id")
        .limit(perShelf);

      if (error) throw error;

      return {
        ...root,
        children: children.map(({ nameFr, nameAr }) => ({ nameFr, nameAr })),
        products: (data as unknown as RawCard[]).map(toCard),
        total: count ?? 0,
      };
    }),
  );
}

// Le portant à chiner : les dernières pièces en ligne, à faire défiler cintre par cintre.
export async function listRackProducts(limit = 24) {
  return (await feed("published_at", limit)).filter((product) => product.imagePath && product.status !== "sold");
}
