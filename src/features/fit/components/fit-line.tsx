"use client";

import { useTranslations } from "next-intl";
import { type FitFamily, suitsFit } from "../size";
import { useFit } from "../use-fit";

// La taille d'une pièce : « À ta taille, taille M » quand elle va à la personne, sinon la taille et l'état.
export function FitLine({ size, family, gender, detail }: { size: string | null; family: FitFamily | null; gender: string | null; detail: string | null }) {
  const t = useTranslations("fit");
  const { profile, labels, known } = useFit();
  const fits = known && suitsFit({ size, family, gender }, labels, profile.gender);
  const parts = [
    fits ? t("yours") : gender === "femme" || gender === "homme" || gender === "enfant" ? t(`cut.${gender}`) : null,
    size ? t("size", { size }) : null,
    fits ? null : detail,
  ].filter(Boolean);

  return parts.length ? <span className="block" data-fits={fits ? "" : undefined}>{parts.join(t("comma"))}</span> : null;
}
