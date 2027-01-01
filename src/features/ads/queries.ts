import "server-only";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";

const HOME_ADS = 5;

// Les annonces en cours : la base ne montre au public ni les annonces en pause, ni les autres dates.
// Une panne, ou une base sans cette table, laisse l'accueil sans annonce.
export async function getHomeAds() {
  const { data, error } = await createPublicClient()
    .from("sponsored_ads")
    .select("id, advertiser, title_fr, title_ar, image_path, link")
    .order("position")
    .order("created_at", { ascending: false })
    .limit(HOME_ADS);

  if (error) {
    console.error("Accueil : annonces indisponibles", { code: error.code });
    return [];
  }
  return data;
}

export type AdminAd = NonNullable<Awaited<ReturnType<typeof listAds>>>[number];

// null : la table n'existe pas encore dans cette base (migration à appliquer).
export async function listAds() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sponsored_ads")
    .select("id, advertiser, title_fr, title_ar, image_path, link, starts_on, ends_on, is_active, position")
    .order("position")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error?.code === "PGRST205" || error?.code === "42P01") return null;
  if (error) throw error;
  return data;
}
