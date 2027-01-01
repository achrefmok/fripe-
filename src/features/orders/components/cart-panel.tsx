"use client";

import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { refreshBadges } from "@/hooks/use-badges";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { formatPrice } from "@/lib/utils/price";
import { addToCart } from "../actions";
import { setCartPanel, useCartPanel } from "../cart-panel-store";
import { CartList, type CartItem } from "./cart-list";

type Cart = { signedIn: boolean; items: CartItem[] };

// Le panier dans un panneau : la page reste ouverte derrière. Seul « Passer la commande » en change.
export default function CartPanel() {
  const t = useTranslations("cart");
  const errors = useTranslations("errors");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [removed, setRemoved] = useState<CartItem | null>(null);
  const [pending, startTransition] = useTransition();
  const open = useCartPanel();
  const [cart, setCart] = useState<Cart | "failed" | null>(null);

  const load = useCallback(async () => {
    const response = await fetch("/api/panier", { cache: "no-store" }).catch(() => null);
    setCart(response?.ok ? await response.json() : "failed");
  }, []);

  useEffect(() => {
    if (!open) return;
    let ignore = false;
    void fetch("/api/panier", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : "failed"))
      .catch(() => "failed")
      .then((next) => {
        if (!ignore) setCart(next);
      });
    return () => {
      ignore = true;
    };
  }, [open]);

  function undo(item: CartItem) {
    startTransition(async () => {
      const result = await addToCart(item.id);
      if (!result.ok) return void toast.error(errors.has(result.error) ? errors(result.error) : errors("unexpected"));
      setRemoved(null);
      refreshBadges();
      await load();
      router.refresh();
    });
  }

  function change(next: boolean) {
    setCartPanel(next);
    if (!next) setRemoved(null);
  }

  const items = cart && cart !== "failed" ? cart.items : [];
  const purchasable = items.filter((item) => item.purchasable);
  const subtotal = purchasable.reduce((sum, item) => sum + item.priceMillimes, 0);

  return (
    <Sheet open={open} onOpenChange={change}>
      {/* data-cs-mask : la mesure d'audience, même acceptée, ne lit jamais un panier. */}
      <SheetContent
        side={locale === "ar" ? "left" : "right"}
        className="fx-cartpanel"
        data-cs-mask=""
        // Toucher un message d'erreur n'est pas sortir du panier.
        onInteractOutside={(event) => {
          if ((event.target as HTMLElement).closest("[data-sonner-toaster]")) event.preventDefault();
        }}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a[href]")) change(false);
        }}
      >
        <SheetHeader className="p-0 pe-10">
          <SheetTitle className="text-2xl">{t("title")}</SheetTitle>
          <SheetDescription>{t(items.length ? "warning" : "panelLead")}</SheetDescription>
        </SheetHeader>

        {/* Une pièce est unique : un retrait par erreur se rattrape ici, sans message par-dessus le panneau. */}
        <div role="status">
          {removed ? (
            <p className="flex items-center justify-between gap-3 rounded-2xl bg-secondary px-4 py-1">
              <span className="min-w-0 truncate">{t("removed", { title: removed.title })}</span>
              {removed.purchasable ? (
                <button type="button" disabled={pending} className="min-h-11 shrink-0 font-bold underline underline-offset-4" onClick={() => undo(removed)}>{t("undo")}</button>
              ) : null}
            </p>
          ) : null}
        </div>

        <div className="fx-cartpanel__body" aria-busy={cart === null}>
          {cart === null ? (
            <div aria-hidden="true" className="grid gap-2.5">
              {[0, 1].map((row) => <span key={row} className="block h-28 animate-pulse rounded-[20px] bg-muted" />)}
            </div>
          ) : cart === "failed" ? (
            <div role="alert">
              <p>{errors("unexpected")}</p>
              <button type="button" className="fx-btn mt-4" onClick={() => void load()}>{t("retry")}</button>
            </div>
          ) : !cart.signedIn ? (
            <div>
              <p className="font-bold">{t("signInTitle")}</p>
              <Link href={{ pathname: "/connexion", query: { next: pathname } }} className="fx-btn mt-4">{t("signIn")}</Link>
            </div>
          ) : items.length ? (
            <CartList
              items={items}
              onRemoved={(item) => {
                setRemoved(item);
                void load();
              }}
            />
          ) : (
            <div>
              <p className="font-bold">{t("emptyTitle")}</p>
              <p className="mt-1 text-muted-foreground">{t("emptyBody")}</p>
              <Link href="/catalogue" className="fx-btn mt-4">{t("browse")}</Link>
            </div>
          )}
        </div>

        {purchasable.length ? (
          <div className="fx-cartpanel__foot">
            <p className="flex items-baseline justify-between">
              <span>{t("subtotal")}</span>
              <strong className="text-2xl">{formatPrice(subtotal, locale)}</strong>
            </p>
            <Link href="/commande" className="fx-btn fx-btn--big">{t("checkout")}</Link>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
