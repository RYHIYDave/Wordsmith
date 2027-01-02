// WHAT HER IRON LEAVES IN THE AIR: one broad painted band along the way the head has gone, white at the iron, clear cyan behind it, deeper strokes running out behind as a brush leaves them, to points (as the
// Assassin's: assassin_stroke.ts). It lies in her room where the head has been, so that it goes behind her where the head does. A layer of its own over her (tools/first/bake.ts `over`).
// AND HER SHIELD AS IT BLOWS APART: its own planes and what they break into, flung out ahead.
import { CF_CANVAS } from './cleric_bare';
import type { CfSide } from './cleric_bare';
import { CF_FLAIL } from './cleric_bones';
import { sideCam } from './cleric';
import { Form, paint, tones } from './cleric_paint';
import type { Cam, Stuff } from './cleric_paint';
import { MOVES, clamp, poseOf } from './cleric_blows';
import type { Move } from './cleric_blows';
import { add, cross, dot, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

/** Darkest first; each the same as one of the game's own row of it (godot/scripts/swipe_true.gd TONES), so that a word can colour it. */
const AIR: Stuff = { tones: tones('#167fb4', '#22b4d6', '#3fd9e8', '#9df6f2', '#ffffff'), shade: (d) => d.u, glows: true, whole: 1, bold: 1.15, under: 0, takes: 0 };
const HANGS = 3, chance = (a: number, b = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
type P3 = [number, number, number];
/** The band in picture `i`: from picture `from` to `T`, `late` 0 to 1 how far it is gone; `long`: dots at the most. */
function band(f: Form, m: Move, from: number, T: number, late: number, cam: Cam, broad: number, long: number, gone: (f: number) => number): void {
  const { right, up, eye } = cam, seen = (p: V3): P3 => [dot(p, right), dot(p, up), dot(p, eye)];
  const where = (g: number): P3 => { const p = m.at(g).iron, d = gone(T) - gone(g); return seen([p[0] - d, p[1], p[2]]); };
  if (T - from < 0.5) return;
  const raw: P3[] = [], n = Math.ceil((T - from) * 30);
  for (let k = 0; k <= n; k++) { const q = where(from + ((T - from) * k) / n), l = raw[raw.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.5) raw.push(q); }
  const back: P3[] = [raw[raw.length - 1]];
  let need = 2;
  for (let k = raw.length - 1; k > 0 && back.length < long / 2; k--) {
    let p = raw[k]; const q = raw[k - 1];
    for (;;) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < need) { need -= d; break; } const u = need / d; p = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]; back.push(p); need = 2; }
  }
  if (back.length < 7) return;
  let pts = back.reverse();
  for (let r = 0; r < 16; r++) pts = pts.map((p, k) => (k === 0 || k === pts.length - 1 ? p : ([0, 1, 2].map((c) => (pts[k - 1][c] + 2 * p[c] + pts[k + 1][c]) / 4) as P3)));
  const N = pts.length, nor = pts.map((_, k) => { const p = pts[Math.max(0, k - 2)], q = pts[Math.min(N - 1, k + 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  let bend = 0; for (let k = 3; k < N - 3; k++) bend += nor[k - 3][0] * nor[k + 3][1] - nor[k - 3][1] * nor[k + 3][0];
  const sign = Math.sign(bend) || 1, left = late ** 1.2 * 0.85, wide = broad * (1 - 0.5 * late) * clamp(0.45 + (N * 2) / 110);
  // (drawn flat where it goes straight toward the eye or away: no broader than it is long)
  const W = (k: number): number => { const u = clamp((k - left) / (1 - left)), end = clamp(((1 - k) * (N - 1) * 2 + 2) / (wide * 0.7)); return wide * u ** 0.75 * Math.sqrt(end); };
  const at = (k: number, v: number): V3 => { const p = pts[k], w = W(k / (N - 1)), o = (v - 0.42) * w, x = p[0] + nor[k][0] * sign * o, y = p[1] + nor[k][1] * sign * o; return add(add(mul(right, x), mul(up, y)), mul(eye, p[2] - 4)); };
  const LANES: readonly (readonly [number, number, number, number])[] = [[0, 0.2, 0.4, 0.86], [0.2, 0.42, 0.9, 1], [0.42, 0.52, 0.0, 0.76], [0.52, 0.72, 0.5, 0.94], [0.72, 0.8, -0.8, 0.52], [0.8, 1, -0.5, 0.72]];
  f.begin('air', AIR);
  const quad = (p: V3, q: V3, r: V3, s: V3, l: number): void => { f.tri(p, q, r, eye, eye, eye, [l, 0], [l, 0], [l, 0]); f.tri(p, r, s, eye, eye, eye, [l, 0], [l, 0], [l, 0]); };
  for (let k = 0; k < N - 1; k++) {
    const u = ((k + 0.5) / (N - 1) - left) / (1 - left); if (u <= 0.015) continue;
    LANES.forEach(([v0, v1, pale, far], j) => { if (1 - u <= far - 0.08 * chance(j, 3)) quad(at(k, v0), at(k + 1, v0), at(k + 1, v1), at(k, v1), clamp(0.9 + 3.0 * u ** 1.5 + pale - 1.3 * late, 0, 4)); });
  }
}
/** THE SHIELD BLOWN APART: picture `i` of the ward let go, from the one it goes in. Its own planes come apart along their seams: thirteen great pieces, each a cut stone of light with a bright face, a middle one and a
 *  deep one, each with a tumble of its own, flung out AHEAD as far as the move reaches (three tiles), a few splinters among them; and for two pictures the ring of its edge, running out. */
const BURSTS = 3, LASTS = 11, REACH = 3 * 39.19;
function shards(f: Form, i: number, cam: Cam): void {
  const t = i - BURSTS; if (t < 0 || t > LASTS) return;
  const p = poseOf(MOVES.hold_end, 2.9), sh = p.shield, g = 1.5, eye = cam.eye, k = t / (LASTS + 0.5), out = 0.06 + 0.94 * (1 - (1 - k) ** 1.9), W = 13.5 * g, UP = 17 * g, DN = 25 * g;
  const P2 = (u: number, v: number): V3 => add(sh.c, add(mul(sh.l, u), mul(sh.u, v))), fits = (q: V3): boolean => { const [x, y] = cam.at(q); return x > 3 && y > 3 && x < CF_CANVAS.w - 3 && y < CF_CANVAS.h - 3; };
  if (t < 2) { // (its edge, a bright ring that runs out and forward)
    f.begin('ring', AIR);
    const E = [[0, UP], [W, UP * 0.8], [W, -DN * 0.22], [0, -DN], [-W, -DN * 0.22], [-W, UP * 0.8]], s = t ? 1.75 : 1.28, far = t ? 26 : 10, th = t ? 2.6 : 4.2;
    E.forEach((a, n) => { const b = E[(n + 1) % 6], A = add(P2(a[0] * s, a[1] * s), mul(sh.n, far)), Z = add(P2(b[0] * s, b[1] * s), mul(sh.n, far)), m = add(sh.c, mul(sh.n, far)), ai = add(A, mul(norm(sub(m, A)), th)), zi = add(Z, mul(norm(sub(m, Z)), th)); if (![A, Z].every(fits)) return; const c = t ? 3 : 4; f.tri(A, Z, zi, eye, eye, eye, [c, 0], [c, 0], [c, 0]); f.tri(A, zi, ai, eye, eye, eye, [c, 0], [c, 0], [c, 0]); });
  }
  f.begin('shards', AIR);
  // (the pieces as they lie in it: across, up; each a corner fan)
  const q = (x: number, y: number): [number, number] => [x * W, y > 0 ? y * UP : y * DN], PIECES: [number, number][][] = [
    [q(0, 1), q(0.55, 0.9), q(0.3, 0.35), q(-0.1, 0.45)], [q(0.55, 0.9), q(1, 0.8), q(0.95, 0.25), q(0.3, 0.35)], [q(0, 1), q(-0.1, 0.45), q(-0.45, 0.3), q(-0.6, 0.9)], [q(-0.6, 0.9), q(-0.45, 0.3), q(-1, 0.2), q(-1, 0.8)],
    [q(0.3, 0.35), q(0.95, 0.25), q(1, -0.22), q(0.45, -0.12)], [q(-0.1, 0.45), q(0.3, 0.35), q(0.45, -0.12), q(0, -0.1)], [q(-0.45, 0.3), q(-0.1, 0.45), q(0, -0.1), q(-0.5, -0.15)], [q(-1, 0.2), q(-0.45, 0.3), q(-0.5, -0.15), q(-1, -0.22)],
    [q(0.45, -0.12), q(1, -0.22), q(0.55, -0.6), q(0.25, -0.5)], [q(0, -0.1), q(0.45, -0.12), q(0.25, -0.5), q(-0.15, -0.55)], [q(-0.5, -0.15), q(0, -0.1), q(-0.15, -0.55), q(-0.5, -0.62)], [q(0.25, -0.5), q(0.55, -0.6), q(0, -1)], [q(-0.15, -0.55), q(0.25, -0.5), q(0, -1), q(-0.5, -0.62)],
  ];
  const turn = (v: V3, ax: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a); return add(add(mul(v, c), mul(cross(ax, v), s)), mul(ax, dot(ax, v) * (1 - c))); };
  PIECES.forEach((C, n) => {
    const m: [number, number] = [C.reduce((v, c) => v + c[0], 0) / C.length, C.reduce((v, c) => v + c[1], 0) / C.length], far = REACH * (0.62 + 0.38 * chance(n, 3)) - 40, wide = 1 + (0.55 + 0.7 * chance(n, 4)) * out, size = 1.12 * (k < 0.62 ? 1 : Math.max(0, 1 - ((k - 0.62) / 0.38) ** 1.4));
    if (size < 0.15) return;
    const at = add(P2(m[0] * wide, m[1] * (1 + 0.45 * out) - 26 * k * k * (0.5 + chance(n, 6))), mul(sh.n, 4 + far * out)), ax = norm([chance(n, 7) - 0.5, chance(n, 8) - 0.5, chance(n, 9) - 0.5] as V3), a = (chance(n, 10) < 0.5 ? -1 : 1) * (0.5 + 2.6 * chance(n, 11)) * out * 1.6;
    if (at[2] < 3) return;
    const at3 = (c: [number, number], up = 0): V3 => add(at, turn(mul(add(add(mul(sh.l, c[0] - m[0]), mul(sh.u, c[1] - m[1])), mul(sh.n, up)), size), ax, a)), peak = at3([m[0] * 1.0 + 1.5, m[1] + 1.5], 4.5), V = C.map((c) => at3(c));
    if (!V.every(fits)) return;
    // (cut like a stone: each face its own tone by how it is turned to the light; whiter while it is young)
    const young = clamp(1 - k * 1.5), L = norm([-0.3, 0.45, 0.85] as V3);
    V.forEach((v, e) => { const w = V[(e + 1) % V.length]; let nn = norm(cross(sub(w, v), sub(peak, v)), eye); if (dot(nn, eye) < 0) nn = mul(nn, -1); const c = clamp(1.5 + 2.1 * Math.max(0, dot(nn, L)) + (e % 2 ? -0.7 : 0.35) + 1.2 * young, 0, 4); f.tri(v, w, peak, eye, eye, eye, [c, 0], [c, 0], [c, 0]); });
  });
  for (let n = 0; n < 12; n++) {
    const life = 0.5 + 0.4 * chance(n, 21); if (k > life) continue;
    const u = (chance(n, 22) * 2 - 1) * W, v = -DN * 0.7 + chance(n, 23) * (UP + DN) * 0.8, at = add(P2(u * (1 + 1.3 * out), v * (1 + 0.6 * out) - 30 * k * k), mul(sh.n, 6 + (40 + 80 * chance(n, 24)) * out)), d = norm(add(sh.n, mul(sh.l, u / W * 0.8))), fl = norm(sub(d, mul(eye, dot(d, eye))), sh.u), ac = cross(eye, fl), s = 3.4 * (1 - (k / life) ** 2) + 0.8, c = clamp(4 - 2.6 * (k / life), 0, 4);
    if (at[2] < 2 || ![-9, 9].every((e) => fits(add(at, mul(cam.right, e))) && fits(add(at, mul(cam.up, e))))) continue; f.tri(add(at, mul(fl, s * 1.8)), add(at, mul(ac, s * 0.6)), add(at, mul(fl, -s)), eye, eye, eye, [c, 0], [c, 0], [c, 0]);
  }
}
const ROUNDS = /^big_(1|2|3|walk|walk_2|walk_3)$/;
/** Which pictures have something over her. */
export const flies = (name: string, i: number): boolean => { const m = MOVES[name]; return name === 'hold_end' ? i >= BURSTS && i <= BURSTS + LASTS : name === 'big_in' || name === 'big_walk_in' ? i > 12 : ROUNDS.test(name) || (m?.cut !== undefined && i >= m.cut[0] && i <= m.cut[1] + HANGS); };
/** What lies over her in picture `i` of a move from a side; null: nothing. `hers`: how near each dot of her is. */
export function airOf(name: string, i: number, side: CfSide, hers: () => { z: ArrayLike<number>; d: ArrayLike<number> }): Uint8ClampedArray | null {
  if (!flies(name, i)) return null;
  const m = MOVES[name], cam = sideCam(side), f = new Form(), gone = m.gone ?? ((): number => 0);
  if (name === 'hold_end') shards(f, i, cam);
  else if (m.cut) { const [a, b] = m.cut, T = Math.min(i, b); band(f, m, a - 1.2, T, clamp((i - b) / (HANGS + 0.6)), cam, name.startsWith('tap3') ? 24 : name.startsWith('tap1') ? 23 : 27, name.startsWith('tap3') ? 215 : 230, gone); }
  else {
    // (round over her head: behind the iron a good half of its way, in the same place each round)
    const w = name.endsWith('_3') ? 2 : name.endsWith('_2') ? 1 : 0, back = [5.5, 5.5, 5][w], at = m.loop !== undefined && i - back < 0 ? i + (m.loop === 0 ? m.frames : 0) : i, from = Math.max(m.loop ? 0 : -99, at - back);
    band(f, { ...m, at: (g) => m.at(m.loop === 0 ? ((g % m.frames) + m.frames) % m.frames : Math.max(0, g)) }, name.endsWith('in') ? Math.max(8, from) : from, at, 0, cam, [13, 15, 18][w], [150, 230, 300][w], gone);
  }
  const p = paint(f, cam, { rim: null }), d = new Uint8ClampedArray(p.px.d), h = hers();
  let any = false;
  for (let k = 0; k < CF_CANVAS.w * CF_CANVAS.h; k++) if (d[k * 4 + 3]) { if (h.d[k * 4 + 3] && h.z[k] > p.z[k]) d[k * 4 + 3] = 0; else any = true; }
  return any ? d : null;
}
void CF_FLAIL;
