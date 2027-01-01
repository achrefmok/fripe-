"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FormError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { deleteAccount, requestDeletionCode } from "@/features/auth/actions";

export function DeleteAccount() {
  const t = useTranslations("account");
  const auth = useTranslations("auth");
  const common = useTranslations("common");
  const [open, setOpen] = useState(false);
  // Un compte ouvert avec Google, Facebook ou un code n'a pas de mot de passe : un code le remplace.
  const [method, setMethod] = useState<"password" | "code">("password");
  const [secret, setSecret] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function use(next: "password" | "code") {
    setMethod(next);
    setSecret("");
    setError(null);
  }

  return (
    <section className="mt-12 grid max-w-xl gap-2 border-t pt-6">
      <h2 className="font-display text-xl font-bold">{t("deleteTitle")}</h2>
      <p className="text-sm text-muted-foreground">{t("deleteHint")}</p>
      <Button variant="outline" className="justify-self-start" onClick={() => setOpen(true)}>
        {t("deleteOpen")}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteConfirmTitle")}</DialogTitle>
          </DialogHeader>
          <ul className="grid list-disc gap-1 ps-5 text-sm">
            <li>{t("deleteRemoved")}</li>
            <li>{t("deleteKept")}</li>
            <li>{t("deleteShops")}</li>
            <li>{t("deleteFinal")}</li>
          </ul>
          {method === "password" ? (
            <Field id="delete-password" label={t("deletePassword")}>
              <Input
                id="delete-password"
                type="password"
                autoComplete="current-password"
                value={secret}
                onChange={(event) => setSecret(event.target.value)}
              />
            </Field>
          ) : (
            <Field id="delete-code" label={auth("code")} hint={t("deleteCodeSent")}>
              <Input
                id="delete-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                dir="ltr"
                className="text-start"
                value={secret}
                onChange={(event) => setSecret(event.target.value)}
              />
            </Field>
          )}
          <button
            type="button"
            disabled={pending}
            className="min-h-11 justify-self-start text-start text-sm underline underline-offset-4"
            onClick={() => {
              if (method === "code") return use("password");
              startTransition(async () => {
                setError(null);
                const result = await requestDeletionCode();
                if (result.ok) use("code");
                else setError(result.error);
              });
            }}
          >
            {t(method === "code" ? "deleteUsePassword" : "deleteNoPassword")}
          </button>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-[var(--harissa)]"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            {t("deleteConfirm")}
          </label>
          <FormError error={error} />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>{common("cancel")}</Button>
            <Button
              variant="destructive"
              disabled={pending || !confirmed || !secret.trim()}
              onClick={() =>
                startTransition(async () => {
                  setError(null);

                  const result = await deleteAccount({ [method]: secret, confirmation: confirmed });
                  if (!result.ok) setError(result.fields ? Object.values(result.fields)[0] : result.error);
                })
              }
            >
              {t("deleteSubmit")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
