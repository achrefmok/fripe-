"use client";

import { Heart, Info, Share2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleFavorite } from "@/features/catalog/actions";
import { addToCart } from "@/features/orders/actions";
import { cancelReservation, reserveProduct } from "@/features/reservations/actions";
import { Link, useRouter } from "@/i18n/navigation";
import type { ActionResult } from "@/lib/utils/action-result";
import { formatDateTime, formatDuration } from "@/lib/utils/format";

type ProductActionsProps = {
  productId: string;
  title: string;
  status: "available" | "reserved" | "sold";
  signedIn: boolean;
  isFavorite: boolean;
  inCart: boolean;
  reservation: { id: string; expires_at: string } | null;
  ttlMinutes: number;
};

export function ProductActions({
  productId,
  title,
  status,
  signedIn,
  isFavorite,
  inCart,
  reservation,
  ttlMinutes,
}: ProductActionsProps) {
  const t = useTranslations("product");
  const errors = useTranslations("errors");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [favorite, setFavorite] = useState(isFavorite);
  const [holdInfo, setHoldInfo] = useState(false);
  const holdHintId = useId();

  const signInHref = {
    pathname: "/connexion",
    query: { next: `/produit/${productId}` },
  };

  function run(action: () => Promise<ActionResult>, onDone: () => void) {
    startTransition(async () => {
      const result = await action();

      if (result.ok) {
        onDone();
      } else if (result.error === "sessionExpired") {
        router.push(signInHref);
      } else {
        toast.error(errors.has(result.error) ? errors(result.error) : errors("unexpected"));
        router.refresh();
      }
    });
  }

  function share() {
    const url = window.location.href;

    if (navigator.share) {
      navigator.share({ title, url }).catch(() => undefined);
    } else {
      navigator.clipboard.writeText(url).then(() => toast.success(t("linkCopied")));
    }
  }

  const favoriteButton = (
    <Button
      variant="outline"
      size="icon"
      className="size-12 shrink-0"
      disabled={pending}
      aria-pressed={favorite}
      aria-label={favorite ? t("unfavorite") : t("favorite")}
      onClick={() =>
        run(
          async () => {
            const result = await toggleFavorite(productId);
            if (result.ok) setFavorite(result.data.favorite);
            return result.ok ? { ok: true, data: undefined } : result;
          },
          () => undefined,
        )
      }
    >
      <Heart className={favorite ? "fill-harissa text-harissa" : ""} aria-hidden="true" />
    </Button>
  );

  const buyable = status === "available" || Boolean(reservation);

  return (
    <div className="grid gap-3">
      {reservation ? (
        <div className="bg-secondary px-4 py-3 text-sm">
          <p className="font-semibold">
            {t("reservedByYou", { time: formatDateTime(reservation.expires_at, locale) })}
          </p>
          <button
            type="button"
            disabled={pending}
            className="mt-1 font-medium underline underline-offset-4"
            onClick={() =>
              run(
                () => cancelReservation(reservation.id),
                () => {
                  toast.success(t("reservationCancelled"));
                  router.refresh();
                },
              )
            }
          >
            {t("cancelReservation")}
          </button>
        </div>
      ) : null}

      {status === "sold" ? (
        <div className="bg-secondary px-4 py-3">
          <p className="font-semibold">{t("soldTitle")}</p>
          <p className="text-sm text-muted-foreground">{t("soldBody")}</p>
        </div>
      ) : null}

      {status === "reserved" && !reservation ? (
        <div className="bg-secondary px-4 py-3">
          <p className="font-semibold">{t("reservedTitle")}</p>
          <p className="text-sm text-muted-foreground">{t("reservedBody")}</p>
        </div>
      ) : null}

      {buyable && !signedIn ? (
        <Button asChild size="lg" className="h-auto min-h-12 whitespace-normal text-center">
          <Link href={signInHref}>{t("signInToAct")}</Link>
        </Button>
      ) : null}

      {buyable && signedIn ? (
        <>
          {/* Une seule action principale : اشري. Le favori se réduit à une icône à côté. */}
          <div className="flex gap-2">
            <Button
              size="lg"
              className="h-12 flex-1 text-base"
              disabled={pending}
              onClick={() =>
                run(
                  () => addToCart(productId),
                  () => router.push("/commande"),
                )
              }
            >
              {t("buy")}
            </Button>
            {favoriteButton}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {reservation ? null : (
              <div className="relative flex">
                <Button
                  variant="outline"
                  className="h-11 flex-1 pe-11"
                  disabled={pending}
                  aria-describedby={holdHintId}
                  onClick={() =>
                    run(
                      () => reserveProduct(productId),
                      () => {
                        toast.success(t("reservationDone"));
                        router.refresh();
                      },
                    )
                  }
                >
                  {ttlMinutes === 120 ? t("reserveTwoHours") : t("reserve")}
                </Button>
                <button
                  type="button"
                  className="lx-hold-info"
                  aria-label={t("reserveHint", { duration: formatDuration(ttlMinutes, locale) })}
                  aria-expanded={holdInfo}
                  aria-controls={holdHintId}
                  onClick={() => setHoldInfo((value) => !value)}
                >
                  <Info className="size-4" aria-hidden="true" />
                </button>
                <p id={holdHintId} role="tooltip" className="lx-hold-tip" data-open={holdInfo ? "" : undefined}>
                  {t("reserveHint", { duration: formatDuration(ttlMinutes, locale) })}
                </p>
              </div>
            )}
            {inCart ? (
              <Button asChild variant="outline" className={reservation ? "col-span-2 h-11" : "h-11"}>
                <Link href="/panier">{t("goToCart")}</Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                className={reservation ? "col-span-2 h-11" : "h-11"}
                disabled={pending}
                onClick={() =>
                  run(
                    () => addToCart(productId),
                    () => {
                      toast.success(t("addedToCart"));
                      router.refresh();
                    },
                  )
                }
              >
                {t("addToCart")}
              </Button>
            )}
          </div>
        </>
      ) : null}

      <div className="flex gap-1">
        {signedIn && !buyable ? favoriteButton : null}
        <Button variant="ghost" className="h-11" onClick={share}>
          <Share2 />
          {t("share")}
        </Button>
      </div>
    </div>
  );
}
