// Chaque dressing a sa matière, tirée de son identifiant : la même personne garde toujours la même
// teinte, sans rien stocker. Le texte posé dessus dépasse 4,5:1.
const TONES = [
  { surface: "#c5e86c", ink: "#14130f" }, // citron vert
  { surface: "#ffc8dc", ink: "#14130f" }, // rose
  { surface: "#a6d2ff", ink: "#14130f" }, // ciel
  { surface: "#ff8c5a", ink: "#14130f" }, // orange
  { surface: "#ffd748", ink: "#14130f" }, // jaune
] as const;

export type DressingTone = (typeof TONES)[number];

export function dressingTone(sellerId: string): DressingTone {
  let hash = 0;
  for (const character of sellerId) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length];
}

// « Ines Ben Salah » donne « IB » ; un prénom seul donne ses deux premières lettres.
export function dressingMonogram(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "·";
  const letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
  return letters.toLocaleUpperCase();
}

// On n'affiche que le prénom : le nom complet d'un particulier n'a pas à s'étaler sur une vitrine.
export function dressingFirstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? "";
}
