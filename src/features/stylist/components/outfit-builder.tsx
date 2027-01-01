"use client";

import { Check, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type CSSProperties, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { CutPhoto } from "@/components/piece/cut-photo";
import { Field, FormError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FitDialog } from "@/features/fit/components/fit-chip";
import { FitLine } from "@/features/fit/components/fit-line";
import { suitsFit } from "@/features/fit/size";
import { useFit } from "@/features/fit/use-fit";
import { addItemsToCart, saveOutfit, searchSlotItems, suggestCheaperOutfit } from "@/features/stylist/actions";
import { GENDERS, outfitTotal, SLOTS, type Slot, type StyleItem, wearPiece } from "@/features/stylist/engine";
import { refreshBadges } from "@/hooks/use-badges";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatPrice, parsePriceToMillimes } from "@/lib/utils/price";
import { productImageUrl } from "@/lib/utils/storage";
import { setMannequinChoice, useMannequinChoice } from "../tryon/mannequin-choice";
import { TryOnButton } from "../tryon/tryon-button";
import { FittingBooth } from "./fitting-booth";
import { FAMILY_OF_SLOT } from "./worn";

// Le curseur du budget, en dinars : de quoi couvrir une tenue de friperie, du petit au grand budget.
const RANGE_MIN = 30;
const RANGE_MAX = 300;

