"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { AUDIENCES } from "@/features/catalog/audience";
import { catalogQuery, DRAWER_FILTERS, SIZE_CHOICES } from "@/features/catalog/catalog-params";
import { CONDITIONS, SORTS } from "@/features/catalog/constants";
import type { CatalogFilters } from "@/features/catalog/schemas";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { rememberSearch, SearchSuggest } from "./search-suggest";
import { ScrollChips } from "./scroll-chips";

type Option = { value: string; nameFr: string; nameAr: string };
type Bounds = { min: number; max: number } | null;

const SORT_LABELS = {
  recent: "sortRecentShort",
  popular: "sortPopularShort",
  price_asc: "sortAscShort",
  price_desc: "sortDescShort",
} as const satisfies Record<(typeof SORTS)[number], string>;

// Au-delà, le compte en direct est jugé trop lent : le bouton repasse sur « طبّق ».
const COUNT_SLOW_MS = 1500;
const COUNT_DEBOUNCE_MS = 350;

// Un seul formulaire GET, mêmes paramètres qu'avant. Barre d'outils : « الفلاتر » (côté début de ligne, d'où s'ouvre
// le tiroir), la wilaya (appliquée dès qu'on la change), le tri en pastilles (liens), le nombre de pièces.
// Le tiroir : tailles, prix, état, pour qui, marque ; le bouton du bas annonce le nombre de pièces en direct.
// La catégorie vient des pastilles au-dessus ; elle suit le formulaire dans un champ caché, comme le tri.
export function CatalogFiltersForm({
  filters,
  governorates,
  total,
  bounds,
}: {
  filters: CatalogFilters;
  governorates: Option[];
  total: number;
  bounds: Bounds;
}) {
  const t = useTranslations("catalog");
  const conditions = useTranslations("conditions");
  const audience = useTranslations("audience");
  const common = useTranslations("common");
  const locale = useLocale();
  const form = useRef<HTMLFormElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const active = DRAWER_FILTERS.filter((key) => filters[key]).length;

  // Les choix du tiroir : contrôlés, pour la remise à zéro et le compte en direct.
  const [size, setSize] = useState(filters.taille);
  const [condition, setCondition] = useState(filters.etat ?? "");
  const [forWhom, setForWhom] = useState(filters.pour ?? "");
  const [brand, setBrand] = useState(filters.marque);
  const [prixMin, setPrixMin] = useState(filters.prixMin);
  const [prixMax, setPrixMax] = useState(filters.prixMax);

  // Chaque changement relance le compte (anti-rebond) ; 0 = rien changé depuis l'ouverture de la page.
  const [edits, setEdits] = useState(0);
  const [live, setLive] = useState({ count: total, slow: false });
  const edited = () => setEdits((value) => value + 1);

  useEffect(() => {
    if (!edits || !form.current) return;
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form.current)) {
      if (typeof value === "string" && value && key !== "page") params.set(key, value);
    }

    const controller = new AbortController();
    let slow: number | undefined;
    const start = window.setTimeout(() => {
      slow = window.setTimeout(() => setLive((state) => ({ ...state, slow: true })), COUNT_SLOW_MS);
      fetch(`/api/catalogue/compte?${params}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : null))
        .then((data: { total: number | null } | null) => {
          window.clearTimeout(slow);
          setLive((state) => (typeof data?.total === "number" ? { count: data.total, slow: false } : { ...state, slow: true }));
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          window.clearTimeout(slow);
          setLive((state) => ({ ...state, slow: true }));
        });
    }, COUNT_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(start);
      window.clearTimeout(slow);
      controller.abort();
    };
  }, [edits]);

  const label = (option: Option) => (locale === "ar" ? option.nameAr : option.nameFr);
  const submitOnChange = (event: React.ChangeEvent<HTMLSelectElement>) => event.currentTarget.form?.requestSubmit();
  const toggle = (setter: (value: string) => void, current: string, value: string) => {
    setter(current === value ? "" : value);
    edited();
  };
  const clearDrawer = () => {
    setSize("");
    setCondition("");
    setForWhom("");
    setBrand("");
    setPrixMin("");
    setPrixMax("");
    edited();
  };

  const nothing = !live.slow && live.count === 0;
  const applyLabel = live.slow ? t("apply") : nothing ? t("emptyTitle") : t("showResults", { count: live.count });
  const presetSize = SIZE_CHOICES.find((choice) => choice.toLowerCase() === size.toLowerCase());

  return (
    <form
      ref={form}
      action=""
      method="get"
      onChange={edited}
      onSubmit={(event) => rememberSearch(String(new FormData(event.currentTarget).get("q") ?? ""))}
    >
      {filters.categorie ? <input type="hidden" name="categorie" value={filters.categorie} /> : null}
      <input type="hidden" name="tri" value={filters.tri} />

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <SearchSuggest defaultValue={filters.q ?? ""} placeholder={t("searchPlaceholder")} label={t("searchLabel")} />
        </div>
        <Button type="submit" className="h-12">{t("search")}</Button>
      </div>

      <div className="ct-toolbar">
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
          {active ? <span className="ct-badge">{active}</span> : null}
        </Button>

        <label className="ct-select">
          <span className="sr-only">{t("governorate")}</span>
          <NativeSelect name="gouvernorat" defaultValue={filters.gouvernorat ?? ""} onChange={submitOnChange} className="h-11">
            <option value="">{t("governorate")} · {t("all")}</option>
            {governorates.map((governorate) => (
              <option key={governorate.value} value={governorate.value}>{label(governorate)}</option>
            ))}
          </NativeSelect>
        </label>

        <ScrollChips role="group" aria-label={t("sort")} className="ct-sort">
          {SORTS.map((sort) => (
            <Link
              key={sort}
              href={{ pathname: "/catalogue", query: catalogQuery(filters, { tri: sort }) }}
              aria-current={filters.tri === sort ? "true" : undefined}
              className="fx-chip"
            >
              {t(SORT_LABELS[sort])}
            </Link>
          ))}
        </ScrollChips>

        <p role="status" className="ct-toolbar__count">{t("results", { count: total })}</p>
      </div>

      <dialog
        ref={drawer}
        id="catalog-filters"
        aria-labelledby="catalog-filters-title"
        className="ct-drawer"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="ct-drawer__panel">
          <div className="ct-drawer__head">
            <span className="ct-drawer__grip" aria-hidden="true" />
            <h2 id="catalog-filters-title" className="ct-drawer__title">{t("filters")}</h2>
            <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={common("close")} onClick={() => drawer.current?.close()}>
              <X aria-hidden="true" />
            </Button>
          </div>

          <div className="ct-drawer__body">
            <fieldset className="ct-group">
              <legend>{t("size")}</legend>
              <input type="hidden" name="taille" value={size} disabled={!size} />
              <div className="ct-sizes">
                {SIZE_CHOICES.map((choice) => (
                  <Chip key={choice} square pressed={presetSize === choice} onClick={() => toggle(setSize, presetSize ?? "", choice)}>
                    {choice}
                  </Chip>
                ))}
              </div>
              <Input
                aria-label={t("size")}
                className="ct-size-other"
                dir="auto"
                placeholder="36, 41…"
                maxLength={20}
                value={presetSize ? "" : size}
                onChange={(event) => setSize(event.currentTarget.value)}
              />
            </fieldset>

            <fieldset className="ct-group">
              <legend>{t("price")}</legend>
              <PriceRange bounds={bounds} min={prixMin} max={prixMax} onMin={setPrixMin} onMax={setPrixMax} locale={locale} />
            </fieldset>

            <fieldset className="ct-group">
              <legend>{t("condition")}</legend>
              <input type="hidden" name="etat" value={condition} disabled={!condition} />
              <div className="ct-choices">
                {CONDITIONS.map((value) => (
                  <Chip key={value} pressed={condition === value} onClick={() => toggle(setCondition, condition, value)}>
                    {conditions(value)}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <fieldset className="ct-group">
              <legend>{audience("label")}</legend>
              <input type="hidden" name="pour" value={forWhom} disabled={!forWhom} />
              <div className="ct-choices">
                {AUDIENCES.map((value) => (
                  <Chip key={value} pressed={forWhom === value} onClick={() => toggle(setForWhom, forWhom, value)}>
                    {audience(value)}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <div className="ct-group">
              <label htmlFor="marque" className="ct-group__label">{t("brand")}</label>
              <Input id="marque" name="marque" dir="auto" maxLength={60} value={brand} onChange={(event) => setBrand(event.currentTarget.value)} />
            </div>
          </div>

          <div className="ct-drawer__foot">
            <Button type="button" variant="ghost" className="h-12" onClick={clearDrawer}>
              {t("clearAll")}
            </Button>
            <Button type="submit" className="h-12 flex-1" disabled={nothing}>
              {applyLabel}
            </Button>
            <span role="status" className="sr-only">{applyLabel}</span>
          </div>
        </div>
      </dialog>
    </form>
  );
}

// Le prix : deux curseurs sur les bornes réelles du catalogue (lecture seule, en cache), doublés de deux champs
// numériques — ce sont eux qui portent prixMin et prixMax, en dinars, comme avant. Sans bornes : les champs seuls.
// Un curseur laissé en butée ne filtre pas (champ vide). Le compte en direct suit via le onChange du formulaire.
function PriceRange({
  bounds,
  min,
  max,
  onMin,
  onMax,
  locale,
}: {
  bounds: Bounds;
  min: string;
  max: string;
  onMin: (value: string) => void;
  onMax: (value: string) => void;
  locale: string;
}) {
  const t = useTranslations("catalog");
  const floor = bounds ? Math.floor(bounds.min / 1000) : 0;
  const ceiling = bounds ? Math.ceil(bounds.max / 1000) : 0;
  const read = (value: string, fallback: number) => {
    const number = Number(value.replace(",", "."));
    return value.trim() && Number.isFinite(number) ? Math.min(ceiling, Math.max(floor, Math.round(number))) : fallback;
  };
  const low = read(min, floor);
  const high = Math.max(low, read(max, ceiling));
  const percent = (value: number) => `${((value - floor) / Math.max(1, ceiling - floor)) * 100}%`;
  const dinars = (value: number) => formatPrice(value * 1000, locale);

  return (
    <div className="ct-price">
      {bounds ? (
        <div className="ct-range" style={{ "--lo": percent(low), "--hi": percent(high) } as CSSProperties}>
          <span className="ct-range__track" aria-hidden="true">
            <span className="ct-range__fill" />
          </span>
          <input
            type="range"
            min={floor}
            max={ceiling}
            step={1}
            value={low}
            aria-label={t("priceMin")}
            aria-valuetext={dinars(low)}
            // Le curseur bas passe devant quand il approche du haut, pour rester saisissable.
            style={{ zIndex: low > floor + (ceiling - floor) / 2 ? 2 : 1 }}
            onChange={(event) => {
              const value = Math.min(Number(event.currentTarget.value), high);
              onMin(value <= floor ? "" : String(value));
            }}
          />
          <input
            type="range"
            min={floor}
            max={ceiling}
            step={1}
            value={high}
            aria-label={t("priceMax")}
            aria-valuetext={dinars(high)}
            onChange={(event) => {
              const value = Math.max(Number(event.currentTarget.value), low);
              onMax(value >= ceiling ? "" : String(value));
            }}
          />
        </div>
      ) : null}
      {bounds ? (
        // Lecture de la plage (les curseurs l'annoncent déjà par aria-valuetext).
        <p className="ct-price__readout" aria-hidden="true">
          <bdi>{dinars(low)}</bdi> – <bdi>{dinars(high)}</bdi>
        </p>
      ) : null}
      <div className="ct-price__fields">
        <label className="ct-price__field">
          <span>{t("priceMin")}</span>
          <Input name="prixMin" inputMode="decimal" value={min} onChange={(event) => onMin(event.currentTarget.value)} />
        </label>
        <label className="ct-price__field">
          <span>{t("priceMax")}</span>
          <Input name="prixMax" inputMode="decimal" value={max} onChange={(event) => onMax(event.currentTarget.value)} />
        </label>
      </div>
    </div>
  );
}
