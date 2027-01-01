import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getSiteUrl } from "@/lib/env";
import { claimProvenEmail } from "@/features/auth/ownership";
import { createClient } from "@/lib/supabase/server";
import { nextPath } from "../next-path";

const ALLOWED_TYPES: EmailOtpType[] = ["email", "signup", "recovery", "email_change"];

// Vérification par token_hash : le lien fonctionne même ouvert dans une autre appli ou un autre
// navigateur que celui de l'inscription, cas courant sur mobile.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const destination = nextPath(searchParams.get("next"));

  if (tokenHash && type && ALLOWED_TYPES.includes(type)) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });

    // Le lien reçu prouve l'adresse : voir ownership.ts.
    if (!error && data.user && !(await claimProvenEmail(supabase, data.user))) {
      await supabase.auth.signOut({ scope: "local" });
    } else if (!error) {
      return NextResponse.redirect(new URL(destination, getSiteUrl()));
    }
  }

  const invalid = destination.startsWith("/fr") ? "/fr/lien-invalide" : "/lien-invalide";
  return NextResponse.redirect(new URL(invalid, getSiteUrl()));
}
