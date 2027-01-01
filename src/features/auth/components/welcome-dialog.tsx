"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { readConsent, subscribeConsent } from "@/features/privacy/consent";
import { usePathname } from "@/i18n/navigation";

// Proposée une seule fois par ouverture du site (la marque vit dans le sessionStorage de l'onglet).
const SEEN_KEY = "fripe_bienvenue";
const VISIT_KEY = "fripe_visite";

// Une fois connecté sur cet appareil, on a un compte : elle ne revient plus, même déconnecté.
const ACCOUNT_KEY = "fripe_compte";

// Les scripts de test (scripts/rapport, playwright.config.ts) posent ce cookie pour ne pas la voir.
const TEST_COOKIE = "fripe_bienvenue=";

// Cookie de session Supabase (parfois découpé en .0, .1…), sans le vérificateur PKCE de Google.
const SIGNED_IN = /(?:^|;\s*)sb-[^=;]+-auth-token(?:\.\d+)?=/;

// Pages à lire avant de s'inscrire, ou quand on a un souci : pas de proposition par-dessus.
const QUIET = new Set(["/cgu", "/cgv", "/confidentialite", "/cookies", "/mentions-legales", "/support"]);

// Les robots d'indexation doivent voir la page elle-même.
const BOTS = /bot|crawl|spider|slurp/i;

// On laisse d'abord regarder : la proposition attend la troisième page et vingt secondes de visite.
const PAGES_BEFORE = 3;
const SECONDS_BEFORE = 20;

// Chargée seulement quand elle s'ouvre : la plupart des visites n'en ont pas besoin.
const WelcomeCard = dynamic(() => import("./welcome-card").then((module) => module.WelcomeCard), { ssr: false });

// Compte la page et rend les secondes de visite restantes, ou null s'il faut encore des pages.
function secondsLeft(pathname: string) {
  const visit = JSON.parse(sessionStorage.getItem(VISIT_KEY) ?? "null") as { since: number; pages: string[] } | null;
  const since = visit?.since ?? Date.now();
  const pages = [...new Set([...(visit?.pages ?? []), pathname])].slice(-PAGES_BEFORE);
  sessionStorage.setItem(VISIT_KEY, JSON.stringify({ since, pages }));
  return pages.length < PAGES_BEFORE ? null : Math.max(1.5, SECONDS_BEFORE - (Date.now() - since) / 1000);
}

// Un visiteur non connecté se voit proposer un compte, dans une carte qui ne bloque pas la page.
export function WelcomeDialog() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const quiet = QUIET.has(pathname);

  useEffect(() => {
    if (BOTS.test(navigator.userAgent)) return;

    let timer = 0;
    const plan = () => {
      clearTimeout(timer);
      try {
        if (SIGNED_IN.test(document.cookie)) {
          localStorage.setItem(ACCOUNT_KEY, "1");
          return;
        }
        if (document.cookie.includes(TEST_COOKIE) || localStorage.getItem(ACCOUNT_KEY) || sessionStorage.getItem(SEEN_KEY)) return;
        const wait = secondsLeft(pathname);
        // Une question à la fois : d'abord celle des cookies.
        if (wait === null || quiet || readConsent() === null) return;
        timer = window.setTimeout(() => {
          sessionStorage.setItem(SEEN_KEY, "1");
          setOpen(true);
        }, wait * 1000);
      } catch {
        // Stockage refusé (navigation privée stricte) : on ne saurait pas s'arrêter de proposer.
      }
    };

    plan();
    const unsubscribe = subscribeConsent(plan);
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [pathname, quiet]);

  if (!open || quiet) return null;
  // Depuis Découvrir, la connexion mène à l'accueil ; ailleurs, on revient à la page ouverte.
  return <WelcomeCard next={pathname === "/decouvrir" ? "/" : pathname} onClose={() => setOpen(false)} />;
}
