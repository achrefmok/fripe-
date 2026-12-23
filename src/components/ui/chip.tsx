import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// Puce de filtre ou de tri : 44 px de haut, état choisi par aria-pressed. `square` : grille de tailles.
// `onRemove` : puce de filtre actif qu'on retire (le libellé d'accessibilité est fourni par l'appelant).
export function Chip({
  pressed,
  square,
  removeLabel,
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & { pressed?: boolean; square?: boolean; removeLabel?: string }) {
  return (
    <button type="button" aria-pressed={pressed} aria-label={removeLabel} className={cn("fx-chip", square && "fx-chip--square", className)} {...props}>
      {children}
      {removeLabel ? <X className="fx-chip__remove" aria-hidden="true" /> : null}
    </button>
  );
}
