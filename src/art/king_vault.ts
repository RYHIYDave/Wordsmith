// WHAT IS LEFT OF THE TOMB'S VAULT, AND ITS HIGH WINDOWS: where the moon comes in, SEEN. The owner, 26 December 2026: “The beams of moonlight in the
// wardens quarters don't really originate from anywhere”. So no light falls in the tomb but through a hole one can put a finger on: on a room's far left wall
// (the moon is on that side) stands a piece of the fallen vault, bending in over the room, with the hole in it, or barred windows. It stands above and
// behind the wall, never over the floor. Nothing is drawn into the light: stones, rib, roots, chains and bars are there, and throw their own shadows.
//   `room`: another room lies so near behind the wall that the piece would hide some of it: it is then a thing that stands, marked with that room's
//   number (solid/world.ts `tag`, twice the number and two), and godot shows it only while he is in the room it lights (prison_anew.gd).
import * as A from './solid/world';
import { capsule, h2, limbs, noise } from './solid/shapes';
import type { F3, Limb } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs;
/** A hole broken in it, under a rib that still stands: its middle along the wall and up, half its width and height. */
export type Hole = { u: number; z: number; ru: number; rz: number; s: number };
/** A barred window: half its width, its foot, its springing, how high its head rises over that, how many bars up and across. */
export type Window = { u: number; r: number; z0: number; z1: number; rise: number; bars: number; across: number };
/** `p`: the wall's face toward the room (x = p); from u0 to u1 along it; `from`: how high the wall is it stands on; `top(u)`: how high it still stands itself. */
export type Vault = { p: number; u0: number; u1: number; from: number; top: (u: number) => number; holes: Hole[]; windows: Window[]; room: number; /** (a way through the wall under it, from and to: so high it stays free) */ over?: [number, number, number]; stuffs: { stone: number; iron: number; root: number; sky: number }; course: (u: number, z: number, left: boolean) => number };

const THICK = 0.34, ROUND = 9, SHARP = 4.4;
/** How far it has bent in over the room at a height: upright on the wall's head, then round. */
const bend = (z: number, from: number): number => (z < from ? 0 : ROUND - Math.sqrt(mx(0.5, ROUND * ROUND - (z - from) * (z - from))));
/** Where the vault is at a height. */
export const vaultAt = (p: number, from: number, z: number): number => p - 0.5 + bend(z, from);
/** What the eye needs free behind the wall (tiles) for something so high on it to hide no floor. */
export const needs = (z: number, from: number): number => 0.5 + A.K * z - bend(z, from);
/** THE GREAT RIB'S OWN LINE: a pointed arch from the wall's head up; below 0 under it. */
function archAt(h: Hole, u: number, z: number): number {
  const v = mn(1.3, mx(0, (z - h.z + h.rz) / (2 * h.rz))), w = h.ru * (1 - Math.pow(v, SHARP));
  return (ab(u - h.u) - w) / Math.hypot(1, (h.ru * SHARP * Math.pow(v, SHARP - 1)) / (2 * h.rz));
}
/** Outside the hole's ragged edge above 0, inside it below (about tiles): what fell out from under the arch, and in places the web beyond it. */
function holeAt(h: Hole, u: number, z: number): number {
  const up = (z - h.z + h.rz) / (2 * h.rz), rag = noise(u * 0.55 + 20, z * 0.55, h.s) * 1.5 + noise(u * 1.5, z * 1.5 + 9, h.s + 1) * 0.55 - 1.12;
  const foot = h.z - h.rz - z + 0.15 + 1.25 * noise(u * 0.62, 4, h.s + 2) * mn(1, ab(u - h.u) / h.ru + 0.45);
  return mx(archAt(h, u, z) + rag * (0.55 + 0.45 * mx(0, up)), foot);
}
/** Where that rib is over a place of the wall: how far in over the room, and how high. */
export function ribOver(p: number, from: number, h: Hole, u: number): [number, number] { const z = h.z - h.rz + 2 * h.rz * Math.pow(mx(0, 1 - ab(u - h.u) / h.ru), 1 / SHARP); return [p - 0.5 + bend(z, from) + 0.2, z]; }
const windowAt = (w: Window, u: number, z: number): number => mx(w.z0 - z, z > w.z1 ? (Math.hypot((u - w.u) / w.r, (z - w.z1) / w.rise) - 1) * mn(w.r, w.rise) : ab(u - w.u) - w.r);

