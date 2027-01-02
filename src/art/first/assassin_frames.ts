// THE ASSASSIN'S BLOWS AS PICTURES: his bones at a moment (assassin_moves.ts), his cloak as it has come there (assassin_cloth.ts), what his blades leave in the air, and the
// figure's painter over all of it (assassin.ts). One picture for one side: `frame(move, i, side)`.
//   What a blade leaves in the air is a layer of its own (assassin_stroke.ts).
import { Px } from '../../engine/px';
import { AF_BODY, AF_CANVAS, AF_DAGGER } from './assassin_bones';
import type { AfSide } from './assassin_bones';
import { cloakThrough, paintAssassin } from './assassin';
import { flowing } from './assassin_flow';
import type { Cape } from './assassin_flow';
import { falls } from './assassin_named';
import type { Dagger } from './assassin_named';
import { WAYS, wearing } from './assassin_ways';
import type { Hang } from './assassin_cloth';
import { FR, MOVES, posed } from './assassin_moves';
import type { AfMove } from './assassin_moves';
import { strokeOf } from './assassin_stroke';
import { add, heading, lerp3, mul, solve } from '../skeleton';
import type { Posed, Skeleton, V3 } from '../skeleton';

const gone = (m: AfMove, t: number): number => m.gone?.(t) ?? 0;
const HUNG = new Map<string, { rows: Hang[] }>();
const WAY = new Map<string, Hang[]>();
/** The cloak of what is no blow: he stands, he runs (assassin_ways.ts). */
function wayOf(name: string): Hang[] { if (name === 'run_out') return wayOf('run'); let r = WAY.get(name); if (!r) { const w = WAYS.find((x) => x.name === name); if (!w) throw new Error(name); const lap = w.frames / w.fps, mod = (t: number): number => ((t % lap) + lap) % lap;
    // (running it streams as in his blows, straight behind him)
    r = w.gone ? flowing(w.frames, w.fps, (t) => solve(AF_BODY, w.pose(mod(t)) as Posed), () => ({ air: [-0.5, 0, 0.1], floats: 1.3, long: 1.05 }), (t) => w.gone!(t), lap) : cloakThrough({ ...w, pose: (t) => w.pose(t) }); WAY.set(name, r); } return r; }
const standing = (): Hang[] => wayOf('stand');
/** His cloak through a whole move, every picture of it (assassin_flow.ts). A move that comes out of another begins with that one's. */
export function cloakOf(name: string): { rows: Hang[] } {
  const had = HUNG.get(name);
  if (had) return had;
  const m = MOVES[name], lap = m.frames / m.fps, span = (m.frames - 1) / m.fps;
  const at = (t: number): Skeleton => (m.loop ? posed(m, ((t % lap) + lap) % lap) : t >= 0 ? posed(m, Math.min(span, t)) : m.after ? posed(MOVES[m.after.move], Math.max(0, m.after.t + t)) : posed(m, 0)).s;
  const cape = (t: number): Cape => (t >= 0 || !m.after ? m.cape?.(m.loop ? ((t % lap) + lap) % lap : Math.max(0, t)) : MOVES[m.after.move].cape?.(Math.max(0, m.after.t + t))) ?? {};
  const rows = flowing(m.frames, m.fps, at, cape, (t) => gone(m, t), m.loop ? lap : 0);
  // (what ends in his guard ends as he stands there, his cloak too: laid back where it hangs then, little by little)
  const rest = standing()[0], mix = (i: number, e: number): void => { rows[i] = rows[i].map((r, a) => r.map((p, b) => lerp3(p, rest[a][b], e))); };
  if (m.home) { const N = 9; for (let i = Math.max(0, m.frames - N); i < m.frames; i++) { const u = (i - (m.frames - N) + 1) / N; mix(i, u * u * (3 - 2 * u)); } }
  if (m.fromStand) for (let i = 0; i < Math.min(4, m.frames); i++) mix(i, 1 - i / 4);
  const o = { rows };
  HUNG.set(name, o);
  return o;
}

