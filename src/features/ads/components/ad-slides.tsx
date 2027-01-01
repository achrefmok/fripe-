"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Les bannières se glissent du doigt ; les points mènent à chacune et disent où l'on en est. Rien ne
// défile tout seul.
export function AdSlides({ labels, children }: { labels: string[]; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const root = list.current;
    if (!root) return;
    const slides = [...root.children];
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting);
        if (seen) setCurrent(slides.indexOf(seen.target));
      },
      { root, threshold: 0.6 },
    );
    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [labels.length]);

  return (
    <>
      <ul ref={list} data-scroll-x="">{children}</ul>
      {labels.length > 1 ? (
        <div className="fx-affiche__dots">
          {labels.map((label, index) => (
            <button
              key={index}
              type="button"
              aria-label={`${index + 1} / ${labels.length} : ${label}`}
              aria-current={current === index ? "true" : undefined}
              onClick={() => list.current?.children[index]?.scrollIntoView({ block: "nearest", inline: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
            />
          ))}
        </div>
      ) : null}
    </>
  );
}
