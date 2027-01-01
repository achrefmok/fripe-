import { describe, expect, it } from "vitest";
import { isMeasuredPath, parseConsent } from "@/features/privacy/consent";

describe("mesure d'audience", () => {
  it.each(["/", "/fr", "/catalogue?q=veste", "/fr/produit/123", "/boutique/lina", "https://exemple.test/fr/cookies"])(
    "accepte la page publique %s",
    (path) => expect(isMeasuredPath(path)).toBe(true),
  );

  it.each([
    "/connexion",
    "/fr/inscription",
    "/panier",
    "/commande",
    "/fr/compte",
    "/compte/messages/1",
    "/vendeur/boutique/1",
    "/admin",
    "/support",
    "/stylist",
    "/tenues/nouvelle",
    "/annonce/1",
    "/lives/1",
    "/une-page-ajoutee-plus-tard",
  ])("exclut %s", (path) => expect(isMeasuredPath(path)).toBe(false));

  it("ne reconnaît qu'une réponse explicite", () => {
    expect(parseConsent("")).toBeNull();
    expect(parseConsent("fripe_mesure=1")).toBeNull();
    expect(parseConsent("autre_fripe_mesure=oui")).toBeNull();
    expect(parseConsent("a=b; fripe_mesure=oui; c=d")).toBe("oui");
    expect(parseConsent("fripe_mesure=non")).toBe("non");
  });
});
