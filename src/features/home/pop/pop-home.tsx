import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { CutPhoto } from "@/components/piece/cut-photo";
import { ProductCard } from "@/features/catalog/components/product-card";
import { searchPieces } from "@/features/catalog/pieces";
import { getHomeFeed, type ProductCardData } from "@/features/catalog/queries";
import { catalogFiltersSchema } from "@/features/catalog/schemas";
import { DressingFavorites } from "@/features/dressing/components/favorites";
import { PieceCard } from "@/features/home/preview/piece-card";
import { Rayons } from "@/features/home/rayons/rayons";
import { YourSize } from "@/features/home/rayons/your-size";
import { getWalkPage } from "@/features/walk/queries";
import { Link } from "@/i18n/navigation";
import { localizedName } from "@/lib/utils/format";
import { formatPrice } from "@/lib/utils/price";
import { productImageUrl, publicVideoUrl } from "@/lib/utils/storage";
import { ColorOfDay, type ColorSwatch } from "./color-of-day";
import { FabricCloth } from "./fabric-cloth";
import { PileHero } from "./pile-hero";
import { PopMotion } from "./pop-motion";
import { getColorPicks, type ColorPick } from "./queries";
import "./pop-home.css";

const EMPTY_FEED = {
  arrivals: [],
  recent: [],
  popular: [],
  categories: [],
  shops: [],
} satisfies Awaited<ReturnType<typeof getHomeFeed>>;

const TONES = ["pink", "yellow", "sky", "mint", "orange", "lilac"] as const;

// Les couleurs proposées, et les mots qui les désignent dans les fiches (français, anglais, derja).
const COLORS = [
  { key: "blue", hex: "#3d6fd1", words: ["bleu", "blue", "marine", "navy", "jean", "denim", "azur", "ازرق", "أزرق", "زرق"] },
  { key: "red", hex: "#d6332f", words: ["rouge", "red", "bordeaux", "brique", "احمر", "أحمر", "حمر"] },
  { key: "black", hex: "#1b1416", words: ["noir", "black", "اسود", "أسود", "كحل", "سود"] },
  { key: "white", hex: "#f2ead9", words: ["blanc", "white", "ecru", "creme", "beige", "ivoire", "ابيض", "أبيض", "بيض", "بيج"] },
  { key: "brown", hex: "#7a4a2a", words: ["marron", "brun", "brown", "camel", "chocolat", "cognac", "بني", "قهوي"] },
  { key: "green", hex: "#3f9a5b", words: ["vert", "green", "kaki", "khaki", "olive", "اخضر", "أخضر", "خضر"] },
  { key: "pink", hex: "#f28bb6", words: ["rose", "pink", "fuchsia", "وردي", "روز"] },
  { key: "print", hex: "conic-gradient(#f28bb6, #ffd45e, #3f9a5b, #3d6fd1, #f28bb6)", words: ["imprime", "fleuri", "motif", "multicolore", "print", "floral", "carreaux", "raye", "مزركش", "ملون", "مورّد"] },
] as const;

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function colorSwatches(picks: ColorPick[], labels: Record<string, string>, locale: string): ColorSwatch[] {
  const used = new Set<string>();
  return COLORS.flatMap((color) => {
    const pieces = picks
      .filter((pick) => !used.has(pick.id) && color.words.some((word) => normalize(pick.color).includes(normalize(word))))
      .slice(0, 3);
    pieces.forEach((piece) => used.add(piece.id));
    return pieces.length
      ? [{
          key: color.key,
          label: labels[color.key],
          hex: color.hex,
          pieces: pieces.map((piece) => ({ id: piece.id, title: piece.title, imagePath: piece.imagePath, price: formatPrice(piece.priceMillimes, locale) })),
        }]
      : [];
  });
}

// La photo passe par l'optimiseur d'images du site : même origine, poids réduit, utilisable en WebGL.
function optimizedImage(url: string, width: number) {
  return `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=70`;
}

