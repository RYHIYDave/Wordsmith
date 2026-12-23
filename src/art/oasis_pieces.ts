// WHAT THE OASIS TOWN IS MADE OF: its houses, the long cloth roofs, stalls and what they sell, brass, carpets, cages, palms, the well,
// the lamps. Each a function that sets one down in a World (art/oasis_trace.ts).

import { World, box, clamp, egg, hex, melt, rnd, rod, step, turned, vn, vn3 } from './oasis_trace';
import type { Paint, RGB, Shape, Stuff } from './oasis_trace';

const C = (s: string): RGB => hex(s);
export const LIME = ['#ece4d8', '#e9d9c4', '#e6cfc4', '#d9dbe4', '#f0e8dc'].map(C);
export const MUD = C('#b08058'), WOOD = C('#7a5238'), DARKWOOD = C('#54382e'), ROPE = C('#b89868'), LEAF = C('#6c9a48'), SANDY = C('#e6a688');
/** The dyers' colours: crimson, saffron, indigo, cream, plum, leaf, rust. */
export const DYE = ['#d0303a', '#f2a024', '#4c48c8', '#ecdcc0', '#8c3474', '#5c9440', '#cc5a26'].map(C);
/** Spice, in the colours of paint: paprika, turmeric, indigo, sumac, henna, saffron, salt. */
export const SPICE = ['#e0442a', '#ffc020', '#5048d0', '#a01c44', '#7c9c30', '#ff8418', '#f4ece0'].map(C);
export const EMBERS = ['#5c1a18', '#b03418', '#ee7420', '#ffb840', '#fff0b4'].map(C);
export const PINKS = ['#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffce4'].map(C);
const mul = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];
export const blend = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const plain = (c: RGB, s = 1, grain = 9): Paint => (o, x, y, z) => { o.c = vn3(x * grain, y * grain, z * grain, s) < 0.33 ? mul(c, 0.86) : c; };
export const brass: Paint = (o, x, y, z) => { o.metal = true; o.c = vn3(x * 7, y * 7, z * 7, 4) < 0.24 ? [0.86, 0.8, 0.8] : [1, 1, 1]; };
const TAU = Math.PI * 2;

/** A turn: yaw about the upright, then pitch about its own side. */
export function set(x0: number, y0: number, z0: number, yaw: number, pitch: number, f: Shape): Shape {
  const c = Math.cos(yaw), s = Math.sin(yaw), p = Math.cos(pitch), q = Math.sin(pitch);
  return (x, y, z) => {
    const a = (x - x0) * c + (y - y0) * s, b = -(x - x0) * s + (y - y0) * c, h = z - z0;
    return f(a * p - h * q, b, a * q + h * p);
  };
}
const round = (x: number, y: number, z: number, r: number): [number, number, number, number, number, number] => [x - r, y - r, z - r, x + r, y + r, z + r];

// --- carpets ---

/** A carpet's colour at (u, v) of one `w` by `h`: borders, a field of lozenges, a medallion down its middle. */
export function carpet(u: number, v: number, w: number, h: number, seed: number): RGB {
  const a = DYE[[0, 2, 4, 6][Math.floor(rnd(seed, 1) * 4)]], b = DYE[[1, 3, 1, 3][Math.floor(rnd(seed, 2) * 4)]], c = DYE[[2, 0, 5, 0][Math.floor(rnd(seed, 3) * 4)]];
  const e = Math.min(u, v, w - u, h - v);
  if (e < 0.07) return b;
  if (e < 0.15) return mul(a, 0.55);
  if (e < 0.32) return (Math.floor((u + v) * 7) + Math.floor((u - v) * 7)) % 2 ? c : mul(b, 0.92);
  if (e < 0.38) return b;
  const cu = u - w / 2, cv = ((v - 0.4) % 1.15) - 0.57;
  const m = Math.abs(cu) * 1.3 + Math.abs(cv);
  if (m < 0.13) return b;
  if (m < 0.26) return c;
  if (m < 0.33) return b;
  if (m < 0.42) return mul(a, 0.6);
  return (Math.floor(u * 9) + Math.floor(v * 9) * 3) % 7 === 0 ? mul(b, 0.8) : a;
}
/** A carpet hung on a wall that faces +y (or +x), its top at z1. */
export function hungCarpet(W: World, face: 'x' | 'y', at: number, plane: number, z0: number, z1: number, w: number, seed: number): void {
  W.next();
  const bb = face === 'y' ? [at - w / 2, plane, z0, at + w / 2, plane + 0.14, z1] as const : [plane, at - w / 2, z0, plane + 0.14, at + w / 2, z1] as const;
  W.add(bb, (x, y, z) => {
    const u = face === 'y' ? x - at : y - at, q = (face === 'y' ? y : x) - plane;
    return box(u, q - 0.05 - 0.03 * Math.sin(u * 9 + seed), z - (z0 + z1) / 2, w / 2, 0.035, (z1 - z0) / 2) * 0.8;
  }, (o, x, y, z) => { o.c = carpet((face === 'y' ? x : y) - at + w / 2, z1 - z, w, z1 - z0, seed); o.lift = 0.05; });
}
/** A carpet lying on the ground: what the ground's painter asks for. */
export interface Laid { x: number; y: number; a: number; w: number; h: number; seed: number }
export function onCarpet(L: readonly Laid[], x: number, y: number): RGB | null {
  for (let i = L.length - 1; i >= 0; i--) {
    const l = L[i], c = Math.cos(l.a), s = Math.sin(l.a);
    const u = (x - l.x) * c + (y - l.y) * s + l.w / 2, v = -(x - l.x) * s + (y - l.y) * c + l.h / 2;
    const f = 0.05 * Math.sin(u * 5 + l.seed);
    if (u > 0 && v > f && u < l.w && v < l.h + f) return (v < f + 0.06 || v > l.h + f - 0.06) && Math.floor(u * 14) % 2 ? null : vn(x * 3, y * 3, l.seed) < 0.3 ? mul(carpet(u, v, l.w, l.h, l.seed), 0.84) : carpet(u, v, l.w, l.h, l.seed);
  }
  return null;
}
export function rolled(W: World, x: number, y: number, z: number, yaw: number, len: number, r: number, seed: number): void {
  W.next().add(round(x, y, z + r, Math.max(len / 2, r) + 0.1), set(x, y, z + r, yaw, 0, (a, b, c) => Math.max(Math.hypot(b, c) - r, Math.abs(a) - len / 2)),
    (o, X, Y, Z) => {
      const c = Math.cos(yaw), s = Math.sin(yaw), a = (X - x) * c + (Y - y) * s, b = -(X - x) * s + (Y - y) * c, h = Z - z - r;
      const q = Math.hypot(b, h), t = Math.atan2(h, b);
      if (Math.abs(a) > len / 2 - 0.02) { o.c = ((q / r) * 3.2 + t / TAU + 9) % 1 < 0.36 ? mul(DYE[0], 0.4) : carpet(0.5, 0.05 + q, 2, 2, seed); return; }
      o.c = carpet(a + len / 2, t * r + 2, len, 9, seed);
    });
}

