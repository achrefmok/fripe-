"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { GoogleButton } from "@/features/auth/components/auth-forms";
import { fx } from "@/features/landing/fripex/mascot";
import { Link, usePathname } from "@/i18n/navigation";
import "@/features/landing/fripex/fripex.css";

// Cookie de session : la fenêtre s'ouvre une fois par visite, tous onglets confondus.
// Les scripts de test (scripts/rapport, playwright.config.ts) le posent eux-mêmes pour ne pas la voir.
const WELCOME_COOKIE = "fripe_bienvenue";

// Cookie de session Supabase (parfois découpé en .0, .1…), sans le vérificateur PKCE de Google.
const SIGNED_IN = /(?:^|;\s*)sb-[^=;]+-auth-token(?:\.\d+)?=/;

// Pages à lire avant de s'inscrire, ou quand on a un souci : pas de fenêtre par-dessus.
const QUIET = new Set(["/cgu", "/cgv", "/confidentialite", "/cookies", "/mentions-legales", "/support"]);

// Les robots d'indexation doivent voir la page elle-même.
const BOTS = /bot|crawl|spider|slurp/i;

// À l'ouverture du site, un visiteur non connecté choisit : s'inscrire, se connecter, ou continuer
// sans compte (bouton, croix, touche Échap ou clic à côté).
export function WelcomeDialog() {
  const t = useTranslations("auth");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const quiet = QUIET.has(pathname);

  useEffect(() => {
    if (quiet || BOTS.test(navigator.userAgent)) return;
    const timer = setTimeout(() => {
      if (SIGNED_IN.test(document.cookie) || document.cookie.includes(`${WELCOME_COOKIE}=`)) return;
      document.cookie = `${WELCOME_COOKIE}=1; path=/; samesite=lax`;
      setOpen(true);
    }, 600);
    return () => clearTimeout(timer);
  }, [quiet]);

  const close = () => setOpen(false);
  // Depuis Découvrir, la connexion mène à l'accueil ; ailleurs, on revient à la page ouverte.
  const next = pathname === "/decouvrir" ? "/" : pathname;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-5 overflow-y-auto p-6 text-base sm:max-w-md">
        <div className="grid justify-items-center gap-2 text-center">
          <div className="motion-reduce:[&_*]:animate-none!">{fx("hello", 0.5)}</div>
          <DialogTitle className="font-display text-3xl leading-tight">{t("welcomeTitle")}</DialogTitle>
          <DialogDescription className="text-base">{t("welcomeLead")}</DialogDescription>
        </div>
        <div className="grid gap-3">
          <GoogleButton next={next} />
          <Button asChild size="lg" className="w-full">
            <Link href="/inscription" onClick={close}>
              {t("signUp")}
            </Link>
          </Button>
          <p className="text-center">
            {t("hasAccount")}{" "}
            <Link
              href={{ pathname: "/connexion", query: { next } }}
              onClick={close}
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              {t("signIn")}
            </Link>
          </p>
        </div>
        <Button type="button" variant="ghost" className="w-full border-t" onClick={close}>
          {t("welcomeSkip")}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {t.rich("signUpTerms", {
            terms: (chunks) => <Link href="/cgu" prefetch={false} onClick={close} className="underline underline-offset-2">{chunks}</Link>,
            privacy: (chunks) => <Link href="/confidentialite" prefetch={false} onClick={close} className="underline underline-offset-2">{chunks}</Link>,
          })}
        </p>
      </DialogContent>
    </Dialog>
  );
}
