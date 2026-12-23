// THE PYRAMID'S FLOOR IS A PAINTED RIVER: a palace floor painted as the river itself, seen from above in the old flat manner of the walls
// (pyramid_floor.ts asks it for every dot of its open ground; tools/godot_pyramid_floor.ts bakes it as numbers).
//   - ALONG A PASSAGE it runs inward: broad zigzag lines in two deep blues, a bank of reeds and lotus laid flat along each wall, a boat, ducks.
//   - IN A ROOM it widens to a square pond, its garden laid out flat round it: the trees lie outward on all four sides.
//   - BARE STONE first, the painters' red lines on it, then paint, then gold.
//   - IT IS OLD: worn to pale stone in big hard-edged islands where feet have gone; cracks; drifts of sand with a lit edge and a blue shade.
//   - ITS LIGHT besides the beam is in it from the first: thin shafts through slots high in the wall (`SHAFTS`), bowls of fire on the piers.
import { PAINT, vn } from './pyramid';
import { rnd } from './endless_splash';

/** The floor's own colours (pyramid_floor.ts STUFF has them; the two waters have tones of their own there). */
export const RIVER = { deep: '#2c47ad', light: '#5470d6', stone: '#d8cdb8', reed: '#2f7d58', leaf: '#5aa468', earth: '#e6cfa4', gilt: '#eeb03c', bark: '#9a4a30' } as const;
export type Laid = readonly [stuff: string, light: number];
export interface Lane { x: number; y: number; w: number; h: number; name: string; skin: string }
export interface Shaft { x: number; y: number; wall: 'x' | 'y' }
export interface Fire { x: number; y: number; wall: 'x' | 'y' }
export interface Ground {
  W: number; H: number; rects: readonly Lane[];
  floor: (x: number, y: number) => boolean;
  runs: readonly { wall: 'x' | 'y'; at: number; from: number; to: number }[];
  piers: readonly { wall: 'x' | 'y'; at: number; along: number }[];
  mirrors: readonly { x: number; y: number }[];
  statues: readonly { wall: 'x' | 'y'; at: number; from: number; to: number }[];
  way: readonly (readonly [number, number])[];
  /** (the plates and the blades: middle) */
  traps: readonly (readonly [number, number])[];
}
const ROOMS = ['hall1', 'hall2', 'hall3', 'store', 'tomb'];
const BANK = 0.8, KERB = 0.13;
const tri = (t: number): number => Math.abs((((t % 1) + 1) % 1) * 2 - 1) * 2 - 1;

/** How far a shaft reaches from the wall it comes through, and how wide its light lies. */
export const SHAFT = { up: 4.16, near: 1.5, far: 3.5, half: 0.3 } as const;
export const FIRE_UP = 2.4;

export interface River { at: (x: number, y: number) => Laid; water: (x: number, y: number) => boolean; lamp: (x: number, y: number, z: number, face: number) => number; slot: (wall: 'x' | 'y', at: number, along: number, z: number) => number; shafts: Shaft[]; fires: Fire[]; schools: [number, number, number, number][]; croc: number[] }

