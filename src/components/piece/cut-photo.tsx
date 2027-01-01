"use client";

import Image from "next/image";
import { useState } from "react";
import { cutoutUrl } from "@/lib/ui/cutout";

// Une photo de pièce posée sur un aplat : dès qu'elle est chargée, son fond uni est retiré et il ne
// reste que le vêtement. Si le fond ne s'y prête pas, la photo entière reste affichée.
export function CutPhoto({ src, alt, sizes, eager = false }: { src: string; alt: string; sizes: string; eager?: boolean }) {
  const [state, setState] = useState<{ src: string; url: string | null } | null>(null);
  const done = state?.src === src ? state : null;

  return (
    <span className="fx-cut" data-state={!done ? "pending" : done.url ? "cut" : "plain"}>
      <Image
        src={done?.url ?? src}
        alt={alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        onLoad={(event) => {
          if (done) return;
          const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
          if (saveData) {
            setState({ src, url: null });
            return;
          }
          void cutoutUrl(event.currentTarget.currentSrc || src).then((url) => setState({ src, url }));
        }}
      />
    </span>
  );
}
