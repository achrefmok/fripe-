// Mesures dans la vraie page : `ux` (heuristiques d'utilisabilité) ou `ui` (cohérence visuelle).
// Ce sont des indices chiffrés, pas un jugement : la compétence les relit avec les captures.
import { chromium, devices } from "@playwright/test";
import { join } from "node:path";
import { bySeverity, outDir, save, summary, targets, visitorCookies } from "../lib.mjs";

const VIEWS = { desktop: { viewport: { width: 1280, height: 800 } }, mobile: devices["Pixel 7"] };

function uxProbe(mobile) {
  const out = [];
  const add = (severity, rule, heuristic, evidence, nodes = []) =>
    out.push({ severity, rule, heuristic, evidence, selectors: nodes.slice(0, 5).map(sel) });
  const sel = (e) => e.id ? `#${e.id}` : `${e.tagName.toLowerCase()}${typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/)[0] : ""} « ${(e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 40)} »`;
  const shown = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.opacity !== "0"; };
  const all = (q) => [...document.querySelectorAll(q)].filter(shown);
  const name = (e) => (e.innerText || e.getAttribute("aria-label") || e.title || [...e.querySelectorAll("img[alt],svg[aria-label]")].map((i) => i.alt || i.getAttribute("aria-label")).join("") || (e.getAttribute("aria-labelledby") && "ref") || "").trim();

  if (!document.title.trim()) add("medium", "titre-absent", "1 Visibilité de l'état", "La page n'a pas de titre.");
  const h1 = all("h1");
  if (h1.length !== 1) add(h1.length ? "low" : "medium", "h1", "6 Reconnaître plutôt que se souvenir", `${h1.length} titre(s) h1, 1 attendu.`, h1);
  let last = 0; const skips = [];
  for (const h of all("h1,h2,h3,h4,h5,h6")) { const n = +h.tagName[1]; if (last && n > last + 1) skips.push(h); last = n; }
  if (skips.length) add("low", "niveaux-de-titre", "4 Cohérence et standards", `${skips.length} saut(s) de niveau.`, skips);
  if (!document.querySelector("nav,[role=navigation]")) add("medium", "navigation-absente", "3 Contrôle et liberté", "Aucune zone de navigation repérée.");
  const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (overflow > 1) add("high", "debordement-horizontal", "8 Design minimaliste", `La page dépasse de ${overflow}px en largeur.`);
  const act = all("a[href],button,input:not([type=hidden]),select,textarea,[role=button]");
  // WCAG 2.5.8 : 24 px, liens dans une phrase exceptés. Au doigt, 44 px est la cible conseillée.
  const inline = (e) => e.tagName === "A" && getComputedStyle(e).display === "inline";
  const size = (e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); };
  const tiny = act.filter((e) => !inline(e) && size(e) < 24);
  if (tiny.length) add("high", "cible-moins-de-24px", "5 Prévention des erreurs", `${tiny.length} cible(s) sous 24px.`, tiny);
  const small = mobile ? act.filter((e) => !inline(e) && size(e) >= 24 && size(e) < 44) : [];
  if (small.length) add("low", "cible-moins-de-44px", "5 Prévention des erreurs", `${small.length} cible(s) entre 24 et 44px au doigt.`, small);
  const mute = act.filter((e) => !/INPUT|SELECT|TEXTAREA/.test(e.tagName) && !name(e));
  if (mute.length) add("high", "action-sans-nom", "6 Reconnaître plutôt que se souvenir", `${mute.length} bouton(s) ou lien(s) sans texte ni libellé.`, mute);
  const fields = all("input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea").filter((e) => !e.labels?.length && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby"));
  if (fields.length) add("high", "champ-sans-libelle", "5 Prévention des erreurs", `${fields.length} champ(s) sans libellé (un placeholder ne suffit pas).`, fields);
  const vague = all("a[href]").filter((e) => /^(cliquez ici|ici|en savoir plus|lire la suite|click here|more|اضغط هنا|هنا|المزيد)$/i.test(name(e)));
  if (vague.length) add("low", "lien-vague", "2 Parler la langue de l'utilisateur", `${vague.length} lien(s) au texte vague.`, vague);
  const texts = all("p,li,span,a,button,label,td").filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const little = texts.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 12);
  if (little.length) add("medium", "texte-sous-12px", "8 Design minimaliste", `${little.length} texte(s) sous 12px.`, little);
  const long = all("p").filter((e) => e.innerText.length > 160 && e.getBoundingClientRect().width / (parseFloat(getComputedStyle(e).fontSize) * 0.5) > 95);
  if (long.length) add("low", "lignes-trop-longues", "8 Design minimaliste", `${long.length} paragraphe(s) à plus de 95 signes par ligne environ.`, long);
  const dead = [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc);
  if (dead.length) add("high", "image-cassee", "1 Visibilité de l'état", `${dead.length} image(s) qui ne chargent pas.`, dead);
  const fake = all("div,span").filter((e) => e.hasAttribute("onclick") && !e.getAttribute("role"));
  if (fake.length) add("high", "faux-bouton", "4 Cohérence et standards", `${fake.length} élément(s) cliquable(s) sans rôle.`, fake);
  const lang = document.documentElement.lang;
  if (!lang) add("medium", "langue-absente", "2 Parler la langue de l'utilisateur", "Attribut lang absent.");
  if (lang.startsWith("ar") && getComputedStyle(document.documentElement).direction !== "rtl") add("high", "arabe-sans-rtl", "4 Cohérence et standards", "Page en arabe affichée de gauche à droite.");
  const fold = act.filter((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).length;
  return { findings: out, metrics: { lang, actions: act.length, actionsPremierEcran: fold, mots: document.body.innerText.split(/\s+/).length, ecransDeHaut: +(document.documentElement.scrollHeight / innerHeight).toFixed(1) } };
}

