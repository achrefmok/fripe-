"use client";

import { useEffect, useState } from "react";
import { fx, type Mood } from "@/features/landing/fripex/mascot";

// Ce que dit Friptex selon la partie de la page qu'on regarde.
const LINES: Record<string, [Mood, string]> = {
  doors: ["hello", "عسلامة! أنا Friptex. تشري ولا تبيع؟"],
  steps: ["talk", "ثلاثة خطوات برك، ساهلة برشا."],
  tour: ["point", "تبّعني، نورّيك السوق نصبة بنصبة."],
  final: ["yes", "يلّا! السوق تستنّى فيك."],
};

const POKES = ["ما تقلقش، ما نعضّش.", "القبّعة هذي من سوق السبت، ٣ دينارات.", "هيه! راني نخدم هوني."];

// Friptex suit la visite en bas de l'écran et commente chaque partie ; on peut le fermer.
// Il attend qu'on quitte l'accroche, où il est déjà dans l'étal, pour ne pas cacher le bouton d'entrée.
export function SimpleDock() {
  const [sec, setSec] = useState("hero");
  const [poke, setPoke] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          setSec((e.target as HTMLElement).dataset.sec ?? "hero");
          setPoke(0);
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll(".sl-root [data-sec]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const current = LINES[sec];
  if (hidden || !current) return null;
  const [mood, line] = current;
  return (
    <div className="sl-dock">
      <button type="button" className="sl-dock-mascot" onClick={() => setPoke((p) => p + 1)} aria-label="Friptex">
        {fx(poke ? "wink" : mood, 0.48)}
      </button>
      <p className="sl-dock-bubble" aria-live="polite">
        {poke ? POKES[(poke - 1) % POKES.length] : line}
        <button type="button" className="sl-dock-close" onClick={() => setHidden(true)} aria-label="سكّر">
          ×
        </button>
      </p>
    </div>
  );
}
