/* eslint-disable @next/next/no-img-element -- photos fixes du décor, déjà à la bonne taille */
import { FripexStall } from "@/features/landing/fripex/stall";
import { FripexTour } from "@/features/landing/fripex/tour";
import { Link } from "@/i18n/navigation";
import { SimpleDock } from "./simple-dock";
import "./simple.css";

const photo = (name: string) => `/visuals/decouvrir/${name}.jpg`;

// Ce qu'on vient faire : chaque visiteur choisit une seule porte.
const DOORS = [
  { href: "/catalogue", title: "نحب نشري", text: "قلّب في آلاف القطع المستعملة، من الحوانت ومن الناس.", cta: "شوف القطع", img: "veste-cuir" },
  { href: "/vendre", title: "نحب نبيع", text: "صوّر القطعة، حطّ السوم، وانشرها في دقيقتين.", cta: "ابدا تبيع", img: "sac-rose" },
] as const;

const STEPS = [
  { n: "١", title: "لوّج", text: "بالصنف، بالمقاس، بالسوم ولا بالمدينة." },
  { n: "٢", title: "احكي مع البيّاع", text: "اسأل، تفاهم على السوم، واحجز القطعة." },
  { n: "٣", title: "استلم", text: "توصلك لدارك ولا تمشي تهزّها من الحانوت." },
] as const;

function Logo() {
  return (
    <span className="sl-logo" dir="ltr">
      FRIPTE<span>X</span>
    </span>
  );
}

// Découvrir, habillage Pop Fripe : l'étal du souk, deux portes (acheter / vendre), trois étapes, la دورة
// avec Friptex, et l'entrée du site. Friptex suit la visite en bas de l'écran.
export function SimpleLanding() {
  return (
    <div className="sl-root" dir="rtl">
      <header className="sl-header">
        <div className="sl-wrap sl-header-bar">
          <Link href="/" aria-label="Friptex">
            <Logo />
          </Link>
          <div className="sl-header-actions">
            <Link href="/connexion" className="sl-link">
              ادخل لحسابك
            </Link>
            <Link href="/" className="sl-btn sl-btn-gold">
              ادخل للسوق
            </Link>
          </div>
        </div>
      </header>
      <span className="sl-stripe" aria-hidden="true" />

      <main>
        <section className="sl-hero" data-sec="hero">
          <div className="sl-wrap sl-hero-grid">
            <div>
              <p className="sl-kicker">سوق الفريب، كل نهار</p>
              <h1>
                الفريب الكل،
                <br />
                <em>في بلاصة وحدة.</em>
              </h1>
              <p className="sl-lead">اشري وبيع القطع المستعملة في تونس: من الحوانت ومن الناس، بسوم معقول.</p>
              <div className="sl-hero-cta">
                <Link href="/" className="sl-btn sl-btn-big">
                  ادخل للسوق ←
                </Link>
                <a href="#portes" className="sl-link">
                  كيفاش يخدم؟
                </a>
              </div>
            </div>
            <FripexStall />
          </div>
        </section>

        <section id="portes" className="sl-section" data-sec="doors">
          <div className="sl-wrap">
            <h2>آش تحب تعمل اليوم؟</h2>
            <div className="sl-doors">
              {DOORS.map((d) => (
                <Link key={d.href} href={d.href} className="sl-door">
                  <img src={photo(d.img)} alt="" />
                  <div>
                    <h3>{d.title}</h3>
                    <p>{d.text}</p>
                    <span className="sl-door-cta">{d.cta} ←</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="sl-section sl-section-alt" data-sec="steps">
          <div className="sl-wrap">
            <h2>ساهلة: ثلاثة خطوات</h2>
            <ol className="sl-steps">
              {STEPS.map((s) => (
                <li key={s.n}>
                  <span className="sl-step-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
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
            <h2>كل قطعة عندها حكاية جديدة.</h2>
            <Link href="/" className="sl-btn sl-btn-gold sl-btn-big">
              ادخل للسوق ←
            </Link>
          </div>
        </section>
      </main>

      <footer className="sl-footer">
        <div className="sl-wrap sl-footer-bar">
          <Logo />
          <nav>
            <Link href="/support">المساعدة</Link>
            <Link href="/livraison">التوصيل</Link>
            <Link href="/retours">الترجيع</Link>
            <Link href="/cgu">الشروط</Link>
            <Link href="/confidentialite">الخصوصية</Link>
          </nav>
        </div>
      </footer>
      <SimpleDock />
    </div>
  );
}
