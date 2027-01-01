"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ReferenceAction } from "@/features/admin/components/reference-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRouter } from "@/i18n/navigation";
import { deleteAd, setAdActive } from "../actions";

export function AdActions({ id, title, active }: { id: string; title: string; active: boolean }) {
  const t = useTranslations("ads");
  const common = useTranslations("common");
  const admin = useTranslations("admin");
  const errors = useTranslations("errors");
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <ReferenceAction label={t(active ? "pause" : "resume")} run={() => setAdActive(id, !active)} />
      <Button size="sm" variant="ghost" onClick={() => setAsking(true)}>{t("delete")}</Button>
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteTitle", { title })}</DialogTitle>
            <DialogDescription>{t("deleteBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAsking(false)}>{common("cancel")}</Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await deleteAd(id);
                  if (!result.ok) return void toast.error(errors.has(result.error) ? errors(result.error) : errors("unexpected"));
                  toast.success(admin("actionDone"));
                  setAsking(false);
                  router.refresh();
                })
              }
            >
              {t("delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
