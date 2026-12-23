import { Hanger } from "@/features/dressing/components/hanger";
import { cn } from "@/lib/utils";

// Photo absente : un cintre dans un cadre 4/5. `label` est lu par les lecteurs d'écran (ex. product.noPhoto).
export function ImagePlaceholder({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("fx-placeholder", className)} role="img" aria-label={label}>
      <Hanger />
    </span>
  );
}
