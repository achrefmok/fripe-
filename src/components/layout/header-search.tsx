"use client";

import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { rememberSearch, SearchSuggest } from "@/features/catalog/components/search-suggest";
import { getPathname, Link, usePathname } from "@/i18n/navigation";
import { activeCategory, SCOPES, searchScope } from "./categories";
import { CategoryGrid } from "./category-grid";

// La recherche de l'en-tête, la même sur toutes les pages : où chercher (« Articles »), le texte, et,
// dès qu'on la touche, les catégories en images. Sans JavaScript, un simple formulaire.
export function HeaderSearch() {
  return (
    <Suspense fallback={<SearchForm params={null} />}>
      <CurrentSearch />
    </Suspense>
  );
}

function CurrentSearch() {
  return <SearchForm params={useSearchParams()} />;
}

function SearchForm({ params }: { params: { get(name: string): string | null } | null }) {
  const home = useTranslations("home");
  const nav = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const scope = searchScope(pathname);
  const category = params ? activeCategory(pathname, params) : undefined;
  const query = scope.href === pathname ? (params?.get("q") ?? "") : "";

  return (
    <form
      action={getPathname({ href: scope.href, locale })}
      role="search"
      aria-label={home("searchLabel")}
      className="pop-header__search"
      onSubmit={(event) => rememberSearch(String(new FormData(event.currentTarget).get("q") ?? ""))}
    >
      {category ? Object.entries(category.query).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />) : null}
      <SearchSuggest
        key={`${pathname}?${params?.toString() ?? ""}`}
        defaultValue={query}
        placeholder={category ? nav("searchIn", { category: nav(`categories.${category.key}`) }) : nav(`searchHint.${scope.key}`)}
        label={home("searchLabel")}
        suggest={scope.key === "articles"}
        scope={nav(`scopes.${scope.key}`)}
        panel={
          <>
            <nav aria-label={nav("scopeLabel")} className="fx-scopes">
              {SCOPES.map((entry) => (
                <Link key={entry.key} prefetch={false} href={entry.href} aria-current={entry.key === scope.key ? "true" : undefined} className="fx-chip">
                  {nav(`scopes.${entry.key}`)}
                </Link>
              ))}
            </nav>
            <nav aria-label={nav("categoriesLabel")}>
              <p className="fx-searchpanel__title" aria-hidden="true">{nav("categoriesLabel")}</p>
              <CategoryGrid active={category?.key} />
            </nav>
          </>
        }
      />
      <button type="submit" aria-label={nav("searchGo")} className="fx-searchgo">
        <Search className="size-5" aria-hidden="true" />
      </button>
    </form>
  );
}