function uiProbe() {
  const tally = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);
  const maps = Object.fromEntries(["polices", "tailles", "graisses", "couleursTexte", "couleursFond", "rayons", "ombres", "hauteursBoutons"].map((k) => [k, new Map()]));
  let spacing = 0, off = 0;
  for (const e of document.querySelectorAll("body *")) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const s = getComputedStyle(e);
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      tally(maps.polices, s.fontFamily.split(",")[0].replace(/"/g, "")); tally(maps.tailles, s.fontSize); tally(maps.graisses, s.fontWeight); tally(maps.couleursTexte, s.color);
    }
    if (!/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor)) tally(maps.couleursFond, s.backgroundColor);
    if (s.borderRadius !== "0px") tally(maps.rayons, s.borderRadius);
    if (s.boxShadow !== "none") tally(maps.ombres, s.boxShadow);
    if (e.matches("button,[role=button]")) tally(maps.hauteursBoutons, `${Math.round(r.height)}px`);
    for (const v of [s.paddingTop, s.paddingLeft, s.marginTop, s.marginBottom, s.rowGap]) { const n = parseFloat(v); if (n > 0) { spacing++; if (Math.abs(n % 2) > 0.1) off++; } }
  }
  const metrics = Object.fromEntries(Object.entries(maps).map(([k, m]) => [k, { distincts: m.size, usages: Object.fromEntries([...m].sort((a, b) => b[1] - a[1]).slice(0, 15)) }]));
  metrics.espacementsHorsGrille2px = spacing ? `${Math.round((off / spacing) * 100)}%` : "0%";
  // Repères usuels d'un système tenu. À confronter à DESIGN.md et src/app/pop.css avant de conclure.
  const LIMITS = { polices: 3, tailles: 10, graisses: 5, couleursTexte: 12, couleursFond: 14, rayons: 7, ombres: 5, hauteursBoutons: 5 };
  const findings = Object.entries(LIMITS).filter(([k, max]) => maps[k].size > max).map(([k, max]) => ({
    severity: maps[k].size > max * 1.5 ? "medium" : "low", rule: `trop-de-${k}`, heuristic: "4 Cohérence et standards", evidence: `${maps[k].size} valeurs distinctes, repère ${max}.`,
    selectors: [...maps[k]].filter(([, n]) => n === 1).slice(0, 5).map(([v]) => `une seule fois : ${v}`),
  }));
  return { findings, metrics };
}

export async function scan(mode, args) {
  const tool = `${mode}-scan`;
  const dir = outDir(tool);
  const browser = await chromium.launch();
  const reports = [];
  try {
    for (const { url, path, slug } of targets(args)) {
      reports.push(...await Promise.all(Object.entries(VIEWS).map(async ([view, options]) => {
        const context = await browser.newContext(options);
        await context.addCookies(visitorCookies(url));
        const page = await context.newPage();
        await page.goto(url, { waitUntil: "load", timeout: 60_000 });
        await page.waitForTimeout(800);
        const screenshot = join(dir, `${slug}-${view}.png`);
        await page.screenshot({ path: screenshot, fullPage: true });
        const { findings, metrics } = await page.evaluate(mode === "ux" ? uxProbe : uiProbe, view === "mobile");
        await context.close();
        return { path, view, url: page.url(), screenshot, metrics, counts: summary(findings), findings: findings.sort(bySeverity) };
      })));
    }
  } finally { await browser.close(); }
  for (const r of reports) {
    console.log(`\n${r.path} · ${r.view} · ${JSON.stringify(r.counts)}`);
    for (const f of r.findings) console.log(`  [${f.severity}] ${f.rule} : ${f.evidence}`);
  }
  console.log(`\nDétail : ${save(tool, "results.json", reports)}`);
  return reports;
}