// --- the lamps ---

export const GLASS = ['#ffd070', '#ffb040', '#ff8a30', '#ffe098', '#f06a28'].map(C);
/** A hanging lamp of pierced brass and glass, its light with it. */
export function lantern(W: World, x: number, y: number, z: number, size = 1, light = 1, seed = 0): void {
  const s = 0.13 * size, g = GLASS[Math.floor(rnd(seed, 71) * 5)];
  W.add([x - s * 1.4, y - s * 1.4, z - s * 2.4, x + s * 1.4, y + s * 1.4, z + s * 2.6], (X, Y, Z) => turned(X - x, Y - y, Z - z + s * 2.2, s * 4.6, (q) => {
    const t = q / (s * 4.6);
    return t < 0.12 ? s * 2.4 * t : t < 0.62 ? s * (0.75 + 0.55 * Math.sin((t - 0.12) * TAU)) : t < 0.7 ? s * 1.25 : s * 3.4 * (1 - t);
  }, 0.6), (o, X, Y, Z, nx, ny, nz) => {
    const t = (Z - z + s * 2.2) / (s * 4.6), a = Math.atan2(Y - y, X - x);
    if (t < 0.12 || t > 0.62 || Math.abs(((a * 3) / Math.PI + 6.5) % 1 - 0.5) > 0.43) { brass(o, X, Y, Z, nx, ny, nz); return; }
    o.e = t > 0.22 && t < 0.5 && nx + ny > 0.7 ? C('#fff6d0') : g;
  });
  W.glows.push([x, y, z - s * 0.4, 30 * size * (0.7 + 0.5 * light), 0]);
  if (light > 0) W.lamp(x, y, z - s, 3.0 * light + 1.7 * size, 0.62 + 0.4 * light);
}
/** A rope from one place to another, `n` lamps hung from it. */
export function string(W: World, a: RGB, b: RGB, sag: number, n: number, seed: number, light = 0.6): void {
  W.next();
  const at = (t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t)];
  const N = Math.max(8, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.2));
  for (let i = 0; i < N; i++) {
    const p = at(i / N), q = at((i + 1) / N);
    W.add([Math.min(p[0], q[0]) - 0.03, Math.min(p[1], q[1]) - 0.03, Math.min(p[2], q[2]) - 0.03, Math.max(p[0], q[0]) + 0.03, Math.max(p[1], q[1]) + 0.03, Math.max(p[2], q[2]) + 0.03],
      (x, y, z) => rod(x, y, z, p[0], p[1], p[2], q[0], q[1], q[2], 0.022), plain(DARKWOOD));
  }
  for (let i = 0; i < n; i++) {
    const p = at((i + 0.5 + 0.3 * (rnd(i, seed, 5) - 0.5)) / n), drop = 0.34 + 0.3 * rnd(i, seed, 6);
    W.next();
    W.add([p[0] - 0.03, p[1] - 0.03, p[2] - drop, p[0] + 0.03, p[1] + 0.03, p[2]], (x, y, z) => rod(x, y, z, p[0], p[1], p[2], p[0], p[1], p[2] - drop, 0.014), plain(DARKWOOD));
    lantern(W, p[0], p[1], p[2] - drop - 0.2, 0.85 + 0.6 * rnd(i, seed, 7), light, i * 7 + seed);
  }
}

// --- the houses ---

