import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";

// Recalculé toutes les heures : les nouvelles boutiques, pièces et annonces y entrent sans redéploiement.
export const revalidate = 3600;

// Pages publiques fixes, du plus important au moins important.
const PAGES: [path: string, priority: number][] = [
  ["/", 1],
  ["/decouvrir", 0.9],
  ["/catalogue", 0.9],
  ["/boutiques", 0.9],
  ["/vide-dressing", 0.8],
  ["/marketplace", 0.8],
  ["/chine", 0.6],
  ["/lives", 0.6],
  ["/lives/direct", 0.5],
  ["/walk", 0.6],
  ["/vendre", 0.7],
  ["/informations-vendeurs", 0.5],
  ["/livraison", 0.4],
  ["/retours", 0.4],
  ["/support", 0.4],
  ["/cgu", 0.2],
  ["/cgv", 0.2],
  ["/confidentialite", 0.2],
  ["/cookies", 0.2],
  ["/mentions-legales", 0.2],
];

// L'arabe est la langue par défaut, sans préfixe ; le français vit sous /fr.
function entry(site: string, path: string, priority: number, lastModified?: string | null): MetadataRoute.Sitemap[number] {
  const ar = `${site}${path === "/" ? "" : path}` || site;
  const fr = `${site}/fr${path === "/" ? "" : path}`;
  return {
    url: ar,
    lastModified: lastModified ?? undefined,
    priority,
    alternates: { languages: { ar, fr } },
  };
}

// Ce qu'un visiteur anonyme peut voir : boutiques validées, pièces et annonces publiées et pas vendues.
async function dynamicEntries(site: string) {
  const supabase = createPublicClient();
  const [shops, products, listings] = await Promise.all([
    supabase.from("shops").select("slug, updated_at").eq("status", "approved").limit(5000),
    supabase
      .from("products")
      .select("id, updated_at")
      .eq("publication_status", "published")
      .in("status", ["available", "reserved"])
      .order("published_at", { ascending: false })
      .limit(20000),
    supabase
      .from("listings")
      .select("id, updated_at")
      .eq("publication_status", "published")
      .neq("status", "sold")
      .order("published_at", { ascending: false })
      .limit(20000),
  ]);

  return [
    ...(shops.data ?? []).map((shop) => entry(site, `/boutique/${shop.slug}`, 0.7, shop.updated_at)),
    ...(products.data ?? []).map((product) => entry(site, `/produit/${product.id}`, 0.6, product.updated_at)),
    ...(listings.data ?? []).map((listing) => entry(site, `/annonce/${listing.id}`, 0.5, listing.updated_at)),
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = getSiteUrl().replace(/\/$/, "");
  const fixed = PAGES.map(([path, priority]) => entry(site, path, priority));

  try {
    return [...fixed, ...(await dynamicEntries(site))];
  } catch (error) {
    // Base injoignable : les pages fixes suffisent, le plan reste valide.
    console.error("Plan du site : données indisponibles", error);
    return fixed;
  }
}
