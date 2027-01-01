"use server";

import type { AuthError } from "@supabase/supabase-js";
import { getLocale } from "next-intl/server";
import { revalidatePath } from "next/cache";
import { redirect as redirectTo } from "next/navigation";
import { getPathname, redirect } from "@/i18n/navigation";
import { getSiteUrl } from "@/lib/env";
import { processAccountDeletions, processStoragePurge } from "@/lib/maintenance";
import { getViewer } from "@/lib/permissions/viewer";
import { createAdminClient } from "@/lib/supabase/admin";
import { createAuth } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import {
  failure,
  rpcFailure,
  success,
  validationFailure,
  type ActionResult,
} from "@/lib/utils/action-result";
import { safeInternalPath } from "@/lib/utils/safe-path";
import { claimProvenEmail } from "./ownership";
import {
  deleteAccountSchema,
  emailCodeSchema,
  forgotPasswordSchema,
  profileSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  verifyEmailCodeSchema,
} from "./schemas";

function authFailure(error: AuthError) {
  switch (error.code) {
    case "invalid_credentials":
      return failure("invalidCredentials");
    case "email_not_confirmed":
      return failure("emailNotConfirmed");
    case "weak_password":
      return failure("weakPassword");
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return failure("tooManyAttempts");
    default:
      console.error("Erreur d'authentification", { code: error.code, status: error.status });
      return failure("unexpected");
  }
}

async function absoluteUrl(href: string) {
  const locale = await getLocale();
  return new URL(getPathname({ href, locale }), getSiteUrl()).toString();
}

export async function signUp(input: unknown): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const locale = await getLocale();
  const auth = await createAuth();

  const { data, error } = await auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        display_name: parsed.data.displayName,
        locale,
        phone: parsed.data.phone,
        governorate_id: parsed.data.governorateId,
        city_id: parsed.data.governorateId ? parsed.data.cityId : null,
        address_line: parsed.data.addressLine,
      },
      emailRedirectTo: await absoluteUrl("/compte"),
    },
  });

  if (error) return authFailure(error);

  // Aucune vérification d'e-mail à l'inscription. Si le projet Supabase exige encore une confirmation,
  // le compte est confirmé ici puis la session est ouverte directement. L'adresse n'est pas prouvée pour
  // autant : voir ownership.ts, qui reprend la main dès que la vraie personne la prouve.
  if (!data.session && data.user) {
    await createAdminClient().auth.admin.updateUserById(data.user.id, { email_confirm: true });
    const { error: signInError } = await auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (signInError) return authFailure(signInError);
  }

  return redirect({ href: "/compte", locale });
}

// Parcourt toutes les pages : au-delà de mille comptes, la première ne suffit plus.
async function findUnconfirmedUser(accounts: ReturnType<typeof createAdminClient>, email: string) {
  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await accounts.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return null;
    const user = data.users.find((candidate) => candidate.email === email);
    if (user) return user.email_confirmed_at ? null : user.id;
    if (data.users.length < 1000) return null;
  }
  return null;
}

export async function signIn(input: unknown, next: unknown): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const auth = await createAuth();
  let { data: signedIn, error } = await auth.signInWithPassword(parsed.data);

  // La confirmation d'e-mail n'est plus exigée. Supabase ne renvoie cette erreur qu'après avoir validé
  // le mot de passe : le compte, créé avant ce choix, est confirmé puis la connexion est relancée.
  if (error?.code === "email_not_confirmed") {
    const accounts = createAdminClient();
    const userId = await findUnconfirmedUser(accounts, parsed.data.email);
    if (userId) {
      await accounts.auth.admin.updateUserById(userId, { email_confirm: true });
      ({ data: signedIn, error } = await auth.signInWithPassword(parsed.data));
    }
  }

  if (error) return authFailure(error);
  if (!signedIn.user) return failure("unexpected");

  return completeSignIn(await createClient(), signedIn.user.id, next);
}

const OAUTH_PROVIDERS = ["google", "facebook"] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

// Connexion avec un compte Google ou Facebook : Supabase renvoie l'adresse du fournisseur, qui revient
// sur /auth/callback. Sans compte FRIPE pour cette adresse, il est créé à la première connexion.
export async function signInWithProvider(provider: unknown, next: unknown): Promise<ActionResult> {
  if (!OAUTH_PROVIDERS.includes(provider as OAuthProvider)) return failure("unexpected");
  const via = provider as OAuthProvider;
  const locale = await getLocale();
  const callback = new URL("/auth/callback", getSiteUrl());
  callback.searchParams.set("next", getPathname({ href: safeInternalPath(next), locale }));
  callback.searchParams.set("via", via);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: via,
    options: {
      redirectTo: callback.toString(),
      // Google propose de choisir le compte ; Facebook reprend celui qui est ouvert.
      queryParams: via === "google" ? { prompt: "select_account" } : undefined,
    },
  });

  if (error || !data.url) {
    console.error(`Connexion ${via}`, { code: error?.code, status: error?.status });
    return failure(`${via}Unavailable`);
  }

  redirectTo(data.url);
}

