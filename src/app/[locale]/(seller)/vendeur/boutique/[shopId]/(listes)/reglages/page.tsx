import { UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { LogoUploader } from "@/features/shops/components/shop-actions";
import { EditShopForm } from "@/features/shops/components/shop-forms";
import { ShopLocationForm } from "@/features/shops/components/shop-location-form";
import { getLocations, getShop, getShopLocation, getShopLogoUrl } from "@/features/shops/queries";
import { Link } from "@/i18n/navigation";
import { requireShopAccess } from "@/lib/permissions/viewer";

export default async function ShopSettingsPage({
  params,
}: PageProps<"/[locale]/vendeur/boutique/[shopId]/reglages">) {
  const { shopId } = await params;
  const { role } = await requireShopAccess(shopId);

  const [shop, locations, t, place, where, shopT] = await Promise.all([
    getShop(shopId),
    getLocations(),
    getTranslations("seller"),
    getShopLocation(shopId),
    getTranslations("shopLocation"),
    getTranslations("sellerShop"),
  ]);

  if (!shop) {
    notFound();
  }

  const logoUrl = await getShopLogoUrl(shop.logo_path);
  const editable = role !== "staff" && shop.status !== "suspended";

  // Le compte personnel ; la page publique se rejoint depuis l'accueil.
  const links = (
    <div className="seller-links">
      <Link href="/compte" className="seller-links__item">
        <UserRound className="size-4" aria-hidden="true" />
        {shopT("myAccount")}
      </Link>
    </div>
  );

  if (!editable) {
    return (
      <div className="grid max-w-xl gap-5">
        {links}
        <p className="text-muted-foreground">{t("statusSuspendedHelp")}</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      {links}
      <h2 className="mt-6 font-display text-xl font-bold">{t("settingsTitle")}</h2>
      <div className="mt-5">
        <LogoUploader shopId={shop.id} shopName={shop.name} logoUrl={logoUrl} />
      </div>
      <div className="mt-6">
        <EditShopForm
          shopId={shop.id}
          locations={locations}
          defaults={{
            name: shop.name,
            description: shop.description ?? "",
            phone: shop.phone?.replace(/^\+216/, "") ?? "",
            governorateId: String(shop.governorate_id),
            cityId: String(shop.city_id),
          }}
        />
      </div>
      {/* Où se trouve la boutique : l'adresse et la position GPS qui guident les clients jusqu'à elle. */}
      <section className="mt-10 border-t pt-6">
        <h3 className="font-display text-lg font-bold">{where("sellerTitle")}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{where("sellerLead")}</p>
        <div className="mt-4">
          <ShopLocationForm
            shopId={shop.id}
            locations={locations}
            saved={Boolean(place)}
            defaults={{
              addressLine: place?.addressLine ?? "",
              governorateId: String(place?.governorateId ?? shop.governorate_id),
              cityId: String(place?.cityId ?? shop.city_id),
              latitude: place?.coordinates ? String(place.coordinates.latitude) : "",
              longitude: place?.coordinates ? String(place.coordinates.longitude) : "",
            }}
          />
        </div>
      </section>
    </div>
  );
}
