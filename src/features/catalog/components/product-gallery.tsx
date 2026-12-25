"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";
import { Hanger } from "@/features/dressing/components/hanger";
import { cn } from "@/lib/utils";
import { listingImageUrl, productImageUrl } from "@/lib/utils/storage";

// Partagée avec les annonces de particuliers, dont les photos vivent dans leur propre bucket.
// La grande photo, des flèches pour passer à la suivante, et la rangée de vignettes en dessous.
export function ProductGallery({
  images,
  title,
  bucket = "product",
}: {
  images: { id: string; path: string }[];
  title: string;
  bucket?: "product" | "listing";
}) {
  const imageUrl = bucket === "listing" ? listingImageUrl : productImageUrl;
  const t = useTranslations("product");
  const common = useTranslations("common");
  const [active, setActive] = useState(0);
  const current = images[active];
  const count = images.length;
  const go = (step: number) => setActive((index) => (index + step + count) % count);

  return (
    <div>
      <div className="pg-main relative aspect-[4/5] overflow-hidden rounded-[var(--radius-l)] border bg-card">
        {current ? (
          <Image
            src={imageUrl(current.path)}
            alt={t("photoAlt", { number: active + 1, title })}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-muted-foreground">
            <Hanger className="w-20 opacity-55" />
            <span className="sr-only">{t("noPhoto")}</span>
          </span>
        )}
        {count > 1 ? (
          <>
            {/* En arabe, « اللي قبل » est à droite : les flèches suivent le sens de lecture. */}
            <button type="button" className="lx-gallery__arrow start-2" aria-label={common("previous")} onClick={() => go(-1)}>
              <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
            </button>
            <button type="button" className="lx-gallery__arrow end-2" aria-label={common("next")} onClick={() => go(1)}>
              <ChevronRight className="size-5 rtl:rotate-180" aria-hidden="true" />
            </button>
            <span className="lx-gallery__count" dir="ltr">
              {active + 1} / {count}
            </span>
          </>
        ) : null}
      </div>
      {count > 1 ? (
        <div className="pg-thumbs rail-scroll mt-2.5 flex gap-2 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              aria-label={t("photoAlt", { number: index + 1, title })}
              aria-current={index === active}
              onClick={() => setActive(index)}
              className={cn(
                "pg-thumb relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-[var(--radius-s)] border-2 transition-opacity",
                index === active ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              {/* Vignette en polaroïd dans les pages du souk (.souk-paper) ; ailleurs, la photo remplit le bouton comme avant. */}
              <span className="pg-thumb__photo absolute inset-0">
                <Image src={imageUrl(image.path)} alt="" fill sizes="64px" className="object-cover" />
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
