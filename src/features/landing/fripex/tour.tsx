"use client";

/* eslint-disable @next/next/no-img-element -- polaroïd du décor */
import { Fragment, useEffect, useRef, useState } from "react";
import { fx } from "./mascot";
import "./fripex.css";

const photo = (name: string) => `/visuals/decouvrir/${name}.jpg`;
const ar = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

const STOPS = [
  ["chine", "البورتان", "Chine", "قلّب في البورتان", "كيف الفريب الحقيقي في السوق: اسحب يمين ويسار، والقطعة اللي تشدّ عينك طلّعها للفوق، تولّي في المفضّلة.", "هذي الرياضة الوحيدة اللي نعملها.", "chemise-jean"],
  ["cabine", "الكابينة", "Cabine", "ادخل للكابينة", "ركّب اللوك متاعك في أربع بلايص، جرّب وبدّل، وشوف الميزانية قبل ما تخلّص.", "سكّر الريدو، ما نشوفش… وعد.", "escarpins-fleuris"],
  ["shops", "الحوانت", "Boutiques", "دور على الحوانت", "كل فريب عندو حانوتو في Friptex: القطع المنشورة أونلاين، والستوك اللي في المحل زادة.", "حتى الحوانت اللي ما عندهاش وقت تصوّر كل قطعة.", "suspension"],
  ["vide", "Vide-Dressing", "بين الناس", "Vide-Dressing", "فرّغ الدولاب وبيع لغيرك. الشاري ينجم يجمّع lot من عندك ويقترح سومو في ميساج واحد.", "الدولاب متاعك يشكرك مسبّقا.", "sac-rose"],
  ["walk", "Fripe Walk", "فيديو", "Fripe Walk", "لوكات في فيديوات قصيرة: تشوف القطعة كيفاش تتحرّك وتطيح على البدن قبل ما تشريها.", "أنا نمشي هكّا ديما، شوف.", "baskets-couleurs"],
  ["live", "Live", "في الديركت", "Live Shopping", "الحوانت تبيع في الديركت كيف البرّاح في السوق: تسأل، تشوف القطعة من كل جيهة، وتحجزها وإنت في بلاصتك.", "لايف بلا فلتر. الفريب كيف ما هو.", "casque-audio"],
  ["stylist", "الستايليست", "AI Stylist", "AI Stylist", "ما عرفتش آش تلبس مع الجاكيتة الجديدة؟ الستايليست الذكي يقترحلك لوكات من القطع الموجودة.", "هو ذكي، أما أنا أظرف.", "casquette-blanche"],
] as const;

