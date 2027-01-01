"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useTransition } from "react";
import { toast } from "sonner";
import { addToCart, removeFromCart } from "@/features/orders/actions";
import { refreshBadges } from "@/hooks/use-badges";
import { Link, useRouter } from "@/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { productImageUrl } from "@/lib/utils/storage";

export type CartItem = {
  id: string;
  title: string;
  size: string | null;
  priceMillimes: number;
  status: string;
  purchasable: boolean;
  shopName: string;
  imagePath: string | null;
};

// onRemoved : le panneau relit son contenu et propose lui-même d'annuler. Sur la page Panier, c'est un message.
export function CartList({ items, onRemoved }: { items: CartItem[]; onRemoved?: (item: CartItem) => void }) {
  const t = useTranslations("cart");
  const errors = useTranslations("errors");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const failed = (error: string) => toast.error(errors.has(error) ? errors(error) : errors("unexpected"));

  function restore(id: string) {
    startTransition(async () => {
      const result = await addToCart(id);
      if (!result.ok) return void failed(result.error);
      refreshBadges();
      toast.success(t("restored"));
      router.refresh();
    });
  }

  function remove(item: CartItem) {
    startTransition(async () => {
      const result = await removeFromCart(item.id);
      if (!result.ok) return void failed(result.error);
      refreshBadges();
      if (onRemoved) {
        onRemoved(item);
        router.refresh();
        return;
      }
      // Une pièce est unique : une erreur de doigt doit pouvoir se rattraper.
      toast(t("removed", { title: item.title }), {
        duration: 8000,
        action: item.purchasable ? { label: t("undo"), onClick: () => restore(item.id) } : undefined,
      });
      router.refresh();
    });
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3.5 rounded-[20px] border bg-surface p-2.5">
          <Link href={`/produit/${item.id}`} aria-hidden="true" tabIndex={-1} className="relative aspect-[4/5] w-[78px] shrink-0 overflow-hidden rounded-[14px] bg-secondary">
            {item.imagePath ? (
              <Image src={productImageUrl(item.imagePath)} alt="" fill sizes="80px" className="object-cover" />
            ) : null}
          </Link>
          <div className="min-w-0 flex-1">
            <Link href={`/produit/${item.id}`} className="block truncate font-medium">{item.title}</Link>
            <p className="truncate text-sm text-muted-foreground">
              {[item.size, item.shopName].filter(Boolean).join(" · ")}
            </p>
            {!item.purchasable ? (
              <p className="text-sm font-medium text-destructive">{t("unavailable")}</p>
            ) : item.status === "reserved" ? (
              <p className="text-sm font-medium">{t("reservedByYou")}</p>
            ) : null}
          </div>
          <div className="text-end">
            <p className="font-display text-lg">{formatPrice(item.priceMillimes, locale)}</p>
            <button
              type="button"
              disabled={pending}
              aria-label={`${t("remove")} : ${item.title}`}
              className="min-h-11 text-sm underline underline-offset-4"
              onClick={() => remove(item)}
            >
              {t("remove")}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
