import { useTranslations } from "next-intl";
import { PieceTile } from "@/components/piece/piece-tile";
import type { ProductCardData } from "@/features/catalog/queries";
import { productImageUrl } from "@/lib/utils/storage";
import { CardFavorite } from "./card-favorite";

// Une pièce de friperie, sur le carreau commun à tout le site.
export function ProductCard({ product, className }: { product: ProductCardData; className?: string }) {
  const t = useTranslations("product");

  return (
    <PieceTile
      href={`/produit/${product.id}`}
      title={product.title}
      priceMillimes={product.priceMillimes}
      imageUrl={product.imagePath ? productImageUrl(product.imagePath) : null}
      noPhoto={t("noPhoto")}
      size={product.size}
      detail={product.brand ?? (product.size ? null : t("unique"))}
      seller={product.shopName}
      badge={product.status === "reserved" ? t("reserved") : null}
      heart={<CardFavorite productId={product.id} title={product.title} />}
      className={className}
    />
  );
}

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  return (
    <div className="luxe-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function ProductRail({ products }: { products: ProductCardData[] }) {
  return (
    <div className="fx-rail rail-scroll">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="luxe-grid">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className="aspect-[4/5] animate-pulse bg-muted" />
          <div className="mt-2 h-4 w-3/4 animate-pulse bg-muted" />
          <div className="mt-1 h-4 w-1/2 animate-pulse bg-muted" />
        </div>
      ))}
    </div>
  );
}