export function river(G: Ground): River {
  const rooms = G.rects.filter((r) => ROOMS.includes(r.name));
  const lanes = G.rects.filter((r) => !ROOMS.includes(r.name) && r.name !== 'pass').map((r) => ({ ...r, along: (r.w >= r.h ? 'x' : 'y') as 'x' | 'y', mid: r.w >= r.h ? r.y + r.h / 2 : r.x + r.w / 2, half: Math.min(r.w, r.h) / 2, sign: 1 }));
  type L = (typeof lanes)[number];
  const has = (r: Lane, x: number, y: number): boolean => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
  // (where two passages meet at a corner their lines go on round it: which side of its middle each counts from)
  const corners: { a: L; b: L; x: number; y: number }[] = [];
  lanes.forEach((a, i) => lanes.forEach((b, j) => {
    if (j <= i || a.along === b.along) return;
    const [h, v] = a.along === 'x' ? [a, b] : [b, a];
    if (!(v.mid > h.x && v.mid < h.x + h.w && h.mid > v.y && h.mid < v.y + v.h)) return;
    corners.push({ a, b, x: v.mid, y: h.mid });
    // (which way each goes from the corner)
    const u = h.x + h.w / 2 > v.mid ? 1 : -1, w = v.y + v.h / 2 > h.mid ? 1 : -1;
    // (across the one is along the other: the same side of both is their inner one)
    const first = h === a;
    if (first) v.sign = h.sign * w * u; else h.sign = v.sign * u * w;
  }));
  const segOf = (x: number, y: number): L | null => {
    const l = lanes.filter((r) => has(r, x, y));
    if (l.length < 2) return l[0] ?? null;
    const c = corners.find((q) => l.includes(q.a) && l.includes(q.b));
    if (!c) return l[0];
    const h = c.a.along === 'x' ? c.a : c.b, v = h === c.a ? c.b : c.a;
    const u = h.x + h.w / 2 > v.mid ? 1 : -1, w = v.y + v.h / 2 > h.mid ? 1 : -1;
    return (x - c.x) * u > (y - c.y) * w ? h : v;
  };
  /** Across it (from its middle) and along it (a crest of its lines at each of its corners). */
  const on = (r: L, x: number, y: number): [number, number] => {
    const o = (r.along === 'x' ? y : x) - r.mid, s = r.along === 'x' ? x : y;
    const at = corners.filter((c) => c.a === r || c.b === r).map((c) => (r.along === 'x' ? c.x : c.y)).sort((a, b) => a - b);
    const a = at[0] ?? (r.along === 'x' ? r.x : r.y), b = at[at.length - 1];
    const long = at.length > 1 ? (b - a) / Math.max(1, Math.round((b - a) / 1.7)) : 1.7;
    return [o * r.sign, (s - a) / long];
  };
  const waves = (o: number, s: number, x: number, y: number, rich: boolean, wide = 0.82): Laid => {
    const q = (o + 0.24 * wide * tri(s) + 0.025 * (vn(x * 3, y * 3, 211) - 0.5)) / wide + 40.25;
    const f = q - Math.floor(q);
    if (rich && (f < 0.07 || (f > 0.43 && f < 0.5))) return [RIVER.gilt, 1.1];
    return f < 0.5 ? [RIVER.light, 0] : [RIVER.deep, 0];
  };
  /** How near the foot of a wall (tiles, up to 1), and how far along that wall. */
  const edge = (x: number, y: number): [number, number] => {
    const tx = Math.floor(x), ty = Math.floor(y), a = x - tx, b = y - ty;
    let d = 1, u = x;
    if (!G.floor(tx, ty - 1) && b < d) (d = b), (u = x);
    if (!G.floor(tx, ty + 1) && 1 - b < d) (d = 1 - b), (u = x);
    if (!G.floor(tx - 1, ty) && a < d) (d = a), (u = y);
    if (!G.floor(tx + 1, ty) && 1 - a < d) (d = 1 - a), (u = y);
    for (const [i, j, e] of [[-1, -1, Math.hypot(a, b)], [1, -1, Math.hypot(1 - a, b)], [-1, 1, Math.hypot(a, 1 - b)], [1, 1, Math.hypot(1 - a, 1 - b)]]) if (e < d && !G.floor(tx + i, ty + j)) (d = e), (u = i * j > 0 ? x : y);
    return [d, u];
  };
  /** THE BANK, `d` from the wall, `u` along it: plants laid flat, growing from the water to the wall. */
  const bank = (d: number, u: number, rich: boolean): Laid => {
    if (d < 0.05) return [PAINT.line, -0.9];
    const up = BANK - d, n = Math.floor(u / 0.62), a = u - (n + 0.5) * 0.62;
    const kind = ((n % 3) + 3) % 3;
    if (kind < 2) {
      // (papyrus: a stalk and its fan)
      const r = Math.hypot(a, up - 0.3), w = Math.atan2(a, up - 0.3);
      if (up > 0.3 && r < 0.36 && Math.abs(w) < 0.95) return r > 0.3 ? [PAINT.ochre, 0.2] : [Math.floor(w * 5 + 40) % 2 ? RIVER.reed : RIVER.leaf, r < 0.12 ? -0.8 : 0.3];
      if (up <= 0.34 && Math.abs(a) < 0.05) return [RIVER.reed, 0];
      if (up < 0.26 && Math.abs(Math.abs(a) - 0.2 + up * 0.35) < 0.045) return [RIVER.reed, 0];
    } else {
      // (lotus: open, blue, between two leaves)
      const r = Math.hypot(a, up - 0.34), w = Math.abs(Math.atan2(a, up - 0.34));
      if (up > 0.32 && r < 0.3 - 0.07 * Math.abs(Math.sin(w * 4)) && w < 1.25) return w < 0.22 || (w > 0.72 && w < 0.95) ? [PAINT.white, 0.3] : [PAINT.lapis, 0.3];
      if (up <= 0.36 && Math.abs(a) < 0.045) return [RIVER.reed, -0.2];
    }
    return rich ? ['#2e2f70', 0.2] : [RIVER.earth, 0.3];
  };
  /** (deeper in, what grows is gilded, on dark blue) */
  const gild = (q: Laid, rich: boolean): Laid => (!rich ? q : q[0] === RIVER.reed || q[0] === RIVER.bark ? ['#dc9a34', q[1] + 1.5] : q[0] === RIVER.leaf ? [RIVER.gilt, q[1] + 1.4] : q);
  // WHAT LIES ON THE WATER, each upright as he sees it (along, up): a boat with nobody in it; a duck; lotus leaves
  const boat = (a: number, b: number): Laid | null => {
    const k = a / 1.35;
    if (Math.abs(k) > 1.12) return null;
    const keel = -0.34 + 0.72 * k * k * k * k + 0.16 * k * k, deck = keel + 0.34 * Math.sqrt(Math.max(0, 1.05 - Math.abs(k)));
    if (b > keel - 0.05 && b < deck + 0.05 && Math.abs(k) < 1.02) {
      if (b < keel || b > deck) return [PAINT.line, -0.6];
      return Math.abs((((a * 2.6) % 1) + 1) % 1 - 0.5) < 0.09 ? [PAINT.ochre, 0.2] : [PAINT.gold, b > keel + 0.16 ? 0.5 : -0.3];
    }
    for (const s of [1, -1]) { const r = Math.hypot(k * 1.35 - s * 1.36, b - 0.56); if (r < 0.2 && b > 0.4) return r > 0.15 ? [PAINT.line, -0.4] : [s > 0 ? PAINT.lapis : PAINT.lapis, 0.5]; }
    // (its cabin of mats; the long oar at its stern)
    if (Math.abs(a - 0.1) < 0.42 && b > -0.12 && b < 0.34) return Math.abs(a - 0.1) > 0.37 || b > 0.28 ? [PAINT.line, -0.4] : [Math.floor(a * 9 + 50) % 2 ? PAINT.white : PAINT.ochre, 0.2];
    if (Math.abs(b - 0.1 - (a + 1.0) * 0.8) < 0.045 && a > -1.5 && a < -0.72) return [RIVER.bark, 0.2];
    return null;
  };
  const duck = (a: number, b: number): Laid | null => {
    const e = Math.hypot(a / 0.42, (b + 0.02 - 0.1 * a) / 0.2), h = Math.hypot(a - 0.36, b - 0.3), n = Math.abs(a - 0.33 + (b - 0.12) * 0.1) < 0.07 && b > 0 && b < 0.3;
    const tail = a < -0.3 && a > -0.72 && Math.abs(b - 0.02 + (a + 0.3) * 0.35) < 0.07;
    const bill = a > 0.42 && a < 0.62 && Math.abs(b - 0.28) < 0.045;
    if (bill) return [PAINT.gold, 0.4];
    if (h < 0.115) return h < 0.03 ? [PAINT.line, -0.6] : [PAINT.green, 0.5];
    if (n) return [PAINT.white, 0.5];
    if (e < 1) return e > 0.86 ? [PAINT.line, -0.5] : a > 0.14 ? [PAINT.white, 0.4] : b > 0.02 ? [PAINT.ochre, 0.2] : [PAINT.plaster, 0.1];
    return tail ? [PAINT.line, 0.2] : null;
  };
  const pad = (a: number, b: number, w: number): Laid | null => {
    const r = Math.hypot(a, b), t = Math.atan2(b, a) - w;
    if (r < 0.3 && Math.cos(t) < 0.93) return r > 0.25 ? [RIVER.reed, -0.6] : [RIVER.leaf, Math.abs(((t * 2.2 + 40) % 1) - 0.5) < 0.1 ? -0.7 : 0];
    return null;
  };
  type Thing = { k: 'boat' | 'duck' | 'pad'; x: number; y: number; r: number; dir: number; up: 'x' | 'y'; turn: number };
  const things: Thing[] = [];
  // --- the rooms ---
  const plan = rooms.map((r) => {
    const big = Math.min(r.w, r.h) >= 18;
    const ring = big ? 4.1 : 3.0;
    const path = big ? 0.95 : 0.55;
    // (the river comes in to the pond and leaves it: a channel through the garden for every passage at its door)
    const cuts = lanes.filter((l) => (l.along === 'x' ? l.mid > r.y && l.mid < r.y + r.h && l.x <= r.x + r.w && l.x + l.w >= r.x : l.mid > r.x && l.mid < r.x + r.w && l.y <= r.y + r.h && l.y + l.h >= r.y))
      .map((l) => ({ l, side: l.along === 'x' ? (l.x + l.w / 2 < r.x + r.w / 2 ? 'left' : 'right') : l.y + l.h / 2 < r.y + r.h / 2 ? 'top' : 'foot' }));
    return { r, big, ring, path, cuts };
  });
  const tree = (u: number, v: number, high: number, wide: number, n: number): Laid | null => {
    const palm = n % 3 === 1, top = high - wide * 0.52;
    if (palm) {
      const r = Math.hypot(u, v - top), w = Math.atan2(u, v - top);
      const reach = wide * 0.6 * (1 - 0.1 * Math.abs(w));
      if (r < reach && Math.abs(w) < 2.5 && r > 0.1) { const q = ((w * 2.55 + 40.5) % 1); if (Math.abs(q - 0.5) < 0.38 - 0.16 * (r / reach)) return Math.abs(q - 0.5) < 0.07 ? [RIVER.leaf, 0.4] : [RIVER.reed, 0.1]; }
      if (r < 0.34 && v < top && Math.abs(u) > 0.07) return [PAINT.ochre, 0.4];
      if (Math.abs(u) < 0.085 && v > 0.05 && v < top) return [RIVER.bark, Math.floor(v * 7) % 2 ? 0.2 : -0.5];
      return null;
    }
    const e = Math.hypot(u / (wide * 0.47), (v - top) / (wide * 0.54));
    if (e < 1) {
      if (e > 0.91) return [PAINT.line, -0.4];
      const i = Math.floor(u / 0.34 + 50), j = Math.floor(v / 0.34), c = Math.hypot(u / 0.34 + 50 - i - 0.5, v / 0.34 - j - 0.5);
      if ((i + j) % 2 === 0 && c < 0.27) return [n % 3 === 0 ? PAINT.ochre : PAINT.gold, 0.4];
      return [e < 0.62 ? RIVER.leaf : RIVER.reed, 0];
    }
    if (Math.abs(u) < 0.075 && v > 0.05 && v < top) return [RIVER.bark, 0];
    if (v < 0.24 && Math.abs(Math.abs(u) - 0.1) < 0.05) return [RIVER.bark, -0.3];
    return null;
  };
  /** IN GOLD the garden is of lotus, as tall as the trees: an open flower on its stalk between two buds; a leaf with its notch and its ribs. */
  const lotus = (u: number, v: number, high: number, wide: number, n: number): Laid | null => {
    if (n % 3 === 0) {
      const R = wide * 0.46, c = high - R - 0.06, r = Math.hypot(u, v - c), w = Math.abs(Math.atan2(u, v - c));
      // (the notch goes in to the middle, where the stalk is; its ribs run out from there)
      if (r < R && w > 0.34 * (1 - (r / R) * 0.25)) {
        if (r > R - 0.07) return [RIVER.gilt, 1.4];
        if (r < 0.12) return [RIVER.gilt, 1.2];
        return Math.abs((((w - 0.34) * 2.5) % 1) - 0.5) < 0.05 / Math.max(0.12, r) ? [RIVER.reed, -0.4] : [RIVER.leaf, 0.6];
      }
      return Math.abs(u) < 0.05 && v < c - R && v > 0.03 ? [RIVER.leaf, 0.4] : null;
    }
    const c = high * 0.4, r = Math.hypot(u, v - c), w = Math.atan2(u, v - c), long = Math.min(high - c - 0.03, wide * 0.56);
    // (seven pointed petals, the outer ones behind; the three of the calyx green)
    for (const [a, l, k] of [[0, 1, 0], [0.52, 0.97, 1], [-0.52, 0.97, 1], [1.0, 0.92, 0], [-1.0, 0.92, 0], [1.46, 0.84, 2], [-1.46, 0.84, 2]] as const) {
      const s = Math.cos(w - a) * r / (long * l), o = Math.abs(Math.sin(w - a) * r);
      if (Math.abs(w - a) > 1.2 || s < 0 || s > 1) continue;
      const half = 0.2 * wide * 0.62 * Math.sin(Math.PI * Math.min(1, s * 0.86 + 0.14));
      if (o < half) return o > half - 0.045 ? [PAINT.line, -0.6] : k === 2 ? [RIVER.leaf, 0.7] : k === 1 ? [PAINT.gold, 1.5] : [PAINT.white, 0.9];
    }
    if (v < c && v > 0.03 && Math.abs(u) < 0.06) return [RIVER.leaf, 0.5];
    for (const s of [1, -1]) {
      const x = s * u - wide * 0.36, b = high * 0.3;
      if (Math.abs(x) < 0.1 * Math.sin(Math.PI * Math.max(0, Math.min(1, (v - b) / 0.42))) ) return v > b + 0.17 ? [PAINT.gold, 1.5] : [RIVER.leaf, 0.6];
      if (v > 0.03 && v < b + 0.03 && Math.abs(s * u - wide * 0.36 * Math.sqrt(v / b)) < 0.05) return [RIVER.leaf, 0.4];
    }
    return null;
  };
  const room = (P: (typeof plan)[number], x: number, y: number): { d: Laid; water: boolean } => {
    const { r, ring, path } = P, rich = r.skin === 'rich';
    const l = x - r.x, t = y - r.y, R = r.x + r.w - x, B = r.y + r.h - y;
    const d = Math.min(l, t, R, B);
    // (one bed of water, wherever it bends: the pond's own lines)
    const pond = (): { d: Laid; water: boolean } => ({ d: waves(y - r.y - r.h / 2, (x - r.x) / 2, x, y, rich, P.big ? 1.08 : 0.9), water: true });
    for (const c of P.cuts) {
      const o = (c.l.along === 'x' ? y : x) - c.l.mid, deep = { left: l, right: R, top: t, foot: B }[c.side as 'left'];
      const wide = c.l.half - BANK;
      if (deep < ring && Math.abs(o) < wide + KERB) {
        if (Math.abs(o) > wide) return { d: Math.abs(o) > wide + 0.05 ? [rich ? RIVER.gilt : PAINT.ochre, rich ? 1.4 : 0.2] : [PAINT.line, -0.6], water: false };
        const [a, s] = on(c.l, x, y);
        return { d: waves(a, s, x, y, rich), water: true };
      }
    }
    if (d > ring) return pond();
    if (d > ring - 0.07) return { d: [PAINT.line, -0.6], water: false };
    if (d > ring - 0.42) return { d: [rich ? RIVER.gilt : d > ring - 0.24 ? PAINT.white : PAINT.ochre, rich ? 1.4 : 0.2], water: false };
    if (d > ring - 0.48) return { d: [PAINT.line, -0.6], water: false };
    const ground: Laid = rich ? ['#2e2f70', 0.2] : [RIVER.earth, 0.3];
    if (d < path) return { d: d < 0.05 ? [PAINT.line, -0.9] : d > path - 0.06 ? [PAINT.line, -0.4] : d > path - 0.2 ? [rich ? RIVER.gilt : RIVER.leaf, rich ? 1.2 : 0.2] : ground, water: false };
    // THE TREES, their feet at the pond, their crowns to the walls, on all four sides; one lies slantwise in each corner
    const high = ring - 0.5 - path, wide = Math.min(high * 0.82, 2.0), foot = ring - 0.48;
    const cx = Math.min(l, R), cy = Math.min(t, B);
    if (cx < ring - 0.1 && cy < ring - 0.1) {
      const a = foot - cx, b = foot - cy;
      const q = tree((a - b) * Math.SQRT1_2, (a + b) * Math.SQRT1_2 - 0.1, high * 1.22, wide * 1.12, 1);
      return { d: q ? gild(q, rich) : ground, water: false };
    }
    const flat = cy < cx, u = flat ? x - r.x - ring : y - r.y - ring, long = (flat ? r.w : r.h) - 2 * ring;
    const many = Math.max(1, Math.round(long / (wide * 1.08))), step = long / many, i = Math.max(0, Math.min(many - 1, Math.floor(u / step)));
    const at: [number, number, number, number, number] = [u - (i + 0.5) * step, foot - (flat ? cy : cx), high, Math.min(wide, step * 0.98), i + (flat ? 0 : 1)];
    return { d: (rich ? lotus(...at) : tree(...at)) ?? ground, water: false };
  };
  // THE CROCODILE's stretch: the longest painted passage that has no trap in its floor
  const long = [...lanes].filter((l) => l.skin === 'paint' && !G.traps.some(([x, y]) => has(l, x, y))).sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h))[0];
  const m = (long.along === 'x' ? long.x + long.w / 2 : long.y + long.h / 2);
  const c0: [number, number] = long.along === 'x' ? [m - 6.5, long.mid] : [long.mid, m - 6.5], c1: [number, number] = long.along === 'x' ? [m + 6.5, long.mid] : [long.mid, m + 6.5];
  // (its water is whole: nothing worn, no boat, no sand)
  const crocs = (x: number, y: number): boolean => Math.abs(x - (c0[0] + c1[0]) / 2) < Math.abs(c1[0] - c0[0]) / 2 + 1.75 && Math.abs(y - (c0[1] + c1[1]) / 2) < Math.abs(c1[1] - c0[1]) / 2 + 1.75;
  // --- what lies on the water, dealt out ---
  const put = (k: Thing['k'], x: number, y: number, up: 'x' | 'y', dir: number, turn = 0): void => { things.push({ k, x, y, r: k === 'boat' ? 1.75 : k === 'duck' ? 0.8 : 0.42, dir, up, turn }); };
  lanes.forEach((l, n) => {
    if (l.skin === 'bare') return;
    const a0 = (l.along === 'x' ? l.x : l.y) + 5, a1 = a0 + Math.max(l.w, l.h) - 10;
    for (let a = a0, i = 0; a < a1; a += 3.1, i++) {
      const k = (i + n * 2) % 6, o = (rnd(i, n, 221) - 0.5) * 1.3;
      const at = (b: number): [number, number] => (l.along === 'x' ? [a, l.mid + b] : [l.mid + b, a]);
      const free = lanes.filter((q) => has(q, ...at(0))).length === 1 && !rooms.some((q) => has({ ...q, x: q.x - 2, y: q.y - 2, w: q.w + 4, h: q.h + 4 }, ...at(0)));
      if (!free || crocs(...at(0))) continue;
      if (k === 1) put('boat', ...at(0.1), l.along === 'x' ? 'y' : 'x', 1);
      else if (k === 3 || k === 4) put('duck', ...at(o), l.along === 'x' ? 'y' : 'x', rnd(i, n, 222) < 0.5 ? 1 : -1);
      for (const s of [-1, 1]) if (rnd(i, n * 2 + s, 223) < 0.55 && k !== 1) put('pad', ...(l.along === 'x' ? [a + s * 0.9, l.mid + s * (l.half - BANK - 0.36)] : [l.mid + s * (l.half - BANK - 0.36), a + s * 0.9]) as [number, number], 'y', 1, rnd(i, s, 224) * 6);
    }
  });
  plan.forEach((P, n) => {
    const { r, ring, big } = P;
    if (big) put('boat', r.x + r.w / 2 - 1.6, r.y + r.h / 2 - 1.2, 'y', 1);
    const w = r.w - 2 * ring, h = r.h - 2 * ring;
    for (let i = 0; i < (big ? 5 : 2); i++) put('duck', r.x + ring + 0.9 + rnd(i, n, 231) * (w - 1.8), r.y + ring + h * (0.2 + 0.6 * ((i * 0.618) % 1)), 'y', i % 2 ? 1 : -1);
    for (let i = 0; i < (big ? 14 : 6); i++) { const e = rnd(i, n, 233) < 0.5, k = rnd(i, n, 234), s = rnd(i, n, 235) < 0.5; put('pad', e ? r.x + ring + 0.4 + k * (w - 0.8) : s ? r.x + ring + 0.5 : r.x + r.w - ring - 0.5, e ? (s ? r.y + ring + 0.5 : r.y + r.h - ring - 0.5) : r.y + ring + 0.4 + k * (h - 0.8), 'y', 1, k * 6); }
  });
  for (let i = things.length - 1; i >= 0; i--) if (things.some((q, j) => j < i && Math.hypot(q.x - things[i].x, q.y - things[i].y) < (q.r + things[i].r) * 0.8)) things.splice(i, 1);
  const bins = new Map<number, Thing[]>();
  for (const t of things) for (let y = Math.floor(t.y - t.r); y <= t.y + t.r; y++) for (let x = Math.floor(t.x - t.r); x <= t.x + t.r; x++) { const k = y * 512 + x; bins.set(k, [...(bins.get(k) ?? []), t]); }
  const lies = (x: number, y: number): Laid | null => {
    for (const t of bins.get(Math.floor(y) * 512 + Math.floor(x)) ?? []) {
      const a = (t.up === 'y' ? x - t.x : -(y - t.y)) * t.dir, b = t.up === 'y' ? -(y - t.y) : -(x - t.x);
      const q = t.k === 'boat' ? boat(a, b) : t.k === 'duck' ? duck(a, b) : pad(a, b, t.turn);
      if (q) return q;
    }
    return null;
  };
  const near = (x: number, y: number): number => Math.min(9, ...(bins.get(Math.floor(y) * 512 + Math.floor(x)) ?? []).map((t) => Math.hypot(t.x - x, t.y - y) - t.r * 0.75));

  // --- it is old ---
  const bare = G.rects.filter((r) => r.skin === 'bare'), painted = G.rects.filter((r) => r.skin !== 'bare');
  const toPaint = (x: number, y: number): number => Math.min(...painted.map((r) => Math.max(r.x - x, x - r.x - r.w, r.y - y, y - r.y - r.h, 0)));
  const isBare = (x: number, y: number): boolean => bare.some((r) => has(r, x, y)) && !painted.some((r) => has(r, x, y));
  /** WORN: big flakes with straight broken edges. Over 0: to the stone (how far from its edge, tiles). */
  const flake = (x: number, y: number, worn: (cx: number, cy: number) => boolean): number => {
    const S = 0.62, i = Math.floor(x / S), j = Math.floor(y / S);
    let a = 9, b = 9;
    for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) {
      const cx = (i + p + 0.15 + 0.7 * rnd(i + p, j + q, 241)) * S, cy = (j + q + 0.15 + 0.7 * rnd(i + p, j + q, 242)) * S;
      const d = Math.hypot(x - cx, y - cy);
      if (worn(cx, cy)) a = Math.min(a, d); else b = Math.min(b, d);
    }
    return (b - a) / 2;
  };
  const wear = (x: number, y: number): number => {
    const r = rooms.find((q) => has(q, x, y));
    const l = r ? null : segOf(x, y);
    // (down the middle, where feet have gone; in a room, from door to door and round about)
    const off = l ? Math.abs((l.along === 'x' ? y : x) - l.mid) : Math.min(2.6, ...G.way.slice(1).map((q, i) => { const p = G.way[i], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / Math.max(0.01, dx * dx + dy * dy))); return Math.hypot(p[0] + dx * t - x, p[1] + dy * t - y); }));
    return vn(x * 0.36 + 3, y * 0.36, 243) + 0.3 * vn(x * 1.1, y * 1.1, 244) - 0.17 * off - Math.max(0, 0.55 - near(x, y)) * 0.6 - 0.02;
  };
  const cells = new Map<number, boolean>();
  const worn = (cx: number, cy: number): boolean => {
    const k = Math.round(cx * 64) * 16384 + Math.round(cy * 64);
    let v = cells.get(k);
    if (v === undefined) cells.set(k, (v = isBare(cx, cy) ? !(toPaint(cx, cy) < 8.5 && vn(cx * 0.5, cy * 0.5, 245) > 0.28 + toPaint(cx, cy) * 0.062) : !crocs(cx, cy) && wear(cx, cy) > 0.62));
    return v;
  };
  /** CRACKS: long, straight, broken at angles; how near the next one is (tiles). */
  const crack = (x: number, y: number): number => {
    const S = 3.4, X = x + 0.16 * (vn(x * 1.9, y * 1.9, 255) - 0.5), Y = y + 0.16 * (vn(x * 1.9, y * 1.9, 256) - 0.5), i = Math.floor(X / S), j = Math.floor(Y / S);
    let a = 9, b = 9, m = 0, n = 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
      const d = Math.hypot(X - (i + p + rnd(i + p, j + q, 257)) * S, Y - (j + q + rnd(i + p, j + q, 258)) * S), k = (i + p) * 71 + (j + q) * 113;
      if (d < a) (b = a), (n = m), (a = d), (m = k); else if (d < b) (b = d), (n = k);
    }
    // (not every seam has gone; one that has runs out before its end)
    return rnd(Math.min(m, n), Math.max(m, n), 259) < 0.42 ? b - a + Math.max(0, vn(x * 0.8, y * 0.8, 260) - 0.6) * 0.5 : 9;
  };
  const sandy = (x: number, y: number, e: number): number => {
    const r = G.rects.find((q) => has(q, x, y));
    const deep = !r ? 0 : r.skin === 'bare' ? 0.13 : r.skin === 'paint' ? -0.02 : -0.08;
    if (crocs(x, y) && e > 0.8) return 0;
    return vn(x * 0.33 + 7, y * 0.41, 251) + 0.22 * vn(x * 1.5, y * 1.5, 252) + (1 - e) * 0.16 + deep;
  };
  const SAND = 0.93;
  const stone = (x: number, y: number): Laid => {
    const row = Math.floor(y / 1.6), q = x / 2.1 + rnd(row, 4, 261), i = Math.floor(q);
    const jx = (q - i) * 2.1 * 32, jy = (y / 1.6 - row) * 1.6 * 32;
    if (jx < 1.5 || jy < 1.5) return [RIVER.stone, -1.7];
    if (jx < 3 || jy < 3) return [RIVER.stone, 0.75];
    return [RIVER.stone, 0.1 + (rnd(row, i, 262) - 0.5) * 0.7 + 0.1 * (vn(x * 2.2, y * 2.2, 263) - 0.5)];
  };
  const paint = (x: number, y: number): { d: Laid; water: boolean } => {
    const P = plan.find((q) => has(q.r, x, y));
    let out: { d: Laid; water: boolean };
    if (P) out = room(P, x, y);
    else {
      const l = segOf(x, y);
      if (!l) return { d: stone(x, y), water: false };
      const rich = l.skin === 'rich', [e, u] = edge(x, y);
      if (e < BANK) return { d: gild(bank(e, u, rich), rich), water: false };
      if (e < BANK + KERB) return { d: e < BANK + KERB - 0.05 ? [rich ? RIVER.gilt : PAINT.ochre, rich ? 1.4 : 0.2] : [PAINT.line, -0.6], water: false };
      out = { d: waves(...on(l, x, y), x, y, rich), water: true };
    }
    if (out.water) { const q = lies(x, y); if (q) return { d: q, water: false }; }
    return out;
  };
  const at = (x: number, y: number): Laid => {
    const [e] = edge(x, y), foot = e < 0.2 ? -0.6 * (1 - e / 0.2) : 0;
    const s = sandy(x, y, e);
    // SAND over it: a sharp lit edge to the light, a blue shade behind
    if (s > SAND) {
      if (sandy(x - 0.09, y + 0.03, e) <= SAND) return ['#d6a765', 1.9 + foot];
      const q = Math.abs((((x * 0.9 + y * 1.7 + 0.8 * vn(x, y, 253)) % 1) + 1) % 1 - 0.5);
      return ['#d6a765', 0.45 + (q < 0.07 ? -0.6 : 0) + foot];
    }
    const shade = sandy(x - 0.2, y + 0.02, e) > SAND ? -1.25 : 0;
    const k = crack(x, y);
    const f = flake(x, y, worn);
    let q: Laid;
    if (f > 0) {
      q = f < 0.035 ? [RIVER.stone, 1.2] : stone(x, y);
      // THE PAINTERS' RED LINES, where the way is still bare: the banks ruled, the water's lines drawn but not yet filled
      if (isBare(x, y) && toPaint(x, y) < 24) {
        const l = segOf(x, y);
        if (l) {
          const [o, t] = on(l, x, y), w = (o + 0.2 * tri(t)) / 0.82 + 40.25, g = Math.abs(w - Math.round(w)) * 0.82;
          if ((Math.abs(e - BANK) < 0.03 && e < 0.98) || (toPaint(x, y) < 11 && e > BANK + 0.1 && g < 0.026)) q = [PAINT.ochre, 0.1];
        }
      }
    } else if (f > -0.05) q = [PAINT.line, -0.9];
    else q = paint(x, y).d;
    if (k < 0.034) return [PAINT.line, -1.4];
    if (k < 0.075) return [q[0], q[1] + 0.8 + shade + foot];
    return [q[0], q[1] + shade + foot];
  };
  const wet = (x: number, y: number): boolean => paint(x, y).water && flake(x, y, worn) < 0 && sandy(x, y, edge(x, y)[0]) <= SAND;

  // --- the light that is there before the beam ---
  const along = (x: number, y: number): number => { let best = 1e9, s = 0, out = 0; for (let i = 1; i < G.way.length; i++) { const p = G.way[i - 1], q = G.way[i], n = Math.hypot(q[0] - p[0], q[1] - p[1]), t = n ? Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / n / n)) : 0, d = Math.hypot(p[0] + (q[0] - p[0]) * t - x, p[1] + (q[1] - p[1]) * t - y); if (d < best) (best = d), (out = s + n * t); s += n; } return out; };
  const apart = (l: { x: number; y: number }[], x: number, y: number, d: number): boolean => l.every((q) => Math.hypot(q.x - x, q.y - y) > d);
  const fires: Fire[] = [];
  for (const p of G.piers.filter((q) => !G.statues.some((s) => s.wall === q.wall && s.at === q.at && q.along > s.from - 0.5 && q.along < s.to + 0.5)).map((p) => ({ wall: p.wall, x: p.wall === 'y' ? p.along : p.at + 0.42, y: p.wall === 'y' ? p.at + 0.42 : p.along })).sort((a, b) => along(a.x, a.y) - along(b.x, b.y)))
    if (apart(fires, p.x, p.y, 15) && apart([...G.mirrors], p.x, p.y, 4.5) && !(p.x < 22 && p.y < 22)) fires.push(p);
  const shafts: Shaft[] = [];
  for (const r of G.runs) for (let a = r.from + 3.2; a < r.to - 2; a += 1) {
    const x = r.wall === 'y' ? a : r.at, y = r.wall === 'y' ? r.at : a;
    if (apart(shafts, x, y, 8.4) && apart(fires, x, y, 7) && G.piers.every((p) => p.wall !== r.wall || p.at !== r.at || Math.abs(p.along - a) > 0.9)) shafts.push({ x, y, wall: r.wall });
  }
  const steps = (d: number, l: readonly (readonly [number, number])[]): number => { for (const [r, v] of l) if (d < r) return v; return 0; };
  /** What the shafts and the fires add at a place: hard-edged pools on the floor, two steps on a wall. */
  const lamp = (x: number, y: number, z: number, face: number): number => {
    let v = 0;
    const rag = 0.22 * (vn(x * 2.1, y * 2.1 + z, 271) - 0.5);
    for (const f of fires) {
      const dx = f.x - x, dy = f.y - y;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) continue;
      if (face === 0) v = Math.max(v, steps(Math.hypot(dx, dy) + rag, [[1.15, 2.9], [2.1, 1.9], [3.4, 1.05], [5, 0.45]]));
      else if ((face === 1 ? dy : dx) > -0.05) v = Math.max(v, steps(Math.hypot(dx, dy, FIRE_UP - z) + rag, [[1.35, 2.5], [2.6, 1.3], [4.2, 0.55]]));
    }
    for (const s of shafts) {
      const a = s.wall === 'y' ? x - s.x : y - s.y, d = s.wall === 'y' ? y - s.y : x - s.x;
      if (Math.abs(a) > 3 || d > 6 || d < -0.1) continue;
      if (face === 0) {
        const out = Math.max(Math.abs(a) - SHAFT.half, SHAFT.near - d, d - SHAFT.far);
        v = Math.max(v, out < 0 ? 3.4 : steps(out + rag, [[0.42, 1.5], [1.25, 0.7], [2.2, 0.3]]));
      } else if (d < 0.1) v = Math.max(v, steps(Math.hypot(a, z - SHAFT.up) + rag, [[0.62, 1.9], [1.3, 0.8]]));
    }
    return v;
  };
  const slot = (wall: 'x' | 'y', where: number, a: number, z: number): number => {
    for (const s of shafts) if (s.wall === wall && (wall === 'y' ? s.y : s.x) === where) {
      const d = Math.max(Math.abs(a - (wall === 'y' ? s.x : s.y)) / 0.2, Math.abs(z - SHAFT.up) / 0.24);
      if (d < 1) return 1;
      if (d < 1.35) return 2;
    }
    return 0;
  };
  // --- the fish: where a school stands, which way the water goes there ---
  const schools: [number, number, number, number][] = [];
  const clear = (x: number, y: number, r: number): boolean => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => wet(x + a, y + b));
  for (const l of lanes) if (l.skin !== 'bare') for (let a = (l.along === 'x' ? l.x : l.y) + 1.5; a < (l.along === 'x' ? l.x + l.w : l.y + l.h) - 1; a += 0.5) for (const o of [0.8, -0.8, 0]) {
    const x = l.along === 'x' ? a : l.mid + o, y = l.along === 'x' ? l.mid + o : a;
    if (!rooms.some((r) => has(r, x, y)) && clear(x, y, 0.42) && apart(schools.map(([p, q]) => ({ x: p, y: q })), x, y, 5.4)) schools.push([x, y, l.along === 'x' ? 1 : 0, l.along === 'x' ? 0 : 1]);
  }
  for (const { r, ring } of plan) for (let y = r.y + ring + 1; y < r.y + r.h - ring - 0.8; y += 0.5) for (let x = r.x + ring + 1; x < r.x + r.w - ring - 0.8; x += 0.5) if (clear(x, y, 0.5) && apart(schools.map(([p, q]) => ({ x: p, y: q })), x, y, 4.8)) schools.push([x, y, 1, 0]);
  // (which way it runs: inward, as his way goes)
  for (const s of schools) { const a = along(s[0], s[1]), b = along(s[0] + s[2] * 2, s[1] + s[3] * 2); if (b < a) (s[2] = -s[2]), (s[3] = -s[3]); }
  const croc = along(...c0) < along(...c1) ? [...c0, ...c1] : [...c1, ...c0];
  return { at, water: wet, lamp, slot, shafts, fires, schools, croc };
}

