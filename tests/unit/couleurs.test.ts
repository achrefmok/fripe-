import { describe, expect, it } from "vitest";
import { colorsIn, PIECE_COLORS } from "@/features/catalog/colors";
import { catalogFiltersSchema } from "@/features/catalog/schemas";
import ar from "@/messages/ar.json";
import fr from "@/messages/fr.json";

describe("couleurs de la penderie", () => {
  it("lit la couleur dans le texte d'une fiche, au féminin et au pluriel", () => {
    expect(colorsIn(["robe verte", "bottines noires taille 38", "فستان أحمر"])).toEqual(["rouge", "vert", "noir"]);
  });

  it("ne lit que des mots entiers", () => {
    expect(colorsIn(["arrosoir", "converse", "t-shirt redskins", "clairon"])).toEqual([]);
  });

  it("ignore une couleur inconnue dans l'adresse, et nomme les autres dans les deux langues", () => {
    expect(catalogFiltersSchema.parse({ couleur: "xyz" }).couleur).toBeUndefined();
    for (const messages of [fr, ar]) {
      expect(Object.keys(messages.catalog.colors)).toEqual(PIECE_COLORS);
      expect(Object.keys(messages.catalog.colorTitles)).toEqual(PIECE_COLORS);
    }
  });
});
