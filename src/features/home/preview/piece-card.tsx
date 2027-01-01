import { useTranslations } from "next-intl";
import { PieceTile } from "@/components/piece/piece-tile";
import { CardFavorite } from "@/features/catalog/components/card-favorite";
import type { CatalogPiece } from "@/features/catalog/pieces";
import { DressingHeart } from "@/features/dressing/components/favorites";

// La carte unique : la même pour une pièce de friperie et une annonce de particulier.
export function PieceCard({ piece, sizes, className, eager = false }: { piece: CatalogPiece; sizes?: string; className?: string; eager?: boolean }) {
  const t = useTranslations("homePreview");
  const conditions = useTranslations("conditions");

  return (
    <PieceTile
      href={piece.href}
      title={piece.title}
      priceMillimes={piece.priceMillimes}
      imageUrl={piece.imageUrl}
      noPhoto={t("noPhoto")}
      size={piece.size}
      family={piece.family}
      gender={piece.gender}
      detail={piece.condition && conditions(piece.condition)}
      seller={piece.pro ? piece.sellerName : `${t("person")} · ${piece.sellerName.split(" ")[0]}`}
      badge={piece.reserved ? t("reserved") : null}
      heart={piece.kind === "product" ? <CardFavorite productId={piece.id} title={piece.title} /> : <DressingHeart listingId={piece.id} title={piece.title} />}
      eager={eager}
      sizes={sizes}
      className={className}
    />
  );
}
