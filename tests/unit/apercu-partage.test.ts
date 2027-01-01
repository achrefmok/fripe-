import { describe, expect, it } from "vitest";
import { SHARE_IMAGE, shareMetadata } from "@/components/seo/share-metadata";

describe("aperçu de partage", () => {
  it("prend l'image de la page, sinon celle de Friptex", () => {
    expect(shareMetadata({ title: "Veste" }).openGraph?.images).toEqual([SHARE_IMAGE]);
    expect(shareMetadata({ title: "Veste", image: "/v.jpg" }).openGraph?.images).toEqual(["/v.jpg"]);
  });

  it("met la description sur une ligne, sans dépasser 160 caractères", () => {
    expect(shareMetadata({ description: "Une veste\n en  jean" }).description).toBe("Une veste en jean");
    expect(shareMetadata({ description: "a".repeat(400) }).description?.length).toBeLessThanOrEqual(160);
  });
});
