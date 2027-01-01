"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FacebookButton, GoogleButton } from "@/features/auth/components/auth-forms";
import { fx } from "@/features/landing/fripex/mascot";
import { Link } from "@/i18n/navigation";
import "@/features/landing/fripex/fripex.css";

// S'inscrire, se connecter, ou continuer sans compte. La carte ne prend pas le focus : on peut
// continuer à lire et à naviguer sans y répondre.
export function WelcomeCard({ next, onClose }: { next: string; onClose: () => void }) {
  const t = useTranslations("auth");
  const common = useTranslations("common");

  return (
    <section
      aria-labelledby="bienvenue-titre"
      data-welcome-card
      className="pop-notice"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div className="flex items-start gap-3">
        <div className="max-md:hidden motion-reduce:[&_*]:animate-none!" aria-hidden="true">{fx("hello", 0.32)}</div>
        <div className="min-w-0 flex-1">
          <h2 id="bienvenue-titre" className="font-display text-xl leading-tight font-bold">{t("welcomeTitle")}</h2>
          <p className="mt-1 text-sm leading-relaxed">{t("welcomeLead")}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" className="-me-2 -mt-2 size-11 shrink-0" aria-label={common("close")} onClick={onClose}>
          <X />
        </Button>
      </div>
      <div className="grid gap-2">
        <GoogleButton next={next} />
        <FacebookButton next={next} />
        <Button asChild size="lg" className="w-full">
          <Link href="/inscription" onClick={onClose}>{t("signUp")}</Link>
        </Button>
      </div>
      <p className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
        <Link href={{ pathname: "/connexion", query: { next } }} onClick={onClose} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          {t("signIn")}
        </Link>
        <button type="button" onClick={onClose} className="min-h-11 underline underline-offset-4">{t("welcomeSkip")}</button>
      </p>
      <p className="text-xs text-muted-foreground">
        {t.rich("signUpTerms", {
          terms: (chunks) => <Link href="/cgu" prefetch={false} className="underline underline-offset-2">{chunks}</Link>,
          privacy: (chunks) => <Link href="/confidentialite" prefetch={false} className="underline underline-offset-2">{chunks}</Link>,
        })}
      </p>
    </section>
  );
}
