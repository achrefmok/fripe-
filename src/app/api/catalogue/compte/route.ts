import { NextResponse, type NextRequest } from "next/server";
import { searchProducts } from "@/features/catalog/queries";
import { catalogFiltersSchema } from "@/features/catalog/schemas";

// Nombre de pièces pour les filtres en cours dans le tiroir (« شوف {N} قطعة »). Lecture seule : mêmes paramètres et
// même recherche que la page du catalogue (searchProducts, inchangée), dont on ne renvoie que le total.
export async function GET(request: NextRequest) {
  const filters = catalogFiltersSchema.parse(Object.fromEntries(request.nextUrl.searchParams));

  try {
    const { total } = await searchProducts({ ...filters, page: 1 });
    return NextResponse.json({ total }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
  } catch (error) {
    console.error("Compte du catalogue indisponible", error);
    // Le tiroir repasse sur « طبّق » : le formulaire marche sans le compte.
    return NextResponse.json({ total: null }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