/** What is let into a wall: on the face to +y (screen-left) or +x, its middle, its foot, how wide and high. */
export interface Hole { f: 'x' | 'y'; at: number; z: number; w: number; h: number; k: 'door' | 'win' | 'dark' | 'arch' | 'through' }
const inArch = (u: number, z: number, w: number, h: number, foot = 0): number => {
  const shoulder = h - w * 0.62;
  if (z > shoulder) { const t = (z - shoulder) / (w * 0.62); return Math.max(Math.abs(u) - (w / 2) * Math.sqrt(Math.max(0, 1 - t ** 1.6)), z - h); }
  return Math.max(Math.abs(u) - w / 2, -z - foot);
};
export interface House { x0: number; y0: number; x1: number; y1: number; h: number; tint?: number; holes?: Hole[]; seed: number; band?: string; dome?: [number, number, number, string]; base?: number }
export function house(W: World, H: House): void {
  W.next();
  const { x0, y0, x1, y1, seed } = H, z0 = H.base ?? 0, h = H.h, lime = LIME[H.tint ?? seed % 5], holes = H.holes ?? [];
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ax = (x1 - x0) / 2, ay = (y1 - y0) / 2;
  const band = C(H.band ?? '#4a5a9c');
  W.add([x0 - 0.1, y0 - 0.1, z0 - 0.1, x1 + 0.1, y1 + 0.1, h + 0.5], (x, y, z) => {
    const wob = 0.035 * (vn(x * 1.3 + y * 1.7, z * 1.4, seed) - 0.5);
    let d = box(x - mx, y - my, z - (z0 + h) / 2, ax, ay, (h - z0) / 2, 0.06) + wob;
    // (the parapet round its flat roof, stepped at the corners)
    const cr = 0.3 + (Math.max(Math.abs(x - mx) - ax, Math.abs(y - my) - ay) > -0.6 && Math.abs(x - mx) > ax - 0.55 && Math.abs(y - my) > ay - 0.55 ? 0.2 : 0);
    const rim = Math.max(box(x - mx, y - my, z - h, ax, ay, cr, 0.05), -box(x - mx, y - my, z - h, ax - 0.2, ay - 0.2, 2));
    d = Math.min(d, rim);
    if (d < 0.3) for (const o of holes) {
      const u = o.f === 'y' ? x - o.at : y - o.at, q = o.f === 'y' ? y1 - y : x1 - x;
      const deep = o.k === 'door' ? 0.2 : o.k === 'arch' ? 1.6 : o.k === 'through' ? 9 : 0.15;
      if (q < deep + 0.3 && q > -0.4) d = Math.max(d, -Math.max(inArch(u, z - o.z, o.w, o.h, o.z === 0 ? 0.4 : 0) * 0.7, q - deep));
    }
    return d * 0.92;
  }, (o, x, y, z, nx, ny, nz) => {
    if (nz > 0.7 && z > h - 0.1) { o.c = z > h + 0.12 ? mul(lime, 1.04) : vn(x * 2, y * 2, seed) < 0.4 ? [0.86, 0.7, 0.62] : [0.95, 0.8, 0.7]; return; }
    const side = ny > nx ? 'y' : 'x';
    for (const p of holes) {
      if (p.f !== side && p.k !== 'arch' && p.k !== 'through') continue;
      const u = p.f === 'y' ? x - p.at : y - p.at, q = p.f === 'y' ? y1 - y : x1 - x, v = z - p.z;
      const a = inArch(u, v, p.w, p.h, p.z === 0 ? 0.4 : 0);
      if (q > 0.09 && (q < 2 || p.k === 'through') && a < 0.05) {
        if (p.k === 'arch' || p.k === 'through') { o.c = q > 1.4 && p.k === 'arch' ? [0.3, 0.26, 0.42] : mul(lime, 0.8); return; }
        if (p.k === 'door') { o.c = Math.abs(u) < 0.02 || Math.abs((u * 5 + 20) % 1) < 0.12 ? mul(C('#2c4a5c'), 0.6) : Math.abs(v % 0.5 - 0.25) < 0.04 && Math.abs(u * 5 % 1) > 0.4 ? C('#c89040') : C('#3c6478'); return; }
        const lattice = Math.abs(((u + v) * 5.4 + 40) % 1 - 0.5) > 0.36 || Math.abs(((u - v) * 5.4 + 40) % 1 - 0.5) > 0.36;
        if (lattice || q < 0.12) { o.c = DARKWOOD; return; }
        if (p.k === 'dark') { o.c = [0.16, 0.14, 0.22]; return; }
        o.e = v < p.h * 0.36 ? C('#ff9a38') : v < p.h * 0.7 ? C('#ffc458') : C('#ffe090');
        return;
      }
      // (the painted surround: a band of cut tile round every door and window)
      if (q < 0.09 && a > 0 && a < 0.15 && v > -0.02) { o.c = a < 0.03 || a > 0.12 ? mul(band, 0.6) : (Math.floor((u + 9) * 7) + Math.floor(v * 7)) % 2 ? band : C('#e8c878'); return; }
    }
    // plaster: lime wash, stained toward its foot, fallen away in places from the mud brick under it
    const s = side === 'y' ? x : y, n = vn(s * 1.1, z * 1.3, seed + 3) * 0.65 + vn(s * 4, z * 4, seed + 4) * 0.35;
    if (n < 0.235 + 0.07 * step(1.4, 0, z - z0)) {
      const row = Math.floor(z * 5.4), bx = (s * 2.6 + (row % 2) * 0.5 + 40) % 1;
      o.c = (z * 5.4) % 1 < 0.16 || bx < 0.08 ? mul(MUD, 0.55) : rnd(Math.floor(s * 2.6 + (row % 2) * 0.5), row, seed) < 0.4 ? mul(MUD, 0.84) : MUD;
      return;
    }
    if (n < 0.275 + 0.07 * step(1.4, 0, z - z0)) { o.c = mul(lime, 0.7); return; }
    const v = z - z0;
    if (v < 0.42 && vn(s * 3, z * 3, seed + 8) > 0.24) { o.c = v > 0.36 ? C('#d8b060') : mul(band, vn(s * 5, z * 5, 2) < 0.4 ? 0.62 : 0.74); return; }
    if (Math.abs(z - h + 0.12) < 0.035) { o.c = mul(lime, 0.66); return; }
    const m = vn(s * 2.2, z * 0.8, seed + 5);
    o.c = m < 0.3 ? mul(lime, 0.88) : m > 0.74 ? blend(lime, SANDY, 0.2) : lime;
  });
  // the beams' ends, under the parapet
  if (h - z0 > 2) for (const f of ['y', 'x'] as const) {
    const a0 = f === 'y' ? x0 : y0, a1 = f === 'y' ? x1 : y1, p = f === 'y' ? y1 : x1;
    for (let a = a0 + 0.5; a < a1 - 0.3; a += 0.85) {
      const z = h - 0.42;
      const bb = f === 'y' ? [a - 0.07, p - 0.1, z - 0.07, a + 0.07, p + 0.32, z + 0.07] as const : [p - 0.1, a - 0.07, z - 0.07, p + 0.32, a + 0.07, z + 0.07] as const;
      W.add(bb, (x, y, Z) => (f === 'y' ? box(x - a, y - p - 0.1, Z - z, 0.055, 0.2, 0.055) : box(x - p - 0.1, y - a, Z - z, 0.2, 0.055, 0.055)), plain(WOOD, 2));
    }
  }
  if (H.dome) dome(W, ...H.dome, h);
}
/** An onion dome, glazed tile in rings, a brass point on it. */
export function dome(W: World, x: number, y: number, r: number, colour: string, z: number): void {
  const c = C(colour), T = r * 1.5;
  const prof = (q: number): number => (q < r * 0.3 ? r * 0.92 : (() => { const t = (q - r * 0.3) / T; return r * (t < 0.34 ? 0.92 + 0.12 * Math.sin((t / 0.34) * Math.PI) : 0.92 * (1 - ((t - 0.34) / 0.66) ** 1.35)); })());
  W.add([x - r * 1.1, y - r * 1.1, z, x + r * 1.1, y + r * 1.1, z + r * 1.8], (X, Y, Z) => turned(X - x, Y - y, Z - z, r * 1.8, prof, 0.62), (o, X, Y, Z) => {
    const q = Z - z, a = Math.atan2(Y - y, X - x);
    if (q < r * 0.3) { o.c = (Math.floor(a * 6) + Math.floor(q * 9)) % 2 ? C('#e8dcc8') : mul(c, 0.7); return; }
    o.c = Math.floor(q * 5.5) % 4 === 0 ? C('#e0b858') : (Math.floor(((a / TAU) * 24 + q * 2.2)) % 4 === 0 ? mul(c, 1.25) : c);
  });
  W.add([x - 0.12, y - 0.12, z + r * 1.6, x + 0.12, y + 0.12, z + r * 1.8 + 0.6], (X, Y, Z) => Math.min(rod(X, Y, Z, x, y, z + r * 1.6, x, y, z + r * 1.8 + 0.55, 0.05, 0.01), egg(X - x, Y - y, Z - z - r * 1.8 - 0.14, 0.11, 0.11, 0.09)), brass);
}
/** A closed balcony of wooden lattice on a front that faces +y, lit from inside. */
export function balcony(W: World, x: number, y: number, z: number, w: number, h: number): void {
  W.next().add([x - w / 2 - 0.1, y, z - 0.4, x + w / 2 + 0.1, y + 0.85, z + h + 0.3], (X, Y, Z) => Math.min(box(X - x, Y - y - 0.35, Z - z - h / 2, w / 2, 0.35, h / 2), box(X - x, Y - y - 0.38, Z - z - h - 0.05, w / 2 + 0.09, 0.44, 0.06), box(X - x, Y - y - 0.38, Z - z, w / 2 + 0.06, 0.4, 0.06), Math.max(box(X - x, Y - y - 0.2, Z - z - 0.2, w / 2 - 0.1, 0.2, 0.2), (Y - y) - (Z - z + 0.4)) * 0.7),
    (o, X, Y, Z, nx, ny) => {
      const v = Z - z, u = ny > nx ? X - x : Y - y - 0.35;
      if (v < 0.1 || v > h - 0.08 || ny + nx < 0.6) { o.c = mul(WOOD, 0.9); return; }
      const p = (u * 1.55 + 20) % 1;
      if (p < 0.12 || Math.abs(v - h * 0.36) < 0.05) { o.c = WOOD; return; }
      const l = (Math.floor(u * 13 + 90) + Math.floor(v * 13)) % 2;
      if (l) { o.c = mul(WOOD, 0.62); return; }
      if (v < h * 0.36) { o.c = mul(WOOD, 0.8); return; }
      o.e = v < h * 0.62 ? C('#f08c30') : C('#ffb850');
    });
}

