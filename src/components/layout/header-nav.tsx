"use client";

import { ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useState } from "react";
import { setCartPanel, useCartPanel } from "@/features/orders/cart-panel-store";
import { useCartCount } from "@/hooks/use-badges";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { activePlace } from "./sections";

const LINKS = [
  { key: "pieces", href: "/catalogue" },
  { key: "shops", href: "/boutiques" },
  { key: "dressings", href: "/vide-dressing" },
  { key: "objects", href: "/marketplace" },
] as const;

const SECTIONS = [
  { key: "bales", href: "/lives" },
  { key: "cabin", href: "/tenues/nouvelle" },
] as const;

// Le menu de l'en-tête, sur grand écran : une seule ligne, six mots. Sur téléphone, la recherche et la
// barre du bas suffisent.
export function HeaderNav({ label }: { label: string }) {
  const t = useTranslations("nav");
  const place = activePlace(usePathname());

  return (
    <nav aria-label={label} className="luxe-nav max-md:hidden">
      {LINKS.map((link) => (
        <Link key={link.key} href={link.href} aria-current={place?.tab === link.key ? "true" : undefined} className="luxe-nav__link">
          {t(`tabs.${link.key}`)}
        </Link>
      ))}
      {SECTIONS.map((link) => (
        <Link key={link.key} href={link.href} aria-current={place?.section === link.key ? "true" : undefined} className="luxe-nav__link">
          {t(`sections.${link.key}`)}
        </Link>
      ))}
    </nav>
  );
}

// « Vendre » et « Compte », sur grand écran : sur téléphone, ils sont dans la barre du bas.
export function MineNav({ label }: { label: string }) {
  const t = useTranslations("nav");
  const section = activePlace(usePathname())?.section;

  return (
    <nav aria-label={label} className="luxe-nav max-md:hidden">
      {(["sell", "me"] as const).map((key) => (
        <Link
          key={key}
          href={key === "sell" ? "/vendre" : "/compte"}
          aria-current={section === key ? "true" : undefined}
          className={cn("luxe-nav__link", key === "sell" && "luxe-nav__link--sell")}
        >
          {t(`sections.${key}`)}
        </Link>
      ))}
    </nav>
  );
}

// Chargé à la première ouverture seulement : les pages publiques n'en portent pas le poids.
const CartPanel = dynamic(() => import("@/features/orders/components/cart-panel"), { ssr: false });

// « Panier 2 » : ouvre le panier dans un panneau, sans quitter la page. Sans JavaScript, ou ouvert dans un
// nouvel onglet, c'est le lien vers la page Panier.
export function CartLink() {
  const t = useTranslations("nav");
  const count = useCartCount();
  const open = useCartPanel();
  const pathname = usePathname();
  const [used, setUsed] = useState(false);
  if (open && !used) setUsed(true);

  return (
    <>
    <Link
      href="/panier"
      prefetch={false}
      className="fx-cart"
      onClick={(event) => {
        if (pathname === "/panier" || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        setCartPanel(true);
      }}
    >
      <ShoppingBag className="size-[22px]" strokeWidth={1.9} aria-hidden="true" />
      <span className="max-lg:sr-only">{t("cart")}</span> <span className={cn("fx-cart__count tabular-nums", !count && "sr-only")}>{count}</span>
    </Link>
    {used ? <CartPanel /> : null}
    </>
  );
}
