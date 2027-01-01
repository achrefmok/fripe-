"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link, useRouter } from "@/i18n/navigation";
import { encodeFit } from "../size";
import { saveFit, useFit } from "../use-fit";
import { FitForm } from "./fit-form";

// La fenêtre « Ta taille », partagée par l'accueil, le catalogue et la cabine.
export function FitDialog({ open, onOpenChange, onDone }: { open: boolean; onOpenChange: (open: boolean) => void; onDone?: () => void }) {
  const t = useTranslations("fit");
  const { profile } = useFit();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-24px)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("dialogLead")}</DialogDescription>
        </DialogHeader>
        <FitForm withMeasures />
        <button
          type="button"
          className="fx-btn"
          onClick={() => {
            // Valider sans bouger un curseur compte aussi : c'est une taille donnée.
            saveFit(profile);
            onOpenChange(false);
            onDone?.();
          }}
        >
          <Check className="size-4" aria-hidden="true" />
          {t("done")}
        </button>
      </DialogContent>
    </Dialog>
  );
}

// « À ma taille » dans le catalogue : la première fois, on donne sa taille ; ensuite, le filtre s'applique
// d'un geste. L'adresse ne porte que les tailles, jamais le poids ni les mesures.
export function MyFitChip({ params, active }: { params: Record<string, string>; active: boolean }) {
  const t = useTranslations("fit");
  const router = useRouter();
  const { profile, known } = useFit();
  const [open, setOpen] = useState(false);

  if (active) {
    return (
      <Link href={{ pathname: "/catalogue", query: params }} aria-current="true" className="fx-chip">
        {t("mine")}
      </Link>
    );
  }

  const href = { pathname: "/catalogue" as const, query: { ...params, mataille: encodeFit(profile) } };

  return (
    <>
      <button type="button" className="fx-chip" onClick={() => (known ? router.push(href) : setOpen(true))}>
        {t("mine")}
      </button>
      <FitDialog open={open} onOpenChange={setOpen} onDone={() => router.push(href)} />
    </>
  );
}

// « Haut M, bas 42 » : la taille connue, ou l'invitation à la donner.
export function FitSummary({ className = "fx-chip" }: { className?: string }) {
  const t = useTranslations("fit");
  const { sizes, known } = useFit();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {known ? t("summary", { top: sizes.top, bottom: sizes.bottom }) : t("give")}
      </button>
      <FitDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
