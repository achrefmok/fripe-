import type { DressingItem } from "@/features/dressing/queries";
import type { MarketItem } from "@/features/marketplace/queries";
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
  // Carte éditoriale seulement (la carte historique de l'accueil les ignore).
  status?: "available" | "reserved" | "sold";
  publishedAt?: string | null;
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
    status: product.status,
    publishedAt: product.publishedAt,
  };
}

// Une annonce du Vide-Dressing, lue par la même carte.
export function fromDressingItem(item: DressingItem): Piece {
  return {
    kind: "listing",
    id: item.id,
    href: `/annonce/${item.id}`,
    title: item.title,
    brand: item.brand,
    priceMillimes: item.priceMillimes,
    condition: item.condition,
    size: item.size,
    imageUrl: item.imageUrl,
    reserved: item.reserved,
    sellerName: item.sellerName,
    sellerLogoPath: null,
    pro: false,
    status: item.reserved ? "reserved" : "available",
    publishedAt: item.publishedAt,
  };
}

// Une pièce de la Marketplace (annonce de particulier ou produit de boutique). Pas de date : jamais « جديد ».
export function fromMarketItem(item: MarketItem): Piece {
  return {
    kind: item.kind,
    id: item.id,
    href: item.href,
    title: item.title,
    brand: null,
    priceMillimes: item.priceMillimes,
    condition: item.condition,
    size: null,
    imageUrl: item.imageUrl,
    reserved: item.reserved,
    sellerName: item.sellerName,
    sellerLogoPath: item.shopLogoPath,
    pro: item.sellerType === "pro",
    status: item.reserved ? "reserved" : "available",
  };
}

const FRESH_MS = 48 * 60 * 60 * 1000;

// « جديد » seulement avec une date de publication fiable, de moins de 48 h, et pour une pièce encore disponible.
// Lu au rendu serveur de la page (ISR compris) : l'heure du rendu fait foi.
export function isFresh(piece: Piece, now = Date.now()) {
  if (!piece.publishedAt || piece.status === "reserved" || piece.status === "sold" || piece.reserved) return false;
  const published = Date.parse(piece.publishedAt);
  return Number.isFinite(published) && published <= now && now - published < FRESH_MS;
}

// « TU » (taille unique) se lit « قيس موحّد » : la clé de message s'en charge.
export function isOneSize(size: string | null | undefined) {
  return Boolean(size && /^(tu|t\.u\.?|taille unique)$/i.test(size.trim()));
}
