// THE PRISON'S DEAD, THE SHADE (behind DEAD_ANEW, off): the shadow of somebody who died in here and whose body is long gone. The one thing in the
// game that light EATS: where light falls on it it has no lighter side, it has holes, and its lit edge frays into flakes that blow off and come
// back. Big torn flats of a violet deeper than the darkest floor, a cold edge on the side away from the light, two slits of hot pink; long hands
// whose claws are the one pale, solid thing on it. It goes low and long on its hands, a cloth thrown along the floor, and stands up only to strike.
// Its cowl is short and heavy and hangs: it never stands up in a point. THREE LOOKS: 0 a tall one; 1 one with the noose still round its neck;
// 2 one that crawls, nothing of it below the ribs. The game's moment stands (monster.gd): its rake lands 0.5 s in. dead_solid.ts paints it.
import { D, M, Solid, WORLD, add, along, at, clamp, cross, dot, hash, len, lightOf, mix3, mul, norm, sub, turned } from './dead_solid';
import type { Fr, V3 } from './dead_solid';
import { bend } from './dead_bones';
import { G, in2, keyed, lin, out3, smooth } from './dead_moves';
import type { Ease } from './dead_moves';

export interface SPose {
  /** Its head; the root of its neck, its middle, its last rag on the floor; how its head is bent down and turned (degrees). */
  head: V3; neck: V3; mid: V3; tail: V3; nod: number; look: number;
  handR: V3; handL: V3; elbowR: V3; elbowL: V3;
  /** Which way its claws point (each hand), and how far they are spread. */
  clawR: V3; clawL: V3; spread: number;
  wide: number; wind: V3;
  /** Torn across the middle: how far its upper half is off its lower. */
  torn: V3; eyes: number;
  /** How far the light has eaten it (0 to 1), how deep it is in the floor, how large its pool on the floor is. */
  eaten: number; sunk: number; pool: number;
}
export const SSTAND: SPose = {
  head: [19, 0, 22], neck: [5, 0, 18], mid: [-10, 0, 9.5], tail: [-34, 3, 1], nod: -16, look: 0,
  handR: [20, -19, 2.6], handL: [13, 20, 2.6], elbowR: [-0.3, -0.6, 1.6], elbowL: [-0.3, 0.6, 1.6], clawR: [0.95, -0.25, -0.06], clawL: [0.95, 0.3, -0.06], spread: 0.9,
  wide: 1, wind: [0, 0, 0], torn: [0, 0, 0], eyes: 1, eaten: 0, sunk: 0, pool: 0,
};
const ROWS = 15, ACR = 10;
/** (a curve through four points) */
const curve = (p: readonly V3[], u: number): V3 => {
  const n = p.length - 1, i = Math.min(n - 1, Math.floor(u * n)), k = u * n - i, g = (j: number): V3 => p[clamp(j, 0, n)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
  return [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k ** 3)) as unknown as V3;
};
const wave = (p: number): number => Math.sin(p * Math.PI * 2), mod1 = (v: number): number => ((v % 1) + 1) % 1;
/** The look's own build: the tall one drawn out and narrow; the crawler low, short, its arms long. */
function shaped(P: SPose, n: number): SPose {
  if (n === 0) { const up = (v: V3): V3 => [v[0] * 1.06, v[1], v[2] > 12 ? 12 + (v[2] - 12) * 1.18 : v[2]]; return { ...P, head: up(P.head), neck: up(P.neck), mid: up(P.mid), tail: [P.tail[0] * 1.12, P.tail[1], P.tail[2]], wide: P.wide * 0.92 }; }
  if (n === 2) { const lo = (v: V3): V3 => [v[0], v[1], v[2] > 8 ? 8 + (v[2] - 8) * 0.74 : v[2]]; return { ...P, head: lo(P.head), neck: lo(P.neck), mid: add(mix3(P.neck, P.mid, 0.72), [0, 0, -0.42 * Math.max(0, mix3(P.neck, P.mid, 0.72)[2] - 5)]), tail: [P.neck[0] + (P.tail[0] - P.neck[0]) * 0.52, P.tail[1], 1.2], handR: lo(P.handR), handL: lo(P.handL) }; }
  return P;
}
function claws(o: Solid, H: V3, dir: V3, side: number, spread: number, next: (k?: number) => void, back: V3, under = false): void {
  // (a narrow palm; four long hooked claws and a thumb, each jointed once: the one pale, solid thing)
  const z = norm(dir), F = along(H, z, cross(z, norm([0.1, side, 0.2])));
  next(0.06);
  o.rod([add(H, norm(sub(back, H)), 3.4), H, at(F, [0, 0, 1.4])], [0.8, 1.35, 1.5], M.Tooth, 6);
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) / 1.5, a = s * (0.34 + 0.5 * spread), l = 1.12 - 0.2 * Math.abs(s);
    next(0.04 * (i & 1));
    const g = (r: number, up: number): V3 => { const p = at(F, [up, Math.sin(a) * r * l, 0.8 + Math.cos(a) * r * l]); return [p[0], p[1], under ? p[2] : Math.max(0.5, p[2])]; };
    // (arched off the floor at the knuckle, its point down on it)
    o.rod([at(F, [0, s * 1.2, 0.8]), g(4.4, 2.2), g(8.4, 1.4), g(12.4, -1.8)], [0.8, 0.95, 0.75, 0.1], M.Tooth, 5);
  }
}
/** The claws alone, where its hands have let them fall. */
function fallen(o: Solid, from: V3, t: number, seed: number, next: (k?: number) => void): void {
  for (let i = 0; i < 4; i++) {
    const h = (n: number): number => hash(i, n, seed), t0 = 0.04 * i, q = Math.max(0, t - t0), v0 = 18 + 30 * h(1), tl = (v0 + Math.sqrt(v0 * v0 + 2 * G * Math.max(0.1, from[2]))) / G, v2 = 26, t2 = (2 * v2) / G;
    const z = q < tl ? from[2] + v0 * q - (G * q * q) / 2 : q < tl + t2 ? v2 * (q - tl) - (G * (q - tl) ** 2) / 2 : 0, u = Math.min(q, tl + t2), a = h(2) * 6.283, turn = Math.max(0, 1 - q / (tl + t2));
    const c: V3 = [from[0] + Math.cos(a) * 26 * u * (0.4 + h(3)), from[1] + Math.sin(a) * 26 * u * (0.4 + h(3)), Math.max(0.7, z)], F = turned({ ...WORLD, o: c }, [0, 0, 0], turn * 500, 0, a * 57 + turn * 300);
    next(0.04);
    const fl = (p: V3): V3 => [p[0], p[1], Math.max(0.6, p[2])];
    o.rod([fl(at(F, [-5, 0, 0])), fl(at(F, [-1.6, 0.9, 0.6])), fl(at(F, [2, 0.8, 0.4])), fl(at(F, [5.4, -1.2, 0]))], [1, 1.05, 0.8, 0.15], M.Tooth, 5);
  }
}
export function sbuild(P0: SPose, n: number, v: number, f: number, swept?: readonly SPose[], bones = -1): Solid {
  const o = new Solid(), P = shaped(P0, n), L = lightOf(v), down: V3 = [0, 0, -P.sunk];
  let piece = 0;
  const next = (k = 0): void => { o.s = ++piece; o.k = k; };
  const halved = len(P.torn) > 0.3, pts = [P.tail, P.mid, P.neck, add(mix3(P.neck, P.head, 0.6), [0, 0, 1])].map((p) => add(p, down));
  const C: V3[] = [], T: V3[] = [];
  for (let i = 0; i <= ROWS; i++) C.push(curve(pts, i / ROWS));
  for (let i = 0; i <= ROWS; i++) T.push(norm(sub(C[Math.min(ROWS, i + 1)], C[Math.max(0, i - 1)]), [1, 0, 0]));
  // (torn across the middle, on a slant: what is above goes its own way)
  const cut = (i: number, j: number): boolean => i + (j - ACR / 2) * 0.35 > ROWS * 0.52, off = (i: number, j: number): V3 => (halved && cut(i, j) ? P.torn : [0, 0, 0]);
  const flakes: { p: V3; n: V3; a: number }[] = [];
  const side0 = (t: V3): V3 => norm(cross([0, 0, 1], [Math.abs(t[0]) + Math.abs(t[1]) < 0.3 ? 1 : t[0], Math.abs(t[0]) + Math.abs(t[1]) < 0.3 ? 0 : t[1], 0]), [0, 1, 0]);
  const width = (u: number): number => (u < 0.42 ? 2.4 + 7.4 * Math.sin((u / 0.42) * 1.5708) : u < 0.8 ? 9.8 - 1.2 * ((u - 0.42) / 0.38) : 8.6 - 3.6 * ((u - 0.8) / 0.2)) * P.wide, high = (u: number): number => 1 + 5.6 * Math.sin(Math.min(1, u * 1.5) * 1.5708);
  // THE CLOTH: rows across it from its last rag to its neck, open below (standing: open before); its hem in tongues that trail
  const X = (i: number, j: number): V3 => {
    const u = i / ROWS, t = T[i], s = side0(t), nn = norm(cross(t, s), [0, 0, 1]), a = ((j / ACR) * 2 - 1) * 2.0, e = Math.abs(j / ACR * 2 - 1);
    const fold = Math.sin(j * 2.4 + i * 0.5 + n * 2) * (0.5 + 0.9 * e), rag = e > 0.75 ? 4.5 * hash(i, j, 5 + n) + (i % 3 ? 0 : 4) : 0;
    let p = add(add(C[i], s, Math.sin(a) * (width(u) + fold * 0.6)), nn, Math.cos(a) * high(u) + fold * 0.4);
    p = add(add(p, [0, 0, -1], e ** 3 * (2.5 + rag)), P.wind, e * e * 4 + (1 - u) * 5);
    if (e > 0.6) p = add(p, mul(t, -1), rag * 0.8);
    return add([p[0], p[1], P.sunk > 0 ? p[2] : Math.max(0.35 + 0.3 * (j & 1), p[2])], off(i, j));
  };
  const Q: V3[][] = Array.from({ length: ROWS + 1 }, (_, i) => Array.from({ length: ACR + 1 }, (_, j) => X(i, j)));
  if (P.eaten < 1) for (let i = 0; i < ROWS; i++) {
    for (let j = 0; j < ACR; j++) {
      // (big flats, each a fold of it)
      o.s = 2 + (i >> 2) * 4 + ((j + (i >> 2)) >> 2);
      const a = Q[i][j], b = Q[i][j + 1], c = Q[i + 1][j + 1], d = Q[i + 1][j];
      if (halved && cut(i, j) !== cut(i + 1, j + 1)) continue;
      const m = mul(add(add(a, b), add(c, d)), 0.25);
      let nn = norm(cross(sub(b, a), sub(d, a)), [0, 0, 1]);
      if (dot(nn, sub(m, C[i])) < 0) nn = mul(nn, -1);
      const lit = Math.max(0, dot(nn, L)), h = hash(i, j, 31 + n), edge = j === 0 || j === ACR - 1 || i === 0;
      // (WHERE THE LIGHT FALLS, HOLES; and more of them the longer the light has had it)
      const eat = P.eaten > 0 ? (0.25 + 0.75 * h) * (1.25 - 0.75 * lit) < P.eaten * 1.2 : false;
      if (eat || (lit > 0.34 && i > 0 && i < ROWS - 1 && hash((i + (j >> 1)) >> 1, j, 37 + n) < (lit - 0.2) * 0.5) || (edge && hash(i, j, 7 + n) < 0.42) || (i < 6 && (j === 2 || j === 7) && hash(i, j, 3 + n) < 1.1 - i * 0.12) || (i < 3 && j === 5)) { if (h < 0.5 || eat) flakes.push({ p: m, n: nn, a: h }); continue; }
      o.k = 0.34 * (hash(o.s, 2, 3) - 0.6) + (j % 3 === 1 ? 0.12 : -0.05) * (0.4 + hash(i, j, 14));
      o.quad(a, b, c, d, M.Shade);
    }
  }
  // (the dark it is full of)
  piece = 30;
  next(-0.6);
  const core = (i0: number, i1: number, d: V3): void => { if (P.eaten < 0.45) o.rod(C.slice(i0, i1 + 1).map((p) => { const q = add(p, d); return [q[0], q[1], P.sunk > 0 ? q[2] : Math.max(1.6, q[2])] as V3; }), C.slice(i0, i1 + 1).map((_, k) => Math.max(0.6, 0.42 * Math.min(width((i0 + k) / ROWS), high((i0 + k) / ROWS) + 1.5) * (1 - P.eaten * 1.6))), M.Shade, 7); };
  if (halved) core(10, ROWS, P.torn); else core(9, ROWS, [0, 0, 0]);
  const upd = add(down, P.torn);
  // THE COWL: short, heavy, hanging over its brow and down both sides of its face; two long slits in the dark of it
  if (P.eaten < 0.7) {
    const H = turned({ ...WORLD, o: add(P.head, upd) }, [0, 0, 0], P.nod, 0, P.look);
    next(0);
    o.ball(H, [-1.6, 0, 0.6], [7.4, 7.4, 7], M.Shade, 11, 8, (q) => { const lit = dot(norm([H.x[0] * q[0] + H.y[0] * q[1] + H.z[0] * q[2], H.x[1] * q[0] + H.y[1] * q[1] + H.z[1] * q[2], H.x[2] * q[0] + H.y[2] * q[1] + H.z[2] * q[2]]), L); return (q[0] > 1.4 && q[2] < 4.4 && Math.abs(q[1]) < 6) || (lit > 0.7 && hash(Math.round(q[0] * 3), Math.round(q[1] * 3), 5 + n) < 0.26 + P.eaten); });
    next(0.04);
    // (its lip, and the rags down either side of its face and behind)
    o.rod([-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => { const a = i * 0.42; return at(H, [4 - Math.abs(Math.sin(a)) * 2.2, Math.sin(a) * 7, 0.2 + Math.cos(a) * 6.2 + (i & 1 ? 0.5 : -0.3)]); }), [0.4, 0.8, 1, 1.1, 1, 1.1, 1, 0.8, 0.4], M.Shade, 4);
    for (const y of [-1, 1]) o.cloth([[at(H, [2.6, y * 5.8, 1]), at(H, [-3, y * 6.2, 1.6])], [add(at(H, [2.4, y * 6, -4]), P.wind, 2), add(at(H, [-3.4, y * 7, -4]), P.wind, 2)], [add(at(H, [1.6, y * 5, -8.5 - 2 * hash(n, y, 3)]), P.wind, 4), add(at(H, [-1, y * 6.6, -7]), P.wind, 4)]], M.Shade);
    next(-0.7);
    o.ball(H, [0.2, 0, -0.4], [4.4, 5.6, 5.6], M.Shade, 8, 6);
    if (P.eyes > 0.05) {
      next(0);
      o.least = P.eyes > 1.4 ? 0.62 : P.eyes > 0.5 ? 0.5 : 0.2;
      const w = P.eyes > 1.4 ? 1.5 : 1.1;
      for (const y of [-1, 1]) { const E = (yy: number, z: number): V3 => at(H, [5.2 - Math.abs(yy) * 0.18, y * yy, z]); o.quad(E(0.8, -1.5 - w * 0.4), E(5, 0.7), E(5.2, 0.9 + w * 1.5), E(1, -1.1 + w), M.Pink); }
      o.least = 0;
    }
    if (n === 1) {
      // THE NOOSE, still round its neck: the ring, the knot behind its ear, the end hanging, cut
      next(0.08);
      const N0 = add(mix3(P.neck, P.head, 0.55), upd);
      const R = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.283; return add(N0, [Math.cos(a) * 6.4 + 1, Math.sin(a) * 6.9, -3.4 + Math.cos(a) * -2.6]); });
      o.rod(R, Array(13).fill(1.25), M.Shaft, 5);
      const kn = R[3];
      o.rod([add(kn, [0, 0.6, 2.6]), add(kn, [0, 1.2, -3])], [1.9, 1.7], M.Shaft, 6);
      const e1 = add(add(kn, [0.6, 2, -8]), P.wind, 5), e2 = add(add(kn, [1, 2.2, -13]), P.wind, 11), g = (p: V3): V3 => [p[0], p[1], Math.max(0.8, p[2])];
      o.rod([add(kn, [0, 1.2, -3]), g(e1), g(e2)], [1.05, 1, 1.2], M.Shaft, 5);
    }
  }
  // ITS ARMS: long flat sleeves gone to strings, a rag hanging from each elbow; the claws
  const sh = add(curve(pts, 0.86), P.torn), ss = side0(sub(P.head, P.mid));
  for (const y of [-1, 1]) {
    const H = add(add(y < 0 ? P.handR : P.handL, P.torn, P.torn[2] ? 0.4 : 0), P.sunk > 20 && y < 0 ? [0, 0, 0] : down), top = add(add(sh, ss, y * 7.5 * P.wide), [0, 0, 0.5]), far = len(sub(H, top)), one = Math.max(15.5, far * 0.58), el = bend(top, H, one, one, y < 0 ? P.elbowR : P.elbowL);
    if (P.eaten < 0.55) {
      next(0.02);
      o.rod([top, mix3(top, el, 0.55), el], [2.7, 2.1, 1.6], M.Shade, 5);
      next(0.05);
      o.rod([el, mix3(el, H, 0.5), mix3(el, H, 0.86)], [1.7, 1.5, 1.1], M.Shade, 5);
      const g = (p: V3): V3 => [p[0], p[1], P.sunk > 0 ? p[2] : Math.max(0.4, p[2])], hang = (p: V3, l: number): V3 => g(add(add(p, [0, 0, -1], l), P.wind, l * 0.6));
      next(0);
      o.cloth([[top, mix3(top, el, 0.5), el, mix3(el, H, 0.4), mix3(el, H, 0.75)], [hang(top, 5), hang(mix3(top, el, 0.5), 8 + 3 * hash(n, y, 6)), hang(el, 6), hang(mix3(el, H, 0.4), 7 + 3 * hash(n, y, 9)), hang(mix3(el, H, 0.75), 1.5)]], M.Shade, (_, j) => j === 2);
    }
    if (bones < 0) claws(o, H, y < 0 ? P.clawR : P.clawL, y, P.spread, next, el, P.sunk > 0.6);
    else fallen(o, H, bones, 40 + y * 7, next);
  }
  // THE POOL it lies in on the floor
  if (P.pool > 0.02) {
    next(-0.2);
    const N = 18, ring = (k: number): V3[] => Array.from({ length: N + 1 }, (_, i) => { const a = ((i % N) / N) * 6.283, r = k * P.pool * (13 + 6 * hash(i % N, 3, 3 + n)); return [P.mid[0] + Math.cos(a) * r * 1.35, P.mid[1] + Math.sin(a) * r, 0.25]; });
    const a = ring(1), b = ring(0.02);
    o.cloth([a, b], M.Shade);
  }
  // WHAT THE LIGHT HAS TAKEN: flakes off the lit side, blown up it and drawn back; eaten, they do not come back
  for (const [i, e] of flakes.entries()) {
    const go = P.eaten > 0 ? 6 + 26 * Math.max(0, P.eaten * 1.2 - (0.25 + 0.75 * e.a) * 0.6) : 1.5 + 5.5 * Math.abs(Math.sin(f * 0.26 + e.a * 9)), r = (P.eaten > 0 ? Math.max(0, 1.5 - go * 0.045) : 1.15) * (0.6 + 0.6 * hash(i, 3, 9));
    if (r < 0.35 || (P.eaten === 0 && i % 2)) continue;
    const p = add(add(add(e.p, e.n, go * 0.7), [0, 0, 1], go * 0.55), P.wind, go * 0.5), w = turned({ ...WORLD, o: p }, [0, 0, 0], f * 23 + i * 40, i * 70, 0);
    next(-0.35 + 0.4 * e.a);
    o.quad(at(w, [-r, -r, 0]), at(w, [r, -r * 0.6, 0]), at(w, [r * 0.7, r, 0]), at(w, [-r, r * 0.5, 0]), M.Flake);
  }
  // (the air its claws have torn: four thin lines a hand, palest at the claw)
  if (swept && swept.length > 1) for (const y of [-1, 1]) for (let q = 0; q < 4; q++) for (let i = 0; i + 1 < swept.length; i++) {
    const age = 1 - (i + 0.5) / (swept.length - 1), e = (S0: SPose, w: number): V3 => { const S1 = shaped(S0, n), z = norm(y < 0 ? S1.clawR : S1.clawL), F = along(y < 0 ? S1.handR : S1.handL, z, cross(z, norm([0.1, y, 0.2]))); return at(F, [-1.6, (q - 1.5) * 3.6 + w, 9.4]); };
    if (hash(i >> 1, q, 23 + y) < 0.12 + age * 0.8 || age > 0.55 + 0.45 * hash(q, y, 29)) continue;
    next(0.4 - age * 0.95);
    const w = (0.6 + 0.7 * hash(q, y, 27)) * (1 - age * 0.6);
    o.quad(e(swept[i], -w), e(swept[i], w), e(swept[i + 1], w), e(swept[i + 1], -w), M.Air);
  }
  if (P.sunk > 0) o.floorCut = true;
  return o;
}

