import type { Metadata } from "next";

// L'image d'aperçu par défaut d'un lien envoyé sur WhatsApp ou Facebook (1200 × 630).
export const SHARE_IMAGE = { url: "/brand/friptex-apercu.jpg", width: 1200, height: 630, alt: "Friptex" };

const oneLine = (text: string) => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > 160 ? `${line.slice(0, 157).trimEnd()}…` : line;
};

// Titre, description et aperçu de partage d'une page. Next remplace tout le bloc openGraph du layout
// quand une page donne le sien : le nom du site et le type sont donc répétés ici.
export function shareMetadata({ title, description, image }: { title?: string | null; description?: string | null; image?: string | null }): Metadata {
  const text = description ? oneLine(description) : undefined;
  return {
    title: title ?? undefined,
    description: text,
    openGraph: { siteName: "Friptex", type: "website", title: title ?? undefined, description: text, images: [image ?? SHARE_IMAGE] },
  };
}
