// Mesure d'audience (Contentsquare) : rien ne se charge sans un « oui » explicite, et jamais ailleurs
// que sur les pages publiques listées ici. Une nouvelle page est donc privée tant qu'on ne l'ajoute pas.
export const CONSENT_COOKIE = "fripe_mesure";

// La question est reposée au bout de six mois.
const MAX_AGE = 60 * 60 * 24 * 182;

export const CONSENT_CHANGED = "fripe:consentement";
export const CONSENT_REOPEN = "fripe:consentement-ouvrir";

export type Consent = "oui" | "non";

const MEASURED_EXACT = new Set([
  "/",
  "/decouvrir",
  "/catalogue",
  "/boutiques",
  "/marketplace",
  "/vide-dressing",
  "/walk",
  "/chine",
  "/vendre",
  "/cgu",
  "/cgv",
  "/confidentialite",
  "/cookies",
  "/livraison",
  "/mentions-legales",
  "/retours",
  "/informations-vendeurs",
]);
const MEASURED_UNDER = ["/produit/", "/boutique/", "/vide-dressing/dressing/"];

// Accepte une adresse complète ou un chemin, avec ou sans préfixe de langue.
export function isMeasuredPath(url: string) {
  let path: string;
  try {
    path = new URL(url, "http://friptex.local").pathname;
  } catch {
    return false;
  }
  path = path.replace(/^\/(ar|fr)(?=\/|$)/, "").replace(/\/+$/, "") || "/";
  return MEASURED_EXACT.has(path) || MEASURED_UNDER.some((prefix) => path.startsWith(prefix));
}

export function parseConsent(cookies: string): Consent | null {
  const value = cookies.match(new RegExp(`(?:^|;\\s*)${CONSENT_COOKIE}=(oui|non)(?:;|$)`))?.[1];
  return (value as Consent | undefined) ?? null;
}

// Un navigateur réglé pour refuser le suivi a déjà répondu, sauf si la personne accepte ici même.
export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const refusedByBrowser = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  return parseConsent(document.cookie) ?? (refusedByBrowser ? "non" : null);
}

export function saveConsent(choice: Consent) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${choice}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(CONSENT_CHANGED));
}

export function subscribeConsent(listener: () => void) {
  window.addEventListener(CONSENT_CHANGED, listener);
  return () => window.removeEventListener(CONSENT_CHANGED, listener);
}

type MeasuredWindow = Window & { __fripeMesure?: boolean };

export const isMeasuring = () => (window as MeasuredWindow).__fripeMesure === true;
export const markMeasuring = () => {
  (window as MeasuredWindow).__fripeMesure = true;
};

// Contentsquare pose ses cookies (_cs_…) sur l'hôte ou sur l'un de ses domaines parents.
export function clearMeasureCookies() {
  const labels = location.hostname.split(".");
  const domains = ["", ...labels.slice(0, -1).map((_, index) => `; Domain=.${labels.slice(index).join(".")}`)];
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!name.startsWith("_cs_")) continue;
    for (const domain of domains) document.cookie = `${name}=; Path=/; Max-Age=0${domain}`;
  }
  for (const storage of [localStorage, sessionStorage]) {
    for (const key of Object.keys(storage)) if (key.startsWith("_cs_")) storage.removeItem(key);
  }
}
