import { ArrowRight, Radio } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import { LiveForm } from "@/features/live/components/live-form";
import { LiveBadge } from "@/features/live/components/live-parts";
import { LiveWithdrawButton } from "@/features/live/components/live-withdraw";
import { canShopLive, listLiveCandidates, listShopLives } from "@/features/live/queries";
import { getShop } from "@/features/shops/queries";
import { Link } from "@/i18n/navigation";
import { requireShopAccess } from "@/lib/permissions/viewer";
import { formatDateTime } from "@/lib/utils/format";

// « Lives » : programmer un direct, retrouver ceux qui arrivent, relire le bilan de ceux qui sont passés.
export default async function ShopLivesPage({ params }: PageProps<"/[locale]/vendeur/boutique/[shopId]/lives">) {
  const { shopId } = await params;
  const { role } = await requireShopAccess(shopId);

  const [shop, lives, liveAllowed, t, locale] = await Promise.all([
    getShop(shopId),
    listShopLives(shopId),
    canShopLive(shopId),
    getTranslations("live"),
    getLocale(),
  ]);

  if (!shop) notFound();

  // L'accès au Live est accordé par l'administration ; il est relu ici à chaque visite, et la base le
  // vérifie de nouveau à chaque action. Sans accès : ni formulaire, ni studio, seulement les bilans.
  const canManage = liveAllowed && role !== "staff" && shop.status === "approved";
  const candidates = canManage ? await listLiveCandidates(shopId) : [];
  const base = `/vendeur/boutique/${shopId}/lives`;

  return (
    <div className="seller-dash">
      <div>
        <h2 className="font-display text-[clamp(26px,3.4vw,34px)] font-normal">{t("sellerTitle")}</h2>
        <p className="mt-1 max-w-xl text-muted-foreground">{t("sellerLead")}</p>
      </div>

      {shop.status !== "approved" ? (
        <p className="seller-note">{t("shopNotApproved")}</p>
      ) : !liveAllowed ? (
        <div className="seller-empty">
          <Radio className="size-7" aria-hidden="true" />
          <p className="font-medium">{t("notAllowedTitle")}</p>
          <p>{t("notAllowedBody")}</p>
        </div>
      ) : null}

      {canManage ? (
        <details className="studio__edit live-create" open={!lives.length}>
          <summary>
            <Radio className="size-5" aria-hidden="true" />
            {t("createLive")}
          </summary>
          <div className="pt-4">
            <LiveForm shopId={shopId} candidates={candidates} />
          </div>
        </details>
      ) : null}

      <section aria-labelledby="mes-lives">
        <h3 id="mes-lives" className="luxe-kicker">{t("myLives")}</h3>
        {lives.length ? (
          <ul className="seller-orders mt-2">
            {lives.map((live) => (
              <li key={live.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="relative h-[72px] w-[54px] shrink-0 overflow-hidden rounded-xl bg-cream">
                  {live.coverUrl ? <Image src={live.coverUrl} alt="" fill sizes="54px" className="object-cover" /> : null}
                </span>
                <span className="flex min-w-0 flex-[1_1_180px] flex-col gap-0.5">
                  <span className="truncate font-medium" dir="auto">{live.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {live.status === "live"
                      ? null
                      : live.status === "scheduled"
                        ? live.scheduledAt
                          ? t("scheduledFor", { date: formatDateTime(live.scheduledAt, locale) })
                          : t("noDate")
                        : live.status === "ended"
                          ? t("ended")
                          : t("cancelled")}
                    {live.status === "live" ? null : " · "}
                    {t("pieces", { count: live.products.length })}
                  </span>
                  {live.status === "live" ? <LiveBadge label={t("liveNow")} /> : null}
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {role !== "staff" && live.status !== "live" ? <LiveWithdrawButton shopId={shopId} liveId={live.id} title={live.title} /> : null}
                  {liveAllowed || live.status === "ended" || live.status === "cancelled" ? (
                    <Link href={`${base}/${live.id}`} className="studio__open">
                      {live.status === "ended" || live.status === "cancelled" ? t("seeReplay") : t("openStudio")}
                      <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                    </Link>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">{liveAllowed ? t("noLives") : t("noLivesYet")}</p>
        )}
      </section>
    </div>
  );
}
