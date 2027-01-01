"use client";

import { useLocale, useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { useId, useState } from "react";
import { clampFit, DEFAULT_FIT, FIT_GENDERS, FIT_LIMITS, type FitProfile } from "../size";
import { saveFit, useFit } from "../use-fit";

export function FitSlider({
  label,
  value,
  text,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  text: string;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  const id = useId();

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 font-semibold">
        <label htmlFor={id}>{label}</label>
        <span className="tabular-nums" aria-hidden="true">{text}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
        className="fx-range"
        style={{ "--p": (value - min) / (max - min) } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

// Une mesure au mètre ruban : le champ se corrige à la sortie, pour laisser le temps d'écrire « 104 ».
function Measure({ label, value, guess, kind, onChange }: { label: string; value: number | null; guess: number; kind: "chest" | "waist"; onChange: (value: number | null) => void }) {
  const id = useId();
  const [text, setText] = useState(value === null ? "" : String(value));

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-[15px]">{label}</label>
      <input
        id={id}
        data-slot="input"
        inputMode="numeric"
        className="h-12 w-full border-input bg-background px-4 tabular-nums placeholder:text-muted-foreground"
        value={text}
        placeholder={String(guess)}
        onChange={(event) => {
          const digits = event.target.value.replace(/[^0-9]/g, "").slice(0, 3);
          setText(digits);
          const number = Number(digits);
          const { min, max } = FIT_LIMITS[kind];
          if (!digits) onChange(null);
          else if (number >= min && number <= max) onChange(number);
        }}
        onBlur={() => {
          if (!text) return;
          const kept = clampFit(Number(text), kind);
          setText(String(kept));
          onChange(kept);
        }}
      />
    </div>
  );
}

// Ta taille, ton poids, ta pointure : des curseurs, enregistrés sur l'appareil à chaque geste.
export function FitForm({ withShoe = true, withMeasures = false }: { withShoe?: boolean; withMeasures?: boolean }) {
  const t = useTranslations("fit");
  const locale = useLocale();
  const { profile, sizes } = useFit();
  const set = (patch: Partial<FitProfile>) => saveFit({ ...profile, ...patch });
  const meters = new Intl.NumberFormat(locale === "ar" ? "ar-TN" : "fr", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(profile.height / 100);

  return (
    <div className="grid gap-4">
      <div role="radiogroup" aria-label={t("genderLabel")} className="flex gap-2">
        {FIT_GENDERS.map((gender) => (
          <button
            key={gender}
            type="button"
            role="radio"
            aria-checked={profile.gender === gender}
            className="fx-chip"
            // Changer de coupe repart d'un corps moyen : les mesures de l'autre ne veulent rien dire.
            onClick={() => profile.gender !== gender && saveFit(DEFAULT_FIT[gender])}
          >
            {t(gender)}
          </button>
        ))}
      </div>
      <FitSlider label={t("height")} text={t("meters", { value: meters })} value={profile.height} {...FIT_LIMITS.height} onChange={(height) => set({ height })} />
      <FitSlider label={t("weight")} text={t("kilos", { value: profile.weight })} value={profile.weight} {...FIT_LIMITS.weight} onChange={(weight) => set({ weight })} />
      {withShoe ? <FitSlider label={t("shoe")} text={String(profile.shoe)} value={profile.shoe} {...FIT_LIMITS.shoe} onChange={(shoe) => set({ shoe })} /> : null}
      {withMeasures ? (
        <div className="border-t-2 border-[var(--line)] pt-4">
          <p className="mb-2 font-bold">{t("measureTitle")}</p>
          <div className="grid grid-cols-2 gap-2.5" key={profile.gender}>
            <Measure label={t("chest")} kind="chest" value={profile.chest} guess={sizes.chest} onChange={(chest) => set({ chest })} />
            <Measure label={t("waist")} kind="waist" value={profile.waist} guess={sizes.waist} onChange={(waist) => set({ waist })} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

// Le résultat en trois carreaux : haut, bas, pieds.
export function FitResult() {
  const t = useTranslations("fit");
  const { sizes } = useFit();
  const tiles = [
    { key: "top", tone: "lime", value: sizes.top, note: t("or", { size: String(sizes.topNumber) }) },
    { key: "bottom", tone: "pink", value: String(sizes.bottom), note: t("or", { size: `W${sizes.bottomInches}` }) },
    { key: "feet", tone: "yellow", value: String(sizes.shoe), note: t("feetNote") },
  ] as const;

  return (
    <div role="status">
      <ul className="grid grid-cols-3 gap-[5px]">
        {tiles.map((tile) => (
          <li key={tile.key} className="fx-block px-3.5 py-2.5" data-tone={tile.tone}>
            <span className="block text-[15px] font-semibold">{t(tile.key)}</span>
            <span className="fx-display block text-[30px] leading-tight md:text-[38px]" dir="ltr">{tile.value}</span>
            <span className="block text-[15px]">{tile.note}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 leading-relaxed">{t(sizes.exact ? "exact" : "estimate", { chest: sizes.chest, waist: sizes.waist })}</p>
    </div>
  );
}
