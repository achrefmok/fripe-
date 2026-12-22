"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef, type ReactNode } from "react";

gsap.registerPlugin(ScrollTrigger);

// Les animations de l'accueil, toutes réunies ici et toutes annulées au démontage :
// le tas qui tombe en place à l'ouverture (l'étiquette a sa propre animation CSS), puis chaque bloc qui entre au fil du défilement.
// On n'anime que des éléments sans transformation CSS propre (les autocollants gardent leur rotation).
export function PopMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scope = root.current;
    if (!scope) return;

    const mm = gsap.matchMedia(scope);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(scope);

      // L'ouverture : le titre monte, les pièces tombent du haut et rebondissent, l'étiquette saute.
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(q(".pp-hero__title"), { yPercent: 40, autoAlpha: 0, duration: 0.9 })
        .from(q(".pp-hero__lead"), { y: 16, autoAlpha: 0, duration: 0.6 }, "-=0.5")
        .from(
          q(".pp-pile__piece .pp-sticker"),
          { y: () => -window.innerHeight * 0.7, rotation: () => gsap.utils.random(-50, 50), autoAlpha: 0, duration: 1.1, ease: "bounce.out", stagger: { each: 0.07, from: "random" } },
          "-=0.6",
        )
        .from(q(".pp-hero__bar-inner > *"), { y: 24, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, "-=0.5");

      // Les titres de section glissent en place.
      gsap.utils.toArray<HTMLElement>(q(".pp-head__title, .pp-color__title, .pp-outfit__title, .pp-sell__title")).forEach((title) => {
        gsap.from(title, {
          y: 40,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: title, start: "top 88%", once: true },
        });
      });

      // Les cartes arrivent par vagues, comme on les déballe.
      ScrollTrigger.batch(q(".pp-card, .pp-shops > li, .pp-videos > li, .pp-line__items > li, .pp-fabric"), {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.from(batch, { y: 60, autoAlpha: 0, scale: 0.94, duration: 0.8, ease: "back.out(1.4)", stagger: 0.09, overwrite: true }),
      });

      // La friperie de la semaine : le bandeau jaune s'ouvre, ses pièces s'éventaillent.
      const spot = q(".pp-spot")[0];
      if (spot) {
        gsap
          .timeline({ scrollTrigger: { trigger: spot, start: "top 82%", once: true } })
          .from(spot, { clipPath: "inset(0 50% 0 50% round 28px)", duration: 0.9, ease: "power3.inOut" })
          .from(q(".pp-spot__art"), { y: 80, autoAlpha: 0, duration: 0.7, ease: "back.out(1.6)" }, "-=0.3");
      }

      // Le prix de la cabine grossit avec le défilement, la pièce flotte à contre-sens.
      const outfit = q(".pp-outfit")[0];
      if (outfit) {
        gsap.from(q(".pp-outfit__price"), {
          scale: 0.6,
          transformOrigin: "0% 50%",
          ease: "none",
          scrollTrigger: { trigger: outfit, start: "top 85%", end: "center 55%", scrub: 0.8 },
        });
        gsap.fromTo(
          q(".pp-outfit__art"),
          { y: 80 },
          { y: -60, ease: "none", scrollTrigger: { trigger: outfit, start: "top bottom", end: "bottom top", scrub: 1 } },
        );
      }

      // L'appel à vendre : l'aplat orange se gonfle en entrant.
      const sell = q(".pp-sell")[0];
      if (sell) {
        gsap.from(sell, {
          scale: 0.9,
          borderRadius: 80,
          duration: 0.9,
          ease: "elastic.out(1, 0.6)",
          scrollTrigger: { trigger: sell, start: "top 90%", once: true },
        });
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="pp-root">
      {children}
    </div>
  );
}
