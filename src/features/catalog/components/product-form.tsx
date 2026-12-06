"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImageIcon, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { createProduct, updateProduct, uploadProductImage } from "@/features/catalog/actions";
import { CONDITIONS } from "@/features/catalog/constants";
import {
  brandSuggestions,
  COLORS,
  LETTER_SIZES,
  NUMBER_SIZES,
  ONE_SIZE,
  productKind,
  SHOE_SIZES,
} from "@/features/catalog/product-options";
import { productSchema } from "@/features/catalog/schemas";
import { useFormAction } from "@/hooks/use-form-action";
import { useRouter } from "@/i18n/navigation";
import { compressImage } from "@/lib/utils/compress-image";
import { formatPrice } from "@/lib/utils/price";
import { subcategoriesOf } from "../category-scope";
import { type PickedPhoto, PhotoPicker } from "./photo-picker";

export type ProductValues = {
  title: string;
  categoryId: string;
  condition: string;
  price: string;
  brand: string;
  size: string;
  color: string;
  reference: string;
  description: string;
  defects: string;
  attributes: Record<string, string>;
};

export type FormCategory = { id: string; slug: string; nameFr: string; nameAr: string; parentId: string | null; section: string };
export type FormAttribute = {
  categoryId: string;
  key: string;
  labelFr: string;
  labelAr: string;
  kind: "choice" | "text";
  options: { value: string; fr: string; ar: string }[];
};

const EMPTY: ProductValues = {
  title: "",
  categoryId: "",
  condition: "",
  price: "",
  brand: "",
  size: "",
  color: "",
  reference: "",
  description: "",
  defects: "",
  attributes: {},
};

const OTHER = "__autre__";