// Envoie un code de connexion. Sans compte pour cette adresse, il est créé à la première connexion :
// pas de formulaire d'inscription. La réponse est la même que l'adresse soit connue ou non.
export async function requestEmailCode(input: unknown): Promise<ActionResult> {
  const parsed = emailCodeSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const locale = await getLocale();
  const auth = await createAuth();
  const { error } = await auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      shouldCreateUser: true,
      data: { locale },
      emailRedirectTo: await absoluteUrl("/compte"),
    },
  });

  // Supabase impose un délai entre deux codes pour une même adresse (une minute par défaut).
  if (error?.code === "over_email_send_rate_limit" || error?.code === "over_request_rate_limit") {
    return failure("codeTooSoon");
  }
  if (error && error.code !== "user_banned") {
    console.error("Envoi d'un code de connexion", { code: error.code, status: error.status });
    return failure("unexpected");
  }

  return success();
}

export async function verifyEmailCode(input: unknown, next: unknown): Promise<ActionResult> {
  const parsed = verifyEmailCodeSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const auth = await createAuth();
  const { data, error } = await auth.verifyOtp({
    email: parsed.data.email,
    token: parsed.data.code,
    type: "email",
  });

  if (error?.code === "over_request_rate_limit") return failure("tooManyAttempts");
  if (error || !data.user) return failure("emailCodeWrong");

  const supabase = await createClient();
  if (!(await claimProvenEmail(supabase, data.user))) {
    await supabase.auth.signOut({ scope: "local" });
    return failure("unexpected");
  }

  return completeSignIn(supabase, data.user.id, next);
}

// Fin commune des connexions : un administrateur passe toujours par le second facteur.
async function completeSignIn(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, next: unknown) {
  const destination = safeInternalPath(next);
  const { data: adminRow } = await supabase
    .from("platform_admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  // Un administrateur complète toujours sa connexion par le second facteur.
  if (adminRow) {
    return redirect({
      href: { pathname: "/verification-mfa", query: { next: destination } },
      locale: await getLocale(),
    });
  }

  return redirect({ href: destination, locale: await getLocale() });
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect({ href: "/", locale: await getLocale() });
}

export async function requestPasswordReset(input: unknown): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const auth = await createAuth();
  const { error } = await auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: await absoluteUrl("/nouveau-mot-de-passe"),
  });

  // Même réponse que le compte existe ou non, sauf limitation de débit.
  if (error?.code === "over_email_send_rate_limit" || error?.code === "over_request_rate_limit") {
    return failure("tooManyAttempts");
  }

  return success();
}

export async function updatePassword(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return failure("sessionExpired");

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return authFailure(error);

  return redirect({ href: "/compte", locale: await getLocale() });
}

// Sans mot de passe (compte ouvert avec Google, Facebook ou un code), la suppression se confirme par
// un code envoyé à l'adresse du compte, jamais à une adresse fournie par le navigateur.
export async function requestDeletionCode(): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer?.email) return failure("sessionExpired");

  const auth = await createAuth();
  const { error } = await auth.signInWithOtp({ email: viewer.email, options: { shouldCreateUser: false } });

  if (error?.code === "over_email_send_rate_limit" || error?.code === "over_request_rate_limit") return failure("codeTooSoon");
  if (error) {
    console.error("Envoi d'un code de suppression", { code: error.code, status: error.status });
    return failure("unexpected");
  }

  return success();
}

export async function deleteAccount(input: unknown): Promise<ActionResult> {
  const parsed = deleteAccountSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const viewer = await getViewer();
  if (!viewer?.email) return failure("sessionExpired");

  const auth = await createAuth();

  // Une session restée ouverte sur un téléphone prêté ne suffit pas à effacer un compte.
  if (parsed.data.code) {
    const { data, error: codeError } = await auth.verifyOtp({ email: viewer.email, token: parsed.data.code, type: "email" });
    if (codeError?.code === "over_request_rate_limit") return failure("tooManyAttempts");
    if (codeError || data.user?.id !== viewer.id) return failure("emailCodeWrong");
  } else {
    const { error: passwordError } = await auth.signInWithPassword({ email: viewer.email, password: parsed.data.password });
    if (passwordError) return authFailure(passwordError);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return rpcFailure(error);

  await Promise.all([processStoragePurge(), processAccountDeletions()]).catch(() =>
    console.error("Finalisation d'une suppression de compte"),
  );

  await supabase.auth.signOut({ scope: "local" });

  return redirect({ href: "/", locale: await getLocale() });
}

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const viewer = await getViewer();
  if (!viewer) return failure("sessionExpired");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      phone: parsed.data.phone,
      locale: parsed.data.locale,
      governorate_id: parsed.data.governorateId,
      city_id: parsed.data.governorateId ? parsed.data.cityId : null,
      address_line: parsed.data.addressLine,
    })
    .eq("id", viewer.id)
    .select("id");

  if (error) {
    if (error.message === "invalid_city") return failure("invalidInput", { cityId: "invalid_city" });
    console.error("Mise à jour du profil", { code: error.code });
    return failure("unexpected");
  }

  if (!data?.length) return failure("forbidden");

  revalidatePath("/[locale]/compte", "layout");
  return success();
}
