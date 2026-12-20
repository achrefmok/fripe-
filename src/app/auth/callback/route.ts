import { NextResponse, type NextRequest } from "next/server";
import { getSiteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { nextPath } from "../next-path";

// Retour de Google ou de Facebook : le code est échangé contre une session (PKCE, vérificateur gardé en cookie).
// Comme pour les autres connexions, un administrateur passe ensuite par son second facteur.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const destination = nextPath(searchParams.get("next"));
  const prefix = destination.startsWith("/fr") ? "/fr" : "";
  // Le fournisseur, pour le message d'échec ; Google par défaut (liens d'avant Facebook).
  const via = searchParams.get("via") === "facebook" ? "facebook" : "google";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const { data: adminRow } = await supabase
        .from("platform_admins")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      const target = adminRow
        ? `${prefix}/verification-mfa?next=${encodeURIComponent(destination)}`
        : destination;
      return NextResponse.redirect(new URL(target, getSiteUrl()));
    }

    console.error(`Connexion ${via}`, { code: error?.code, status: error?.status });
  }

  return NextResponse.redirect(new URL(`${prefix}/connexion?erreur=${via}`, getSiteUrl()));
}
