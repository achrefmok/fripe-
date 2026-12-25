/* eslint-disable @next/next/no-img-element -- photos fixes du décor, déjà à la bonne taille */
import { FripexStall } from "@/features/landing/fripex/stall";
import { FripexTour } from "@/features/landing/fripex/tour";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SimpleDock } from "./simple-dock";
import "./simple.css";

const photo = (name: string) => `/visuals/decouvrir/${name}.jpg`;

// Ce qu'on vient faire : chaque visiteur choisit une seule porte.
const DOORS = [
  { href: "/catalogue", key: "buy", img: "veste-cuir" },
  { href: "/vendre", key: "sell", img: "sac-rose" },
] as const;

const STEPS = [1, 2, 3] as const;

function Logo() {
  return (
    <span className="sl-logo" dir="ltr">
      FRIPTE<span>X</span>
    </span>
  );
}

// Découvrir, habillage Pop Fripe : l'étal du souk, deux portes (acheter / vendre), trois étapes, la visite
// avec Friptex, et l'entrée du site. Friptex suit la visite en bas de l'écran. En arabe ou en français.
export async function SimpleLanding() {
  const locale = await getLocale();
  const t = await getTranslations("discover");
  const digits = (n: number) => (locale === "ar" ? "٠١٢٣٤٥٦٧٨٩"[n] : String(n));
  return (
    <div className="sl-root" dir={locale === "ar" ? "rtl" : "ltr"}>
      <header className="sl-header">
        <div className="sl-wrap sl-header-bar">
          <Link href="/" aria-label="Friptex">
            <Logo />
          </Link>
          <div className="sl-header-actions">
            <Link href="/connexion" className="sl-link">
              {t("login")}
            </Link>
            <Link href="/" className="sl-btn sl-btn-gold">
              {t("enter")}
            </Link>
          </div>
        </div>
      </header>
      <span className="sl-stripe" aria-hidden="true" />

      <main>
        <section className="sl-hero" data-sec="hero">
          <div className="sl-wrap sl-hero-grid">
            <div>
              <p className="sl-kicker">{t("kicker")}</p>
              <h1>
                {t("heroTitle")}
                <br />
                <em>{t("heroTitleEm")}</em>
              </h1>
              <p className="sl-lead">{t("heroLead")}</p>
              <div className="sl-hero-cta">
                <Link href="/" className="sl-btn sl-btn-big">
                  {t("enterArrow")}
                </Link>
                <a href="#portes" className="sl-link">
                  {t("howLink")}
                </a>
              </div>
            </div>
            <FripexStall />
          </div>
        </section>

        <section id="portes" className="sl-section" data-sec="doors">
          <div className="sl-wrap">
            <h2>{t("doorsTitle")}</h2>
            <div className="sl-doors">
              {DOORS.map((d) => (
                <Link key={d.href} href={d.href} className="sl-door">
                  <img src={photo(d.img)} alt="" />
                  <div>
                    <h3>{t(`${d.key}Title`)}</h3>
                    <p>{t(`${d.key}Text`)}</p>
                    <span className="sl-door-cta">{t(`${d.key}Cta`)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="sl-section sl-section-alt" data-sec="steps">
          <div className="sl-wrap">
            <h2>{t("stepsTitle")}</h2>
            <ol className="sl-steps">
              {STEPS.map((n) => (
                <li key={n}>
                  <span className="sl-step-n">{digits(n)}</span>
                  <h3>{t(`step${n}Title`)}</h3>
                  <p>{t(`step${n}Text`)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="sl-tour">
          <FripexTour />
        </div>

        <div className="sl-frieze" aria-hidden="true" />

        <section className="sl-final" data-sec="final">
          <div className="sl-wrap">
            <h2>{t("finalTitle")}</h2>
            <Link href="/" className="sl-btn sl-btn-gold sl-btn-big">
              {t("enterArrow")}
            </Link>
          </div>
        </section>
      </main>

      <footer className="sl-footer">
        <div className="sl-wrap sl-footer-bar">
          <Logo />
          <nav>
            <Link href="/support">{t("help")}</Link>
            <Link href="/livraison">{t("delivery")}</Link>
            <Link href="/retours">{t("returns")}</Link>
            <Link href="/cgu">{t("terms")}</Link>
            <Link href="/confidentialite">{t("privacy")}</Link>
          </nav>
        </div>
      </footer>
      <SimpleDock />
    </div>
  );
}
