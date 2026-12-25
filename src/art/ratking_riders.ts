// THE FIFTEEN BIG ONES the giant Rat King is seen to be made of: whole rats, twice the others, sitting where his outline is (his back's crown,
// his shoulders, elbows and haunches, one in each ear, two hanging from his jaw by their teeth). Each a small figure of its own, laid on the
// baked giant at a marked place (`seatsOf`), four pictures to its loop: it holds on; it sniffs; it looks round at you; it changes its grip.
// Under each, what is there when it is gone (`bareAt`): the dark knot of tails he is underneath. Lengths the world's, x before him, z up.
import type { Px } from '../engine/px';
import { hash } from './kit';
import { about, add, cross, dot, lerp, lerpV, mul, norm, sub } from './ratking_parts';
import { EYE } from './ratking_knot';
import { COATS, EARS, FLESH, IVORY, MOUTH, Skin } from './ratking_skin';
import type { Ramp7 } from './ratking_skin';
import * as F from './ratking_fight';
import type { FightPose } from './ratking_fight';
import type { V3 } from './skeleton';

const Z: V3 = [0, 0, 1];
/** Where one sits: on him, the way out of him there, the way it lies. */
export interface Seat { p: V3; n: V3; f: V3 }
type Kind = 'sit' | 'crouch' | 'climb' | 'hang' | 'peek';
interface Rider { kind: Kind; coat: number; s: number; bare: number; at: (P: FightPose) => Seat }
/** On a piece of him: `q` along it, `phi` degrees round it from its top to his left; it lies `way` degrees round from along it. */
const on = (id: number, q: number, phi: number, way: number) => (P: FightPose): Seat => {
  const M = F.partsOf(P).find((m) => m.id === id)!;
  const ax = norm(sub(M.b, M.a));
  let l = norm(sub([0, 1, 0], mul(ax, ax[1])));
  const u = cross(ax, l);
  l = cross(u, ax);
  const n = norm(add(mul(u, Math.cos(phi * F.R)), mul(l, Math.sin(phi * F.R))));
  return { p: add(lerpV(M.a, M.b, q), mul(n, lerp(M.ra, M.rb, q) * 0.98)), n, f: about(ax, n, way) };
};
const ear = (sd: number) => (P: FightPose): Seat => { const h = F.headFrame(P); const o = h(0, 0, 0); const u = norm(sub(h(-3, (sd * 11) / (P.wide ?? 1), 20), o)); return { p: h(-13, (sd * 40) / (P.wide ?? 1), 36), n: norm(sub(h(1, 0, 0), o)), f: u }; };
const jaw = (sd: number) => (P: FightPose): Seat => { const h = F.headFrame(P); return { p: F.jawOf(P, h)(sd === 1 ? 40 : 26, -7, sd * 11), n: norm(sub(h(0, sd, 0), h(0, 0, 0))), f: Z }; };
export const RIDERS: readonly Rider[] = [
  // the crown of his back, rump to nape
  { kind: 'sit', coat: 3, s: 1.95, bare: 1, at: on(1, 0.1, 10, 160) },
  { kind: 'crouch', coat: 0, s: 2.0, bare: 1.1, at: on(1, 0.95, -14, 35) },
  { kind: 'sit', coat: 2, s: 2.05, bare: 1, at: on(2, 0.62, 12, -30) },
  { kind: 'crouch', coat: 3, s: 1.8, bare: 0.9, at: on(3, 0.3, -12, 200) },
  // his shoulders
  { kind: 'climb', coat: 0, s: 2.0, bare: 1.1, at: on(2, 0.92, 66, 80) },
  { kind: 'climb', coat: 3, s: 2.0, bare: 1.1, at: on(2, 0.92, -66, -100) },
  // his elbows
  { kind: 'climb', coat: 2, s: 1.75, bare: 0.7, at: on(15, 0.9, 75, 195) },
  { kind: 'climb', coat: 1, s: 1.75, bare: 0.7, at: on(17, 0.9, -75, 165) },
  // his haunches, and his rump
  { kind: 'climb', coat: 3, s: 2.05, bare: 1.1, at: on(4, 0.18, 62, 205) },
  { kind: 'climb', coat: 0, s: 2.05, bare: 1.1, at: on(6, 0.18, -62, 150) },
  { kind: 'hang', coat: 2, s: 1.9, bare: 1, at: (P) => ({ p: add(P.hips, [-33, 8, 12]), n: norm([-1, 0.1, 0.25]), f: norm([0.2, 0.25, 1]) }) },
  // one in each ear
  { kind: 'peek', coat: 1, s: 1.65, bare: 0, at: ear(1) },
  { kind: 'peek', coat: 2, s: 1.65, bare: 0, at: ear(-1) },
  // two hanging from his jaw by their teeth
  { kind: 'hang', coat: 3, s: 1.75, bare: 0, at: jaw(1) },
  { kind: 'hang', coat: 0, s: 1.65, bare: 0, at: jaw(-1) },
];
export const LOOP = 4;
/** (a dark line round each, that parts it from the fur behind) */
const LINE = '#0b0716';
const W = 210, AX = 105, AY = 150, UP: V3 = [0, 0, 60];

