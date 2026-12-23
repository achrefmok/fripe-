import { createHash } from "node:crypto";

// Avant la garde : les pages figées sont en ISR (revalidate = 60). La version servie au premier appel peut être
// celle du build ou d'une régénération faite pendant que Supabase ralentissait (sections vides, photo absente).
// On les appelle jusqu'à obtenir deux fois de suite le même HTML, à quelques secondes d'écart (régénération
// d'arrière-plan terminée) : chaque capture compare alors le même contenu servi, sans rien masquer.
const PAGES = ["/", "/decouvrir", "/catalogue"];
const HEADERS = { cookie: "fripe_decouvert=1; fripe_bienvenue=1", "accept-language": "ar-TN" };

async function signature(url: string) {
  const response = await fetch(url, { headers: HEADERS, redirect: "manual" });
  const html = (await response.text()).replace(/\snonce="[^"]*"/g, "");
  return `${response.status}:${createHash("sha256").update(html).digest("hex")}`;
}

export default async function warmup() {
  const base = `http://localhost:${process.env.VISUAL_PORT ?? 3200}`;
  for (const path of PAGES) {
    let previous = "";
    let stable = false;
    for (let attempt = 0; attempt < 20 && !stable; attempt += 1) {
      const current = await signature(base + path);
      stable = current === previous && current.startsWith("200:");
      previous = current;
      if (!stable) await new Promise((resolve) => setTimeout(resolve, 3_000));
    }
    if (!stable) throw new Error(`Garde visuelle : ${path} ne se stabilise pas (ISR ou Supabase), capture annulée.`);
  }
}
