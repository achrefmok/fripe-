import { ArrowLeft, Images } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ProductForm } from "@/features/catalog/components/product-form";
import { getCategories, getShopBrands } from "@/features/catalog/queries";
import { getCategoryAttributes } from "@/features/marketplace/queries";
import { Link } from "@/i18n/navigation";
import { requireShopAccess } from "@/lib/permissions/viewer";

export default async function NewProductPage({
  params,
}: PageProps<"/[locale]/vendeur/boutique/[shopId]/produits/nouveau">) {
  const { shopId } = await params;
  await requireShopAccess(shopId);

  const [categories, brands, t, p] = await Promise.all([
    getCategories("all"),
    getShopBrands(shopId),
    getTranslations("sellerShop"),
    getTranslations("productForm"),
  ]);
  const attributes = await getCategoryAttributes(categories.map((category) => category.id));
  const base = `/vendeur/boutique/${shopId}`;

  return (
    <div className="max-w-2xl">
      <Link href={`${base}/produits`} className="vd-back">
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        {t("navMyArticles")}
      </Link>
      <h2 className="mt-2 font-display text-2xl font-bold">{t("addArticle")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{p("lead")}</p>
      <Link href={`${base}/publication-rapide`} className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-goldink underline underline-offset-4">
        <Images className="size-4" aria-hidden="true" />
        {t("quickInstead")}
      </Link>
      <div className="mt-5">
        <ProductForm shopId={shopId} categories={categories} attributes={attributes} shopBrands={brands} />
      </div>
    </div>
  );
}
