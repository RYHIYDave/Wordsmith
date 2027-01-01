// THE ASSASSIN'S BLOWS AS PICTURES: his bones at a moment (assassin_moves.ts), his cloak as it has come there (assassin_cloth.ts), what his blades leave in the air, and the
// figure's painter over all of it (assassin.ts). One picture for one side: `frame(move, i, side)`.
//   WHAT A BLADE LEAVES: a black cut with an edge of jade: the very sheet the blade has gone over, thin where it began, as broad as the blade is long where it is now; there at once, torn from
//   its old end, gone in three pictures. It lies behind him: he is never covered.
import { Px } from '../../engine/px';
import { AF_BODY, AF_CANVAS, AF_DAGGER } from './assassin_bones';
import type { AfSide } from './assassin_bones';
import { cloakThrough, paintAssassin } from './assassin';
import { flowing } from './assassin_flow';
import type { Cape } from './assassin_flow';
import { WAYS, wearing } from './assassin_ways';
import type { Hang } from './assassin_cloth';
import type { Form, Stuff } from './assassin_paint';
import { tones } from './assassin_paint';
import { FR, MOVES, posed } from './assassin_moves';
import type { AfMove } from './assassin_moves';
import { hash } from '../kit';
import { add, heading, lerp3, mul, solve } from '../skeleton';
import type { Posed, Skeleton, V3 } from '../skeleton';