// ---------------------------------------------------------------------------------------------------------------------------
// WHAT SWIMS IN IT, flat in the floor: side-on, as the walls have them. 32 dots a tile; (0, 0) its middle, its nose to the right.
export const SWIM: { k: string; w: number; h: number; dot: (x: number, y: number) => Laid | null }[] = [
  ...([['tilapia', PAINT.ochre, PAINT.gold, 11, 6.2], ['mullet', PAINT.white, PAINT.lapis, 13, 4], ['perch', PAINT.plaster, RIVER.leaf, 12, 5]] as const).map(([k, a, b, L, R]) => ({
    k, w: 40, h: 22,
    dot: (x: number, y: number): Laid | null => {
      const half = (u: number): number => R * Math.sqrt(Math.max(0, 1 - ((u - 1) / L) ** 2)) * (u > 1 ? 1 - ((u - 1) / L) * 0.3 : 1);
      const inside = (u: number, v: number): boolean => Math.abs(v) < half(u) || (u < -L * 0.72 && u > -L - 5 && Math.abs(v) < 1.5 + (-L * 0.72 - u) * 0.75 && Math.abs(v) > (-L - 1 - u) * 0.8) || (v < 0 && v > -R - 2.6 && u > -5 && u < 4 && v > -half(u) - 2.6 + Math.max(0, u) * 0.4);
      if (!inside(x, y)) return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => inside(x + p, y + q)) ? [PAINT.line, -1.2] : null;
      if (Math.hypot(x - L + 3, y + 1) < 1.1) return [PAINT.line, -1];
      if (x > L - 6.4 && x < L - 5.2 && Math.abs(y) < half(x)) return [PAINT.line, -0.6];
      if (Math.abs(y) >= half(x)) return [b, 0.9];
      return k === 'perch' ? (Math.abs((((x + 40) % 5) + 5) % 5 - 2.5) < 0.9 ? [b, 0.7] : [a, 1]) : y < -half(x) * 0.25 ? [b, 0.8] : [a, 1.1];
    },
  })),
  {
    k: 'crocodile', w: 128, h: 48,
    dot: (x: number, y: number): Laid | null => {
      // (from above, its head to the side, the way they were painted: the long jaws open, teeth, a crest all down its tail)
      const half = (u: number): number => (u > 24 ? (u > 57 ? -1 : 6.4 - (u - 24) * 0.115) : u > -10 ? 8.6 * Math.sqrt(1 - ((u - 7) / 34) ** 2) : u > -58 ? 7.4 * ((u + 58) / 48) ** 0.8 : -1);
      const leg = (u: number, v: number): boolean => [[13, 1], [-9, 1], [16, -1], [-6, -1]].some(([c, s]) => { const q = v * s - 6; return q > 0 && q < 11 && Math.abs(u - c + q * 0.55) < (q > 8 ? 4 : 2.6); });
      const crest = (u: number, v: number): boolean => u < 22 && u > -54 && v < 0 && v > -half(u) - 3 + Math.abs((((u + 80) % 6) - 3)) * 1.1;
      const inside = (u: number, v: number): boolean => Math.abs(v) < half(u) || leg(u, v) || crest(u, v);
      if (!inside(x, y)) return [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].some(([p, q]) => inside(x + p, y + q)) ? [PAINT.line, -1.4] : null;
      const h = half(x);
      if (x > 30 && Math.abs(y - 0.8) < 0.8 + (x - 30) * 0.045) return Math.floor(x / 2) % 2 ? [PAINT.white, 1.4] : [PAINT.line, -1];
      if (Math.hypot(x - 27, y + 3.4) < 2.3) return Math.hypot(x - 27.5, y + 3.4) < 1.1 ? [PAINT.line, -1.2] : [PAINT.white, 1.4];
      if (Math.abs(y) >= h) return leg(x, y) ? [RIVER.reed, 0.9] : [PAINT.gold, 0.9];
      if (y > h * 0.35) return [PAINT.gold, 0.8];
      return (Math.floor((x + 90) / 5) + Math.floor((y + 40) / 4)) % 2 ? [RIVER.leaf, 0.9] : [RIVER.reed, 0.7];
    },
  },
];

