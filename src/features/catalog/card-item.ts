import type { Database } from "@/types/database";
import { productImageUrl } from "@/lib/utils/storage";
import type { ProductCardData } from "./queries";

type Condition = Database["public"]["Enums"]["product_condition"];

// Une pièce, qu'elle vienne d'une boutique ou d'un particulier : ce que la carte unique affiche.
export type Piece = {
  kind: "product" | "listing";
  id: string;
  href: string;
  title: string;
  brand: string | null;
  priceMillimes: number;
  condition: Condition | null;
  size: string | null;
  imageUrl: string | null;
  reserved: boolean;
  sellerName: string;
  sellerLogoPath: string | null;
  pro: boolean;
};

export function fromProduct(product: ProductCardData): Piece {
  return {
    kind: "product",
    id: product.id,
    href: `/produit/${product.id}`,
    title: product.title,
    brand: product.brand,
    priceMillimes: product.priceMillimes,
    condition: product.condition as Condition | null,
    size: product.size,
    imageUrl: product.imagePath ? productImageUrl(product.imagePath) : null,
    reserved: product.status === "reserved",
    sellerName: product.shopName,
    sellerLogoPath: product.shopLogoPath,
    pro: true,
  };
}

// « TU » (taille unique) se lit « قيس موحّد » : la clé de message s'en charge.
export function isOneSize(size: string | null | undefined) {
  return Boolean(size && /^(tu|t\.u\.?|taille unique)$/i.test(size.trim()));
}
