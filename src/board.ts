import type { BoardStage, CodexState, ForemanMode } from '../shared/types.ts';
import type { BoardRow } from './reducer.ts';

const STAGES = new Set<string>(['queued', 'running', 'waiting', 'verifying', 'done', 'failed']);

/** foreman's board-<sid>: TSV rows `n, agentId|-, type, job, stage, note`. A bad row is skipped. */
export function parseBoard(text: string): BoardRow[] {
  const rows: BoardRow[] = [];
  for (const line of text.split(/\r?\n/)) {
    const c = line.split('\t');
    if (c.length !== 6 || !/^\d+$/.test(c[0]) || !STAGES.has(c[4])) continue;
    rows.push({ n: Number(c[0]), agentId: c[1] === '-' ? null : c[1], type: c[2], job: c[3], stage: c[4] as BoardStage, note: c[5] });
  }
  return rows;
}

/** foreman's active-<sid>: "on" or "task"; missing means off. */
export function parseMode(text: string | null): ForemanMode {
  const m = (text ?? '').trim().toLowerCase();
  return m === 'on' || m === 'task' ? m : 'off';
}

/** foreman's codex-<sid>.json, the foreman mode not applied: unreadable or not approved is off. */
export function parseCodex(text: string | null): CodexState {
  let j: { codex_mode?: unknown; breaker?: { state?: unknown } | null; codex_write?: unknown } | null;
  try { j = JSON.parse(text ?? ''); } catch { return 'off'; }
  if (typeof j !== 'object' || j === null || j.codex_mode !== 'on') return 'off';   // an array has no codex_mode
  return (j.breaker?.state ?? 'available') !== 'available' || j.codex_write === false ? 'dim' : 'on';
}

/** foreman's codex-<sid>.json `tasks`: agent_id → "model · effort" for the detail pop-up. The model: model_actual, else a
 *  model_requested that is not "default", else Codex's config default `configModel`, else "default"; no effort, no "· effort". */
export function parseCodexModels(text: string | null, configModel: string | null): Map<string, string> {
  type Task = { agent_id?: unknown; effort?: unknown; model_requested?: unknown; model_actual?: unknown };
  const out = new Map<string, string>();
  let tasks: unknown;
  try { tasks = JSON.parse(text ?? '')?.tasks; } catch { return out; }
  if (typeof tasks !== 'object' || tasks === null) return out;
  const str = (v: unknown, skip: string) => (typeof v === 'string' && v && v !== skip ? v : null);
  for (const t of Object.values(tasks) as (Task | null)[]) {
    const id = str(t?.agent_id, '');
    if (!id) continue;
    const model = str(t!.model_actual, 'unknown') ?? str(t!.model_requested, 'default') ?? configModel ?? 'default';
    const effort = str(t!.effort, '');
    out.set(id, effort ? `${model} · ${effort}` : model);
  }
  return out;
}

/** Codex's config.toml: the top-level `model = "..."` (before the first [table]); none or no file is null. */
export function parseCodexConfig(text: string | null): string | null {
  for (const line of (text ?? '').split(/\r?\n/)) {
    if (/^\s*\[/.test(line)) break;
    const m = line.match(/^\s*model\s*=\s*(["'])(.*?)\1/);
    if (m) return m[2];
  }
  return null;
}
