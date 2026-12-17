/* Friptex, la mascotte, partagée par les pages Découvrir. */
import { createElement as h, type CSSProperties, type ReactNode } from "react";

export type Mood = "hello" | "talk" | "wink" | "think" | "yes" | "sad" | "love" | "point" | "sell";

// Friptex, la mascotte : un bonhomme dessiné en CSS (casquette, étiquette « ٣د », veste rouille).
export function fx(mood: Mood, size: number): ReactNode {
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
