"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  failure,
  rpcFailure,
  success,
  validationFailure,
  type ActionResult,
} from "@/lib/utils/action-result";
import { offerSchema, stockRequestSchema } from "./schemas";

const idSchema = z.uuid();

function revalidateShop(shopId: string) {
  revalidatePath(`/[locale]/vendeur/boutique/${shopId}`, "layout");
}

export async function createStockRequest(shopId: string, input: unknown): Promise<ActionResult> {
  if (!idSchema.safeParse(shopId).success) return failure("not_found");

  const parsed = stockRequestSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_stock_request", {
    p_shop_id: shopId,
    p_category_id: (parsed.data.categoryId || null) as string,
    p_size: parsed.data.size,
    p_color: parsed.data.color,
    p_brand: parsed.data.brand,
    p_budget_millimes: parsed.data.budget,
    p_message: parsed.data.message,
  });

  if (error) return rpcFailure(error);

  revalidatePath("/[locale]/compte/demandes", "page");
  return success();
}

export async function offerProduct(shopId: string, input: unknown): Promise<ActionResult> {
  const parsed = offerSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.rpc("offer_product", {
    p_request_id: parsed.data.requestId,
    p_product_id: parsed.data.productId,
    p_message: parsed.data.message,
  });

  if (error) return rpcFailure(error);

  revalidateShop(shopId);
  return success();
}

export async function closeStockRequest(requestId: string): Promise<ActionResult> {
  if (!idSchema.safeParse(requestId).success) return failure("not_found");

  const supabase = await createClient();
  const { error } = await supabase.rpc("close_stock_request", { p_request_id: requestId });

  if (error) return rpcFailure(error);

  revalidatePath("/[locale]/compte/demandes", "page");
  revalidatePath("/[locale]/vendeur", "layout");
  return success();
}