/** A FLAME standing in a bowl, one of eight pictures: torn tongues, never two alike (x across, y up, dots). */
export const flame = (x: number, y: number, n: number): string | null => {
  if (y < -3) return null;
  const T = n * 9.7;
  let v = -9;
  for (const [c, high, wide, k] of [[-1.5, 44, 9, 1], [6.5, 29, 6, 2], [-8.5, 25, 5.5, 3]] as const) {
    const top = high * (0.72 + 0.5 * rnd(n, k, 281)), u = y / top;
    if (u > 1) continue;
    const sway = (vn(y * 0.085 - T, k * 5, 282) - 0.5) * 17 * u + (vn(y * 0.2 - T * 1.7, k * 9, 283) - 0.5) * 7 * u;
    v = Math.max(v, 1 - Math.abs(x - c * (1 - u * 0.5) - sway) / (wide * (1 - u) ** 0.75 * (0.75 + 0.6 * Math.min(1, u * 5)) + 0.4) - 0.5 * u);
  }
  // (a rag of it torn off, higher)
  const ry = 34 + 14 * rnd(n, 1, 284), rx = -3 + 9 * (rnd(n, 2, 284) - 0.5);
  if (Math.abs(x - rx - (y - ry) * 0.4) < 2.4 - Math.abs(y - ry) * 0.42) v = Math.max(v, 0.12);
  return v < 0 ? null : v < 0.14 ? '#b8322a' : v < 0.32 ? '#ee6a24' : v < 0.6 ? '#ffb13a' : '#fff0b4';
};

