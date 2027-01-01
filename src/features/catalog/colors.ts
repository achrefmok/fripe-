// Les couleurs de la penderie de l'accueil, et les mots qui les désignent dans les fiches. La recherche se
// fait dans le texte de la fiche (titre et couleur, sans accents) : bien des vendeurs n'écrivent la couleur
// que dans le titre.
const COLOR_WORDS = {
  rouge: "rouges?|bordeaux|red|احمر|أحمر|حمراء",
  bleu: "bleue?s?|marine|jeans?|denim|blue|navy|ازرق|أزرق|زرقاء|كحلي",
  jaune: "jaunes?|moutarde|dore|yellow|اصفر|أصفر|صفراء",
  vert: "verte?s?|kaki|olive|green|اخضر|أخضر|خضراء|كاكي",
  rose: "roses?|fuchsia|pink|وردي|وردية",
  noir: "noire?s?|black|اسود|أسود|سوداء",
  orange: "oranges?|rouille|corail|برتقالي|برتقالية",
  clair: "blanc|blancs|blanches?|beige|ecrue?|creme|white|ابيض|أبيض|بيضاء|بيج",
  marron: "marrons?|camel|chocolat|cognac|brown|بني|بنية",
  motifs: "fleurs?|fleurie?s?|motifs?|imprimee?s?|carreaux|rayee?s?|rayures?|multicolore|colorees?|متعدد الالوان|متعدد الألوان",
} as const;

export type PieceColor = keyof typeof COLOR_WORDS;
export const PIECE_COLORS = Object.keys(COLOR_WORDS) as PieceColor[];

// Des mots entiers : « rose » ne doit pas trouver « arrosoir ». Le même motif sert à la base et ici.
export function colorPattern(color: PieceColor) {
  return `(^|[^a-z])(${COLOR_WORDS[color]})([^a-z]|$)`;
}

// Les couleurs dont il existe au moins une pièce : aucune bande de la penderie ne mène à une page vide.
export function colorsIn(texts: string[]) {
  return PIECE_COLORS.filter((color) => {
    const pattern = new RegExp(colorPattern(color), "i");
    return texts.some((text) => pattern.test(text));
  });
}
