// THE HEADSMAN PAINTED ANEW: WHAT HIS VAULT DOES TO THE YARD (godot/scripts/headsman_anew_fx.gd lays it where vault_fx.gd lays today's; the same
// place, reach and times). THE FLOOR IS ONE SET OF SLABS through all of it: as he gathers, the enemy's light comes up in the joints between them, from
// the edge of the blow in toward its middle, so that the whole ground he will strike is seen; and as the blade comes down those same slabs are
// thrown up out of true, their outer edges highest, dark under them, and settle crooked. Over it broken stone flies and dust rolls out.
import { Px } from '../engine/px';
import { Solid7, paint7, ramp7 } from './anew_solid';
import { HOT7 } from './headsman_anew';
import { Flames, puff } from './headsman_anew_fx';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import { stage } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export const SLAM_CANVAS = { w: 380, h: 330, ax: 190, ay: 216 };
/** Pictures: the mark by how near the blow is; the floor after it and what flies over it, so many a second. */
export const MARK_N = 9, FLOOR_N = 13, OVER_N = 20, SLAM_FPS = 20;
const REACH = 2.5 * TILE3, TAU = Math.PI * 2;
const STONE = ramp7('#0b091e', '#17142f', '#282343', '#3f3957', '#5b546d', '#7f788a', '#aea7ae');
const PIT = ramp7('#05030f', '#07051a', '#0a0720', '#0c0926', '#0e0b2a', '#100c2e', '#120e32');
// (the slabs: rings of them round the middle, no two of a size, their corners shared)
const RINGS = [0.15, 0.45, 0.74, 1.0], COUNT = [5, 9, 12];
interface Slab { c: V3; pts: V3[]; ring: number; seed: number }
const corner = (r: number, i: number, n: number): V3 => {
  const j = ((i % n) + n) % n, a = ((j + 0.95 * (hash(r, j, 401) - 0.5)) / n) * TAU + r * 0.7, R = RINGS[r] * REACH * (1 + (r === 3 ? 0.09 : 0.46) * (hash(r, j, 402) - 0.5));
  return [Math.cos(a) * R, Math.sin(a) * R, 0];
};
/** A point on ring `r` at the way `a`: along its own corners' straight edges. */
const SLABS: Slab[] = COUNT.flatMap((n, r) => Array.from({ length: n }, (_, i) => {
  const a = corner(r + 1, i, n), b = corner(r + 1, i + 1, n), inn = (p: V3): V3 => { const l = Math.hypot(p[0], p[1]), R = RINGS[r] * REACH * (0.86 + 0.34 * hash(i, r, 403)); return [(p[0] / l) * R, (p[1] / l) * R, 0]; };
  const pts = [inn(a), a, b, inn(b)], c = mul(pts.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 0.25);
  return { c, pts, ring: r, seed: r * 40 + i };
}));

/** THE MARK, `k` from 0 as the haft is planted to 1 as the blade comes down. */
export function paintMark(k: number): Px {
  const { w, h, ax, ay } = SLAM_CANVAS, px = new Px(w, h), st = stage('front', ax, ay, { w, h });
  const lit = (x: number, y: number, t: number, fat: boolean): void => {
    for (const [dx, dy, d] of fat ? [[0, 0, 0], [1, 0, 0], [0, 1, 2], [1, 1, 2]] : [[0, 0, 0], [0, 1, 2]]) {
      const i = ((Math.floor(y) + dy) * w + Math.floor(x) + dx) * 4, c = HOT7[Math.max(0, t - d)];
      if (px.d[i + 3] && d) continue;
      px.d[i] = c[0]; px.d[i + 1] = c[1]; px.d[i + 2] = c[2]; px.d[i + 3] = 255;
    }
  };
  const line = (a: V3, b: V3, t0: number, fat: boolean, seed: number, whole: number): void => {
    const n = 40;
    for (let i = 0; i < n * 3; i++) {
      const u = i / (n * 3);
      if (Math.abs(u - 0.5) * 2 > whole) continue;
      const wob = (hash(Math.floor(u * 9), seed, 411) - 0.5) * 2.2, d = norm(sub(b, a)), p = add(lerp3(a, b, u), [-d[1] * wob, d[0] * wob, 0]), [x, y] = st.at(p);
      lit(x, y, t0 - (hash(Math.floor(u * 14), seed, 412) < 0.3 ? 1 : 0), fat);
    }
  };
  for (const s of SLABS) {
    // (from the edge inward: a ring of joints lights as the light comes to it)
    const on = Math.max(0, Math.min(1, k * 2.6 - (2 - s.ring) * 0.62));
    if (on <= 0) continue;
    if (s.ring === 2) line(s.pts[1], s.pts[2], k > 0.75 ? 5 : k > 0.35 ? 4 : 3, true, s.seed, 1);
    else line(s.pts[1], s.pts[2], on > 0.7 ? 3 : 2, k > 0.8, s.seed, on);
    line(s.pts[0], s.pts[1], s.ring === 2 ? (k > 0.6 ? 3 : 2) : on > 0.7 ? 3 : 2, k > 0.85, s.seed + 200, on);
  }
  return px;
}

