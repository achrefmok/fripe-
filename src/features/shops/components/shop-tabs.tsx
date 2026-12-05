"use client";

import { Clapperboard, Home, Package, Radio, ReceiptText, Store, type LucideIcon } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type PrimaryKey = "home" | "articles" | "orders" | "videos" | "live" | "shop";

// L'espace vendeur tient en six destinations au plus : l'accueil, les articles, les commandes, les
// vidéos, le Live (seulement pour une boutique autorisée) et la boutique. Sur téléphone, elles forment
// la barre du bas ; sur grand écran, une rangée en haut. Chacune ouvre au plus une rangée de sous-pages.
const PRIMARY: { key: PrimaryKey; icon: LucideIcon; paths: string[] }[] = [
  { key: "home", icon: Home, paths: [""] },
  { key: "articles", icon: Package, paths: ["/produits", "/collections", "/arrivages", "/stock", "/publication-rapide"] },
  { key: "orders", icon: ReceiptText, paths: ["/commandes", "/demandes"] },
  { key: "videos", icon: Clapperboard, paths: ["/videos"] },
  { key: "live", icon: Radio, paths: ["/lives"] },
  { key: "shop", icon: Store, paths: ["/reglages", "/messages", "/avis", "/blocages"] },
];

const SUB_PAGES = {
  articles: [
    ["myArticles", "/produits"],
    ["collections", "/collections"],
    ["arrivals", "/arrivages"],
    ["stock", "/stock"],
  ],
  orders: [
    ["orders", "/commandes"],
    ["requests", "/demandes"],
  ],
  shop: [
    ["settings", "/reglages"],
    ["messages", "/messages"],
    ["reviews", "/avis"],
    ["blocks", "/blocages"],
  ],
} as const;

// Pages de travail (créer un article, une vidéo, animer un Live, répondre à un message) : la barre du
// bas s'efface pour laisser toute la place au formulaire et à son bouton d'envoi.
const FOCUS = [/\/produits\/nouveau$/, /\/videos\/nouvelle$/, /\/lives\/[0-9a-f-]{36}$/i, /\/messages\/[0-9a-f-]{36}$/i];

type SubKey = (typeof SUB_PAGES)[keyof typeof SUB_PAGES][number][0];
export type ShopTabsLabels = Record<PrimaryKey | SubKey | "sections", string>;

export function ShopTabs({
  shopId,
  labels,
  liveAllowed,
  badges = {},
}: {
  shopId: string;
  labels: ShopTabsLabels;
  liveAllowed: boolean;
  badges?: Partial<Record<PrimaryKey, number>>;
}) {
  const pathname = usePathname();
  const base = `/vendeur/boutique/${shopId}`;
  const at = (path: string) => (path ? pathname.startsWith(`${base}${path}`) : pathname === base);
  const primary = PRIMARY.filter(({ key }) => key !== "live" || liveAllowed);
  const current = primary.find(({ paths }) => paths.some(at))?.key ?? "home";
  const subPages = current in SUB_PAGES ? SUB_PAGES[current as keyof typeof SUB_PAGES] : null;
  const focus = FOCUS.some((pattern) => pattern.test(pathname));

  return (
    <>
      <nav aria-label={labels.sections} className={cn("seller-nav", focus && "is-focus")} data-count={primary.length}>
        {primary.map(({ key, icon: Icon, paths }) => {
          const active = key === current;
          const badge = badges[key] ?? 0;
          return (
            <Link
              key={key}
              href={`${base}${paths[0]}`}
              aria-current={active ? "page" : undefined}
              className={cn("seller-nav__item", active && "is-active", key === "live" && "seller-nav__item--live")}
            >
              <span className="relative grid place-items-center">
                <Icon className="size-[22px]" strokeWidth={active ? 2.1 : 1.7} aria-hidden="true" />
                {badge > 0 ? <span className="seller-nav__badge">{badge > 99 ? "99+" : badge}</span> : null}
              </span>
              <span className="seller-nav__label">{labels[key]}</span>
            </Link>
          );
        })}
      </nav>

      {subPages ? (
        <nav aria-label={labels[current]} className="seller-subnav rail-scroll">
          {subPages.map(([key, path]) => (
            <Link key={key} href={`${base}${path}`} aria-current={at(path) ? "page" : undefined} className={cn("seller-subnav__item", at(path) && "is-active")}>
              {labels[key]}
              {key === "messages" && (badges.shop ?? 0) > 0 ? <span className="seller-subnav__dot" aria-hidden="true" /> : null}
            </Link>
          ))}
        </nav>
      ) : null}
    </>
  );
}
