import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { getPublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { authForwarding } from "@/lib/supabase/forwarding";
import type { Database } from "@/types/database";

// Authentification seulement (connexion, inscription, codes). Supabase limite les essais par adresse
// IP ; vues de Supabase, toutes nos connexions viennent du même serveur. On lui transmet donc
// l'adresse du visiteur, ce qui exige la clé secrète : seul `.auth` est rendu, jamais l'accès aux données.
export async function createAuth() {
  const forwarding = authForwarding((await headers()).get("x-forwarded-for"));
  if (!forwarding) return (await createClient()).auth;

  const cookieStore = await cookies();
  return createServerClient<Database>(getPublicEnv().url, forwarding.key, {
    global: { headers: forwarding.headers },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  }).auth;
}