// --- HOW IT MOVES -----------------------------------------------------------------------------------------------------------
type K = readonly [number, Partial<SPose>, Ease?];
const whole: Partial<SPose> = { ...SSTAND };
const sidle = (f: number): SPose => { const b = wave(f / 12), l = wave(f / 12 - 0.2); return { ...SSTAND, head: add(SSTAND.head, [0.6 * l, 1.4 * l, 1.1 * b]), neck: add(SSTAND.neck, [0, 0.6 * b, 1.3 * b]), mid: add(SSTAND.mid, [0, -1.4 * b, 0.8 * l]), tail: add(SSTAND.tail, [0, 2.4 * l, 0]), look: 5 * l, spread: 0.7 + 0.12 * b, wind: [-0.1, 0.12 * b, 0.1 + 0.05 * l] }; };
/** ITS WAY OF GOING, fourteen drawings: hand over hand, belly on the floor, the rest of it drawn after in one long wave. */
export const SWALK = { n: 14, fps: 30, go: ((3.4 * 39.19) / 30) * 14 };
const swalk = (f: number): SPose => {
  const p = f / SWALK.n, go = SWALK.go, st = 0.42;
  const hand = (q0: number, y: number): { p: V3; c: V3 } => {
    const q = mod1(q0);
    if (q < st) return { p: [38 - go * q, y * 10, 2.6], c: norm([0.5 + 0.5 * (q / st), 0, -0.6 + 0.4 * (q / st)]) };
    const k = (q - st) / (1 - st);
    return { p: [38 - go * st + go * st * smooth(k), y * (10 + 5 * Math.sin(k * Math.PI)), 2.6 + 12 * Math.sin(k * Math.PI)], c: norm([0.9, 0, 0.5 - 1.1 * k]) };
  };
  const R = hand(p, -1), L = hand(p - 0.5, 1), s = wave(p + 0.1), b = wave(2 * p + 0.1);
  return { ...SSTAND, head: [25 + 1.4 * b, -2.6 * s, 11.6 + 1.2 * b], neck: [14, -2 * s, 14.4 + 1.8 * b], mid: [-7, 4 * wave(p - 0.1), 8.4 - 1.4 * b], tail: [-40, 7 * wave(p - 0.32), 0.8], nod: -4, look: 9 * s, handR: R.p, handL: L.p, clawR: R.c, clawL: L.c, elbowR: [-0.3, -0.7, 1], elbowL: [-0.3, 0.7, 1], spread: 0.8, wide: 0.96, wind: [-0.5, 0.12 * s, 0.14 + 0.05 * b], eyes: 1 };
};
/** THE RAKE (lands on 15): flat to the floor; up on nothing to twice its height, both arms back; and down across you with all its length. */
const RAKE: readonly K[] = [
  [0, {}],
  [4, { head: [6, 0, 10], neck: [-2, 0, 13], mid: [-12, 0, 8], tail: [-28, 0, 1], nod: 4, handR: [8, -15, 3], handL: [6, 15, 3], wide: 1.12 }],
  [11, { head: [0, 0, 57], neck: [-5, 0, 49], mid: [-7, 0, 25], tail: [-6, 0, 1], nod: -4, handR: [-14, -19, 67], handL: [-13, 18, 64], elbowR: [-0.4, -1, -0.2], elbowL: [-0.4, 1, -0.2], clawR: norm([-0.1, -0.35, 1]), clawL: norm([-0.1, 0.35, 1]), spread: 1.2, wide: 0.86, wind: [-0.1, 0, -0.5], eyes: 1.6 }, out3],
  [13.6, { head: [-6, 0, 58], neck: [-10, 0, 49], mid: [-8, 0, 25], nod: 2, handR: [-24, -19, 62], handL: [-23, 18, 59], clawR: norm([-0.7, -0.2, 0.7]), clawL: norm([-0.7, 0.2, 0.7]) }, lin],
  [14.2, { head: [14, 0, 50], neck: [6, 0, 46], mid: [-2, 0, 26], handR: [16, -16, 68], handL: [12, 18, 66], clawR: norm([0.7, 0, 0.7]), clawL: norm([0.7, 0, 0.7]), wind: [-0.8, 0, 0.3], eyes: 2 }, lin],
  [15, { head: [36, -1, 21], neck: [25, 0, 27], mid: [4, 0, 21], tail: [-22, 0, 3], nod: 20, handR: [46, -5, 16], handL: [42, 11, 20], elbowR: [0, -0.7, 0.8], elbowL: [0, 0.7, 0.8], clawR: norm([0.6, 0.2, -0.78]), clawL: norm([0.6, -0.1, -0.78]), spread: 1.3, wind: [-1.1, 0, 0.7] }, lin],
  [16, { head: [38, 1, 12], neck: [27, 1, 18], mid: [6, 0, 14], tail: [-24, 0, 1], nod: 26, handR: [44, 9, 3], handL: [40, -3, 3], clawR: norm([0.3, 0.6, -0.5]), clawL: norm([0.3, -0.6, -0.5]), wind: [-0.5, 0, 0.8] }, lin],
  [18, { handR: [34, 14, 2.4], handL: [31, -8, 2.4], head: [36, 1, 11], clawR: norm([0.9, 0.3, -0.2]), clawL: norm([0.9, -0.3, -0.2]), wind: [0.1, 0, 0.2], eyes: 1.2 }],
  [23, { head: [24, 0, 16], neck: [14, 0, 20], mid: [-4, 0, 13], tail: [-28, 0, 1], nod: 16, handR: [26, -12, 6], handL: [22, 13, 3], elbowR: SSTAND.elbowR, elbowL: SSTAND.elbowL, spread: 0.8, wind: [-0.2, 0, 0.1], wide: 1 }],
  [29, whole],
];
/** THE SAME IN PASSING (lands on 15): it draws itself off to one side, one arm out behind like a scythe, and goes by you low, the claws through you. */
const PASS: readonly K[] = [
  [0, {}],
  [6, { head: [6, 10, 15], neck: [-6, 9, 17], mid: [-20, 4, 9], tail: [-42, -8, 1], nod: -10, look: -14, handR: [-6, -22, 16], handL: [14, 28, 2.6], clawR: norm([-0.5, -0.8, 0.3]), wide: 1.12 }],
  [13, { head: [1, 15, 14], neck: [-12, 13, 17], mid: [-26, 5, 9], tail: [-48, -10, 1], nod: -12, look: -22, handR: [-27, -29, 30], elbowR: [-0.6, -0.5, 1], clawR: norm([-0.6, -0.5, 0.7]), handL: [9, 34, 2.6], spread: 1.4, wide: 1.16, eyes: 1.7 }, out3],
  [14, { head: [13, 7, 17], neck: [2, 8, 21], mid: [-15, 7, 12], handR: [8, -38, 28], clawR: norm([0.4, -0.9, 0]), handL: [6, 24, 6], look: -10, wind: [-0.4, 0.6, 0.1], eyes: 2 }, lin],
  [15, { head: [27, -6, 19], neck: [17, -2, 23], mid: [-4, 6, 15], tail: [-28, 12, 1], look: 16, nod: 14, handR: [47, 2, 21], elbowR: [0, -0.8, 0.6], clawR: norm([0.8, 0.6, -0.1]), handL: [-4, 20, 14], clawL: norm([-0.7, 0.5, 0.2]), wind: [-0.9, 0.7, 0.2] }, lin],
  [16, { head: [30, -14, 16], neck: [21, -10, 20], mid: [1, 0, 13], tail: [-24, 14, 1], look: 34, handR: [34, 30, 19], elbowR: [0.6, -0.6, 0.6], clawR: norm([-0.1, 1, -0.1]), handL: [-8, 14, 16], wind: [-0.5, 0.9, 0.2] }, lin],
  [17.4, { head: [30, -18, 14], neck: [21, -14, 18], handR: [19, 27, 14], clawR: norm([-0.5, 0.9, -0.2]), handL: [6, 6, 4], clawL: SSTAND.clawL }, lin],
  [22, { head: [24, -11, 14], neck: [14, -8, 18], mid: [-5, 0, 11], tail: [-28, 6, 1], look: 14, handR: [24, -16, 5], handL: [18, 8, 3], elbowR: SSTAND.elbowR, clawR: SSTAND.clawR, spread: 0.8, wind: [-0.2, 0, 0.1], eyes: 1.1 }],
  [29, whole],
];
/** STRUCK: torn across the middle, two halves; and together again. */
const TORN: readonly K[] = [
  [0, { torn: [-5, 5, 6], head: [10, 3, 27], neck: [2, 2, 29], nod: -20, look: 40, handR: [12, -20, 30], handL: [6, 20, 34], clawR: norm([0.2, -0.6, 0.8]), clawL: norm([-0.2, 0.6, 0.8]), spread: 1.4, wind: [-0.8, 0.3, 0.4], eyes: 2 }],
  [2, { torn: [-10, 8, 9], look: 62, wind: [-0.4, 0.2, 0.6] }, out3],
  [5, { torn: [-7, 5, 4], nod: 10, look: 20, handR: [14, -17, 16], handL: [8, 18, 18], wind: [0.4, 0, 0.1], eyes: 1.2 }],
  [8, { torn: [0, 0, 0], handR: [17, -14, 6], handL: [14, 14, 6], clawR: SSTAND.clawR, clawL: SSTAND.clawL, spread: 0.7 }, in2],
  [10, whole],
];
/** PUT DOWN: a rag dropped on the floor, its hands before it; gathered up again. */
const DROP: readonly K[] = [
  [0, { torn: [-6, 3, 4], head: [8, 2, 22], neck: [0, 1, 24], nod: -20, handR: [10, -19, 24], handL: [4, 19, 26], wind: [-0.6, 0, 0.6], eyes: 2, spread: 1.3 }],
  [4, { torn: [0, 0, 0], head: [15, 2, 6.4], neck: [6, 1, 7], mid: [-9, -2, 4.6], tail: [-27, 5, 0.8], nod: 36, look: 16, handR: [27, -13, 2], handL: [24, 16, 2], clawR: norm([1, -0.2, -0.1]), clawL: norm([1, 0.3, -0.1]), wide: 1.34, wind: [0, 0, 0], eyes: 0.6 }, out3],
  [8, { neck: [6, 1, 8.4], eyes: 0.8 }],
  [15, whole],
];
/** DEATH, the light's: it rears back, and shred after shred the light takes it, the lit side first; its claws clatter down last. */
const EATEN: readonly K[] = [
  [0, { torn: [-4, 3, 4], head: [6, 0, 30], neck: [-2, 0, 32], nod: -24, handR: [10, -20, 30], handL: [4, 20, 34], clawR: norm([0.2, -0.5, 0.9]), clawL: norm([0, 0.5, 0.9]), spread: 1.4, wind: [-0.6, 0, 0.5], eyes: 2, eaten: 0.12 }],
  [5, { torn: [0, 0, 0], head: [2, 0, 38], neck: [-5, 0, 38], mid: [-7, 0, 21], tail: [-14, 0, 1], nod: -30, handR: [12, -17, 47], handL: [8, 17, 50], eaten: 0.34 }, out3],
  [16, { head: [2, 0, 35], neck: [-5, 0, 35], handR: [13, -16, 43], handL: [9, 16, 45], eaten: 0.72, wind: [-0.2, 0, 0.7], eyes: 1.2 }, lin],
  [23, { eaten: 1, eyes: 0 }, lin],
];
/** DEATH, the floor's: it sinks as if the floor were water; one hand stays, reaching; then that. */
const SINKS: readonly K[] = [
  [0, { torn: [-4, 3, 3], nod: -16, handR: [12, -18, 24], handL: [6, 18, 24], spread: 1.3, wind: [-0.5, 0, 0.4], eyes: 2 }],
  [5, { torn: [0, 0, 0], sunk: 2, pool: 0.9, head: [10, 0, 21], neck: [2, 0, 23], mid: [-3, 0, 14], tail: [-14, 0, 1], handR: [24, -8, 5], handL: [22, 12, 5], clawR: norm([0.9, 0, -0.3]), clawL: norm([0.9, 0, -0.3]), wind: [0, 0, 0.5] }, out3],
  [16, { sunk: 19, pool: 1.25, nod: -34, head: [10, 0, 25], handR: [18, -8, 21], handL: [20, 11, 14], eyes: 1.6 }],
  [20, { sunk: 21, handR: [14, -6, 24], clawR: norm([0.3, 0, 1]), elbowR: [-1, -0.3, 0] }],
  [25, { sunk: 38, handR: [13, -4, 15], clawR: norm([0.25, 0, 1]), handL: [14, 10, 6], spread: 1.2, eyes: 0, pool: 1 }],
  [30, { handR: [15, -3, 16], spread: 0.7, clawR: norm([0.5, 0.1, 0.9]) }], [35, { handR: [12, -5, 15], spread: 1.4, clawR: norm([0, -0.2, 1]) }], [40, { handR: [15, -3, 14], spread: 0.4, clawR: norm([0.6, 0.2, 0.7]) }],
  [47, { handR: [13, -4, -14], pool: 0.6 }, in2],
  [52, { pool: 0 }],
];
/** IT COMES, out of the foot of a wall (or up through the floor): a stain that runs out along the floor, two hands out of it, and then the rest. */
const COMES: readonly K[] = [
  [0, { sunk: 40, pool: 0.15, mid: [-20, 0, 14], head: [0, 0, 20], neck: [-8, 0, 22], tail: [-26, 0, 1], handR: [-6, -10, -8], handL: [-6, 10, -8], clawR: norm([0.4, 0, 1]), clawL: norm([0.4, 0, 1]), eyes: 0, wind: [0, 0, 0.3] }],
  [8, { pool: 1.1, mid: [-6, 0, 14] }],
  [12, { sunk: 34, handR: [10, -10, 40], handL: [6, 11, 30], pool: 1.2, eyes: 1.6 }, out3],
  [15, { sunk: 24, handR: [17, -12, 27], handL: [14, 13, 32], clawR: SSTAND.clawR, clawL: norm([0.5, 0, 0.8]) }],
  [18, { sunk: 14, handL: [14, 13, 18], handR: [17, -13, 18], clawL: SSTAND.clawL, pool: 1.1 }],
  [24, { ...SSTAND, sunk: 0.5, head: [12, 0, 28], neck: [4, 0, 30], pool: 0.8, eyes: 1.6 }],
  [28, { ...SSTAND }],
];
export interface SClip { frames: number; fps: number; hit?: number; hold?: (f: number) => number; pose: (f: number) => SPose; sides?: number }
const held = (a: number) => (f: number): number => (f < a ? 1 : 2);
export const SHADE: Record<string, SClip> = {
  idle: { frames: 12, fps: 10, pose: sidle }, walk: { frames: SWALK.n, fps: SWALK.fps, pose: swalk },
  attack: { frames: 30, fps: 30, hit: 15, pose: keyed(SSTAND, RAKE), hold: (f) => (f > 9 && f < 19 ? 1 : 2) }, sweep: { frames: 30, fps: 30, hit: 15, pose: keyed(SSTAND, PASS), hold: (f) => (f > 11 && f < 18 ? 1 : 2) },
  die: { frames: 46, fps: 30, pose: keyed(SSTAND, EATEN), hold: held(6) }, die2: { frames: 54, fps: 30, pose: keyed(SSTAND, SINKS), hold: held(4) },
  reel: { frames: 11, fps: 30, pose: keyed(SSTAND, TORN) }, down: { frames: 16, fps: 30, pose: keyed(SSTAND, DROP), hold: held(4) }, crawl: { frames: 29, fps: 20, pose: keyed(SSTAND, COMES) },
};
export function shade(n: number, move: string, f0: number, v: number): Solid {
  const c = SHADE[move];
  let f = f0;
  if (c.hold) f -= f % c.hold(f);
  let swept: SPose[] | undefined;
  if (c.hit && f >= c.hit - 1 && f <= c.hit + 2) { const a = Math.max(13.9, f - 1.05), b = Math.min(f, 16.6); if (b > a + 0.15) swept = Array.from({ length: 13 }, (_, i) => c.pose(a + ((b - a) * i) / 12)); }
  const o = sbuild(c.pose(f), n, v, f, swept, move === 'die' && f >= 18 ? (f - 18) / 30 : -1);
  if (move === 'die' && f > 18) o.dead = true;
  return o;
}
void D;
