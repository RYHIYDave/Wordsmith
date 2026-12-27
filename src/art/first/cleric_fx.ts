// WHAT FLIES FROM THE CLERIC'S BLOWS (her figure: art/first/cleric.ts; how she moves: art/first/cleric_moves.ts). Painted by the painter she is painted with, as things that burn; each a torn,
// crisp piece in five clear tones of her light, nothing smooth, nothing laid on ready-made:
//   THE SWEEP   the way the head itself has gone in the last two pictures, as broad as the head: whole and white behind it, torn into bristles as it grows old; and
//               two thin streaks where the chain went. Broad where the head was fast, nothing where it was slow
//   SPLINTERS   thrown off the head the way it goes, when it meets something
//   THE SHIELD'S FACE   knocked out of the pane as she rams it: its facets fly on into them
//   THE SHIELD INTO THE HEAD   before the third blow the pane goes to pieces, they run up into the head, and it burns; where it strikes they burst out of it
import { Form, clamp, tones } from './cleric_paint';
import type { Cam, RGB, Stuff } from './cleric_paint';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { CF_FLAIL, CF_SHIELD } from './cleric_bones';
import { FR, HIT, MOVES, poseOf } from './cleric_moves';
import type { Move, Pose } from './cleric_flail';

/** Her light, darkest first; and the same where the iron is cold. */
export const CF_LIGHT = tones('#0f5c80', '#1fa6c2', '#74e8ee', '#d6fdf8', '#ffffff');
export const CF_IRONWIND = tones('#2f5a8c', '#5c94b8', '#a4d6e2', '#e6f8f6', '#ffffff');
const hash = (i: number, s: number, k: number): number => { let n = (i * 374761393 + s * 668265263 + k * 982451653) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const burns = (t: readonly RGB[]): Stuff => ({ tones: t, shade: (d) => d.u, glows: true, whole: 1, bold: 1.2 });
const STUFF = { light: burns(CF_LIGHT), iron: burns(CF_IRONWIND) };

interface Seen { iron: V3; ring: V3; tip: V3; side: V3; v: number }
/** Where the head was, the newest first, a dozen looks a picture; `side`: square to its way and to the eye. */
function wayOf(m: Move, t: number, back: number, eye: V3): Seen[] {
  const n = Math.max(2, Math.round(back * 12)), P = Array.from({ length: n + 1 }, (_, i) => { const p = poseOf(m, Math.max(0, t - (i / 12) * FR)); return { iron: p.iron, ring: p.chain[Math.floor(p.chain.length / 2)], tip: p.tip }; });
  let last: V3 = [0, 0, 1];
  return P.map((p, i) => {
    const a = P[Math.max(0, i - 1)].iron, b = P[Math.min(n, i + 1)].iron, d = sub(a, b), s = cross(d, eye);
    if (len(s) > 0.4) { const u = norm(s); last = dot(u, last) < 0 && i > 0 ? mul(u, -1) : u; }
    return { ...p, side: last, v: (len(d) * 12) / Math.max(1, Math.min(n, i + 1) - Math.max(0, i - 1)) };
  });
}
/** What flies off the picture is not laid at all: nothing is cut off by the picture's edge. */
let fits: (p: V3) => boolean = () => true;
const put = (f: Form, P: readonly V3[], eye: V3, U: readonly number[], loose = false): void => {
  if (loose && !P.every(fits)) return;
  for (let i = 1; i < P.length - 1; i++) f.tri(P[0], P[i], P[i + 1], eye, eye, eye, [U[0], 0], [U[i], 0], [U[i + 1], 0]); };

/** (for the force card) How long the longest bristle of a sweep is as it is painted: dots of the picture, seen through `at`. */
export function sweepLong(m: Move, t: number, eye: V3, back: number, seed: number, long: number, at: (p: V3) => readonly [number, number]): number {
  const W = wayOf(m, t, back, eye), N = 9, most = Math.max(...Array.from({ length: N }, (_, i) => { const k = ((i + 0.5) / N) * 2 - 1; return clamp(((i % 3 === 1 ? 0.82 : 0.46) + 0.34 * (hash(i, seed, 41) - 0.4) + 0.12 * (1 - k * k)) * long, 0.15, 1); }));
  let far = 0; for (let i = 0; i < Math.floor((W.length - 1) * most); i++) { const a = at(W[i].iron), b = at(W[i + 1].iron); far += Math.hypot(a[0] - b[0], a[1] - b[1]); }
  return far;
}
export function laySweep(f: Form, m: Move, t: number, eye: V3, o: { left?: number; seed?: number; hot?: boolean; back?: number; /** how long its bristles are (1) */ long?: number } = {}): void {
  const left = o.left ?? 1, seed = o.seed ?? 1, W = wayOf(m, t, o.back ?? 1.9, eye), M = W.length - 1, R = CF_FLAIL.spikes, stuff = o.hot ? STUFF.light : STUFF.iron, N = 9;
  const at = (a: number, k: number): { p: V3; v: number } => { const x = clamp(a) * M, i = Math.min(M - 1, Math.floor(x)), u = x - i, p = W[i], q = W[i + 1]; return { p: add(lerp3(p.iron, q.iron, u), mul(lerp3(p.side, q.side, u), k * R)), v: p.v + (q.v - p.v) * u }; };
  const S = 16, stroke = (name: string, where: (a: number) => { p: V3; w: V3 }, from: number, long: number, bright: number): void => {
    f.begin(name, stuff);
    for (let q = 0; q < S; q++) {
      const a0 = from + ((long - from) * q) / S, a1 = from + ((long - from) * (q + 1)) / S, A = where(a0), Z = where(a1), tone = (e: number): number => clamp(bright - 4.3 * Math.pow(e, 0.85), 0, 4);
      put(f, [add(A.p, A.w), sub(A.p, A.w), sub(Z.p, Z.w), add(Z.p, Z.w)], eye, [tone(q / S), tone(q / S), tone((q + 1) / S), tone((q + 1) / S)]);
    }
  };
  for (let i = 0; i < N; i++) {
    const k = ((i + 0.5) / N) * 2 - 1, h = hash(i, seed, 41), h2 = hash(i, seed, 77);
    if (left < 1 && h2 > left + 0.1) continue;
    // (three grooves its spikes cut run far back; what is between them is short)
    const long = clamp(((i % 3 === 1 ? 0.82 : 0.46) + 0.34 * (h - 0.4) + 0.12 * (1 - k * k)) * (o.long ?? 1), 0.15, 1), from = left < 1 ? 0.35 * (1 - left) * h : 0, half = (R / N) * (1.1 + 0.35 * h) * (left < 1 ? 0.45 + 0.55 * left : 1);
    stroke(`sweep${i}`, (a) => { const q = at(a, k * 0.98), e = clamp((a - from) / (long - from)), fast = clamp((q.v - 14) / 60); const j = Math.min(M, Math.round(a * M)); return { p: q.p, w: mul(W[j].side, half * fast * Math.sqrt(Math.max(0, 1 - Math.pow(e, 2.4)))) }; }, from, long, 4.9 - 1.1 * Math.abs(k) + 0.7 * (h2 - 0.5) - (left < 1 ? 1.3 * (1 - left) : 0));
  }
  // (where the middle of the chain went, and the haft's cap)
  if (left > 0.6) for (const [n, long, w, b] of [['ring', 0.42, 1.5, 2.9], ['tip', 0.3, 1.2, 2.2]] as const) stroke(`sweep${n}`, (a) => { const x = clamp(a) * M, i = Math.min(M - 1, Math.floor(x)), u = x - i; return { p: lerp3(W[i][n], W[i + 1][n], u), w: mul(W[i].side, w * clamp((W[i].v - 20) / 50) * Math.sqrt(Math.max(0, 1 - a / long))) }; }, 0, long, b);
}
/** Splinters thrown off a point: `way` how fast (dots a second), `t` seconds ago. Long thin triangles, their points ahead. */
export function laySplinters(f: Form, at: V3, way: V3, eye: V3, t: number, n: number, o: { seed?: number; wide?: number; size?: number; hot?: boolean; fall?: number } = {}): void {
  const seed = o.seed ?? 1, sp = len(way), dir = norm(way, [1, 0, 0]), l = norm(cross([0, 0, 1], dir), [0, 1, 0]), u = cross(dir, l), W = o.wide ?? 0.9, size = o.size ?? 1;
  f.begin('splinters', o.hot === false ? STUFF.iron : STUFF.light);
  for (let i = 0; i < n; i++) {
    const a = (hash(i, seed, 5) - 0.5) * 2 * W, b = (hash(i, seed, 9) - 0.3) * W, v = sp * (0.35 + 0.75 * hash(i, seed, 13)), d = norm(add(dir, add(mul(l, a), mul(u, b)))), life = 0.12 + 0.14 * hash(i, seed, 21), k = t / life;
    if (k >= 1 || t < 0) continue;
    const p = add(at, add(mul(d, v * t * (1 - 0.4 * k)), [0, 0, -(o.fall ?? 210) * t * t]));
    if (p[2] < 0.5) continue;
    const long = (7 + 7 * hash(i, seed, 3)) * size * (1 - 0.65 * k), wd = (1.7 + 1.1 * hash(i, seed, 4)) * size * (1 - 0.5 * k), x = norm(sub(d, mul(eye, dot(d, eye))), [1, 0, 0]), y = cross(x, eye), c = clamp(4.6 - 3 * k, 0, 4);
    put(f, [add(p, mul(x, long * 0.45)), add(p, mul(y, wd)), add(p, mul(x, -long * 0.55)), add(p, mul(y, -wd))], eye, [c, c, c - 1.2, c], true);
  }
}
/** A star of light where it strikes: few long uneven rays, two pictures at the most. */
export function layStar(f: Form, at: V3, eye: V3, along: V3, r: number, tone: number, seed = 1): void {
  const x = norm(sub(along, mul(eye, dot(along, eye))), [1, 0, 0]), y = cross(eye, x), n = 7;
  f.begin('star', STUFF.light);
  const P: V3[] = [];
  for (let i = 0; i < n * 2; i++) { const a = ((i + (i % 2 ? 0 : 0.35 * (hash(i, seed, 2) - 0.5))) / (n * 2)) * Math.PI * 2, k = i % 2 ? 0.3 : (0.6 + 0.4 * hash(i, seed, 7)) * (Math.cos(a) > 0.6 ? 1.35 : 1); P.push(add(at, add(mul(x, Math.cos(a) * r * k), mul(y, Math.sin(a) * r * k)))); }
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], e = (j: number): number => (j % 2 ? tone : tone - 1.6); f.tri(add(at, mul(eye, -20)), add(a, mul(eye, -20)), add(b, mul(eye, -20)), eye, eye, eye, [4.4, 0], [e(i), 0], [e(i + 1), 0]); }
}
/** The pane's own facets: eight pieces of its shape (u across, v up it). */
const FACETS: readonly (readonly (readonly [number, number])[])[] = (() => {
  const S = CF_SHIELD, T: [number, number] = [0, S.up], L: [number, number] = [-1, S.up * 0.8], R: [number, number] = [1, S.up * 0.8], l: [number, number] = [-0.95, -S.down * 0.3], r: [number, number] = [0.95, -S.down * 0.3], F: [number, number] = [0, -S.down], C: [number, number] = [0.12, S.up * 0.2], c: [number, number] = [-0.1, -S.down * 0.35];
  return [[T, R, C], [L, T, C], [L, C, l], [R, r, C], [C, c, l], [C, r, c], [l, c, F], [c, r, F]];
})();
/** THE SHIELD IN PIECES: `go(i, corner)`: where each facet's middle has got to, how large it still is, its tone. */
function layFacets(f: Form, p: Pose, eye: V3, k: number, go: (i: number, mid: V3) => { p: V3; size: number; tone: number; turn: number } | null): void {
  f.begin('facets', STUFF.light);
  FACETS.forEach((F, i) => {
    const P = F.map(([u, v]) => add(p.shield.c, add(mul(p.shield.l, u * CF_SHIELD.half * k), mul(p.shield.u, v * k)))), c = mul(P.reduce((a, b) => add(a, b)), 1 / P.length), g = go(i, c);
    if (!g || g.size < 0.08) return;
    const x = norm(sub(P[0], c)), ax = norm(add(p.shield.n, mul(x, 0.6))), co = Math.cos(g.turn), si = Math.sin(g.turn);
    const Q = P.map((q) => { const d = sub(q, c), w = add(add(mul(d, co), mul(cross(ax, d), si)), mul(ax, dot(ax, d) * (1 - co))); return add(g.p, mul(w, g.size)); });
    put(f, Q, eye, Q.map((_, j) => clamp(g.tone - 0.7 * j, 0, 4)), true);
  });
}

