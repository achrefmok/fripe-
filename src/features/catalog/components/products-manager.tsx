"use client";

import { Pencil, RotateCcw, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormError } from "@/components/ui/field";
import { setProductAvailability, setProductsPublication } from "@/features/catalog/actions";
import { Link, useRouter } from "@/i18n/navigation";
import type { ActionResult } from "@/lib/utils/action-result";
import { formatPrice } from "@/lib/utils/price";
import { productImageUrl } from "@/lib/utils/storage";

type ProductRow = {
  id: string;
  title: string | null;
  reference: string;
  price_millimes: number | null;
  status: "available" | "reserved" | "sold";
  publication_status: "draft" | "published" | "archived";
  moderated_at: string | null;
  product_images: { path: string }[];
};

// Une liste simple : « Mes articles » pour modifier ou supprimer, « Historique » pour les pièces vendues
// ou supprimées. Supprimer archive l'article (les commandes passées gardent leur trace) ; on peut le remettre.
export function ProductsManager({
  shopId,
  tab,
  products,
}: {
  shopId: string;
  tab: "mine" | "history";
  products: ProductRow[];
}) {
  const t = useTranslations("sellerShop");
  const status = useTranslations("product");
  const locale = useLocale();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult<unknown>>, message?: string) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setError(Object.values(result.fields ?? {})[0] ?? result.error);
        return;
      }
      if (message) toast.success(message);
      router.refresh();
    });
  }

  function publication(product: ProductRow, target: "draft" | "archived", message: string) {
    run(async () => {
      const result = await setProductsPublication(shopId, [product.id], target);
      if (result.ok && result.data.problems.length) {
        return { ok: false as const, error: `problems.${result.data.problems[0].problem}` };
      }
      return result;
    }, message);
  }

  if (!products.length) {
    return (
      <p className="seller-empty">
        {tab === "mine" ? t("emptyMine") : t("emptyHistory")}
      </p>
    );
  }

  function label(product: ProductRow) {
    if (product.publication_status === "archived") return t("statusDeleted");
    if (product.status !== "available") return status(product.status);
    return product.publication_status === "draft" ? t("statusDraft") : t("statusOnline");
  }

  return (
    <>
      <FormError error={error?.startsWith("problems.") ? null : error} />
      {error?.startsWith("problems.") ? (
        <p role="alert" className="text-sm font-medium text-destructive">{t(error as "problems.missing_title")}</p>
      ) : null}
      <ul className="product-rows">
        {products.map((product) => {
          const image = product.product_images[0];
          const title = product.title ?? t("untitled");
          const edit = `/vendeur/boutique/${shopId}/produits/${product.id}`;

          return (
            <li key={product.id} className="product-row">
              <Link href={edit} className="product-row__photo" tabIndex={-1} aria-hidden="true">
                {image ? <Image src={productImageUrl(image.path)} alt="" fill sizes="64px" className="object-cover" /> : null}
              </Link>

              <div className="product-row__body">
                <p className="truncate font-semibold">{title}</p>
                <p className="text-sm text-muted-foreground">
                  {product.price_millimes ? formatPrice(product.price_millimes, locale) : "—"}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="product-row__tag" data-state={product.publication_status === "archived" ? "archived" : product.status === "available" ? product.publication_status : product.status}>
                    {label(product)}
                  </span>
                  {product.moderated_at ? <span className="text-xs text-destructive">{t("moderated")}</span> : null}
                  <span className="truncate text-xs text-muted-foreground" dir="ltr">{product.reference}</span>
                </div>
              </div>

              <div className="product-row__actions">
                {tab === "mine" ? (
                  <>
                    <Link href={edit} className="product-row__btn">
                      <Pencil className="size-4" aria-hidden="true" />
                      {t("edit")}
                    </Link>
                    {product.publication_status === "published" && product.status === "available" ? (
                      <button
                        type="button"
                        disabled={pending}
                        className="product-row__btn"
                        onClick={() => run(() => setProductAvailability(shopId, product.id, "sold"))}
                      >
                        {t("markSold")}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={pending || product.status === "reserved"}
                      className="product-row__btn product-row__btn--danger"
                      aria-label={`${t("delete")} ${title}`}
                      onClick={() => {
                        if (window.confirm(t("deleteConfirm", { title }))) publication(product, "archived", t("deleted"));
                      }}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      {t("delete")}
                    </button>
                  </>
                ) : product.publication_status === "archived" ? (
                  <button
                    type="button"
                    disabled={pending}
                    className="product-row__btn"
                    onClick={() => publication(product, "draft", t("restored"))}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    {t("restore")}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pending}
                    className="product-row__btn"
                    onClick={() => run(() => setProductAvailability(shopId, product.id, "available"))}
                  >
                    {t("markAvailable")}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
