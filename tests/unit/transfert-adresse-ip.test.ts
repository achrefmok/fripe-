import { describe, expect, it } from "vitest";
import { authForwarding } from "@/lib/supabase/forwarding";

const env = { SUPABASE_AUTH_IP_FORWARDING: "true", SUPABASE_SECRET_KEY: "sb_secret_test" };

describe("transfert de l'adresse IP à Supabase Auth", () => {
  it("transmet la première adresse, avec la clé secrète", () => {
    expect(authForwarding("203.0.113.7, 10.0.0.1", env)).toEqual({
      key: "sb_secret_test",
      headers: { "sb-forwarded-for": "203.0.113.7" },
    });
    expect(authForwarding("2001:db8::1", env)?.headers["sb-forwarded-for"]).toBe("2001:db8::1");
  });

  it("ne change rien sans la variable, sans clé secrète ou sans adresse valable", () => {
    expect(authForwarding("203.0.113.7", { ...env, SUPABASE_AUTH_IP_FORWARDING: undefined })).toBeNull();
    expect(authForwarding("203.0.113.7", { ...env, SUPABASE_SECRET_KEY: "eyJ-ancienne-cle" })).toBeNull();
    expect(authForwarding("inconnue", env)).toBeNull();
    expect(authForwarding(null, env)).toBeNull();
  });
});
