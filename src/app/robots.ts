import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";

// La préproduction ne doit jamais apparaître dans un moteur de recherche.
export default function robots(): MetadataRoute.Robots {
  if (process.env.NEXT_PUBLIC_FRIPE_ENV === "staging") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/vendeur", "/compte", "/api", "/accueil-preview", "/fr/admin", "/fr/vendeur", "/fr/compte", "/fr/accueil-preview"],
    },
    sitemap: `${getSiteUrl().replace(/\/$/, "")}/sitemap.xml`,
  };
}
