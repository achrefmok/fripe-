import { describe, expect, it } from "vitest";
import { checkoutSchema } from "@/features/orders/schemas";

const order = {
  productIds: ["5b0b5b0b-1111-4222-8333-444455556666"],
  pickupShopIds: [],
  recipientName: "Lina Test",
  phone: "22 123 456",
  governorateId: 1,
  cityId: 2,
  addressLine: "12 rue de Marseille",
  needsAddress: true,
  expectedTotal: 45000,
};
const errors = (value: object) =>
  Object.fromEntries((checkoutSchema.safeParse(value).error?.issues ?? []).map((issue) => [issue.path.join("."), issue.message]));

describe("formulaire de commande", () => {
  it("accepte une commande complète", () => expect(errors(order)).toEqual({}));

  it("signale toutes les erreurs d'un coup, gouvernorat compris", () => {
    expect(errors({ ...order, recipientName: "", phone: "1", governorateId: 0, cityId: 0, addressLine: "" })).toEqual({
      recipientName: "nameTooShort",
      phone: "phoneInvalid",
      governorateId: "governorateRequired",
      addressLine: "addressRequired",
    });
  });

  it("n'exige pas d'adresse pour un retrait en boutique", () => {
    expect(errors({ ...order, needsAddress: false, governorateId: 0, cityId: 0, addressLine: "" })).toEqual({});
  });
});
