"use client";

import Image from "next/image";
import { useState } from "react";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";

// Photo de carte : si elle ne se charge pas (fichier absent, réseau), le cintre prend sa place au lieu d'un trou.
export function CardImage({ src, alt, sizes, fallbackLabel }: { src: string; alt: string; sizes: string; fallbackLabel: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <ImagePlaceholder label={fallbackLabel} className="pc-card__placeholder" />;
  return <Image src={src} alt={alt} fill sizes={sizes} className="pc-card__img" onError={() => setFailed(true)} />;
}
