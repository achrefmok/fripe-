import { NextResponse } from "next/server";
import { getCart } from "@/features/orders/queries";
import { getViewer } from "@/lib/permissions/viewer";

// Le contenu du panier pour le panneau de l'en-tête : personnel, donc jamais mis en cache.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  const viewer = await getViewer();
  if (!viewer || viewer.status !== "active") return NextResponse.json({ signedIn: false, items: [] }, { headers });

  try {
    return NextResponse.json({ signedIn: true, items: await getCart(viewer.id) }, { headers });
  } catch (error) {
    console.error("Panier indisponible", error);
    return NextResponse.json({ error: "unexpected" }, { status: 500, headers });
  }
}
