"use client";

import { Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useTransition } from "react";
import { removeFromCart } from "@/features/orders/actions";
import { Link, useRouter } from "@/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { productImageUrl } from "@/lib/utils/storage";

type CartItem = {
  id: string;
  title: string;
  size: string | null;
  priceMillimes: number;
  status: string;
  purchasable: boolean;
  shopName: string;
  imagePath: string | null;
};

export function CartList({ items }: { items: CartItem[] }) {
  const t = useTranslations("cart");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3.5 rounded-[20px] border bg-surface p-2.5">
          <Link href={`/produit/${item.id}`} className="relative aspect-[4/5] w-[78px] shrink-0 overflow-hidden rounded-[14px] bg-secondary">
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
          <div className="flex flex-col items-end gap-1">
            <p className="font-display text-lg">{formatPrice(item.priceMillimes, locale)}</p>
            <button
              type="button"
              disabled={pending}
              aria-label={t("removeItem", { title: item.title })}
              title={t("remove")}
              className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
              onClick={() =>
                startTransition(async () => {
                  await removeFromCart(item.id);
                  router.refresh();
                })
              }
            >
              <Trash2 className="size-5" aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
