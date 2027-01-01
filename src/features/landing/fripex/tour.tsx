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
    bg: i === tour ? "var(--wl-green)" : i < tour ? "var(--wl-mint)" : "#fff",
    fg: i === tour ? "#fff" : "#14130f",
    op: i === tour ? 1 : 0.7,
    go: touch(() => i),
  }));
  const markerPct = (tour / 6) * (100 - 100 / 7) + 50 / 7;
  const prev = touch((t) => (t + 6) % 7);
  const next = touch((t) => (t + 1) % 7);
  const nextLabel = tour === 6 ? t("restart") : t("next");

  return (
<section ref={ref} id="tour" data-sec="tour" style={{ scrollMarginTop: "90px", margin: "0 auto", padding: "0" }}>
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "20px", marginBottom: "30px" }}>
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
      <span className="fx-block" data-tone="wl" style={{ borderRadius: "999px", padding: "8px 18px", fontWeight: "700" }}>{t("badge")}</span>
      <h2 style={{ margin: "0", fontWeight: "800", fontSize: "clamp(27px,5vw,46px)", lineHeight: "1.15", color: "inherit" }}>{t.rich("title", { hl: (chunks) => <span className="wl-hl">{chunks}</span> })}</h2>
    </div>
    <p style={{ margin: "0", maxWidth: "36ch", fontSize: "18px", lineHeight: "1.8", color: "inherit", fontWeight: "500" }}>{t("lead")}</p>
  </div>
  <div style={{ position: "relative", paddingTop: "78px", marginBottom: "28px" }}>
    <div style={{ position: "absolute", top: "0", transition: "right .7s cubic-bezier(.3,1.3,.5,1)", insetInlineStart: `calc(${markerPct}% - 24px)`, width: "48px", display: "flex", justifyContent: "center" }}>{fx("point", 0.34)}</div>
    <div style={{ position: "absolute", top: "96px", insetInline: "0", borderTop: "3px dashed var(--wl-mint)" }}></div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7,minmax(0,1fr))", position: "relative", gap: "4px" }}>
      {stops.map((s, sI) => (
<Fragment key={sI}>
        <button onClick={s.go} style={{ border: "0", background: "transparent", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "0", color: "inherit", minHeight: "44px" }}>
          <span style={{ width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", font: "inherit", fontWeight: "800", fontSize: "17px", transition: "all .3s", background: `${s.bg}`, color: `${s.fg}`, border: "2px solid var(--wl-green)" }}>{s.n}</span>
          <span className="fx-stop-label" style={{ fontSize: "15px", fontWeight: "700", textAlign: "center", lineHeight: "1.3", opacity: `${s.op}` }}>{s.short}</span>
        </button>
      </Fragment>
))}
    </div>
  </div>
  <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(20px,4vw,48px)", alignItems: "stretch", color: "var(--fx-ink)", background: "var(--wl-pale)", borderRadius: "28px", padding: "clamp(20px,3vw,36px)" }}>
    <div style={{ flex: "1 1 300px", minWidth: "0", position: "relative", display: "flex", justifyContent: "center", alignItems: "center", minHeight: "340px" }} className="fx-tour-photo-wrap">
      <div className="fx-tour-photo" style={{ width: "min(100%,320px)", background: "#fff", padding: "10px 10px 42px", borderRadius: "18px", boxShadow: "0 12px 20px -10px rgba(20,19,15,.4)", transform: "rotate(-3deg)", position: "relative" }}>
        <div style={{ position: "relative" }}><img loading="lazy" src={cur.img} alt={cur.title} style={{ display: "block", width: "100%", aspectRatio: "4/5", objectFit: "cover", borderRadius: "10px" }} /></div>
        <div style={{ position: "absolute", bottom: "10px", insetInline: "12px", color: "#14130f", fontWeight: "700", fontSize: "18px" }}>{cur.kicker}</div>
        <div style={{ position: "absolute", top: "16px", insetInlineStart: "-16px", background: "var(--wl-sun)", color: "#14130f", font: "inherit", fontWeight: "800", fontSize: "14px", padding: "6px 14px", borderRadius: "999px", transform: "rotate(-6deg)" }}>{t("stop", { n: cur.n })}</div>
      </div>
    </div>
    <div style={{ flex: "1.2 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", justifyContent: "center" }}>
      <span style={{ fontSize: "15px", color: "var(--fx-ink)", fontWeight: "800",  }}>{cur.kicker}</span>
      <h3 style={{ margin: "0", fontWeight: "800", fontSize: "clamp(26px,3.4vw,40px)", lineHeight: "1.2", color: "var(--fx-ink)" }}>{cur.title}</h3>
      <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.8", color: "var(--fx-ink)", maxWidth: "44ch" }}>{cur.desc}</p>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", marginTop: "4px" }}>
        {fx("talk", 0.5)}
        <div style={{ color: "#14130f", background: "#fff", borderRadius: "20px 20px 20px 4px", padding: "12px 16px", fontSize: "17px", fontWeight: "600", marginBottom: "60px", maxWidth: "280px" }}>{cur.line}</div>
      </div>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", borderTop: "1px solid rgb(20 19 15 / .15)", paddingTop: "18px" }}>
        <button onClick={prev} style={{ background: "transparent", border: "2px solid var(--fx-ink)", color: "var(--fx-ink)", padding: "11px 20px", font: "inherit", fontWeight: "800", fontSize: "16px", cursor: "pointer", borderRadius: "999px" }}>{t("prev")}</button>
        <button onClick={next} style={{ background: "var(--wl-green)", border: "0", color: "#fff", padding: "13px 24px", font: "inherit", fontWeight: "800", fontSize: "16px", cursor: "pointer", borderRadius: "999px" }}>{nextLabel}</button>
      </div>
    </div>
  </div>
</section>
  );
}