/** A flat roof lived on: a carpet or two, spice drying, a hatch with the light of the house under it, washing. */
export function lived(W: World, x0: number, y0: number, x1: number, y1: number, h: number, seed: number, all = true, vary = -1): void {
  const some = (k: number, p: number): boolean => vary < 0 || rnd(vary, k, 140) < p;
  const X = (t: number): number => x0 + (x1 - x0) * t, Y = (t: number): number => y0 + (y1 - y0) * t;
  const flat = (cx: number, cy: number, w: number, l: number, s: number): void => { W.next().add([cx - w / 2, cy - l / 2, h, cx + w / 2, cy + l / 2, h + 0.09], (x, y, z) => box(x - cx, y - cy, z - h - 0.03, w / 2, l / 2, 0.035) * 0.8, (o, x, y) => { o.c = carpet(x - cx + w / 2, y - cy + l / 2, w, l, s); o.lift = 0.06; }); };
  if (some(1, 0.6)) flat(X(0.3), Y(0.24), 2.5, 1.5, seed);
  if (some(2, 0.5)) flat(X(0.62), Y(0.62), 1.4, 2.3, seed + 3);
  const hx = X(0.8), hy = Y(0.2);
  if (some(3, 0.55)) {
  W.next().add([hx - 0.75, hy - 0.75, h, hx + 0.75, hy + 0.75, h + 0.5], (x, y, z) => Math.max(box(x - hx, y - hy, z - h, 0.65, 0.65, 0.34, 0.04), -box(x - hx, y - hy, z - h - 0.3, 0.45, 0.45, 0.24)), (o, x, y, z) => { if (z < h + 0.12 && Math.abs(x - hx) < 0.47 && Math.abs(y - hy) < 0.47) { o.e = Math.abs(((x - hx) * 4 + 9) % 1 - 0.5) < 0.12 || Math.abs(((y - hy) * 4 + 9) % 1 - 0.5) < 0.12 ? DARKWOOD : C('#ffb048'); return; } o.c = LIME[seed % 5]; });
  W.lamp(hx, hy, h + 1.0, 3.6, 0.95);
  }
  if (all && some(4, 0.5)) for (let i = 0; i < 4; i++) spice(W, X(0.1 + 0.1 * i), Y(0.52 + 0.1 * (i % 2)), h, 0.38, i + seed, i % 2 === 0);
  if (some(5, 0.6)) { jar(W, X(0.52), Y(0.13), 0.42, seed, h); jar(W, X(0.58), Y(0.15), 0.34, seed + 1, h); }
  if (some(6, 0.55)) lantern(W, X(0.45), Y(0.12), h + 0.32, 1.2, 1, seed);
}

// --- the cloth roofs ---

