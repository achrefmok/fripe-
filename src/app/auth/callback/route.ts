import { NextResponse, type NextRequest } from "next/server";
import { getSiteUrl } from "@/lib/env";
import { claimProvenEmail } from "@/features/auth/ownership";
import { createAuth } from "@/lib/supabase/auth";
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
    const { data, error } = await (await createAuth()).exchangeCodeForSession(code);
    const supabase = await createClient();

    // Google ou Facebook prouve l'adresse : un mot de passe posé par quelqu'un d'autre ne vaut plus.
    if (!error && data.user && !(await claimProvenEmail(supabase, data.user))) {
      await supabase.auth.signOut({ scope: "local" });
      return NextResponse.redirect(new URL(`${prefix}/connexion?erreur=${via}`, getSiteUrl()));
    }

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
