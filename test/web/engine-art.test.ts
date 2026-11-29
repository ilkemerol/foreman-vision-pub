import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CODEX_TYPE } from '../../shared/types.ts';
import { disc, engineOf, headLogo, KNOT, SPARK11, wallSlots } from '../../web/src/logic/engine-art.ts';

const square = (rows: string[], n: number) => assert.deepEqual([rows.length, ...new Set(rows.map(r => r.length))], [n, n]);

test('grids: SPARK11 is 11×11, KNOT 11, 13 and 15 are n×n', () => {
  square(SPARK11, 11);
  for (const n of [11, 13, 15] as const) square(KNOT[n], n);
});

test('disc: corners clear, every knot px kept, the centre inked', () => {
  for (const n of [11, 13, 15] as const) {
    const d = disc(n);
    square(d, n);
    for (const [i, j] of [[0, 0], [n - 1, 0], [0, n - 1], [n - 1, n - 1]]) assert.equal(d[j][i], '.', `${n} corner ${i},${j}`);
    KNOT[n].forEach((r, j) => [...r].forEach((c, i) => { if (c === 'w') assert.equal(d[j][i], 'w', `${n} ${i},${j}`); }));
    assert.ok('kw'.includes(d[n >> 1][n >> 1]), `${n} centre`);
  }
});

test('engineOf and headLogo: only a Codex agent or placeholder is Codex-marked; foreman and main are Claude', () => {
  assert.equal(engineOf({ role: 'foreman', type: CODEX_TYPE }), 'claude');
  assert.equal(engineOf({ role: 'main', type: '' }), 'claude');
  assert.equal(engineOf({ role: 'agent', type: 'codex:codex-rescue' }), 'codex');
  assert.equal(engineOf({ role: 'agent', type: 'codex:other' }), 'claude');
  assert.equal(headLogo({ role: 'agent', type: CODEX_TYPE }), true);
  assert.equal(headLogo({ role: 'placeholder', type: CODEX_TYPE }), true);
  assert.equal(headLogo({ role: 'foreman', type: CODEX_TYPE }), false);
  assert.equal(headLogo({ role: 'agent', type: 'general-purpose' }), false);
});

test('wallSlots: beside the clock; no Codex slot on a narrow wall or under main.x1 256', () => {
  const clock = { x0: 148, y0: 8, x1: 173, y1: 19 };
  assert.deepEqual(wallSlots(clock, 320), { claude: { x: 177, y: 5 }, codex: { x: 197, y: 5 } });
  // the narrow-wall edge on a synthetic clock: at 216 / 215 the main.x1 < 256 rule would hide the slot either way
  const far = { x0: 208, y0: 8, x1: 233, y1: 19 };
  assert.deepEqual(wallSlots(far, 276).codex, { x: 257, y: 5 });   // 274 ≤ 274
  assert.deepEqual(wallSlots(far, 275), { claude: { x: 237, y: 5 }, codex: null });
  assert.equal(wallSlots(clock, 216).codex, null);
  assert.equal(wallSlots({ x0: 108, y0: 8, x1: 133, y1: 19 }, 240).codex, null);   // fits, but < 256
  assert.deepEqual(wallSlots({ x0: 116, y0: 8, x1: 141, y1: 19 }, 256).codex, { x: 165, y: 5 });
});
