import { isIP } from "node:net";

// À activer en même temps que « Enable IP address forwarding » (Supabase > Authentication > Rate Limits).
// Sans la variable, sans clé secrète ou sans adresse lisible, rien ne change.
export function authForwarding(forwardedFor: string | null, env: Record<string, string | undefined> = process.env) {
  const key = env.SUPABASE_SECRET_KEY;
  const address = forwardedFor?.split(",")[0]?.trim() ?? "";
  if (env.SUPABASE_AUTH_IP_FORWARDING !== "true" || !key?.startsWith("sb_secret_") || !isIP(address)) return null;
  return { key, headers: { "sb-forwarded-for": address } };
}