export interface Cloth { a: RGB; b: RGB; w: number; sag: number; seed: number; dye?: number; to?: number; /** how much of it has burned, 0..1, from its b end */ burn?: number; roof?: boolean; hem?: number }
export function cloth(W: World, K: Cloth): void {
  W.next();
  const { a, b, w, sag, seed } = K, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const main = DYE[K.dye ?? seed % 7], other = DYE[K.to ?? (seed * 3 + 1) % 7], burn = K.burn ?? 0;
  const e = w / 2 + 0.15;
  const top = (t: number, v: number): number => a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t) * (1 - 0.35 * (v / w) ** 2) + 0.075 * Math.sin(v * 2.6 + t * L * 0.9 + seed) + 0.05 * Math.sin(t * L * 2.1 + v * 1.1 + seed * 2);
  const eaten = (t: number, v: number): number => (burn <= 0 ? -1 : t - (1 - burn) + 0.34 * (vn(t * L * 0.8, v * 0.8, seed + 40) - 0.5) + 0.12 * (vn(t * L * 3, v * 3, seed + 41) - 0.5));
  W.add([Math.min(a[0], b[0]) - e * Math.abs(uy) - 0.05, Math.min(a[1], b[1]) - e * Math.abs(ux) - 0.05, Math.min(a[2], b[2]) - sag * 1.1 - 0.2, Math.max(a[0], b[0]) + e * Math.abs(uy) + 0.05, Math.max(a[1], b[1]) + e * Math.abs(ux) + 0.05, Math.max(a[2], b[2]) + 0.2],
    (x, y, z) => {
      const p = (x - a[0]) * ux + (y - a[1]) * uy, v = -(x - a[0]) * uy + (y - a[1]) * ux, t = p / L;
      const half = w / 2 - 0.1 * Math.sin(t * Math.PI) + 0.07 * Math.sin(p * 2.3 + seed);
      let d = Math.max(Math.abs(z - top(clamp(t), v)) * 0.72 - 0.022, Math.abs(v) - half, -p, p - L);
      if (burn > 0) d = Math.max(d, eaten(t, v) * 1.6);
      return d * 0.85;
    }, (o, x, y) => {
      const p = (x - a[0]) * ux + (y - a[1]) * uy, v = -(x - a[0]) * uy + (y - a[1]) * ux, t = p / L;
      o.two = true;
      if (burn > 0) {
        const q = eaten(t, v);
        if (q > -0.016) { o.e = q > -0.006 ? EMBERS[4] : EMBERS[3]; o.fire = vn(p * 1.7, v * 1.7, seed + 44) > 0.3 ? 3 : 1; return; }
        if (q > -0.028) { o.e = EMBERS[2]; return; }
        if (q > -0.085) { o.c = [0.16, 0.11, 0.12]; return; }
        if (q > -0.12) { o.c = mul(main, 0.42); return; }
      }
      const half = w / 2;
      if (half - Math.abs(v) < 0.2) { o.c = half - Math.abs(v) < 0.1 ? mul(other, 0.8) : DYE[3]; return; }
      // (patches, each sewn round with pale thread)
      const pu = p * 0.62, pv = v * 0.8 + 7, iu = Math.floor(pu), iv = Math.floor(pv), fu = pu - iu, fv = pv - iv;
      if (rnd(iu, iv, seed + 9) < 0.24) {
        const m = Math.min(fu - 0.14, 0.82 - fu, (fv - 0.12) * 0.9, (0.84 - fv) * 0.9);
        if (m > 0) { o.c = m < 0.045 ? (Math.floor((p + v) * 11) % 2 ? DYE[3] : mul(main, 0.6)) : mul(DYE[Math.floor(rnd(iu, iv, seed + 10) * 7)], vn(p * 5, v * 5, 1) < 0.3 ? 0.78 : 0.92); return; }
      }
      const st = (v / w + 0.5) * (seed % 2 ? 5 : 7);
      const c = Math.floor(st) % 2 ? main : seed % 3 === 0 ? mul(main, 0.72) : other;
      const f = vn(p * 0.7, v * 3.5, seed + 2);
      o.c = f < 0.3 ? mul(c, 0.8) : f > 0.75 ? mul(c, 1.12) : c;
    }, K.roof !== false);
}

// --- the stalls and what is on them ---

