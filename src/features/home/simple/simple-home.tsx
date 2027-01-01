import { ChevronRight, LifeBuoy } from "lucide-react";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { SponsoredRail } from "@/features/ads/components/sponsored-rail";
import { getHomeAds } from "@/features/ads/queries";
import { getStockColors, searchPieces } from "@/features/catalog/pieces";
import { getHomeFeed } from "@/features/catalog/queries";
import { catalogFiltersSchema } from "@/features/catalog/schemas";
import { DressingFavorites } from "@/features/dressing/components/favorites";
import { PieceCard } from "@/features/home/preview/piece-card";
import { YourSize } from "@/features/home/rayons/your-size";
import { Link } from "@/i18n/navigation";
import { localizedName } from "@/lib/utils/format";
import { productImageUrl } from "@/lib/utils/storage";
import { ColorWardrobe } from "./color-wardrobe";
import { MoreTiles } from "./more-tiles";

// L'accueil, pensé pour le téléphone : les annonces sponsorisées, entrer par une
// couleur, voir les dernières pièces, vendre, les boutiques, puis le reste du site en tuiles photo.
export async function SimpleHome() {
  const [t, home, locale] = await Promise.all([getTranslations("homeShop"), getTranslations("home"), getLocale()]);

  // L'accueil reste affichable si la base est momentanément injoignable.
  const [latest, shops, ads, colors] = await Promise.all([
    searchPieces(catalogFiltersSchema.parse({})).catch((error) => {
      console.error("Accueil : pièces indisponibles", error);
      return { pieces: [] };
    }),
    getHomeFeed().then((feed) => feed.shops).catch(() => []),
    getHomeAds().catch(() => []),
    getStockColors().catch(() => []),
  ]);

  return (
    <DressingFavorites next="/">
      <div className="fx-home">
        <SponsoredRail ads={ads} />
        {/* Une penderie de deux couleurs n'aide personne : elle attend d'en avoir trois. */}
        {colors.length >= 3 ? <ColorWardrobe colors={colors} /> : <h1 id="accueil-titre" className="sr-only">{t("title")}</h1>}

        {latest.pieces.length ? (
          <YourSize
            tiles={latest.pieces.map((piece, index) => ({
              key: `${piece.kind}-${piece.id}`,
              size: piece.size,
              family: piece.family ?? null,
              gender: piece.gender ?? null,
              tile: <PieceCard piece={piece} eager={index < 2} />,
            }))}
          />
        ) : (
          <section className="fx-section fx-pad">
            <h2 className="fx-title fx-title--small">{home("emptyTitle")}</h2>
            <p className="fx-lead">{home("emptyBody")}</p>
          </section>
        )}

        <section className="fx-section fx-pad" aria-labelledby="accueil-vendre">
          <div className="fx-sellcard fx-block" data-tone="lime">
            <div>
              <h2 id="accueil-vendre" className="fx-title fx-title--small">{t("sellTitle")}</h2>
              <p className="mt-1">{t("sellLead")}</p>
            </div>
            <Link prefetch={false} href="/vendre" className="fx-btn">{t("sellGo")}</Link>
          </div>
        </section>

        {shops.length ? (
          <section className="fx-section fx-pad" aria-labelledby="accueil-boutiques">
            <div className="fx-head">
              <h2 id="accueil-boutiques" className="fx-title fx-title--small">{t("shopsTitle")}</h2>
              <Link prefetch={false} href="/boutiques" className="fx-link">{t("shopsAll")}</Link>
            </div>
            <ul className="fx-shops">
              {shops.slice(0, 4).map((shop) => (
                <li key={shop.id}>
                  <Link prefetch={false} href={`/boutique/${shop.slug}`} className="fx-shop">
                    <span className="fx-shop__pics" aria-hidden="true">
                      {shop.previews.slice(0, 3).map((path) => (
                        <span key={path}>
                          <Image src={productImageUrl(path)} alt="" fill sizes="(min-width: 768px) 10vw, 30vw" />
                        </span>
                      ))}
                    </span>
                    <span className="block truncate font-bold" dir="auto">{shop.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {localizedName({ name_fr: shop.city_fr, name_ar: shop.city_ar }, locale)} · {home("shopPieces", { count: shop.product_count })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="fx-section fx-pad" aria-labelledby="accueil-plus">
          <h2 id="accueil-plus" className="fx-title fx-title--small">{t("moreTitle")}</h2>
          <MoreTiles />
          <ul className="fx-more fx-only-app">
            {/* L'application installée n'a pas de pied de page : l'aide et les réglages sont ici. */}
            <li>
              <Link prefetch={false} href="/support" className="fx-more__row">
                <span className="fx-more__icon"><LifeBuoy className="size-5" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{t("helpName")}</span>
                  <span className="block text-sm text-muted-foreground">{t("helpHint")}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </DressingFavorites>
  );
}