const out = (t: number): number => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;
/** THE FLOOR, `t` seconds after the blow. */
export function paintFloor(t: number): Px {
  const { w, h, ax, ay } = SLAM_CANVAS, st = stage('front', ax, ay, { w, h }), b = new Solid7();
  const stone = b.stuff({ ramp: STONE, gain: 1.5, lift: 0.0, edge: true, whole: 5 }), pit = b.stuff({ ramp: PIT, takes: 0 });
  const heat = Math.max(0, 1 - t / 0.42);
  const hot = b.stuff({ ramp: HOT7, takes: 0, glows: true, paint: (u, _v, tn) => Math.round(u) - tn });
  b.fire = ramp7('#4c0c46', '#7a1652', '#c02c68', '#ff5a86', '#ff9a90', '#ffc8a0', '#fff0dc');
  // what is under it
  for (const s of SLABS) { if (s.ring === 2 && hash(s.seed, 9, 421) < 0.3) continue; const o = s.pts.map((p): V3 => [p[0], p[1], 0.1]), far = s.ring / 2.4, on = heat - far * 0.75 > 0; b.quad('pit', on ? hot : pit, o[0], o[1], o[2], o[3], 0, -1, on ? [Math.max(1, 3.4 - s.ring - (1 - heat) * 2), 0, Math.max(1, 3.4 - s.ring - (1 - heat) * 2), 0] : [0, 0, 1, 1]); }
  const MID: V3[] = Array.from({ length: 7 }, (_, i) => [Math.cos((i / 7) * TAU) * RINGS[0] * REACH * 1.1, Math.sin((i / 7) * TAU) * RINGS[0] * REACH * 1.1, 0.12]);
  for (let i = 0; i < 7; i++) { const u = heat > 0.5 ? 5 : heat > 0.2 ? 3 : heat > 0 ? 2 : 0; b.tri('pit', u ? hot : pit, [0, 0, 0.12], MID[i], MID[(i + 1) % 7], 0, -1, [u, 0, u, 0, u, 0]); }
  if (heat > 0.05) b.glows.push({ a: [0, 0, 5], b: [0, 0, 9], r: 24 + 20 * heat, k: 0.95 * heat });
  // the slabs: each thrown up as the shock comes to it, over its own height, and down again crooked
  for (const s of SLABS) {
    // (at the edge some stay where they lie: no rim)
    if (s.ring === 2 && hash(s.seed, 9, 421) < 0.3) continue;
    const at = 0.012 + s.ring * 0.035, u = Math.max(0, t - at), rise = out(u / 0.07), sink = 1 - 0.58 * out((u - 0.08) / 0.3), knock = u > 0.34 ? 0 : Math.sin(u * 40) * 0.06;
    const top = [15, 12, 7][s.ring] * (0.65 + 0.7 * hash(s.seed, 1, 421)) * rise * (sink + knock), lean = (hash(s.seed, 2, 421) - 0.5) * 9 * rise * sink, push = [4.5, 3, 1.2][s.ring] * rise;
    const o = norm([s.c[0], s.c[1], 0]), l: V3 = [-o[1], o[0], 0], thick = 5.5;
    const P = s.pts.map((p, i): V3 => {
      const q = add(s.c, mul(sub(p, s.c), 0.93)), side = i > 1 ? 1 : -1, outer = i === 1 || i === 2;
      return add(add(q, mul(o, push)), [0, 0, 0.5 + (outer ? top : top * 0.12) + side * lean * 0.5 * (outer ? 1 : 0.4) + Math.abs(lean) * 0.25]);
    });
    void l;
    // (broken across, some of them)
    const n = norm(cross(sub(P[1], P[0]), sub(P[2], P[0])), [0, 0, 1]), Q = P.map((p): V3 => [p[0], p[1], Math.max(0.1, p[2] - thick)]), nm = `slab${s.seed}`, dk = (hash(s.seed, 5, 421) - 0.5) * 0.12, no = n[2] < 0 ? mul(n, -1) : n;
    if (hash(s.seed, 6, 421) < 0.45) {
      const m1 = lerp3(P[1], P[2], 0.35 + 0.3 * hash(s.seed, 7, 421)), m0 = lerp3(P[0], P[3], 0.4), k = add(lerp3(m0, m1, 0.5), [0, 0, 0]);
      b.quad(nm, stone, P[0], P[1], lerp3(m1, P[1], 0.04), lerp3(k, P[0], 0.04), dk); b.tri(nm, stone, P[0], lerp3(k, P[0], 0.04), lerp3(m0, P[0], 0.04), dk);
      const down: V3 = [0, 0, -2.4 * rise]; const D = (p: V3): V3 => add(p, down);
      b.quad(`${nm}b`, stone, D(m0), D(m1), D(P[2]), D(P[3]), dk - 0.08);
    } else b.quad(nm, stone, P[0], P[1], P[2], P[3], dk, -1, [0, 0, 1, 1]);
    void no;
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; b.quad(`${nm}s`, stone, P[i], P[j], Q[j], Q[i], -0.12); }
  }
  return paint7(b, st, [], w, h, null).px;
}
/** WHAT FLIES OVER IT, `t` seconds after the blow. */
export function paintOver(t: number): Px {
  const { w, h, ax, ay } = SLAM_CANVAS, st = stage('front', ax, ay, { w, h }), b = new Solid7(), stone = b.stuff({ ramp: STONE, gain: 1.5, lift: 0.04, edge: true });
  // broken stone: a few great pieces, more small
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU + hash(i, 1, 431) * 0.5, big = i % 6 === 0, T = 0.42 + 0.34 * hash(i, 2, 431), k = t / T;
    if (k > 1.25) continue;
    const far = REACH * (0.25 + 0.8 * hash(i, 3, 431)), up = (52 + 74 * hash(i, 4, 431)) * (big ? 0.8 : 1), z = k < 1 ? up * 4 * k * (1 - k) : 5 * Math.sin(((k - 1) / 0.25) * Math.PI);
    const c: V3 = [Math.cos(a) * far * Math.min(1, k), Math.sin(a) * far * Math.min(1, k), z + 2], r = big ? 5.4 : 1.8 + 1.7 * hash(i, 5, 431), q = t * (6 + 9 * hash(i, 6, 431)) + i;
    const X = norm([Math.cos(q), Math.sin(q) * 0.6, Math.sin(q * 0.7) * 0.8]), Y = norm(cross([0.2, 0.3, 1], X)), Z = cross(X, Y);
    // (a splinter of a slab: five uneven corners, thin)
    const rim = Array.from({ length: 5 }, (_, j) => { const g = (j / 5) * TAU, f = 0.6 + 0.7 * hash(i, j, 433); return add(c, add(mul(X, Math.cos(g) * r * 1.5 * f), mul(Y, Math.sin(g) * r * 1.05 * f))); });
    b.loft(`c${i}`, stone, [rim.map((p) => add(p, mul(Z, r * 0.32))), rim.map((p, j) => add(p, mul(Z, -r * (0.2 + 0.3 * hash(i, j, 434)))))], { cap: [true, true] });
  }
  const px = new Px(w, h);
  // dust: rolled out low along the floor behind the shock, heaps of every size, those behind first
  const D = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * TAU + hash(i, 1, 441) * 0.4, r = REACH * (0.64 + 0.52 * hash(i, 2, 441)) * out(t / 0.5); return { p: [Math.cos(a) * r, Math.sin(a) * r, 3 + 9 * hash(i, 3, 441) * Math.min(1, t * 2.5)] as V3, i }; }).sort((p, q) => st.near(p.p) - st.near(q.p));
  const k = Math.max(0, (t - 0.1) / 0.62);
  if (t > 0.015) for (const { p, i } of D) { const [x, y] = st.at(p); if (k < 1) puff(px, x, y, (4 + 6.5 * hash(i, 4, 441)) * (0.5 + 0.7 * out(t / 0.3)), Math.min(1, k * (0.8 + 0.5 * hash(i, 5, 441))), i, t < 0.12 ? 1 : 0); }
  const rocks = paint7(b, st, [], w, h, null).px;
  for (let i = 0; i < rocks.d.length; i += 4) if (rocks.d[i + 3]) { px.d[i] = rocks.d[i]; px.d[i + 1] = rocks.d[i + 1]; px.d[i + 2] = rocks.d[i + 2]; px.d[i + 3] = 255; }
  return px;
}
/** THE FIRE UP OUT OF THE SPLIT FLOOR, gone in a third of a second: torn tongues, the tallest in the middle. */
export function paintFire(t: number): Px {
  const { w, h, ax, ay } = SLAM_CANVAS, st = stage('front', ax, ay, { w, h }), px = new Px(w, h), f = new Flames(w, h), k = 1 - t / 0.29;
  if (k <= 0) return px;
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU + hash(i, 1, 451), r = i < 5 ? 5 + 9 * hash(i, 2, 451) : REACH * (0.25 + 0.5 * hash(i, 2, 451)) * out(t / 0.1), [x, y] = st.at([Math.cos(a) * r, Math.sin(a) * r, 0]);
    const tall = (i < 5 ? 74 + 60 * hash(i, 3, 451) : 24 + 30 * hash(i, 3, 451)) * Math.min(1, 0.45 + t * 9) * (0.35 + 0.65 * k), lean = Math.cos(a) * 12 + (hash(i, 4, 451) - 0.5) * 16, lift = (1 - k) * 22;
    const pts = Array.from({ length: 6 }, (_, j): [number, number] => { const u = j / 5; return [x + lean * u * u + Math.sin(u * 5 + i * 2 + t * 22) * 4 * u, y - lift - tall * u]; });
    f.tongue(pts, (i < 5 ? 24 : 10) * (0.4 + 0.6 * k), 0.55 + 0.5 * k, i * 7 + Math.floor(t * 20), 0.2);
  }
  f.lay(px);
  return px;
}
