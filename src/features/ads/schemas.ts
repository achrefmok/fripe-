import { z } from "zod";

const day = z.iso.date("dateInvalid");
const title = z.string().trim().min(2, "nameTooShort").max(80, "nameTooLong");

// Une page de Friptex (« /boutique/… ») ou un site en https. La base refuse tout le reste elle aussi.
export function isAdLink(value: string) {
  if (/^\/([^/\\]|$)/.test(value)) return true;
  return /^https:\/\/[^/\s]/i.test(value) && URL.canParse(value);
}

export const adSchema = z
  .object({
    id: z.uuid().nullable(),
    advertiser: z.string().trim().min(2, "nameTooShort").max(60, "nameTooLong"),
    titleFr: title,
    titleAr: title,
    link: z.string().trim().max(500, "textTooLong").refine(isAdLink, "linkInvalid"),
    startsOn: day,
    endsOn: z.preprocess((value) => (value === "" ? null : value), day.nullable()),
    position: z.coerce.number().int().min(0, "quantityInvalid").max(999, "quantityInvalid"),
  })
  .refine((ad) => !ad.endsOn || ad.endsOn >= ad.startsOn, { path: ["endsOn"], message: "endBeforeStart" });

export type AdStatus = "running" | "scheduled" | "ended" | "paused";

export function adStatus(ad: { is_active: boolean; starts_on: string; ends_on: string | null }, today: string): AdStatus {
  if (!ad.is_active) return "paused";
  if (ad.starts_on > today) return "scheduled";
  return ad.ends_on && ad.ends_on < today ? "ended" : "running";
}

// Le jour courant en Tunisie, comme dans la base.
export function todayInTunis(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Tunis" }).format(now);
}
