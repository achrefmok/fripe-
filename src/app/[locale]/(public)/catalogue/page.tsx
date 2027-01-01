import { getLocale, getTranslations } from "next-intl/server";
import { CATEGORIES } from "@/components/layout/categories";
import { EmptyState } from "@/components/layout/empty-state";
import { shareMetadata } from "@/components/seo/share-metadata";
import { Pagination } from "@/features/admin/components/pagination";
import { subcategoriesOf } from "@/features/catalog/category-scope";
import { CatalogFiltersForm } from "@/features/catalog/components/catalog-filters";
import { CATALOG_PAGE_SIZE } from "@/features/catalog/constants";
import { MERGED_MAX_PAGES, searchPieces } from "@/features/catalog/pieces";
import { getCategories } from "@/features/catalog/queries";
import { catalogFiltersSchema } from "@/features/catalog/schemas";
import { DressingFavorites } from "@/features/dressing/components/favorites";
import { MyFitChip } from "@/features/fit/components/fit-chip";
import { PieceCard } from "@/features/home/preview/piece-card";
import { getLocations } from "@/features/shops/queries";
import { Link } from "@/i18n/navigation";

export async function generateMetadata() {
  const [t, meta] = await Promise.all([getTranslations("catalog"), getTranslations("meta.pages")]);
  return shareMetadata({ title: t("title"), description: meta("catalogue") });
}

const UNDER = "25";

export default async function CataloguePage({ searchParams }: PageProps<"/[locale]/catalogue">) {
  const filters = catalogFiltersSchema.parse(await searchParams);

  const [{ pieces, total, page }, categories, locations, t, common, nav, locale] = await Promise.all([
    searchPieces(filters),
    getCategories(),
    getLocations(),
    getTranslations("catalog"),
    getTranslations("common"),
    getTranslations("nav"),
    getLocale(),
  ]);

  // Une sous-catégorie reste dans le rayon de sa catégorie racine.
  const selected = categories.find((category) => category.slug === filters.categorie);
  const root = categories.find((category) => category.id === selected?.parentId) ?? selected;

  const rest = Object.fromEntries(Object.entries(filters).filter(([key]) => key !== "page"));
  const hasCriteria = Object.entries(rest).some(([key, value]) => key !== "tri" && value);
  const params = Object.fromEntries(Object.entries(rest).filter(([, value]) => value)) as Record<string, string>;
  const without = (...keys: string[]) => Object.fromEntries(Object.entries(params).filter(([key]) => !keys.includes(key)));

  const roots = categories.filter((category) => !category.parentId);
  const name = (category: { nameFr: string; nameAr: string }) => (locale === "ar" ? category.nameAr : category.nameFr);
  // « Hommes », « Femmes », « Enfants » : le nom touché dans les catégories devient le titre.
  const audience = CATEGORIES.find((category) => "pour" in category.query && category.query.pour === filters.pour);
  const title = selected ? name(selected) : audience ? nav(`categories.${audience.key}`) : filters.couleur ? t(`colorTitles.${filters.couleur}`) : t("piecesTitle");
  const subs = root ? subcategoriesOf(categories, root) : [];
  const to = (query: Record<string, string>) => ({ pathname: "/catalogue" as const, query });
  const quick = selected || filters.couleur || filters.vendeur || filters.mataille || filters.prixMax === UNDER;

  return (
    <DressingFavorites next="/catalogue">
      <div className="lx-catalogue fx-page">
        <a href="#pieces" className="sr-only focus:not-sr-only focus:m-3 focus:inline-block focus:bg-foreground focus:px-3 focus:py-2 focus:text-background">
          {common("skipToPieces")}
        </a>
        <header className="fx-pad">
          <h1 className="fx-title">{title}</h1>
          <p className="fx-lead">{t("piecesLead")}</p>
        </header>

        <nav aria-label={t("quickLabel")} className="fx-chips fx-pad mt-4">
          <Link href={to(without("categorie", "couleur", "vendeur", "mataille", "prixMax"))} aria-current={quick ? undefined : "page"} className="fx-chip">
            {t("all")}
          </Link>
          <MyFitChip params={without("mataille")} active={Boolean(filters.mataille)} />
          {roots.map((category) => (
            <Link
              key={category.id}
              href={to(root?.id === category.id ? without("categorie") : { ...params, categorie: category.slug })}
              aria-current={root?.id === category.id ? "page" : undefined}
              className="fx-chip"
            >
              {name(category)}
            </Link>
          ))}
          <Link
            href={to(filters.vendeur === "particulier" ? without("vendeur") : { ...params, vendeur: "particulier" })}
            aria-current={filters.vendeur === "particulier" ? "true" : undefined}
            className="fx-chip"
          >
            {t("persons")}
          </Link>
          <Link
            href={to(filters.prixMax === UNDER ? without("prixMax") : { ...params, prixMax: UNDER })}
            aria-current={filters.prixMax === UNDER ? "true" : undefined}
            className="fx-chip"
          >
            {t("under")}
          </Link>
        </nav>

        {/* Sous « Chaussures », les choix annoncent aussi Sneakers : les baskets y sont incluses. */}
        {subs.length ? (
          <nav aria-label={t("category")} className="lx-quick fx-pad">
            {subs.map((category) => (
              <Link
                key={category.id}
                href={to({ ...params, categorie: category.slug })}
                aria-current={selected?.id === category.id ? "true" : undefined}
                className="lx-quick__link"
              >
                {name(category)}
              </Link>
            ))}
          </nav>
        ) : null}

        <div className="fx-pad mt-3">
          <CatalogFiltersForm
            key={JSON.stringify(params)}
            filters={filters}
            categories={roots.map((category) => ({ value: category.slug, nameFr: category.nameFr, nameAr: category.nameAr }))}
            governorates={locations.map((location) => ({ value: String(location.id), nameFr: location.nameFr, nameAr: location.nameAr }))}
          />
          <h2 id="pieces" tabIndex={-1} className="catalogue-count mt-4 text-[15px]">
            <span role="status">{t("results", { count: total })}</span>
          </h2>
        </div>

        <div className="mt-3">
          {pieces.length ? (
            <ul className="luxe-grid luxe-grid--wide fx-pad">
              {pieces.map((piece, index) => (
                <li key={`${piece.kind}-${piece.id}`}>
                  <PieceCard piece={piece} eager={index < 2} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="fx-pad">
              <EmptyState
                title={hasCriteria ? t("emptyTitle") : t("emptyCatalogTitle")}
                body={hasCriteria ? t("emptyBody") : t("emptyCatalogBody")}
              />
              {hasCriteria ? <Link href="/catalogue" className="fx-btn mt-4">{t("seeAllPieces")}</Link> : null}
            </div>
          )}
        </div>

        <div className="fx-pad">
          <Pagination
            page={page}
            total={Math.min(total, MERGED_MAX_PAGES * CATALOG_PAGE_SIZE)}
            pageSize={CATALOG_PAGE_SIZE}
            basePath="/catalogue"
            params={params}
          />
        </div>
      </div>
    </DressingFavorites>
  );
}
