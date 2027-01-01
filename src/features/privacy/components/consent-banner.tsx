"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { CONSENT_REOPEN, isMeasuredPath, readConsent, saveConsent, subscribeConsent, type Consent } from "../consent";

const useConsent = () => useSyncExternalStore<Consent | null | undefined>(subscribeConsent, readConsent, () => undefined);

// Le bandeau : refuser est aussi simple qu'accepter, et rien n'est mesuré tant qu'on n'a pas répondu.
// Il ne bloque pas la page et n'apparaît que là où la mesure pourrait avoir lieu.
export function ConsentBanner() {
  const t = useTranslations("consent");
  const pathname = usePathname();
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const reopen = () => {
      opener.current = document.activeElement as HTMLElement | null;
      setReopened(true);
    };
    window.addEventListener(CONSENT_REOPEN, reopen);
    return () => window.removeEventListener(CONSENT_REOPEN, reopen);
  }, []);

  // Rouvert depuis un bouton « Gérer mes cookies » : on y amène la personne.
  useEffect(() => {
    if (reopened) panel.current?.focus();
  }, [reopened]);

  if (consent === undefined || (!reopened && (consent !== null || !isMeasuredPath(pathname)))) return null;

  const choose = (choice: Consent) => {
    saveConsent(choice);
    setReopened(false);
    opener.current?.focus();
  };

  return (
    <section ref={panel} tabIndex={-1} aria-labelledby="consentement-titre" data-consent-banner className="pop-notice">
      <h2 id="consentement-titre" className="font-display text-xl font-bold">{t("title")}</h2>
      <p className="text-sm leading-relaxed">
        {t("body")}{" "}
        <Link href="/cookies" prefetch={false} className="inline-block underline underline-offset-2">{t("more")}</Link>
      </p>
      {reopened && consent ? <p className="text-sm font-semibold">{t(consent === "oui" ? "stateYes" : "stateNo")}</p> : null}
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" className="h-11" onClick={() => choose("non")}>{t("refuse")}</Button>
        <Button type="button" variant="outline" className="h-11" onClick={() => choose("oui")}>{t("accept")}</Button>
      </div>
    </section>
  );
}

export function ConsentButton({ className }: { className?: string }) {
  const t = useTranslations("consent");
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(CONSENT_REOPEN))}>
      {t("manage")}
    </button>
  );
}
