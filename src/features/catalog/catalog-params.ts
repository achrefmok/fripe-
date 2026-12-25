import type { CatalogFilters } from "./schemas";

type Patch = Partial<Record<Exclude<keyof CatalogFilters, "page">, string | null | undefined>>;

// Les paramètres d'adresse du catalogue pour un lien (tri, pastille retirée, « امسح الكل ») : les mêmes noms et les
// mêmes valeurs que le formulaire, sans la page (on repart de la première), et sans les valeurs vides.
export function catalogQuery(filters: CatalogFilters, patch: Patch = {}): Record<string, string> {
  const merged: Record<string, unknown> = { ...filters, ...patch };
  delete merged.page;
  return Object.fromEntries(
    Object.entries(merged)
      .filter(([, value]) => value !== undefined && value !== null && value !== "")
      .map(([key, value]) => [key, String(value)]),
  );
}

// Les filtres du tiroir (ceux que compte le badge du bouton « الفلاتر »).
export const DRAWER_FILTERS = ["taille", "prixMin", "prixMax", "etat", "marque", "pour"] as const;

// Les tailles proposées en pastilles carrées ; toute autre taille reste possible dans le champ libre.
export const SIZE_CHOICES = ["XS", "S", "M", "L", "XL", "XXL", "38", "40", "42", "44"] as const;
