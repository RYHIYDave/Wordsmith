// THE ASSASSIN'S BLOWS AS PICTURES: his bones at a moment (assassin_moves.ts), his cloak as it has come there (assassin_cloth.ts), what his blades leave in the air, and the
// figure's painter over all of it (assassin.ts). One picture for one side: `frame(move, i, side)`.
//   WHAT A BLADE LEAVES: a black cut with an edge of jade: the very sheet the blade has gone over, thin where it began, as broad as the blade is long where it is now; there at once, torn from
//   its old end, gone in three pictures. It lies behind him: he is never covered.
import type { Px } from '../../engine/px';
import { AF_BODY, AF_DAGGER } from './assassin_bones';
import type { AfSide } from './assassin_bones';
import { cloakThrough, clothNow, paintAssassin } from './assassin';
import { BREEZE, WAYS } from './assassin_ways';
import { Cloak, LINES, POINTS, ROWS, WHOLE } from './assassin_cloth';
import type { Hang } from './assassin_cloth';
import type { Form, Stuff } from './assassin_paint';
import { tones } from './assassin_paint';
import { FR, MOVES, TILE, posed } from './assassin_moves';
import type { AfMove } from './assassin_moves';
import { hash } from '../kit';
import { add, heading, lerp3, mul, solve } from '../skeleton';
import type { Posed, Skeleton, V3 } from '../skeleton';

