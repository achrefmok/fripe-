"use client";

/* eslint-disable @next/next/no-img-element -- photos découpées en silhouettes (clip-path) et polaroïds du décor */
import { Amiri, Aref_Ruqaa, Lalezar } from "next/font/google";
import { createElement as h, type CSSProperties, Fragment, type MouseEvent, type ReactNode, useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import "./fripex.css";

const lalezar = Lalezar({ weight: "400", subsets: ["arabic", "latin"], variable: "--fx-lalezar", display: "swap" });
const ruqaa = Aref_Ruqaa({ weight: ["400", "700"], subsets: ["arabic", "latin"], variable: "--fx-ruqaa", display: "swap" });
const amiri = Amiri({ weight: ["400", "700"], subsets: ["arabic", "latin"], variable: "--fx-amiri", display: "swap" });

const photo = (name: string) => `/visuals/decouvrir/${name}.jpg`;
const ar = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

type Mood = "hello" | "talk" | "wink" | "think" | "yes" | "sad" | "love" | "point" | "sell";

// Friptex, la mascotte : un bonhomme dessiné en CSS (casquette, étiquette « ٣د », veste rouille).
function fx(mood: Mood, size: number): ReactNode {
  const ink = "#2e1c10";
  const bw = "2.5px solid " + ink;
  const M: Record<Mood, [string, string, string, string | null]> = {
    hello: ["open", "smile", "wave", "spark"],
    talk: ["open", "talk", "point", null],
    wink: ["wink", "smile", "point", "spark"],
    think: ["open", "o", "down", "think"],
    yes: ["happy", "grin", "up", "love"],
    sad: ["open", "sad", "down", "drop"],
    love: ["happy", "smile", "down", "love"],
    point: ["open", "smile", "point", null],
    sell: ["open", "talk", "point", "spark"],
  };
  const [eyes, mouth, arm, extra] = M[mood];
  let k = 0;
  const a = (st: CSSProperties, kids?: ReactNode) => h("div", { key: k++, style: { position: "absolute", boxSizing: "border-box", ...st } }, kids);
  const arc = (x: number, y: number) => a({ left: x, top: y, width: 12, height: 8, borderTop: "3px solid " + ink, borderRadius: "12px 12px 0 0" });
  const dot = (x: number) =>
    a({ left: x, top: 31, width: 8, height: 11, borderRadius: "50%", background: ink, animation: "fxBlink 4.2s infinite" }, a({ left: 1.5, top: 2, width: 3, height: 3, borderRadius: "50%", background: "#fff" }));
  const eyesEl = eyes === "happy" ? [arc(20, 35), arc(46, 35)] : eyes === "wink" ? [dot(22), arc(46, 35)] : [dot(22), dot(48)];
  const mouthEl = {
    smile: () => a({ left: 30, top: 49, width: 18, height: 9, borderBottom: "3px solid " + ink, borderRadius: "0 0 12px 12px" }),
    grin: () =>
      a({ left: 28, top: 49, width: 22, height: 13, background: ink, borderRadius: "0 0 14px 14px", overflow: "hidden" }, a({ left: 6, top: 7, width: 10, height: 8, background: "#e0705a", borderRadius: "6px 6px 0 0" })),
    o: () => a({ left: 34, top: 51, width: 9, height: 9, border: bw, borderRadius: "50%" }),
    talk: () => a({ left: 33, top: 50, width: 11, height: 10, background: ink, borderRadius: "50%", animation: "fxTalk .32s ease-in-out infinite" }),
    sad: () => a({ left: 31, top: 55, width: 16, height: 8, borderTop: "3px solid " + ink, borderRadius: "12px 12px 0 0" }),
  }[mouth]!();
  const armEl = (left: number, rot: number, anim?: string) =>
    a(
      { left, top: 104, width: 3, height: 36, background: ink, transformOrigin: "top center", transform: "rotate(" + rot + "deg)", animation: anim || "none" },
      a({ left: -5, top: 31, width: 12, height: 12, borderRadius: "50%", background: "#fbf4e6", border: "2px solid " + ink }),
    );
  const arms =
    arm === "wave"
      ? [armEl(40, 28), armEl(98, -150, "fxWave 1s ease-in-out infinite")]
      : arm === "point"
        ? [armEl(40, 28), armEl(98, -98)]
        : arm === "up"
          ? [armEl(40, 150), armEl(98, -150)]
          : [armEl(40, 24), armEl(98, -24)];
  const extras =
    extra === "spark"
      ? [a({ left: 112, top: 18, fontSize: 18, color: "#d39b3f", animation: "fxTwinkle 1.6s ease-in-out infinite" }, "✦")]
      : extra === "love"
        ? [
            a({ left: 108, top: 20, fontSize: 18, color: "#9c3b25", animation: "fxFloat 1.8s ease-out infinite" }, "♥"),
            a({ left: 14, top: 30, fontSize: 13, color: "#9c3b25", animation: "fxFloat 1.8s .7s ease-out infinite" }, "♥"),
          ]
        : extra === "think"
          ? [
              a({ left: 104, top: 30, width: 6, height: 6, borderRadius: "50%", border: "1.5px solid " + ink, background: "#fbf4e6" }),
              a({ left: 110, top: 8, width: 24, height: 22, borderRadius: "50%", border: "1.5px solid " + ink, background: "#fbf4e6", fontSize: 14, fontWeight: 700, textAlign: "center", lineHeight: "19px", color: "#9c3b25" }, "?"),
            ]
          : extra === "drop"
            ? [a({ left: 98, top: 36, width: 8, height: 11, background: "#8fb4c9", borderRadius: "50% 0 50% 50%", transform: "rotate(-45deg)" })]
            : [];
  const shoe = "radial-gradient(circle at 40% 30%,#6a4a32,#2e1c10 60%)";
  const body = a(
    { left: 0, top: 0, width: 140, height: 210, filter: "drop-shadow(2px 4px 3px rgba(30,16,8,.25))", animation: mood === "yes" ? "fxCheer .55s ease-in-out infinite" : "fxBob 3s ease-in-out infinite" },
    [
      a({ left: 56, top: 150, width: 4, height: 40, background: ink }),
      a({ left: 80, top: 150, width: 4, height: 40, background: ink }),
      a({ left: 44, top: 185, width: 20, height: 10, borderRadius: 10, background: shoe }),
      a({ left: 78, top: 185, width: 20, height: 10, borderRadius: 10, background: shoe }),
      ...arms,
      a({ left: 38, top: 96, width: 64, height: 62, background: "linear-gradient(120deg,#c25a36,#9c3b25 45%,#6a2414)", border: bw, borderRadius: "14px 14px 10px 10px", boxShadow: "inset -6px -4px 0 rgba(0,0,0,.12), inset 4px 3px 0 rgba(255,220,190,.18)" }),
      a({ left: 61, top: 92, width: 18, height: 18, background: "#fbf4e6", border: bw, transform: "rotate(45deg)" }),
      a({ left: 67, top: 114, width: 7, height: 7, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%,#ffe2a0,#d39b3f 60%,#8a5a24)" }),
      a({ left: 67, top: 128, width: 7, height: 7, borderRadius: "50%", background: "#d39b3f" }),
      a({ left: 67, top: 142, width: 7, height: 7, borderRadius: "50%", background: "#d39b3f" }),
      a({ left: 80, top: 124, width: 18, height: 11, background: "#fbf4e6", border: "1px solid " + ink, fontSize: 5.5, fontWeight: 700, textAlign: "center", lineHeight: "9px", transform: "rotate(-8deg)", fontFamily: "var(--fx-amiri),serif", color: ink }, "FRIPE"),
      a({ left: 30, top: 24, width: 80, height: 78, background: "radial-gradient(circle at 36% 30%,#fdeedd,#f2d3b3 42%,#d9a57d 100%)", border: bw, borderRadius: "50%", boxShadow: "inset -5px -6px 0 rgba(150,80,40,.12)" }, [
        ...eyesEl,
        a({ left: 10, top: 46, width: 12, height: 7, borderRadius: "50%", background: "#e9a08c" }),
        a({ left: 56, top: 46, width: 12, height: 7, borderRadius: "50%", background: "#e9a08c" }),
        mouthEl,
      ]),
      a({ left: 30, top: 12, width: 80, height: 38, background: "radial-gradient(circle at 40% 22%,#9a9960,#6b6a3a 48%,#3f3e1c)", border: bw, borderRadius: "40px 40px 6px 6px" }, a({ left: 48, top: 10, width: 10, height: 10, borderRadius: "50%", background: "#d39b3f", border: "1.5px solid " + ink })),
      a({ left: 14, top: 44, width: 62, height: 10, background: "linear-gradient(180deg,#7a7944,#45441f)", border: bw, borderRadius: 10 }),
      a({ left: 16, top: 50, width: 0, height: 0, transformOrigin: "0 0", animation: "fxSwing 2.4s ease-in-out infinite" }, [
        a({ left: 0, top: 0, width: 1.5, height: 14, background: ink }),
        a({ left: -10, top: 13, width: 22, height: 13, background: "#d9bf94", border: "1.5px solid " + ink, borderRadius: "2px 2px 2px 6px", fontSize: 7, fontWeight: 700, textAlign: "center", lineHeight: "10px", color: ink, fontFamily: "var(--fx-amiri),serif" }, "٣د"),
      ]),
      a({ left: 68, top: 0, width: 3, height: 14, background: ink }),
      a({ left: 63, top: -6, width: 13, height: 13, borderRadius: "50%", background: "#9c3b25", border: "2px solid " + ink }),
      ...extras,
    ],
  );
  return h(
    "div",
    { "aria-hidden": "true", style: { position: "relative", width: 140 * size, height: 210 * size, direction: "ltr", flex: "none" } },
    h("div", { style: { position: "absolute", left: 0, top: 0, width: 140, height: 210, transform: "scale(" + size + ")", transformOrigin: "0 0" } }, [
      a({ left: 32, top: 192, width: 76, height: 12, borderRadius: "50%", background: "rgba(46,28,16,.18)", animation: "fxShadow 3s ease-in-out infinite" }),
      body,
    ]),
  );
}

const GUIDE_NAME = "كرّاس Friptex";

const STORY = [
  ["poncho-crochet", "عسلامة!", -4, 0, 0, "'78 03 21"],
  ["jeans-delaves", "ما عادش تلبسو؟", 5, 26, 16, "'84 11 02"],
  ["veste-cuir", "للمناسبات… اللي ما جاتش", -6, -22, 26, "'81 07 15"],
  ["bottines-cuir", "يوجعك، أما خسارة", 3, 18, -8, "'89 12 30"],
  ["sac-osier", "علاش لا؟", -3, -10, 12, "'86 05 09"],
  ["velo-orange", "حياة ثانية", 6, 12, 20, "'92 08 24"],
  ["canape-vert", "تبدّل كان مولاها", -2, 0, 4, "'26 12 08"],
] as const;

const QUIZ: Record<"null" | "yes" | "maybe" | "no", [Mood, string]> = {
  null: ["think", "هاه؟ قول الصحيح… ما نزعفش."],
  yes: ["yes", "يااا! هكّاكا نحبّك. امشي معايا، نورّيك السوق."],
  maybe: ["wink", "باهي، خوذ وقتك… أما القطعة الباهية ما تستنّاش لسوق الإربعاء."],
  no: ["sad", "آيا عاد… كسّرتلي قلبي. امشي شويّة، يمكن تبدّل رايك."],
};
const DODGE_LINES = ["", "ههه، وين ماشي؟", "متأكّد؟ ثبّت مليح…", "باهي باهي، إضغط كان تحب."];

const STOPS = [
  ["chine", "البورتان", "Chine", "قلّب في البورتان", "كيف الفريب الحقيقي في السوق: اسحب يمين ويسار، والقطعة اللي تشدّ عينك طلّعها للفوق، تولّي في المفضّلة.", "هذي الرياضة الوحيدة اللي نعملها.", "chemise-jean"],
  ["cabine", "الكابينة", "Cabine", "ادخل للكابينة", "ركّب اللوك متاعك في أربع بلايص، جرّب وبدّل، وشوف الميزانية قبل ما تخلّص.", "سكّر الريدو، ما نشوفش… وعد.", "escarpins-fleuris"],
  ["shops", "الحوانت", "Boutiques", "دور على الحوانت", "كل فريب عندو حانوتو في Friptex: القطع المنشورة أونلاين، والستوك اللي في المحل زادة.", "حتى الحوانت اللي ما عندهاش وقت تصوّر كل قطعة.", "suspension"],
  ["vide", "Vide-Dressing", "بين الناس", "Vide-Dressing", "فرّغ الدولاب وبيع لغيرك. الشاري ينجم يجمّع lot من عندك ويقترح سومو في ميساج واحد.", "الدولاب متاعك يشكرك مسبّقا.", "sac-rose"],
  ["walk", "Fripe Walk", "فيديو", "Fripe Walk", "لوكات في فيديوات قصيرة: تشوف القطعة كيفاش تتحرّك وتطيح على البدن قبل ما تشريها.", "أنا نمشي هكّا ديما، شوف.", "baskets-couleurs"],
  ["live", "Live", "في الديركت", "Live Shopping", "الحوانت تبيع في الديركت كيف البرّاح في السوق: تسأل، تشوف القطعة من كل جيهة، وتحجزها وإنت في بلاصتك.", "لايف بلا فلتر. الفريب كيف ما هو.", "casque-audio"],
  ["stylist", "الستايليست", "AI Stylist", "AI Stylist", "ما عرفتش آش تلبس مع الجاكيتة الجديدة؟ الستايليست الذكي يقترحلك لوكات من القطع الموجودة.", "هو ذكي، أما أنا أظرف.", "casquette-blanche"],
] as const;

const WANTS = ["نتفرّج برك", "نلوّج على قطعة", "نعمل vide-dressing", "نعمل دورة"];
const WANT_REPLIES: Record<string, string> = {
  "نتفرّج برك": "تفرّج على راحتك، الفرجة ببلاش.",
  "نلوّج على قطعة": "قلّي آش تلوّج، ونقلّبو مع بعضنا.",
  "نعمل vide-dressing": "برافو! الدولاب باش يتنفّس أخيرا.",
  "نعمل دورة": "يا مرحبا، أنا الدليل متاعك.",
};

const DOCK_LINES: Record<string, [Mood, string]> = {
  story: ["talk", "هاي الحكاية متاعي… كمّل اقرا."],
  tour: ["point", "تبّعني، السوق مازال طويل!"],
  guide: ["love", "الكرّاس هذا كتبتو بيدي."],
  about: ["wink", "إنت شكون؟ بيّاع ولا شاري؟"],
  reviews: ["hello", "ما تصدّقنيش أنا، صدّقهم هوما."],
  footer: ["talk", "ضايع؟ كلّمنا، الرقم مجّاني."],
};
const POKES = ["ما تقلقش، ما نعضّش.", "القبّعة هذي من سوق السبت، ٣ دينارات.", "هيه! راني نخدم هوني.", "زيد اضغط وتو نضحك."];

const REVIEWS = [
  { q: "شريت جاكيتة جلد بـ٣٥ دينار، وكل ما نلبسها يسألوني منين.", name: "مريم", role: "شارية — صفاقس", i: "م", c: "#9c3b25", rot: -2, souk: "سوق السبت" },
  { q: "عندي فريب في سوق الإربعاء. توّا نبيع حتى للناس اللي في بنزرت.", name: "سامي", role: "مولى نصبة — قفصة", i: "س", c: "#6b6a3a", rot: 1.5, souk: "سوق الإربعاء" },
  { q: "فرّغت الدولاب وربحت فلوس الكراء… وأمّي فرحت أكثر منّي.", name: "ياسمين", role: "vide-dressing — سوسة", i: "ي", c: "#2f4a66", rot: -1, souk: "كل نهار" },
];

const TOC = ["كيفاش تلقى القطعة اللي تحبّها", "كيفاش تبيع أوّل قطعة", "كيفاش تركّب لوك في الكابينة", "كيفاش تحلّ حانوتك", "كيفاش تتبّع الكوموند", "كان صار مشكل، شنوّا نعملو"].map((label, i) => ({ n: ar(i + 1), label }));

const BULBS = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  return { x: 2 + t * 96, y: 40 + 60 * (1 - Math.pow(2 * t - 1, 2)) - 2, d: ((i * 0.37) % 2.4).toFixed(2) };
});

// Un écart au hasard, d'un côté ou de l'autre (appelé seulement au survol, jamais au rendu).
const jitter = (min: number, span: number) => (Math.random() > 0.5 ? 1 : -1) * (min + Math.random() * span);

type Answer = "yes" | "maybe" | "no" | null;

// Page Découvrir : la première page de la visite, « Rue de la Fripe » en derja tunisienne, pour toutes les langues du site.
export function FripexLanding() {
  const [rx, setRx] = useState(8);
  const [ry, setRy] = useState(-10);
  const [step, setStep] = useState(0);
  const [sec, setSec] = useState("hero");
  const [answer, setAnswer] = useState<Answer>(null);
  const [noTries, setNoTries] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [tour, setTour] = useState(0);
  const [tourTouched, setTourTouched] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [shopName, setShopName] = useState("");
  const [wants, setWants] = useState<string[]>([]);
  const [doorOpen, setDoorOpen] = useState(false);
  const [dockHidden, setDockHidden] = useState(false);
  const [poke, setPoke] = useState(0);

  useEffect(() => {
    const ioStep = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setStep(Number((e.target as HTMLElement).dataset.step))), { rootMargin: "-45% 0px -45% 0px" });
    document.querySelectorAll("[data-step]").forEach((el) => ioStep.observe(el));
    const ioSec = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const next = (e.target as HTMLElement).dataset.sec ?? "hero";
          setSec((prev) => {
            if (prev !== next) setPoke(0);
            return next;
          });
          if (next === "welcome") setDoorOpen(true);
        }),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    document.querySelectorAll("[data-sec]").forEach((el) => ioSec.observe(el));
    return () => {
      ioStep.disconnect();
      ioSec.disconnect();
    };
  }, []);

  useEffect(() => {
    if (tourTouched || sec !== "tour") return;
    const timer = setInterval(() => setTour((t) => (t + 1) % 7), 5500);
    return () => clearInterval(timer);
  }, [tourTouched, sec]);

  const touch = (next: (t: number) => number) => () => {
    setTourTouched(true);
    setTour(next);
  };

  const [qMood, qLineBase] = QUIZ[answer ?? "null"];
  const cur = STOPS[tour];
  const lastWant = wants[wants.length - 1];
  const dl = DOCK_LINES[sec];
  const dockShow = !dockHidden && !!dl;
  const so: Record<string, number> = {};
  for (let i = 0; i < 7; i++) so["s" + i] = i === step ? 1 : 0.3;
  const answerWith = (value: Answer) => () => {
    setAnswer(value);
    setNoPos({ x: 0, y: 0 });
  };
  // Le bouton « لا » se dérobe trois fois au survol, puis se laisse cliquer.
  function dodgeNo() {
    if (answer || noTries >= 3) return;
    setNoTries((n) => n + 1);
    setNoPos({ x: jitter(60, 90), y: jitter(20, 30) });
  }
  const toggleBook = () => setBookOpen((o) => !o);

  const v = {
    guideName: GUIDE_NAME,
    bulbs: BULBS,
    fxHero: fx("sell", 1.3),
    rx,
    ry,
    tilt: (e: MouseEvent<HTMLDivElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      setRx(8 - py * 10);
      setRy(-10 + px * 22);
    },
    untilt: () => {
      setRx(8);
      setRy(-10);
    },
    storyImgs: STORY.map(([f, cap, r, x, y, stamp], i) => {
      const on = i <= step;
      const top = i === step;
      const depth = step - i;
      return {
        src: photo(f),
        cap,
        stamp,
        z: i + 1,
        op: on ? (depth > 3 ? 0 : 1) : 0,
        tf: on ? `translate(${x - depth * 6}px,${y + depth * 4}px) rotate(${r}deg) scale(${top ? 1 : 0.94})` : `translate(${x}px,${y - 70}px) rotate(${r + 10}deg) scale(1.06)`,
      };
    }),
    so,
    stepLabel: ar("0" + (step + 1)),
    quizLine: !answer && noTries ? DODGE_LINES[Math.min(noTries, 3)] : qLineBase,
    fxQuiz: fx(qMood, 1.25),
    answerYes: answerWith("yes"),
    answerMaybe: answerWith("maybe"),
    answerNo: answerWith("no"),
    dodgeNo,
    noX: noPos.x,
    noY: noPos.y,
    stops: STOPS.map((x, i) => ({
      n: ar(i + 1),
      short: x[1],
      bg: i === tour ? "#9c3b25" : i < tour ? "#4a2c18" : "#f3e7d3",
      fg: i <= tour ? "#f3e7d3" : "#2e1c10",
      op: i === tour ? 1 : 0.7,
      go: touch(() => i),
    })),
    markerPct: (tour / 6) * (100 - 100 / 7) + 50 / 7,
    fxMarker: fx("point", 0.34),
    fxTour: fx("talk", 0.5),
    tourCur: { title: cur[3], kicker: cur[2], desc: cur[4], line: "«" + cur[5] + "»", img: photo(cur[6]), n: ar(tour + 1) },
    tourPrev: touch((t) => (t + 6) % 7),
    tourNext: touch((t) => (t + 1) % 7),
    nextLabel: tour === 6 ? "نعاودو من الأوّل" : "النصبة الجاية",
    toc: TOC,
    bookRot: bookOpen ? 165 : 0,
    backOp: bookOpen ? 1 : 0,
    bookLabel: bookOpen ? "سكّر الكرّاس" : "ولا قلّب الغلاف هوني",
    toggleBook,
    fxBook: fx("hello", 0.4),
    shopName,
    shopSign: shopName.trim() || "حانوتك هوني",
    setShopName: (e: { target: { value: string } }) => setShopName(e.target.value),
    wants: WANTS.map((label) => {
      const on = wants.includes(label);
      return { label, bg: on ? "#2e1c10" : "transparent", fg: on ? "#f3e7d3" : "#2e1c10", toggle: () => setWants((w) => (on ? w.filter((x) => x !== label) : [...w, label])) };
    }),
    wantLine: lastWant ? WANT_REPLIES[lastWant] : "اختار واحدة ولا الكل، ما عندناش مشكل.",
    fxClient: fx(lastWant ? "love" : "hello", 0.48),
    reviews: REVIEWS,
    doorL: doorOpen ? -105 : 0,
    doorR: doorOpen ? 105 : 0,
    fxWelcome: fx(doorOpen ? "yes" : "hello", 0.8),
    fxDock: fx(poke ? "wink" : dl ? dl[0] : "hello", 0.48),
    dockLine: poke ? POKES[(poke - 1) % POKES.length] : dl ? dl[1] : "",
    dockOp: dockShow ? 1 : 0,
    dockY: dockShow ? 0 : 30,
    dockPe: (dockShow ? "auto" : "none") as CSSProperties["pointerEvents"],
    pokeDock: () => setPoke((p) => p + 1),
    hideDock: () => setDockHidden(true),
  };

  return (
    <div className={`fx-root ${lalezar.variable} ${ruqaa.variable} ${amiri.variable}`}>
<div dir="rtl" lang="ar" style={{ minHeight: "100vh", overflowX: "clip", background: "radial-gradient(circle,rgba(156,59,37,.09) 2.2px,transparent 2.8px) 0 0/68px 68px,radial-gradient(circle,rgba(211,155,63,.16) 1.6px,transparent 2.2px) 34px 34px/68px 68px,repeating-linear-gradient(45deg,transparent 0 22.5px,rgba(122,74,42,.055) 22.5px 24px,transparent 24px 48.08px),repeating-linear-gradient(-45deg,transparent 0 22.5px,rgba(122,74,42,.055) 22.5px 24px,transparent 24px 48.08px),repeating-linear-gradient(180deg,transparent 0 300px,rgba(156,59,37,.09) 300px 304px,transparent 304px 310px,rgba(211,155,63,.16) 310px 316px,transparent 316px 322px,rgba(156,59,37,.09) 322px 326px,transparent 326px 640px),radial-gradient(rgba(46,28,16,.04) 1px,transparent 1px) 0 0/6px 6px,linear-gradient(180deg,#f3e7d3 0,#efe0c6 30%,#ead8bc 62%,#e6d2b2 100%)" }}>

<header className="fx-header" style={{ position: "sticky", top: "0", zIndex: "60" }}>
  <div style={{ background: "repeating-linear-gradient(90deg,rgba(0,0,0,.06) 0 1px,transparent 1px 7px),#2e1c10", color: "#f3e7d3" }}>
    <div className="fx-header-bar" style={{ maxWidth: "1280px", margin: "0 auto", padding: "12px clamp(16px,4vw,48px)", display: "flex", alignItems: "center", gap: "clamp(12px,3vw,36px)", flexWrap: "wrap" }}>
      <a href="#top" style={{ display: "flex", alignItems: "center", gap: "12px", color: "#f3e7d3" }}>
        <span style={{ fontFamily: "var(--fx-lalezar),serif", fontSize: "34px", lineHeight: "1", letterSpacing: ".04em", direction: "ltr", color: "#f3e7d3" }}>FRIPTE<span style={{ color: "#d39b3f" }}>X</span></span>
        <span className="fx-tagline" style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "16px", color: "#d39b3f", borderInlineStart: "1px solid #6a4a32", paddingInlineStart: "12px", whiteSpace: "nowrap" }}>سوق الفريب، كل نهار</span>
      </a>
      <nav className="fx-nav" style={{ display: "flex", gap: "clamp(14px,2.4vw,30px)", alignItems: "center", flex: "1 1 auto", flexWrap: "wrap", fontSize: "17px", fontWeight: "700" }}>
        <a href="#story" style={{ color: "#f3e7d3", whiteSpace: "nowrap" }}>الحكاية</a>
        <a href="#tour" style={{ color: "#f3e7d3", whiteSpace: "nowrap" }}>الدورة</a>
        <a href="#about" style={{ color: "#f3e7d3", whiteSpace: "nowrap" }}>اعرفنا أكثر</a>
        <a href="#guide" style={{ color: "#f3e7d3", whiteSpace: "nowrap" }}>{v.guideName}</a>
      </nav>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <a href="#join" style={{ background: "#d39b3f", color: "#2e1c10", padding: "11px 20px", fontSize: "16px", fontWeight: "700", whiteSpace: "nowrap", flex: "none", borderRadius: "3px" }}>ادخل معانا</a>
      </div>
    </div>
  </div>
  <div aria-hidden="true" style={{ height: "12px", background: "repeating-linear-gradient(90deg,#b8743a 0 40px,#f3e7d3 40px 80px)" }}></div>
  <div aria-hidden="true" style={{ height: "14px", background: "radial-gradient(circle at 20px 0,#b8743a 19px,transparent 20px) 0 0/80px 14px repeat-x,radial-gradient(circle at 20px 0,#f3e7d3 19px,transparent 20px) 40px 0/80px 14px repeat-x", filter: "drop-shadow(0 3px 2px rgba(46,28,16,.18))" }}></div>