export function pole(W: World, x: number, y: number, h: number, x1 = x, y1 = y, r = 0.055): void {
  W.add([Math.min(x, x1) - r, Math.min(y, y1) - r, 0, Math.max(x, x1) + r, Math.max(y, y1) + r, h + r], (X, Y, Z) => rod(X, Y, Z, x, y, 0, x1, y1, h, r), plain(WOOD, 3, 5));
}
/** A pyramid of spice in a shallow bowl of brass or basket. */
export function spice(W: World, x: number, y: number, z: number, r: number, k: number, bowl = true): void {
  const c = SPICE[k % 7], h = r * 1.5;
  W.next().add([x - r * 1.15, y - r * 1.15, z, x + r * 1.15, y + r * 1.15, z + h + r * 0.4], (X, Y, Z) => {
    const q = Math.hypot(X - x, Y - y), v = Z - z;
    const cone = Math.max((q - (r * 0.98 - (v - r * 0.3) * 0.62)) * 0.82 + 0.02 * vn(X * 14, Y * 14 + Z * 9, 5), -v);
    return bowl ? Math.min(cone, Math.max((q - r * (0.72 + 1.1 * v)) * 0.7, v - r * 0.34, -v)) : cone;
  }, (o, X, Y, Z, nx, ny, nz) => {
    if (bowl && Z - z < r * 0.35 && Math.hypot(X - x, Y - y) > r * 0.86) { brass(o, X, Y, Z, nx, ny, nz); return; }
    o.c = vn3(X * 16, Y * 16, Z * 16, 6) < 0.3 ? mul(c, 0.8) : c; o.lift = 0.07;
  });
}
export function melon(W: World, x: number, y: number, z: number, r: number, seed: number, split = false): void {
  const green = rnd(seed, 3) < 0.6, a = rnd(seed, 4) * 6;
  W.next().add(round(x, y, z + r, r * 1.2), (X, Y, Z) => { const d = egg(X - x, Y - y, Z - z - r, r * 1.12, r, r * 0.96); return split ? Math.max(d, (X - x) * 0.7 + (Y - y) * 0.7 - r * 0.1) : d; }, (o, X, Y, Z, nx, ny) => {
    if (split && nx > 0.6 && ny > 0.6) { const q = Math.hypot(X - x, Y - y, Z - z - r) / r; o.c = q > 0.86 ? C('#e0e8b0') : rnd(Math.floor(X * 22), Math.floor(Z * 22), 1) < 0.1 ? [0.15, 0.08, 0.1] : C('#e84838'); o.lift = 0.08; return; }
    const t = Math.atan2(Z - z - r, (Y - y) * Math.cos(a) + (X - x) * Math.sin(a));
    o.c = Math.floor(t * 4 + 0.4 * vn(X * 8, Z * 8, 2) + 40) % 2 ? (green ? C('#3c6c38') : C('#e0a030')) : green ? C('#86b04c') : C('#f4cc58');
  });
}
/** Brass of the kind `k`: 0 a tray, 1 a ewer, 2 a bowl, 3 a kettle, 4 a goblet; turned by yaw and pitch. */
export function ware(W: World, k: number, x: number, y: number, z: number, s: number, yaw = 0, pitch = 0): void {
  const f: Shape = k === 0 ? (a, b, c) => { const q = Math.hypot(a, b); return Math.max(Math.abs(c - 0.05 * s - (q > s * 0.8 ? (q - s * 0.8) * 0.5 : 0)) * 0.8 - 0.03 * s, q - s); }
    : k === 1 ? (a, b, c) => Math.min(turned(a, b, c, s * 1.7, (h) => { const t = h / (s * 1.7); return s * (t < 0.08 ? 0.34 : t < 0.55 ? 0.22 + 0.34 * Math.sin(((t - 0.08) / 0.47) * Math.PI) : t < 0.85 ? 0.15 : 0.15 + (t - 0.85) * 1); }, 0.55), rod(a, b, c, s * 0.4, 0, s * 0.5, s * 0.86, 0, s * 1.24, 0.08 * s, 0.045 * s), Math.abs(Math.hypot(a + s * 0.36, c - s * 0.95) - s * 0.33) < 9 ? Math.max(Math.hypot(Math.hypot(a + s * 0.3, c - s * 0.95) - s * 0.36, b) - 0.045 * s, a + s * 0.2) : 9)
    : k === 2 ? (a, b, c) => Math.max(Math.abs(egg(a, b, c - s * 0.7, s, s, s * 0.7)) - 0.04 * s, c - s * 0.66)
    : k === 3 ? (a, b, c) => Math.min(egg(a, b, c - s * 0.6, s * 0.8, s * 0.8, s * 0.6), rod(a, b, c, s * 0.6, 0, s * 0.5, s * 1.15, 0, s * 1.02, 0.14 * s, 0.07 * s), egg(a, b, c - s * 1.22, s * 0.36, s * 0.36, s * 0.14), egg(a, b, c - s * 1.42, s * 0.1, s * 0.1, s * 0.1))
    : (a, b, c) => turned(a, b, c, s, (h) => { const t = h / s; return s * (t < 0.08 ? 0.3 : t < 0.45 ? 0.07 : 0.1 + 0.26 * Math.sqrt((t - 0.45) / 0.55)); }, 0.55);
  W.next().add([x - s * 1.8, y - s * 1.8, z - s * 1.4, x + s * 1.8, y + s * 1.8, z + s * 1.9], set(x, y, z, yaw, pitch, f), k === 0 ? (o, X, Y, Z, nx, ny, nz) => { brass(o, X, Y, Z, nx, ny, nz); const q = Math.hypot(X - x, Y - y, Z - z) / s; if (Math.abs(q - 0.55) < 0.05 || Math.abs(q - 0.25) < 0.04) o.c = [0.62, 0.55, 0.6]; } : brass);
}
/** A heap of brass `r` round and `h` high. */
export function heap(W: World, x: number, y: number, r: number, h: number, seed: number, n: number): void {
  W.next().add([x - r, y - r, 0, x + r, y + r, h], (X, Y, Z) => { const q = Math.hypot(X - x, Y - y) / r; return (Z - (h - 0.12) * Math.max(0, 1 - q ** 1.4) + 0.09 * vn(X * 5, Y * 5, seed)) * 0.62; }, brass);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, q = r * Math.sqrt((i + 0.4) / n) * 0.96, k = Math.floor(rnd(i, seed, 1) * 5), s = 0.24 + 0.2 * rnd(i, seed, 2);
    ware(W, k, x + Math.cos(a) * q, y + Math.sin(a) * q, (h - 0.14) * Math.max(0, 1 - (q / r) ** 1.4) + (k === 0 ? 0.06 : 0), k === 0 ? s * 1.5 : s, a, k === 0 ? -0.5 - 0.5 * rnd(i, seed, 4) : (rnd(i, seed, 3) - 0.5) * 1.5);
  }
}
export function cage(W: World, x: number, y: number, z: number, s: number, hung = 0): void {
  const N = 14, H = s * 1.9;
  const prof = (t: number): number => s * (t < 0.6 ? 0.72 : 0.72 * Math.sqrt(Math.max(0, 1 - ((t - 0.6) / 0.4) ** 2)));
  W.next().add([x - s, y - s, z, x + s, y + s, z + H + 0.3 + hung], (X, Y, Z) => {
    const a = X - x, b = Y - y, c = Z - z, r = Math.hypot(a, b), t = clamp(c / H), R = prof(t);
    const an = (Math.atan2(b, a) / TAU) * N, off = Math.abs(an - Math.round(an)) * (TAU / N) * Math.max(r, 0.05);
    const bars = Math.max(Math.hypot(off, (r - R) * 0.6) - 0.02, c - H, -c);
    return Math.min(bars, Math.hypot(r - s * 0.72, c - H * 0.3) - 0.025, Math.hypot(r - s * 0.72, c - H * 0.6) - 0.025, Math.max(r - s * 0.76, Math.abs(c) - 0.05), Math.hypot(Math.hypot(a, c - H - 0.08) - 0.07, b) - 0.02, hung ? rod(X, Y, Z, x, y, z + H, x, y, z + H + 0.2 + hung, 0.014) : 9) * 0.8;
  }, brass);
}
/** What lies on a stall's board: 0 spice, 1 melons, 2 brass, 3 cages, 4 rolls of cloth. */
export function goods(W: World, k: number, x: number, y: number, z: number, along: 'x' | 'y', len: number, seed: number): void {
  const n = k === 0 ? Math.floor(len / 0.72) : k === 1 ? Math.floor(len / 0.42) : Math.floor(len / 0.66);
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n - 0.5) * len, X = along === 'x' ? x + t : x, Y = along === 'y' ? y + t : y, q = rnd(i, seed, 1);
    if (k === 0) spice(W, X, Y, z, 0.33 + 0.05 * q, i + seed);
    else if (k === 1) { melon(W, X, Y - 0.14, z, 0.2, i * 3 + seed); melon(W, X + 0.12, Y + 0.24, z, 0.19, i * 3 + 1 + seed); if (i) melon(W, X - 0.2, Y + 0.05, z + 0.3, 0.19, i * 3 + 2 + seed); }
    else if (k === 2) ware(W, [1, 3, 2, 4, 1][i % 5], X, Y, z, 0.3 + 0.08 * q, q * 6);
    else if (k === 3) cage(W, X, Y, z, 0.27 + 0.07 * q);
    else rolled(W, X, Y, z, along === 'x' ? Math.PI / 2 : 0, 0.9, 0.17, i + seed), rolled(W, X + (along === 'x' ? 0.3 : 0), Y + (along === 'y' ? 0.3 : 0), z + 0.28, along === 'x' ? Math.PI / 2 : 0, 0.85, 0.16, i + seed + 9);
  }
}
/** A stall `len` long along x or y, its cloth sloping down to the front (+y or +x). */
export function stall(W: World, x: number, y: number, along: 'x' | 'y', len: number, k: number, seed: number, dye: number, lamp = true, burn = 0): void {
  const w = 1.15, X = along === 'x';
  const L = X ? len / 2 : w / 2, D = X ? w / 2 : len / 2;
  W.next().add([x - L, y - D, 0, x + L, y + D, 0.82], (a, b, c) => Math.min(box(a - x, b - y, c - 0.74, L, D, 0.06), box(a - x, b - y, c - 0.36, L - 0.12, D - 0.12, 0.34)), (o, a, b, c, nx, ny, nz) => {
    if (c > 0.66) { plain(WOOD, 4, 6)(o, a, b, c, nx, ny, nz); return; }
    const s = ny > nx ? a : b;
    o.c = Math.floor(s * 3.2 + 60) % 2 ? mul(DYE[dye], 0.85) : mul(DYE[3], 0.85);
    if (vn(s * 6, c, 3) < 0.35) o.c = mul(o.c, 0.8);
  });
  goods(W, k, x, y, 0.8, along, len - 0.3, seed);
  W.next();
  for (const i of [-1, 1]) for (const j of [-1, 1]) pole(W, x + i * (L - 0.05), y + j * (D - 0.05), (X ? j : i) < 0 ? 2.55 : 2.05);
  const over = 0.35;
  if (X) for (const s of [0]) cloth(W, { a: [x, y - D - 0.05, 2.6 + s], b: [x, y + D + over, 1.95], w: len + 0.5, sag: 0.09, seed: seed * 2 + 1, dye, to: 3, burn });
  else cloth(W, { a: [x - L - 0.05, y, 2.6], b: [x + L + over, y, 1.95], w: len + 0.5, sag: 0.09, seed: seed * 2 + 1, dye, to: 3, burn });
  if (lamp) { W.next(); lantern(W, x + (X ? len * 0.3 : L - 0.1), y + (X ? D - 0.1 : len * 0.3), 1.62, 1, 0.95, seed); }
}

