"use client";

import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type NavLink = { href: string; label: string };
export type HeaderNavItem = NavLink | { label: string; children: NavLink[] };

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Les rubriques de l'en-tête : la rubrique courante est soulignée d'or. Un groupe (Vidéo)
// s'ouvre en menu et reste souligné quand l'une de ses pages est ouverte.
export function HeaderNav({ label, items }: { label: string; items: HeaderNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="luxe-nav max-md:hidden">
      {items.map((item) => {
        if ("children" in item) {
          const active = item.children.some((child) => isActive(pathname, child.href));
          return (
            <DropdownMenu key={item.label}>
              <DropdownMenuTrigger className={cn("luxe-nav__link", active && "is-active")}>
                {item.label}
                <ChevronDown className="size-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {item.children.map((child) => (
                  <DropdownMenuItem key={child.href} asChild className="min-h-11 text-[15px]">
                    <Link href={child.href} aria-current={isActive(pathname, child.href) ? "page" : undefined}>
                      {child.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        }

        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn("luxe-nav__link", active && "is-active")}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
