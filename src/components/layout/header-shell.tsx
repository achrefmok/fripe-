"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";

// L'en-tête collant : 64 px, puis 56 px dès qu'on fait défiler la page.
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="luxe-header" data-scrolled={scrolled ? "" : undefined}>
      {children}
    </header>
  );
}

// L'auvent à festons n'orne que l'accueil.
export function HomeAwning() {
  const pathname = usePathname();
  return pathname === "/" ? <div className="souk-awning" aria-hidden="true" /> : null;
}
