import { UserRound } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { SoftSkeleton } from "@/components/ui/skeleton";
import { StateBadge } from "@/components/ui/state-badge";
import { isFresh, isOneSize, type Piece } from "@/features/catalog/card-item";
import { DressingHeart } from "@/features/dressing/components/favorites";
import { ShopMark } from "@/features/shops/components/shop-mark";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils/price";
import { scriptOf } from "@/lib/utils/script";
import { CardFavorite } from "./card-favorite";
import { CardImage } from "./card-image";

/*
 * La carte éditoriale (direction A, Phase 3) : photo 4/5, prix d'abord, marque, titre sur deux lignes, taille et état,
 * puis qui vend. Mêmes données (Piece) pour la mode, le Vide-Dressing, la Marketplace, les favoris et les rails.
 * L'accueil garde la carte historique (variant « legacy ») : rien ici ne l'atteint.
 */
export function EditorialCard({ piece, sizes, className }: { piece: Piece; sizes: string; className?: string }) {
  const t = useTranslations("product");
  const people = useTranslations("homePreview");
  const conditions = useTranslations("conditions");
  const locale = useLocale();
  const status = piece.status === "sold" ? "sold" : piece.reserved || piece.status === "reserved" ? "reserved" : null;
  const fresh = !status && isFresh(piece);
  const size = piece.size ? (isOneSize(piece.size) ? t("oneSize") : t("sizeShort", { size: piece.size })) : null;
  const condition = piece.condition ? conditions(piece.condition) : null;
  const seller = piece.pro ? piece.sellerName : `${people("person")} · ${piece.sellerName.split(" ")[0]}`;

  return (
    <article className={cn("pc-card", status === "sold" && "is-sold", className)}>
      <div className="pc-card__frame">
        <Link href={piece.href} className="pc-card__media">
          {piece.imageUrl ? (
            <CardImage src={piece.imageUrl} alt={piece.title} sizes={sizes} fallbackLabel={t("noPhoto")} />
          ) : (
            <ImagePlaceholder label={t("noPhoto")} className="pc-card__placeholder" />
          )}
        </Link>
        {status ? (
          <StateBadge state={status} className="pc-card__state">
            {t(status)}
          </StateBadge>
        ) : fresh ? (
          <StateBadge state="new" className="pc-card__state">
            {t("newBadge")}
          </StateBadge>
        ) : null}
        <span className="pc-card__heart">
          {piece.kind === "product" ? <CardFavorite productId={piece.id} title={piece.title} /> : <DressingHeart listingId={piece.id} title={piece.title} />}
        </span>
      </div>
      <Link href={piece.href} tabIndex={-1} className="pc-card__body">
        <p className="pc-card__price">{formatPrice(piece.priceMillimes, locale)}</p>
        {piece.brand ? (
          <p className="pc-card__brand" dir="auto" data-script={scriptOf(piece.brand)}>
            {piece.brand}
          </p>
        ) : null}
        <h3 className="pc-card__title" dir="auto" data-script={scriptOf(piece.title)}>
          {piece.title}
        </h3>
        {size || condition ? (
          <p className="pc-card__meta">
            {size ? <bdi dir="auto">{size}</bdi> : null}
            {size && condition ? <span aria-hidden="true"> · </span> : null}
            {condition}
          </p>
        ) : null}
        <p className="pc-card__seller">
          {piece.pro ? (
            <ShopMark name={piece.sellerName} logoPath={piece.sellerLogoPath} size="xs" />
          ) : (
            <span className="seller-person" aria-hidden="true">
              <UserRound className="size-3" strokeWidth={2.4} />
            </span>
          )}
          <bdi dir="auto" className="truncate">
            {seller}
          </bdi>
        </p>
      </Link>
    </article>
  );
}

export function EditorialGrid({ pieces, sizes = "(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw" }: { pieces: Piece[]; sizes?: string }) {
  return (
    <ul className="pc-grid">
      {pieces.map((piece) => (
        <li key={`${piece.kind}-${piece.id}`}>
          <EditorialCard piece={piece} sizes={sizes} />
        </li>
      ))}
    </ul>
  );
}

export function EditorialRail({ pieces, label }: { pieces: Piece[]; label?: string }) {
  return (
    <ul className="pc-rail" aria-label={label}>
      {pieces.map((piece) => (
        <li key={`${piece.kind}-${piece.id}`}>
          <EditorialCard piece={piece} sizes="(min-width: 768px) 13rem, 10rem" />
        </li>
      ))}
    </ul>
  );
}

// Squelette du même gabarit que la carte (photo 4/5, prix, titre, détails) : rien ne saute au chargement.
export function EditorialSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="pc-grid">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="pc-skeleton">
          <SoftSkeleton className="pc-skeleton__media" />
          <SoftSkeleton className="pc-skeleton__line pc-skeleton__line--price" />
          <SoftSkeleton className="pc-skeleton__line" />
          <SoftSkeleton className="pc-skeleton__line pc-skeleton__line--short" />
        </div>
      ))}
    </div>
  );
}
