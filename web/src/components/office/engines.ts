import type { CodexState } from '../../../../shared/types.ts';
import { CLAUDE, CREAM, disc, FRAME_LIGHT, INK, KNOT, KNOT_DISC, KNOT_PLAQUE, SHADOW, SPARK11, wallSlots, WOOD } from '../../logic/engine-art.ts';
import type { Rect } from '../../logic/layout.ts';
import { img, mk } from './sprites.ts';

// The engine marks' canvas side; every picture cached for the module's life.
type Pal = Record<string, string>;
const HEADPAL: Pal = { k: INK, w: KNOT_DISC };

/** A grid onto g at (x, y), one px per letter; '.' stays clear. */
function paint(g: CanvasRenderingContext2D, rows: string[], pal: Pal, x: number, y: number) {
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) { g.fillStyle = pal[r[i]]; g.fillRect(x + i, y + j, 1, 1); } });
}
const fill = (g: CanvasRenderingContext2D, c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

/** A framed 17×17 wall plaque. */
function plaque(kind: 'claude' | 'codex'): HTMLCanvasElement {
  const c = mk(17, 17), g = c.getContext('2d')!;
  fill(g, WOOD, 0, 0, 17, 17); fill(g, FRAME_LIGHT, 1, 1, 15, 1);
  if (kind === 'claude') { fill(g, CREAM, 1, 1, 15, 15); paint(g, SPARK11, { c: CLAUDE }, 3, 3); }
  else { fill(g, INK, 1, 1, 15, 15); paint(g, KNOT[15], { w: KNOT_PLAQUE }, 1, 1); }
  fill(g, SHADOW, 1, 16, 16, 1);
  return c;
}
/** Faded: grey, alpha × 0.55. */
function dimmed(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = mk(src.width, src.height), g = c.getContext('2d')!;
  g.drawImage(src, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const v = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) * 0.8 + 30;
    p[i] = p[i + 1] = p[i + 2] = v;
    p[i + 3] = Math.round(p[i + 3] * 0.55);
  }
  g.putImageData(d, 0, 0);
  return c;
}
let PLAQUES: Record<'claude' | 'on' | 'dim', HTMLCanvasElement> | null = null;
const plaques = () => PLAQUES ??= (() => { const codex = plaque('codex'); return { claude: plaque('claude'), on: codex, dim: dimmed(codex) }; })();

/** The wall plaques to draw: Claude always; Codex as is when on, faded when dim, none when off or without a slot. */
export function wallPieces(clock: Rect, mainX1: number, codex: CodexState): { art: HTMLCanvasElement; x: number; y: number }[] {
  const s = wallSlots(clock, mainX1), p = plaques();
  const out = [{ art: p.claude, ...s.claude }];
  if (s.codex && codex !== 'off') out.push({ art: p[codex], ...s.codex });
  return out;
}

const TOPS = new Map<string, number>();
/** The cell's top opaque row: head height in that frame (sitting frames are 4 px lower than standing ones). Call only when `ready()`. */
function headTop(sprite: number, col: number, row: number): number {
  const k = `${sprite}:${col}:${row}`, hit = TOPS.get(k);
  if (hit !== undefined) return hit;
  const c = mk(16, 32), g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img(`char_${sprite}`), col * 16, row * 32, 16, 32, 0, 0, 16, 32);
  const a = g.getImageData(0, 0, 16, 32).data;
  let top = 0;
  for (let i = 0; i < 16 * 32; i++) if (a[i * 4 + 3] > 10) { top = i >> 4; break; }
  TOPS.set(k, top);
  return top;
}

let DISC: HTMLCanvasElement | null = null;
/** The 11 px knot disc beside the head, top right, at (x + 8, top − 4). `tall`: the 40 px idle frame raises col 1's cell. */
export function drawHead(g: CanvasRenderingContext2D, sprite: number, col: number, row: number, x: number, y: number, tall: boolean): void {
  DISC ??= (() => { const c = mk(11, 11); paint(c.getContext('2d')!, disc(11), HEADPAL, 0, 0); return c; })();
  const top = Math.round(y - 32) + (tall ? headTop(sprite, 1, row) - 1 : headTop(sprite, col, row));
  g.drawImage(DISC, Math.round(x) + 8, top - 4);
}

const ICONS = new Map<'claude' | 'codex', string>();
/** Kanban's 13 px engine icon as a data URL: the spark centred, the knot on its 13 px disc. */
export function engineIcon(kind: 'claude' | 'codex'): string {
  let u = ICONS.get(kind);
  if (!u) {
    const [rows, pal] = kind === 'claude' ? [SPARK11, { c: CLAUDE }] : [disc(13), HEADPAL];
    const c = mk(13, 13);
    paint(c.getContext('2d')!, rows, pal, (13 - rows[0].length) >> 1, (13 - rows.length) >> 1);
    ICONS.set(kind, u = c.toDataURL());
  }
  return u;
}
