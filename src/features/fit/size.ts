// De la taille et du poids à la taille des vêtements, sans service extérieur. Deux tours de corps sont
// estimés (poitrine, taille), ou donnés par la personne ; le reste se lit dans les tableaux usuels.
// Tout est pur et testé (tests/unit/taille.test.ts).
export const FIT_GENDERS = ["homme", "femme"] as const;
export type FitGender = (typeof FIT_GENDERS)[number];

export type FitProfile = {
  gender: FitGender;
  height: number;
  weight: number;
  shoe: number;
  // Mesures prises au mètre ruban, en cm ; absentes, elles sont estimées.
  chest: number | null;
  waist: number | null;
};

export const FIT_LIMITS = {
  height: { min: 145, max: 200 },
  weight: { min: 40, max: 130 },
  shoe: { min: 35, max: 47 },
  chest: { min: 70, max: 150 },
  waist: { min: 55, max: 150 },
} as const;

export const DEFAULT_FIT: Record<FitGender, FitProfile> = {
  homme: { gender: "homme", height: 177, weight: 75, shoe: 42, chest: null, waist: null },
  femme: { gender: "femme", height: 165, weight: 62, shoe: 38, chest: null, waist: null },
};

export type FitSizes = {
  // La taille en lettres et la taille française du haut, la taille française et le W du bas.
  top: string;
  topNumber: number;
  bottom: number;
  bottomInches: number;
  shoe: number;
  chest: number;
  waist: number;
  exact: boolean;
};

const even = (value: number) => Math.round(value / 2) * 2;

// Droites calées sur un corps de référence : 1,77 m et 75 kg pour un homme (99 cm de poitrine, 84 cm
// de taille), 1,65 m et 62 kg pour une femme (90 et 73 cm). Une estimation, annoncée comme telle.
function estimate({ gender, height, weight }: Pick<FitProfile, "gender" | "height" | "weight">) {
  const bmi = weight / (height / 100) ** 2;
  return gender === "homme"
    ? { chest: 99 + 2.1 * (bmi - 23.9) + 0.2 * (height - 177), waist: 84 + 2.6 * (bmi - 23.9) + 0.1 * (height - 177) }
    : { chest: 90 + 2 * (bmi - 22.8) + 0.1 * (height - 165), waist: 73 + 2.3 * (bmi - 22.8) + 0.1 * (height - 165) };
}

// Bornes hautes du tour de poitrine, en cm.
const LETTERS: Record<FitGender, readonly (readonly [number, string])[]> = {
  homme: [[86, "XS"], [94, "S"], [102, "M"], [110, "L"], [118, "XL"], [Infinity, "XXL"]],
  femme: [[82, "XS"], [86, "S"], [94, "M"], [100, "L"], [107, "XL"], [Infinity, "XXL"]],
};

export function sizesOf(profile: FitProfile): FitSizes {
  const guess = estimate(profile);
  const chest = Math.round(profile.chest ?? guess.chest);
  const waist = Math.round(profile.waist ?? guess.waist);
  const men = profile.gender === "homme";

  return {
    top: LETTERS[profile.gender].find(([limit]) => chest <= limit)![1],
    topNumber: men ? even(chest / 2) : even((chest - 88) / 2 + 38),
    bottom: men ? even(waist / 2) : even((waist - 68) / 2 + 38),
    bottomInches: Math.round(waist / 2.54),
    shoe: profile.shoe,
    chest,
    waist,
    exact: profile.chest !== null && profile.waist !== null,
  };
}

// Les écritures d'une taille qui conviennent, par famille de pièces.
export type FitLabels = { top: string[]; bottom: string[]; shoes: string[] };

export function labelsOf(sizes: FitSizes): FitLabels {
  return {
    top: [sizes.top, String(sizes.topNumber)],
    // Un bas se vend aussi en lettres (jogging, jupe) : la lettre du haut sert de repère.
    bottom: [String(sizes.bottom), `W${sizes.bottomInches}`, sizes.top],
    shoes: [String(sizes.shoe)],
  };
}

export type FitFamily = keyof FitLabels;

const FAMILY_OF_ROOT: Record<string, FitFamily> = {
  hauts: "top",
  "vestes-manteaux": "top",
  robes: "top",
  bas: "bottom",
  chaussures: "shoes",
  sneakers: "shoes",
};

export function fitFamily(rootSlug: string | null | undefined): FitFamily | null {
  return (rootSlug && FAMILY_OF_ROOT[rootSlug]) || null;
}

// « w33 l32 », « M / 38 », « T. 42 » : on compare mot à mot, sans la casse.
export function sizeMatches(size: string | null | undefined, wanted: readonly string[]) {
  if (!size) return false;
  const words = size.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  return wanted.some((label) => words.includes(label.toUpperCase()));
}

export function suitsFit(piece: { size: string | null; family: FitFamily | null; gender?: string | null }, labels: FitLabels, gender: FitGender) {
  if (!piece.family) return false;
  if (piece.gender && piece.gender !== gender && piece.gender !== "mixte") return false;
  return sizeMatches(piece.size, labels[piece.family]);
}

// Le profil voyage dans l'adresse du catalogue sous une forme courte et sans mesure du corps :
// « homme.M.50.42.33.42 » (pour qui, haut en lettres et en chiffres, bas, bas en pouces, pointure).
export function encodeFit(profile: FitProfile) {
  const sizes = sizesOf(profile);
  return [profile.gender, sizes.top, sizes.topNumber, sizes.bottom, sizes.bottomInches, sizes.shoe].join(".");
}

export function decodeFit(value: string): { gender: FitGender; labels: FitLabels } | null {
  const found = /^(homme|femme)\.(XS|S|M|L|XL|XXL)\.(\d{2})\.(\d{2})\.(\d{2})\.(\d{2})$/.exec(value);
  if (!found) return null;
  const [, gender, top, topNumber, bottom, inches, shoe] = found;
  return {
    gender: gender as FitGender,
    labels: { top: [top, topNumber], bottom: [bottom, `W${inches}`, top], shoes: [shoe] },
  };
}

export function clampFit(value: number, key: keyof typeof FIT_LIMITS) {
  const { min, max } = FIT_LIMITS[key];
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function parseFit(raw: string | null): FitProfile | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<FitProfile>;
    if (data.gender !== "homme" && data.gender !== "femme") return null;
    const read = (key: "height" | "weight" | "shoe") =>
      typeof data[key] === "number" && Number.isFinite(data[key]) ? clampFit(data[key], key) : DEFAULT_FIT[data.gender!][key];
    const measure = (key: "chest" | "waist") =>
      typeof data[key] === "number" && Number.isFinite(data[key]) ? clampFit(data[key], key) : null;
    return { gender: data.gender, height: read("height"), weight: read("weight"), shoe: read("shoe"), chest: measure("chest"), waist: measure("waist") };
  } catch {
    return null;
  }
}