function SectionHead({ id, title, href, link }: { id: string; title: string; href?: string; link?: string }) {
  return (
    <div className="pp-head">
      <h2 id={id} className="pp-head__title">{title}</h2>
      {href ? (
        <Link prefetch={false} href={href} className="pp-head__link">{link}</Link>
      ) : null}
    </div>
  );
}

// L'accueil : les rayons, les pièces à ta taille, puis le tas à fouiller, les arrivages, la friperie de la
// semaine, la corde à linge, la couleur du jour, les friperies, la cabine, les vidéos et l'appel à vendre.
export async function PopHome() {
  const [t, nav, home, shop, locale] = await Promise.all([
    getTranslations("pop"),
    getTranslations("nav"),
    getTranslations("home"),
    getTranslations("homeShop"),
    getLocale(),
  ]);

  // L'accueil reste affichable si la base est momentanément injoignable.
  const [feed, walk, picks, latest] = await Promise.all([
    getHomeFeed().catch((error) => {
      console.error("Accueil : flux indisponible", error);
      return EMPTY_FEED;
    }),
    getWalkPage(null).catch(() => ({ items: [], nextCursor: null })),
    getColorPicks().catch(() => []),
    // Friperies et particuliers mêlés, comme dans le catalogue.
    searchPieces(catalogFiltersSchema.parse({})).catch(() => ({ pieces: [] })),
  ]);

  const withPhoto = [...feed.arrivals, ...feed.recent, ...feed.popular].filter(
    (item, index, all) => item.imagePath && all.findIndex((other) => other.id === item.id) === index,
  );
  const pile = withPhoto.slice(0, 10).map((item) => ({
    id: item.id,
    title: item.title,
    imagePath: item.imagePath!,
    price: formatPrice(item.priceMillimes, locale),
  }));
  const fresh = feed.recent.length ? feed.recent : feed.arrivals;
  const line = withPhoto.slice(-4);
  const fabric = withPhoto.find((item) => !line.includes(item)) ?? line[0];
  const cheapest = withPhoto.reduce<ProductCardData | null>(
    (low, item) => (item.priceMillimes > 0 && (!low || item.priceMillimes < low.priceMillimes) ? item : low),
    null,
  );
  const outfitPiece = withPhoto[1] ?? withPhoto[0];
  const spotlight = feed.shops[0];
  const colorLabels = Object.fromEntries(COLORS.map((color) => [color.key, t(`colors.${color.key}`)]));
  const swatches = colorSwatches(picks, colorLabels, locale);
  const chips = [
    { href: "/catalogue", label: t("chipAll") },
    { href: "/catalogue?prixMax=25", label: t("chipUnder") },
    ...feed.categories.slice(0, 4).map((category) => ({
      href: `/catalogue?categorie=${category.slug}`,
      label: localizedName({ name_fr: category.nameFr, name_ar: category.nameAr }, locale),
    })),
  ];

  return (
    <DressingFavorites next="/">
      <header className="fx-pad pb-5">
        <h1 className="fx-title">{shop("title")}</h1>
        <p className="fx-lead">{shop("lead")}</p>
      </header>
      <Rayons />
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
      ) : null}
      {/* Une limite à part : le haut de page s'active sans attendre les blocs du dessous. */}
      <Suspense>
        <PopMotion>
          <PileHero
            pieces={pile}
            labels={{ title: t("heroTitle"), lead: t("heroLead"), shuffle: t("shuffle"), featured: t("featuredLabel"), seePiece: t("seePiece") }}
          >
            <nav aria-label={t("chipsLabel")} className="pp-chips">
              {chips.map((chip, index) => (
                <Link key={chip.href} prefetch={false} href={chip.href} className="pp-chip" aria-current={index === 0 ? "true" : undefined}>
                  {chip.label}
                </Link>
              ))}
            </nav>
          </PileHero>

          {fresh.length ? (
            <section className="pp-wrap pp-section" aria-labelledby="pp-new">
              <SectionHead id="pp-new" title={t("newTitle")} href="/catalogue" link={home("seeAll")} />
              <ul className="luxe-grid pp-bleed">
                {fresh.slice(0, 8).map((item) => (
                  <li key={item.id}>
                    <ProductCard product={item} />
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="pp-wrap pp-section">
              <h2 className="pp-head__title">{home("emptyTitle")}</h2>
              <p className="mt-2 max-w-md text-muted-foreground">{home("emptyBody")}</p>
            </section>
          )}

          {spotlight ? (
            <section className="pp-wrap pp-section" aria-labelledby="pp-spot">
              <Link prefetch={false} href={`/boutique/${spotlight.slug}`} className="pp-spot">
                <span className="pp-spot__copy">
                  <span className="pp-pill">{t("shopSpotKicker")}</span>
                  <span id="pp-spot" className="pp-spot__title" dir="auto">{t("shopSpotTitle", { shop: spotlight.name })}</span>
                  <span className="pp-btn pp-btn--maroon">{t("shopSpotGo")}</span>
                </span>
                <span className="pp-spot__art" aria-hidden="true">
                  {spotlight.previews.slice(0, 3).map((path, index) => (
                    <span key={path} className="pp-sticker pp-spot__piece" style={{ "--i": index } as React.CSSProperties}>
                      <CutPhoto src={productImageUrl(path)} alt="" sizes="220px" />
                    </span>
                  ))}
                </span>
              </Link>
            </section>
          ) : null}

          {line.length >= 3 ? (
            <section className="pp-line" aria-labelledby="pp-line-titre">
              <div className="pp-wrap">
                <div className="pp-line__top">
                  <div className="pp-line__head">
                    <h2 id="pp-line-titre" className="pp-head__title">{t("lineTitle")}</h2>
                    <p className="pp-line__lead">{t("lineLead")}</p>
                    <Link prefetch={false} href="/chine" className="pp-btn pp-btn--maroon">{t("lineGo")}</Link>
                  </div>
                  {fabric?.imagePath ? (
                    <FabricCloth
                      href={`/produit/${fabric.id}`}
                      imageUrl={optimizedImage(productImageUrl(fabric.imagePath), 828)}
                      title={fabric.title}
                      price={formatPrice(fabric.priceMillimes, locale)}
                    />
                  ) : null}
                </div>
                <div className="pp-line__rope" aria-hidden="true" />
                <ul className="pp-line__items">
                  {line.map((item, index) => (
                    <li key={item.id} style={{ "--i": index } as React.CSSProperties}>
                      <Link prefetch={false} href={`/produit/${item.id}`} className="pp-line__item">
                        <span className="pp-line__peg" aria-hidden="true" />
                        <span className="pp-sticker pp-line__photo">
                          <CutPhoto src={productImageUrl(item.imagePath!)} alt="" sizes="(min-width: 768px) 220px, 40vw" />
                        </span>
                        <span className="pp-line__name" dir="auto">{item.title}</span>
                        <span className="pp-line__price">{formatPrice(item.priceMillimes, locale)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          {swatches.length ? <ColorOfDay title={t("colorTitle")} label={t("colorLabel")} swatches={swatches} /> : null}

          {feed.shops.length ? (
            <section className="pp-wrap pp-section" aria-labelledby="pp-shops">
              <SectionHead id="pp-shops" title={t("shopsTitle")} href="/boutiques" link={t("shopsAll")} />
              <ul className="pp-shops">
                {feed.shops.slice(0, 4).map((shop, index) => (
                  <li key={shop.id}>
                    <Link prefetch={false} href={`/boutique/${shop.slug}`} className="pp-shop" data-tone={TONES[index % TONES.length]}>
                      <span className="pp-shop__art" aria-hidden="true">
                        {shop.previews.slice(0, 3).map((path, pieceIndex) => (
                          <span key={path} className="pp-sticker pp-shop__piece" style={{ "--i": pieceIndex } as React.CSSProperties}>
                            <CutPhoto src={productImageUrl(path)} alt="" sizes="160px" />
                          </span>
                        ))}
                      </span>
                      <span className="pp-shop__name" dir="auto">{shop.name}</span>
                      <span className="pp-shop__meta">
                        {localizedName({ name_fr: shop.city_fr, name_ar: shop.city_ar }, locale)} · {home("shopPieces", { count: shop.product_count })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="pp-outfit" aria-labelledby="pp-outfit-titre">
            <div className="pp-wrap pp-outfit__inner">
              <div className="pp-outfit__copy">
                <h2 id="pp-outfit-titre" className="pp-outfit__title">{t("outfitTitle")}</h2>
                {cheapest ? <p className="pp-outfit__price">{t("outfitFrom", { price: formatPrice(cheapest.priceMillimes, locale) })}</p> : null}
                <Link prefetch={false} href="/tenues/nouvelle" className="pp-btn pp-btn--maroon">{t("outfitGo")}</Link>
                <nav className="pp-outfit__tools" aria-label={home("atelierLabel")}>
                  <Link prefetch={false} href="/stylist" className="pp-chip pp-chip--light">{nav("aiStylist")}</Link>
                  <Link prefetch={false} href="/chine" className="pp-chip pp-chip--light">{nav("chine")}</Link>
                  <Link prefetch={false} href="/walk" className="pp-chip pp-chip--light">{nav("walk")}</Link>
                  <Link prefetch={false} href="/lives" className="pp-chip pp-chip--light">{home("livesTitle")}</Link>
                </nav>
              </div>
              {outfitPiece?.imagePath ? (
                <Link prefetch={false} href={`/produit/${outfitPiece.id}`} className="pp-outfit__art" aria-label={outfitPiece.title}>
                  <span className="pp-sticker pp-sticker--big pp-outfit__piece">
                    <CutPhoto src={productImageUrl(outfitPiece.imagePath)} alt="" sizes="(min-width: 768px) 360px, 70vw" />
                  </span>
                </Link>
              ) : null}
            </div>
          </section>

          {walk.items.length ? (
            <section className="pp-wrap pp-section" aria-labelledby="pp-videos">
              <SectionHead id="pp-videos" title={t("videosTitle")} href="/walk" link={t("videosAll")} />
              <ul className="pp-videos rail-scroll">
                {walk.items.slice(0, 8).map((item) => (
                  <li key={item.id}>
                    <Link prefetch={false} href={{ pathname: "/walk", query: { v: item.id } }} className="pp-video">
                      <Image src={publicVideoUrl(item.thumbnailPath)} alt="" fill sizes="220px" className="object-cover" />
                      <span className="pp-video__label">
                        <span className="pp-video__title" dir="auto">{item.description?.split("\n")[0] || item.shop.name}</span>
                        <span className="pp-video__shop" dir="auto">{item.shop.name}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="pp-wrap pp-section" aria-labelledby="pp-sell">
            <div className="pp-sell">
              <div>
                <h2 id="pp-sell" className="pp-sell__title">{t("sellTitle")}</h2>
                <p className="pp-sell__lead">{t("sellLead")}</p>
              </div>
              <div className="pp-sell__actions">
                <Link prefetch={false} href="/vendre" className="pp-btn pp-btn--maroon">{t("sellGo")}</Link>
                <Link prefetch={false} href="/vide-dressing" className="pp-chip pp-chip--light">{nav("videDressing")}</Link>
                <Link prefetch={false} href="/marketplace" className="pp-chip pp-chip--light">{nav("marketplace")}</Link>
              </div>
            </div>
          </section>
        </PopMotion>
      </Suspense>
    </DressingFavorites>
  );
}