const at = (n: string, fr: number): Pose => poseOf(MOVES[n], fr * FR);
/** ALL THAT FLIES at picture `fr` of a move, laid into `f`. */
export function layBlow(f: Form, name: string, fr: number, eye: V3, cam?: Cam): void {
  fits = cam ? (p) => { const [x, y] = cam.at(p); return x > 5 && y > 5 && x < cam.w - 5 && y < cam.h - 5; } : () => true;
  const m = MOVES[name], t = fr * FR, since = (fr - HIT) * FR;
  if (name === 'tap1') {
    if (fr >= 7 && fr <= 11) laySweep(f, m, t, eye, { left: fr <= 9 ? 1 : fr <= 10 ? 0.7 : 0.35, seed: 3, back: fr === 7 ? 1 : 1.9, hot: fr <= 9, long: 0.74 });
    if (since >= 0) { const p = at(name, HIT), v = sub(p.iron, at(name, HIT - 0.5).iron); laySplinters(f, add(p.iron, mul(norm(v), 14)), mul(norm(v), 430), eye, since + 0.02, 11, { seed: 5 }); }
  } else if (name === 'tap2') {
    const hit = at(name, HIT);
    if (since >= 0 && since < 0.2) {
      const k = since / 0.2;
      layFacets(f, hit, eye, 1.25, (i, c) => { const h = hash(i, 9, 1), out = sub(c, hit.shield.c), far = 8 + (46 + 26 * h) * (1 - (1 - k) ** 2); return { p: add(add(hit.shield.c, mul(out, 1 + 0.9 * k)), add(mul(hit.shield.n, far), [0, 0, 8 * k - 26 * k * k])), size: (1.05 - 0.35 * h) * (1 - k ** 1.6), tone: 4.6 - 3.4 * k, turn: (h - 0.5) * 5 * k }; });
      laySplinters(f, add(hit.shield.c, mul(hit.shield.n, 8)), mul(hit.shield.n, 420), eye, since + 0.015, 12, { seed: 8, wide: 1.3 });
    }
    if (fr >= 7 && fr <= 8) laySweep(f, m, t, eye, { left: 0.4, seed: 4, back: 0.9, hot: false });
  } else if (name === 'tap3') {
    // (the shield runs up into the head)
    if (fr >= 1 && fr <= 5) { const from = at(name, 0), now = at(name, fr); layFacets(f, from, eye, 1, (i, c) => { const k = clamp((fr - 0.6 - 0.22 * (i % 4)) / 3.2); if (k >= 1) return null; const via = lerp3(c, now.s.handR, clamp(k * 1.7)), p = lerp3(via, now.iron, clamp(k * 1.7 - 0.7)); return { p, size: 0.95 - 0.7 * k, tone: 3.2 + 1.2 * k, turn: 3 * k * (i % 2 ? 1 : -1) }; }); }
    // (once round over her head)
    if (fr >= 2 && fr <= 5) laySweep(f, m, t, eye, { left: 0.55, seed: 6, back: 1.4, hot: true });
    if (fr >= 7 && fr <= 11) laySweep(f, m, t, eye, { left: fr <= 9 ? 1 : fr <= 10 ? 0.7 : 0.35, seed: 7, back: fr === 7 ? 1 : 1.95, hot: true });
    if (since >= 0) {
      const p = at(name, HIT), v = norm(sub(p.iron, at(name, HIT - 0.4).iron));
      if (fr <= 9) layStar(f, p.iron, eye, v, fr < 9 ? 34 : 24, fr < 9 ? 3.8 : 2.8, 4 + fr);
      // (from the far side of the head: the iron itself stays dark in the middle of the burst)
      laySplinters(f, add(p.iron, [17, 0, 3]), mul(norm([1, 0, 0.15]), 620), eye, since + 0.015, 16, { seed: 11, wide: 1.25, size: 1.5 });
      // (the shield's pieces burst out of it, on and up)
      if (since < 0.3) layFacets(f, at(name, 0), eye, 1, (i) => { const k = since / 0.3, h = hash(i, 3, 5), a = (i / 8) * Math.PI * 2 + h, d = norm([0.75 + 0.5 * h, Math.cos(a) * 0.9, 0.35 + Math.sin(a) * 0.75]); return { p: add(p.iron, add(mul(d, 25 + 66 * (1 - (1 - k) ** 2) * (0.6 + 0.6 * h)), [0, 0, -40 * k * k])), size: (0.85 - 0.3 * h) * (1 - k ** 1.5), tone: 4.4 - 3.4 * k, turn: (h - 0.5) * 9 * k + i }; });
    }
    // (and out of the head back before her palm)
    if (fr >= 13 && fr <= 17) { const to = at(name, 18), now = at(name, fr); layFacets(f, to, eye, 1, (i, c) => { const k = clamp((fr - 12.4 - 0.25 * (i % 4)) / 3.4); if (k <= 0.05 || k >= 1) return null; const home = add(c, sub(now.shield.c, to.shield.c)); return { p: lerp3(now.iron, home, k * k * (3 - 2 * k)), size: 0.3 + 0.65 * k, tone: 3.8 - 1.4 * k, turn: 2.4 * (1 - k) * (i % 2 ? 1 : -1) }; }); }
  }
}
