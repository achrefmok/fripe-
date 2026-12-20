"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { AUDIENCES } from "@/features/catalog/audience";
import { CONDITIONS } from "@/features/catalog/constants";
import type { CatalogFilters } from "@/features/catalog/schemas";
import { Link } from "@/i18n/navigation";
import { rememberSearch, SearchSuggest } from "./search-suggest";

type Option = { value: string; nameFr: string; nameAr: string };

// Un seul formulaire GET, mêmes paramètres qu'avant : la recherche, puis le bouton « الفلاتر » (tiroir :
// taille, prix, état, marque, pour qui), le tri et la wilaya, qui s'appliquent dès qu'on les change.
// La catégorie vient des pastilles au-dessus ; elle suit le formulaire dans un champ caché.
export function CatalogFiltersForm({ filters, governorates }: { filters: CatalogFilters; governorates: Option[] }) {
  const t = useTranslations("catalog");
  const conditions = useTranslations("conditions");
  const audience = useTranslations("audience");
  const common = useTranslations("common");
  const locale = useLocale();
  const drawer = useRef<HTMLDialogElement>(null);
  const active = [filters.taille, filters.marque, filters.etat, filters.pour, filters.prixMin, filters.prixMax].filter(Boolean).length;

  const label = (option: Option) => (locale === "ar" ? option.nameAr : option.nameFr);
  const submitOnChange = (event: React.ChangeEvent<HTMLSelectElement>) => event.currentTarget.form?.requestSubmit();

  return (
    <form
      action=""
      method="get"
      onSubmit={(event) => rememberSearch(String(new FormData(event.currentTarget).get("q") ?? ""))}
    >
      {filters.categorie ? <input type="hidden" name="categorie" value={filters.categorie} /> : null}

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <SearchSuggest defaultValue={filters.q ?? ""} placeholder={t("searchPlaceholder")} label={t("searchLabel")} />
        </div>
        <Button type="submit" className="h-12">{t("search")}</Button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-11 gap-2"
          aria-haspopup="dialog"
          aria-controls="catalog-filters"
          onClick={() => drawer.current?.showModal()}
        >
          <SlidersHorizontal aria-hidden="true" />
          {t("filters")}
          {active ? <span className="lx-filter-count">{active}</span> : null}
        </Button>

        <label className="lx-select">
          <span className="sr-only">{t("sort")}</span>
          <NativeSelect name="tri" defaultValue={filters.tri} onChange={submitOnChange} className="h-11">
            <option value="recent">{t("sortRecent")}</option>
            <option value="popular">{t("sortPopular")}</option>
            <option value="price_asc">{t("sortPriceAsc")}</option>
            <option value="price_desc">{t("sortPriceDesc")}</option>
          </NativeSelect>
        </label>

        <label className="lx-select">
          <span className="sr-only">{t("governorate")}</span>
          <NativeSelect name="gouvernorat" defaultValue={filters.gouvernorat ?? ""} onChange={submitOnChange} className="h-11">
            <option value="">{t("governorate")} · {t("all")}</option>
            {governorates.map((governorate) => (
              <option key={governorate.value} value={governorate.value}>{label(governorate)}</option>
            ))}
          </NativeSelect>
        </label>
      </div>

      <dialog
        ref={drawer}
        id="catalog-filters"
        aria-labelledby="catalog-filters-title"
        className="lx-drawer"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="lx-drawer__panel">
          <div className="flex items-center justify-between gap-3">
            <h2 id="catalog-filters-title" className="text-lg font-semibold">{t("filters")}</h2>
            <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={common("close")} onClick={() => drawer.current?.close()}>
              <X aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 grid gap-4">
            <div className="lx-field">
              <Label htmlFor="taille">{t("size")}</Label>
              <Input id="taille" name="taille" defaultValue={filters.taille} maxLength={20} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="lx-field">
                <Label htmlFor="prixMin">{t("priceMin")}</Label>
                <Input id="prixMin" name="prixMin" inputMode="decimal" defaultValue={filters.prixMin} />
              </div>
              <div className="lx-field">
                <Label htmlFor="prixMax">{t("priceMax")}</Label>
                <Input id="prixMax" name="prixMax" inputMode="decimal" defaultValue={filters.prixMax} />
              </div>
            </div>
            <div className="lx-field">
              <Label htmlFor="etat">{t("condition")}</Label>
              <NativeSelect id="etat" name="etat" defaultValue={filters.etat ?? ""}>
                <option value="">{t("all")}</option>
                {CONDITIONS.map((condition) => (
                  <option key={condition} value={condition}>{conditions(condition)}</option>
                ))}
              </NativeSelect>
            </div>
            <div className="lx-field">
              <Label htmlFor="marque">{t("brand")}</Label>
              <Input id="marque" name="marque" defaultValue={filters.marque} maxLength={60} />
            </div>
            <div className="lx-field">
              <Label htmlFor="pour">{audience("label")}</Label>
              <NativeSelect id="pour" name="pour" defaultValue={filters.pour ?? ""}>
                <option value="">{audience("all")}</option>
                {AUDIENCES.map((value) => (
                  <option key={value} value={value}>{audience(value)}</option>
                ))}
              </NativeSelect>
            </div>
          </div>

          <div className="lx-drawer__actions">
            <Button type="submit" className="h-12 flex-1">{t("apply")}</Button>
            <Link href="/catalogue" className="inline-flex h-12 items-center px-3 text-sm font-medium underline underline-offset-4">
              {t("reset")}
            </Link>
          </div>
        </div>
      </dialog>
    </form>
  );
}
