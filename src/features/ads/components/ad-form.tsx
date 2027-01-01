"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FormError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useRouter } from "@/i18n/navigation";
import { compressImage } from "@/lib/utils/compress-image";
import { saveAd } from "../actions";
import type { AdminAd } from "../queries";

// Créer ou modifier une annonce : l'annonceur, un titre par langue, le lien, l'image et les dates.
export function AdFormButton({ ad, today }: { ad?: AdminAd; today: string }) {
  const t = useTranslations("ads");
  const common = useTranslations("common");
  const admin = useTranslations("admin");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(form: FormData) {
    startTransition(async () => {
      setFields({});
      setError(null);
      const file = form.get("image");
      if (file instanceof File && file.size) form.set("image", await compressImage(file));

      const result = await saveAd(form);
      if (result.ok) {
        toast.success(admin("actionDone"));
        setOpen(false);
        router.refresh();
      } else if (result.fields && Object.keys(result.fields).length) setFields(result.fields);
      else setError(result.error);
    });
  }

  return (
    <>
      <Button size="sm" variant={ad ? "outline" : "default"} onClick={() => setOpen(true)}>{t(ad ? "edit" : "add")}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-24px)] overflow-y-auto" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{t(ad ? "editTitle" : "add")}</DialogTitle>
          </DialogHeader>
          {/* onSubmit et non action : après une erreur, React viderait les champs. */}
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              submit(new FormData(event.currentTarget));
            }}
          >
            <input type="hidden" name="id" value={ad?.id ?? ""} />
            <Field id="ad-advertiser" label={t("advertiser")} error={fields.advertiser}>
              <Input id="ad-advertiser" name="advertiser" defaultValue={ad?.advertiser} maxLength={60} required />
            </Field>
            <Field id="ad-fr" label={t("titleFr")} error={fields.titleFr}>
              <Input id="ad-fr" name="titleFr" dir="ltr" defaultValue={ad?.title_fr} maxLength={80} required />
            </Field>
            <Field id="ad-ar" label={t("titleAr")} error={fields.titleAr}>
              <Input id="ad-ar" name="titleAr" dir="rtl" defaultValue={ad?.title_ar} maxLength={80} required />
            </Field>
            <Field id="ad-link" label={t("link")} hint={t("linkHint")} error={fields.link}>
              <Input id="ad-link" name="link" dir="ltr" defaultValue={ad?.link} maxLength={500} placeholder="/boutiques" required />
            </Field>
            <Field id="ad-image" label={t("image")} hint={t(ad ? "imageKeep" : "imageHint")} error={fields.image}>
              <Input id="ad-image" name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!ad} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field id="ad-start" label={t("startsOn")} error={fields.startsOn}>
                <Input id="ad-start" name="startsOn" type="date" defaultValue={ad?.starts_on ?? today} required />
              </Field>
              <Field id="ad-end" label={t("endsOn")} hint={t("endsHint")} error={fields.endsOn}>
                <Input id="ad-end" name="endsOn" type="date" defaultValue={ad?.ends_on ?? ""} />
              </Field>
            </div>
            <Field id="ad-position" label={t("position")} hint={t("positionHint")} error={fields.position}>
              <Input id="ad-position" name="position" type="number" inputMode="numeric" min={0} max={999} defaultValue={ad?.position ?? 0} />
            </Field>
            <FormError error={error} />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>{common("cancel")}</Button>
              <Button type="submit" disabled={pending}>{t("save")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
