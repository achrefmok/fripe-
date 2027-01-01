"use client";

import { injectContentsquareScript } from "@contentsquare/tag-sdk";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { clearMeasureCookies, isMeasuredPath, isMeasuring, markMeasuring, readConsent, subscribeConsent } from "@/features/privacy/consent";

// Le tag Contentsquare (analyse des parcours) : seulement après un accord, et seulement sur les pages
// publiques. Il pèse près de 600 Ko : on attend que la page soit affichée et le navigateur libre.
export function Contentsquare() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => null);
  const allowed = consent === "oui" && isMeasuredPath(pathname);

  // Filet de sécurité : accord retiré, ou page privée atteinte sans passer par instrumentation-client
  // (redirection du serveur). Recharger est la seule façon sûre d'arrêter un script déjà lancé.
  useLayoutEffect(() => {
    if (allowed || !isMeasuring()) return;
    if (consent !== "oui") clearMeasureCookies();
    window.location.reload();
  }, [allowed, consent]);

  useEffect(() => {
    if (!allowed || isMeasuring()) return;

    let idle = 0;
    let timer = 0;
    const inject = () => {
      // Relu au dernier moment : la page ou le choix ont pu changer pendant l'attente.
      if (isMeasuring() || readConsent() !== "oui" || !isMeasuredPath(window.location.pathname)) return;
      markMeasuring();
      injectContentsquareScript({ clientId: "7e0d37ffe51e8" });
    };
    const whenIdle = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(inject, { timeout: 4000 });
      else timer = setTimeout(inject, 2500) as unknown as number;
    };

    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    return () => {
      window.removeEventListener("load", whenIdle);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) clearTimeout(timer);
    };
  }, [allowed]);

  return null;
}