const H = 1 / 240, LIGHT_WIND: V3 = BREEZE;
/** How far the game has carried him at a moment of his third (dots): from before them to beyond them, in the time of three pictures. */
const CARRY = 2.3 * TILE, FROM = 5 * FR, FOR = 3 * FR;
const gone = (m: AfMove, t: number): number => { if (m.gone) return m.gone(t); if (m.name !== 'tap3') return 0; const u = Math.max(0, Math.min(1, (t - FROM) / FOR)); return CARRY * u * u * (3 - 2 * u); };
const HUNG = new Map<string, { rows: Hang[]; end: Cloak }>(), WAITING = new Map<string, Cloak>();
const WAY = new Map<string, Hang[]>();
/** The cloak of what is no blow: he stands, he runs (assassin_ways.ts). */
function wayOf(name: string): Hang[] { let r = WAY.get(name); if (!r) { const w = WAYS.find((x) => x.name === name); if (!w) throw new Error(name); WAY.set(name, (r = cloakThrough({ ...w, pose: (t) => w.pose(t) }))); } return r; }
const standing = (): Hang[] => wayOf('stand');
/** Another cloak, hanging as this one does. */
function likeness(c: Cloak, now: ReturnType<typeof clothNow>): Cloak {
  const n = new Cloak(now), from = c as unknown as { p: number[][]; q: number[][] }, to = n as unknown as { p: number[][]; q: number[][] };
  from.p.forEach((p, i) => { to.p[i] = [...p]; to.q[i] = [...from.q[i]]; });
  return n;
}
/** THE CLOAK STAYS HIS BACK'S: nothing of it before the front of his shoulders, nothing over the root of his neck; what comes there is put back, and has lost its swing. */
function behind(s: Skeleton, P: number[][], Q: number[][], cols: number): void {
  // (down to his hips it lies along his back however he is bent, its outer side out: folded low he wears it like a shell; the points below are free)
  const [bf, , bu] = s.upper, sp = [s.waist[0] - s.neck[0], s.waist[1] - s.neck[1], s.waist[2] - s.neck[2]], sl = Math.hypot(sp[0], sp[1], sp[2]) || 1;
  for (let k = cols; k < (WHOLE + 3) * cols; k++) {
    const i = Math.floor(k / cols), j = k % cols, top = P[j], L = (POINTS[Math.floor(j / LINES)].long * i) / (ROWS - 1), w = 0.075 * (1 - i / (WHOLE + 4)), p = P[k], q = Q[k];
    for (let c = 0; c < 3; c++) { const want = top[c] + (sp[c] / sl) * L * 0.96 - bf[c] * Math.min(5, 1.2 * i) - bu[c] * 0.5, d = (want - p[c]) * w; p[c] += d; q[c] += d * 0.6; }
  }
  const [f, , u] = s.upper, a = Math.hypot(f[0], f[1]) || 1, ah: V3 = [f[0] / a, f[1] / a, 0], n = s.neck, mean = 1.5;
  for (let k = cols; k < P.length; k++) {
    const p = P[k], q = Q[k], d = [p[0] - n[0], p[1] - n[1], p[2] - n[2]], over = d[0] * ah[0] + d[1] * ah[1] - mean, up = d[0] * u[0] + d[1] * u[1] + d[2] * u[2] - 1;
    if (over > 0) for (let c = 0; c < 2; c++) { p[c] -= ah[c] * over * 0.12; q[c] += (p[c] - q[c]) * 0.06; }
    if (up > 0) for (let c = 0; c < 3; c++) { p[c] -= u[c] * up * 0.1; q[c] += (p[c] - q[c]) * 0.05; }
    // (a little more of its own weight than smoke has, so that it comes down in the time between two blows)
    p[2] -= 360 * H * H;
  }
}
/** His cloak through a whole move, every picture of it, and as it is at the end. A move that comes out of another begins with that one's. */
export function cloakOf(name: string): { rows: Hang[]; end: Cloak } {
  const had = HUNG.get(name);
  if (had) return had;
  const m = MOVES[name], at = (t: number): Skeleton => posed(m, t).s, span = (m.frames - 1) / m.fps, first = clothNow(at(0), LIGHT_WIND);
  let c: Cloak;
  if (m.after) { cloakOf(m.after.move); c = likeness(WAITING.get(`${m.after.move}|${Math.round(m.after.t * m.fps)}`) as Cloak, first); }
  else { c = new Cloak(first); for (let i = 0; i < 600; i++) c.step(first, H); }
  const rows: Hang[] = [], lap = m.frames / m.fps, laps = m.loop ? 3 : 1, { p: P, q: Q } = c as unknown as { p: number[][]; q: number[][] }, cols = first.top.length;
  for (let l = 0; l < laps; l++) {
    const n = Math.round((m.loop ? lap : span) / H), every = 1 / m.fps / H;
    for (let i = 0; i <= n; i++) {
      const t = i * H;
      if (l === laps - 1 && rows.length < m.frames && i >= Math.round(rows.length * every)) { rows.push(c.rows()); if (Object.values(MOVES).some((o) => o.after?.move === name && Math.round(o.after.t * o.fps) === rows.length - 1)) WAITING.set(`${name}|${rows.length - 1}`, likeness(c, clothNow(at(Math.min(span, t)), LIGHT_WIND))); }
      if (i === n) break;
      // (more than half of his own haste goes over into it: else a blow of one picture would crack it like a whip)
      { const a = at(m.loop ? t % lap : t).neck, b = at(m.loop ? (t + H) % lap : Math.min(span, t + H)).neck; for (let k = cols; k < P.length; k++) for (let x = 0; x < 3; x++) { const d = (b[x] - a[x]) * 0.62; P[k][x] += d; Q[k][x] += d; } }
      const v = (gone(m, t + H) - gone(m, t)) / H, dd = gone(m, t + 2 * H) - 2 * gone(m, t + H) + gone(m, t), g = 1 + 0.5 * Math.sin(t * 3);
      c.step(clothNow(at(m.loop ? (t + H) % lap : Math.min(span, t + H)), [LIGHT_WIND[0] * g - v * 0.6, LIGHT_WIND[1] * g, 0]), H);
      // (he is carried, his cloak is not)
      if (dd) for (let k = cols; k < P.length; k++) P[k][0] -= dd * 0.6;
      // (and it never comes past him when he stops: what swings forward over his shoulders is held behind them, and falls)
      behind(at(m.loop ? (t + H) % lap : Math.min(span, t + H)), P, Q, cols);
    }
  }
  while (rows.length < m.frames) rows.push(rows[rows.length - 1]);
  // (what ends in his guard ends as he stands there, his cloak too: laid back where it hangs then, little by little)
  if (m.home) {
    const rest = standing()[0], N = 9;
    for (let i = m.frames - N; i < m.frames; i++) { const u = (i - (m.frames - N) + 1) / N, e = u * u * (3 - 2 * u); rows[i] = rows[i].map((r, a) => r.map((p, b) => lerp3(p, rest[a][b], e))); }
  }
  const o = { rows, end: c };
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
  ...Object.fromEntries(['stand', 'run'].map((n) => { const w = WAYS.find((x) => x.name === n) as (typeof WAYS)[number]; return [n, { frames: w.frames, fps: w.fps, loop: true }]; })),
  ...Object.fromEntries(Object.values(MOVES).map((m) => [m.name, { frames: m.frames, fps: m.fps, loop: false, hit: m.hit }])),
};
/** Where the two points are and the two fists, at a picture: right, left. */
export interface Ends { tip: V3; tip2: V3; root: V3; root2: V3 }
export function frame(name: string, i: number, side: AfSide): { px: Px; s: Skeleton; ends: Ends } {
  const way = WAYS.find((x) => x.name === name);
  if (way && !MOVES[name]) {
    const q = way.pose(i / way.fps) as Posed, s = solve(AF_BODY, q), f = paintAssassin(q, s, side, { cloak: wayOf(name)[i] });
    return { px: f.drawn.px, s, ends: { tip: f.held.r.tip, tip2: f.held.l.tip, root: s.handR, root2: s.handL } };
  }
  const m = MOVES[name], { s, q } = posed(m, i / m.fps), cloak = cloakOf(name).rows[i];
  const f = paintAssassin(q, s, side, { cloak, with: (form, cam) => (m.swept ?? []).forEach(([hand, a, b], n) => { if (i >= a) cut(form, m, hand, a, b, i, cam.eye, n); }) });
  return { px: f.drawn.px, s, ends: { tip: f.held.r.tip, tip2: f.held.l.tip, root: s.handR, root2: s.handL } };
}
/** Places in his own room at a picture, dots: the middle of each foot; the point and the fist of the blade that strikes in it. */
export function roomOf(name: string, i: number): Record<string, V3 | readonly V3[]> {
  const way = MOVES[name] ? null : WAYS.find((x) => x.name === name), { s, q } = way ? ((): { s: Skeleton; q: Posed } => { const p = way.pose(i / way.fps) as Posed; return { q: p, s: solve(AF_BODY, p) }; })() : posed(MOVES[name], i / MOVES[name].fps);
  const left = name === 'tap2' || name === 'tap3', h = left ? s.handL : s.handR;
  return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)], root: h, tip: add(h, mul(left ? heading(q.pAz, q.pEl) : heading(q.wAz, q.wEl), AF_DAGGER.tip)) };
}
