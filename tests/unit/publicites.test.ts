import { describe, expect, it } from "vitest";
import { adSchema, adStatus, isAdLink, todayInTunis } from "@/features/ads/schemas";

describe("annonces sponsorisées", () => {
  it("n'accepte qu'une page du site ou une adresse https", () => {
    for (const link of ["/", "/boutique/el-ksar", "https://exemple.tn", "https://exemple.tn/a?b=1"]) expect(isAdLink(link), link).toBe(true);
    for (const link of ["", "boutiques", "//pirate.tn", "/\\pirate.tn", "http://exemple.tn", "javascript:alert(1)", "https:///x"]) expect(isAdLink(link), link).toBe(false);
  });

  it("refuse une fin avant le début, accepte une annonce sans fin", () => {
    const ad = { id: null, advertiser: "Marque", titleFr: "Titre", titleAr: "عنوان", link: "/", startsOn: "2027-01-10", endsOn: "", position: "0" };
    expect(adSchema.safeParse(ad).data?.endsOn).toBeNull();
    expect(adSchema.safeParse({ ...ad, endsOn: "2027-01-09" }).error?.issues[0].message).toBe("endBeforeStart");
  });

  it("dit l'état d'une annonce au jour de Tunis", () => {
    const ad = { is_active: true, starts_on: "2027-01-10", ends_on: "2027-01-12" };
    expect(adStatus(ad, "2027-01-09")).toBe("scheduled");
    expect(adStatus(ad, "2027-01-12")).toBe("running");
    expect(adStatus(ad, "2027-01-13")).toBe("ended");
    expect(adStatus({ ...ad, is_active: false }, "2027-01-11")).toBe("paused");
    expect(todayInTunis(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  });
});
