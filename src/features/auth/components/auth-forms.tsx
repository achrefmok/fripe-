"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { forwardRef, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  requestPasswordReset,
  signIn,
  signInWithGoogle,
  signUp,
  updatePassword,
} from "@/features/auth/actions";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/features/auth/schemas";
import { AddressFields } from "@/features/auth/components/address-fields";
import type { LocationOption } from "@/features/shops/queries";
import { useFormAction } from "@/hooks/use-form-action";
import { Link } from "@/i18n/navigation";

// Le mot de passe avec son œil : on peut vérifier ce qu'on a tapé avant d'envoyer.
const PasswordInput = forwardRef<HTMLInputElement, Omit<React.ComponentProps<"input">, "type">>(function PasswordInput(props, ref) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);

  return (
    <div className="lx-password">
      <Input ref={ref} type={visible ? "text" : "password"} {...props} />
      <button
        type="button"
        className="lx-password__toggle"
        aria-label={visible ? t("hidePassword") : t("showPassword")}
        aria-pressed={visible}
        aria-controls={props.id}
        onClick={() => setVisible((value) => !value)}
      >
        {visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
      </button>
    </div>
  );
});

export function SignInForm({ next, googleError = false }: { next?: string; googleError?: boolean }) {
  const t = useTranslations("auth");

  return (
    <div className="grid gap-5">
      <GoogleButton next={next} initialError={googleError ? "googleUnavailable" : null} />
      <p className="auth-or">{t("or")}</p>
      <PasswordSignInForm next={next} />
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

// « Continuer avec Google » : ouvre le choix du compte Google, revient connecté.
export function GoogleButton({ next, initialError = null }: { next?: string; initialError?: string | null }) {
  const t = useTranslations("auth");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(initialError);

  return (
    <div className="grid gap-2">
      <Button
        type="button"
        size="lg"
        variant="outline"
        disabled={pending}
        className="w-full gap-3 bg-background"
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await signInWithGoogle(next);
            if (result && !result.ok) setError(result.error);
          });
        }}
      >
        <GoogleMark />
        {t("google")}
      </Button>
      <FormError error={error} />
    </div>
  );
}

function PasswordSignInForm({ next }: { next?: string }) {
  const t = useTranslations("auth");
  const form = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const { submit, pending, error } = useFormAction(form, (values) => signIn(values, next));
  const { errors } = form.formState;

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <Field id="email" label={t("email")} error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          {...form.register("email")}
        />
      </Field>
      <Field id="password" label={t("password")} error={errors.password?.message}>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          {...form.register("password")}
        />
      </Field>
      <FormError error={error} />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {t("signIn")}
      </Button>
      <div className="grid gap-1 text-sm">
        <Link href="/mot-de-passe-oublie" className="font-medium underline underline-offset-4">
          {t("forgot")}
        </Link>
        <p className="text-muted-foreground">
          {t("noAccount")}{" "}
          <Link href="/inscription" className="font-semibold text-foreground underline underline-offset-4">
            {t("signUp")}
          </Link>
        </p>
      </div>
    </form>
  );
}

export function SignUpForm({ locations }: { locations: LocationOption[] }) {
  const t = useTranslations("auth");
  const form = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { displayName: "", email: "", password: "", phone: "", governorateId: "", cityId: "", addressLine: "" },
  });
  const { submit, pending, error } = useFormAction(form, signUp);
  const { errors } = form.formState;
  const governorateId = String(useWatch({ control: form.control, name: "governorateId" }) ?? "");

  return (
    <div className="grid gap-5">
      <GoogleButton />
      <p className="auth-or">{t("or")}</p>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <Field id="displayName" label={t("displayName")} error={errors.displayName?.message}>
          <Input
            id="displayName"
            autoComplete="name"
            aria-invalid={Boolean(errors.displayName)}
            {...form.register("displayName")}
          />
        </Field>
        <Field id="email" label={t("email")} error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...form.register("email")}
          />
        </Field>
        <Field
          id="password"
          label={t("password")}
          hint={t("passwordHint")}
          error={errors.password?.message}
        >
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...form.register("password")}
          />
        </Field>
        <Field id="phone" label={t("phone")} hint={t("phoneHint")} error={errors.phone?.message}>
          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            dir="ltr"
            autoComplete="tel-national"
            placeholder="22 123 456"
            aria-invalid={Boolean(errors.phone)}
            className="text-start"
            {...form.register("phone")}
          />
        </Field>
        <AddressFields
          locations={locations}
          governorateId={governorateId}
          register={form.register}
          setValue={form.setValue}
          errors={errors}
        />
        <p className="text-sm text-muted-foreground">
          {t.rich("signUpTerms", {
            terms: (chunks) => <Link href="/cgu" prefetch={false} className="underline underline-offset-2">{chunks}</Link>,
            privacy: (chunks) => <Link href="/confidentialite" prefetch={false} className="underline underline-offset-2">{chunks}</Link>,
          })}
        </p>
        <FormError error={error} />
        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {t("signUp")}
        </Button>
        <p className="text-sm text-muted-foreground">
          {t("hasAccount")}{" "}
          <Link href="/connexion" className="font-semibold text-foreground underline underline-offset-4">
            {t("signIn")}
          </Link>
        </p>
      </form>
    </div>
  );
}

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const [sent, setSent] = useState(false);
  const form = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const { submit, pending, error } = useFormAction(form, requestPasswordReset, () => setSent(true));
  const { errors } = form.formState;

  if (sent) {
    return (
      <p role="status" className="leading-relaxed font-medium">
        {t("forgotSent")}
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <Field id="email" label={t("email")} error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          {...form.register("email")}
        />
      </Field>
      <FormError error={error} />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {t("forgotSubmit")}
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const form = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "" },
  });
  const { submit, pending, error } = useFormAction(form, updatePassword);
  const { errors } = form.formState;

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <Field
        id="password"
        label={t("password")}
        hint={t("passwordHint")}
        error={errors.password?.message}
      >
        <PasswordInput
          id="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          {...form.register("password")}
        />
      </Field>
      <FormError error={error} />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {t("resetSubmit")}
      </Button>
    </form>
  );
}