export function OutfitBuilder({
  signedIn,
  outfitId = null,
  initial = {},
  initialName = "",
  initialBudget = "",
  initialPublic = false,
  tryOn = false,
}: {
  signedIn: boolean;
  // L'essayage virtuel est en test : seuls les comptes administrateurs le voient.
  tryOn?: boolean;
  outfitId?: string | null;
  initial?: Partial<Record<Slot, StyleItem>>;
  initialName?: string;
  initialBudget?: string;
  initialPublic?: boolean;
}) {
  const t = useTranslations("outfits");
  const fitText = useTranslations("fit");
  const errors = useTranslations("errors");
  const locale = useLocale();
  const router = useRouter();
  const [pieces, setPieces] = useState(initial);
  const [slot, setSlot] = useState<Slot>("top");
  const [search, setSearch] = useState("");
  const [rail, setRail] = useState<StyleItem[] | null>(null);
  const [railLoading, setRailLoading] = useState(true);
  const [name, setName] = useState(initialName);
  const [budget, setBudget] = useState(initialBudget);
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // Pour qui : le même choix que le mannequin de la cabine. Les pièces mixtes ou sans précision restent visibles.
  const { gender } = useMannequinChoice();
  const { profile, sizes, labels, known } = useFit();
  const [fitOpen, setFitOpen] = useState(false);
  // Seule la dernière recherche compte : une réponse plus ancienne n'écrase jamais la nouvelle.
  const request = useRef(0);

  const selected = SLOTS.flatMap((key) => (pieces[key] ? [pieces[key]] : []));
  const total = outfitTotal(selected);
  const budgetMillimes = budget ? parsePriceToMillimes(budget) : null;
  const overBudget = budgetMillimes !== null && total > budgetMillimes;
  const rangeValue = Math.min(RANGE_MAX, Math.max(RANGE_MIN, budgetMillimes ? Math.round(budgetMillimes / 1000) : RANGE_MIN));

  const fits = (item: StyleItem) => known && suitsFit({ size: item.size, family: FAMILY_OF_SLOT[item.slot], gender: item.gender }, labels, profile.gender);
  // Ce qui va à la personne passe devant ; le reste garde son ordre.
  const ordered = known && rail ? [...rail].sort((a, b) => Number(fits(b)) - Number(fits(a))) : rail;

  async function loadRail(target: Slot, term: string, forWhom = gender) {
    const id = ++request.current;
    setRailLoading(true);
    const result = await searchSlotItems(target, term, forWhom);
    if (id !== request.current) return;
    setRail(result.ok ? result.data : []);
    setRailLoading(false);
  }

  useEffect(() => {
    let cancelled = false;
    const id = ++request.current;
    searchSlotItems("top", "", gender).then((result) => {
      if (cancelled || id !== request.current) return;
      setRail(result.ok ? result.data : []);
      setRailLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // Premier chargement seulement : ensuite, choose() et le choix « Pour » rechargent le rail.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function choose(target: Slot) {
    setSlot(target);
    setSearch("");
    void loadRail(target, "");
  }

  function pick(item: StyleItem) {
    const { pieces: next, removed } = wearPiece(pieces, slot, item);
    setPieces(next);
    // Une robe se porte seule : elle remplace le haut et le bas, et inversement.
    if (removed.length) toast.info(t("replacedBy", { slots: new Intl.ListFormat(locale).format(removed.map((other) => t(`slots.${other}`))) }));
  }

  function remove(target: Slot) {
    setPieces((current) => ({ ...current, [target]: undefined }));
  }

  function requireAccount() {
    if (signedIn) return true;
    router.push({ pathname: "/connexion", query: { next: "/tenues/nouvelle" } });
    return false;
  }

  function randomLook() {
    startTransition(async () => {
      const results = await Promise.all(SLOTS.map((key) => searchSlotItems(key, "", gender)));
      const next: Partial<Record<Slot, StyleItem>> = {};
      SLOTS.forEach((key, index) => {
        const result = results[index];
        if (result.ok && result.data.length) next[key] = result.data[Math.floor(Math.random() * result.data.length)];
      });
      // Une silhouette cohérente : une robe, ou un haut avec un bas, jamais les deux.
      if (next.dress && (next.top || next.bottom)) {
        if (Math.random() < 0.3) {
          delete next.top;
          delete next.bottom;
        } else delete next.dress;
      }
      if (!Object.keys(next).length) {
        toast.info(t("randomEmpty"));
        return;
      }
      setPieces(next);
    });
  }

  function findCheaper() {
    startTransition(async () => {
      const result = await suggestCheaperOutfit(selected.map((item) => item.id));

      if (!result.ok) {
        setError(result.error);
      } else if (!result.data) {
        toast.info(t("noCheaper"));
      } else {
        const next = { ...pieces };
        result.data.items.forEach((item) => {
          next[item.slot] = item;
        });
        setPieces(next);
        toast.success(t("cheaperFound", { amount: formatPrice(result.data.savingMillimes, locale) }));
      }
    });
  }

  function addLookToCart() {
    if (!requireAccount()) return;

    startTransition(async () => {
      const result = await addItemsToCart(selected.map((item) => item.id));
      if (result.ok) {
        toast.success(t("addedToCart"));
        refreshBadges();
      }
      else setError(result.error);
    });
  }

  function save() {
    if (!requireAccount()) return;

    setError(null);
    setFields({});

    startTransition(async () => {
      const result = await saveOutfit({
        outfitId,
        name,
        budget,
        isPublic,
        items: selected.map((item) => ({ slot: item.slot, productId: item.id })),
      });

      if (result.ok) {
        toast.success(t("saved"));
        router.push(`/tenues/${result.data.outfitId}`);
      } else if (result.fields) {
        setFields(result.fields);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="fx-cabin">
      <FittingBooth pieces={pieces} activeSlot={slot} onSelect={choose} onRemove={remove} height={profile.height}>
        <button type="button" className="fx-btn fx-btn--big fx-btn--line flex-[1_1_120px]" onClick={randomLook} disabled={pending}>
          {t("random")}
        </button>
        {tryOn ? <TryOnButton pieces={pieces} className="fx-btn fx-btn--line flex-[1_1_100%]" /> : null}
      </FittingBooth>

      <div className="flex flex-col gap-5 px-[18px] md:ps-0">
        <div className="flex items-center justify-between gap-3 text-[17px]">
          <p className="font-bold">{known ? fitText("summary", { top: sizes.top, bottom: sizes.bottom }) : t("sizeRow")}</p>
          <button type="button" className="fx-chip" onClick={() => setFitOpen(true)}>{fitText(known ? "change" : "give")}</button>
          <FitDialog open={fitOpen} onOpenChange={setFitOpen} />
        </div>

        <div role="group" aria-label={t("lookLabel")} className="fx-chips fx-chips--wrap">
          {SLOTS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={slot === key}
              aria-label={`${pieces[key] ? t("replace") : t("choose")} ${t(`slots.${key}`)}`}
              onClick={() => choose(key)}
              className="fx-chip"
            >
              {pieces[key] ? <Check className="size-4" aria-hidden="true" /> : null}
              {t(`slots.${key}`)}
            </button>
          ))}
        </div>

        <form
          className="lx-cabsearch"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            void loadRail(slot, search);
          }}
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <input
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            className="min-w-0 flex-1 bg-transparent outline-none"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="submit" className="lx-cabsearch__go" disabled={railLoading}>{t("searchSubmit")}</button>
        </form>

        <div role="radiogroup" aria-label={t("forWhom")} className="flex flex-wrap items-center gap-2">
          {[null, ...GENDERS].map((value) => (
            <button
              key={value ?? "all"}
              type="button"
              role="radio"
              aria-checked={gender === value}
              className="fx-chip"
              onClick={() => {
                setMannequinChoice({ gender: value });
                void loadRail(slot, search, value);
              }}
            >
              {t(`forWhomOptions.${value ?? "all"}`)}
            </button>
          ))}
        </div>

        <div aria-busy={railLoading} className="-mx-[18px] md:mx-0">
          {ordered?.length ? (
            <ul className="fx-picks rail-scroll" aria-label={t("railLabel", { slot: t(`slots.${slot}`) })}>
              {ordered.map((item) => {
                const chosen = pieces[slot]?.id === item.id;
                const price = formatPrice(item.priceMillimes, locale);
                const note = fits(item) ? fitText("yours") : item.size ? fitText("size", { size: item.size }) : null;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="fx-pick"
                      aria-pressed={chosen}
                      onClick={() => pick(item)}
                    >
                      <span className="fx-pick__photo">
                        {item.imagePath ? <CutPhoto src={productImageUrl(item.imagePath)} alt="" sizes="14rem" /> : null}
                      </span>
                      <span className="sr-only">{item.title}, </span>
                      <span className="font-bold tabular-nums">{price}</span>{" "}
                      {note ? <span>{note}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-[18px] py-6 md:px-0">{railLoading ? t("loading") : t("noPieces")}</p>
          )}
        </div>

        <section aria-label={t("worn")}>
          {selected.length ? (
            <ul className="fx-rows">
              {selected.map((item) => (
                <li key={item.slot} className="gap-3">
                  <span className="min-w-0 flex-1">
                    <Link href={`/produit/${item.id}`} className="block truncate text-[17px] font-bold" dir="auto">{item.title}</Link>
                    <span className="block text-[15px]">
                      {t(`slots.${item.slot}`)}
                      <FitLine size={item.size} family={FAMILY_OF_SLOT[item.slot]} gender={item.gender ?? null} detail={null} />
                    </span>
                  </span>
                  <span className="font-bold tabular-nums">{formatPrice(item.priceMillimes, locale)}</span>
                  <button type="button" className="fx-link" aria-label={`${t("remove")} ${t(`slots.${item.slot}`)}`} onClick={() => remove(item.slot)}>
                    {t("remove")}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>{t("nothingWorn")}</p>
          )}
        </section>

        <div className="grid gap-3">
          <div className="flex items-baseline justify-between gap-3 text-[17px] font-semibold">
            <span>{t("budgetKicker")}</span>
            <span className="tabular-nums">{budgetMillimes ? formatPrice(budgetMillimes, locale) : t("noBudget")}</span>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] items-end gap-4">
            <input
              type="range"
              min={RANGE_MIN}
              max={RANGE_MAX}
              step={5}
              value={rangeValue}
              aria-label={t("budgetRange")}
              onChange={(event) => setBudget(event.target.value)}
              className="fx-range mb-2"
              style={{ "--p": (rangeValue - RANGE_MIN) / (RANGE_MAX - RANGE_MIN) } as CSSProperties}
            />
            <Field id="outfit-budget" label={t("budget")} error={fields.budget}>
              <Input id="outfit-budget" inputMode="decimal" value={budget} onChange={(event) => setBudget(event.target.value)} />
            </Field>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p>
            <span className="sr-only">{t("lookTotal")}{" "}</span>
            <strong data-testid="outfit-total" className={cn("fx-display block text-[34px] leading-tight", overBudget && "text-destructive")}>
              {formatPrice(total, locale)}
            </strong>
            {overBudget ? (
              <span role="alert" className="font-semibold text-destructive">{t("overBudget")}</span>
            ) : (
              <span>{budgetMillimes && selected.length ? t("inBudget") : t("pieces", { count: selected.length })}</span>
            )}
          </p>
          <button type="button" className="fx-btn fx-btn--big" onClick={addLookToCart} disabled={pending || !selected.length}>
            {t("takeAll")}
          </button>
        </div>
        <button type="button" className="fx-link justify-self-start self-start" disabled={pending || !selected.length} onClick={findCheaper}>
          {t("cheaper")}
        </button>

        <div className="grid gap-3 border-t-2 border-[var(--line)] pt-5">
          <h2 className="text-[17px] font-bold">{t("saveKicker")}</h2>
          <Field id="outfit-name" label={t("name")} error={fields.name}>
            <Input id="outfit-name" value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <label className="flex min-h-11 items-center gap-2.5">
            <input type="checkbox" className="size-5 accent-[var(--fx-ink)]" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} />
            {t("public")}
          </label>
          <FormError error={error ? (errors.has(error) ? error : "unexpected") : null} />
          <button type="button" className="fx-btn fx-btn--big fx-btn--line justify-self-start" disabled={pending || !selected.length} onClick={save}>
            {t("save")}
          </button>
        </div>
      </div>
    </div>
  );
}