// La « دورة » : Friptex fait visiter les sept coins du site. Elle avance seule tant qu'on la regarde
// sans y toucher.
export function FripexTour() {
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
  const cur = { title: c[3], kicker: c[2], desc: c[4], line: "«" + c[5] + "»", img: photo(c[6]), n: ar(tour + 1) };
  const stops = STOPS.map((x, i) => ({
    n: ar(i + 1),
    short: x[1],
    bg: i === tour ? "#9c3b25" : i < tour ? "#4a2c18" : "#f3e7d3",
    fg: i <= tour ? "#f3e7d3" : "#2e1c10",
    op: i === tour ? 1 : 0.7,
    go: touch(() => i),
  }));
  const markerPct = (tour / 6) * (100 - 100 / 7) + 50 / 7;
  const prev = touch((t) => (t + 6) % 7);
  const next = touch((t) => (t + 1) % 7);
  const nextLabel = tour === 6 ? "نعاودو من الأوّل" : "النصبة الجاية";

  return (
<section ref={ref} id="tour" data-sec="tour" style={{ scrollMarginTop: "90px", maxWidth: "1280px", margin: "0 auto", padding: "clamp(60px,7vw,100px) clamp(16px,4vw,48px) 30px" }}>
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "20px", marginBottom: "30px" }}>
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
      <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", background: "#2f4a66", color: "#f3e7d3", borderRadius: "7px", padding: "7px 18px 6px", boxShadow: "inset 0 0 0 3px #2f4a66,inset 0 0 0 5px #f3e7d3,0 4px 0 rgba(46,28,16,.25)" }}><span style={{ fontWeight: "700", fontSize: "18px", lineHeight: "1.2" }}>نهج الدورة</span><span style={{ fontSize: "10px", letterSpacing: ".14em", direction: "ltr" }}>RUE DE LA BALADE</span></div>
      <h2 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(44px,6vw,84px)", lineHeight: "1.1" }}>اعمل بيك <span style={{ color: "#9c3b25" }}>دورة</span> معانا.</h2>
    </div>
    <p style={{ margin: "0", maxWidth: "36ch", fontSize: "19px", lineHeight: "1.85", color: "#5a3c26" }}>كيف دورة السوق نهار السبت: سبعة نصبات، وFriptex يمشي قدّامك ويحكيلك على كل واحدة.</p>
  </div>
  <div style={{ position: "relative", paddingTop: "78px", marginBottom: "28px" }}>
    <div style={{ position: "absolute", top: "0", transition: "right .7s cubic-bezier(.3,1.3,.5,1)", right: `calc(${markerPct}% - 24px)`, width: "48px", display: "flex", justifyContent: "center" }}>{fx("point", 0.34)}</div>
    <div style={{ position: "absolute", top: "96px", insetInline: "0", borderTop: "3px dotted #7a4a2a" }}></div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7,minmax(0,1fr))", position: "relative", gap: "4px" }}>
      {stops.map((s, sI) => (
<Fragment key={sI}>
        <button onClick={s.go} style={{ border: "0", background: "transparent", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "0", fontFamily: "var(--fx-amiri),serif", color: "#2e1c10", minHeight: "44px" }}>
          <span style={{ width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", font: "400 18px var(--fx-lalezar),serif", transition: "all .3s", background: `${s.bg}`, color: `${s.fg}`, border: "2px solid #2e1c10" }}>{s.n}</span>
          <span className="fx-stop-label" style={{ fontSize: "15px", fontWeight: "700", textAlign: "center", lineHeight: "1.3", opacity: `${s.op}` }}>{s.short}</span>
        </button>
      </Fragment>
))}
    </div>
  </div>
  <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(20px,4vw,48px)", alignItems: "stretch", background: "repeating-linear-gradient(0deg,rgba(46,28,16,.03) 0 2px,transparent 2px 6px),#e8d3ae", padding: "clamp(20px,3vw,36px)", borderRadius: "4px", boxShadow: "inset 0 0 0 8px #e8d3ae,inset 0 0 0 9.5px rgba(46,28,16,.35),0 20px 40px -20px rgba(46,28,16,.35)" }}>
    <div style={{ flex: "1 1 300px", minWidth: "0", position: "relative", display: "flex", justifyContent: "center", alignItems: "center", minHeight: "340px" }} className="fx-tour-photo-wrap">
      <div className="fx-tour-photo" style={{ width: "min(100%,320px)", background: "#fbf4e6", padding: "10px 10px 42px", boxShadow: "0 12px 26px rgba(46,28,16,.22)", transform: "rotate(-3deg)", position: "relative" }}>
        <div style={{ position: "relative" }}><img src={cur.img} alt={cur.title} style={{ display: "block", width: "100%", aspectRatio: "4/5", objectFit: "cover", filter: "sepia(.3) saturate(.85)" }} /><div style={{ position: "absolute", inset: "0", background: "radial-gradient(rgba(46,28,16,.16) 1px,transparent 1.3px) 0 0/4px 4px", mixBlendMode: "multiply" }}></div></div>
        <div style={{ position: "absolute", bottom: "10px", insetInline: "12px", fontFamily: "var(--fx-ruqaa),serif", fontSize: "20px" }}>{cur.kicker}</div>
        <div style={{ position: "absolute", top: "16px", insetInlineStart: "-16px", background: "#9c3b25", color: "#f3e7d3", font: "700 15px var(--fx-amiri),serif", padding: "6px 14px", transform: "rotate(-6deg)" }}>النصبة {cur.n}</div>
      </div>
    </div>
    <div style={{ flex: "1.2 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", justifyContent: "center" }}>
      <span style={{ fontSize: "16px", color: "#9c3b25", fontWeight: "700", direction: "ltr", textAlign: "right" }}>{cur.kicker}</span>
      <h3 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(36px,4vw,56px)", lineHeight: "1.15" }}>{cur.title}</h3>
      <p style={{ margin: "0", fontSize: "20px", lineHeight: "1.85", color: "#4a2c18", maxWidth: "44ch" }}>{cur.desc}</p>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", marginTop: "4px" }}>
        {fx("talk", 0.5)}
        <div style={{ background: "#f3e7d3", borderRadius: "16px 16px 16px 2px", padding: "12px 16px", fontSize: "20px", marginBottom: "60px", maxWidth: "280px" }}>{cur.line}</div>
      </div>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", borderTop: "1.5px dashed rgba(46,28,16,.3)", paddingTop: "18px" }}>
        <button onClick={prev} style={{ background: "transparent", border: "2px solid #2e1c10", color: "#2e1c10", padding: "12px 20px", font: "700 17px var(--fx-amiri),serif", cursor: "pointer", borderRadius: "3px" }}>→ اللي قبلها</button>
        <button onClick={next} style={{ background: "#2e1c10", border: "0", color: "#f3e7d3", padding: "14px 22px", font: "700 17px var(--fx-amiri),serif", cursor: "pointer", borderRadius: "3px", boxShadow: "0 4px 0 #b8743a" }}>{nextLabel} ←</button>
      </div>
    </div>
  </div>
</section>
  );
}
