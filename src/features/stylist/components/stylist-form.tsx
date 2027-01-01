"use client";

import { useLocale, useTranslations } from "next-intl";
import { type CSSProperties, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { CutPhoto } from "@/components/piece/cut-photo";
import { Field, FormError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { addItemsToCart, recommendOutfits } from "@/features/stylist/actions";
import {
  COLORS,
  OCCASIONS,
  STYLES,
  type Color,
  type RecommendedOutfit,
  type StyleItem,
} from "@/features/stylist/engine";
import { FitForm, FitResult } from "@/features/fit/components/fit-form";
import { FitLine } from "@/features/fit/components/fit-line";
import { encodeFit } from "@/features/fit/size";
import { useFit } from "@/features/fit/use-fit";
import { refreshBadges } from "@/hooks/use-badges";
import { Link, useRouter } from "@/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { productImageUrl } from "@/lib/utils/storage";
import { BoothScene } from "./booth-scene";
import { FAMILY_OF_SLOT, WornPieces } from "./worn";

const BUDGET_MIN = 30;
const BUDGET_MAX = 300;

// Les teintes des pastilles de couleur : la couleur elle-même, lisible sur papier comme sur nuit.
const SWATCHES: Record<Color, string> = {
  noir: "oklch(0.2 0.01 60)",
  blanc: "oklch(0.98 0.005 85)",
  gris: "oklch(0.65 0.01 80)",
  bleu: "oklch(0.5 0.12 255)",
  rouge: "oklch(0.55 0.19 28)",
  vert: "oklch(0.55 0.11 150)",
  beige: "oklch(0.86 0.045 80)",
  marron: "oklch(0.45 0.07 50)",
  rose: "oklch(0.78 0.09 0)",
  jaune: "oklch(0.86 0.15 95)",
};

export function OutfitPieces({ items }: { items: StyleItem[] }) {
  const locale = useLocale();

  return (
    <ul className="fx-rows">
      {items.map((item) => (
        <li key={item.id}>
          <Link href={`/produit/${item.id}`} className="flex min-w-0 flex-1 items-center gap-3">
            <span className="fx-thumb">
              {item.imagePath ? <CutPhoto src={productImageUrl(item.imagePath)} alt="" sizes="10rem" /> : null}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[17px] font-bold" dir="auto">{item.title}</span>
              <span className="block text-[15px]">
                <FitLine size={item.size} family={FAMILY_OF_SLOT[item.slot]} gender={item.gender ?? null} detail={null} />
                <span className="block truncate text-muted-foreground" dir="auto">{[item.brand, item.shopName].filter(Boolean).join(", ")}</span>
              </span>
            </span>
            <span className="font-bold tabular-nums">{formatPrice(item.priceMillimes, locale)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function StylistForm({ signedIn }: { signedIn: boolean }) {
  const t = useTranslations("stylist");
  const errors = useTranslations("errors");
  const locale = useLocale();
  const router = useRouter();
  const [values, setValues] = useState({ size: "", shoeSize: "", budget: "150", style: "", occasion: "" });
  const [colors, setColors] = useState<Color[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [outfits, setOutfits] = useState<RecommendedOutfit[] | null>(null);
  const [index, setIndex] = useState(0);
  const [anySize, setAnySize] = useState(false);
  const [pending, startTransition] = useTransition();
  const { profile, sizes } = useFit();
  const fit = encodeFit(profile);
  const request = useRef(0);
  const outfit = outfits?.[index] ?? null;

  // Seule la dernière demande compte : une réponse plus ancienne n'écrase jamais la nouvelle.
  function compose(remember: boolean, everySize = false) {
    const id = ++request.current;
    setError(null);
    setFields({});
    startTransition(async () => {
      const result = await recommendOutfits({ ...values, colors, fit: everySize ? "" : fit }, remember);
      if (id !== request.current) return;
      if (result.ok) {
        setOutfits(result.data);
        setIndex(0);
        setAnySize(everySize);
      } else if (result.fields) setFields(result.fields);
      else setError(result.error);
    });
  }

  // Une première tenue sans rien demander, puis une nouvelle quand la taille change, une fois le curseur posé.
  useEffect(() => {
    const timer = window.setTimeout(() => compose(false), outfits ? 700 : 0);
    return () => window.clearTimeout(timer);
    // Le reste du formulaire attend le bouton « Composer ».
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fit]);

  const range = Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, Number(values.budget.replace(",", ".")) || BUDGET_MIN));

  function addToCart(outfit: RecommendedOutfit) {
    if (!signedIn) {
      router.push({ pathname: "/connexion", query: { next: "/stylist" } });
      return;
    }

    startTransition(async () => {
      const result = await addItemsToCart(outfit.items.map((item) => item.id));

      if (result.ok) {
        toast.success(t("addedToCart"));
        refreshBadges();
      }
      else toast.error(errors.has(result.error) ? errors(result.error) : errors("unexpected"));
    });
  }

  return (
    <div className="fx-stylist">
      <form
        noValidate
        className="grid grid-cols-1 content-start gap-6 px-[18px]"
        onSubmit={(event) => {
          event.preventDefault();
          compose(true);
        }}
      >
        <FitForm withShoe withMeasures />
        <div className="grid gap-4 border-t-2 border-[var(--line)] pt-4">
          <h2 className="font-bold">{t("formTitle")}</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_7rem] items-end gap-4">
            <input
              type="range"
              min={BUDGET_MIN}
              max={BUDGET_MAX}
              step={5}
              value={range}
              aria-label={t("budgetRange")}
              className="fx-range mb-2"
              style={{ "--p": (range - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN) } as CSSProperties}
              onChange={(event) => setValues({ ...values, budget: event.target.value })}
            />
          <Field id="budget" label={t("budget")} error={fields.budget}>
            <Input
              id="budget"
              inputMode="decimal"
              value={values.budget}
              onChange={(event) => setValues({ ...values, budget: event.target.value })}
            />
          </Field>
          </div>
          <Field id="size" label={t("size")}>
            <Input id="size" placeholder={`${sizes.top}, ${sizes.bottom}`} value={values.size} onChange={(event) => setValues({ ...values, size: event.target.value })} />
          </Field>
          <Field id="shoe-size" label={t("shoeSize")}>
            <Input
              id="shoe-size"
              placeholder={String(sizes.shoe)}
              value={values.shoeSize}
              onChange={(event) => setValues({ ...values, shoeSize: event.target.value })}
            />
          </Field>
          <Field id="style" label={t("style")}>
            <NativeSelect id="style" value={values.style} onChange={(event) => setValues({ ...values, style: event.target.value })}>
              <option value="">{t("any")}</option>
              {STYLES.map((style) => (
                <option key={style} value={style}>{t(`styles.${style}`)}</option>
              ))}
            </NativeSelect>
          </Field>
          <Field id="occasion" label={t("occasion")}>
            <NativeSelect
              id="occasion"
              value={values.occasion}
              onChange={(event) => setValues({ ...values, occasion: event.target.value })}
            >
              <option value="">{t("any")}</option>
              {OCCASIONS.map((occasion) => (
                <option key={occasion} value={occasion}>{t(`occasions.${occasion}`)}</option>
              ))}
            </NativeSelect>
          </Field>
        </div>

        <fieldset>
          <legend className="font-semibold">{t("colors")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {COLORS.map((color) => (
              <label key={color} className="lx-swatch">
                <input
                  type="checkbox"
                  className="lx-swatch__dot"
                  style={{ background: SWATCHES[color] }}
                  checked={colors.includes(color)}
                  onChange={() =>
                    setColors(colors.includes(color) ? colors.filter((value) => value !== color) : [...colors, color])
                  }
                />
                {t(`colorNames.${color}`)}
              </label>
            ))}
          </div>
        </fieldset>

          <FormError error={error} />
          <button type="submit" className="fx-btn fx-btn--big" disabled={pending}>
            {t("submit")}
          </button>
        </div>
      </form>

      <BoothScene height={profile.height} label={t("sceneLabel")} pieces={outfit ? <WornPieces items={outfit.items} /> : null} />

      <section className="grid min-w-0 grid-cols-1 content-start gap-5 px-[18px]" aria-label={t("resultsTitle")} aria-busy={pending}>
        <FitResult />
        <div aria-live="polite">
          {outfit && outfits ? (
            <article>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <h2 className="fx-title fx-title--small">{t("outfitNumber", { number: index + 1 })}</h2>
                {outfits.length > 1 ? <span className="tabular-nums">{t("position", { current: index + 1, total: outfits.length })}</span> : null}
              </div>
              {anySize ? <p className="mb-2">{t("anySizeNote")}</p> : null}
              <OutfitPieces items={outfit.items} />
              <p className="mt-4 flex items-baseline gap-2 text-[17px]">
                <strong className="fx-display text-[30px]">{formatPrice(outfit.totalMillimes, locale)}</strong> {t("perOutfit")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <Link
                  className="fx-btn fx-btn--big flex-[1_1_180px]"
                  href={{ pathname: "/tenues/nouvelle", query: { pieces: outfit.items.map((item) => item.id).join(",") } }}
                >
                  {t("openBuilder")}
                </Link>
                {outfits.length > 1 ? (
                  <button type="button" className="fx-btn fx-btn--big fx-btn--line flex-[1_1_180px]" onClick={() => setIndex((index + 1) % outfits.length)}>
                    {t("another")}
                  </button>
                ) : null}
                <button type="button" className="fx-btn fx-btn--line flex-[1_1_100%]" disabled={pending} onClick={() => addToCart(outfit)}>
                  {t("addToCart")}
                </button>
              </div>
            </article>
          ) : outfits ? (
            <div role="status" className="grid justify-items-start gap-3">
              <p>{t("noResult")}</p>
              {anySize ? null : (
                <button type="button" className="fx-btn fx-btn--line" disabled={pending} onClick={() => compose(false, true)}>
                  {t("everySize")}
                </button>
              )}
            </div>
          ) : (
            <p>{t("composing")}</p>
          )}
        </div>
      </section>
    </div>
  );
}
