// THE CLERIC'S MOVES AS PICTURES: her pose (cleric_blows.ts), habit and veil following her through it (cleric_habit.ts), her painter over both (cleric.ts). `frame(move, i, side)`.
import { paintCleric } from './cleric';
import type { ClericFrame, Iron } from './cleric';
import type { CfSide } from './cleric_bare';
import { HIT, KEYED, MOVES, poseOf } from './cleric_blows';
import type { Move, Now } from './cleric_blows';
import { haftOf } from './cleric_bones';
import { clothOf } from './cleric_hung';
import { CF_STANDING, frameOf } from './cleric_stand';
import { airOf } from './cleric_air';
import { lerp3 } from '../skeleton';
import type { V3 } from '../skeleton';

/** (her light in few clear steps: every shade of it between is a colour more, and the picture has room for 255) */
const steps = (v: number, n: number): number => Math.round(v * n) / n;
/** So many degrees the head has turned on its chain. */
const turning = (m: Move, i: number): number => (/^tap/.test(m.name) && i > HIT ? 170 + 118 * (1 - Math.exp(-(i - HIT) / 6)) : m.name.startsWith('big_go') && i > 9 ? 153 : m.name === 'big_end' ? 153 + 63 * Math.min(1, i / 16) : /^(tap|big)/.test(m.name) ? 17 * i : 6 * Math.sin((i / m.frames) * Math.PI * 2));
export { clothOf };
export function nowAt(name: string, i: number): Now { return poseOf(MOVES[name], i); }
/** Where the iron was from the haft's cap a third and two thirds of a picture ago. */
function beforeOf(name: string, i: number): V3[] {
  const w = CF_STANDING[name], from = (j: number): V3 => { if (w) { const { s, around } = frameOf(w, w.loop === false ? Math.max(0, j) : j), t = haftOf(s).tip, h = around.head as V3; return [h[0] - t[0], h[1] - t[1], h[2] - t[2]]; } const m = MOVES[name], k = m.loop !== undefined ? ((j % m.frames) + m.frames) % m.frames : Math.max(0, j), p = poseOf(m, k); return [p.iron[0] - p.tip[0], p.iron[1] - p.tip[1], p.iron[2] - p.tip[2]]; };
  const a = from(i), b = from(i - 1); return [lerp3(a, b, 0.33), lerp3(a, b, 0.66)];
}
export function frame(name: string, i: number, side: CfSide, o: { iron?: Iron; noFlail?: boolean; /** (for looking at) her chain as it was keyed */ keyed?: boolean } = {}): ClericFrame {
  const w = CF_STANDING[name], before = o.iron === 'manyheads' ? { before: beforeOf(name, i) } : {};
  if (w && o.keyed) { const { s, around } = frameOf(w, i); return paintCleric(s, side, { ...around, head: w.head(s, i), links: undefined, ...o }); }
  if (w) { const { s, around } = frameOf(w, i); return paintCleric(s, side, { ...around, ...before, ...o }); }
  const m = MOVES[name], p = o.keyed ? KEYED[name](i) : poseOf(m, i);
  return paintCleric(p.s, side, { cloth: clothOf(name)[i], head: p.iron, links: p.links, out: p.out, turn: turning(m, i), shield: p.there > 0.5 ? p.shield : null, bright: steps(p.bright, 2), there: steps(p.there, 4), grown: 1 + p.grown, open: p.there > 0.02 ? 1 : 0.9, ...before, ...o });
}
/** (for looking at) With what lies over her laid on. */
export function seen(name: string, i: number, side: CfSide, o: { iron?: Iron } = {}): Uint8ClampedArray {
  const fr = frame(name, i, side, o), over = MOVES[name] ? airOf(name, i, side, () => ({ z: fr.drawn.z, d: fr.px.d })) : null, d = fr.px.d as Uint8ClampedArray;
  if (over) for (let k = 0; k < over.length; k += 4) if (over[k + 3]) for (let c = 0; c < 4; c++) d[k + c] = over[k + c];
  return d;
}
/** Places in her own room at a picture, dots: the middle of each foot, the fist, the lowest of the iron (of the ward: the middle of the shield, its way up and to her left). */
export function roomOf(name: string, i: number): Record<string, V3 | readonly V3[]> {
  const w = CF_STANDING[name], s = w ? frameOf(w, i).s : poseOf(MOVES[name], i).s, head = w ? (frameOf(w, i).around.head as V3) : poseOf(MOVES[name], i).iron, p = w ? null : poseOf(MOVES[name], i);
  const out: Record<string, V3 | readonly V3[]> = { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)], root: s.handR, tip: head };
  if (p && name.startsWith('hold')) { out.pane = p.shield.c; out.size = [1 + p.grown, p.there, 0]; }
  return out;
}
