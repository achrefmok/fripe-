// Écriture d'un texte court (titre, marque) : « latin » s'il contient des lettres latines et aucune lettre arabe.
// Sert à poser data-script : isolement bidi et, sous .fx-type, la police latine d'affichage.
export function scriptOf(text: string | null | undefined): "latin" | undefined {
  return text && /[A-Za-zÀ-ÿ]/.test(text) && !/[\u0600-\u06FF]/.test(text) ? "latin" : undefined;
}