/** Painted by itself: number `i` of them, seated so, he turned `yaw`; `k` of its loop. */
export function riderAt(i: number, S: Seat, yaw: number, k: number): { px: Px; ax: number; ay: number } {
  const c = new Skin(W, W, AX, AY, 1);
  bigInto(c, RIDERS[i], UP, about(S.n, Z, yaw), about(S.f, Z, yaw), k, i);
  const [x, y] = c.project(UP);
  return { px: c.done(LINE), ax: Math.round(x), ay: Math.round(y) };
}
const EYEW = norm(EYE);
export function bigInto(c: Skin, R: Rider, o: V3, n: V3, f0: V3, k: number, seed: number): void {
  const s = R.s, coat = COATS[R.coat];
  // (one that sits, sits up: whatever slope is under it)
  const u = R.kind === 'sit' ? norm(add(mul(n, 0.35), Z)) : R.kind === 'crouch' ? norm(add(n, mul(Z, 0.4))) : n;
  const f = norm(sub(f0, mul(u, dot(f0, u)))), l = cross(u, f);
  const w = (x: number, y: number, z: number): V3 => add(o, add(add(mul(f, x * s), mul(l, y * s)), mul(u, z * s)));
  const d = (x: number, y: number, z: number): V3 => mul(add(add(mul(f, x), mul(l, y)), mul(u, z)), s);
  // (a round of it, and its fur on it: short locks laid back along it, light and dark by turns)
  let eggs = 0;
  const pale = R.coat === 3 ? -0.55 : 0;
  const egg = (p: V3, x: number, y: number, z: number, r: Ramp7, ao = 0.5, tip = 0, fur = 1): void => {
    const A: V3[] = [add(mul(f, x * s * Math.cos(tip)), mul(u, x * s * Math.sin(tip))), mul(l, y * s), add(mul(u, z * s * Math.cos(tip)), mul(f, -z * s * Math.sin(tip)))];
    c.ball(p, A, r, true, ao + pale - 0.25, 1.5);
    eggs++;
    const lay = norm(R.kind === 'sit' ? add(mul(u, -1), mul(f, -0.3)) : add(mul(f, -1), mul(u, -0.15)));
    for (let j = 0; j < Math.round(5.2 * (x * y + x * z + y * z) / 3 * fur); j++) {
      const v = 2 * hash(j, eggs, 80 + seed) - 1, a = hash(j, eggs + 9, 81 + seed) * Math.PI * 2, q = Math.sqrt(1 - v * v);
      const o: V3 = [q * Math.cos(a), q * Math.sin(a), v];
      const at = add(p, add(add(mul(A[0], o[0]), mul(A[1], o[1])), mul(A[2], o[2])));
      const nn = norm(add(add(mul(A[0], o[0] / (x * x)), mul(A[1], o[1] / (y * y))), mul(A[2], o[2] / (z * z))));
      if (dot(nn, EYEW) < -0.15) continue;
      const go = norm(sub(add(lay, mul(l, 0.5 * (hash(j, eggs, 83) - 0.5))), mul(nn, dot(lay, nn) - 0.1)));
      const t = hash(j, eggs, 84);
      c.rod(at, add(at, mul(go, (1.6 + 1.5 * hash(j, eggs, 85)) * s)), 0.52 * s, 0.16 * s, r, true, ao + pale + (t < 0.45 ? -1.5 : t < 0.8 ? 0 : 0.9), 4, { n: nn, k: 0.85 });
    }
  };
  const shift = k === 3 ? 0.7 : 0;
  // --- its body ---
  let head: V3, way: V3, up: V3 = u;
  const paw = (a: V3, b: V3): void => { c.rod(a, b, 1.15 * s, 0.75 * s, coat, true, 0, 6); c.ball(b, [[0.95 * s, 0, 0], [0, 0.95 * s, 0], [0, 0, 0.7 * s]], FLESH, true, 0.9); };
  const foot = (x: number, y: number, z: number, len: number): void => { c.rod(w(x, y, z), w(x + len, y * 1.12, z - 0.3), 0.95 * s, 0.6 * s, FLESH, true, 0.7, 5); };
  if (R.kind === 'sit') {
    egg(w(-1.2, 0, 3.8), 4.6, 4.3, 4.2, coat, 0.2);
    egg(w(0.2 + shift, 0, 8.2), 3.5, 3.4, 4.8, coat, 0.5, -0.12);
    egg(w(1.7 + shift, 0, 7.2), 2.4, 2.5, 4.2, COATS[R.coat === 3 ? 3 : R.coat + 1], 0.9);
    for (const sd of [1, -1]) { egg(w(1, sd * 3.6, 2.8), 3.4, 1.7, 2.8, coat, 0.5); foot(2, sd * 3.2, 0.7, 4.2); paw(w(1.8 + shift, sd * 2.6, 9.6), w(5 + (k === 3 && sd === 1 ? 1.4 : 0), sd * 1.5, k === 3 && sd === 1 ? 12 : 8.8)); }
    head = w(1.6 + shift, 0, 13.6 + (k === 1 ? 0.8 : 0)); way = norm(d(1, 0, k === 1 ? 0.5 : -0.12));
  } else {
    const long = R.kind === 'crouch' ? 1 : 1.14, hump = R.kind === 'crouch' ? 1.12 : 0.92;
    const x0 = R.kind === 'peek' ? -5 : R.kind === 'hang' ? -11 : 0;
    const X = (x: number): number => x0 + x * long;
    egg(w(X(-4.6), 0, 3.4), 5 * long, 4.1, 3.9 * hump, coat, 0.2);
    egg(w(X(1.6 + shift), 0, 3.4), 4.9 * long, 3.2, 3.4 * hump, coat, 0.55, 0.1);
    for (const sd of [1, -1]) {
      egg(w(X(-4.6), sd * 3.4, 2.4), 3.1, 1.6, 2.5, coat, 0.55);
      foot(X(-5.4), sd * 4.2, 0.9, R.kind === 'crouch' ? 4.4 : -3.6);
      const far = k === 3 && sd === (seed % 2 ? 1 : -1) ? 2.6 : 0;
      paw(w(X(4 + shift), sd * 2.4, 2.4), w(X(6.6 + far + (R.kind === 'crouch' ? 0 : 1.6)), sd * (3.4 + far * 0.4), far ? 2.4 : 0.7));
    }
    head = w(X(7.6 + shift), 0, (R.kind === 'crouch' ? 6 : 4.9) + (k === 1 ? 1.2 : 0)); way = norm(d(1, 0, k === 1 ? 0.35 : R.kind === 'hang' ? -0.1 : -0.18));
    c.rod(w(X(3.6 + shift), 0, 4), head, 2.9 * s, 2.3 * s, coat, true, 0.5, 9);
  }
  // --- its head: round behind, sharp before, two ears that stand, bright eyes; turned round at you, on the third ---
  if (k === 2) way = norm(add(mul(way, 0.45), mul(EYEW, 0.9)));
  else way = norm(add(way, mul(EYEW, 0.3)));
  const hu0 = add(up, mul(Z, 0.5));
  up = norm(sub(hu0, mul(way, dot(hu0, way))));
  const hl = cross(up, way);
  const h = (x: number, y: number, z: number): V3 => add(head, mul(add(add(mul(way, x), mul(hl, y)), mul(up, z)), s));
  c.ball(head, [mul(way, 3.3 * s), mul(hl, 2.75 * s), mul(up, 2.6 * s)], coat, true, 0.6 + pale, 1.6);
  c.rod(h(1.4, 0, -0.3), h(5.6, 0, -0.9), 2.05 * s, 0.95 * s, coat, true, 0.9 + pale, 8);
  c.ball(h(6, 0, -0.8), [mul(way, 0.8 * s), mul(hl, 0.8 * s), mul(up, 0.7 * s)], FLESH, true, 1.4);
  if (R.kind === 'hang') { c.rod(h(5, 0.5, -1.6), h(6.6, 0.5, -2.2), 0.45 * s, 0.35 * s, IVORY, true, 1, 4); c.ball(h(3.8, 0, -1.8), [mul(way, 1.6 * s), mul(hl, 1 * s), mul(up, 0.6 * s)], MOUTH, true, 1); }
  for (const sd of [1, -1]) {
    const e = h(-1.5, sd * 2.7, 2.7), en = norm(add(mul(way, 0.7), add(mul(hl, sd * 0.35), mul(EYEW, 0.5))));
    const ex = norm(cross(en, up)), ey = cross(ex, en);
    c.ball(e, [mul(ex, 2.15 * s), mul(ey, 2.3 * s), mul(en, 0.5 * s)], coat, true, 0.4 + pale, 1.6);
    c.ball(add(e, mul(en, 0.45 * s)), [mul(ex, 1.45 * s), mul(ey, 1.6 * s), mul(en, 0.4 * s)], EARS, true, 1.2, 1.6);
    c.ball(h(2.0, sd * 1.6, 0.8), [mul(way, 1.35 * s), mul(hl, 0.7 * s), mul(up, 1.2 * s)], ['#1a0a18', '#1a0a18'], false);
    c.ball(h(2.15, sd * 2.0, 0.85), [mul(way, 0.8 * s), mul(hl, 0.6 * s), mul(up, 0.75 * s)], ['#ffa23c', '#ffc34e', '#fff0a0'], false);
  }
  // --- its tail, over his side and hanging off him ---
  const root = R.kind === 'sit' ? w(-5.2, 0, 1.8) : w((R.kind === 'peek' ? -5 : R.kind === 'hang' ? -11 : 0) - 9.4, 0, 2.4);
  const back = norm(add(mul(f, -1), mul(u, 0.12)));
  const sw = [0.55, 0.8, 0.35, 1.15][k] * (seed % 2 ? 1 : -1);
  let p = root, dir = back;
  for (let j = 0; j < 9; j++) {
    dir = norm(add(dir, add(mul(Z, -0.27 - 0.1 * hash(seed, 3, 88)), add(mul(l, 0.62 * sw * Math.cos(j * 0.95 + seed)), mul(f, j > 4 ? 0.3 * Math.sin(seed * 2.1 + j) : 0)))));
    const q = add(p, mul(dir, 2.5 * s));
    c.rod(p, q, lerp(1.0, 0.42, j / 9) * s, lerp(1.0, 0.42, (j + 1) / 9) * s, FLESH, true, 0.6, 5);
    p = q;
  }
}
/** (how they lie as he stands on all fours, and as he is up: each is painted in both) */
export const refsOf = (stands: FightPose, up: FightPose): Seat[][] => [stands, up].map((P) => RIDERS.map((R) => R.at(P)));
/** What is there without it: a hollow in his fur, and in it the knot of tails, wound over and under. */
export function bareAt(i: number, S: Seat, yaw: number): { px: Px; ax: number; ay: number } {
  const c = new Skin(W, W, AX, AY, 1);
  const n = about(S.n, Z, yaw), f = about(S.f, Z, yaw), l = cross(n, f);
  const b = 17 * RIDERS[i].bare;
  const at = (x: number, y: number, z: number): V3 => add(UP, add(add(mul(f, x * b), mul(l, y * b)), mul(n, z)));
  const DARK: Ramp7 = ['#05030a', '#0a0612', '#100a1a', '#170f22', '#1e142a'];
  // (its edge ragged, as fur parts)
  const N = 26, edge = (j: number): number => 0.74 + 0.42 * (((Math.sin((j % N) * 12.9898 + i * 78.2) * 43758.5) % 1 + 1) % 1);
  for (let j = 0; j < N; j++) { const v = (m: number) => { const a = (m / N) * Math.PI * 2; return { p: at(Math.cos(a) * edge(m) * 1.15, Math.sin(a) * edge(m) * 0.85, -2), n, ao: 0 }; }; c.tri({ p: at(0, 0, -1), n, ao: 0 }, v(j), v(j + 1), DARK); }
  const TAILS: Ramp7 = ['#12091a', '#241226', '#3c1f34', '#5a3142', '#7a4a52', '#9a6a66', '#b98a80'];
  for (let t = 0; t < 11; t++) {
    const a0 = (t / 11) * Math.PI + i, off = ((t * 0.37 + i * 0.21) % 1) * 1.3 - 0.65, bow = 0.34 * Math.sin(t * 2.3 + i);
    const pt = (q: number): V3 => { const x = (q - 0.5) * 1.7, y = off + bow * Math.sin(q * Math.PI) ; const k = Math.min(1, 0.92 / Math.max(0.01, Math.hypot(x, y))); return at((x * Math.cos(a0) - y * Math.sin(a0)) * k, (x * Math.sin(a0) + y * Math.cos(a0)) * k * 0.78, 0.5 + 2.2 * Math.sin(q * 9 + t * 1.7) + (t % 3)); };
    for (let m = 0; m < 9; m++) c.rod(pt(m / 9), pt((m + 1) / 9), 2.3 - 0.13 * m, 2.17 - 0.13 * m, TAILS, true, -0.6, 6);
  }
  const [x, y] = c.project(UP);
  return { px: c.done(null), ax: Math.round(x), ay: Math.round(y) };
}
/** Where each is on him as he was last painted into `c`: [which, how he is held (0 on all fours, 1 up), x, y], the furthest first; those behind him not there. */
export function seatsIn(c: Skin, P: FightPose, at: V3, yaw: number, refs: readonly Seat[][]): number[][] {
  const w = (p: V3): V3 => add(at, about(p, Z, yaw));
  const out: { z: number; m: number[] }[] = [];
  RIDERS.forEach((R, i) => {
    const S = R.at(P);
    const [x, y, z] = c.project(w(S.p));
    // (he must be there under it: not yet heaped up so far, or fallen apart there, he is not)
    if (c.over(w(add(S.p, mul(S.n, -7)))) < -9) return;
    const mid = R.kind === 'hang' ? -9 : 0, high = R.kind === 'sit' ? 14 : 5;
    // (his fur, thrown about him as he moves, does not hide one on the side of him that is to the eye; another part of him does)
    const near = dot(about(S.n, Z, yaw), EYEW) > 0.12 ? 34 : 12;
    const seen = [[-9, high * 0.6], [0, high], [9, high]].filter(([a, b]) => c.over(w(add(add(S.p, mul(S.f, a + mid)), mul(R.kind === 'sit' ? Z : S.n, b)))) < near).length;
    if (seen < 2) return;
    const like = refs.map((r) => dot(r[i].f, S.f) + dot(r[i].n, S.n));
    out.push({ z, m: [i, like[1] > like[0] ? 1 : 0, Math.round(x - c.ax), Math.round(y - c.ay)] });
  });
  return out.sort((a, b) => a.z - b.z).map((o) => o.m);
}
