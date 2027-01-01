import type { ReactNode } from "react";
import { useLocale } from "next-intl";
import { FitLine } from "@/features/fit/components/fit-line";
import type { FitFamily } from "@/features/fit/size";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils/price";
import { CutPhoto } from "./cut-photo";

// Le carreau d'une pièce, le même partout : le vêtement sur un aplat, le prix en grand, le titre, la
// taille (« À ta taille » quand elle convient) et la personne ou la boutique qui vend.
export function PieceTile({
  href,
  title,
  priceMillimes,
  imageUrl,
  noPhoto,
  size = null,
  family = null,
  gender = null,
  detail = null,
  seller,
  badge = null,
  heart = null,
  eager = false,
  sizes = "(min-width: 1280px) 17vw, (min-width: 960px) 25vw, (min-width: 640px) 33vw, 50vw",
  className,
}: {
  href: string;
  title: string;
  priceMillimes: number;
  imageUrl: string | null;
  noPhoto: string;
  size?: string | null;
  family?: FitFamily | null;
  gender?: string | null;
  detail?: string | null;
  seller: string;
  badge?: string | null;
  heart?: ReactNode;
  eager?: boolean;
  sizes?: string;
  className?: string;
}) {
  const locale = useLocale();

  return (
    <article className={cn("luxe-card", className)}>
      <Link prefetch={false} href={href} className="luxe-card__media">
        {imageUrl ? (
          <CutPhoto src={imageUrl} alt={title} sizes={sizes} eager={eager} />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-muted-foreground">{noPhoto}</span>
        )}
        {badge ? <span className="luxe-card__badge">{badge}</span> : null}
      </Link>
      {heart ? <span className="absolute end-1 top-1">{heart}</span> : null}
      <Link prefetch={false} href={href} tabIndex={-1} className="luxe-card__text">
        <span className="luxe-card__price">{formatPrice(priceMillimes, locale)}</span>
        <h3 className="luxe-card__title" dir="auto">{title}</h3>
        <FitLine size={size} family={family} gender={gender} detail={detail} />
        <span className="luxe-card__seller block truncate" dir="auto">{seller}</span>
      </Link>
    </article>
  );
}
