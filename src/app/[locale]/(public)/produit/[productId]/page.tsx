import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ProductActions } from "@/features/catalog/components/product-actions";
import { ContactButton } from "@/features/messaging/components/contact-button";
import { ReportDialog } from "@/features/moderation/components/report-dialog";
import { ProductGallery } from "@/features/catalog/components/product-gallery";
import { ProductRail } from "@/features/catalog/components/product-card";
import {
  getCategories,
  getProduct,
  getShopOtherProducts,
  getReservationTtlMinutes,
  getSimilarProducts,
  getViewerProductState,
} from "@/features/catalog/queries";
import { Link } from "@/i18n/navigation";
import { getViewer } from "@/lib/permissions/viewer";
import { localizedName } from "@/lib/utils/format";
import { formatPrice } from "@/lib/utils/price";
import { colorLabel } from "@/features/catalog/product-options";
import { FlipTag } from "@/features/catalog/components/flip-tag";
import { ShopMark } from "@/features/shops/components/shop-mark";
import { BadgeCheck, DoorOpen, Store, Truck } from "lucide-react";
import { slotOfCategory } from "@/features/stylist/engine";
import { SHOW_VERIFIED_SHOP } from "@/features/dressing/flags";
import { scriptOf } from "@/lib/utils/script";

export async function generateMetadata({ params }: PageProps<"/[locale]/produit/[productId]">) {
  const { productId } = await params;
  const product = /^[0-9a-f-]{36}$/i.test(productId) ? await getProduct(productId) : null;
  return { title: product?.title ?? undefined };
}

