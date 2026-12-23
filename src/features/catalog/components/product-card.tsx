import { BadgeCheck, UserRound } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { fromProduct, isOneSize, type Piece } from "@/features/catalog/card-item";
import type { ProductCardData } from "@/features/catalog/queries";
import { DressingHeart } from "@/features/dressing/components/favorites";
import { Hanger } from "@/features/dressing/components/hanger";
import { ShopMark } from "@/features/shops/components/shop-mark";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils/price";
import { CardFavorite } from "./card-favorite";
import { EditorialCard, EditorialRail, EditorialSkeleton } from "./editorial-card";
import { SHOW_VERIFIED_SHOP } from "@/features/dressing/flags";
import { scriptOf } from "@/lib/utils/script";

// La carte unique, pour une pièce de boutique comme pour une annonce de particulier : la photo en 4/5,
// le prix bien lisible, la taille et l'état sur une ligne, puis qui vend (boutique vérifiée ou particulier).
// « legacy » : la carte historique, gardée telle quelle pour l'accueil (zone figée). « editorial » : la carte A.
export type CardVariant = "legacy" | "editorial";

export function ProductCard({
  piece,
  sizes = "(min-width: 1024px) 22vw, 46vw",
  className,
  variant = "legacy",
}: {
  piece: Piece;
  sizes?: string;
  className?: string;
  variant?: CardVariant;
}) {
  if (variant === "editorial") return <EditorialCard piece={piece} sizes={sizes} className={className} />;
  return <LegacyCard piece={piece} sizes={sizes} className={className} />;
}

function LegacyCard({ piece, sizes, className }: { piece: Piece; sizes: string; className?: string }) {
  const t = useTranslations("product");
  const people = useTranslations("homePreview");
  const conditions = useTranslations("conditions");
  const locale = useLocale();
  const size = piece.size ? (isOneSize(piece.size) ? t("oneSize") : t("sizeShort", { size: piece.size })) : null;
  const details = [size, piece.condition && conditions(piece.condition)].filter(Boolean).join(" · ");

  return (
    <article className={cn("luxe-card card-rise group", className)}>
      <div className="relative">
        <Link href={piece.href} className="luxe-card__media">
          {piece.imageUrl ? (
            <Image
              src={piece.imageUrl}
              alt={piece.title}
              fill
              sizes={sizes}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <span className="luxe-card__empty">
              <Hanger className="luxe-card__hanger" />
              <span className="sr-only">{t("noPhoto")}</span>
            </span>
          )}
          {piece.reserved ? <span className="luxe-card__badge">{t("reserved")}</span> : null}
        </Link>
        <span className="absolute end-2 top-2">
          {piece.kind === "product" ? <CardFavorite productId={piece.id} title={piece.title} /> : <DressingHeart listingId={piece.id} title={piece.title} />}
        </span>
      </div>
      <Link href={piece.href} tabIndex={-1} className="luxe-card__body">
        <p className="luxe-card__price">{formatPrice(piece.priceMillimes, locale)}</p>
        <h3 className="luxe-card__title" dir="auto" data-script={scriptOf(piece.title)}>
          {piece.brand ? <span className="luxe-card__brand">{piece.brand} · </span> : null}
          {piece.title}
        </h3>
        {details ? <p className="luxe-card__meta">{details}</p> : null}
        <p className="luxe-card__seller">
          {piece.pro ? (
            <ShopMark name={piece.sellerName} logoPath={piece.sellerLogoPath} size="xs" />
          ) : (
            <span className="seller-person" aria-hidden="true">
              <UserRound className="size-3" strokeWidth={2.4} />
            </span>
          )}
          <span className="truncate" dir="auto">
            {piece.pro ? piece.sellerName : `${people("person")} · ${piece.sellerName.split(" ")[0]}`}
          </span>
          {piece.pro && SHOW_VERIFIED_SHOP ? (
            <BadgeCheck className="luxe-card__verified" aria-label={t("verifiedShop")} role="img" />
          ) : null}
        </p>
      </Link>
    </article>
  );
}

export function ProductGrid({ products, variant = "legacy" }: { products: ProductCardData[]; variant?: CardVariant }) {
  if (variant === "editorial") {
    return (
      <ul className="pc-grid">
        {products.map((product) => (
          <li key={product.id}>
            <EditorialCard piece={fromProduct(product)} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw" />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="luxe-grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard piece={fromProduct(product)} />
        </li>
      ))}
    </ul>
  );
}

export function ProductRail({ products, variant = "legacy", label }: { products: ProductCardData[]; variant?: CardVariant; label?: string }) {
  if (variant === "editorial") return <EditorialRail pieces={products.map(fromProduct)} label={label} />;
  return (
    <div className="rail-scroll -mx-[18px] flex gap-3 overflow-x-auto px-[18px] md:mx-0 md:px-0">
      {products.map((product) => (
        <ProductCard key={product.id} piece={fromProduct(product)} sizes="(min-width: 768px) 13rem, 10rem" className="w-40 shrink-0 snap-start md:w-52" />
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 8, variant = "legacy" }: { count?: number; variant?: CardVariant }) {
  if (variant === "editorial") return <EditorialSkeleton count={count} />;
  return (
    <div aria-hidden="true" className="luxe-grid">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className="aspect-[4/5] animate-pulse rounded-[var(--radius-m)] bg-muted" />
          <div className="mt-2 h-5 w-1/3 animate-pulse rounded bg-muted" />
          <div className="mt-1.5 h-4 w-3/4 animate-pulse rounded bg-muted" />
          <div className="mt-1 h-4 w-1/2 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
