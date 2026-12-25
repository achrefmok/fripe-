import { fx, type Mood } from "@/features/landing/fripex/mascot";
import { cn } from "@/lib/utils";

export type SoukMood = Mood;

/*
 * Friptex dans les « moments » de l'app (vide, aucun résultat, erreur) : le même dessin CSS que /decouvrir,
 * sans fichier image. On n'importe que la fonction de dessin, jamais la feuille de /decouvrir : il reste immobile.
 * Posé dans une arche kraft pour rester lisible en sombre (son trait est encre).
 */
export function SoukMascot({ mood, size = 0.5, className }: { mood: SoukMood; size?: number; className?: string }) {
  return (
    <span className={cn("souk-mascot", className)} aria-hidden="true">
      {fx(mood, size)}
    </span>
  );
}
