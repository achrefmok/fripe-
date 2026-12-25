"use client";

/* eslint-disable @next/next/no-img-element -- polaroïd du décor */
import { useLocale, useTranslations } from "next-intl";
import { Fragment, useEffect, useRef, useState } from "react";
import { fx } from "./mascot";
import "./fripex.css";

const photo = (name: string) => `/visuals/decouvrir/${name}.jpg`;
const arDigits = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

const STOPS = [
  ["chine", "chemise-jean"],
  ["cabine", "escarpins-fleuris"],
  ["shops", "suspension"],
  ["vide", "sac-rose"],
  ["walk", "baskets-couleurs"],
  ["live", "casque-audio"],
  ["stylist", "casquette-blanche"],
] as const;
type StopId = (typeof STOPS)[number][0];

// La visite : Friptex fait visiter les sept coins du site. Elle avance seule tant qu'on la regarde
// sans y toucher.
export function FripexTour() {
  const t = useTranslations("discover.tour");
  const locale = useLocale();
  const num = (n: number) => (locale === "ar" ? arDigits(n) : String(n));
  const ref = useRef<HTMLElement>(null);
  const [tour, setTour] = useState(0);
  const [touched, setTouched] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (touched || !visible) return;
    const timer = setInterval(() => setTour((t) => (t + 1) % STOPS.length), 5500);
    return () => clearInterval(timer);
  }, [touched, visible]);

  const touch = (to: (t: number) => number) => () => {
    setTouched(true);
    setTour(to);
  };
  const c = STOPS[tour];
  const text = (id: StopId, field: "short" | "kicker" | "title" | "desc" | "line") => t(`stops.${id}.${field}`);
  const cur = { title: text(c[0], "title"), kicker: text(c[0], "kicker"), desc: text(c[0], "desc"), line: "« " + text(c[0], "line") + " »", img: photo(c[1]), n: num(tour + 1) };
  const stops = STOPS.map((x, i) => ({
    n: num(i + 1),
    short: text(x[0], "short"),
    bg: i === tour ? "#d9365e" : i < tour ? "#5a0f2e" : "#ffe3ee",
    fg: i <= tour ? "#fff" : "#5a0f2e",
    op: i === tour ? 1 : 0.7,
    go: touch(() => i),
  }));
  const markerPct = (tour / 6) * (100 - 100 / 7) + 50 / 7;
  const prev = touch((t) => (t + 6) % 7);
  const next = touch((t) => (t + 1) % 7);
  const nextLabel = tour === 6 ? t("restart") : t("next");

  return (
<section ref={ref} id="tour" data-sec="tour" style={{ scrollMarginTop: "90px", maxWidth: "1280px", margin: "0 auto", padding: "clamp(60px,7vw,100px) clamp(16px,4vw,48px) 30px" }}>
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "20px", marginBottom: "30px" }}>
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
      <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", background: "#1d4b8f", color: "#fff", borderRadius: "999px", padding: "7px 20px 6px", boxShadow: "0 5px 0 rgba(0,0,0,.16)" }}><span style={{ fontWeight: "700", fontSize: "18px", lineHeight: "1.2" }}>{t("badge")}</span><span style={{ fontSize: "10px", letterSpacing: ".14em", direction: "ltr" }}>RUE DE LA BALADE</span></div>
      <h2 style={{ margin: "0", fontFamily: "var(--font-arabic),sans-serif", fontWeight: "800", fontSize: "clamp(40px,6vw,76px)", lineHeight: "1.15", color: "#5a0f2e" }}>{t.rich("title", { hl: (chunks) => <span style={{ color: "#d9365e" }}>{chunks}</span> })}</h2>
    </div>
    <p style={{ margin: "0", maxWidth: "36ch", fontSize: "18px", lineHeight: "1.8", color: "#3d0b21", fontWeight: "500" }}>{t("lead")}</p>
  </div>
  <div style={{ position: "relative", paddingTop: "78px", marginBottom: "28px" }}>
    <div style={{ position: "absolute", top: "0", transition: "right .7s cubic-bezier(.3,1.3,.5,1)", insetInlineStart: `calc(${markerPct}% - 24px)`, width: "48px", display: "flex", justifyContent: "center" }}>{fx("point", 0.34)}</div>
    <div style={{ position: "absolute", top: "96px", insetInline: "0", borderTop: "3px dashed #5a0f2e" }}></div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7,minmax(0,1fr))", position: "relative", gap: "4px" }}>
      {stops.map((s, sI) => (
<Fragment key={sI}>
        <button onClick={s.go} style={{ border: "0", background: "transparent", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "0", fontFamily: "var(--font-arabic),sans-serif", color: "#3d0b21", minHeight: "44px" }}>
          <span style={{ width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", font: "800 17px var(--font-arabic),sans-serif", transition: "all .3s", background: `${s.bg}`, color: `${s.fg}`, border: "3px solid #fff", boxShadow: "0 4px 10px -4px rgba(61,11,33,.5)" }}>{s.n}</span>
          <span className="fx-stop-label" style={{ fontSize: "15px", fontWeight: "700", textAlign: "center", lineHeight: "1.3", opacity: `${s.op}` }}>{s.short}</span>
        </button>
      </Fragment>
))}
    </div>
  </div>
  <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(20px,4vw,48px)", alignItems: "stretch", background: "#fff", padding: "clamp(20px,3vw,36px)", borderRadius: "30px", boxShadow: "0 30px 50px -30px rgba(61,11,33,.45)" }}>
    <div style={{ flex: "1 1 300px", minWidth: "0", position: "relative", display: "flex", justifyContent: "center", alignItems: "center", minHeight: "340px" }} className="fx-tour-photo-wrap">
      <div className="fx-tour-photo" style={{ width: "min(100%,320px)", background: "#fff", padding: "10px 10px 42px", borderRadius: "16px", boxShadow: "0 18px 30px -12px rgba(61,11,33,.4)", transform: "rotate(-3deg)", position: "relative" }}>
        <div style={{ position: "relative" }}><img src={cur.img} alt={cur.title} style={{ display: "block", width: "100%", aspectRatio: "4/5", objectFit: "cover", borderRadius: "10px" }} /><div style={{ position: "absolute", inset: "0", background: "radial-gradient(rgba(46,28,16,.16) 1px,transparent 1.3px) 0 0/4px 4px", mixBlendMode: "multiply" }}></div></div>
        <div style={{ position: "absolute", bottom: "10px", insetInline: "12px", fontFamily: "var(--fx-ruqaa),serif", fontSize: "20px" }}>{cur.kicker}</div>
        <div style={{ position: "absolute", top: "16px", insetInlineStart: "-16px", background: "#ffd45e", color: "#3d0b21", font: "800 14px var(--font-arabic),sans-serif", padding: "6px 14px", borderRadius: "999px", transform: "rotate(-6deg)" }}>{t("stop", { n: cur.n })}</div>
      </div>
    </div>
    <div style={{ flex: "1.2 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", justifyContent: "center" }}>
      <span style={{ fontSize: "15px", color: "#d9365e", fontWeight: "800", direction: "ltr", textAlign: "right" }}>{cur.kicker}</span>
      <h3 style={{ margin: "0", fontFamily: "var(--font-arabic),sans-serif", fontWeight: "800", fontSize: "clamp(32px,4vw,50px)", lineHeight: "1.2", color: "#5a0f2e" }}>{cur.title}</h3>
      <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.8", color: "#3d0b21", maxWidth: "44ch" }}>{cur.desc}</p>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", marginTop: "4px" }}>
        {fx("talk", 0.5)}
        <div style={{ background: "#f7b3cf", borderRadius: "20px 20px 20px 4px", padding: "12px 16px", fontSize: "17px", fontWeight: "600", marginBottom: "60px", maxWidth: "280px" }}>{cur.line}</div>
      </div>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", borderTop: "1.5px dashed rgba(61,11,33,.2)", paddingTop: "18px" }}>
        <button onClick={prev} style={{ background: "transparent", border: "2px solid #5a0f2e", color: "#5a0f2e", padding: "11px 20px", font: "800 16px var(--font-arabic),sans-serif", cursor: "pointer", borderRadius: "999px" }}>{t("prev")}</button>
        <button onClick={next} style={{ background: "#5a0f2e", border: "0", color: "#fff", padding: "13px 24px", font: "800 16px var(--font-arabic),sans-serif", cursor: "pointer", borderRadius: "999px", boxShadow: "0 5px 0 rgba(0,0,0,.18)" }}>{nextLabel}</button>
      </div>
    </div>
  </div>
</section>
  );
}
