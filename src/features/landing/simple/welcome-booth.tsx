"use client";

/* eslint-disable @next/next/no-img-element -- vêtements du décor, déjà détourés et à la bonne taille */
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { FitForm } from "@/features/fit/components/fit-form";
import { encodeFit } from "@/features/fit/size";
import { saveFit, useFit } from "@/features/fit/use-fit";
import { recommendOutfits } from "@/features/stylist/actions";
import { BoothScene } from "@/features/stylist/components/booth-scene";
import { WornPieces } from "@/features/stylist/components/worn";
import type { RecommendedOutfit } from "@/features/stylist/engine";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";

// La tenue du décor, le temps que la personne donne sa taille. Ces pièces ne sont pas à vendre.
const DECOR = [
  { slot: "bottom", file: "jean" },
  { slot: "outer", file: "blouson" },
  { slot: "shoes", file: "baskets" },
] as const;

const wait = (time: number) => new Promise((resolve) => window.setTimeout(resolve, time));

// L'essai sans compte : la taille et le poids à gauche, la cabine à droite. Le rideau se ferme, le
// styliste cherche dans les pièces en vente, puis il se rouvre sur une tenue à cette taille.
export function WelcomeBooth({ title }: { title: ReactNode }) {
  const t = useTranslations("discover");
  const fit = useTranslations("fit");
  const locale = useLocale();
  const { profile, sizes } = useFit();
  const [outfit, setOutfit] = useState<RecommendedOutfit | null>(null);
  const [state, setState] = useState<"idle" | "pulling" | "found" | "none" | "failed">("idle");

  async function pull() {
    saveFit(profile);
    setState("pulling");
    const [result] = await Promise.all([
      recommendOutfits({ size: "", shoeSize: "", budget: "300", style: "", occasion: "", colors: [], fit: encodeFit(profile) }, false).catch(() => null),
      wait(900),
    ]);
    setOutfit(result?.ok ? (result.data[0] ?? null) : null);
    setState(!result?.ok ? "failed" : result.data.length ? "found" : "none");
  }

  return (
    <>
      <div className="wl-try__text">
        <h2 className="wl-h2">{title}</h2>
        <p className="wl-lead">{t("tryLead")}</p>
        <div className="mt-6">
          <FitForm withShoe={false} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" className="fx-btn fx-btn--big" onClick={() => void pull()} disabled={state === "pulling"}>
            {t("pull")}
          </button>
          <span className="text-[17px] font-semibold">{fit("summary", { top: sizes.top, bottom: sizes.bottom })}</span>
        </div>
        <div role="status" className="mt-4 min-h-12">
          {state === "found" && outfit ? (
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {t("outfitFor", { price: formatPrice(outfit.totalMillimes, locale) })}
              <Link className="fx-link" href={{ pathname: "/tenues/nouvelle", query: { pieces: outfit.items.map((item) => item.id).join(",") } }}>
                {t("openCabin")}
              </Link>
            </p>
          ) : state === "none" ? (
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {t("noOutfit")}
              <Link className="fx-link" href="/catalogue">{t("allPieces")}</Link>
            </p>
          ) : state === "failed" ? (
            <p>{t("failed")}</p>
          ) : null}
        </div>
      </div>
      <BoothScene
        height={profile.height}
        closed={state === "pulling"}
        busy={t("pulling")}
        label={t("sceneLabel")}
        pieces={
          outfit ? (
            <WornPieces items={outfit.items} />
          ) : (
            DECOR.map(({ slot, file }) => (
              <span key={slot} className={`fx-worn fx-worn--${slot}`} aria-hidden="true">
                <span className="lx-garment" data-slot={slot} data-state="cut">
                  <img src={`/visuals/rayons/${file}.webp`} alt="" className="size-full object-contain" />
                </span>
              </span>
            ))
          )
        }
      />
    </>
  );
}