/** His lists: how many pictures, how many a second, whether it goes round, the picture the blow lands in. */
export const LISTS: Record<string, { frames: number; fps: number; loop: boolean; hit?: number }> = {
  ...Object.fromEntries(['stand', 'run', 'run_out', 'town_stand', 'town_run'].map((n) => { const w = WAYS.find((x) => x.name === n) as (typeof WAYS)[number]; return [n, { frames: w.frames, fps: w.fps, loop: true }]; })),
  ...Object.fromEntries(Object.values(MOVES).map((m) => [m.name, { frames: m.frames, fps: m.fps, loop: false, hit: m.hit }])),
};
/** Where the two points are and the two fists, at a picture: right, left. */
export interface Ends { tip: V3; tip2: V3; root: V3; root2: V3 }
/** How loose cloth on his two hands hangs at picture `i`: by how they came there. */
function hangsAt(name: string, i: number): readonly [V3, V3] {
  const way = MOVES[name] ? undefined : WAYS.find((x) => x.name === name), m = MOVES[name], fps = way?.fps ?? m.fps, n = way?.frames ?? m.frames, loop = way ? true : !!m.loop;
  const at = (k: number): { s: Skeleton; far: number } => { const lap = Math.floor(k / n), j = loop ? k - lap * n : Math.max(0, k), t = j / fps; return way ? { s: solve(AF_BODY, way.pose(t) as Posed), far: (way.gone?.(t) ?? 0) + lap * (way.gone?.(n / fps) ?? 0) } : { s: posed(m, t).s, far: gone(m, t) }; };
  const a = at(i), b = at(i - 2), v = (p: V3, q: V3): V3 => mul(add(p, [a.far - b.far - q[0], -q[1], -q[2]]), fps / 2);
  return [falls(v(a.s.handR, b.s.handR)), falls(v(a.s.handL, b.s.handL))];
}
export function frame(name: string, i: number, side: AfSide, plain = false, arm?: Dagger): { px: Px; z: Float32Array; s: Skeleton; ends: Ends } {
  const way = WAYS.find((x) => x.name === name);
  if (way && !MOVES[name]) {
    const q = way.pose(i / way.fps) as Posed, s = solve(AF_BODY, q), f = paintAssassin(q, s, side, { cloak: wayOf(name)[i], ...wearing(way), ...(arm ? { arm, hangs: hangsAt(name, i) } : {}) });
    return { px: f.drawn.px, z: f.drawn.z, s, ends: { tip: f.held.r.tip, tip2: f.held.l.tip, root: s.handR, root2: s.handL } };
  }
  const m = MOVES[name], { s, q } = posed(m, i / m.fps), cloak = cloakOf(name).rows[i], c = m.cape?.(i / m.fps) ?? {};
  const f = paintAssassin(q, s, side, { cloak, lit: (c.open ?? 0) > 0.5, whole: c.open ? 1.6 + 3.4 * c.open : c.wrap ? 3 : 2, ...(arm ? { arm, hangs: hangsAt(name, i) } : {}) });
  // (for looking at: his trail laid over him, as the game lays it)
  const over = plain ? null : strokeOf(name, i, side, () => ({ z: f.drawn.z, d: f.drawn.px.d }));
  if (over) for (let k = 0; k < over.length; k += 4) if (over[k + 3]) for (let c = 0; c < 4; c++) f.drawn.px.d[k + c] = over[k + c];
  return { px: m.sink?.[i] ? sunk(f.drawn.px, m.sink[i]) : f.drawn.px, z: f.drawn.z, s, ends: { tip: f.held.r.tip, tip2: f.held.l.tip, root: s.handR, root2: s.handL } };
}
/** HE IS `d` DOTS DEEP IN HIS OWN SHADOW: so much lower on the picture, and what is under the near rim of it is not seen. */
export const POOL = { rx: 27, ry: 13 } as const;
function sunk(p: Px, d: number): Px {
  const q = new Px(p.w, p.h), { ax, ay } = AF_CANVAS;
  if (d >= 99) return q;
  for (let y = d; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const u = (x + 0.5 - ax) / POOL.rx, rim = ay + (Math.abs(u) < 1 ? POOL.ry * Math.sqrt(1 - u * u) : -0.5 * (Math.abs(x - ax) - POOL.rx));
    if (y > rim) continue;
    const a = ((y - d) * p.w + x) * 4, b = (y * p.w + x) * 4;
    for (let c = 0; c < 4; c++) q.d[b + c] = p.d[a + c];
  }
  // (a blade whose hand is still under would hang in the air by itself: only what is one with him is seen)
  const of = new Int32Array(p.w * p.h), big = [0, 0];
  for (let n = 0, k = 1; n < of.length; n++) {
    if (of[n] || !q.d[n * 4 + 3]) continue;
    const go = [n]; let size = 0; of[n] = k;
    while (go.length) {
      const v = go.pop() as number; size++;
      for (const o of [v - 1, v + 1, v - p.w, v + p.w]) if (o >= 0 && o < of.length && !of[o] && q.d[o * 4 + 3]) { of[o] = k; go.push(o); }
    }
    if (size > big[1]) { big[0] = k; big[1] = size; }
    k++;
  }
  for (let n = 0; n < of.length; n++) if (of[n] && of[n] !== big[0]) q.d.fill(0, n * 4, n * 4 + 4);
  return q;
}
/** Places in his own room at a picture, dots: the middle of each foot; the point and the fist of the blade that strikes in it. */
export function roomOf(name: string, i: number): Record<string, V3 | readonly V3[]> {
  const way = MOVES[name] ? null : WAYS.find((x) => x.name === name), { s, q } = way ? ((): { s: Skeleton; q: Posed } => { const p = way.pose(i / way.fps) as Posed; return { q: p, s: solve(AF_BODY, p) }; })() : posed(MOVES[name], i / MOVES[name].fps);
  const left = name === 'tap2' || name === 'step_over', h = left ? s.handL : s.handR;
  return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)], root: h, tip: add(h, mul(left ? heading(q.pAz, q.pEl) : heading(q.wAz, q.wEl), AF_DAGGER.tip)) };
}