const gone = (m: AfMove, t: number): number => m.gone?.(t) ?? 0;
const HUNG = new Map<string, { rows: Hang[] }>();
const WAY = new Map<string, Hang[]>();
/** The cloak of what is no blow: he stands, he runs (assassin_ways.ts). */
function wayOf(name: string): Hang[] { let r = WAY.get(name); if (!r) { const w = WAYS.find((x) => x.name === name); if (!w) throw new Error(name); const lap = w.frames / w.fps, mod = (t: number): number => ((t % lap) + lap) % lap;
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
  if (m.fromStand) for (let i = 0; i < 4; i++) mix(i, 1 - i / 4);
  const o = { rows };
  HUNG.set(name, o);
  return o;
}

// ---------------------------------------------------------------------------------------------
// WHAT HIS BLADES LEAVE IN THE AIR.
const lit = (...c: string[]): Stuff => ({ tones: tones(...c), shade: (d) => d.u * (c.length - 1), glows: true, bold: 1.4, whole: 1, under: 0, takes: 0 });
const PITCH = lit('#05060f', '#080a18', '#0c1222'), JADE_EDGE = lit('#0f665f', '#1a9577', '#34d08e', '#a4f8c0'), WHITE = lit('#a4f8c0', '#f4fff6');
/** One cut, as it is seen in picture `i`: from the moment `a` it began to where the blade is, or to `b`. */
function cut(f: Form, m: AfMove, hand: 'r' | 'l', a: number, b: number, i: number, eye: V3, no: number): void {
  const now = Math.min(i, b), age = i - b, old = a - 1 + 0.12 + Math.max(0, i - a) * 0.42, N = 26, back = mul(eye, -16);
  if (age > 1) return;
  const rows = Array.from({ length: N + 1 }, (_, k) => {
    const u = k / N, t = old + (now - old) * u, { s, q } = posed(m, t * FR), h = hand === 'r' ? s.handR : s.handL, w = hand === 'r' ? heading(q.wAz, q.wEl) : heading(q.pAz, q.pEl);
    // (broad where it is now, a hair where it began; and in its last pictures thin all along)
    const wide = u ** 0.8 * (age > 0 ? 1 - age * 0.36 : 1) * (1 - 0.35 * Math.max(0, (u - 0.93) / 0.07)), tip = AF_DAGGER.tip + 1.5, root = tip - (tip - AF_DAGGER.guard - 3) * wide, edge = Math.max(root, tip - 1.6 - 2.6 * u), at = (d: number): V3 => add(add(h, mul(w, d)), back);
    return { u, a: at(root), b: at(edge), c: at(tip) };
  });
  // (torn across into pieces, the oldest gone first)
  const torn = age > 0 ? 0.5 : 0, whole = (k: number): boolean => { const p = Math.floor(k / 3); return !torn || (hash(p, no, 7) * 0.5 + (k / N) * 0.8 > torn && (k % 3 !== 0 || hash(p, no, 11) > torn)); };
  const lay = (name: string, st: Stuff, x: 'a' | 'b', y: 'b' | 'c', from = 0): void => {
    f.begin(`${name}${hand}${no}`, st);
    for (let k = 0; k < N; k++) if (rows[k].u >= from && whole(k)) f.loft([[rows[k][x], rows[k][y]], [rows[k + 1][x], rows[k + 1][y]]], { open: true, hard: true, u: [rows[k].u, rows[k + 1].u] });
  };
  lay('dark', PITCH, 'a', 'b'); lay('jade', JADE_EDGE, 'b', 'c');
  if (age <= 0) { f.begin(`white${hand}${no}`, WHITE); for (let k = Math.floor(N * 0.55); k < N; k++) { const p = rows[k], q = rows[k + 1]; f.loft([[lerp3(p.b, p.c, 0.45), p.c], [lerp3(q.b, q.c, 0.45), q.c]], { open: true, hard: true, u: [p.u, q.u] }); } }
}
/** His lists: how many pictures, how many a second, whether it goes round, the picture the blow lands in. */
export const LISTS: Record<string, { frames: number; fps: number; loop: boolean; hit?: number }> = {
  ...Object.fromEntries(['stand', 'run', 'town_stand', 'town_run'].map((n) => { const w = WAYS.find((x) => x.name === n) as (typeof WAYS)[number]; return [n, { frames: w.frames, fps: w.fps, loop: true }]; })),
  ...Object.fromEntries(Object.values(MOVES).map((m) => [m.name, { frames: m.frames, fps: m.fps, loop: false, hit: m.hit }])),
};
/** Where the two points are and the two fists, at a picture: right, left. */
export interface Ends { tip: V3; tip2: V3; root: V3; root2: V3 }
export function frame(name: string, i: number, side: AfSide, plain = false): { px: Px; s: Skeleton; ends: Ends } {
  const way = WAYS.find((x) => x.name === name);
  if (way && !MOVES[name]) {
    const q = way.pose(i / way.fps) as Posed, s = solve(AF_BODY, q), f = paintAssassin(q, s, side, { cloak: wayOf(name)[i], ...wearing(way) });
    return { px: f.drawn.px, s, ends: { tip: f.held.r.tip, tip2: f.held.l.tip, root: s.handR, root2: s.handL } };
  }
  const m = MOVES[name], { s, q } = posed(m, i / m.fps), cloak = cloakOf(name).rows[i], c = m.cape?.(i / m.fps) ?? {};
  const f = paintAssassin(q, s, side, { cloak, lit: (c.open ?? 0) > 0.5, whole: c.open ? 1.6 + 3.4 * c.open : c.wrap ? 1.6 + 1.2 * c.wrap : 2, with: (form, cam) => (plain ? [] : m.swept ?? []).forEach(([hand, a, b], n) => { if (i >= a) cut(form, m, hand, a, b, i, cam.eye, n); }) });
  return { px: m.sink?.[i] ? sunk(f.drawn.px, m.sink[i]) : f.drawn.px, s, ends: { tip: f.held.r.tip, tip2: f.held.l.tip, root: s.handR, root2: s.handL } };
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
  return q;
}
/** Places in his own room at a picture, dots: the middle of each foot; the point and the fist of the blade that strikes in it. */
export function roomOf(name: string, i: number): Record<string, V3 | readonly V3[]> {
  const way = MOVES[name] ? null : WAYS.find((x) => x.name === name), { s, q } = way ? ((): { s: Skeleton; q: Posed } => { const p = way.pose(i / way.fps) as Posed; return { q: p, s: solve(AF_BODY, p) }; })() : posed(MOVES[name], i / MOVES[name].fps);
  const left = name === 'tap2' || name === 'tap3', h = left ? s.handL : s.handR;
  return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)], root: h, tip: add(h, mul(left ? heading(q.pAz, q.pEl) : heading(q.wAz, q.wEl), AF_DAGGER.tip)) };
}
