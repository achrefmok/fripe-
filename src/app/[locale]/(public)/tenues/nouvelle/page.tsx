import { getTranslations } from "next-intl/server";
import { OutfitBuilder } from "@/features/stylist/components/outfit-builder";
import { type Slot, SLOTS, type StyleItem, wearPiece } from "@/features/stylist/engine";
import { getStyleCatalog } from "@/features/stylist/queries";
import { getViewer } from "@/lib/permissions/viewer";

export default async function NewOutfitPage({ searchParams }: PageProps<"/[locale]/tenues/nouvelle">) {
  const { pieces } = await searchParams;
  const ids =
    typeof pieces === "string"
      ? pieces.split(",").filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, SLOTS.length)
      : [];

  const [viewer, t, items] = await Promise.all([
    getViewer(),
    getTranslations("outfits"),
    ids.length ? getStyleCatalog({ ids }) : Promise.resolve<StyleItem[]>([]),
  ]);

  // Une pièce par emplacement, dans l'ordre demandé ; une robe ne se porte pas avec un haut ou un bas.
  const initial = ids
    .flatMap((id) => items.find((item) => item.id === id) ?? [])
    .reduce<Partial<Record<Slot, StyleItem>>>((look, item) => (look[item.slot] ? look : wearPiece(look, item.slot, item).pieces), {});

  return (
    <div className="fx-page">
      <h1 className="sr-only">{t.rich("builderTitleRich", { em: (chunks) => chunks })}</h1>
      <p className="sr-only">{t("builderLead")}</p>
      <OutfitBuilder signedIn={Boolean(viewer)} initial={initial} tryOn={Boolean(viewer?.isAdmin)} />
    </div>
  );
}
