import "server-only";
import { randomBytes } from "node:crypto";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

// L'inscription n'exige pas de confirmer son e-mail : n'importe qui peut donc avoir ouvert ce compte
// avec l'adresse d'un autre et son propre mot de passe. Dès que la vraie personne prouve que
// l'adresse est à elle (Google, Facebook, code ou lien reçu par e-mail), tout ce qui a été posé avant
// cette preuve perd l'accès : le mot de passe est remplacé et les autres sessions sont fermées.
// La marque vit dans app_metadata, que seul le serveur peut écrire.
export function emailIsProven(user: Pick<User, "app_metadata">) {
  return user.app_metadata?.email_proven === true;
}

// Renvoie false si l'accès n'a pas pu être assaini : l'appelant doit alors refuser la connexion.
export async function claimProvenEmail(supabase: SupabaseClient<Database>, user: User): Promise<boolean> {
  if (emailIsProven(user)) return true;

  try {
    const admin = createAdminClient();
    const mayHavePassword = !user.identities || user.identities.some((identity) => identity.provider === "email");

    if (mayHavePassword) {
      // Un second facteur posé par l'autre personne empêcherait de changer le mot de passe. Celui
      // d'un administrateur n'est jamais retiré ici : il passe par la procédure de réinitialisation.
      const { data: adminRow, error: adminError } = await admin
        .from("platform_admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (adminError) throw adminError;
      if (adminRow) return true;

      const { data: factors, error: factorsError } = await admin.auth.admin.mfa.listFactors({ userId: user.id });
      if (factorsError) throw factorsError;
      for (const factor of factors.factors) {
        const { error } = await admin.auth.admin.mfa.deleteFactor({ id: factor.id, userId: user.id });
        if (error) throw error;
      }

      // Fait avec la session de la personne : Supabase ferme toutes les autres et garde la sienne.
      const { error } = await supabase.auth.updateUser({ password: `Aa1!${randomBytes(36).toString("base64url")}` });
      if (error) throw error;
      const { error: signOutError } = await supabase.auth.signOut({ scope: "others" });
      if (signOutError) throw signOutError;
    }

    const { error } = await admin.auth.admin.updateUserById(user.id, { app_metadata: { email_proven: true } });
    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Preuve d'adresse", { name: error instanceof Error ? error.name : "inconnue" });
    return false;
  }
}