// --- palms, the well, steps, jars ---

export function palm(W: World, x: number, y: number, h: number, lx: number, ly: number, seed: number, size = 1): void {
  W.next();
  const N = 7, at = (t: number): [number, number, number] => [x + lx * t * t, y + ly * t * t, h * t];
  for (let i = 0; i < N; i++) {
    const p = at(i / N), q = at((i + 1) / N), r = 0.2 - 0.014 * i;
    W.add([Math.min(p[0], q[0]) - 0.25, Math.min(p[1], q[1]) - 0.25, p[2], Math.max(p[0], q[0]) + 0.25, Math.max(p[1], q[1]) + 0.25, q[2] + 0.1], (X, Y, Z) => (rod(X, Y, Z, p[0], p[1], p[2], q[0], q[1], q[2], r, r - 0.014) - 0.035 * ((Z * 4.2) % 1)) * 0.85, (o, _x, _y, Z) => { o.c = (Z * 4.2) % 1 < 0.3 ? [0.36, 0.25, 0.22] : [0.62, 0.46, 0.34]; });
  }
  const [cx, cy, cz] = at(1);
  for (const [n, len, rise, droop, turn] of [[9, 2.5 * size, 0.42, 0.42, 0], [8, 2.0 * size, 1.0, 0.44, 0.35], [6, 1.9 * size, -0.15, 0.3, 0.2]]) {
    W.add([cx - len, cy - len, cz - 2.2 * size, cx + len, cy + len, cz + 1.1 * size], (X, Y, Z) => {
      const a = X - cx, b = Y - cy, r = Math.hypot(a, b), an = (Math.atan2(b, a) / TAU) * n + turn;
      let best = 9;
      const i0 = Math.round(an);
      const i = ((i0 % n) + n) % n;
      const da = ((an - i0 - 0.3 * (rnd(i, seed, 11 + n) - 0.5)) * TAU) / n, L = len * (0.82 + 0.25 * rnd(i, seed, 12 + n));
      const s = r * Math.cos(da), t = Math.abs(r * Math.sin(da)), u = clamp(s / L);
      const zc = rise * s - droop * (0.85 + 0.4 * rnd(i, seed, 13 + n)) * s * s / size;
      const w = 0.42 * size * Math.sin(Math.PI * Math.min(1, 0.12 + u ** 0.75 * 0.9)) * (((s * 6.5 - t * 3.2 + 20) % 1) < 0.42 ? 0.42 : 1);
      best = Math.max(Math.abs(Z - cz - zc + t * 0.62) * 0.7 - 0.028, t - w, s - L, -s);
      return best * 0.5;
    }, (o, X, Y, Z) => { const r = Math.hypot(X - cx, Y - cy); o.two = true; o.c = r < 0.4 ? [0.5, 0.42, 0.24] : vn(X * 6, Y * 6 + Z * 4, seed) < 0.36 ? mul(LEAF, 0.68) : vn(X * 3, Y * 3, seed + 1) > 0.72 ? C('#a0b050') : LEAF; });
  }
  W.add(round(cx, cy, cz - 0.25, 0.42), (X, Y, Z) => Math.min(...[0, 1, 2, 3, 4].map((i) => Math.hypot(X - cx - 0.22 * Math.cos(i * 1.26), Y - cy - 0.22 * Math.sin(i * 1.26), Z - cz + 0.28) - 0.12)), plain(C('#c87830')));
}
export function well(W: World, x: number, y: number): void {
  W.next().add([x - 1.1, y - 1.1, 0, x + 1.1, y + 1.1, 0.95], (X, Y, Z) => { const r = Math.hypot(X - x, Y - y); return Math.max(Math.abs(r - 0.85) - 0.17, Z - 0.8, -Z) - 0.03; }, (o, X, Y, Z) => {
    const a = Math.atan2(Y - y, X - x), row = Math.floor(Z * 3.6);
    if (Math.hypot(X - x, Y - y) < 0.7) { o.c = [0.3, 0.3, 0.42]; return; }
    o.c = Z > 0.72 ? C('#d8c8b0') : (Z * 3.6) % 1 < 0.12 || ((a * 2.2 + (row % 2) * 0.5 + 9) % 1) < 0.08 ? [0.38, 0.3, 0.32] : row === 1 ? C('#3c6a90') : C('#c4ac90');
  });
  W.next();
  pole(W, x - 0.95, y, 2.5, x - 0.95, y, 0.08); pole(W, x + 0.95, y, 2.5, x + 0.95, y, 0.08);
  W.add([x - 1.2, y - 0.2, 2.2, x + 1.2, y + 0.2, 2.6], (X, Y, Z) => rod(X, Y, Z, x - 1.15, y, 2.42, x + 1.15, y, 2.42, 0.09), plain(WOOD, 5));
  W.add([x - 0.3, y - 0.2, 2.2, x + 0.3, y + 0.2, 2.65], (X, Y, Z) => rod(X, Y, Z, x - 0.24, y, 2.42, x + 0.24, y, 2.42, 0.17), (o, X) => { o.c = Math.floor(X * 14 + 90) % 2 ? ROPE : mul(ROPE, 0.6); });
  // (the rope still swinging, its bucket at the end of the swing)
  W.next().add([x - 0.1, y - 0.1, 1.0, x + 0.8, y + 0.6, 2.4], (X, Y, Z) => rod(X, Y, Z, x, y + 0.1, 2.35, x + 0.52, y + 0.35, 1.35, 0.03), plain(ROPE, 6, 14));
  W.add([x + 0.2, y + 0.05, 0.8, x + 1, y + 0.8, 1.5], set(x + 0.56, y + 0.38, 0.94, 0.5, 0.42, (a, b, c) => Math.max((Math.hypot(a, b) - 0.17 - 0.12 * c) * 0.9, c - 0.4, -c)), (o, _x, _y, Z) => { o.c = Math.abs(Z - 1.06) < 0.04 || Math.abs(Z - 1.24) < 0.04 ? C('#c89040') : WOOD; });
}
export function jar(W: World, x: number, y: number, s: number, seed: number, z = 0, yaw = 0, pitch = 0): void {
  const c = [C('#c4683c'), C('#3c7090'), C('#e0c8a0'), C('#a84830')][seed % 4];
  W.next().add([x - s * 1.7, y - s * 1.7, z - s * 0.8, x + s * 1.7, y + s * 1.7, z + s * 1.8], set(x, y, z, yaw, pitch, (a, b, h) => turned(a, b, h, s * 1.6, (q) => { const t = q / (s * 1.6); return s * (t < 0.78 ? 0.3 + 0.36 * Math.sin(Math.min(1, t / 0.78 + 0.06) * Math.PI * 0.92) : 0.3 + (t - 0.78) * 0.6); }, 0.6)), (o, X, Y, Z) => { const v = (Z - z) / s; o.c = pitch === 0 && Math.abs(v - 1) < 0.09 ? C('#ecdcc0') : pitch === 0 && Math.abs(v - 0.8) < 0.05 ? mul(c, 0.5) : vn3(X * 8, Y * 8, Z * 8, seed) < 0.3 ? mul(c, 0.82) : c; });
}
/** Powder flung up, in its own colour. */
export function puff(W: World, x: number, y: number, z: number, r: number, k: number, seed: number): void {
  const c = SPICE[k % 7];
  W.next().add(round(x, y, z, r * 1.25), (X, Y, Z) => (Math.hypot(X - x, Y - y, (Z - z) * 1.25) - r * (0.62 + 0.62 * vn3((X * 2.6) / r * 0.5, (Y * 2.6) / r * 0.5, (Z * 2.6) / r * 0.5, seed)) + 0.16 * Math.max(0, vn3(X * 11, Y * 11, Z * 11, seed + 1) - 0.42)) * 0.5, (o, X, Y, Z) => { o.two = true; o.lift = 0.42; o.c = vn3(X * 9, Y * 9, Z * 9, 7) < 0.35 ? mul(c, 0.78) : c; });
}
/** Something on fire: a low heap of it. */
export function blaze(W: World, x: number, y: number, z: number, r: number, seed: number, hue: 0 | 1 = 0): void {
  const R = hue ? PINKS : EMBERS;
  W.next().add([x - r * 1.2, y - r * 1.2, z, x + r * 1.2, y + r * 1.2, z + r * 1.5], (X, Y, Z) => {
    const q = Math.hypot(X - x, Y - y), t = clamp((Z - z) / (r * 1.4)), e = vn((X - Y) * 3.4, (Z - z) * 1.1 + seed, seed);
    return Math.max(q - r * (1 - t ** 1.5) * (0.6 + 0.66 * e), -(Z - z)) * 0.5;
  }, (o, X, Y, Z) => {
    const u = X - Y, h = (Z - z) / r, v = 1.05 - h * 0.78 + 0.95 * (vn(u * 6.5 + 0.8 * Math.sin(h * 5), h * 1.7 + seed, seed + 1) - 0.5) - 0.35 * Math.abs(u - x + y) / r;
    if (h < 0.24 && vn(u * 7, h * 9, seed + 2) < 0.62) { o.c = vn(u * 9, h * 12, 3) < 0.5 ? [0.17, 0.1, 0.13] : [0.36, 0.2, 0.18]; return; }
    o.fire = hue ? 4 : 3; o.e = R[v < 0.2 ? 1 : v < 0.55 ? 2 : v < 0.95 ? 3 : 4];
  });
  W.lamp(x, y, z + r * 1.4, 3.4 + r * 3, 1.25, hue, true);
}
export function planks(W: World, x: number, y: number, n: number, spread: number, seed: number): void {
  for (let i = 0; i < n; i++) {
    const a = x + (rnd(i, seed, 1) - 0.5) * spread, b = y + (rnd(i, seed, 2) - 0.5) * spread, l = 0.35 + 0.4 * rnd(i, seed, 3);
    W.next().add(round(a, b, 0.1, l + 0.1), set(a, b, 0.08 + 0.16 * rnd(i, seed, 5), rnd(i, seed, 4) * 6.3, (rnd(i, seed, 6) - 0.5) * 0.7, (p, q, h) => box(p, q, h, l, 0.075, 0.03)), plain(rnd(i, seed, 7) < 0.3 ? DYE[0] : WOOD, 3, 6));
  }
}
export { melt };
export type { Stuff };
