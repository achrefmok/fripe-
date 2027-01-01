import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type fr from "@/messages/fr.json";

type Namespace = keyof typeof fr;

// Les textes envoyés au navigateur, par groupe de pages. Tout envoyer pesait 136 Ko sur chaque page,
// espace vendeur et administration compris. Le rendu du serveur, lui, a toujours tous les textes.
// tests/unit/textes-navigateur.test.ts échoue si un composant client lit un espace absent d'ici.
const BASE = ["common", "errors", "consent"] as const satisfies readonly Namespace[];

export const CLIENT_NAMESPACES = {
  base: BASE,
  auth: [...BASE, "auth", "validation", "mfa"],
  landing: [...BASE, "discover", "fit", "auth", "validation"],
  walk: [...BASE, "nav", "install", "home", "catalog", "fit", "market", "auth", "validation", "walk", "moderation", "cart"],
  public: [
    ...BASE, "nav", "install", "home", "homeShop", "fit", "auth", "validation", "audience", "catalog", "chine", "conditions", "dressing", "footer", "live",
    "market", "messaging", "moderation", "outfits", "product", "requests", "shopLocation", "social", "stylist", "tryon", "admin", "cart",
  ],
  client: [
    ...BASE, "nav", "install", "home", "catalog", "fit", "auth", "validation", "account", "admin", "cart", "checkout", "conditions", "market", "messaging", "mfa",
    "moderation", "orders", "product", "requests", "reservations", "reviews", "sellerShop", "social", "tracking",
  ],
  seller: [
    ...BASE, "nav", "validation", "admin", "conditions", "live", "messaging", "moderation", "orders", "product", "productForm", "requests",
    "reviews", "seller", "sellerShop", "shopLocation", "studio", "tracking", "walk",
  ],
  admin: [...BASE, "validation", "admin", "adminMarket", "adminReference", "delivery", "market", "moderation", "orders", "reviews", "ads"],
} as const satisfies Record<string, readonly Namespace[]>;

export async function ClientMessages({ group, children }: { group: keyof typeof CLIENT_NAMESPACES; children: React.ReactNode }) {
  const all = (await getMessages()) as Record<string, unknown>;
  const messages = Object.fromEntries(CLIENT_NAMESPACES[group].map((name) => [name, all[name]]));
  return <NextIntlClientProvider messages={messages as never}>{children}</NextIntlClientProvider>;
}