/** Stands it there with its light; gives where that comes in, for godot: x, along the wall, height, half its width, half its height, the wall's face. */
export function vault(V: Vault): number[][] {
  const { p, from } = V, X = (z: number): number => p - 0.5 + bend(z, from), low0 = from - 0.9;
  const lowAt = (u: number): number => (V.over && u > V.over[0] && u < V.over[1] ? V.over[2] : low0);
  const M = V.stuffs, st = V.room >= 0;
  type Put = Omit<Parameters<typeof A.add>[0], 'stand' | 'tag' | 'd'>;
  const put = (o: Put, u: number, dd = 0): void => { A.add(st ? { ...o, stand: true, tag: V.room * 2 + 2, d: p + u + dd - 0.4 } : o); };
  // (a long thing cut into stretches: a dot asks only what is near it, and each piece sorts at its own depth)
  const along = (a: number, b: number, o: (a: number, b: number) => Put, dd = 0): void => { const n = st ? 1 : 3; for (let u = a; u < b - 0.01; u += n) { const e = mn(b, u + n), q = o(u, e), f = q.f; put({ ...q, f: (x, y, z) => mx(f(x, y, z), u - y, y - e) }, u, dd); } };
  // (smooth: below 0 where there is stone)
  const solid = (u: number, z: number): number => { let d = mx(z - V.top(u), V.u0 - u, u - V.u1); for (const h of V.holes) d = mx(d, -holeAt(h, u, z)); return d; };
  // ITS STONES: the courses its skin draws (king_tomb.ts `course`), each block there or gone, so that every broken edge is steps of whole stones
  const CH = 0.29, len = (c: number): number => 0.56 + 0.3 * h2(c, 3, 11), off = (c: number): number => h2(c, 5, 12);
  const has = new Map<number, boolean>();
  const there = (c: number, b: number): boolean => {
    const k = c * 4096 + b;
    let v = has.get(k);
    if (v === undefined) has.set(k, (v = solid((b + 0.5 - off(c)) * len(c), (c + 0.5) * CH) < (h2(b, c, 91) - 0.5) * 0.3));
    return v;
  };
  const blocks = (u: number, z: number): number => {
    const s = solid(u, z);
    if (s > 0.95) return s - 0.6;
    if (s < -0.95) return s + 0.6;
    let d = 0.4;
    const c0 = Math.floor(z / CH);
    for (let c = c0 - 1; c <= c0 + 1; c++) {
      const l = len(c), b0 = Math.floor(u / l + off(c));
      for (let b = b0 - 1; b <= b0 + 1; b++) if (there(c, b)) d = mn(d, mx(ab(u - (b + 0.5 - off(c)) * l) - l / 2, ab(z - (c + 0.5) * CH) - CH / 2));
    }
    return d;
  };
  const wall: F3 = (x, y, z) => {
    let e = mx(ab(x - X(z)) - THICK, low0 - z);
    if (e > 0.6) return e * 0.7;
    if (V.over) e = mx(e, mn(V.over[2] - z, y - V.over[0], V.over[1] - y));
    e = mx(e, blocks(y, z));
    for (const w of V.windows) e = mx(e, -windowAt(w, y, z));
    return e * 0.7;
  };
  along(V.u0, V.u1, (a, b) => {
    let t = from; for (let q = a - 0.5; q <= b + 0.5; q += 0.25) t = mx(t, V.top(q) + 0.5);
    return { f: wall, m: M.stone, v: (_x, y, z) => V.course(y, z, true), box: [p - 1, a, low0, X(t) + 0.45, b, t] };
  });
  for (const w of V.windows) {
    // its frame, its sill, its bars
    const t = w.z1 + w.rise, th = mn(0.2, 0.1 + w.r * 0.08);
    along(w.u - w.r - 0.3, w.u + w.r + 0.3, (a, b) => ({ f: (x, y, z) => mn(mx(ab(windowAt(w, y, z) - th / 2) - th / 2, ab(x - X(z)) - 0.36, w.z0 - z), mx(ab(y - w.u) - w.r - 0.24, ab(z - w.z0 + 0.09) - 0.09, ab(x - X(z) - 0.1) - 0.36)) * 0.7, m: M.stone, box: [p - 1, a, w.z0 - 0.2, X(t) + 0.6, b, t + 0.25] }), 0.01);
    const g = (2 * w.r) / (w.bars + 1), hh = (w.z1 + w.rise * 0.6 - w.z0) / (w.across + 1), r = w.r > 1.2 ? 0.075 : 0.05;
    along(w.u - w.r, w.u + w.r, (a, b) => ({ f: (x, y, z) => { const v = y - w.u + w.r, i = mx(1, mn(w.bars, Math.round(v / g))), j = mx(1, mn(w.across, Math.round((z - w.z0) / hh))); return mx(mn(Math.hypot(v - i * g, x - X(z)) - r, Math.hypot(z - w.z0 - j * hh, x - X(z)) - r * 0.9), windowAt(w, y, z)) * 0.7; }, m: M.iron, box: [p - 0.8, a, w.z0, X(t) + 0.2, b, t] }), 0.02);
  }
  for (const h of V.holes) {
    // THE GREAT RIB still stands over it, though the web between is gone
    const t = h.z + h.rz + 0.5;
    along(h.u - h.ru - 0.5, h.u + h.ru + 0.5, (a, b) => ({ f: (x, y, z) => mx(ab(archAt(h, y, z)) - 0.2, ab(x - X(z) - 0.2) - 0.44, mx(low0 + 0.7, lowAt(y)) - z) * 0.6, m: M.stone, v: (_x, y, z) => (ab((((y + z * 0.7) / 0.62 + 40) % 1) - 0.5) > 0.44 ? -1.1 : 0), box: [p - 1, a, low0 + 0.7, X(t) + 1, b, t] }), 0.03);
    // THE NIGHT BEHIND IT: a cloud with the moon in it, torn at its rim, darker outward until it is the night itself
    const cloud = (u: number, z: number): number => archAt(h, u, z) + (st ? -0.1 : -0.9 + (noise(u * 0.7 + z * 0.4, z * 1.5, 73) - 0.5) * 1.5), c = h.z + h.rz + (st ? 0 : 1.8), o = st ? 0 : 1.8;
    along(h.u - h.ru - o, h.u + h.ru + o, (a, b) => ({
      f: (x, y, z) => mx(ab(x - X(z) + THICK + 0.12) - 0.02, cloud(y, z), from - 0.1 - z) * 0.7, m: M.sky, clear: true, box: [p - 1.2, a, from - 0.1, X(c), b, c],
      paint: (_x, y, z) => { const n = noise(y * 0.36 + z * 0.3, z * 0.95, 71) * 0.7 + noise(y * 1.0, z * 2.2, 72) * 0.3 + mx(0, archAt(h, y, z) + 0.9) * 0.36; A.S.glow = n > 0.92 ? 3 : n > 0.72 ? 4 : n > 0.56 ? 5 : n > 0.4 ? 6 : 7; },
    }), -0.02);
  }
  for (const w of V.windows) along(w.u - w.r - 0.1, w.u + w.r + 0.1, (a, b) => ({ f: (x, y, z) => mx(ab(x - X(z) + THICK + 0.1) - 0.02, windowAt(w, y, z)) * 0.7, m: M.sky, clear: true, box: [p - 1.2, a, w.z0, X(w.z1 + w.rise), b, w.z1 + w.rise], paint: (_x, y, z) => { const n = noise(y * 0.6 + z * 0.3, z * 1.2, 71); A.S.glow = n > 0.66 ? 5 : n > 0.45 ? 6 : 7; } }), -0.02);
  // THE LIGHT: along its way back from a spot, where it comes through
  const cross = (x: number, y: number, z: number): [number, number, number] => { let s = 0; for (let i = 0; i < 9; i++) { const h = mx(0, z + s - from); s += (x - A.AX * s - X(z + s)) / (A.AX + h / Math.sqrt(mx(4, ROUND * ROUND - h * h))); } return [y - A.AY * s, z + s, s]; };
  // (from the floor: how far up along it depends on x alone)
  const ups = new Map<number, number>(), floor = (x: number, y: number): [number, number] => { let s = ups.get(x); if (s === undefined) ups.set(x, (s = cross(x, 0, 0)[2])); return [y - A.AY * s, s]; };
  const tops = new Map<number, number>(), topOf = (u: number): number => { const k = Math.round(u * 16); let t = tops.get(k); if (t === undefined) tops.set(k, (t = V.top(k / 16))); return t; };
  const inn = (u: number, z: number): boolean => z > from - 0.05 && (V.holes.some((h) => archAt(h, u, z) < 0.08) || V.windows.some((w) => windowAt(w, u, z) < 0.1));
  // (the air is lit as wide as the opening, its ragged edge left out: straight clean sides)
  const seen = (u: number, z: number): boolean => V.holes.some((h) => archAt(h, u, z) < 0 && z > h.z - h.rz + 0.45) || V.windows.some((w) => windowAt(w, u, z) < 0);
  let zt = mx(0, ...V.holes.map((h) => h.z + h.rz + 0.3)); for (let u = V.u0; u < V.u1; u += 0.2) zt = mx(zt, V.top(u));
  A.open({
    x0: p - 1 + A.AX * (from - 0.5), x1: X(zt + 1) + 1 + A.AX * (zt + 1), y0: V.u0 - 1 + A.AY * (zt + 1), y1: V.u1 + 1 + A.AY * (from - 0.5),
    f: (x, y) => { const [u, z] = floor(x, y); return z > from - 0.5 && ((z < topOf(u) + 1.2 && u > V.u0 - 0.8 && u < V.u1 + 0.8) || V.holes.some((h) => archAt(h, u, z) < 0.8)); },
    hull: (x, y) => { const [u, z] = floor(x, y); return z > from && seen(u, z); }, whole: true,
    // (inside the vault only; and nothing of it over a floor that lies behind it)
    air: (x, y, z, px) => px > p - 1.05 && x > X(z) + 0.2,
    to: (x, y, z) => { const [u, h, s] = cross(x, y, z); return s < THICK + 0.25 ? 40 : inn(u, h) ? s * Math.hypot(A.AX, A.AY, 1) + 1.5 : -1; },
  });
  return [...V.holes.map((h) => [X(h.z), h.u, h.z, h.ru, h.rz, p]), ...V.windows.map((w) => { const z = (w.z0 + w.z1 + w.rise * 0.7) / 2; return [X(z), w.u, z, w.r, z - w.z0, p]; })];
}
/** A chain that hangs straight down in the light, link in link, from z1 to z0; it ends in a ring, a hook, or nothing. `wall`: the face of the wall it hangs before: it sorts
 *  there, so that nobody who stands under it is ever behind it. */
