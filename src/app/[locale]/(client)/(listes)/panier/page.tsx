import { getLocale, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/layout/empty-state";
import { StreetSign } from "@/components/layout/street-sign";
import { Button } from "@/components/ui/button";
import { CartList } from "@/features/orders/components/cart-list";
import { getCart } from "@/features/orders/queries";
import { Link } from "@/i18n/navigation";
import { requireViewer } from "@/lib/permissions/viewer";
import { formatPrice } from "@/lib/utils/price";

export async function generateMetadata() {
  const t = await getTranslations("cart");
  return { title: t("title") };
}

export default async function CartPage() {
  const viewer = await requireViewer("/panier");
  const [items, t, locale] = await Promise.all([
    getCart(viewer.id),
    getTranslations("cart"),
    getLocale(),
  ]);

  const purchasable = items.filter((item) => item.purchasable);
  const subtotal = purchasable.reduce((sum, item) => sum + item.priceMillimes, 0);

  return (
    <div className="souk-paper">
      <StreetSign place="cart" className="mb-3" />
      <h1 className="font-display text-[clamp(34px,5vw,54px)] font-normal">{t.rich("titleRich", { em: (chunks) => <em>{chunks}</em> })}</h1>

      {items.length ? (
        <>
          <p className="mt-2 text-sm text-muted-foreground">{t("warning")}</p>
          <div className="mt-4">
            <CartList items={items} />
          </div>
          {/* Le récapitulatif : sous-total, livraison calculée à la commande, total, puis un seul bouton plein. */}
          <aside className="lx-summary mt-5" aria-labelledby="cart-summary">
            <h2 id="cart-summary" className="font-display text-2xl">{t("summary")}</h2>
            <dl className="grid gap-2.5 border-t pt-3 text-[15px]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">{t("subtotal")}</dt>
                <dd className="font-semibold">{formatPrice(subtotal, locale)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">{t("delivery")}</dt>
                <dd>{t("deliveryLater")}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">{t("payment")}</dt>
                <dd>{t("paymentOnDelivery")}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t pt-3">
                <dt className="font-semibold">{t("total")}</dt>
                <dd className="text-end">
                  <span className="font-display text-[30px] leading-none">{formatPrice(subtotal, locale)}</span>{" "}
                  <span className="text-sm text-muted-foreground">{t("plusDelivery")}</span>
                </dd>
              </div>
            </dl>
            {purchasable.length ? (
              <Button asChild size="lg" className="w-full">
                <Link href="/commande">{t("checkout")}</Link>
              </Button>
            ) : null}
          </aside>
        </>
      ) : (
        <div className="mt-6">
          <EmptyState title={t("emptyTitle")} body={t("emptyBody")} mood="point">
            <Button asChild>
              <Link href="/catalogue">{t("browse")}</Link>
            </Button>
          </EmptyState>
        </div>
      )}
    </div>
  );
}
