// Pa11y, html-validate, Lighthouse et SynthUX (moteur AX), chacun par son API officielle.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { EXTERNAL, chromePath, cookieHeader, isLocal, outDir, save, targets, visitorCookies } from "../lib.mjs";

export async function pa11y(args) {
  const { default: run } = await import("pa11y");
  const executablePath = await chromePath();
  const out = [];
  for (const { url, path } of targets(args)) {
    const r = await run(url, { standard: "WCAG2AA", runners: ["htmlcs"], timeout: 60_000, wait: 500, headers: { Cookie: cookieHeader }, chromeLaunchConfig: { executablePath, args: ["--headless=new"] } });
    out.push({ path, title: r.documentTitle, issues: r.issues });
    console.log(`${path} : ${r.issues.length} erreur(s) HTML_CodeSniffer`);
    for (const i of r.issues.slice(0, 10)) console.log(`  ${i.code.split(".").slice(-2).join(".")} ${i.selector} : ${i.message.slice(0, 110)}`);
  }
  console.log(`Détail : ${save("pa11y", "results.json", out)}`);
  return out;
}

export async function html(args) {
  const { HtmlValidate, StaticConfigLoader } = await import("html-validate");
  const validator = new HtmlValidate(new StaticConfigLoader({
    root: true, extends: ["html-validate:standard", "html-validate:a11y"],
    // Style d'écriture que React produit lui-même : sans intérêt ici.
    rules: { "void-style": "off", "no-inline-style": "off", "attribute-boolean-style": "off", "attribute-empty-style": "off", "no-trailing-whitespace": "off", "doctype-style": "off", "long-title": "off", "script-type": "off", "require-sri": "off", "no-raw-characters": "off", "attr-quotes": "off" },
  }));
  const out = [];
  for (const { url, path } of targets(args)) {
    const res = await fetch(url, { headers: { Cookie: cookieHeader }, signal: AbortSignal.timeout(60_000) });
    const report = await validator.validateString(await res.text());
    const messages = report.results.flatMap((r) => r.messages).map(({ ruleId, severity, message, line, selector }) => ({ ruleId, severity, message, line, selector }));
    out.push({ path, status: res.status, messages });
    console.log(`${path} : ${messages.length} message(s)`);
    for (const m of messages.slice(0, 10)) console.log(`  ${m.ruleId} l.${m.line} : ${m.message}`);
  }
  console.log(`Détail : ${save("html-validate", "results.json", out)}`);
  return out;
}

export async function lighthouse(args) {
  const [{ default: run, desktopConfig }, { launch }] = await Promise.all([import("lighthouse"), import("chrome-launcher")]);
  const runs = Number(args.runs ?? 3);
  const dir = outDir("lighthouse");
  const chrome = await launch({ chromePath: await chromePath(), chromeFlags: ["--headless=new", "--no-first-run"], logLevel: "error" });
  const out = [];
  try {
    // Un passage après l'autre : en parallèle, les mesures de vitesse se faussent entre elles.
    for (const { url, path, slug } of targets(args)) {
      for (const form of args.desktop ? ["desktop"] : ["mobile"]) {
        const results = [];
        for (let i = 0; i < runs; i++) {
          results.push(await run(url, { port: chrome.port, output: "html", logLevel: "error", extraHeaders: { Cookie: cookieHeader } }, form === "desktop" ? desktopConfig : undefined));
        }
        results.sort((a, b) => a.lhr.categories.performance.score - b.lhr.categories.performance.score);
        const { lhr, report } = results[Math.floor(results.length / 2)];
        if (lhr.runtimeError) throw new Error(`${path} : ${lhr.runtimeError.message}`);
        const scores = Object.fromEntries(Object.entries(lhr.categories).map(([k, c]) => [k, c.score === null ? null : Math.round(c.score * 100)]));
        const metrics = Object.fromEntries(["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift", "speed-index"].map((k) => [k, lhr.audits[k]?.displayValue]));
        const file = save("lighthouse", `${slug}-${form}.html`, report);
        save("lighthouse", `${slug}-${form}.json`, lhr);
        out.push({ path, form, runs, version: lhr.lighthouseVersion, spread: results.map((r) => Math.round(r.lhr.categories.performance.score * 100)), scores, metrics, report: file });
        console.log(`${path} · ${form} · médiane de ${runs} : ${JSON.stringify(scores)}\n  ${JSON.stringify(metrics)}`);
      }
    }
  } finally {
    // Sous Windows, Chrome garde parfois son profil temporaire ouvert un instant : sans conséquence.
    try { chrome.kill(); } catch (e) { if (e.code !== "EPERM") throw e; }
  }
  console.log(`Détail : ${save("lighthouse", "results.json", out)}\nRapports HTML : ${dir}`);
  return out;
}

// SynthUX : le moteur « Agent Experience » du paquet officiel, branché sur un Chromium local.
export async function synthux(args) {
  const { chromium } = await import("@playwright/test");
  // Son serveur MCP ne démarre pas sous Windows (2.3.2) : on appelle directement le moteur qu'il exporte.
  const { executeToolCall } = await import(pathToFileURL(join(EXTERNAL, "npm/node_modules/synthux-mcp/dist/cli.js")).href);
  const port = Number(args.port ?? 9333);
  const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`, "--remote-debugging-address=127.0.0.1"] });
  const out = [];
  try {
    for (const { url, path } of targets(args)) {
      if (!isLocal(url)) throw new Error("SynthUX : adresses locales uniquement.");
      const context = await browser.newContext();
      await context.addCookies(visitorCookies(url));
      const page = await context.newPage();
      await page.goto(url, { waitUntil: "load", timeout: 60_000 });
      await page.waitForTimeout(500);
      const r = await executeToolCall("synthux_run_ax_audit", { cdpUrl: `http://127.0.0.1:${port}`, url: page.url(), rulePackId: args.pack ?? "ecommerce" });
      if (r.mode !== "cdp-direct") throw new Error(`SynthUX n'a pas lu la vraie page (mode ${r.mode}).`);
      out.push({ path, ...r });
      console.log(`${path} : score AX ${r.axResults.score}, ${r.axResults.issues.length} point(s)`);
      for (const i of r.axResults.issues.slice(0, 10)) console.log(`  [${i.severity}] ${i.metricId} ${i.description}`);
      await context.close();
    }
  } finally { await browser.close(); }
  console.log(`Détail : ${save("synthux", "results.json", out)}`);
  return out;
}