</header>

<section id="top" data-sec="hero" style={{ position: "relative", maxWidth: "1280px", margin: "0 auto", padding: "clamp(36px,6vw,80px) clamp(16px,4vw,48px) 40px", display: "flex", flexWrap: "wrap", gap: "clamp(24px,5vw,64px)", alignItems: "center" }}>
  <div aria-hidden="true" style={{ position: "absolute", top: "-60px", left: "-10%", width: "60%", aspectRatio: "1", borderRadius: "50%", background: "radial-gradient(circle,rgba(211,155,63,.22),transparent 65%)", pointerEvents: "none" }}></div>
  <div style={{ flex: "1 1 440px", minWidth: "0", display: "flex", flexDirection: "column", gap: "22px", position: "relative" }}>
    <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
      <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", background: "#2f4a66", color: "#f3e7d3", borderRadius: "7px", padding: "7px 18px 6px", boxShadow: "inset 0 0 0 3px #2f4a66,inset 0 0 0 5px #f3e7d3,0 4px 0 rgba(46,28,16,.25)" }}><span style={{ fontWeight: "700", fontSize: "18px", lineHeight: "1.2" }}>نهج الفريب</span><span style={{ fontSize: "10px", letterSpacing: ".14em", direction: "ltr" }}>RUE DE LA FRIPE</span></div>
      <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "21px", color: "#6a4a32" }}>كل نهار سوق… موش كان السبت والإربعاء.</span>
    </div>
    <h1 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(68px,10.5vw,150px)", lineHeight: "1.18", color: "#2e1c10" }}>عسلامة<br /><span style={{ color: "#9c3b25" }}>عسلامة!</span></h1>
    <p style={{ margin: "0", fontSize: "clamp(24px,2.6vw,32px)", lineHeight: "1.6", maxWidth: "28ch", textWrap: "pretty" }}>نعرف اللي <b style={{ color: "#9c3b25" }}>Friptex</b> حاجة جديدة بالنسبة ليك، أما نوعدك باش تكونلك من أحسن التجارب.</p>
    <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.9", color: "#5a3c26", maxWidth: "44ch" }}>سوق الفريب كيف ما تعرفو، من قفصة لكل تونس: تقلّب، تشري، تبيع، وتعطي للحوايج حياة جديدة. الحوانت والناس العاديين، الكل مرحبا بيه.</p>
    <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap", marginTop: "6px" }}>
      <a href="#story" style={{ background: "#9c3b25", color: "#f3e7d3", padding: "17px 28px", fontWeight: "700", fontSize: "19px", borderRadius: "3px", boxShadow: "0 5px 0 #5e2414", display: "flex", gap: "10px", alignItems: "center" }}>يلّا نحكيلك الحكاية <span>↓</span></a>
      <Link href="/" style={{ color: "#2e1c10", borderBottom: "2px solid #b8743a", padding: "6px 2px", fontWeight: "700", fontSize: "18px" }}>ولا ادخل طول</Link>
    </div>
  </div>
  <div className="fx-scene" onMouseMove={v.tilt} onMouseLeave={v.untilt} style={{ flex: "1 1 460px", minWidth: "0", position: "relative", height: "clamp(520px,52vw,640px)", perspective: "1300px", perspectiveOrigin: "50% 30%", direction: "ltr" }}>
    <div style={{ position: "absolute", inset: "0", transformStyle: "preserve-3d", transition: "transform .5s cubic-bezier(.2,.8,.2,1)", transform: `rotateX(${v.rx}deg) rotateY(${v.ry}deg)` }}>
      <div aria-hidden="true" style={{ position: "absolute", top: "70px", left: "-10%", right: "-10%", height: "120px", transform: "translateZ(-320px)", opacity: ".5", filter: "blur(1.2px)" }}><div style={{ position: "absolute", left: "4%", top: "0", width: "30%", height: "100%" }}><div style={{ height: "34%", background: "#7a9aa6", clipPath: "polygon(4% 0,96% 0,100% 100%,0 100%)" }}></div><div style={{ display: "flex", justifyContent: "center", gap: "3px", marginTop: "4px" }}><span style={{ width: "9px", height: "18px", background: "#9c3b25", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "24px", background: "#36506b", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "30px", background: "#d39b3f", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "18px", background: "#efe3cc", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "24px", background: "#6b6a3a", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "30px", background: "#5e3a20", borderRadius: "2px" }}></span></div><div style={{ position: "absolute", bottom: "0", left: "6%", width: "3px", height: "66%", background: "#6a4a32" }}></div><div style={{ position: "absolute", bottom: "0", right: "6%", width: "3px", height: "66%", background: "#6a4a32" }}></div></div><div style={{ position: "absolute", left: "36%", top: "0", width: "30%", height: "100%" }}><div style={{ height: "34%", background: "#c9a676", clipPath: "polygon(4% 0,96% 0,100% 100%,0 100%)" }}></div><div style={{ display: "flex", justifyContent: "center", gap: "3px", marginTop: "4px" }}><span style={{ width: "9px", height: "18px", background: "#9c3b25", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "24px", background: "#36506b", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "30px", background: "#d39b3f", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "18px", background: "#efe3cc", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "24px", background: "#6b6a3a", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "30px", background: "#5e3a20", borderRadius: "2px" }}></span></div><div style={{ position: "absolute", bottom: "0", left: "6%", width: "3px", height: "66%", background: "#6a4a32" }}></div><div style={{ position: "absolute", bottom: "0", right: "6%", width: "3px", height: "66%", background: "#6a4a32" }}></div></div><div style={{ position: "absolute", left: "68%", top: "0", width: "30%", height: "100%" }}><div style={{ height: "34%", background: "#6b8f7a", clipPath: "polygon(4% 0,96% 0,100% 100%,0 100%)" }}></div><div style={{ display: "flex", justifyContent: "center", gap: "3px", marginTop: "4px" }}><span style={{ width: "9px", height: "18px", background: "#9c3b25", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "24px", background: "#36506b", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "30px", background: "#d39b3f", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "18px", background: "#efe3cc", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "24px", background: "#6b6a3a", borderRadius: "2px" }}></span><span style={{ width: "9px", height: "30px", background: "#5e3a20", borderRadius: "2px" }}></span></div><div style={{ position: "absolute", bottom: "0", left: "6%", width: "3px", height: "66%", background: "#6a4a32" }}></div><div style={{ position: "absolute", bottom: "0", right: "6%", width: "3px", height: "66%", background: "#6a4a32" }}></div></div></div>
      <div aria-hidden="true" style={{ position: "absolute", top: "40px", left: "-20%", right: "-20%", height: "260px", transform: "translateZ(-200px)", background: "radial-gradient(ellipse at 50% 60%,rgba(255,226,170,.6),rgba(243,231,211,0) 70%)" }}></div>
      <div aria-hidden="true" style={{ position: "absolute", bottom: "-40px", left: "-6%", right: "-6%", height: "300px", transformOrigin: "50% 100%", transform: "rotateX(80deg)", background: "radial-gradient(rgba(90,60,38,.18) 1px,transparent 1.5px) 0 0/9px 9px,radial-gradient(ellipse at 50% 40%,#d9bf94,#c4a173 70%)" }}></div>
      <div aria-hidden="true" style={{ position: "absolute", top: "34px", bottom: "60px", left: "5%", width: "12px", transform: "translateZ(-90px)", background: "linear-gradient(90deg,#3a2414,#8a5530 45%,#5e3a20)", borderRadius: "4px" }}><span style={{ position: "absolute", top: "56px", left: "-4px", width: "20px", height: "10px", border: "2px solid #c9a676", borderRadius: "3px" }}></span></div>
      <div aria-hidden="true" style={{ position: "absolute", top: "34px", bottom: "60px", right: "5%", width: "12px", transform: "translateZ(-90px)", background: "linear-gradient(90deg,#3a2414,#8a5530 45%,#5e3a20)", borderRadius: "4px" }}><span style={{ position: "absolute", top: "56px", left: "-4px", width: "20px", height: "10px", border: "2px solid #c9a676", borderRadius: "3px" }}></span></div>
      <div aria-hidden="true" style={{ position: "absolute", top: "0", left: "0", right: "0", height: "96px", transformOrigin: "50% 0", transform: "translateZ(-90px) rotateX(-58deg)" }}>
        <div style={{ position: "absolute", inset: "0", borderRadius: "0 0 50% 50% / 0 0 26% 26%", background: "radial-gradient(circle,#e6d2b2 2.5px,transparent 3px) 10px 6px/60px 100% repeat-x,linear-gradient(180deg,rgba(255,255,255,.22),transparent 35%,rgba(20,30,40,.28)),repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 1px,transparent 1px 22px),#557f8f", border: "2px solid #2f4a5a", boxShadow: "0 18px 24px rgba(30,16,8,.25)" }}></div>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", top: "60px", left: "-6%", width: "16%", height: "2px", background: "#c9a676", transform: "translateZ(-90px) rotate(32deg)", transformOrigin: "right center" }}></div>
      <div aria-hidden="true" style={{ position: "absolute", top: "60px", right: "-6%", width: "16%", height: "2px", background: "#c9a676", transform: "translateZ(-90px) rotate(-32deg)", transformOrigin: "left center" }}></div>
      <div style={{ position: "absolute", top: "92px", left: "6%", right: "6%", transform: "translateZ(-70px)" }}>
        <div aria-hidden="true" style={{ position: "absolute", top: "0", left: "0", right: "0", height: "40px", borderBottom: "2px solid #c9a676", borderRadius: "0 0 50% 50% / 0 0 100% 100%" }}></div>
        <div style={{ position: "absolute", top: "4px", left: "0", right: "0", display: "flex", justifyContent: "center", alignItems: "flex-start" }}><div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "7px", marginInline: "-6px", transformOrigin: "top center", animation: "hang3d 2.6s 0.00s ease-in-out infinite" }}><span style={{ width: "5px", height: "12px", background: "#c9a676", border: "1px solid #6a4a32", borderRadius: "1px", marginBottom: "-4px", position: "relative", zIndex: "2" }}></span><div style={{ position: "relative", width: "58px", height: "120px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(4% 0,96% 0,99% 100%,58% 100%,50% 24%,42% 100%,1% 100%)", background: "repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 4px),linear-gradient(#5b7a96,#36506b)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(4% 0,96% 0,99% 100%,58% 100%,50% 24%,42% 100%,1% 100%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "19px", marginInline: "-6px", transformOrigin: "top center", animation: "hang3d 2.95s 0.23s ease-in-out infinite" }}><span style={{ width: "5px", height: "12px", background: "#c9a676", border: "1px solid #6a4a32", borderRadius: "1px", marginBottom: "-4px", position: "relative", zIndex: "2" }}></span><div style={{ position: "relative", width: "74px", height: "96px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,100% 12%,96% 40%,82% 36%,82% 100%,18% 100%,18% 36%,4% 40%,0 12%)", background: "repeating-linear-gradient(0deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),repeating-linear-gradient(90deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),#b8743a" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,100% 12%,96% 40%,82% 36%,82% 100%,18% 100%,18% 36%,4% 40%,0 12%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "27px", marginInline: "-6px", transformOrigin: "top center", animation: "hang3d 3.3s 0.46s ease-in-out infinite" }}><span style={{ width: "5px", height: "12px", background: "#c9a676", border: "1px solid #6a4a32", borderRadius: "1px", marginBottom: "-4px", position: "relative", zIndex: "2" }}></span><div style={{ position: "relative", width: "80px", height: "130px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,96% 8%,100% 92%,84% 92%,82% 100%,18% 100%,16% 92%,0 92%,4% 8%)", background: "radial-gradient(circle at 30% 20%,#9a6438,#5e3a20 70%)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,96% 8%,100% 92%,84% 92%,82% 100%,18% 100%,16% 92%,0 92%,4% 8%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "32px", marginInline: "-6px", transformOrigin: "top center", animation: "hang3d 3.65s 0.69s ease-in-out infinite" }}><span style={{ width: "5px", height: "12px", background: "#c9a676", border: "1px solid #6a4a32", borderRadius: "1px", marginBottom: "-4px", position: "relative", zIndex: "2" }}></span><div style={{ position: "relative", width: "66px", height: "78px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(30% 0,70% 0,100% 14%,92% 34%,80% 30%,80% 100%,20% 100%,20% 30%,8% 34%,0 14%)", background: "repeating-linear-gradient(90deg,#9c3b25 0 7px,#f0e2c8 7px 14px)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(30% 0,70% 0,100% 14%,92% 34%,80% 30%,80% 100%,20% 100%,20% 30%,8% 34%,0 14%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "34px", marginInline: "-6px", transformOrigin: "top center", animation: "hang3d 2.6s 0.92s ease-in-out infinite" }}><span style={{ width: "5px", height: "12px", background: "#c9a676", border: "1px solid #6a4a32", borderRadius: "1px", marginBottom: "-4px", position: "relative", zIndex: "2" }}></span><div style={{ position: "relative", width: "70px", height: "116px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><img src="/visuals/decouvrir/poncho-crochet.jpg" alt="" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", clipPath: "polygon(36% 0,64% 0,70% 10%,100% 100%,0 100%,30% 10%)", filter: "sepia(.25) saturate(.9)" }} /><div style={{ position: "absolute", inset: "0", clipPath: "polygon(36% 0,64% 0,70% 10%,100% 100%,0 100%,30% 10%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "32px", marginInline: "-6px", transformOrigin: "top center", animation: "hang3d 2.95s 1.15s ease-in-out infinite" }}><span style={{ width: "5px", height: "12px", background: "#c9a676", border: "1px solid #6a4a32", borderRadius: "1px", marginBottom: "-4px", position: "relative", zIndex: "2" }}></span><div style={{ position: "relative", width: "76px", height: "100px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "linear-gradient(#7a7944,#55542c)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "27px", marginInline: "-6px", transformOrigin: "top center", animation: "hang3d 3.3s 1.38s ease-in-out infinite" }}><span style={{ width: "5px", height: "12px", background: "#c9a676", border: "1px solid #6a4a32", borderRadius: "1px", marginBottom: "-4px", position: "relative", zIndex: "2" }}></span><div style={{ position: "relative", width: "56px", height: "116px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(4% 0,96% 0,99% 100%,58% 100%,50% 24%,42% 100%,1% 100%)", background: "repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 4px),#2f3f5a" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(4% 0,96% 0,99% 100%,58% 100%,50% 24%,42% 100%,1% 100%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "19px", marginInline: "-6px", transformOrigin: "top center", animation: "hang3d 3.65s 1.61s ease-in-out infinite" }}><span style={{ width: "5px", height: "12px", background: "#c9a676", border: "1px solid #6a4a32", borderRadius: "1px", marginBottom: "-4px", position: "relative", zIndex: "2" }}></span><div style={{ position: "relative", width: "72px", height: "98px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,100% 12%,96% 40%,82% 36%,82% 100%,18% 100%,18% 36%,4% 40%,0 12%)", background: "repeating-linear-gradient(45deg,rgba(255,255,255,.08) 0 2px,transparent 2px 4px),linear-gradient(#8fa9c0,#5b7a96)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,100% 12%,96% 40%,82% 36%,82% 100%,18% 100%,18% 36%,4% 40%,0 12%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "7px", marginInline: "-6px", transformOrigin: "top center", animation: "hang3d 2.6s 1.84s ease-in-out infinite" }}><span style={{ width: "5px", height: "12px", background: "#c9a676", border: "1px solid #6a4a32", borderRadius: "1px", marginBottom: "-4px", position: "relative", zIndex: "2" }}></span><div style={{ position: "relative", width: "62px", height: "74px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(30% 0,70% 0,100% 14%,92% 34%,80% 30%,80% 100%,20% 100%,20% 30%,8% 34%,0 14%)", background: "linear-gradient(#e0ac52,#b8822e)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(30% 0,70% 0,100% 14%,92% 34%,80% 30%,80% 100%,20% 100%,20% 30%,8% 34%,0 14%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div></div>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", top: "230px", right: "0", width: "200px", height: "150px", transformOrigin: "right center", transform: "translateZ(-10px) rotateY(-58deg)" }}>
        <div style={{ position: "absolute", top: "-4px", left: "-6px", right: "-10px", height: "7px", borderRadius: "4px", background: "linear-gradient(180deg,#f4e6cc,#8a6a4a 50%,#3a2414)" }}></div>
        <div style={{ position: "absolute", top: "0", left: "0px", display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: "10px", height: "10px", border: "2px solid #3a2a1c", borderBottom: "0", borderRadius: "6px 6px 0 0" }}></span><div style={{ position: "relative", width: "62px", height: "120px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,96% 8%,100% 92%,84% 92%,82% 100%,18% 100%,16% 92%,0 92%,4% 8%)", background: "radial-gradient(circle at 30% 20%,#9a6438,#5e3a20 70%)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,96% 8%,100% 92%,84% 92%,82% 100%,18% 100%,16% 92%,0 92%,4% 8%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ position: "absolute", top: "0", left: "20px", display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: "10px", height: "10px", border: "2px solid #3a2a1c", borderBottom: "0", borderRadius: "6px 6px 0 0" }}></span><div style={{ position: "relative", width: "62px", height: "96px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 4px),#2f3f5a" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ position: "absolute", top: "0", left: "40px", display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: "10px", height: "10px", border: "2px solid #3a2a1c", borderBottom: "0", borderRadius: "6px 6px 0 0" }}></span><div style={{ position: "relative", width: "62px", height: "96px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "linear-gradient(#7a7944,#55542c)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ position: "absolute", top: "0", left: "60px", display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: "10px", height: "10px", border: "2px solid #3a2a1c", borderBottom: "0", borderRadius: "6px 6px 0 0" }}></span><div style={{ position: "relative", width: "62px", height: "120px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,96% 8%,100% 92%,84% 92%,82% 100%,18% 100%,16% 92%,0 92%,4% 8%)", background: "linear-gradient(#b04a2c,#7a2c1a)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,96% 8%,100% 92%,84% 92%,82% 100%,18% 100%,16% 92%,0 92%,4% 8%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ position: "absolute", top: "0", left: "80px", display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: "10px", height: "10px", border: "2px solid #3a2a1c", borderBottom: "0", borderRadius: "6px 6px 0 0" }}></span><div style={{ position: "relative", width: "62px", height: "96px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 4px),linear-gradient(#5b7a96,#36506b)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ position: "absolute", top: "0", left: "100px", display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: "10px", height: "10px", border: "2px solid #3a2a1c", borderBottom: "0", borderRadius: "6px 6px 0 0" }}></span><div style={{ position: "relative", width: "62px", height: "96px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "repeating-linear-gradient(0deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),repeating-linear-gradient(90deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),#b8743a" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ position: "absolute", top: "0", left: "120px", display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: "10px", height: "10px", border: "2px solid #3a2a1c", borderBottom: "0", borderRadius: "6px 6px 0 0" }}></span><div style={{ position: "relative", width: "62px", height: "120px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,96% 8%,100% 92%,84% 92%,82% 100%,18% 100%,16% 92%,0 92%,4% 8%)", background: "linear-gradient(#5f8f8a,#3f6b66)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(34% 0,66% 0,96% 8%,100% 92%,84% 92%,82% 100%,18% 100%,16% 92%,0 92%,4% 8%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div><div style={{ position: "absolute", top: "0", left: "140px", display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: "10px", height: "10px", border: "2px solid #3a2a1c", borderBottom: "0", borderRadius: "6px 6px 0 0" }}></span><div style={{ position: "relative", width: "62px", height: "96px", filter: "drop-shadow(0 10px 8px rgba(30,16,8,.35)) drop-shadow(0 1px 1px rgba(30,16,8,.35))" }}><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "linear-gradient(#e0ac52,#b8822e)" }}></div><div style={{ position: "absolute", inset: "0", clipPath: "polygon(32% 0,68% 0,100% 10%,100% 60%,84% 60%,84% 100%,16% 100%,16% 60%,0 60%,0 10%)", background: "linear-gradient(90deg,rgba(20,10,4,.42),rgba(255,240,220,.1) 38%,rgba(255,240,220,.04) 58%,rgba(20,10,4,.46)),linear-gradient(180deg,rgba(255,240,220,.15),transparent 30%,rgba(20,10,4,.22))" }}></div></div></div>
      </div>
      <div style={{ position: "absolute", bottom: "92px", left: "30%", right: "14%", height: "70px", transform: "translateZ(30px)", transformStyle: "preserve-3d" }}>
        <div aria-hidden="true" style={{ position: "absolute", bottom: "100%", left: "0", right: "0", height: "60px", transformOrigin: "50% 100%", transform: "rotateX(86deg)", background: "repeating-linear-gradient(90deg,rgba(30,16,8,.12) 0 2px,transparent 2px 36px),linear-gradient(180deg,#9a6a3a,#b8834f)", border: "2px solid #3a2414" }}></div>
        <div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "repeating-linear-gradient(180deg,rgba(30,16,8,.3) 0 2px,transparent 2px 23px),linear-gradient(180deg,#7a4a2a,#4a2c18)", border: "2px solid #2e1c10", boxShadow: "0 22px 28px -8px rgba(30,16,8,.5)" }}></div>
        <div aria-hidden="true" style={{ position: "absolute", top: "100%", left: "4%", width: "8px", height: "84px", background: "#3a2414" }}></div><div aria-hidden="true" style={{ position: "absolute", top: "100%", right: "4%", width: "8px", height: "84px", background: "#3a2414" }}></div>
        <div aria-hidden="true" style={{ position: "absolute", bottom: "calc(100% - 10px)", left: "-4%", right: "-4%", height: "110px" }}><span style={{ position: "absolute", left: "2.0%", bottom: "0px", width: "22.1%", height: "34px", transform: "rotate(-15deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 4px),linear-gradient(#5b7a96,#36506b)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "15.1%", bottom: "1px", width: "22.1%", height: "34px", transform: "rotate(-8deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(90deg,#9c3b25 0 7px,#f0e2c8 7px 14px)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "28.3%", bottom: "2px", width: "22.1%", height: "34px", transform: "rotate(-1deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(0deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),repeating-linear-gradient(90deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),#b8743a", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "41.4%", bottom: "3px", width: "22.1%", height: "34px", transform: "rotate(6deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "linear-gradient(#7a7944,#55542c)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "54.6%", bottom: "4px", width: "22.1%", height: "34px", transform: "rotate(13deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "linear-gradient(#e0ac52,#b8822e)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "67.7%", bottom: "5px", width: "22.1%", height: "34px", transform: "rotate(-10deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(0deg,rgba(0,0,0,.07) 0 2px,transparent 2px 5px),#efe3cc", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "80.9%", bottom: "0px", width: "22.1%", height: "34px", transform: "rotate(-3deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "radial-gradient(circle at 30% 20%,#9a6438,#5e3a20 70%)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "10.0%", bottom: "23px", width: "21.7%", height: "32px", transform: "rotate(4deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "linear-gradient(#5f8f8a,#3f6b66)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "22.7%", bottom: "24px", width: "21.7%", height: "32px", transform: "rotate(11deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "linear-gradient(#b04a2c,#7a2c1a)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "35.3%", bottom: "25px", width: "21.7%", height: "32px", transform: "rotate(-12deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 4px),#2f3f5a", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "48.0%", bottom: "26px", width: "21.7%", height: "32px", transform: "rotate(-5deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(0deg,rgba(156,59,37,.55) 0 4px,transparent 4px 12px),repeating-linear-gradient(90deg,rgba(47,74,102,.5) 0 4px,transparent 4px 12px),#e6d2b2", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "60.7%", bottom: "27px", width: "21.7%", height: "32px", transform: "rotate(2deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(0deg,rgba(0,0,0,.07) 0 2px,transparent 2px 5px),#efe3cc", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "73.3%", bottom: "22px", width: "21.7%", height: "32px", transform: "rotate(9deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 4px),linear-gradient(#5b7a96,#36506b)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "18.0%", bottom: "43px", width: "21.0%", height: "30px", transform: "rotate(-14deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "linear-gradient(#b04a2c,#7a2c1a)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "30.0%", bottom: "44px", width: "21.0%", height: "30px", transform: "rotate(-7deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(0deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),repeating-linear-gradient(90deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),#b8743a", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "42.0%", bottom: "45px", width: "21.0%", height: "30px", transform: "rotate(0deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "linear-gradient(#e0ac52,#b8822e)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "54.0%", bottom: "46px", width: "21.0%", height: "30px", transform: "rotate(7deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "linear-gradient(#7a7944,#55542c)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "66.0%", bottom: "47px", width: "21.0%", height: "30px", transform: "rotate(14deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(90deg,#9c3b25 0 7px,#f0e2c8 7px 14px)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "26.0%", bottom: "60px", width: "23.7%", height: "28px", transform: "rotate(-9deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 4px),linear-gradient(#5b7a96,#36506b)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "40.7%", bottom: "61px", width: "23.7%", height: "28px", transform: "rotate(-2deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(90deg,#9c3b25 0 7px,#f0e2c8 7px 14px)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "55.3%", bottom: "62px", width: "23.7%", height: "28px", transform: "rotate(5deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "repeating-linear-gradient(0deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),repeating-linear-gradient(90deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),#b8743a", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "34.0%", bottom: "77px", width: "23.0%", height: "26px", transform: "rotate(12deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "linear-gradient(#7a7944,#55542c)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span><span style={{ position: "absolute", left: "48.0%", bottom: "78px", width: "23.0%", height: "26px", transform: "rotate(-11deg)", borderRadius: "46% 54% 40% 60% / 58% 46% 54% 42%", background: "linear-gradient(#e0ac52,#b8822e)", boxShadow: "inset -6px -7px 10px rgba(20,10,4,.35),inset 5px 5px 7px rgba(255,240,220,.16),0 3px 4px rgba(20,10,4,.25)" }}></span></div>
        <div aria-hidden="true" style={{ position: "absolute", top: "0", left: "0", right: "0" }}><span style={{ position: "absolute", left: "12%", top: "-6px", width: "20px", height: "54px", borderRadius: "10px", transform: "rotate(18deg)", transformOrigin: "top center", background: "repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 4px),linear-gradient(#5b7a96,#36506b)", boxShadow: "inset -4px -4px 6px rgba(20,10,4,.35)" }}></span><span style={{ position: "absolute", left: "46%", top: "-6px", width: "20px", height: "54px", borderRadius: "10px", transform: "rotate(-10deg)", transformOrigin: "top center", background: "repeating-linear-gradient(90deg,#9c3b25 0 7px,#f0e2c8 7px 14px)", boxShadow: "inset -4px -4px 6px rgba(20,10,4,.35)" }}></span><span style={{ position: "absolute", left: "74%", top: "-6px", width: "20px", height: "54px", borderRadius: "10px", transform: "rotate(14deg)", transformOrigin: "top center", background: "repeating-linear-gradient(0deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),repeating-linear-gradient(90deg,rgba(40,20,10,.35) 0 5px,transparent 5px 16px),#b8743a", boxShadow: "inset -4px -4px 6px rgba(20,10,4,.35)" }}></span></div>
        <div style={{ position: "absolute", bottom: "calc(100% + 78px)", right: "2%", display: "flex", flexDirection: "column", alignItems: "center", transform: "rotate(6deg) translateZ(10px)" }}><span style={{ background: "linear-gradient(180deg,#e2cba3,#c9a676)", border: "1.5px solid #6a4a32", padding: "5px 14px", boxShadow: "0 5px 8px rgba(30,16,8,.3)", fontFamily: "var(--fx-ruqaa),serif", color: "#2e1c10", textAlign: "center", lineHeight: "1.05", direction: "rtl", whiteSpace: "nowrap" }}><span style={{ fontSize: "15px", display: "block" }}>الكل</span><span style={{ fontSize: "26px", fontWeight: "700", color: "#9c3b25" }}>بـ ٥ د</span></span><span style={{ width: "4px", height: "40px", background: "#6a4a32" }}></span></div>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", bottom: "12px", right: "3%", width: "34%", transform: "translateZ(80px)", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 10px", padding: "10px 8px 8px", background: "linear-gradient(180deg,rgba(255,255,255,.12),transparent),#557f8f", borderRadius: "3px", transform: "perspective(300px) rotateX(38deg)", boxShadow: "0 8px 10px rgba(30,16,8,.3)" }}><span style={{ display: "flex", gap: "2px" }}><span style={{ width: "22px", height: "12px", borderRadius: "10px 12px 3px 3px", background: "#5e3a20", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span><span style={{ width: "22px", height: "12px", borderRadius: "12px 10px 3px 3px", background: "#5e3a20", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span></span><span style={{ display: "flex", gap: "2px" }}><span style={{ width: "22px", height: "12px", borderRadius: "10px 12px 3px 3px", background: "#f0e2c8", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span><span style={{ width: "22px", height: "12px", borderRadius: "12px 10px 3px 3px", background: "#f0e2c8", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span></span><span style={{ display: "flex", gap: "2px" }}><span style={{ width: "22px", height: "12px", borderRadius: "10px 12px 3px 3px", background: "#9c3b25", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span><span style={{ width: "22px", height: "12px", borderRadius: "12px 10px 3px 3px", background: "#9c3b25", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span></span><span style={{ display: "flex", gap: "2px" }}><span style={{ width: "22px", height: "12px", borderRadius: "10px 12px 3px 3px", background: "#2e1c10", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span><span style={{ width: "22px", height: "12px", borderRadius: "12px 10px 3px 3px", background: "#2e1c10", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span></span><span style={{ display: "flex", gap: "2px" }}><span style={{ width: "22px", height: "12px", borderRadius: "10px 12px 3px 3px", background: "#36506b", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span><span style={{ width: "22px", height: "12px", borderRadius: "12px 10px 3px 3px", background: "#36506b", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span></span><span style={{ display: "flex", gap: "2px" }}><span style={{ width: "22px", height: "12px", borderRadius: "10px 12px 3px 3px", background: "#b8743a", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span><span style={{ width: "22px", height: "12px", borderRadius: "12px 10px 3px 3px", background: "#b8743a", boxShadow: "inset -3px -3px 0 rgba(0,0,0,.25),inset 0 -2px 0 #e6d2b2" }}></span></span></div>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", bottom: "8px", left: "34%", width: "min(120px,22%)", height: "82px", transform: "translateZ(120px) rotate(-3deg)", borderRadius: "14px 18px 10px 12px", background: "linear-gradient(115deg,rgba(255,255,255,.45) 8%,transparent 20%,transparent 60%,rgba(255,255,255,.3) 70%,transparent 78%),repeating-linear-gradient(180deg,#9c3b25 0 9px,#36506b 9px 17px,#d39b3f 17px 24px,#efe3cc 24px 31px,#6b6a3a 31px 38px)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,.35),0 10px 14px rgba(30,16,8,.4)" }}>
        <span style={{ position: "absolute", top: "0", bottom: "0", left: "22%", width: "7px", background: "#c9a676", boxShadow: "0 0 0 1px #6a4a32" }}></span><span style={{ position: "absolute", top: "0", bottom: "0", right: "22%", width: "7px", background: "#c9a676", boxShadow: "0 0 0 1px #6a4a32" }}></span>
        <span style={{ position: "absolute", top: "24px", left: "50%", transform: "translateX(-50%) rotate(2deg)", background: "#fbf6ea", border: "1px solid #6a4a32", padding: "2px 6px", font: "700 10px/1.2 monospace", color: "#2e1c10", whiteSpace: "nowrap", textAlign: "center" }}>MIXED<br />45 KG</span>
      </div>
      <div style={{ position: "absolute", bottom: "4px", left: "6%", transform: "translateZ(150px)", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ background: "#fbf4e6", border: "2.5px solid #2e1c10", borderRadius: "18px 18px 18px 4px", padding: "9px 14px", boxShadow: "3px 3px 0 #b8743a,0 12px 20px rgba(30,16,8,.22)", direction: "rtl", marginBottom: "4px", transform: "rotate(-4deg)", textAlign: "center", whiteSpace: "nowrap" }}><span style={{ fontFamily: "var(--fx-lalezar),serif", fontSize: "26px", color: "#9c3b25", display: "block", lineHeight: "1.55", marginBottom: "2px" }}>بخمسة! بخمسة!</span><span style={{ fontSize: "17px" }}>قرّب، قلّب، اختار!</span></div>
        {v.fxHero}
      </div>
    </div>
  </div>
  </section>

<div aria-hidden="true" style={{ transform: "rotate(-1.2deg)", margin: "30px -20px 10px", background: "repeating-linear-gradient(0deg,rgba(46,28,16,.04) 0 2px,transparent 2px 5px),#d9bf94", padding: "14px 0", boxShadow: "0 8px 16px rgba(46,28,16,.12)", overflow: "hidden", borderBlock: "2px dashed rgba(46,28,16,.35)", outline: "6px solid #d9bf94" }}>
  <div style={{ display: "flex", gap: "44px", width: "max-content", animation: "fxMarquee 42s linear infinite", fontFamily: "var(--fx-lalezar),serif", fontSize: "26px", whiteSpace: "nowrap", color: "#2e1c10" }}>
    <span>سوق السبت</span><span style={{ color: "#9c3b25" }}>✦</span><span>سوق الإربعاء</span><span style={{ color: "#9c3b25" }}>✦</span><span>سوق Friptex: كل نهار</span><span style={{ color: "#9c3b25" }}>✦</span><span>الحاجة الباهية ما تموتش</span><span style={{ color: "#9c3b25" }}>✦</span><span>فرّغ الدولاب، عمّر الجيب</span><span style={{ color: "#9c3b25" }}>✦</span>
    <span>سوق السبت</span><span style={{ color: "#9c3b25" }}>✦</span><span>سوق الإربعاء</span><span style={{ color: "#9c3b25" }}>✦</span><span>سوق Friptex: كل نهار</span><span style={{ color: "#9c3b25" }}>✦</span><span>الحاجة الباهية ما تموتش</span><span style={{ color: "#9c3b25" }}>✦</span><span>فرّغ الدولاب، عمّر الجيب</span><span style={{ color: "#9c3b25" }}>✦</span>
  </div>
</div>

<section id="story" data-sec="story" style={{ scrollMarginTop: "90px", maxWidth: "1280px", margin: "0 auto", padding: "70px clamp(16px,4vw,48px) 20px" }}>
  <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", background: "#2f4a66", color: "#f3e7d3", borderRadius: "7px", padding: "7px 18px 6px", boxShadow: "inset 0 0 0 3px #2f4a66,inset 0 0 0 5px #f3e7d3,0 4px 0 rgba(46,28,16,.25)", marginBottom: "8px" }}><span style={{ fontWeight: "700", fontSize: "18px", lineHeight: "1.2" }}>نهج الحكاية</span><span style={{ fontSize: "10px", letterSpacing: ".14em", direction: "ltr" }}>RUE DE L&apos;HISTOIRE</span></div>
  <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(24px,5vw,72px)", alignItems: "flex-start" }}>
    <div style={{ flex: "1 1 380px", minWidth: "0", display: "flex", flexDirection: "column" }}>
      <div className="fx-step" data-step="0" style={{ minHeight: "72vh", display: "flex", flexDirection: "column", justifyContent: "center", gap: "16px", transition: "opacity .5s", opacity: `${v.so.s0}` }}>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "32px", color: "#9c3b25" }}>أوّلا…</span>
        <p style={{ margin: "0", fontSize: "clamp(30px,3.4vw,44px)", lineHeight: "1.55", textWrap: "pretty" }}>عسلامة عسلامة! نعرف اللي <span style={{ color: "#9c3b25", fontWeight: "700" }}>Friptex</span> حاجة جديدة بالنسبة ليك، أما نوعدك باش تكونلك من <span style={{ color: "#9c3b25", fontStyle: "italic" }}>أحسن التجارب.</span></p>
        <span style={{ fontSize: "18px", color: "#6a4a32" }}>(وعد Friptex… وFriptex كلمتو وحدة.)</span>
      </div>
      <div className="fx-step" data-step="1" style={{ minHeight: "72vh", display: "flex", flexDirection: "column", justifyContent: "center", gap: "16px", transition: "opacity .5s", opacity: `${v.so.s1}` }}>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "32px", color: "#9c3b25" }}>بون…</span>
        <p style={{ margin: "0", fontSize: "clamp(30px,3.4vw,44px)", lineHeight: "1.55", textWrap: "pretty" }}>الكل عنّا حاجات <span style={{ color: "#9c3b25", fontStyle: "italic" }}>ما عادش نستعملو فيها</span>، ولا ما عادش نلبسو فيها…</p>
        <span style={{ fontSize: "18px", color: "#6a4a32" }}>ما تكذبش، حتى إنت. حلّ الدولاب وشوف.</span>
      </div>
      <div className="fx-step" data-step="2" style={{ minHeight: "72vh", display: "flex", flexDirection: "column", justifyContent: "center", gap: "16px", transition: "opacity .5s", opacity: `${v.so.s2}` }}>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "32px", color: "#9c3b25" }}>وديما…</span>
        <p style={{ margin: "0", fontSize: "clamp(30px,3.4vw,44px)", lineHeight: "1.55", textWrap: "pretty" }}>تلقاها <span style={{ color: "#9c3b25", fontStyle: "italic" }}>تتعاود تتعايش في الدولاب</span>… هاك الجاكيتة اللي شريتها «للمناسبات»، والمناسبة ما جاتش.</p>
        <span style={{ fontSize: "18px", color: "#6a4a32" }}>الدولاب يشكي. سمعناه، والجيران زادة.</span>
      </div>
      <div className="fx-step" data-step="3" style={{ minHeight: "72vh", display: "flex", flexDirection: "column", justifyContent: "center", gap: "16px", transition: "opacity .5s", opacity: `${v.so.s3}` }}>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "32px", color: "#9c3b25" }}>وزيد…</span>
        <p style={{ margin: "0", fontSize: "clamp(30px,3.4vw,44px)", lineHeight: "1.55", textWrap: "pretty" }}>السبّاط اللي يوجعك أما <span style={{ color: "#9c3b25", fontStyle: "italic" }}>خسارة تفرّط فيه</span>، والصاك اللي هزّيتو مرّة وحدة في عرس بنت خالتك.</p>
        <span style={{ fontSize: "18px", color: "#6a4a32" }}>نعرفو، نعرفو. ما نحكموش عليك.</span>
      </div>
      <div className="fx-step" data-step="4" style={{ minHeight: "72vh", display: "flex", flexDirection: "column", justifyContent: "center", gap: "16px", transition: "opacity .5s", opacity: `${v.so.s4}` }}>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "32px", color: "#9c3b25" }}>إيّا، سؤال:</span>
        <p style={{ margin: "0", fontSize: "clamp(30px,3.4vw,44px)", lineHeight: "1.55", textWrap: "pretty" }}>علاش ما <span style={{ color: "#9c3b25", fontStyle: "italic" }}>تربحش منها فلوس</span>، وفي نفس الوقت تعمل حاجة باهية؟</p>
        <span style={{ fontSize: "18px", color: "#6a4a32" }}>فلوس + خير = Friptex. حساب بسيط، ما يستحقّش كالكولاتريس.</span>
      </div>
      <div className="fx-step" data-step="5" style={{ minHeight: "72vh", display: "flex", flexDirection: "column", justifyContent: "center", gap: "16px", transition: "opacity .5s", opacity: `${v.so.s5}` }}>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "32px", color: "#9c3b25" }}>لا لا…</span>
        <p style={{ margin: "0", fontSize: "clamp(30px,3.4vw,44px)", lineHeight: "1.55", textWrap: "pretty" }}>موش كان تنفع غيرك. نقصد زادة تكون <span style={{ color: "#9c3b25", fontStyle: "italic" }}>مساهم في إعادة الاستعمال</span>، وتعطي <span style={{ color: "#9c3b25", fontStyle: "italic" }}>حياة جديدة</span> للحاجات.</p>
        <span style={{ fontSize: "18px", color: "#6a4a32" }}>البيسكلات هذي كانت مركونة في الكاراج. توّا تدوّر في الواحة.</span>
      </div>
      <div className="fx-step" data-step="6" style={{ minHeight: "72vh", display: "flex", flexDirection: "column", justifyContent: "center", gap: "16px", transition: "opacity .5s", opacity: `${v.so.s6}` }}>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "32px", color: "#9c3b25" }}>والخلاصة…</span>
        <p style={{ margin: "0", fontSize: "clamp(30px,3.4vw,44px)", lineHeight: "1.55", textWrap: "pretty" }}>الحاجة الباهية <span style={{ color: "#9c3b25", fontStyle: "italic" }}>ما تموتش</span>، تبدّل كان مولاها. وفي Friptex، كل قطعة عندها حكاية… وإنت <span style={{ color: "#9c3b25", fontStyle: "italic" }}>الفصل الجاي</span> متاعها.</p>
        <span style={{ fontSize: "18px", color: "#6a4a32" }}>كمّل امشي، عندي سؤال صغير ليك…</span>
      </div>
    </div>
    <div className="fx-story-photos" style={{ flex: "1 1 380px", minWidth: "0", position: "sticky", top: "110px", height: "clamp(320px,62vh,600px)" }}>
      {v.storyImgs.map((p, pI) => (
<Fragment key={pI}>
        <figure style={{ position: "absolute", margin: "0", top: "6%", left: "16%", width: "64%", background: "#fbf4e6", padding: "12px 12px 54px", boxShadow: "0 18px 36px rgba(46,28,16,.24)", transition: "transform .7s cubic-bezier(.2,.8,.2,1),opacity .5s", opacity: `${p.op}`, transform: `${p.tf}`, zIndex: `${p.z}` }}>
          <div style={{ position: "relative" }}>
            <img src={p.src} alt={p.cap} style={{ display: "block", width: "100%", aspectRatio: "4/5", objectFit: "cover", filter: "sepia(.32) saturate(.85) contrast(.95)" }} />
            <div style={{ position: "absolute", inset: "0", background: "radial-gradient(rgba(46,28,16,.16) 1px,transparent 1.3px) 0 0/4px 4px", mixBlendMode: "multiply" }}></div>
            <span style={{ position: "absolute", bottom: "8px", right: "10px", fontFamily: "monospace", fontSize: "15px", color: "#ff8a3d", textShadow: "0 0 6px rgba(255,120,40,.7)", direction: "ltr" }}>{p.stamp}</span>
          </div>
          <figcaption style={{ position: "absolute", bottom: "12px", insetInline: "14px", fontFamily: "var(--fx-ruqaa),serif", fontSize: "23px", color: "#2e1c10" }}>{p.cap}</figcaption>
          <div style={{ position: "absolute", top: "-12px", left: "38%", width: "84px", height: "24px", background: "rgba(211,155,63,.5)", transform: "rotate(-3deg)" }}></div>
        </figure>
      </Fragment>
))}
      <div style={{ position: "absolute", bottom: "0", insetInlineStart: "0", fontSize: "17px", color: "#6a4a32", display: "flex", gap: "8px", alignItems: "baseline", direction: "ltr" }}><span style={{ fontFamily: "var(--fx-lalezar),serif", fontSize: "30px", color: "#9c3b25" }}>{v.stepLabel}</span><span>/ ٠٧</span></div>
    </div>
  </div>
</section>

<div aria-hidden="true" style={{ position: "relative", height: "110px", maxWidth: "1000px", margin: "0 auto" }}>
  <div style={{ position: "absolute", top: "0", left: "2%", right: "2%", height: "50px", borderBottom: "2px solid #7a4a2a", borderRadius: "0 0 50% 50% / 0 0 100% 100%" }}></div>
  <div style={{ position: "absolute", top: "30px", left: "16%", display: "flex", flexDirection: "column", alignItems: "center", transformOrigin: "top center", animation: "tagSway 3.2s ease-in-out infinite" }}><span style={{ width: "6px", height: "16px", background: "#7a4a2a", borderRadius: "2px" }}></span><span style={{ background: "#d9bf94", border: "1px solid #6a4a32", padding: "5px 12px", fontFamily: "var(--fx-ruqaa),serif", fontSize: "17px", color: "#2e1c10" }}>سوق السبت</span></div>
  <div style={{ position: "absolute", top: "47px", left: "42%", display: "flex", flexDirection: "column", alignItems: "center", transformOrigin: "top center", animation: "tagSway 2.6s .4s ease-in-out infinite" }}><span style={{ width: "6px", height: "16px", background: "#7a4a2a", borderRadius: "2px" }}></span><span style={{ width: "44px", height: "38px", background: "#9c3b25", borderRadius: "4px 4px 10px 10px" }}></span></div>
  <div style={{ position: "absolute", top: "44px", left: "60%", display: "flex", flexDirection: "column", alignItems: "center", transformOrigin: "top center", animation: "tagSway 3s .2s ease-in-out infinite" }}><span style={{ width: "6px", height: "16px", background: "#7a4a2a", borderRadius: "2px" }}></span><span style={{ background: "#f3e7d3", border: "1px solid #6a4a32", padding: "5px 12px", fontFamily: "var(--fx-ruqaa),serif", fontSize: "17px", color: "#2e1c10" }}>سوق الإربعاء</span></div>
  <div style={{ position: "absolute", top: "28px", left: "82%", display: "flex", flexDirection: "column", alignItems: "center", transformOrigin: "top center", animation: "tagSway 2.8s .6s ease-in-out infinite" }}><span style={{ width: "6px", height: "16px", background: "#7a4a2a", borderRadius: "2px" }}></span><span style={{ width: "30px", height: "46px", background: "#2f4a66", borderRadius: "3px" }}></span></div>
</div>

<section id="quiz" data-sec="quiz" style={{ scrollMarginTop: "90px", maxWidth: "1180px", margin: "0 auto", padding: "10px clamp(16px,4vw,48px) 30px" }}>
  <div aria-hidden="true" style={{ height: "12px", background: "repeating-linear-gradient(90deg,#9c3b25 0 40px,#f3e7d3 40px 80px)", margin: "0 18px" }}></div>
  <div aria-hidden="true" style={{ height: "14px", margin: "0 18px", background: "radial-gradient(circle at 20px 0,#9c3b25 19px,transparent 20px) 0 0/80px 14px repeat-x,radial-gradient(circle at 20px 0,#f3e7d3 19px,transparent 20px) 40px 0/80px 14px repeat-x" }}></div>
  <div style={{ background: "repeating-linear-gradient(0deg,rgba(0,0,0,.07) 0 1px,transparent 1px 11px),linear-gradient(180deg,#5e3a20,#4a2c18)", color: "#f3e7d3", padding: "clamp(36px,6vw,70px) clamp(20px,4vw,56px)", display: "flex", flexWrap: "wrap", gap: "clamp(24px,5vw,60px)", alignItems: "center", justifyContent: "center", borderRadius: "4px", boxShadow: "0 24px 40px -18px rgba(46,28,16,.5)" }}>
    <div style={{ flex: "1 1 440px", minWidth: "0", display: "flex", flexDirection: "column", gap: "26px" }}>
      <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "22px", color: "#d39b3f" }}>سؤال صغير، بالصراحة…</span>
      <h2 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(38px,5vw,64px)", lineHeight: "1.3", textWrap: "pretty" }}>بون، نتصوّر توّا <span style={{ color: "#d39b3f" }}>قنعناك</span> باش تجرّب معانا حتى مرّة؟</h2>
      <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center", minHeight: "60px" }}>
        <button onClick={v.answerYes} style={{ border: "0", background: "#d39b3f", color: "#2e1c10", padding: "16px 28px", font: "700 20px var(--fx-amiri),serif", cursor: "pointer", borderRadius: "3px", boxShadow: "0 5px 0 #8a5a24" }}>إيه، أكيد!</button>
        <button onClick={v.answerMaybe} style={{ background: "transparent", color: "#f3e7d3", border: "2px solid #f3e7d3", padding: "14px 24px", font: "700 19px var(--fx-amiri),serif", cursor: "pointer", borderRadius: "3px" }}>مازلت نخمّم…</button>
        <button onClick={v.answerNo} onMouseEnter={v.dodgeNo} style={{ background: "transparent", color: "#e6d2b2", border: "1.5px dashed #b8743a", padding: "12px 20px", font: "400 18px var(--fx-amiri),serif", cursor: "pointer", borderRadius: "3px", transition: "transform .35s cubic-bezier(.3,1.6,.5,1)", transform: `translate(${v.noX}px,${v.noY}px)` }}>لا</button>
      </div>
    </div>
    <div className="fx-quiz-mascot" style={{ flex: "0 1 340px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
      <div style={{ background: "#f3e7d3", color: "#2e1c10", borderRadius: "20px", padding: "16px 20px", fontSize: "22px", lineHeight: "1.45", maxWidth: "300px", textAlign: "center", boxShadow: "4px 4px 0 #d39b3f" }}>{v.quizLine}</div>
      {v.fxQuiz}
    </div>
  </div>
</section>

<section id="tour" data-sec="tour" style={{ scrollMarginTop: "90px", maxWidth: "1280px", margin: "0 auto", padding: "clamp(60px,7vw,100px) clamp(16px,4vw,48px) 30px" }}>
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "20px", marginBottom: "30px" }}>
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", alignItems: "flex-start" }}>
      <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", background: "#2f4a66", color: "#f3e7d3", borderRadius: "7px", padding: "7px 18px 6px", boxShadow: "inset 0 0 0 3px #2f4a66,inset 0 0 0 5px #f3e7d3,0 4px 0 rgba(46,28,16,.25)" }}><span style={{ fontWeight: "700", fontSize: "18px", lineHeight: "1.2" }}>نهج الدورة</span><span style={{ fontSize: "10px", letterSpacing: ".14em", direction: "ltr" }}>RUE DE LA BALADE</span></div>
      <h2 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(44px,6vw,84px)", lineHeight: "1.1" }}>اعمل بيك <span style={{ color: "#9c3b25" }}>دورة</span> معانا.</h2>
    </div>
    <p style={{ margin: "0", maxWidth: "36ch", fontSize: "19px", lineHeight: "1.85", color: "#5a3c26" }}>كيف دورة السوق نهار السبت: سبعة نصبات، وFriptex يمشي قدّامك ويحكيلك على كل واحدة.</p>
  </div>
  <div style={{ position: "relative", paddingTop: "78px", marginBottom: "28px" }}>
    <div style={{ position: "absolute", top: "0", transition: "right .7s cubic-bezier(.3,1.3,.5,1)", right: `calc(${v.markerPct}% - 24px)`, width: "48px", display: "flex", justifyContent: "center" }}>{v.fxMarker}</div>
    <div style={{ position: "absolute", top: "96px", insetInline: "0", borderTop: "3px dotted #7a4a2a" }}></div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7,minmax(0,1fr))", position: "relative", gap: "4px" }}>
      {v.stops.map((s, sI) => (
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
        <div style={{ position: "relative" }}><img src={v.tourCur.img} alt={v.tourCur.title} style={{ display: "block", width: "100%", aspectRatio: "4/5", objectFit: "cover", filter: "sepia(.3) saturate(.85)" }} /><div style={{ position: "absolute", inset: "0", background: "radial-gradient(rgba(46,28,16,.16) 1px,transparent 1.3px) 0 0/4px 4px", mixBlendMode: "multiply" }}></div></div>
        <div style={{ position: "absolute", bottom: "10px", insetInline: "12px", fontFamily: "var(--fx-ruqaa),serif", fontSize: "20px" }}>{v.tourCur.kicker}</div>
        <div style={{ position: "absolute", top: "16px", insetInlineStart: "-16px", background: "#9c3b25", color: "#f3e7d3", font: "700 15px var(--fx-amiri),serif", padding: "6px 14px", transform: "rotate(-6deg)" }}>النصبة {v.tourCur.n}</div>
      </div>
    </div>
    <div style={{ flex: "1.2 1 340px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", justifyContent: "center" }}>
      <span style={{ fontSize: "16px", color: "#9c3b25", fontWeight: "700", direction: "ltr", textAlign: "right" }}>{v.tourCur.kicker}</span>
      <h3 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(36px,4vw,56px)", lineHeight: "1.15" }}>{v.tourCur.title}</h3>
      <p style={{ margin: "0", fontSize: "20px", lineHeight: "1.85", color: "#4a2c18", maxWidth: "44ch" }}>{v.tourCur.desc}</p>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", marginTop: "4px" }}>
        {v.fxTour}
        <div style={{ background: "#f3e7d3", borderRadius: "16px 16px 16px 2px", padding: "12px 16px", fontSize: "20px", marginBottom: "60px", maxWidth: "280px" }}>{v.tourCur.line}</div>
      </div>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", borderTop: "1.5px dashed rgba(46,28,16,.3)", paddingTop: "18px" }}>
        <button onClick={v.tourPrev} style={{ background: "transparent", border: "2px solid #2e1c10", color: "#2e1c10", padding: "12px 20px", font: "700 17px var(--fx-amiri),serif", cursor: "pointer", borderRadius: "3px" }}>→ اللي قبلها</button>
        <button onClick={v.tourNext} style={{ background: "#2e1c10", border: "0", color: "#f3e7d3", padding: "14px 22px", font: "700 17px var(--fx-amiri),serif", cursor: "pointer", borderRadius: "3px", boxShadow: "0 4px 0 #b8743a" }}>{v.nextLabel} ←</button>
      </div>
    </div>
  </div>
</section>

<div aria-hidden="true" style={{ maxWidth: "1100px", margin: "50px auto 0", padding: "0 clamp(16px,4vw,48px)" }}><div style={{ height: "30px", borderRadius: "2px", background: "linear-gradient(#4a2c18 0 4px,transparent 4px 26px,#4a2c18 26px),linear-gradient(135deg,#d39b3f 25%,transparent 25%) -12px 4px/24px 22px repeat-x,linear-gradient(225deg,#d39b3f 25%,transparent 25%) -12px 4px/24px 22px repeat-x,linear-gradient(315deg,#d39b3f 25%,transparent 25%) 0 4px/24px 22px repeat-x,linear-gradient(45deg,#d39b3f 25%,transparent 25%) 0 4px/24px 22px repeat-x,#9c3b25" }}></div></div>

<section id="guide" data-sec="guide" style={{ scrollMarginTop: "90px", maxWidth: "1280px", margin: "0 auto", padding: "clamp(50px,7vw,90px) clamp(16px,4vw,48px)", display: "flex", flexWrap: "wrap", gap: "clamp(30px,5vw,70px)", alignItems: "center" }}>
  <div style={{ flex: "1 1 380px", minWidth: "0", display: "flex", flexDirection: "column", gap: "20px", alignItems: "flex-start" }}>
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", background: "#2f4a66", color: "#f3e7d3", borderRadius: "7px", padding: "7px 18px 6px", boxShadow: "inset 0 0 0 3px #2f4a66,inset 0 0 0 5px #f3e7d3,0 4px 0 rgba(46,28,16,.25)" }}><span style={{ fontWeight: "700", fontSize: "18px", lineHeight: "1.2" }}>نهج الكرّاس</span><span style={{ fontSize: "10px", letterSpacing: ".14em", direction: "ltr" }}>RUE DU CAHIER</span></div>
    <h2 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(36px,4.6vw,62px)", lineHeight: "1.3", textWrap: "pretty" }}>كان تحب تعرف أكثر، تنجم تعمل <span style={{ color: "#9c3b25" }}>طلّة</span> على الكرّاس متاعنا…</h2>
    <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.9", color: "#5a3c26", maxWidth: "42ch" }}>{v.guideName}: كيف كرّاس المدرسة متاع زمان، صفحة بصفحة، يفسّرلك كل شي بالشويّة. من أوّل قطعة تشريها، لأوّل قطعة تبيعها.</p>
    <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
      <Link href="/support" style={{ background: "#9c3b25", color: "#f3e7d3", padding: "16px 26px", fontWeight: "700", fontSize: "19px", borderRadius: "3px", boxShadow: "0 5px 0 #5e2414", whiteSpace: "nowrap" }}>حلّ {v.guideName} ←</Link>
      <button onClick={v.toggleBook} style={{ background: "transparent", border: "0", borderBottom: "2px solid #b8743a", padding: "6px 2px", font: "700 18px var(--fx-amiri),serif", color: "#2e1c10", cursor: "pointer" }}>{v.bookLabel}</button>
    </div>
  </div>
  <div style={{ flex: "1 1 520px", minWidth: "0", display: "flex", justifyContent: "center" }}>
    <div onClick={v.toggleBook} style={{ position: "relative", width: "min(100%,560px)", aspectRatio: "560/400", perspective: "1800px", cursor: "pointer", direction: "ltr" }}>
      <div style={{ position: "absolute", left: "0", top: "0", width: "50%", height: "100%", background: "linear-gradient(90deg,transparent calc(100% - 34px),#d9726a calc(100% - 34px) calc(100% - 32px),transparent calc(100% - 32px)),repeating-linear-gradient(180deg,transparent 0 23px,rgba(47,74,102,.35) 23px 24px),#fbf6ea", boxShadow: "0 20px 40px rgba(46,28,16,.25)", padding: "8% 12% 8% 6%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "4px", direction: "rtl" }}>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "clamp(18px,2.4vw,26px)", color: "#9c3b25", lineHeight: "48px" }}>داخل الكرّاس:</span>
        {v.toc.map((t, tI) => (
<Fragment key={tI}>
          <div style={{ display: "flex", gap: "8px", alignItems: "baseline", fontFamily: "var(--fx-ruqaa),serif", fontSize: "clamp(12px,1.6vw,17px)", lineHeight: "24px", color: "#2f4a66" }}><span style={{ color: "#9c3b25" }}>{t.n}.</span><span>{t.label}</span></div>
        </Fragment>
))}
      </div>
      <div style={{ position: "absolute", left: "0", top: "0", width: "50%", height: "100%", transformOrigin: "right center", transformStyle: "preserve-3d", transition: "transform 1.1s cubic-bezier(.5,.1,.2,1)", transform: `rotateY(${v.bookRot}deg)` }}>
        <div style={{ position: "absolute", inset: "0", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", background: "radial-gradient(rgba(0,0,0,.08) 1px,transparent 1.2px) 0 0/5px 5px,#b8743a", boxShadow: "inset -10px 0 0 #8a5530", padding: "9% 10% 9% 8%", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", color: "#2e1c10", direction: "rtl", textAlign: "center" }}>
          <span style={{ fontFamily: "var(--fx-lalezar),serif", fontSize: "clamp(20px,3.2vw,34px)", color: "#f3e7d3", lineHeight: "1.1" }}>{v.guideName}</span>
          <div style={{ background: "#fbf6ea", border: "2px solid #2e1c10", borderRadius: "6px", padding: "8px 12px", width: "82%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "4px", fontSize: "clamp(11px,1.5vw,15px)", textAlign: "right", boxShadow: "inset 0 0 0 3px #fbf6ea,inset 0 0 0 4px #2e1c10" }}>
            <span>الاسم: <span style={{ fontFamily: "var(--fx-ruqaa),serif", color: "#2f4a66" }}>إنت</span></span>
            <span>القسم: <span style={{ fontFamily: "var(--fx-ruqaa),serif", color: "#2f4a66" }}>الفريب</span></span>
            <span>المادّة: <span style={{ fontFamily: "var(--fx-ruqaa),serif", color: "#2f4a66" }}>كيفاش تمشي</span></span>
          </div>
          {v.fxBook}
        </div>
        <div style={{ position: "absolute", inset: "0", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", opacity: `${v.backOp}`, transition: "opacity .2s .35s", transform: "rotateY(180deg)", background: "repeating-linear-gradient(180deg,transparent 0 23px,rgba(47,74,102,.3) 23px 24px),#fbf6ea", display: "flex", alignItems: "center", justifyContent: "center", padding: "12%", boxSizing: "border-box", direction: "rtl", textAlign: "center", fontFamily: "var(--fx-ruqaa),serif", fontSize: "clamp(16px,2.2vw,24px)", color: "#2f4a66", lineHeight: "1.5" }}>«الكرّاس هذا كتبتو بيدي… ما تضحكش على الخط.»<br />— Friptex</div>
      </div>
    </div>
  </div>
</section>

<section id="about" data-sec="about" style={{ scrollMarginTop: "90px", maxWidth: "1280px", margin: "0 auto", padding: "clamp(40px,6vw,80px) clamp(16px,4vw,48px)" }}>
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", textAlign: "center", marginBottom: "40px" }}>
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", background: "#2f4a66", color: "#f3e7d3", borderRadius: "7px", padding: "7px 18px 6px", boxShadow: "inset 0 0 0 3px #2f4a66,inset 0 0 0 5px #f3e7d3,0 4px 0 rgba(46,28,16,.25)" }}><span style={{ fontWeight: "700", fontSize: "18px", lineHeight: "1.2" }}>رحبة البيّاعة</span><span style={{ fontSize: "10px", letterSpacing: ".14em", direction: "ltr" }}>PLACE DES MARCHANDS</span></div>
    <h2 id="join" style={{ scrollMarginTop: "110px", margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(40px,5.4vw,76px)", lineHeight: "1.15" }}>بيّاع؟ شاري؟ <span style={{ color: "#9c3b25" }}>ولا الزوز؟</span></h2>
  </div>
  <div aria-hidden="true" style={{ height: "12px", background: "repeating-linear-gradient(90deg,#7a4a2a 0 40px,#e6d2b2 40px 80px)" }}></div>
  <div aria-hidden="true" style={{ height: "14px", marginBottom: "22px", background: "radial-gradient(circle at 20px 0,#7a4a2a 19px,transparent 20px) 0 0/80px 14px repeat-x,radial-gradient(circle at 20px 0,#e6d2b2 19px,transparent 20px) 40px 0/80px 14px repeat-x" }}></div>
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "24px" }}>
    <div style={{ background: "repeating-linear-gradient(0deg,rgba(0,0,0,.07) 0 1px,transparent 1px 11px),linear-gradient(180deg,#4a2c18,#3a2414)", color: "#f3e7d3", padding: "clamp(24px,3.4vw,44px)", display: "flex", flexDirection: "column", gap: "20px", borderRadius: "4px" }}>
      <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "20px", color: "#d39b3f" }}>للبيّاعة</span>
      <h3 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(32px,3.6vw,48px)", lineHeight: "1.25" }}>تحب تكون معانا <span style={{ color: "#d39b3f", direction: "ltr", unicodeBidi: "isolate" }}>vendeur</span>؟</h3>
      <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.95", color: "#ecdcc4" }}>عندك boutique وتحب توسّع خدمتك؟ ولا عندك برشا دبش وما جاتكش الفرصة باش تعمل boutique في الدنيا الحقيقية؟ إحنا نعطيوك الحق باش تعيش التجربة، ونقدّمولك <b style={{ color: "#d39b3f" }}>مفتاح boutique virtuelle</b> بمواصفات تعجبك، وتبدا من أوّل خطوة.</p>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "6px 0" }}>
        <div style={{ display: "flex", gap: "120px" }}><span style={{ width: "2px", height: "22px", background: "#d39b3f" }}></span><span style={{ width: "2px", height: "22px", background: "#d39b3f" }}></span></div>
        <div style={{ background: "linear-gradient(180deg,#f3e7d3,#e6d2b2)", color: "#9c3b25", border: "4px solid #b8743a", outline: "2px solid #2e1c10", padding: "12px 30px", fontFamily: "var(--fx-lalezar),serif", fontSize: "clamp(26px,3vw,36px)", minWidth: "220px", textAlign: "center", transform: "rotate(-1.5deg)", borderRadius: "4px" }}>{v.shopSign}</div>
      </div>
      <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "16px", color: "#d9bf94" }}>جرّب: سمّي حانوتك وشوف اللافتة
        <input value={v.shopName} onChange={v.setShopName} maxLength={28} placeholder="مثلا: فريب سوق الإربعاء" style={{ background: "transparent", border: "0", borderBottom: "2px solid #d39b3f", color: "#f3e7d3", font: "400 20px var(--fx-amiri),serif", padding: "8px 0", outline: "none" }} />
      </label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "12px", fontSize: "17px", lineHeight: "1.7" }}>
        <div style={{ border: "1px dashed #8a5a34", padding: "12px 14px" }}><b style={{ color: "#d39b3f", display: "block", marginBottom: "4px" }}>عندك حانوت؟</b>زيد ستوك المحل والقطع المنشورة في بلاصة وحدة.</div>
        <div style={{ border: "1px dashed #8a5a34", padding: "12px 14px" }}><b style={{ color: "#d39b3f", display: "block", marginBottom: "4px" }}>ما عندكش؟</b>حلّ نصبتك الأولى، بالاسم والستايل اللي يعجبوك.</div>
      </div>
      <Link href="/vendre" style={{ alignSelf: "flex-start", background: "#d39b3f", color: "#2e1c10", padding: "16px 26px", fontWeight: "700", fontSize: "19px", borderRadius: "3px", boxShadow: "0 5px 0 #8a5a24", marginTop: "4px" }}>سجّل كـ vendeur ←</Link>
    </div>
    <div style={{ background: "repeating-linear-gradient(0deg,rgba(46,28,16,.03) 0 2px,transparent 2px 6px),#f3e7d3", padding: "clamp(24px,3.4vw,44px)", display: "flex", flexDirection: "column", gap: "20px", borderRadius: "4px", boxShadow: "inset 0 0 0 8px #f3e7d3,inset 0 0 0 9.5px rgba(46,28,16,.35)" }}>
      <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "20px", color: "#9c3b25" }}>للناس الكل</span>
      <h3 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(32px,3.6vw,48px)", lineHeight: "1.25" }}>وإنت زادة <span style={{ color: "#9c3b25" }}>ما نسيناكش!</span></h3>
      <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.95", color: "#4a2c18" }}>كان تحب تتفرّج، ولا تلوّج على حاجة تعجبك، ولا تحب تعمل vide-dressing وتبيع قطع ما عادش عندك حاجة بيهم، ولا حتى تحب تعمل دورة معانا في عالم Friptex… مرحبا بيك!</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {v.wants.map((w, wI) => (
<Fragment key={wI}>
          <button onClick={w.toggle} style={{ border: "2px solid #2e1c10", borderRadius: "999px", padding: "9px 16px", font: "700 16px var(--fx-amiri),serif", cursor: "pointer", transition: "all .2s", background: `${w.bg}`, color: `${w.fg}` }}>{w.label}</button>
        </Fragment>
))}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", flex: "1" }}>
        {v.fxClient}
        <div style={{ background: "#e6d2b2", borderRadius: "16px 16px 16px 2px", padding: "12px 16px", fontSize: "19px", marginBottom: "56px" }}>{v.wantLine}</div>
      </div>
      <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center" }}>
        <Link href="/connexion" style={{ background: "#2e1c10", color: "#f3e7d3", padding: "16px 26px", fontWeight: "700", fontSize: "19px", borderRadius: "3px", boxShadow: "0 5px 0 #b8743a" }}>اعمل sign in ←</Link>
        <Link href="/catalogue" style={{ color: "#2e1c10", borderBottom: "2px solid #9c3b25", padding: "6px 2px", fontWeight: "700", fontSize: "18px" }}>ولا اكتشف الكاتالوغ قبل</Link>
      </div>
    </div>
  </div>
</section>

<section id="reviews" data-sec="reviews" style={{ scrollMarginTop: "90px", maxWidth: "1280px", margin: "0 auto", padding: "clamp(40px,6vw,80px) clamp(16px,4vw,48px) clamp(50px,6vw,80px)" }}>
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", textAlign: "center", marginBottom: "48px" }}>
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", background: "#2f4a66", color: "#f3e7d3", borderRadius: "7px", padding: "7px 18px 6px", boxShadow: "inset 0 0 0 3px #2f4a66,inset 0 0 0 5px #f3e7d3,0 4px 0 rgba(46,28,16,.25)" }}><span style={{ fontWeight: "700", fontSize: "18px", lineHeight: "1.2" }}>نهج كلام الناس</span><span style={{ fontSize: "10px", letterSpacing: ".14em", direction: "ltr" }}>RUE DES AVIS</span></div>
    <h2 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(38px,5vw,66px)", lineHeight: "1.2" }}>ما تصدّقناش إحنا… <span style={{ color: "#9c3b25" }}>صدّقهم هوما.</span></h2>
    <span style={{ fontSize: "16px", color: "#6a4a32", border: "1px dashed #9a7a62", padding: "5px 14px" }}>أمثلة للتصميم — نبدّلوهم بآراء حقيقية بعد التجارب الأولى</span>
  </div>
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,290px),1fr))", gap: "34px", alignItems: "start" }}>
    {v.reviews.map((r, rI) => (
<Fragment key={rI}>
      <figure style={{ margin: "0", position: "relative", display: "flex", flexDirection: "column", transform: `rotate(${r.rot}deg)`, filter: "drop-shadow(0 12px 16px rgba(46,28,16,.2))" }}>
        <div aria-hidden="true" style={{ height: "14px", background: "linear-gradient(135deg,transparent 50%,#d1b384 50%) 0 0/14px 14px repeat-x,linear-gradient(225deg,transparent 50%,#d1b384 50%) 0 0/14px 14px repeat-x" }}></div>
        <div style={{ background: "repeating-linear-gradient(90deg,rgba(46,28,16,.03) 0 2px,transparent 2px 5px),#d1b384", padding: "22px 26px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontFamily: "var(--fx-lalezar),serif", fontSize: "54px", lineHeight: ".6", color: "#9c3b25", height: "26px" }}>”</span><span style={{ border: "2px solid #9c3b25", color: "#9c3b25", borderRadius: "50%", width: "54px", height: "54px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700", transform: "rotate(-14deg)", textAlign: "center", lineHeight: "1.1" }}>{r.souk}</span></div>
          <blockquote style={{ margin: "0", fontSize: "22px", lineHeight: "1.6", color: "#2e1c10" }}>{r.q}</blockquote>
          <figcaption style={{ display: "flex", alignItems: "center", gap: "12px", borderTop: "1.5px dashed rgba(46,28,16,.3)", paddingTop: "14px" }}>
            <span style={{ width: "44px", height: "44px", borderRadius: "50%", background: `${r.c}`, color: "#f3e7d3", display: "flex", alignItems: "center", justifyContent: "center", font: "400 20px var(--fx-lalezar),serif" }}>{r.i}</span>
            <span style={{ display: "flex", flexDirection: "column", fontSize: "17px", lineHeight: "1.3" }}><b>{r.name}</b><span style={{ color: "#5a3c26", fontSize: "15px" }}>{r.role}</span></span>
          </figcaption>
        </div>
      </figure>
    </Fragment>
))}
  </div>
</section>

<div style={{ background: "radial-gradient(circle,rgba(232,178,90,.07) 2.2px,transparent 2.8px) 0 0/68px 68px,radial-gradient(circle,rgba(211,155,63,.14) 1.6px,transparent 2.2px) 34px 34px/68px 68px,repeating-linear-gradient(45deg,transparent 0 22.5px,rgba(211,155,63,.05) 22.5px 24px,transparent 24px 48.08px),repeating-linear-gradient(-45deg,transparent 0 22.5px,rgba(211,155,63,.05) 22.5px 24px,transparent 24px 48.08px),repeating-linear-gradient(180deg,transparent 0 300px,rgba(232,178,90,.07) 300px 304px,transparent 304px 310px,rgba(211,155,63,.14) 310px 316px,transparent 316px 322px,rgba(232,178,90,.07) 322px 326px,transparent 326px 640px),radial-gradient(rgba(243,231,211,.04) 1px,transparent 1px) 0 0/6px 6px,linear-gradient(180deg,#e6d2b2 0,#a87850 150px,#5a3820 330px,#2e1c10 560px,#24160c 100%)", color: "#f3e7d3" }}>
  <div aria-hidden="true" style={{ position: "relative", height: "150px", maxWidth: "1300px", margin: "0 auto" }}>
    <div style={{ position: "absolute", top: "40px", left: "0", right: "0", height: "60px", borderBottom: "1.5px solid rgba(46,28,16,.6)", borderRadius: "0 0 50% 50% / 0 0 100% 100%" }}></div>
    {v.bulbs.map((b, bI) => (
<Fragment key={bI}>
      <span style={{ position: "absolute", width: "12px", height: "16px", borderRadius: "50% 50% 45% 45%", background: "#ffd98a", boxShadow: "0 0 14px 5px rgba(255,190,90,.55)", left: `${b.x}%`, top: `${b.y}px`, animation: "bulb 2.4s ease-in-out infinite", animationDelay: `${b.d}s` }}></span>
    </Fragment>
))}
  </div>
  <section id="welcome" data-sec="welcome" style={{ scrollMarginTop: "90px", maxWidth: "1180px", margin: "0 auto", padding: "clamp(20px,4vw,50px) clamp(16px,4vw,48px) clamp(60px,7vw,100px)", display: "flex", flexWrap: "wrap", gap: "clamp(30px,5vw,70px)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ flex: "1 1 420px", minWidth: "0", display: "flex", flexDirection: "column", gap: "22px" }}>
      <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "24px", color: "#ffd98a" }}>الليل طاح، والسوق مازال محلول…</span>
      <h2 style={{ margin: "0", fontFamily: "var(--fx-lalezar),serif", fontWeight: "400", fontSize: "clamp(48px,6.8vw,96px)", lineHeight: "1.35" }}>مرحبا بيك معانا…<br /><span style={{ color: "#e8b25a" }}>ادخل ادخل،</span><br />شوف آش تستنّى!</h2>
      <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/" style={{ background: "#d39b3f", color: "#2e1c10", padding: "18px 34px", fontWeight: "700", fontSize: "21px", borderRadius: "3px", boxShadow: "0 5px 0 #8a5a24" }}>ادخل ←</Link>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "23px", color: "#ecdcc4" }}>الشاي علينا. (بالمجاز.)</span>
      </div>
    </div>
    <div style={{ flex: "0 1 380px", display: "flex", justifyContent: "center" }}>
      <div className="fx-door" style={{ position: "relative", width: "300px", height: "410px", perspective: "1200px" }}>
        <div style={{ position: "absolute", inset: "-14px -14px 0", border: "10px solid #8a5530", borderBottom: "0", borderRadius: "164px 164px 0 0", boxShadow: "inset 0 0 0 2px #2e1c10,0 0 0 2px #2e1c10" }}></div>
        <div style={{ position: "absolute", inset: "0", background: "radial-gradient(ellipse at 50% 75%,#ffd98a,#c9782f 60%,#7a3f1c 100%)", borderRadius: "150px 150px 0 0", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "36%", insetInline: "16%", height: "3px", background: "#2e1c10" }}></div>
          <div style={{ position: "absolute", top: "calc(36% + 3px)", insetInline: "20%", display: "flex", justifyContent: "space-between" }}>
            <span style={{ width: "26px", height: "70px", background: "#6b6a3a", borderRadius: "4px 4px 0 0" }}></span><span style={{ width: "26px", height: "84px", background: "#f3e7d3", borderRadius: "4px 4px 0 0" }}></span><span style={{ width: "26px", height: "64px", background: "#2f4a66", borderRadius: "4px 4px 0 0" }}></span><span style={{ width: "26px", height: "78px", background: "#9c3b25", borderRadius: "4px 4px 0 0" }}></span>
          </div>
        </div>
        <div style={{ position: "absolute", top: "0", bottom: "0", left: "0", width: "50%", background: "radial-gradient(circle,#2e1c10 2.6px,transparent 3.2px) 7px 7px/22px 22px,#8a5530", border: "3px solid #2e1c10", borderRadius: "150px 0 0 0", transformOrigin: "left center", transition: "transform 1.2s cubic-bezier(.5,.1,.2,1)", transform: `rotateY(${v.doorL}deg)`, boxShadow: "inset 0 0 0 12px #8a5530,inset 0 0 0 14px #2e1c10" }}></div>
        <div style={{ position: "absolute", top: "0", bottom: "0", right: "0", width: "50%", background: "radial-gradient(circle,#2e1c10 2.6px,transparent 3.2px) 7px 7px/22px 22px,#8a5530", border: "3px solid #2e1c10", borderRadius: "0 150px 0 0", transformOrigin: "right center", transition: "transform 1.2s cubic-bezier(.5,.1,.2,1)", transform: `rotateY(${v.doorR}deg)`, boxShadow: "inset 0 0 0 12px #8a5530,inset 0 0 0 14px #2e1c10" }}></div>
        <div style={{ position: "absolute", bottom: "-6px", left: "50%", transform: "translateX(-50%)" }}>{v.fxWelcome}</div>
      </div>
    </div>
  </section>

  <footer data-sec="footer" style={{ maxWidth: "1280px", margin: "0 auto", padding: "20px clamp(16px,4vw,48px) 28px", display: "flex", flexDirection: "column", gap: "48px" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "30px", alignItems: "center", justifyContent: "space-between", border: "1.5px dashed #6a4a32", padding: "clamp(20px,3vw,34px)", borderRadius: "4px" }}>
      <div style={{ flex: "1 1 380px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <span style={{ fontFamily: "var(--fx-ruqaa),serif", fontSize: "20px", color: "#d39b3f" }}>اتّصل بينا</span>
        <p style={{ margin: "0", fontSize: "clamp(23px,2.6vw,32px)", lineHeight: "1.5" }}>كان ما فهمتش حاجة، ولا استحقّيت مساعدة، تنجم تحكينا في أي وقت على الرقم الأخضر متاعنا…</p>
        <span style={{ fontSize: "17px", color: "#d9bf94" }}>ومجّاني، ما تخافش على الرصيد.</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", background: "#3f6b3a", color: "#f3e7d3", padding: "18px 28px", borderRadius: "6px", boxShadow: "inset 0 0 0 3px #3f6b3a,inset 0 0 0 5px #f3e7d3" }}>
        <span style={{ fontSize: "15px" }}>الرقم الأخضر</span>
        <span dir="ltr" style={{ fontFamily: "var(--fx-lalezar),serif", fontSize: "36px", letterSpacing: ".06em" }}>80 XXX XXX</span>
        <span style={{ fontSize: "13px", opacity: ".85" }}>الرقم يتحطّ قبل الإطلاق</span>
      </div>
    </div>
    <div className="fx-footer-cols" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: "32px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <span style={{ fontFamily: "var(--fx-lalezar),serif", fontSize: "44px", lineHeight: "1", direction: "ltr", textAlign: "right" }}>FRIPTE<span style={{ color: "#d39b3f" }}>X</span></span>
        <span style={{ fontSize: "19px" }}>كل قطعة عندها حكاية جديدة.</span>
        <div style={{ display: "flex", gap: "14px", fontSize: "16px", marginTop: "6px" }}><a href="#top" style={{ color: "#d39b3f" }}>Instagram</a><a href="#top" style={{ color: "#d39b3f" }}>TikTok</a><a href="#top" style={{ color: "#d39b3f" }}>Facebook</a></div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "17px" }}><b style={{ color: "#d39b3f", fontSize: "15px" }}>اكتشف</b><Link href="/chine" style={{ color: "#ecdcc4" }}>البورتان</Link><Link href="/tenues/nouvelle" style={{ color: "#ecdcc4" }}>الكابينة</Link><Link href="/boutiques" style={{ color: "#ecdcc4" }}>الحوانت</Link><Link href="/vide-dressing" style={{ color: "#ecdcc4" }}>Vide-Dressing</Link><Link href="/walk" style={{ color: "#ecdcc4" }}>Fripe Walk</Link><Link href="/lives" style={{ color: "#ecdcc4" }}>Live</Link></div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "17px" }}><b style={{ color: "#d39b3f", fontSize: "15px" }}>Friptex</b><a href="#about" style={{ color: "#ecdcc4" }}>اعرفنا أكثر</a><a href="#guide" style={{ color: "#ecdcc4" }}>{v.guideName}</a><Link href="/vendre" style={{ color: "#ecdcc4" }}>بيع معانا</Link><Link href="/livraison" style={{ color: "#ecdcc4" }}>التوصيل</Link><Link href="/retours" style={{ color: "#ecdcc4" }}>الإرجاع</Link><Link href="/support" style={{ color: "#ecdcc4" }}>المساعدة</Link></div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "17px" }}><b style={{ color: "#d39b3f", fontSize: "15px" }}>قانوني</b><Link href="/cgu" style={{ color: "#ecdcc4" }}>شروط الاستعمال</Link><Link href="/cgv" style={{ color: "#ecdcc4" }}>شروط البيع</Link><Link href="/confidentialite" style={{ color: "#ecdcc4" }}>المعطيات الشخصية</Link><Link href="/cookies" style={{ color: "#ecdcc4" }}>الكوكيز</Link><Link href="/mentions-legales" style={{ color: "#ecdcc4" }}>Mentions légales</Link></div>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", borderTop: "1px solid #4a2c18", paddingTop: "20px", fontSize: "15px", color: "#b39a7c" }}><span>© ٢٠٢٦ Friptex — كل الحقوق محفوظة.</span><span>تصنع بالحب، من قفصة.</span></div>
  </footer>
  <div aria-hidden="true" style={{ height: "34px", background: "linear-gradient(#24160c 0 4px,transparent 4px 30px,#24160c 30px),linear-gradient(135deg,#d39b3f 25%,transparent 25%) -13px 4px/26px 26px repeat-x,linear-gradient(225deg,#d39b3f 25%,transparent 25%) -13px 4px/26px 26px repeat-x,linear-gradient(315deg,#d39b3f 25%,transparent 25%) 0 4px/26px 26px repeat-x,linear-gradient(45deg,#d39b3f 25%,transparent 25%) 0 4px/26px 26px repeat-x,#9c3b25" }}></div>
</div>

<div className="fx-dock" style={{ position: "fixed", left: "18px", bottom: "14px", zIndex: "70", display: "flex", alignItems: "flex-end", transition: "opacity .4s,transform .4s", opacity: `${v.dockOp}`, transform: `translateY(${v.dockY}px)`, pointerEvents: v.dockPe }}>
  <button onClick={v.pokeDock} aria-label="Friptex" style={{ border: "0", background: "transparent", padding: "0", cursor: "pointer" }}>{v.fxDock}</button>
  <div style={{ background: "#d9bf94", border: "1.5px solid #6a4a32", borderRadius: "4px", padding: "10px 16px", fontFamily: "var(--fx-ruqaa),serif", fontSize: "18px", lineHeight: "1.4", maxWidth: "220px", marginBottom: "70px", marginLeft: "-6px", boxShadow: "0 6px 12px rgba(46,28,16,.2)", position: "relative", color: "#2e1c10" }}>{v.dockLine}<button onClick={v.hideDock} aria-label="سكّر" style={{ position: "absolute", top: "-11px", right: "-11px", width: "24px", height: "24px", borderRadius: "50%", border: "1.5px solid #2e1c10", background: "#f3e7d3", cursor: "pointer", fontSize: "13px", lineHeight: "1", padding: "0", color: "#2e1c10" }}>×</button></div>
</div>

</div>
    </div>
  );
}
