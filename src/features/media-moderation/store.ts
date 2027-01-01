import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

// La base n'a pas encore la migration 20261230000001 (code déployé avant elle).
const isMissing = (error: { code?: string } | null) => error?.code === "PGRST202";

// Dépose une image déjà analysée par moderateMedia. Les vendeurs n'ont aucun droit de dépôt direct,
// sinon l'analyse se contournerait : la base dit si CETTE personne peut déposer CE fichier, puis le
// serveur le dépose.
export async function storeModeratedImage(
  supabase: SupabaseClient<Database>,
  bucket: "product-images" | "listing-images" | "shop-assets",
  path: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<boolean> {
  const { data: allowed, error } = await supabase.rpc("can_upload_media", { p_bucket: bucket, p_name: path });
  if (!isMissing(error) && (error || !allowed)) return false;

  const client = isMissing(error) ? supabase : createAdminClient();
  const { error: uploadError } = await client.storage.from(bucket).upload(path, bytes, { contentType });
  if (uploadError) console.error("Envoi d'image", { bucket, name: uploadError.name });
  return !uploadError;
}

// Les fichiers d'une vidéo, lus dans le stockage même (sans cache), avec leur identifiant : c'est lui
// que l'approbation retient, pour qu'un fichier échangé après coup ne puisse pas être publié.
export async function readVideoFiles(videoPath: string, thumbnailPath: string) {
  const bucket = createAdminClient().storage.from("shop-videos");
  const read = async (path: string) => {
    const info = await bucket.info(path);
    if (info.error) return null;
    const file = await bucket.download(path);
    return file.error ? null : { id: info.data.id, bytes: new Uint8Array(await file.data.arrayBuffer()) };
  };
  const [video, thumbnail] = await Promise.all([read(videoPath), read(thumbnailPath)]);
  return video && thumbnail ? { video, thumbnail } : null;
}

export async function approveVideo(videoId: string, videoObject: string, thumbnailObject: string): Promise<boolean> {
  const { error } = await createAdminClient().rpc("approve_video", {
    p_video_id: videoId,
    p_video_object: videoObject,
    p_thumbnail_object: thumbnailObject,
  });
  if (error && !isMissing(error)) console.error("Approbation d'une vidéo", { code: error.code });
  return !error || isMissing(error);
}
