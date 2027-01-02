// HOW HER CLOTH HANGS IN EVERY PICTURE OF A MOVE (cleric_habit.ts), from her bones alone: her chain is worked out round it (cleric_chain.ts), so it may not ask where the chain is.
import { FR, KEYED, MOVES, clamp, nothing } from './cleric_blows';
import type { Move, Now } from './cleric_blows';
import { Follows, drape } from './cleric_habit';
import type { Cloth } from './cleric_habit';
import { clothOfStanding } from './cleric_stand';
import { lerp3, mul, sub } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';

const bones = (m: Move, f: number): Now => KEYED[m.name](m.loop === undefined ? clamp(f, 0, m.frames - 1) : ((f % m.frames) + m.frames) % m.frames);
const HUNG = new Map<string, Cloth[]>();
/** What she feels of the air at picture `f`: the breeze, and what she runs into: how fast she goes herself, and how fast the game carries her. */
function air(m: Move, f: number): V3 {
  const a = bones(m, f), b = bones(m, Math.max(0, f - 0.5)), on = ((m.gone?.(f) ?? 0) - (m.gone?.(Math.max(0, f - 0.5)) ?? 0)) * 2 * 30 + (m.stride ? (m.stride * 39.19 * 30) / (m.name.startsWith('big') ? 24 : m.frames) : 0), v = m.loop !== undefined && f < 0.5 ? ([0, 0, 0] as V3) : mul(sub(a.s.neck, b.s.neck), 60);
  // (never from behind her: her veil and her habit stream back)
  return [Math.min(-40, (a.wind[0] || nothing[0]) - 0.5 * Math.max(-60, v[0]) - 0.75 * on), nothing[1] - 0.3 * v[1], 0];
}
export function clothOf(name: string): Cloth[] {
  const was = HUNG.get(name); if (was) return was;
  const m = MOVES[name], at = (f: number): Skeleton => bones(m, f).s; let from: Follows | undefined;
  if (m.after) {
    const b = MOVES[m.after[0]], N = 4, end = m.after[1]; from = new Follows(bones(b, 0).s, nothing);
    for (let f = 0; f < end; f++) for (let i = 1; i <= N; i++) from.step(bones(b, f + i / N).s, air(b, f + i / N), ((f + i / N) / b.frames) * 1.3, FR / N);
  }
  const out = drape(at, m.frames, { wind: (f) => air(m, f), beats: m.beats ?? 1, loop: m.loop !== undefined, ...(from ? { from } : {}) });
  // (what ends as she stands ends with her cloth as it hangs there)
  if (/^(tap\d(_near)?$|big_end|hold_end|struck|roll)/.test(name)) { const rest = clothOfStanding('stand')[0], N = 7; for (let i = m.frames - N; i < m.frames; i++) { const u = (i - (m.frames - N) + 1) / N, e = u * u * (3 - 2 * u); out[i] = out[i].map((s, a) => s.map((r, b) => r.map((p, c) => lerp3(p, rest[a][b][c], e)))); } }
  HUNG.set(name, out); return out;
}
