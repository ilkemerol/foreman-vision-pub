import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCodex, parseCodexModels } from '../src/board.ts';
import { codexScenario } from '../src/scenario.ts';

test('codexScenario: two floors, every Codex state, a codex job note', () => {
  const floors = codexScenario();
  assert.deepEqual(floors.map(f => [f.sid, f.foreman]), [['sim-codex', true], ['sim-claude', true]]);
  const [cx, cl] = floors;
  assert.equal(cl.lines.filter(l => l.event === '__codex').length, 0);
  const states = cx.lines.filter(l => l.event === '__codex').map(l => [l.at, parseCodex(l.payload.text ?? null)]);
  assert.deepEqual(states, [[0, 'on'], [5000, 'on'], [60_000, 'dim'], [120_000, 'dim'], [130_000, 'on'], [180_000, 'dim'], [240_000, 'off']]);
  const boards = cx.lines.filter(l => l.event === '__board').map(l => l.payload.text ?? '');
  const rows = boards.flatMap(b => b.split('\n').filter(Boolean).map(r => r.split('\t')));
  assert.ok(boards.some(b => b.includes('codex job 7f3a running')));
  assert.ok(rows.some(r => r[3].endsWith('(codex: limit)')));
  assert.ok(rows.some(r => r[2] === 'codex:codex-rescue' && r[5].startsWith('needs-info:')));
  // the queued placeholder whose Codex job runs
  assert.ok(rows.some(r => r[1] === '-' && r[2] === 'codex:codex-rescue' && r[4] === 'waiting' && r[5] === 'codex job 9c1d running'));
  const starts = cx.lines.filter(l => l.event === 'SubagentStart');
  const count = (type: string) => starts.filter(l => l.payload.agent_type === type).length;
  assert.deepEqual([starts.length, count('general-purpose'), count('codex:codex-rescue')], [7, 4, 3]);
  assert.deepEqual(starts.filter(l => l.at === 60_000).map(l => l.payload.agent_type), ['general-purpose']);
  // each Codex agent's task record: the pop-up's Codex model and effort
  const cxIds = starts.filter(l => l.payload.agent_type === 'codex:codex-rescue').map(l => l.payload.agent_id);
  assert.deepEqual([...parseCodexModels(cx.lines.find(l => l.event === '__codex')!.payload.text ?? null, 'gpt-conf')],
    [['cx-c1', 'gpt-conf · xhigh'], ['cx-c2', 'gpt-6.2-astra · high'], ['cx-c3', 'gpt-6.1-sol · medium']]);
  assert.deepEqual(cxIds, ['cx-c1', 'cx-c2', 'cx-c3']);
});
