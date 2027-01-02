// THE CLERIC'S MOVES AS PICTURES: her pose (cleric_blows.ts), habit and veil following her through it (cleric_habit.ts), her painter over both (cleric.ts). `frame(move, i, side)`.
import { paintCleric } from './cleric';
import type { ClericFrame, Iron } from './cleric';
import type { CfSide } from './cleric_bare';
import { FR, HIT, KEYED, MOVES, nothing, poseOf } from './cleric_blows';
import type { Move, Now } from './cleric_blows';
import { Follows, drape } from './cleric_habit';
import type { Cloth } from './cleric_habit';
import { CF_STANDING, frameOf } from './cleric_stand';
import { airOf } from './cleric_air';
import { add, lerp3, mul, sub } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';

const HUNG = new Map<string, Cloth[]>();
/** What she feels of the air at picture `f`: the breeze, and what she runs into: how fast she goes herself, and how fast the game carries her. */
function air(m: Move, f: number): V3 {
  const a = poseOf(m, f), b = poseOf(m, Math.max(0, f - 0.5)), on = ((m.gone?.(f) ?? 0) - (m.gone?.(Math.max(0, f - 0.5)) ?? 0)) * 2 * 30 + (m.stride ? (m.stride * 39.19 * 30) / (m.name.startsWith('big') ? 24 : m.frames) : 0), v = m.loop !== undefined && f < 0.5 ? ([0, 0, 0] as V3) : mul(sub(a.s.neck, b.s.neck), 60);
  // (never from behind her: her veil and her habit stream back)
  return [Math.min(-40, (a.wind[0] || nothing[0]) - 0.5 * Math.max(-60, v[0]) - 0.75 * on), nothing[1] - 0.3 * v[1], 0];
}
export function clothOf(name: string): Cloth[] {
  const was = HUNG.get(name); if (was) return was;
  const m = MOVES[name], at = (f: number): Skeleton => poseOf(m, f).s; let from: Follows | undefined;
  if (m.after) {
    const b = MOVES[m.after[0]], N = 4, end = m.after[1]; from = new Follows(poseOf(b, 0).s, nothing);
    for (let f = 0; f < end; f++) for (let i = 1; i <= N; i++) from.step(poseOf(b, f + i / N).s, air(b, f + i / N), ((f + i / N) / b.frames) * 1.3, FR / N);
  }
  const out = drape(at, m.frames, { wind: (f) => air(m, f), beats: m.beats ?? 1, loop: m.loop !== undefined, ...(from ? { from } : {}) });
  // (what ends as she stands ends with her cloth as it hangs there)
  if (/^(tap\d(_near)?$|big_end|hold_end|struck|roll)/.test(name)) { const rest = frameOf(CF_STANDING.stand, 0).around.cloth as Cloth, N = 7; for (let i = m.frames - N; i < m.frames; i++) { const u = (i - (m.frames - N) + 1) / N, e = u * u * (3 - 2 * u); out[i] = out[i].map((s, a) => s.map((r, b) => r.map((p, c) => lerp3(p, rest[a][b][c], e)))); } }
  HUNG.set(name, out); return out;
}
/** (her light in few clear steps: every shade of it between is a colour more, and the picture has room for 255) */
const steps = (v: number, n: number): number => Math.round(v * n) / n;
/** So many degrees the head has turned on its chain. */
const turning = (m: Move, i: number): number => (/^tap/.test(m.name) && i > HIT ? 170 + 118 * (1 - Math.exp(-(i - HIT) / 6)) : m.name.startsWith('big_go') && i > 9 ? 153 : m.name === 'big_end' ? 153 + 63 * Math.min(1, i / 16) : /^(tap|big)/.test(m.name) ? 17 * i : 6 * Math.sin((i / m.frames) * Math.PI * 2));
export function nowAt(name: string, i: number): Now { return poseOf(MOVES[name], i); }
export function frame(name: string, i: number, side: CfSide, o: { iron?: Iron; noFlail?: boolean; /** (for looking at) her chain as it was keyed */ keyed?: boolean } = {}): ClericFrame {
  const w = CF_STANDING[name];
  if (w && o.keyed) { const { s, around } = frameOf(w, i); return paintCleric(s, side, { ...around, head: w.head(s, i), links: undefined }); }
  if (w) { const { s, around } = frameOf(w, i); return paintCleric(s, side, { ...around, ...o }); }
  const m = MOVES[name], p = o.keyed ? KEYED[name](i) : poseOf(m, i);
  return paintCleric(p.s, side, { cloth: clothOf(name)[i], head: p.iron, links: p.links, out: p.out, turn: turning(m, i), shield: p.there > 0.5 ? p.shield : null, bright: steps(p.bright, 2), there: steps(p.there, 4), grown: 1 + p.grown, open: p.there > 0.02 ? 1 : 0.9, ...o });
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
void add;
