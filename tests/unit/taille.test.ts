import { describe, expect, it } from "vitest";
import { DEFAULT_FIT, decodeFit, encodeFit, type FitProfile, labelsOf, parseFit, sizeMatches, sizesOf, suitsFit } from "@/features/fit/size";

const man: FitProfile = { gender: "homme", height: 177, weight: 75, shoe: 42, chest: null, waist: null };

describe("ta taille", () => {
  it("retrouve l'exemple de la maquette : 1,77 m et 75 kg donnent M (50), 42 (W33), pointure 42", () => {
    expect(sizesOf(man)).toMatchObject({ top: "M", topNumber: 50, bottom: 42, bottomInches: 33, shoe: 42, chest: 99, waist: 84, exact: false });
  });

  it("grandit avec le poids, jamais l'inverse", () => {
    for (const gender of ["homme", "femme"] as const) {
      const waists = [45, 60, 75, 90, 110].map((weight) => sizesOf({ ...DEFAULT_FIT[gender], weight }).waist);
      expect([...waists].sort((a, b) => a - b)).toEqual(waists);
    }
  });

  it("suit les mesures données plutôt que l'estimation", () => {
    expect(sizesOf({ ...man, chest: 112, waist: 100 })).toMatchObject({ top: "XL", bottom: 50, bottomInches: 39, exact: true });
    expect(sizesOf({ ...man, chest: 112 }).exact).toBe(false);
  });

  it("reste lisible aux extrêmes des curseurs et des mesures", () => {
    for (const gender of ["homme", "femme"] as const) {
      for (const [height, weight] of [[145, 40], [200, 130], [145, 130], [200, 40]]) {
        for (const [chest, waist] of [[null, null], [70, 55], [150, 150]]) {
          const profile = { ...DEFAULT_FIT[gender], height, weight, chest, waist };
          expect(decodeFit(encodeFit(profile)), encodeFit(profile)).not.toBeNull();
        }
      }
    }
  });

  it("compare une taille mot à mot", () => {
    expect(sizeMatches("W33 L32", ["42", "W33"])).toBe(true);
    expect(sizeMatches("m / 38", ["M"])).toBe(true);
    expect(sizeMatches("XL", ["L"])).toBe(false);
    expect(sizeMatches("142", ["42"])).toBe(false);
    expect(sizeMatches(null, ["M"])).toBe(false);
  });

  it("ne confond pas la pointure 42 et le pantalon 42, ni les coupes", () => {
    const labels = labelsOf(sizesOf({ ...man, shoe: 44 }));
    expect(suitsFit({ size: "42", family: "bottom" }, labels, "homme")).toBe(true);
    expect(suitsFit({ size: "42", family: "shoes" }, labels, "homme")).toBe(false);
    expect(suitsFit({ size: "M", family: "top", gender: "femme" }, labels, "homme")).toBe(false);
    expect(suitsFit({ size: "M", family: "top", gender: "mixte" }, labels, "homme")).toBe(true);
    expect(suitsFit({ size: "M", family: null }, labels, "homme")).toBe(false);
  });

  it("l'adresse porte les tailles, jamais le poids ni les mesures", () => {
    expect(encodeFit(man)).toBe("homme.M.50.42.33.42");
    expect(decodeFit("homme.M.50.42.33.42")).toEqual({ gender: "homme", labels: labelsOf(sizesOf(man)) });
    for (const bad of ["", "homme", "homme.M.50.42.33", 'homme.M.50.42.33.42")', "enfant.M.50.42.33.42"]) expect(decodeFit(bad)).toBeNull();
  });

  it("relit ce qui est gardé sur l'appareil sans jamais planter", () => {
    expect(parseFit(JSON.stringify(man))).toEqual(man);
    expect(parseFit("{")).toBeNull();
    expect(parseFit('{"gender":"x"}')).toBeNull();
    expect(parseFit('{"gender":"femme","height":9999,"weight":"beaucoup"}')).toEqual({ ...DEFAULT_FIT.femme, height: 200 });
  });
});
