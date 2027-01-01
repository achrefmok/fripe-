import { useTranslations } from "next-intl";
import { PieceTile } from "@/components/piece/piece-tile";
import type { MarketItem } from "../queries";

// Le même carreau que la mode, avec qui vend : un particulier ou une boutique, au premier coup d'œil.
export function MarketCard({ item, className, eager = false }: { item: MarketItem; className?: string; eager?: boolean }) {
  const t = useTranslations("market");
  const conditions = useTranslations("conditions");
  const firstName = item.sellerName.split(" ")[0];

  return (
    <PieceTile
      href={item.href}
      title={item.title}
      priceMillimes={item.priceMillimes}
      imageUrl={item.imageUrl}
      noPhoto={t("noPhoto")}
      detail={item.condition && conditions(item.condition)}
      seller={item.sellerType === "pro" ? item.sellerName : `${t("particulierBadge")}${firstName ? ` · ${firstName}` : ""}`}
      badge={item.reserved ? t("reserved") : null}
      eager={eager}
      className={className}
    />
  );
}

export function MarketGrid({ items }: { items: MarketItem[] }) {
  return (
    <div className="luxe-grid">
      {items.map((item, index) => (
        <MarketCard key={`${item.kind}-${item.id}`} item={item} eager={index < 2} />
      ))}
    </div>
  );
}

export function MarketRail({ items }: { items: MarketItem[] }) {
  return (
    <div className="fx-rail rail-scroll">
      {items.map((item) => (
        <MarketCard key={`${item.kind}-${item.id}`} item={item} />
      ))}
    </div>
  );
}
