// Lancé par tsx depuis le dossier de Tardigrade. Reprend ce que fait son serveur (runAgentLoop puis evaluateRun) :
// son script d'exemple lit une table que la version actuelle ne remplit plus.
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const from = (path) => import(pathToFileURL(join(process.cwd(), "src", path)).href);
const [{ getDb }, { runAgentLoop }, { evaluateRun }] = [await from("db/store.ts"), await from("agent/loop.ts"), await from("evaluator/taskEvaluator.ts")];
const [url, goal, maxSteps, maxDurationSeconds] = process.argv.slice(2);
const viewport = { width: 412, height: 839 };
const runId = crypto.randomUUID();
const now = new Date().toISOString();
const db = getDb();
db.prepare("INSERT INTO runs (id, url, status, goal, browser, viewport, created_at, updated_at) VALUES (?, ?, 'running', ?, 'chromium', ?, ?, ?)").run(runId, url, goal, JSON.stringify(viewport), now, now);
const loop = await runAgentLoop({ runId, url, goal, maxSteps: Number(maxSteps), browser: "chromium", viewport, maxDurationSeconds: Number(maxDurationSeconds) });
const evaluation = await evaluateRun(runId);
const findings = db.prepare("SELECT category, title, description, severity, score, max_score FROM findings WHERE run_id = ?").all(runId);
console.log(`QA_RESULT ${JSON.stringify({ url, goal, status: loop.finalStatus, loopSummary: loop.summary, ...evaluation, findings })}`);
process.exit(0);
