import { z } from "zod";
import { normalizeTunisianPhone } from "@/lib/validations/common";

export const checkoutSchema = z
  .object({
    productIds: z.array(z.uuid()).min(1).max(50),
    pickupShopIds: z.array(z.uuid()).max(50),
    recipientName: z.string().trim().min(2, "nameTooShort").max(80, "nameTooLong"),
    phone: z
      .string()
      .trim()
      .transform((value, context) => {
        const phone = normalizeTunisianPhone(value);
        if (!phone) {
          context.addIssue({ code: "custom", message: "phoneInvalid" });
          return z.NEVER;
        }

        return phone;
      }),
    governorateId: z.coerce.number().int().min(0),
    cityId: z.coerce.number().int().min(0),
    addressLine: z.string().trim().max(200, "textTooLong"),
    needsAddress: z.boolean(),
    expectedTotal: z.number().int().nonnegative().nullable(),
  })
  // `when` : l'adresse est contrôlée même si le nom ou le téléphone sont faux, pour tout signaler d'un coup.
  .refine((value) => !value.needsAddress || Boolean(value.governorateId), {
    path: ["governorateId"],
    error: "governorateRequired",
    when: () => true,
  })
  .refine((value) => !value.needsAddress || !value.governorateId || Boolean(value.cityId), {
    path: ["cityId"],
    error: "locationRequired",
    when: () => true,
  })
  .refine((value) => !value.needsAddress || (value.addressLine?.length ?? 0) >= 5, {
    path: ["addressLine"],
    error: "addressRequired",
    when: () => true,
  });

export const cancelOrderSchema = z.object({
  orderId: z.uuid(),
  reason: z.string().trim().max(300, "textTooLong"),
});

export const ORDER_FLOW = {
  delivery: ["pending", "confirmed", "preparing", "shipped", "delivered"],
  pickup: ["pending", "confirmed", "preparing", "delivered"],
} as const;

export function nextOrderStatus(status: string, fulfillment: "delivery" | "pickup") {
  const flow: readonly string[] = ORDER_FLOW[fulfillment];
  const index = flow.indexOf(status);
  return index >= 0 && index < flow.length - 1 ? flow[index + 1] : null;
}