export function hangs(x0: number, y0: number, z1: number, z0: number, end: 'ring' | 'hook' | 'none', iron: number, r = 0.27, more: { stand?: boolean; tag?: number; wall?: number } = {}): void {
  const st = r * 3.1, t = r * 0.25;
  const f: F3 = (x, y, z) => {
    // (one link open toward the moon, the next edge on)
    const a = y - y0, b = x - x0;
    let d = 9;
    if (z > z0 - 0.1) { const n0 = Math.round((z1 - z) / st); for (let n = mx(0, n0 - 1); n <= n0 + 1; n++) { const q = z1 - n * st; if (q < z0) break; const h = n & 1 ? b : a, k = n & 1 ? a : b; d = mn(d, Math.hypot(Math.hypot(h, mx(0, ab(z - q) - r * 1.1)) - r * 0.72, k) - t); } }
    if (end === 'ring') d = mn(d, Math.hypot(Math.hypot(a, z - z0 + 0.42) - 0.42, b) - 0.09);
    if (end === 'hook') { const e = z - z0 + 0.42; d = mn(d, capsule(a, b, z, [0, 0, z0 + 0.1], [0, 0, z0 - 0.12], 0.09, 0.1), e < 0.02 || a < 0 ? Math.hypot(Math.hypot(a, e) - 0.35, b) - 0.095 : 9); }
    return d * 0.8;
  };
  A.add({ f, m: iron, box: [x0 - 0.55, y0 - 0.55, z0 - 0.95, x0 + 0.55, y0 + 0.55, z1 + 0.3], stand: more.stand, tag: more.tag, d: (more.wall ?? x0) + y0 - 0.75 });
}
/** A root that has come down over the vault's edge and hangs in the hole, forking. */
export function rootIn(x: number, y: number, z: number, r: number, s: number, bark: number, more: { stand?: boolean; tag?: number; wall?: number } = {}): void {
  const L: Limb[] = [];
  const go = (x: number, y: number, z: number, r: number, du: number, sd: number, d: number): void => {
    for (let i = 0; i < 9 && r > 0.028; i++) {
      const nx = x + (h2(i, sd, 1) - 0.4) * 0.22, ny = y + du * 0.3 + (h2(i, sd, 2) - 0.5) * 0.34, nz = z - 0.3 - 0.22 * h2(i, sd, 3), q = r * 0.86;
      L.push({ a: [x, y, z], b: [nx, ny, nz], ra: r, rb: q });
      x = nx; y = ny; z = nz; r = q;
      if (d < 3 && h2(i, sd, 4) < 0.6) go(x, y, z, r * 0.62, (h2(i, sd, 5) < 0.5 ? -1 : 1) * (0.7 + h2(i, sd, 6)), sd * 7 + i + 1, d + 1);
    }
  };
  L.push({ a: [x - 0.35, y - 0.9, z - 0.1], b: [x, y, z], ra: r * 0.9, rb: r });
  go(x, y, z, r, 0.2, s, 0);
  const lo = [0, 1, 2].map((i) => mn(...L.map((l) => mn(l.a[i], l.b[i]))) - 0.25), hi = [0, 1, 2].map((i) => mx(...L.map((l) => mx(l.a[i], l.b[i]))) + 0.25);
  A.add({ f: (a, b, c) => limbs(L, a, b, c), m: bark, box: [...lo, ...hi], stand: more.stand, tag: more.tag, d: (more.wall ?? x) + y - 0.75 });
}
