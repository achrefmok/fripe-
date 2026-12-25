import { getLocale, getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { EmptyState } from "@/components/layout/empty-state";
import { StreetSign } from "@/components/layout/street-sign";
import { Pagination } from "@/features/admin/components/pagination";
import { CatalogFiltersForm } from "@/features/catalog/components/catalog-filters";
import { CATALOG_PAGE_SIZE } from "@/features/catalog/constants";
import { getCategories, getPriceBounds, searchProducts } from "@/features/catalog/queries";
import { catalogFiltersSchema } from "@/features/catalog/schemas";
import { Garment } from "@/features/home/components/garment";
import { universeFor } from "@/features/home/universes";
import { getLocations } from "@/features/shops/queries";
import { Link } from "@/i18n/navigation";
import { subcategoriesOf } from "@/features/catalog/category-scope";
import { ProductCard } from "@/features/catalog/components/product-card";
import { fromProduct } from "@/features/catalog/card-item";
import { catalogQuery } from "@/features/catalog/catalog-params";
import { ScrollChips } from "@/features/catalog/components/scroll-chips";
import { X } from "lucide-react";
import { formatPrice, parsePriceToMillimes } from "@/lib/utils/price";

export async function generateMetadata() {
  const t = await getTranslations("catalog");
  return { title: t("title") };
}

export default async function CataloguePage({ searchParams }: PageProps<"/[locale]/catalogue">) {
  const filters = catalogFiltersSchema.parse(await searchParams);

  const [{ products, total }, categories, locations, bounds, t, conditions, audience, locale] = await Promise.all([
    searchProducts(filters),
    getCategories(),
    getLocations(),
    // Bornes du curseur de prix : sans elles (erreur, catalogue vide), le tiroir garde les champs numériques.
    getPriceBounds().catch(() => null),
    getTranslations("catalog"),
    getTranslations("conditions"),
    getTranslations("audience"),
    getLocale(),
  ]);

  // Une sous-catégorie reste dans l'univers de sa catégorie racine.
  const selected = categories.find((category) => category.slug === filters.categorie);
  const root = categories.find((category) => category.id === selected?.parentId) ?? selected;
  const universe = root ? universeFor(root.slug) : null;

  const { page, ...rest } = filters;
  const hasCriteria = Object.entries(rest).some(([key, value]) => key !== "tri" && value);
  const params = Object.fromEntries(
    Object.entries(rest).filter(([, value]) => value),
  ) as Record<string, string>;

  const roots = categories.filter((category) => !category.parentId);
  const name = (category: { nameFr: string; nameAr: string }) => (locale === "ar" ? category.nameAr : category.nameFr);
  // Sous « Chaussures », le bandeau annonce aussi Sneakers : les baskets y sont incluses.
  const subs = root ? subcategoriesOf(categories, root).map(name) : [];
  const chipHref = (slug: string | null) => ({ pathname: "/catalogue" as const, query: { ...params, categorie: slug ?? undefined, page: undefined } });

  // Les filtres en cours, chacun en pastille qui le retire (lien : marche sans JavaScript). La catégorie a ses
  // pastilles au-dessus et le tri les siennes : « امسح الكل » les garde et retire tout le reste.
  const governorate = locations.find((location) => String(location.id) === filters.gouvernorat);
  const price = (value: string) => {
    const millimes = parsePriceToMillimes(value);
    return millimes === null ? value : formatPrice(millimes, locale);
  };
  const activeChips = [
    filters.q ? { key: "q", label: `« ${filters.q} »`, patch: { q: null } } : null,
    filters.taille ? { key: "taille", label: `${t("size")} ${filters.taille}`, patch: { taille: null } } : null,
    filters.prixMin || filters.prixMax
      ? {
          key: "prix",
          label: `${t("price")} ${filters.prixMin ? price(filters.prixMin) : "…"} – ${filters.prixMax ? price(filters.prixMax) : "…"}`,
          patch: { prixMin: null, prixMax: null },
        }
      : null,
    filters.etat ? { key: "etat", label: conditions(filters.etat), patch: { etat: null } } : null,
    filters.pour ? { key: "pour", label: audience("chip", { audience: audience(filters.pour) }), patch: { pour: null } } : null,
    filters.marque ? { key: "marque", label: filters.marque, patch: { marque: null } } : null,
    governorate ? { key: "gouvernorat", label: name(governorate), patch: { gouvernorat: null } } : null,
  ].filter((chip) => chip !== null);
  const cleared = { q: null, taille: null, marque: null, etat: null, gouvernorat: null, pour: null, prixMin: null, prixMax: null };
  const clearAllHref = { pathname: "/catalogue" as const, query: catalogQuery(filters, cleared) };

  const activeFilters = activeChips.length ? (
    <div className="ct-active" aria-label={t("filters")} role="group">
      {activeChips.map((chip) => (
        <Link
          key={chip.key}
          href={{ pathname: "/catalogue", query: catalogQuery(filters, chip.patch) }}
          className="fx-chip ct-active__chip"
          aria-label={`${t("reset")}: ${chip.label}`}
        >
          <bdi dir="auto">{chip.label}</bdi>
          <X className="fx-chip__remove" aria-hidden="true" />
        </Link>
      ))}
      <Link href={clearAllHref} className="ct-link">{t("clearAll")}</Link>
    </div>
  ) : null;

  return (
    <div className="souk-paper fx-type mx-auto max-w-[1200px] px-[18px] pb-24 pt-[18px] md:pb-16">
      {/* Friptex Luxe : le bandeau de l'univers, son vêtement qui se balance au cintre. */}
      <header
        className="lx-band"
        style={universe ? ({ "--u-surface": universe.surface, "--u-ink": universe.ink } as CSSProperties) : undefined}
      >
        <div className="min-w-0 flex-1">
          <StreetSign place="catalogue" className="mb-3" />
          <p className="lx-band__kicker">{t("bandKicker", { count: total })}</p>
          <h1 className="lx-band__title">{selected ? name(selected) : t("allTitle")}</h1>
          <p className="lx-band__subs">{subs.length ? subs.join(locale === "ar" ? "، " : ", ") : t("allSubs")}</p>
        </div>
        <Garment universe={universe ?? universeFor("tout")} className="lx-band__garment" />
      </header>

      <nav aria-label={t("categoriesLabel")}>
        <ScrollChips className="ct-cats">
          <Link href={chipHref(null)} aria-current={selected ? undefined : "page"} className="fx-chip">
            {t("all")}
          </Link>
          {roots.map((category) => (
            <Link key={category.id} href={chipHref(category.slug)} aria-current={root?.id === category.id ? "page" : undefined} className="fx-chip">
              {name(category)}
            </Link>
          ))}
        </ScrollChips>
      </nav>

      <div className="mt-4">
        <CatalogFiltersForm
          filters={filters}
          total={total}
          bounds={bounds}
          governorates={locations.map((location) => ({
            value: String(location.id),
            nameFr: location.nameFr,
            nameAr: location.nameAr,
          }))}
        />
      </div>

      {products.length ? activeFilters : null}

      <div className="mt-4">
        {products.length ? (
          // La carte unique : état, taille, boutique, favori et disponibilité sur chaque pièce.
          <ul className="pc-grid">
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard piece={fromProduct(product)} variant="editorial" sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={hasCriteria ? t("emptyTitle") : t("emptyCatalogTitle")}
            body={hasCriteria ? t("emptyBody") : t("emptyCatalogBody")}
            mood={hasCriteria ? "think" : "point"}
          >
            {/* Les pistes pour repartir : retirer un filtre, tout effacer, ou changer d'univers. */}
            {hasCriteria ? (
              <div className="grid gap-5">
                {activeFilters}
                {roots.length ? (
                  <div className="ct-suggest">
                    <p className="ct-suggest__title">{t("categoriesLabel")}</p>
                    <div className="ct-choices">
                      {roots.map((category) => (
                        <Link key={category.id} href={{ pathname: "/catalogue", query: { categorie: category.slug } }} className="fx-chip">
                          {name(category)}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </EmptyState>
        )}
      </div>

      <div className="ct-pages">
        <Pagination
          page={page}
          total={total}
          pageSize={CATALOG_PAGE_SIZE}
          basePath="/catalogue"
          params={params}
        />
      </div>
    </div>
  );
}
