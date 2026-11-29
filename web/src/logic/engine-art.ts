// The Claude and Codex marks' pixels as grids; data only, no DOM.
import { CODEX_TYPE, type AgentView } from '../../../shared/types.ts';
import type { Pt, Rect } from './layout.ts';

export const CLAUDE = '#d97757', CREAM = '#f0eee6', INK = '#15171c', WOOD = '#5a3d26', FRAME_LIGHT = '#7a5535';
/** The knot's white: on a plaque, on a head disc. */
export const KNOT_PLAQUE = '#f5f5f7', KNOT_DISC = '#ffffff', SHADOW = 'rgba(0,0,0,.25)';

/** Claude's spark, 11×11. */
export const SPARK11: string[] = ['.....c.....', '.c...c...c.', '..c..c..c..', '...c.c.c...', '....ccc....', 'ccccccccccc', '....ccc....', '...c.c.c...', '..c..c..c..', '.c...c...c.', '.....c.....'];
/** The OpenAI knot: simple-icons' openai.svg 13.21.0 sampled onto n×n (threshold 0.4, 0.5 at 15), unedited. 7 and 9 do not read. */
export const KNOT: Record<11 | 13 | 15, string[]> = {
  11: ['...wwww....', '..w...www..', '.ww.ww...w.', 'w.w..wwwww.', 'w.w.w.w..w.', 'w.ww...ww.w', '.w..w.w.w.w', '.wwwww..w.w', '.w...ww.ww.', '..www...w..', '....wwww...'],   // @0.4
  13: ['....wwww.....', '...w...wwww..', '..ww.ww...ww.', '.ww.ww..w..w.', 'w.w.w.ww.www.', 'w.w.ww.ww..w.', 'w..ww...ww..w', '.w..ww.ww.w.w', '.www.ww.w.w.w', '.w..w..ww.ww.', '.ww...ww.ww..', '..wwww...w...', '.....wwww....'],   // @0.4
  15: ['.....wwww......', '....w...wwww...', '...w...ww...w..', '.www.ww......w.', '.w.w.w..www..w.', 'w..w.wwww..www.', 'w..w.w...w...w.', 'w..w.w...w.w..w', '.w...w...w.w..w', '.www..wwww.w..w', '.w..www..w.w.w.', '.w......ww.www.', '..w...ww...w...', '...wwww...w....', '......wwww.....'],   // @0.5
};
/** The knot on an ink disc ('k' inside the circle, '.' outside): the disc is its own outline on hair and floor. */
export const disc = (n: 11 | 13 | 15): string[] => KNOT[n].map((r, j) => [...r].map((c, i) => c === 'w' ? 'w' : Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) <= n / 2 + 0.2 ? 'k' : '.').join(''));

export const isCodex = (a: Pick<AgentView, 'type'>): boolean => a.type === CODEX_TYPE;
/** The foreman and the main agent are always Claude. */
export const engineOf = (a: Pick<AgentView, 'type' | 'role'>): 'claude' | 'codex' => (a.role === 'agent' || a.role === 'placeholder') && isCodex(a) ? 'codex' : 'claude';
/** The head disc: a Codex agent or placeholder. */
export const headLogo = (a: Pick<AgentView, 'type' | 'role'>): boolean => engineOf(a) === 'codex';

/** Under this main.x1 the plaque pair takes the main office's only window (measured: 208, 224, 240 leave none; 256 up ≥ 1). */
export const PAIR_MIN_MAIN_X1 = 256;
/** The plaques' top-left corners, 17×17 each, right of the clock. Codex `null` past the main office's wall (2 px) or under PAIR_MIN_MAIN_X1. */
export function wallSlots(clock: Rect, mainX1: number): { claude: Pt; codex: Pt | null } {
  const codex = clock.x1 + 41 > mainX1 - 2 || mainX1 < PAIR_MIN_MAIN_X1 ? null : { x: clock.x1 + 24, y: 5 };
  return { claude: { x: clock.x1 + 4, y: 5 }, codex };
}
