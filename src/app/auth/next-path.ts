import { getSiteUrl } from "@/lib/env";
import { safeInternalPath } from "@/lib/utils/safe-path";

// `next` revient d'un lien externe (e-mail, Google) : seul son chemin est conservé, sur notre propre domaine.
export function nextPath(value: string | null) {
  if (!value) return "/compte";

  try {
    const url = new URL(value, getSiteUrl());
    return url.origin === new URL(getSiteUrl()).origin
      ? safeInternalPath(url.pathname)
      : "/compte";
  } catch {
    return "/compte";
  }
}
