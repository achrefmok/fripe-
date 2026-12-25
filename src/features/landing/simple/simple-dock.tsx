"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { fx, type Mood } from "@/features/landing/fripex/mascot";

// Ce que dit Friptex selon la partie de la page qu'on regarde.
const MOODS: Record<string, Mood> = { doors: "hello", steps: "talk", tour: "point", final: "yes" };
const POKES = ["poke1", "poke2", "poke3"] as const;

// Friptex suit la visite en bas de l'écran et commente chaque partie ; on peut le fermer.
// Il attend qu'on quitte l'accroche, où il est déjà dans l'étal, pour ne pas cacher le bouton d'entrée.
export function SimpleDock() {
  const t = useTranslations("discover.dock");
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

  const mood = MOODS[sec];
  if (hidden || !mood) return null;
  const line = t(sec as "doors" | "steps" | "tour" | "final");
  return (
    <div className="sl-dock">
      <button type="button" className="sl-dock-mascot" onClick={() => setPoke((p) => p + 1)} aria-label="Friptex">
        {fx(poke ? "wink" : mood, 0.48)}
      </button>
      <p className="sl-dock-bubble" aria-live="polite">
        {poke ? t(POKES[(poke - 1) % POKES.length]) : line}
        <button type="button" className="sl-dock-close" onClick={() => setHidden(true)} aria-label={t("close")}>
          ×
        </button>
      </p>
    </div>
  );
}