/** THE BOWL a pier holds out, of bronze, on an arm from the wall (from the floor under it; `w` the wall it hangs on). */
export const bowl = (x: number, y: number, w: 'x' | 'y'): string | null => {
  const T = ['#2c1a34', '#6a3430', '#b06a2c', '#e8a63e', '#ffe08a'], rim = -FIRE_UP * 39.2, t = y - rim, s = w === 'y' ? 1 : -1;
  const e = Math.hypot(x / 15, t / 5.4);
  if (e < 1) return e > 0.8 ? (t > 0 ? T[4] : T[3]) : t > 1 ? '#ff9a34' : '#6a2020';
  const half = 14.6 * Math.sqrt(Math.max(0, 1 - ((t - 1) / 17) ** 2));
  if (t > 0 && t < 18 && Math.abs(x) < half) return t > 5 && t < 7.4 ? T[4] : x < -half * 0.45 ? T[3] : x < half * 0.35 ? T[2] : T[1];
  // (a round foot, and the arm back to the wall)
  if (Math.hypot(x, t - 20) < 3.4) return x < 0 ? T[3] : T[1];
  const a = x * s;
  return a > 0 && a < 14 && Math.abs(t - 20 + a * 0.5) < 2.2 ? (t - 20 + a * 0.5 < 0 ? T[3] : T[1]) : null;
};