// Une liste déroulante, avec « Autre… » quand la valeur peut sortir de la liste (taille, couleur,
// marque) : ce choix ouvre un champ libre juste dessous.
function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  otherLabel,
  optional,
  error,
  latin = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  otherLabel?: string;
  optional?: boolean;
  error?: string;
  // Tailles et marques : toujours en caractères latins, même en arabe.
  latin?: boolean;
}) {
  const known = !value || options.some((option) => option.value.toLowerCase() === value.toLowerCase());
  const [custom, setCustom] = useState(!known);
  const showInput = Boolean(otherLabel) && (custom || !known);
  const selected = showInput ? OTHER : (options.find((option) => option.value.toLowerCase() === value.toLowerCase())?.value ?? "");

  return (
    <div className="grid gap-1.5">
      <Field id={id} label={label} optional={optional} error={showInput ? undefined : error}>
        <NativeSelect
          id={id}
          value={selected}
          dir={latin ? "ltr" : undefined}
          className={latin ? "text-start" : undefined}
          aria-invalid={Boolean(error)}
          onChange={(event) => {
            const next = event.target.value;
            if (next === OTHER) {
              setCustom(true);
              onChange("");
            } else {
              setCustom(false);
              onChange(next);
            }
          }}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
          {otherLabel ? <option value={OTHER}>{otherLabel}</option> : null}
        </NativeSelect>
      </Field>
      {showInput ? (
        <Input
          id={`${id}-autre`}
          aria-label={otherLabel}
          value={value}
          maxLength={60}
          dir={latin ? "ltr" : undefined}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : null}
    </div>
  );
}

// Une étape du formulaire : un numéro, un titre, puis ses champs.
function Section({ step, title, hint, children }: { step: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <header className="flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background">
          {step}
        </span>
        <div className="grid gap-0.5">
          <h3 className="font-display text-lg font-bold leading-7">{title}</h3>
          {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
        </div>
      </header>
      {children}
    </section>
  );
}

export function ProductForm({
  shopId,
  productId,
  categories,
  attributes,
  shopBrands = [],
  defaults = EMPTY,
}: {
  shopId: string;
  productId?: string;
  categories: FormCategory[];
  attributes: FormAttribute[];
  shopBrands?: string[];
  defaults?: ProductValues;
}) {
  const t = useTranslations("sellerShop");
  const p = useTranslations("productForm");
  const conditions = useTranslations("conditions");
  const nav = useTranslations("nav");
  const locale = useLocale();
  const router = useRouter();
  const ar = locale === "ar";
  const name = (item: { nameFr: string; nameAr: string }) => (ar ? item.nameAr : item.nameFr);

  const form = useForm<ProductValues, unknown, unknown>({
    resolver: zodResolver(productSchema) as never,
    defaultValues: { ...EMPTY, ...defaults, attributes: defaults.attributes ?? {} },
  });
  const values = useWatch({ control: form.control }) as ProductValues;
  const set = (field: keyof ProductValues, value: string) =>
    form.setValue(field, value as never, { shouldDirty: true, shouldValidate: Boolean(form.formState.errors[field]) });

  const selected = categories.find((category) => category.id === values.categoryId);
  const root = selected?.parentId ? categories.find((category) => category.id === selected.parentId) : selected;
  const kind = productKind(root?.slug);
  const roots = categories.filter((category) => !category.parentId);
  // Comme dans les filtres : sous « Chaussures », la précision propose aussi Sneakers, Baskets, Running…
  const children = root ? subcategoriesOf(categories, root) : [];
  // Le compilateur React mémorise ce calcul : pas de useMemo manuel.
  const relevant = selected
    ? attributes.filter((attribute) => attribute.categoryId === selected.id || attribute.categoryId === selected.parentId)
    : [];

  const sizeOptions =
    kind === "clothing"
      ? [...LETTER_SIZES, ...NUMBER_SIZES]
      : kind === "shoes"
        ? SHOE_SIZES
        : kind === "accessories"
          ? [ar ? ONE_SIZE.ar : ONE_SIZE.fr]
          : [];
  const brands = brandSuggestions(kind, shopBrands);
  const conditionLabel = values.condition ? conditions(values.condition as (typeof CONDITIONS)[number]) : "";
  // Une description rédigée à partir des choix du formulaire : phrases complètes, prête à publier ou à retoucher.
  const suggestedDescription = () => {
    const color = COLORS.find((entry) => entry.value === values.color);
    const shownColor = color ? (ar ? color.ar : color.value.toLowerCase()) : values.color;
    const details = relevant.flatMap((attribute) => {
      const value = values.attributes?.[attribute.key];
      const option = attribute.options.find((entry) => entry.value === value);
      const shown = option ? (ar ? option.ar : option.fr) : value;
      return shown ? [`${ar ? attribute.labelAr : attribute.labelFr} : ${shown}`] : [];
    });
    return [
      p("descIntro", { item: selected ? name(selected) : "", brand: values.brand || "none", color: shownColor || "none" }),
      values.size ? p(kind === "shoes" ? "descShoeSize" : "descSize", { size: values.size }) : "",
      details.length ? p("descDetails", { details: details.join(ar ? "، " : ", ") }) : "",
      conditionLabel ? p("descCondition", { condition: conditionLabel }) : "",
      values.defects ? p("descDefects", { defects: values.defects.trim().replace(/[.!]*$/, "") }) : "",
      p("descOutro"),
    ]
      .filter(Boolean)
      .join(" ");
  };
  const sections = [
    { key: "mode", label: nav("mode") },
    { key: "marketplace", label: nav("marketplace") },
  ].filter((section) => roots.some((category) => category.section === section.key));

  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);

  const { submit, pending, error } = useFormAction(
    form,
    async (input) => {
      // Seules les caractéristiques de la catégorie choisie partent : changer de catégorie efface le reste.
      const payload = {
        ...input,
        attributes: Object.fromEntries(relevant.map((attribute) => [attribute.key, input.attributes?.[attribute.key] ?? ""])),
      };
      if (productId) return updateProduct(shopId, productId, payload);

      const result = await createProduct(shopId, payload);
      if (!result.ok) return result;

      // Les photos partent une à une, dans l'ordre choisi : la première devient la couverture.
      const { productId: created } = result.data;
      for (const [index, photo] of photos.entries()) {
        setUploading({ done: index + 1, total: photos.length });
        const formData = new FormData();
        formData.set("image", await compressImage(photo.file));
        const upload = await uploadProductImage(shopId, created, formData);
        if (!upload.ok) {
          // Le produit existe déjà : on continue vers sa fiche, où les photos restantes s'ajoutent.
          toast.error(p("photosFailed"));
          break;
        }
      }
      setUploading(null);
      router.push(`/vendeur/boutique/${shopId}/produits/${created}`);
      return { ok: true, data: undefined };
    },
    () => {
      toast.success(t("done"));
      router.refresh();
    },
  );

  const { errors } = form.formState;

  // Création : les photos d'abord (obligatoires), puis l'essentiel. Édition : l'essentiel directement.
  const withPhotos = !productId;
  const step = (n: number) => (withPhotos ? n : n - 1);
  const [photoError, setPhotoError] = useState(false);
  const photosRef = useRef<HTMLDivElement>(null);

  // « Plus de détails » : replié par défaut, ouvert d'office s'il contient une erreur ou des valeurs.
  const secondaryError = Boolean(errors.color || errors.defects || errors.reference || errors.attributes);
  const [moreOpen, setMoreOpen] = useState(
    Boolean(defaults.color || defaults.defects || Object.keys(defaults.attributes ?? {}).length),
  );

  const cover = photos[0]?.url;
  const previewPrice = /^\d+([.,]\d{1,3})?$/.test(values.price.trim()) ? Math.round(Number(values.price.replace(",", ".")) * 1000) : null;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (withPhotos && !photos.length) {
      event.preventDefault();
      setPhotoError(true);
      photosRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    void submit(event);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {withPhotos ? (
        <div ref={photosRef}>
          <Section step={1} title={t("photos")} hint={p("photosRequired")}>
            <PhotoPicker
              photos={photos}
              onChange={(next) => {
                setPhotos(next);
                if (next.length) setPhotoError(false);
              }}
              disabled={pending}
            />
            {photoError ? (
              <p role="alert" className="text-sm font-medium text-destructive">{p("photosMissing")}</p>
            ) : null}
          </Section>
        </div>
      ) : null}

      <Section step={step(2)} title={p("essentials")} hint={p("essentialsHint")}>
        <Field id="category" label={t("formCategory")} error={errors.categoryId?.message}>
          <NativeSelect
            id="category"
            value={root?.id ?? ""}
            aria-invalid={Boolean(errors.categoryId)}
            onChange={(event) => {
              set("categoryId", event.target.value);
              set("size", "");
            }}
          >
            <option value="">{p("choose")}</option>
            {sections.map((section) => (
              <optgroup key={section.key} label={section.label}>
                {roots
                  .filter((category) => category.section === section.key)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {name(category)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </NativeSelect>
        </Field>

        {children.length ? (
          <SelectField
            id="subcategory"
            label={p("subcategory")}
            optional
            value={selected?.parentId ? selected.id : ""}
            onChange={(id) => set("categoryId", id || root!.id)}
            placeholder={p("allOf", { category: name(root!) })}
            options={children.map((category) => ({ value: category.id, label: name(category) }))}
          />
        ) : null}

        <Field id="title" label={p("name")} error={errors.title?.message}>
          <Input id="title" maxLength={120} aria-invalid={Boolean(errors.title)} {...form.register("title")} />
        </Field>

        <Field id="price" label={t("formPrice")} error={errors.price?.message}>
          <Input id="price" inputMode="decimal" aria-invalid={Boolean(errors.price)} {...form.register("price")} />
        </Field>

        {sizeOptions.length ? (
          <SelectField
            key={`size-${kind}`}
            id="size"
            label={kind === "shoes" ? p("shoeSize") : t("formSize")}
            optional
            latin
            value={values.size}
            onChange={(value) => set("size", value)}
            placeholder={p("choose")}
            otherLabel={p("sizeOther")}
            error={errors.size?.message}
            options={sizeOptions.map((size) => ({ value: size, label: size }))}
          />
        ) : null}

        <Field id="condition" label={t("formCondition")} error={errors.condition?.message}>
          <NativeSelect id="condition" aria-invalid={Boolean(errors.condition)} {...form.register("condition")}>
            <option value="">{p("choose")}</option>
            {CONDITIONS.map((condition) => (
              <option key={condition} value={condition}>
                {conditions(condition)}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <SelectField
          key={`brand-${kind}`}
          id="brand"
          label={t("formBrand")}
          optional
          latin
          value={values.brand}
          onChange={(value) => set("brand", value)}
          placeholder={p("choose")}
          otherLabel={p("brandOther")}
          error={errors.brand?.message}
          options={brands.map((brand) => ({ value: brand, label: brand }))}
        />

        <div className="grid gap-1.5">
          <Field id="description" label={t("formDescription")} optional error={errors.description?.message}>
            <Textarea id="description" rows={5} maxLength={2000} {...form.register("description")} />
          </Field>
          {selected ? (
            <button type="button" className="suggestion" onClick={() => set("description", suggestedDescription())}>
              <Sparkles className="size-3.5" aria-hidden="true" />
              {p("writeDescription")}
            </button>
          ) : null}
        </div>

        <p className="text-xs text-muted-foreground">{p("uniquePiece")}</p>
      </Section>

      <details className="product-more" open={moreOpen || secondaryError} onToggle={(event) => setMoreOpen(event.currentTarget.open)}>
        <summary>
          <span className="grid gap-0.5">
            <span className="font-display text-lg font-bold">{p("moreDetails")}</span>
            <span className="text-xs font-normal text-muted-foreground">{p("moreDetailsHint")}</span>
          </span>
        </summary>
        <div className="grid gap-5 pt-4">
          {kind !== "other" ? (
            <SelectField
              id="color"
              label={t("formColor")}
              optional
              value={values.color}
              onChange={(value) => set("color", value)}
              placeholder={p("choose")}
              otherLabel={p("colorOther")}
              error={errors.color?.message}
              options={COLORS.map((color) => ({ value: color.value, label: ar ? color.ar : color.value }))}
            />
          ) : null}

          {relevant.map((attribute) =>
            attribute.kind === "choice" ? (
              <SelectField
                key={attribute.key}
                id={`attr-${attribute.key}`}
                label={ar ? attribute.labelAr : attribute.labelFr}
                optional
                value={values.attributes?.[attribute.key] ?? ""}
                onChange={(value) => form.setValue(`attributes.${attribute.key}`, value, { shouldDirty: true })}
                placeholder={p("choose")}
                options={attribute.options.map((option) => ({ value: option.value, label: ar ? option.ar : option.fr }))}
              />
            ) : (
              <Field key={attribute.key} id={`attr-${attribute.key}`} label={ar ? attribute.labelAr : attribute.labelFr} optional>
                <Input id={`attr-${attribute.key}`} maxLength={60} {...form.register(`attributes.${attribute.key}`)} />
              </Field>
            ),
          )}

          <Field id="defects" label={t("formDefects")} hint={t("formDefectsHint")} optional error={errors.defects?.message}>
            <Textarea id="defects" rows={2} maxLength={500} {...form.register("defects")} />
          </Field>

          <Field id="reference" label={t("formReference")} hint={t("formReferenceHint")} optional error={errors.reference?.message}>
            <Input id="reference" dir="ltr" className="text-start" {...form.register("reference")} />
          </Field>
        </div>
      </details>

      {/* Aperçu : la pièce telle que les clientes la verront dans le catalogue. */}
      {withPhotos ? (
        <section aria-labelledby="apercu" className="product-preview">
          <h3 id="apercu" className="luxe-kicker">{p("preview")}</h3>
          <div className="product-preview__card">
            <span className="product-preview__photo">
              {cover ? (
                // Aperçu local (blob:) : next/image ne le prend pas en charge.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt="" />
              ) : (
                <ImageIcon className="size-7 text-muted-foreground" aria-hidden="true" />
              )}
            </span>
            <span className="grid min-w-0 content-start gap-1">
              <span className="truncate font-medium" dir="auto">{values.title || p("previewNoName")}</span>
              <span className="font-display text-xl tabular-nums">{previewPrice !== null ? formatPrice(previewPrice, locale) : "—"}</span>
              <span className="text-xs text-muted-foreground">
                {[values.size, conditionLabel, selected ? name(selected) : ""].filter(Boolean).join(" · ") || p("previewEmpty")}
              </span>
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{p("previewNote")}</p>
        </section>
      ) : null}

      <FormError error={error} />
      <div className="product-form__submit sticky bottom-0 z-10 flex flex-wrap items-center gap-3 bg-background/95 py-3 backdrop-blur sm:static sm:bg-transparent sm:backdrop-blur-none">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {withPhotos && photos.length ? p("saveWithPhotos", { count: photos.length }) : t("saveDraft")}
        </Button>
        {uploading ? (
          <span role="status" className="text-sm text-muted-foreground">
            {t("uploading", uploading)}
          </span>
        ) : null}
      </div>
    </form>
  );
}
