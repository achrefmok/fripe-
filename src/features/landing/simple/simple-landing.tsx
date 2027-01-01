/* eslint-disable @next/next/no-img-element -- vêtements du décor, déjà détourés et à la bonne taille */
import { PackageCheck, ShieldCheck } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Gabarito } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { Wordmark } from "@/components/layout/brand";
import { PieceTile } from "@/components/piece/piece-tile";
import { searchPieces } from "@/features/catalog/pieces";
import { catalogFiltersSchema } from "@/features/catalog/schemas";
import { FripexTour } from "@/features/landing/fripex/tour";
import { Link } from "@/i18n/navigation";
import { HowTabs } from "./how-tabs";
import { SimpleDock } from "./simple-dock";
import { WelcomeBooth } from "./welcome-booth";
import "./simple.css";

// Des titres ronds, pour cette page seulement.
const round = Gabarito({ subsets: ["latin"], weight: ["700"], variable: "--font-round", display: "swap" });

// Les fripes de la corde à linge, de gauche à droite. Du décor : elles ne sont pas à vendre.
// `drop` suit le creux de la corde, en pourcentage de sa hauteur.
const LINE = [
  { file: "pull-raye", drop: 22, tilt: -3 },
  { file: "robe-orange", drop: 52, tilt: 2 },
  { file: "chemise-carreaux", drop: 74, tilt: -2 },
  { file: "blouson", drop: 82, tilt: 1 },
  { file: "robe-fleurs", drop: 74, tilt: 3 },
  { file: "jean", drop: 52, tilt: -2 },
  { file: "sweat-vert", drop: 22, tilt: 3 },
] as const;

const CORNERS = [
  { key: "closet", href: "/vendre", tone: "sun", tag: "tagSell", art: ["manteau-fuchsia", "derbies"] },
  { key: "bale", href: "/lives", tone: "mint", tag: "tagLive", art: ["doudoune", "chemise-rouge"] },
  { key: "walk", href: "/walk", tone: "lilac", tag: "tagVideo", art: ["trench", "baskets"] },
] as const;

const BUY = [
  { title: "step1Title", text: "step1Text", art: ["robe-roses"], tag: "tagUnique", tone: "coral" },
  { title: "step2Title", text: "step2Text", art: ["bomber"], tag: "tagFit", tone: "lilac" },
  { title: "step3Title", text: "step3Text", art: ["chemise-rouge"], tag: "tagCod", tone: "sun" },
] as const;
const SELL = [
  { title: "sell1Title", text: "sell1Text", art: ["caban-rouge"], tag: "tagUnique", tone: "sun" },
  { title: "sell2Title", text: "sell2Text", art: ["jupe-plissee"], tag: "tagSell", tone: "coral" },
  { title: "sell3Title", text: "sell3Text", art: ["robe-bleue"], tag: null, tone: "lilac" },
] as const;

const CATS = ["vestes-manteaux", "hauts", "robes", "bas", "chaussures", "accessoires"] as const;

const garment = (file: string) => `/visuals/rayons/${file}.webp`;
const hl = { hl: (chunks: ReactNode) => <span className="wl-hl">{chunks}</span> };

