import { cn } from "@/lib/utils";

// Étiquette de prix en kraft. Le prix arrive déjà formaté par formatPrice (entiers sans décimales).
export function PriceTag({ price, className }: { price: string; className?: string }) {
  return <span className={cn("fx-tag", className)}>{price}</span>;
}
