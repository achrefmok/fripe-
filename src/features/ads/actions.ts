"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getViewer } from "@/lib/permissions/viewer";
import { createClient } from "@/lib/supabase/server";
import { failure, rpcFailure, success, validationFailure, type ActionResult } from "@/lib/utils/action-result";
import { detectImageKind } from "@/lib/utils/image-file";
import { adSchema } from "./schemas";

const BUCKET = "sponsored-ads";
const MAX_BYTES = 3 * 1024 * 1024;

// Les politiques de la base restent la barrière : ce contrôle donne une erreur claire avant d'écrire.
async function adminClient() {
  const viewer = await getViewer();
  if (!viewer?.isAdmin || viewer.status !== "active" || viewer.aal !== "aal2") return null;
  return createClient();
}

function revalidateAds() {
  // Le groupe de routes fait partie du chemin : sans lui, l'accueil garderait son ancienne version.
  revalidatePath("/[locale]/(public)", "page");
  revalidatePath("/[locale]/(admin)/admin/publicites", "page");
}

export async function saveAd(form: FormData): Promise<ActionResult> {
  const parsed = adSchema.safeParse({
    id: form.get("id") || null,
    advertiser: form.get("advertiser"),
    titleFr: form.get("titleFr"),
    titleAr: form.get("titleAr"),
    link: form.get("link"),
    startsOn: form.get("startsOn"),
    endsOn: form.get("endsOn") ?? "",
    position: form.get("position") || 0,
  });
  if (!parsed.success) return validationFailure(parsed.error);

  const supabase = await adminClient();
  if (!supabase) return failure("forbidden");

  const { id, advertiser, titleFr, titleAr, link, startsOn, endsOn, position } = parsed.data;
  const values = { advertiser, title_fr: titleFr, title_ar: titleAr, link, starts_on: startsOn, ends_on: endsOn, position };
  const storage = supabase.storage.from(BUCKET);

  const file = form.get("image");
  let uploaded: string | null = null;

  if (file instanceof File && file.size) {
    if (file.size > MAX_BYTES) return failure("invalidInput", { image: "imageInvalid" });
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = detectImageKind(bytes);
    if (!kind) return failure("invalidInput", { image: "imageInvalid" });

    uploaded = `${crypto.randomUUID()}.${kind.extension}`;
    const { error } = await storage.upload(uploaded, bytes, { contentType: kind.mime, cacheControl: "31536000" });
    if (error) return failure("unexpected");
  } else if (!id) {
    return failure("invalidInput", { image: "imageRequired" });
  }

  let previous: string | null = null;
  if (id && uploaded) {
    const { data } = await supabase.from("sponsored_ads").select("image_path").eq("id", id).maybeSingle();
    previous = data?.image_path ?? null;
  }

  const { data, error } = id
    ? await supabase.from("sponsored_ads").update({ ...values, ...(uploaded ? { image_path: uploaded } : {}) }).eq("id", id).select("id")
    : await supabase.from("sponsored_ads").insert({ ...values, image_path: uploaded! }).select("id");

  if (error || !data.length) {
    if (uploaded) await storage.remove([uploaded]);
    return error ? rpcFailure(error) : failure("not_found");
  }
  if (previous) await storage.remove([previous]);

  revalidateAds();
  return success();
}

export async function setAdActive(id: string, active: boolean): Promise<ActionResult> {
  if (!z.uuid().safeParse(id).success) return failure("not_found");
  const supabase = await adminClient();
  if (!supabase) return failure("forbidden");

  const { error } = await supabase.from("sponsored_ads").update({ is_active: active }).eq("id", id);
  if (error) return rpcFailure(error);

  revalidateAds();
  return success();
}

export async function deleteAd(id: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(id).success) return failure("not_found");
  const supabase = await adminClient();
  if (!supabase) return failure("forbidden");

  const { data, error } = await supabase.from("sponsored_ads").delete().eq("id", id).select("image_path");
  if (error) return rpcFailure(error);
  if (data.length) await supabase.storage.from(BUCKET).remove(data.map((ad) => ad.image_path));

  revalidateAds();
  return success();
}
