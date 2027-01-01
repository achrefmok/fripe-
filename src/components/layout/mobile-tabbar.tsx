"use client";

import { House, Plus, Shirt, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useBadges } from "@/hooks/use-badges";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { HeartHanger } from "./heart-hanger";
import { activePlace } from "./sections";

const ITEMS = [
  { key: "home", href: "/", icon: House },
  { key: "articles", href: "/catalogue", icon: Shirt },
  { key: "sell", href: "/vendre", icon: Plus },
  { key: "favorites", href: "/compte/favoris", icon: HeartHanger },
  { key: "me", href: "/compte", icon: UserRound },
] as const;

type ItemKey = (typeof ITEMS)[number]["key"];

function activeItem(pathname: string): ItemKey | null {
  const place = activePlace(pathname);
  if (!place) return null;
  if (place.tab === "home" || place.tab === "favorites") return place.tab;
  if (place.section === "buy") return "articles";
  return place.section === "sell" || place.section === "me" ? place.section : null;
}

// La barre du bas : cinq gestes connus, une icône et un mot chacun.
export function MobileTabbar() {
  const t = useTranslations("nav");
  const active = activeItem(usePathname());
  const badges = useBadges();

  return (
    <nav aria-label={t("mainLabel")} className="luxe-tabbar md:hidden">
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ key, href, icon: Icon }) => (
          <li key={key}>
            <Link href={href} aria-current={active === key ? "true" : undefined} className={cn("luxe-tab", active === key && "is-active")}>
              <span className={cn("luxe-tab__icon", key === "sell" && "luxe-tab__icon--sell")}>
                <Icon className="size-[22px]" strokeWidth={active === key ? 2.4 : 1.9}/>
                {key === "me" && badges > 0 ? (
                  <span data-testid="account-badge" className="absolute -end-1 -top-0.5 size-2.5 rounded-full bg-harissa" />
                ) : null}
              </span>
              {t(`bar.${key}`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
