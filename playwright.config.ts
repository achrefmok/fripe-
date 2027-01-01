import { defineConfig, devices } from "@playwright/test";

// Le stack de test est imposé : ces tests créent des données et ne doivent jamais viser
// le Supabase de développement. Lancer avec `pnpm test:e2e`.
if (process.env.FRIPE_E2E !== "1" || !process.env.NEXT_PUBLIC_SUPABASE_URL?.includes(":55321")) {
  throw new Error("Refus : lancer les tests avec `pnpm test:e2e` (stack de test isolé).");
}

// Sur le build de production : le service worker n'est actif que là.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  // Une action serveur peut dépasser 5 s quand toute la suite charge le poste.
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3100",
    actionTimeout: 15_000,
    trace: "retain-on-failure",
    locale: "fr-FR",
    // Le cookie de la page Découvrir (src/features/landing/intro.ts) : sans lui, « / » y redirige.
    // Et celui qui cache la fenêtre de bienvenue (welcome-dialog.tsx), qui couvrirait la page.
    storageState: {
      cookies: [
        { name: "fripe_decouvert", value: "1", domain: "localhost", path: "/", expires: -1, httpOnly: true, secure: false, sameSite: "Lax" },
        { name: "fripe_bienvenue", value: "1", domain: "localhost", path: "/", expires: -1, httpOnly: false, secure: false, sameSite: "Lax" },
        // Mesure d'audience refusée (features/privacy/consent.ts) : le bandeau ne couvre pas la page.
        { name: "fripe_mesure", value: "non", domain: "localhost", path: "/", expires: -1, httpOnly: false, secure: false, sameSite: "Lax" },
      ],
      origins: [],
    },
  },
  projects: [{ name: "mobile", use: { ...devices["Pixel 7"] } }],
  webServer: {
    command: "pnpm exec next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
