import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// Le nom reste en latin dans les deux langues : c'est une marque, pas un mot traduit.
export function Wordmark({ className }: { className?: string }) {
  return (
    <span dir="ltr" className={cn("fx-wordmark", className)}>
      Friptex
    </span>
  );
}

// La marque des barres de navigation : le nom seul, dans la police des titres.
export function BrandLink({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("fx-brand", className)}>
      <Wordmark />
    </Link>
  );
}
