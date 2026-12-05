import { Clapperboard, Video } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { listOfferableProducts } from "@/features/catalog/queries";
import { VideoRow } from "@/features/walk/components/video-row";
import { VideoUploader } from "@/features/walk/components/video-uploader";
import { listShopVideos } from "@/features/walk/queries";
import { getShop } from "@/features/shops/queries";
import { requireShopAccess } from "@/lib/permissions/viewer";
import { formatPrice } from "@/lib/utils/price";

export default async function ShopVideosPage({
  params,
}: PageProps<"/[locale]/vendeur/boutique/[shopId]/videos">) {
  const { shopId } = await params;
  await requireShopAccess(shopId);

  const [videos, products, shop, t, studio, shopT, locale] = await Promise.all([
    listShopVideos(shopId),
    listOfferableProducts(shopId),
    getShop(shopId),
    getTranslations("walk"),
    getTranslations("studio"),
    getTranslations("sellerShop"),
    getLocale(),
  ]);

  const options = products.map((product) => ({
    id: product.id,
    label: `${product.title} · ${product.price_millimes ? formatPrice(product.price_millimes, locale) : ""}`,
  }));

  return (
    <div className="grid max-w-2xl gap-6">
      <div>
        <h2 className="font-display text-2xl font-bold">{shopT("myVideos")}</h2>
        <p className="mt-1 text-muted-foreground">{t("sellerLead")}</p>
      </div>

      {shop?.status === "approved" ? (
        <div className="grid gap-5">
          <Button asChild size="lg" className="h-16 justify-start text-lg">
            <Link href={`/vendeur/boutique/${shopId}/videos/nouvelle`}>
              <Video className="size-6" aria-hidden="true" />
              {studio("create")}
            </Link>
          </Button>
          <details className="border-t pt-4">
            <summary className="cursor-pointer text-sm font-semibold">{studio("importInstead")}</summary>
            <div className="mt-3">
              <VideoUploader shopId={shopId} />
            </div>
          </details>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t("shopNotApproved")}</p>
      )}

      {videos.length ? (
        <section aria-labelledby="videos-publiees">
        <h3 id="videos-publiees" className="luxe-kicker">{shopT("videosList", { count: videos.length })}</h3>
        <ul className="mt-2 divide-y border-y">
          {videos.map((video) => (
            <VideoRow key={video.id} shopId={shopId} video={video} products={options} />
          ))}
        </ul>
        </section>
      ) : (
        <div className="seller-empty">
          <Clapperboard className="size-7" aria-hidden="true" />
          <p>{shopT("videosEmpty")}</p>
        </div>
      )}
    </div>
  );
}