export default async function ProductPage({ params }: PageProps<"/[locale]/produit/[productId]">) {
  const { productId } = await params;

  if (!/^[0-9a-f-]{36}$/i.test(productId)) {
    notFound();
  }

  const product = await getProduct(productId);

  if (!product?.shops) {
    notFound();
  }

  const [viewer, t, nav, footer, conditions, locale, similar, ttlMinutes, sameShop, categories] = await Promise.all([
    getViewer(),
    getTranslations("product"),
    getTranslations("nav"),
    getTranslations("footer"),
    getTranslations("conditions"),
    getLocale(),
    getSimilarProducts(product),
    getReservationTtlMinutes(),
    // Une section secondaire : si elle échoue, la fiche s'affiche sans elle.
    getShopOtherProducts(product.shops.id, product.id).catch(() => []),
    getCategories().catch(() => []),
  ]);

  // La cabine accepte les hauts, bas, chaussures et accessoires : le bouton n'apparaît que pour eux.
  const ownCategory = categories.find((entry) => entry.id === product.category_id);
  const rootSlug = ownCategory?.parentId ? categories.find((entry) => entry.id === ownCategory.parentId)?.slug : ownCategory?.slug;
  const outfitSlot = product.status === "available" ? slotOfCategory(rootSlug) : null;

  const state = viewer
    ? await getViewerProductState(product.id, viewer.id)
    : { isFavorite: false, inCart: false, reservation: null };

  const title = product.title ?? "";
  const details = [
    { label: t("size"), value: product.size },
    { label: t("brand"), value: product.brand },
    { label: t("color"), value: colorLabel(product.color, locale) },
    { label: t("condition"), value: product.condition && conditions(product.condition) },
  ].filter((detail) => detail.value);

  const availability = { available: "available", reserved: "reserved", sold: "sold" } as const;
  const city = product.shops.cities ? localizedName(product.shops.cities, locale) : null;
  const category = product.categories;

  return (
    <div className="souk-paper fx-type mx-auto max-w-[1200px] px-[18px] pb-24 pt-3.5 md:pb-12">
      {/* Fil d'Ariane : الدار › الكاتالوغ › الصنف › la pièce. */}
      <nav aria-label={t("breadcrumb")} className="lx-crumbs">
        <ol>
          <li>
            <Link href="/">{nav("home")}</Link>
          </li>
          <li>
            <Link href="/catalogue">{t("backToCatalogue")}</Link>
          </li>
          {category ? (
            <li>
              <Link href={{ pathname: "/catalogue", query: { categorie: category.slug } }}>{localizedName(category, locale)}</Link>
            </li>
          ) : null}
          <li aria-current="page" dir="auto" data-script={scriptOf(title)}>
            {title}
          </li>
        </ol>
      </nav>

      <div className="mt-2 flex flex-wrap items-start gap-8">
        <div className="lx-gallery">
          <ProductGallery images={product.product_images} title={title} />
          <span className="lx-gallery__unique">✦ {t("uniquePiece")}</span>
        </div>

        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
          {product.publication_status !== "published" ? (
            <p className="rounded-2xl bg-secondary px-3 py-2 text-sm font-medium">{t("draftNotice")}</p>
          ) : null}

          <Link href={`/boutique/${product.shops.slug}`} className="flex items-center gap-2.5 self-start">
            <ShopMark name={product.shops.name} logoPath={product.shops.logo_path} size="md" />
            <span className="flex flex-col">
              <span className="font-medium" dir="auto">{product.shops.name}</span>
              <span className="flex items-center gap-1 text-(length:--fs-xs) text-muted-foreground">
                {SHOW_VERIFIED_SHOP ? (
                  <>
                    {city ? `${city} · ` : ""}
                    <BadgeCheck className="size-4 text-success" aria-hidden="true" />
                    {t("verifiedShop")}
                  </>
                ) : city}
              </span>
            </span>
          </Link>

          <h1 className="fx-display font-display text-[clamp(32px,4vw,46px)] leading-[1.05]" dir="auto" data-script={scriptOf(title)}>
            {title}
          </h1>
          <p className="font-display text-[30px] leading-none text-goldink">
            {product.price_millimes ? formatPrice(product.price_millimes, locale) : null}
          </p>
          <p className="text-sm font-medium">{t(availability[product.status])}</p>

          <FlipTag
            specs={details.map((detail) => ({ label: detail.label, value: String(detail.value) }))}
            defectsTitle={t("defects")}
            defects={product.defects || t("noDefects")}
            reference={null}
            flipLabel={t("flipTag")}
            backLabel={t("flipBack")}
          />

          <ProductActions
            productId={product.id}
            title={title}
            status={product.status}
            signedIn={Boolean(viewer)}
            isFavorite={state.isFavorite}
            inCart={state.inCart}
            reservation={state.reservation}
            ttlMinutes={ttlMinutes}
          />

          {outfitSlot ? (
            <div className="grid gap-1">
              <Link
                href={{ pathname: "/tenues/nouvelle", query: { pieces: product.id } }}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-foreground/80 px-5 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
              >
                <DoorOpen className="size-4" aria-hidden="true" />
                {t("composeOutfit")}
              </Link>
              <p className="text-center text-xs text-muted-foreground">{t("composeOutfitNote")}</p>
            </div>
          ) : null}

          {/* Livraison et retours : des données générales, le détail vit sur /livraison et /retours. */}
          <section className="lx-infobox" aria-label={t("deliveryLabel")}>
            <dl>
              <div>
                <dt>
                  <Truck className="size-4" aria-hidden="true" />
                  {t("deliveryLabel")}
                </dt>
                <dd>{t("deliveryLine")}</dd>
              </div>
              <div>
                <dt>
                  <Store className="size-4" aria-hidden="true" />
                  {t("pickupLabel")}
                </dt>
                <dd>{city ? t("pickupLine", { city }) : t("pickupShop")}</dd>
              </div>
            </dl>
            <p className="lx-infobox__links">
              <Link href="/livraison">{footer("delivery")}</Link>
              <span aria-hidden="true">·</span>
              <Link href="/retours">{footer("returns")}</Link>
            </p>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-muted-foreground">{t("question")}</span>
            <span className="flex flex-wrap justify-end">
              <ContactButton signedIn={Boolean(viewer)} next={`/produit/${product.id}`} shopId={product.shops.id} productId={product.id} />
              {viewer ? <ReportDialog targetType="product" targetId={product.id} /> : null}
            </span>
          </div>

          {product.description ? (
            <section>
              <h2 className="font-display text-xl">{t("description")}</h2>
              <p className="mt-1 leading-relaxed whitespace-pre-line text-muted-foreground" dir="auto">{product.description}</p>
            </section>
          ) : null}
        </div>
      </div>

      {sameShop.length ? (
        <section className="mt-11" aria-labelledby="meme-boutique">
          <div className="mb-3.5 flex items-baseline justify-between gap-3">
            <h2 id="meme-boutique" className="font-display text-[clamp(22px,3vw,30px)]" dir="auto">
              {t("sameShop", { shop: product.shops.name })}
            </h2>
            <Link href={`/boutique/${product.shops.slug}`} className="shrink-0 text-(length:--fs-xs) font-medium text-goldink hover:text-harissa">
              {t("sameShopAll")}
            </Link>
          </div>
          <ProductRail products={sameShop} variant="editorial" label={t("sameShop", { shop: product.shops.name })} />
        </section>
      ) : null}

      {similar.length ? (
        <section className="mt-11">
          <h2 className="mb-3.5 font-display text-[clamp(22px,3vw,30px)]">{t("similar")}</h2>
          <ProductRail products={similar} variant="editorial" label={t("similar")} />
        </section>
      ) : null}
    </div>
  );
}
