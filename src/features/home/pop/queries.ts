import "server-only";
import { createPublicClient } from "@/lib/supabase/public";

export type ColorPick = {
  id: string;
  title: string;
  priceMillimes: number;
  imagePath: string;
  color: string;
};

// Les dernières pièces de mode dont la couleur est renseignée, pour « la couleur du jour ».
export async function getColorPicks(limit = 80): Promise<ColorPick[]> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select("id, title, price_millimes, color, product_images (path, position), categories!inner (section)")
    .eq("categories.section", "mode")
    .eq("publication_status", "published")
    .eq("status", "available")
    .not("color", "is", null)
    .order("position", { referencedTable: "product_images" })
    .limit(1, { referencedTable: "product_images" })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return data.flatMap((row) => {
    const imagePath = row.product_images[0]?.path;
    return imagePath && row.color
      ? [{ id: row.id, title: row.title ?? "", priceMillimes: row.price_millimes ?? 0, imagePath, color: row.color }]
      : [];
  });
}