// La page de bienvenue : la corde à linge, de vraies pièces, la cabine à essayer, les coins du site,
// acheter ou vendre pas à pas, la visite avec Friptex, puis l'entrée.
export async function SimpleLanding() {
  const [locale, t, preview, conditions, found] = await Promise.all([
    getLocale(),
    getTranslations("discover"),
    getTranslations("homePreview"),
    getTranslations("conditions"),
    searchPieces(catalogFiltersSchema.parse({})).catch(() => ({ pieces: [] })),
  ]);
  const pieces = found.pieces.filter((piece) => piece.imageUrl && !piece.reserved).slice(0, 8);
  const other = locale === "ar" ? { locale: "fr", name: "Français" } as const : { locale: "ar", name: "العربية" } as const;

  const steps = (list: typeof BUY | typeof SELL) => (
    <ol className="wl-steps">
      {list.map((step) => (
        <li key={step.title}>
          <div className="wl-steps__art" aria-hidden="true">
            {step.art.map((file) => <img key={file} src={garment(file)} alt="" loading="lazy" />)}
            {step.tag ? <span className="wl-tag" data-tone={step.tone}>{t(step.tag)}</span> : null}
          </div>
          <h3>{t(step.title)}</h3>
          <p>{t(step.text)}</p>
        </li>
      ))}
    </ol>
  );

  return (
    <div className={`wl ${round.variable}`} dir={locale === "ar" ? "rtl" : "ltr"}>
      <header className="wl-bar wl-wrap">
        <Link href="/" aria-label="Friptex" className="fx-brand">
          <Wordmark />
        </Link>
        <Link href="/decouvrir" locale={other.locale} lang={other.locale} className="wl-lang">{other.name}</Link>
        <Link href="/connexion" className="wl-login">{t("login")}</Link>
        <Link href="/inscription" className="fx-btn wl-signup">{t("signup")}</Link>
      </header>

      <main>
        <section className="wl-hero" data-sec="hero">
          <div className="wl-hero__text wl-wrap">
            <h1 className="wl-title">{t.rich("freshTitle", hl)}</h1>
            <p className="wl-lead">{t("freshLead")}</p>
            <Link href="/inscription" className="fx-btn fx-btn--big">{t("join")}</Link>
            <Link href="/" className="wl-enter">{t("guest")}</Link>
          </div>
          <div className="wl-line" aria-hidden="true">
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M0 4 Q500 164 1000 4" /></svg>
            <ul>
              {LINE.map((item, index) => (
                <li key={item.file} style={{ "--drop": item.drop, "--tilt": `${item.tilt}deg`, "--late": `${index * -0.7}s` } as CSSProperties}>
                  <img src={garment(item.file)} alt="" fetchPriority={item.file === "robe-fleurs" ? "high" : undefined} />
                </li>
              ))}
            </ul>
            <span className="wl-tag wl-tag--a" data-tone="coral">{t("tagUnique")}</span>
            <span className="wl-tag wl-tag--b" data-tone="lilac">{t("tagFit")}</span>
            <span className="wl-tag wl-tag--c" data-tone="sun">{t("tagCod")}</span>
          </div>
          <ul className="wl-facts wl-wrap">
            <li data-tone="mint">{t("factShops")}</li>
            <li data-tone="coral">{t("factPeople")}</li>
            <li data-tone="lilac">{t("factCash")}</li>
          </ul>
        </section>

        {pieces.length ? (
          <section className="wl-fresh">
            <div className="wl-wrap">
              <h2 className="wl-h2">{t.rich("freshPieces", hl)}</h2>
              <p className="wl-lead">{t("freshPiecesLead")}</p>
            </div>
            <ul className="wl-pieces rail-scroll">
              {pieces.map((piece) => (
                <li key={piece.id}>
                  <PieceTile
                    href={piece.href}
                    title={piece.title}
                    priceMillimes={piece.priceMillimes}
                    imageUrl={piece.imageUrl}
                    noPhoto={preview("noPhoto")}
                    size={piece.size}
                    family={piece.family}
                    gender={piece.gender}
                    detail={piece.condition && conditions(piece.condition)}
                    seller={piece.sellerName}
                    sizes="240px"
                  />
                </li>
              ))}
            </ul>
            <p className="wl-wrap"><Link href="/catalogue" className="fx-btn fx-btn--line">{t("allPieces")}</Link></p>
          </section>
        ) : null}

        <section className="wl-section wl-wrap">
          <div className="wl-try">
            <WelcomeBooth title={t.rich("boothTitle", hl)} />
          </div>
        </section>

        <section className="wl-section wl-wrap" data-sec="doors">
          <h2 className="wl-h2">{t.rich("cornersTitle", hl)}</h2>
          <p className="wl-lead">{t("cornersLead")}</p>
          <ul className="wl-corners">
            {CORNERS.map((corner) => (
              <li key={corner.key}>
                <div className="wl-corners__art" data-tone={corner.tone} aria-hidden="true">
                  {corner.art.map((file) => <img key={file} src={garment(file)} alt="" loading="lazy" />)}
                  <span className="wl-tag">{t(corner.tag)}</span>
                </div>
                <h3>{t(`${corner.key}Title`)}</h3>
                <p>{t(`${corner.key}Text`)}</p>
                <Link href={corner.href} className="fx-link">{t(`${corner.key}Cta`)}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="wl-section wl-wrap" data-sec="steps">
          <h2 className="wl-h2">{t.rich("howTitle", hl)}</h2>
          <HowTabs
            label={t("stepsTitle")}
            panels={[
              { key: "buy", name: t("howBuy"), content: steps(BUY) },
              { key: "sell", name: t("howSell"), content: steps(SELL) },
            ]}
          />
          <ul className="wl-trust">
            <li>
              <span aria-hidden="true"><PackageCheck /></span>
              <div>
                <h3>{t("payTitle")}</h3>
                <p>{t("payText")} <Link href="/livraison" className="fx-link">{t("delivery")}</Link></p>
              </div>
            </li>
            <li>
              <span aria-hidden="true"><ShieldCheck /></span>
              <div>
                <h3>{t("trustTitle")}</h3>
                <p>{t("trustText")}</p>
              </div>
            </li>
          </ul>
        </section>

        <div className="wl-section wl-wrap wl-tour">
          <FripexTour />
        </div>

        <section className="wl-section wl-wrap" data-sec="final">
          <div className="wl-final">
            <img src={garment("robe-roses")} alt="" loading="lazy" className="wl-final__a" />
            <img src={garment("doudoune")} alt="" loading="lazy" className="wl-final__b" />
            <h2 className="wl-h2">{t.rich("finalFresh", hl)}</h2>
            <div className="wl-final__go">
              <Link href="/inscription" className="fx-btn fx-btn--big">{t("join")}</Link>
              <Link href="/" className="wl-enter">{t("guest")}</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="wl-footer">
        <div className="wl-wrap">
          <Wordmark />
          <p className="wl-footer__line">{t("footLine")}</p>
          <nav aria-label={t("footCats")}>
            {CATS.map((slug) => (
              <Link key={slug} prefetch={false} href={{ pathname: "/catalogue", query: { categorie: slug } }}>{t(`cats.${slug}`)}</Link>
            ))}
          </nav>
          <nav aria-label={t("help")}>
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
