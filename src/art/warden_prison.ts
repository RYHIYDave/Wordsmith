// THE WARDEN WEARS THE PRISON: floor 1's boss, a new body (23 Dec 2026). A jailer who has torn the prison to pieces and put it on. In the game behind
// WARDEN_ANEW, off. Over the old one's joints (art/warden2_sculpt.ts), painted as art/warden_anew.ts is (art/anew_solid.ts).
// WHAT HE IS: a man in blue-black iron, broad, his shoulders the highest of him; a heavy torn oxblood coat over it, nearly black inside; A CELL DOOR on his
// left arm; A PORTCULLIS on his back, its points over his head; his LANTERN on a hook of it over his left shoulder, the light he goes about with; THE HAMMER:
// a tower's corner, pale, on a roof beam, CARRIED ON HIS RIGHT SHOULDER or in both hands before him; it never drags on the floor.
// HIS HEAD: a cell's small window: four bars, black behind them, far back in it a face of bone with two pink eyes. His great horns.
// HIS HANDS: gauntlets, the thumb toward the stone in both holds. The only gold: the lantern's light and three keys in his own door's lock.
import { leftOut } from './body_only';
import type { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, Lay } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { MAUL, SHIN, THIGH, WD_CANVAS, WD_STAND, wardenJoints } from './warden2_sculpt';
import type { WdJoints } from './warden2_sculpt';
import { at3, turn } from './warden_anew';
import type { WnPose } from './warden_anew';

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
/** From his fist to the tip of his great key. */
export const GREAT_KEY = 58;
/** Half of the tower's corner: the way it strikes, across, along the beam. */
export const STONE_HALF: V3 = [22, 17.5, 19.5];

/** A pose of his with what he wears. */
export type WpPose = WnPose & {
  /** The door: which way its face looks (degrees to his left of where his chest does), the way it hangs, how far its bars are torn out (0 to 1). */
  doorAz: number;
  doorHang: V3;
  barsGone: number;
  /** The door held out from where it hangs. */
  doorOut?: V3;
  /** His left hand on the door's inner handle (1), on the key in its lock (2), or where the pose has it (0). */
  doorHeld: number;
  /** The chunks at the ends of his chains, and how each is turned. */
  chunkR: V3;
  chunkL: V3;
  chunkTurn: number;
  /** How the banner blows: the way its end goes. */
  blow: V3;
  /** Which way his eyes look in the dark (-1 to 1). */
  look: number;
  /** The key turned in the lock (degrees). */
  keyTurn: number;
  /** What flies, breaks and burns with this moment, in his own lengths (`fxSolid`). */
  fx?: Fx;
  /** A great key in his left fist, the way it points; his hammer let go. */
  bigKey?: V3;
  noHammer?: number;
  /** THE GREAT KEY IN HIS RIGHT HAND (his entrance): the way its shaft goes, on from his forearm; his fist round its bow, the bow's bar the way his thumb
   *  goes (`thumbR`, `handRWay`): the hand turned is the key turned. How much of it is sunk in what it stands in (his lengths). */
  keyR?: V3;
  keyIn?: number;
  /** His lantern close behind his own door's window (walled in): how bright the window stands (0 to 1). */
  within?: number;
  /** The way his lantern hangs on its hook (none: straight down); gone from it. */
  lamp?: V3;
  lampGone?: number;
  /** His hammer by itself, nothing else of him. */
  onlyHammer?: number;
  /** His eyes gone out. */
  eyesDark?: number;
};

const IRON = ramp7('#06061c', '#0d1030', '#181d44', '#28325c', '#425682', '#7888a4', '#d2d0ca');
/** (the same iron as IRON, a list of its own so that the light finds it) */
const HELM = ramp7('#07071e', '#0f1234', '#1b204a', '#2c3662', '#465a86', '#7a8aa6', '#d2d0ca');
const WORN = ramp7('#10102c', '#222a52', '#3e4e78', '#6a7e9e', '#a4aeba', '#dad6d0', '#fffaf0');
/** Rust, where the wet has stood. */
const RUST = ramp7('#180a1e', '#2e1226', '#54222a', '#7e3a2a', '#a8582e', '#cc8246', '#ecc088');
const STRAP = ramp7('#0c0618', '#1c0e20', '#321c2a', '#4e2e30', '#704638', '#966448', '#c89a70');
const MAIL = ramp7('#07051a', '#0e0b26', '#1a1638', '#2a2550', '#40396a', '#645c8a', '#9e98b4');
/** His gauntlets: cold steel, a step over the black iron and well under bone. */
const GLOVE = ramp7('#0a0820', '#191636', '#2e2b52', '#4a4870', '#6e6e92', '#9698b0', '#d8d8dc');
/** The prison's stone, matt and pale: the floor's own walls. */
const STONE = ramp7('#1c1a38', '#343452', '#54546e', '#7e7e90', '#a8a8ae', '#d0cec8', '#f6f2e6');
/** Old oak. */
const OAK = ramp7('#0e0718', '#1e1026', '#341e30', '#52323a', '#744a44', '#9c6c52', '#d0a478');
const HORN = ramp7('#120a20', '#261a30', '#42303e', '#68504c', '#96785c', '#c8ac80', '#f6e6bc');
const FACE = ramp7('#1a1030', '#34243e', '#5c4650', '#8c7468', '#b8a288', '#dccaa6', '#f6ecd0');
const RED = ramp7('#14051e', '#280828', '#420c2a', '#58112a', '#701c2c', '#8a2c30', '#b4604c');
const INSIDE = ramp7('#06031a', '#0c051e', '#160824', '#220c2c', '#321236', '#481c42', '#6a2e50');
const GOLD = ramp7('#2a0c26', '#54201e', '#8c4a12', '#c87e12', '#f4b428', '#ffe070', '#fffbd8');
const FIRE = ramp7('#3c0a3c', '#6c1050', '#b01c64', '#ff3f86', '#ff7ab0', '#ffc4d4', '#fff6f2');
const PINK = ramp7('#2c0838', '#5a0e4c', '#98205e', '#e23c78', '#ff6ca0', '#ffb0c8', '#fff0f0');
/** What his lantern throws on whatever is near it, by the tone it had. */
const WARM = ramp7('#3c1a26', '#6a3024', '#a0542a', '#d88a38', '#f8bc58', '#ffe08c', '#fff6d0');
const DARK = ramp7('#05031a', '#05031a', '#07051c', '#0a0720', '#0d0924', '#110c2a', '#161030');
const TORCH = [255, 214, 138] as const, TORCH_LOW = [226, 138, 74] as const;
const COLD_METAL = [186, 184, 222] as const, COLD_CLOTH = [150, 92, 140] as const;
const way = { eye: norm([1, -1, 0.8]) as V3 };
interface Mats { [k: string]: number }
type PlateOf = { u: number; v: number; rough: number };

/** Stones, chains and chunks of wall, for him and for what flies. */
function parts(b: Solid7, M: Mats): { ashlar: (name: string, c: V3, x: V3, y: V3, z: V3, seed: number, dk?: number) => void; chain: (name: string, p: V3, q: V3, sag: number, size?: number) => void; chunk: (name: string, c: V3, away: V3, k: number, seed: number) => void } {
  /** A dressed stone: its corners knocked off, none like the next. */
  const ashlar = (name: string, c: V3, x: V3, y: V3, z: V3, seed: number, dk = 0): void => {
    const face = (e: number, k: number): V3[] => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).flatMap(([p, q], i) => { const r = 0.06 + 0.16 * hash(i, seed, 91); return [[p * (1 - (i % 2 ? r : 0)), q * (1 - (i % 2 ? 0 : r))], [p * (1 - (i % 2 ? 0 : r)), q * (1 - (i % 2 ? r : 0))]].map(([a, d]) => at3(at3(c, x, e), y, a * k, z, d * k)); });
    b.loft(name, M.stone, [face(-1, 0.9), face(-0.86, 1), face(0.86, 1), face(1, 0.9)], { cap: [true, true], dk: () => dk + (hash(seed, 3, 92) - 0.5) * 0.12 });
  };
  /** A chain from `p` to `q`, let down onto the floor by `sag`. */
  const chain = (name: string, p: V3, q: V3, sag: number, size = 1): void => {
    const at = (k: number): V3 => { const v = lerp3(p, q, k); return [v[0], v[1], Math.max(1.6, v[2] - sag * 4 * k * (1 - k))]; };
    let L = 0;
    for (let i = 0; i < 40; i++) L += len(sub(at((i + 1) / 40), at(i / 40)));
    const n = Math.max(3, Math.round(L / (5.2 * size)));
    for (let i = 0; i < n; i++) {
      const c = at((i + 0.5) / n), d = norm(sub(at((i + 1) / n), at(i / n))), s0 = sq([0, 0, 1], d), side = i % 2 ? s0 : cross(d, s0);
      const loop = Array.from({ length: 9 }, (_, j) => { const a = (j / 8) * 2 * Math.PI; return at3(c, d, Math.cos(a) * 3.6 * size, side, Math.sin(a) * 2.3 * size); });
      b.loft(`${name}${i}`, M.link, along(loop.map((v) => ({ p: v, x: 0.95 * size, y: 0.95 * size })), cross(d, side), 4, 45));
    }
  };
  /** A chunk of the prison's wall, its ring still in it. */
  const chunk = (name: string, c: V3, away: V3, k: number, seed: number): void => {
    const t = (seed - 3) * 24, x = turn(sq([away[0], away[1], 0], [0, 0, 1]), [0, 0, 1], t), y = cross([0, 0, 1], x), up: V3 = [0, 0, 1];
    ashlar(`${name}a`, at3(c, y, -5.4 * k, up, -4.2 * k), mul(x, 10.4 * k), mul(y, 6.2 * k), mul(up, 5 * k), seed, -0.05);
    ashlar(`${name}b`, at3(c, y, 6.6 * k, up, -4.2 * k, x, -2.2 * k), mul(x, 7.6 * k), mul(y, 5.6 * k), mul(up, 5 * k), seed + 1);
    ashlar(`${name}c`, at3(c, y, 1.4 * k, up, 5.0 * k, x, -0.8 * k), mul(x, 8.4 * k), mul(y, 9.2 * k), mul(up, 4.1 * k), seed + 2, 0.02);
  };
  return { ashlar, chain, chunk };
}

/** What a moment throws off: stones (where, how big), sparks (from, the way they fly), cracks in the floor (round where, how far), a furrow (its points), the
 *  sheet the stone itself sweeps (its near and its far edge, oldest first), bars of iron in flight (where, their way). */
export interface Fx { stones?: readonly (readonly [V3, number])[]; sparks?: readonly (readonly [V3, V3])[]; cracks?: readonly (readonly [V3, number])[]; furrow?: readonly V3[]; sheet?: readonly (readonly [V3, V3, V3])[]; irons?: readonly (readonly [V3, V3])[]; glow?: readonly V3[]; ring?: readonly [V3, V3]; chains?: readonly (readonly [V3, V3, number])[]; links?: readonly V3[]; block?: V3; arms?: readonly (readonly [V3, V3])[] }
const DUST = ramp7('#2a2444', '#3c365a', '#5a5474', '#807a92', '#aaa4b2', '#d2ccd0', '#fbf6ee');
const SPARK = ramp7('#5a1a2a', '#8c3020', '#d06018', '#ffa028', '#ffd860', '#fff2b0', '#ffffff');
/** The effects as a solid of their own. */
export function fxSolid(fx: Fx): Solid7 {
  const b = new Solid7(), st = b.stuff({ ramp: STONE, gain: 1.25, lift: 0.08, least: 1 }), sp = b.stuff({ ramp: SPARK, takes: 0, glows: true, bold: 2.2, paint: (u, _v, t) => Math.round(u) - t }), ck = b.stuff({ ramp: DARK, takes: 0, bold: 1.4 });
  const du = b.stuff({ ramp: DUST, takes: 0, glows: true, paint: (u, _v, t) => Math.round(u) - t }), ir = b.stuff({ ramp: WORN, gain: 1.4, lift: 0.1, least: 2, bold: 1.6 }), pk = b.stuff({ ramp: FIRE, takes: 0, glows: true, bold: 1.6, paint: (u, _v, t) => Math.round(u) - t });
  (fx.stones ?? []).forEach(([p, k], i) => {
    const h = (n: number): number => hash(i, n, 17) - 0.5, z = norm([h(1), h(2), h(3) + 0.3]), x = sq([h(4), h(5), h(6)], z), y = cross(z, x);
    b.block(`s${i}`, st, p, mul(x, k * (1 + h(7) * 0.5)), mul(y, k * 0.8), mul(z, k * (0.7 + h(8) * 0.3)), h(9) * 0.1);
  });
  (fx.sparks?.length && !leftOut() ? fx.sparks : []).forEach(([p, d], i) => { const n = norm(d), y = mul(sq([0, 0, 1], n), 0.75), t = i % 3 ? 4 : 5; b.quad(`k${i}`, sp, at3(p, y, -1), add(p, d), add(p, d), at3(p, y, 1), 0, -1, [t, 0, t - 1, 0]); });
  (fx.cracks?.length && !leftOut() ? fx.cracks : []).forEach(([c, R], i) => {
    for (let j = 0; j < 9; j++) {
      let a = (j / 9) * 6.283 + hash(i, j, 5) * 0.5, p: V3 = [c[0] + Math.cos(a) * 9, c[1] + Math.sin(a) * 9, 0.2], w = 2.0;
      const n = 3 + Math.floor(hash(j, i, 6) * 2);
      for (let k = 0; k < n; k++) { a += (hash(j, k, 7) - 0.5) * 1.3; const l = (R / n) * (0.7 + 0.6 * hash(j, k, 8)), q: V3 = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, 0.2], s: V3 = [-Math.sin(a), Math.cos(a), 0], w1 = w * 0.62; b.quad(`c${i}${j}`, ck, at3(p, s, -w), at3(q, s, -w1), at3(q, s, w1), at3(p, s, w)); p = q; w = w1; }
    }
  });
  if (fx.furrow && !leftOut()) { const F = fx.furrow; for (let i = 0; i + 1 < F.length; i++) { const d = norm(sub(F[i + 1], F[i])), s: V3 = [-d[1], d[0], 0], w = (k: number): number => 3 + 2.4 * hash(k, 1, 9); b.quad('fur', ck, at3(F[i], s, -w(i)), at3(F[i + 1], s, -w(i + 1)), at3(F[i + 1], s, w(i + 7)), at3(F[i], s, w(i + 6))); } }
  if (fx.sheet && !leftOut()) {
    const F = fx.sheet, n = F.length - 1, R = 6;
    for (let i = 0; i < n; i++) for (let r = 0; r < R; r++) {
      const k = i / n, h = hash(i >> 1, (r + (i >> 2)) >> 1, 12);
      // (torn at its old end and along its near edge; its far edge the brightest)
      if (h > 0.25 + k * 1.1 + r * 0.06) continue;
      const at = (e: readonly [V3, V3, V3], q: number): V3 => lerp3(e[0], e[1], q), t = clamp(Math.round(k * 4.2 + (r === R - 1 ? 1.6 : r * 0.25) - 0.8), 0, 6);
      b.quad('sheet', r === R - 1 && k > 0.45 ? pk : du, at(F[i], r / R), at(F[i + 1], r / R), at(F[i + 1], (r + 1) / R), at(F[i], (r + 1) / R), 0, -1, [r === R - 1 && k > 0.45 ? 3 + (k > 0.8 ? 1 : 0) : t, 0, r === R - 1 && k > 0.45 ? 3 + (k > 0.8 ? 1 : 0) : t, 0]);
    }
  }
  // (and its far side, as broad as the stone is: from in front of him the sweep is streaks that run down after it, no line)
  if (fx.sheet && !leftOut()) {
    const F = fx.sheet, n = F.length - 1, R = 9, at = (e: readonly [V3, V3, V3], q: number): V3 => at3(e[1], e[2], (q - 0.5) * 31);
    for (let r = 0; r < R; r++) { const from = 0.4 + 0.45 * hash(r, 3, 14), out = r === 0 || r === R - 1; for (let i = 0; i < n; i++) { const k = i / n; if (k < from) continue; const hotRim = out && k > 0.78, t = hotRim ? 3 : clamp(Math.round((k - from) * 5 + 1), 0, 5); b.quad(`wall${r}`, hotRim ? pk : du, at(F[i], (r + 0.1) / R), at(F[i + 1], r / R), at(F[i + 1], (r + 1) / R), at(F[i], (r + 0.9) / R), 0, -1, [t, 0, t, 0]); } }
  }
  (fx.irons ?? []).forEach(([p, d], i) => { const n = norm(d), x = sq([0, 0, 1], n), y = cross(n, x), S = (u: number, r: number): V3[] => ring(at3(p, n, u), mul(x, r), mul(y, r), 5); b.loft(`i${i}`, ir, [S(-13, 1.6), S(9, 1.7)], { cap: [true, true] }); b.loft(`j${i}`, pk, [S(9, 1.8), S(16, 0.3)], { cap: [true, true] }); for (const t of b.tris) if (t.m === pk) (t as unknown as { uv: number[] }).uv = [4, 0, 4, 0, 4, 0]; });
  const FM: Mats = { stone: st, link: ir, worn: ir, bone: b.stuff({ ramp: ramp7('#24183c', '#4a3656', '#7e6474', '#b49c90', '#dfcfb0', '#f8efd2', '#fffef4'), gain: 1.4, lift: 0.1, least: 1, bold: 1.5 }) }, P = parts(b, FM);
  (fx.chains ?? []).forEach(([p, q, sag], i) => P.chain(`ch${i}`, p, q, sag, 1.05));
  (fx.links ?? []).forEach((p, i) => { const d = norm([hash(i, 1, 3) - 0.5, hash(i, 2, 3) - 0.5, hash(i, 3, 3) - 0.3]); P.chain(`lk${i}`, at3(p, d, -3), at3(p, d, 3), 0, 1.05); });
  // (the shackle in the air: open jaws, standing out along its chain)
  if (fx.ring) { const [p, d] = fx.ring, n = norm(d), y = sq([0, 0, 1], n), up = cross(n, y); for (const s of [1, -1]) b.loft(`rg${s}`, ir, along(Array.from({ length: 8 }, (_, j) => { const a = s * (0.3 + (j / 7) * 2.8); return { p: at3(p, n, 11 + Math.cos(a) * 10, y, Math.sin(a) * 10), x: 2.6, y: 2.8 }; }), up, 5), { cap: [true, true] }); }
  if (fx.block) { P.chunk('blk', fx.block, [1, 0.3, 0], 1.35, 3); }
  // (arms of bone out of the dark, each its own way, a hand at the end closing on him)
  (fx.arms ?? []).forEach(([p, q], i) => {
    const d = norm(sub(q, p)), l = len(sub(q, p)), side = norm([hash(i, 4, 6) - 0.5, hash(i, 5, 6) - 0.5, -0.8]), el = at3(lerp3(p, q, 0.55), side, l * 0.13), r = 3;
    b.loft(`au${i}`, FM.bone, along([{ p, x: r, y: r }, { p: lerp3(p, el, 0.5), x: r * 0.75, y: r * 0.75 }, { p: el, x: r * 1.2, y: r * 1.2 }], side, 5), { cap: [true, true] });
    b.loft(`af${i}`, FM.bone, along([{ p: el, x: r * 1.1, y: r * 1.1 }, { p: lerp3(el, q, 0.5), x: r * 0.65, y: r * 0.65 }, { p: q, x: r, y: r }], side, 5), { cap: [true, true] });
    const f = norm(sub(q, el)), x = sq(side, f), y = cross(f, x);
    for (let k = 0; k < 4; k++) { const o = at3(q, y, (k - 1.5) * 2.0), a = at3(o, f, 5, x, 0.6), c = at3(a, f, 2.6, x, 4.4); b.loft(`ag${i}${k}`, FM.bone, along([{ p: o, x: 1.0, y: 1.0 }, { p: a, x: 0.95, y: 0.95 }, { p: c, x: 0.7, y: 0.7 }], x, 4), { cap: [true, true] }); }
  });
  return b;
}

/** ONE STRETCH OF THE LOCKDOWN'S GATES, `long` lengths along the way it runs, `up` (0 to 1) out of the floor: the brothers of the one on his back. */
export function gateSolid(long: number, up: number): Solid7 {
  const b = new Solid7(), iron = b.stuff({ ramp: IRON, gain: 1.5, lift: 0.02 }), bright = b.stuff({ ramp: WORN, gain: 1.4, lift: 0, bold: 1.3 }), st = b.stuff({ ramp: STONE, gain: 1.25, lift: 0.06, least: 1 }), n = 8, H = 58, z = (v: number): number => Math.max(0.1, v - H * 1.3 * (1 - up));
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n * long - long / 2, S = (u: number, r: number, k = 1): V3[] => [[x - r, -1.8 * k, u], [x + r, -1.8 * k, u], [x + r, 1.8 * k, u], [x - r, 1.8 * k, u]];
    if (z(H) > 0.2) b.loft(`u${i}`, iron, [S(z(H), 1.9), S(0.1, 1.9)], { cap: [true, false] });
    b.loft(`p${i}`, bright, [S(z(H + 14), 0.2, 0.1), S(z(H + 4), 3.6, 0.9), S(z(H), 1.9)]);
    // (the flags it broke through)
    for (let j = 0; j < 2; j++) { const q = hash(i, j, 77), y = (j ? 1 : -1) * (4 + 4 * q); b.block(`f${i}${j}`, st, [x + (q - 0.5) * 6, y, 1 + q], [2.4 + 2 * q, 0.6, 0.8], [-0.5, 1.8 + q, 0.3], [-0.4, 0, 1.2], 0); }
  }
  for (const u of [14, 34, 50]) if (z(u) > 2) b.loft(`r${u}`, iron, [-long / 2, long / 2].map((x) => [[x, -2.6, z(u - 2)], [x, 2.6, z(u - 2)], [x, 2.6, z(u + 2)], [x, -2.6, z(u + 2)]] as V3[]), { cap: [true, true] });
  return b;
}
/** THE GREAT GATE that cuts his hall in two, a stretch of it `long` lengths: `door`: the one small door standing open in it; `lift`: still so far up. */
export function greatGate(long: number, door: boolean, lift: number, W2 = 21, DH = 74): Solid7 {
  const b = new Solid7(), rust = b.stuff({ ramp: RUST, gain: 1.4, lift: 0.0 }), iron = b.stuff({ ramp: IRON, gain: 1.5, lift: 0.05, least: 1, paint: (_u, _v, t, p) => (hash(Math.floor((p[0] - p[1]) / 5), Math.floor(p[2] / 7), 19) < 0.13 && hash(Math.floor(p[0] - p[1]), Math.floor(p[2]), 20) < 0.75 ? [rust, Math.min(4, t)] : 0) }), bright = b.stuff({ ramp: WORN, gain: 1.4, lift: 0.02, bold: 1.3 }), st = b.stuff({ ramp: STONE, gain: 1.25, lift: 0.06, least: 1 }), oak = b.stuff({ ramp: OAK, gain: 1.45, lift: 0.12 }), link = b.stuff({ ramp: WORN, gain: 1.4, lift: -0.06, least: 1, bold: 1.6 }), warm = b.stuff({ ramp: WARM, gain: 1.3, lift: 0.3, least: 2, bold: 1.4 });
  const H = 150, n = Math.round(long / 13), L = long, B = (nm: string, m: number, x0: number, x1: number, z0: number, z1: number, t: number, y = 0): void => { if (z1 + lift > 0) b.block(nm, m, [(x0 + x1) / 2, y, (Math.max(0.2, z0 + lift) + z1 + lift) / 2], [(x1 - x0) / 2, 0, 0], [0, t, 0], [0, 0, (z1 + lift - Math.max(0.2, z0 + lift)) / 2]); };
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * L, m = iron, z0 = door && Math.abs(x) < W2 + 3 ? DH : 0;
    B(`u${i}`, m, x - 3.2, x + 3.2, z0, H, 3);
    if (!z0) { b.loft(`p${i}`, bright, [[[x - 3.2, -3, lift + 0.5], [x + 3.2, -3, lift + 0.5], [x + 3.2, 3, lift + 0.5], [x - 3.2, 3, lift + 0.5]], [[x - 5, -1.4, lift - 5], [x + 5, -1.4, lift - 5], [x + 5, 1.4, lift - 5], [x - 5, 1.4, lift - 5]], [[x - 0.2, -0.2, lift - 18], [x + 0.2, -0.2, lift - 18], [x + 0.2, 0.2, lift - 18], [x - 0.2, 0.2, lift - 18]]].map((q) => q.map((p) => [p[0], p[1], Math.max(0.15, p[2])] as V3))); }
    if (lift < 1 && !z0) for (let j = 0; j < 3; j++) { const q = hash(i, j, 77), y = (j % 2 ? 1 : -1) * (6 + 5 * q); b.block(`f${i}${j}`, st, [x + (q - 0.5) * 12, y, 1.4 + 2 * q], [3 + 3 * q, 0.8, 1.2], [-0.8, 2.6 + q, 0.4], [-0.6, 0, 1.6], 0); }
  }
  for (const z of [22, 58, 96, 134]) { if (door && z < DH) { B(`r${z}a`, iron, -L / 2, -W2, z - 3, z + 3, 4); B(`r${z}b`, iron, W2, L / 2, z - 3, z + 3, 4); } else B(`r${z}`, iron, -L / 2, L / 2, z - 3, z + 3, 4); for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * L; if (!(door && z < DH && Math.abs(x) < W2 + 3)) b.block(`s${z}${i}`, bright, [x, 4.4, z + lift], [1.7, 0, 0], [0, 0.8, 0], [0, 0, 1.7]); } }
  if (door) {
    // (its frame lit from beside; the leaf thrown open toward us)
    B('dj1', warm, -W2 - 3, -W2 + 3, 0, DH + 4, 5); B('dj2', warm, W2 - 3, W2 + 3, 0, DH + 4, 5); B('dl', warm, -W2 - 3, W2 + 3, DH - 2, DH + 5, 5);
    // (a leaf to each side, thrown open toward us)
    for (const e of W2 > 30 ? [-1, 1] : [-1]) {
      const wide = W2 > 30 ? W2 - 3 : 38, a = (e < 0 ? 112 : 68) * D, ex: V3 = [Math.cos(a), Math.sin(a), 0], en: V3 = [-ex[1], ex[0], 0], P = (u: number, z: number, o = 0): V3 => at3([e * W2, 5, z + lift], ex, u, en, o);
      for (let i = 0; i < 4; i++) b.block(`lf${e}${i}`, oak, P((i + 0.5) * (wide / 4), DH / 2 - 1), mul(ex, wide / 8 - 0.2), mul(en, 1.8), [0, 0, DH / 2 - 2], (hash(i, 2, 9) - 0.5) * 0.14);
      for (const z of [12, 40, DH - 12]) b.block(`ls${e}${z}`, iron, P(wide / 2, z), mul(ex, wide / 2 + 0.6), mul(en, 2.7), [0, 0, 2.6]);
    }
  }
  for (const s of [1, -1]) for (let i = 0; i < 12; i++) { const z = H + lift + 4 + i * 9, f: V3 = i % 2 ? [1, 0, 0] : [0, 1, 0]; b.loft(`c${s}${i}`, link, along(Array.from({ length: 9 }, (_, j) => { const q = (j / 8) * 2 * Math.PI; return { p: at3([s * L * 0.3, 0, z], [0, 0, 1], Math.cos(q) * 6.4, f, Math.sin(q) * 3.6), x: 1.6, y: 1.6 }; }), cross([0, 0, 1], f), 4, 45)); }
  return b;
}
/** THE WALL OF SPIKES out of the dark overhead: two tiles by two of it, its points `lift` over the floor (0: driven in). */
export function spikeWall(T: number, lift: number, seed: number): Solid7 {
  const b = new Solid7(), rust = b.stuff({ ramp: RUST, gain: 1.4, lift: 0.0 }), iron = b.stuff({ ramp: IRON, gain: 1.5, lift: 0.06, least: 1, paint: (_u, _v, t, p) => (hash(Math.floor((p[0] - p[1]) / 5), Math.floor(p[2] / 7), 19) < 0.13 && hash(Math.floor(p[0] - p[1]), Math.floor(p[2]), 20) < 0.75 ? [rust, Math.min(4, t)] : 0) }), bright = b.stuff({ ramp: WORN, gain: 1.45, lift: 0.02 }), st = b.stuff({ ramp: STONE, gain: 1.25, lift: 0.06, least: 1 });
  const TOP = 150;
  for (const y of [-T / 2, T / 2]) b.block(`by${y}`, iron, [0, y, TOP + lift], [T, 0, 0], [0, 3.4, 0], [0, 0, 5]);
  for (const x of [-T / 2, T / 2]) b.block(`bx${x}`, iron, [x, 0, TOP + lift + 5], [3.4, 0, 0], [0, T, 0], [0, 0, 4]);
  for (const [i, [sx, sy]] of ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).entries()) {
    const c: V3 = [(sx * T) / 2, (sy * T) / 2, 0], h = hash(i, seed, 31), R = (z: number, r: number): V3[] => ring([c[0], c[1], Math.max(0.15, z + lift)], [r, 0, 0], [0, r, 0], 4, undefined, 45);
    b.loft(`sp${i}`, iron, [R(TOP, 10), R(112, 12)], { cap: [true, false] });
    b.loft(`st${i}`, bright, [R(112, 13.4), R(lift > 0 ? 0 : 0.2, lift > 0 ? 0.3 : 2.6)], { cap: [true, false] });
    if (lift <= 0) for (let j = 0; j < 7; j++) { const a = (j / 7) * 6.283 + h, q = hash(j, seed + i, 32), d: V3 = [Math.cos(a), Math.sin(a), 0], s: V3 = [-d[1], d[0], 0]; b.block(`sl${i}${j}`, st, at3(c, d, 11 + 4 * q, [0, 0, 1], 2.6 + 3 * q), add(mul(d, 5 + 2 * q), [0, 0, 3.4 + 2 * q]), mul(s, 3.6 + 2 * q), [-0.8 * d[0], -0.8 * d[1], 1.6], (q - 0.5) * 0.12); }
  }
  return b;
}
/** ONE POINT OF THE WALL OF SPIKES, two tiles of its frame about it: a great bright head on a thin shaft, so that from above the points are seen and not what
 *  carries them. `up`: hanging, its tip on the floor's own height; or driven into the floor to half its head, the flags heaved up round it. */
export function wallPoint(T: number, up: boolean, seed: number): Solid7 {
  const b = new Solid7(), rust = b.stuff({ ramp: RUST, gain: 1.4 }), iron = b.stuff({ ramp: IRON, gain: 1.6, lift: 0.1, least: 1, paint: (_u, _v, t, p) => (hash(Math.floor((p[0] - p[1]) / 5), Math.floor(p[2] / 7), 19 + seed) < 0.13 ? [rust, Math.min(4, t)] : 0) }), bright = b.stuff({ ramp: WORN, gain: 1.5, lift: 0.1, least: 1 }), st = b.stuff({ ramp: STONE, gain: 1.25, lift: 0.06, least: 1 }), hot = b.stuff({ ramp: FIRE, takes: 0, glows: true, paint: (u, _v, t) => Math.round(u) - t });
  const beam = b.stuff({ ramp: IRON, gain: 1.1, lift: -0.16, least: 1, paint: (_u, _v, t) => (t > 3 ? 3 - t : 0) }), S = up ? 0 : 27, TOP = 138 - S, R = (z: number, r: number): V3[] => ring([0, 0, z], [r, 0, 0], [0, r, 0], 4, undefined, 45);
  for (const [x, y] of [[1, 0], [0, 1]] as const) b.block(`b${x}`, beam, [0, 0, TOP + x * 3], [x * T + y * 1.7, 0, 0], [0, y * T + x * 1.7, 0], [0, 0, 1.7]);
  b.loft('shaft', iron, [R(TOP, 4.4), R(70 - S, 4.4)], { cap: [true, false] });
  b.loft('collar', bright, [R(74 - S, 6.5), R(68 - S, 7.6), R(66 - S, 5)], { cap: [true, false] });
  if (up) b.loft('head', bright, [R(67, 5), R(50, 14.5), R(0.2, 0.3)]);
  else {
    b.loft('head', bright, [R(67 - S, 5), R(50 - S, 14.5), R(0.2, 8.4)]);
    for (let j = 0; j < 9; j++) { const a = (j / 9) * 6.283 + hash(seed, 1, 31) * 6, q = hash(j, seed, 32), d: V3 = [Math.cos(a), Math.sin(a), 0], s: V3 = [-d[1], d[0], 0]; b.block(`sl${j}`, st, at3([0, 0, 2.4 + 3.4 * q], d, 14 + 6 * q), add(mul(d, 5.4 + 3 * q), [0, 0, 4.4 + 3 * q]), mul(s, 4 + 2.6 * q), [-0.8 * d[0], -0.8 * d[1], 1.8], (q - 0.5) * 0.14); }
    b.quad('h', hot, [-11, -11, 0.2], [11, -11, 0.2], [11, 11, 0.2], [-11, 11, 0.2], 0, -1, [1, 0, 1, 0]);
  }
  return b;
}
/** One point of it broken off, standing in the floor aslant; and the hole one leaves. */
export function brokenSpike(seed: number, hole = false): Solid7 {
  const b = new Solid7(), iron = b.stuff({ ramp: IRON, gain: 1.5, lift: 0.08, least: 1 }), bright = b.stuff({ ramp: WORN, gain: 1.45, lift: 0.02 }), st = b.stuff({ ramp: STONE, gain: 1.2, lift: hole ? -0.2 : 0 }), dark = b.stuff({ ramp: DARK, takes: 0 });
  const w = norm([(hash(seed, 1, 41) - 0.5) * 0.7, (hash(seed, 2, 41) - 0.5) * 0.7, 1]), x = sq([1, 0, 0], w), y = cross(w, x), R = (u: number, r: number): V3[] => ring(mul(w, u), mul(x, r), mul(y, r), 4, undefined, 45);
  if (!hole) { b.loft('a', bright, [R(0.2, 2.8), R(62, 11)], { cap: [false, false] }); b.loft('b', iron, [R(62, 10.4), R(78 + 8 * hash(seed, 3, 41), 10)], { cap: [false, true] }); }
  else b.quad('h', dark, [-9, -8, 0.3], [9, -9, 0.3], [10, 8, 0.3], [-8, 9, 0.3]);
  for (let j = 0; j < 8; j++) { const a = (j / 8) * 6.283 + hash(seed, 4, 41) * 6 + hash(j, seed, 43), q = hash(j, seed, 42), d: V3 = [Math.cos(a), Math.sin(a), 0], s: V3 = [-d[1], d[0], 0]; if (hole && hash(j, seed, 44) < 0.45) continue; b.block(`s${j}`, st, at3([0, 0, 1.4 + 3 * q], d, 12 + 9 * q), add(mul(d, 3 + 4 * q), [0, 0, (hole ? 0.6 : 3) + 2 * q]), mul(s, 4 + 2 * q), [-0.8 * d[0], -0.8 * d[1], 1.6], (q - 0.5) * 0.12); }
  return b;
}
/** WHERE HIS STONE CAME DOWN: a flag of the floor broken in four and beaten in, each piece's outer edge up and lit; chips about it. */
const FLAG = ramp7('#0d0d30', '#1a1e48', '#2e3666', '#4a5a8a', '#7690b4', '#b2cad8', '#eef8f8');
export function dent(seed: number): Solid7 {
  const b = new Solid7(), st = b.stuff({ ramp: FLAG, gain: 1.35, lift: 0.02, least: 1, bold: 1.2 }), dark = b.stuff({ ramp: DARK, takes: 0 }), h = (i: number, k: number): number => hash(i, k, seed);
  b.quad('pit', dark, [-15, -17, 0.15], [17, -15, 0.15], [15, 17, 0.15], [-17, 15, 0.15]);
  // (its four corners, the cracks between them never through the middle of a side)
  const cut = [0, 1, 2, 3].map((i) => (h(i, 1) - 0.5) * 16), R = 24, up = [0, 1, 2, 3].map((i) => 5 + 5 * h(i, 2));
  const side: V3[] = [[cut[0], -R, 0], [R, cut[1], 0], [cut[2], R, 0], [-R, cut[3], 0]], corner: V3[] = [[R, -R, 0], [R, R, 0], [-R, R, 0], [-R, -R, 0]], mid: V3 = [(h(5, 1) - 0.5) * 8, (h(5, 2) - 0.5) * 8, 0];
  for (let i = 0; i < 4; i++) {
    const c = corner[i], p = side[i], q = side[(i + 1) % 4], g = lerp3(mid, c, 0.1), lift = (v: V3, z: number): V3 => at3(lerp3(v, lerp3(g, c, 0.6), 0.07), [0, 0, 1], z);
    const top = [lift(g, 0.6), lift(p, up[i] * 0.62), lift(c, up[i]), lift(q, up[i] * 0.62)], low = top.map((v) => [v[0] * 1.02, v[1] * 1.02, Math.max(0.1, v[2] - 5.5)] as V3);
    b.loft(`f${i}`, st, [low, top], { cap: [false, true], dk: () => (h(i, 6) - 0.5) * 0.1 });
  }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + h(i, 7), r = 28 + 14 * h(i, 8), k = 1.4 + 2.6 * h(i, 9), z = norm([h(i, 10) - 0.5, h(i, 11) - 0.5, 1]), x = sq([1, h(i, 12), 0], z); b.block(`c${i}`, st, [Math.cos(a) * r, Math.sin(a) * r, k * 0.6], mul(x, k * 1.5), mul(cross(z, x), k), mul(z, k * 0.7), 0); }
  return b;
}
/** THE SHACKLE he flings, a ring of iron as wide as a man's thigh, its two jaws and its pin; and the block it is chained to. */
export function shackle(): Solid7 {
  const b = new Solid7(), w = b.stuff({ ramp: WORN, gain: 1.45, lift: 0.08, least: 2, bold: 1.5 }), k = b.stuff({ ramp: IRON, gain: 1.5, lift: 0.1, least: 1 });
  for (const s of [1, -1]) b.loft(`j${s}`, w, along(Array.from({ length: 8 }, (_, j) => { const a = s * (0.14 + (j / 7) * 2.8); return { p: [Math.cos(a) * 12, Math.sin(a) * 12, 7] as V3, x: 4.4, y: 2.6 }; }), [0, 0, 1], 5), { cap: [true, true] });
  b.block('pin', k, [13, 0, 7], [4, 0, 0], [0, 4.4, 0], [0, 0, 6]);
  b.block('hinge', k, [-12.5, 0, 7], [2.6, 0, 0], [0, 3.4, 0], [0, 0, 5.4]);
  return b;
}
/** What flies where the wall strikes: slabs of the floor, splinters, sparks. */
export function smashFx(seed: number): Solid7 {
  const h = (i: number, k: number): number => hash(i, k, seed);
  return fxSolid({ stones: [...Array.from({ length: 5 }, (_, i) => [[(h(i, 1) - 0.5) * 90, (h(i, 2) - 0.5) * 40, 24 + 74 * h(i, 3)] as V3, 8 + 8 * h(i, 4)] as const), ...Array.from({ length: 9 }, (_, i) => [[(h(i, 5) - 0.5) * 110, (h(i, 6) - 0.5) * 60, 6 + 96 * h(i, 7)] as V3, 2.4 + 3 * h(i, 8)] as const)], sparks: Array.from({ length: 10 }, (_, i) => [[(h(i, 9) - 0.5) * 80, (h(i, 10) - 0.5) * 30, 8 + 30 * h(i, 11)] as V3, [(h(i, 12) - 0.5) * 26, (h(i, 13) - 0.5) * 26, 12 + 14 * h(i, 14)] as V3] as const) });
}
/** The key left in a cell's lock. */
export function lockKey(): Solid7 {
  const b = new Solid7(), g = b.stuff({ ramp: GOLD, gain: 1.3, lift: 0.3, least: 3, bold: 1.5 });
  b.loft('o', g, along(Array.from({ length: 11 }, (_, j) => { const a = (j / 10) * 2 * Math.PI; return { p: [0, Math.cos(a) * 4.4, 30 + Math.sin(a) * 4.4] as V3, x: 1.4, y: 1.4 }; }), [1, 0, 0], 4, 45));
  b.loft('s', g, along([{ p: [0, 0, 30], x: 1.4, y: 1.4 }, { p: [-7, 0, 30], x: 1.4, y: 1.4 }], [0, 0, 1], 5), { cap: [true, true] });
  return b;
}
/** Any solid painted by itself, as it stands on the floor, turned `yaw`. */
export function paintAlone(b: Solid7, yaw: number, C: { w: number; h: number; ax: number; ay: number }, rim = true): Px {
  const a = yaw * D, [F0, L0]: [V3, V3] = [norm([1, -1, 0]), norm([1, 1, 0])], F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a))), L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const out = (q: V3): V3 => [F[0] * q[0] + L[0] * q[1], F[1] * q[0] + L[1] * q[1], q[2]];
  for (const t of b.tris as unknown as { p: V3[]; n: V3 }[]) { t.p = t.p.map(out); t.n = out(t.n); }
  return paint7(b, stage('front', C.ax, C.ay, C), [], C.w, C.h, rim ? ENEMY_RIM : null).px;
}
/** His lantern by itself, lying on the floor. */
export function lampSolid(): Solid7 {
  const b = new Solid7(), M: Mats = { worn: b.stuff({ ramp: WORN, gain: 1.5, lift: 0.1, bold: 1.3 }), iron: b.stuff({ ramp: IRON, gain: 1.5, lift: 0.1 }), bar: b.stuff({ ramp: WORN, gain: 1.35, least: 1, bold: 1.5 }), flame: b.stuff({ ramp: ramp7('#803010', '#b85818', '#e88a20', '#ffb838', '#ffdc70', '#fff2b8', '#ffffff'), takes: 0, glows: true, bold: 1.5, paint: (u, _v, t) => Math.round(u) - t }) };
  lantern(b, M, [-10, 0, 8], norm([1, 0.2, -0.05]), [0, 0, 1]);
  return b;
}
export function paintGate(long: number, up: number, yaw: number, C: { w: number; h: number; ax: number; ay: number } = WD_CANVAS): Px {
  const a = yaw * D, [F0, L0]: [V3, V3] = [norm([1, -1, 0]), norm([1, 1, 0])], F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a))), L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a))), b = gateSolid(long, up);
  const out = (q: V3): V3 => [F[0] * q[0] + L[0] * q[1], F[1] * q[0] + L[1] * q[1], q[2]];
  for (const t of b.tris as unknown as { p: V3[]; n: V3 }[]) { t.p = t.p.map(out); t.n = out(t.n); }
  return paint7(b, stage('front', C.ax, C.ay, C), [], C.w, C.h, ENEMY_RIM).px;
}

export function prisonSolid(pose: Partial<WpPose>, base: WpPose): { b: Solid7; J: WdJoints; Q: WpPose; rune: V3; eyes: V3[]; keys: V3; door: V3; lamp: V3; lock: V3; lockN: V3 } {
  const Q: WpPose = { ...base, ...pose };
  let J = wardenJoints(Q);
  const b = new Solid7();
  b.fire = WARM;
  const heat = Q.heat, plates: PlateOf[] = [], M: Mats = {}, hot = heat > 0.5;
  const worn = (u: number, v: number, t: number): number | readonly [number, number] => {
    const k = Math.floor(u / 1000), q = plates[k];
    if (!q) return 0;
    const U = u - k * 1000, e = Math.min(U, q.u - U);
    const c = hash(Math.floor(U / 2.4), Math.floor(v / 3.3), 60 + k), c2 = hash(Math.floor(U / 4.6), Math.floor(v / 5.2), 90 + k);
    if (e < 1.15 && c > 0.12) return [M.worn, clamp(t + (t >= 5 ? 0 : 0), 1, 5)];
    if (e < 2.6 && c < 0.2 * q.rough) return [M.worn, clamp(t, 1, 5)];
    // (rust in patches, a few dots each, heavier toward a plate's lower edge and round its rivets)
    const c3 = hash(Math.floor(U / 5.4 + v * 0.05), Math.floor(v / 6.8), 120 + k), low = U / q.u;
    if (c3 < (0.05 + 0.13 * low) * q.rough && hash(Math.floor(U / 1.7), Math.floor(v / 1.9), 7 + k) < 0.72) return [M.rust, clamp(t, 1, 5)];
    if (c2 < 0.05 * q.rough) return -1;
    const s = Math.abs((((U * 1.3 + v * 0.62 + k * 5) % 17) + 17) % 17 - 8.5);
    if (s < 0.32 && t >= 3 && hash(Math.floor(v / 7), Math.floor(U / 7), 33 + k) < 0.3 * q.rough) return 1;
    // (black iron: what lies between the worn edges never goes white, however the light stands on it)
    return t >= 6 ? -1 : 0;
  };
  M.rust = b.stuff({ ramp: RUST, gain: 1.4 });
  M.strap = b.stuff({ ramp: STRAP, gain: 1.4, lift: 0.02 });
  M.iron = b.stuff({ ramp: IRON, gain: 1.55, lift: -0.06, paint: worn });
  M.dome = b.stuff({ ramp: IRON, gain: 1.4, lift: -0.07, gloss: 0.95, shine: 1, paint: worn });
  // (his helm as the rest of him, and by itself: the torches' light lies along it: coldEdge)
  M.helm = b.stuff({ ramp: HELM, gain: 1.4, lift: 0.0, gloss: 0.95, shine: 1, paint: worn });
  M.worn = b.stuff({ ramp: WORN, gain: 1.5, lift: -0.08, gloss: 0.86, shine: 1, bold: 1.25 });
  // (the gate's bars and the chains: iron, never lost against the dark)
  M.bar = b.stuff({ ramp: WORN, gain: 1.35, lift: -0.2, least: 1, gloss: 0.92, shine: 1, bold: 1.5 });
  M.link = b.stuff({ ramp: WORN, gain: 1.4, lift: -0.06, least: 1, gloss: 0.9, shine: 1, bold: 1.6 });
  M.mail = b.stuff({ ramp: MAIL, gain: 1.4, lift: -0.06, paint: (u, v) => ((Math.floor(u * 9) + Math.floor(v * 22)) % 2 ? 0 : -1) });
  const cap = (_u: number, _v: number, t: number): number => (t > 4 ? 4 - t : 0);
  M.glove = b.stuff({ ramp: GLOVE, gain: 1.25, lift: 0.02, least: 1, bold: 1.3, paint: cap });
  // (four fingers, one block: three thin lines on it)
  M.fing = b.stuff({ ramp: GLOVE, gain: 1.35, lift: 0.08, least: 2, bold: 1.4, paint: (_u, v, t) => { const f = (v * 4) % 1, on = v > 0.25 && v < 0.5; return on && [0.25, 0.5, 0.75].some((k) => Math.abs(f - k) < 0.05) ? Math.max(1, Math.min(4, t) - 2) - t : cap(0, 0, t); } });
  M.thumb = b.stuff({ ramp: GLOVE, gain: 1.25, lift: 0.1, least: 2, bold: 1.4, seam: 0.4, paint: cap });
  M.stone = b.stuff({ ramp: STONE, gain: 1.3, lift: 0.06, least: 1, whole: 3, paint: (u, v, t) => { const c = hash(Math.floor(u * 5), Math.floor(v * 21), 41); return c < 0.07 && t > 1 ? -1 : 0; } });
  M.black = b.stuff({ ramp: DARK, takes: 0.25 });
  M.oak = b.stuff({ ramp: OAK, gain: 1.45, lift: 0.0, paint: (u, v, t) => { const g = hash(Math.floor(v * 16), Math.floor(u * 3), 23); return t > 1 && g < 0.13 ? -1 : g > 0.96 && t < 5 ? 1 : 0; } });
  M.wrap = b.stuff({ ramp: OAK, gain: 1.4, lift: -0.1 });
  M.wood = b.stuff({ ramp: OAK, gain: 1.5, lift: 0.07, bold: 1.2, paint: (u, v, t) => (t > 1 && hash(Math.floor(v * 12), Math.floor(u * 4), 24) < 0.14 ? -1 : 0) });
  M.horn = b.stuff({ ramp: HORN, gain: 1.5, lift: 0.05, edge: true });
  M.face = b.stuff({ ramp: FACE, gain: 1.1, lift: 0.16, least: 3, bold: 1.2, takes: 0.4 });
  M.red = b.stuff({ ramp: RED, gain: 1.6, lift: -0.04, whole: 5, least: 1 });
  M.redback = b.stuff({ ramp: INSIDE, gain: 1.4, lift: -0.04, whole: 5 });
  M.flame = b.stuff({ ramp: ramp7('#803010', '#b85818', '#e88a20', '#ffb838', '#ffdc70', '#fff2b8', '#ffffff'), takes: 0, glows: true, bold: 1.5, paint: (u, _v, t) => Math.round(u) - t });
  M.gold = b.stuff({ ramp: GOLD, gain: 1.3, lift: 0.2, least: 2, gloss: 0.84, shine: 1, bold: 1.35, takes: 0.6 });
  M.fire = b.stuff({ ramp: FIRE, takes: 0, glows: true, bold: 1.9, paint: (u, _v, t) => Math.round(u) - t });

  /** A plate of iron: its rings from its upper edge down. */
  const plate = (name: string, rings: readonly (readonly V3[])[], o: Lay & { rough?: number; dome?: boolean; helm?: boolean } = {}): void => {
    const k = plates.length, from = b.tris.length, mid = rings[0].length >> 2, R = rings[rings.length >> 1];
    let [Lu, Lv] = [0, 0];
    for (let i = 1; i < rings.length; i++) Lu += len(sub(rings[i][mid], rings[i - 1][mid]));
    for (let j = 0; j < R.length - (o.open ? 1 : 0); j++) Lv += len(sub(R[(j + 1) % R.length], R[j]));
    plates.push({ u: Lu, v: Lv, rough: o.rough ?? 1 });
    b.loft(name, o.helm ? M.helm : o.dome ? M.dome : M.iron, rings, o);
    for (let i = from; i < b.tris.length; i++) { const t = b.tris[i] as unknown as { uv: number[] }; t.uv = t.uv.map((q, n) => (n % 2 ? q * Lv : k * 1000 + q * Lu * 0.999)); }
  };
  type Fr = WdJoints['chest'];
  /** A ring in a part's own frame: oval `rx` before, `ry` beside, `n` corners; `f` a corner's own share. */
  const oval = (fr: Fr, c: V3, rx: number, ry: number, n: number, f?: (deg: number) => number, turned = 180 / n): V3[] => Array.from({ length: n }, (_, j) => { const g = (j / n) * 360 + turned, k = f ? f(g) : 1; return fr.at([c[0] + Math.cos(g * D) * rx * k, c[1] + Math.sin(g * D) * ry * k, c[2]]); });
  const stud = (name: string, p: V3, n: V3, r = 1.25): void => { const x = sq([0, 0, 1], n), y = cross(n, x); b.loft(name, M.worn, [ring(p, mul(x, r), mul(y, r), 5), ring(at3(p, n, r * 0.7), mul(x, r * 0.5), mul(y, r * 0.5), 5)], { cap: [false, true] }); };
  const box = (name: string, m: number, c: V3, x: V3, y: V3, z: V3, dk = 0): void => b.block(name, m, c, x, y, z, dk);
  const { ashlar, chain } = parts(b, M);
  const { hips, waist } = J;
  const { chest, head } = J;
  const br = Q.breath;

  // =============================================================================================
  // HIS LEGS: thick, in plate from hip to toe
  for (const s of [1, -1] as const) {
    const N = s > 0 ? 'L' : 'R', { hip, knee, ankle } = J.leg[s];
    const og = (s > 0 ? Q.outL : Q.outR) * D, toe = (s > 0 ? Q.toeL : Q.toeR) * D;
    const fwd: V3 = [Math.cos(og), Math.sin(og), 0];
    const th = norm(sub(knee, hip)), sh = norm(sub(ankle, knee));
    const kf = norm(add(norm(sub(knee, lerp3(hip, ankle, 0.5)), fwd), fwd)), out = mul(sq(hips.way([0, 1, 0]), kf), s);
    b.loft(`legm${N}`, M.mail, along([{ p: at3(hip, th, -2), x: 10.58, y: 10.58 }, { p: knee, x: 8.32, y: 8.06 }, { p: at3(knee, sh, 8), x: 7.06, y: 7.06 }], kf, 7));
    plate(`thigh${N}`, along([{ p: at3(hip, th, 3), x: 12.35, y: 11.59 }, { p: at3(hip, th, THIGH * 0.5), x: 11.84, y: 11.09 }, { p: at3(knee, th, -4), x: 9.83, y: 9.07 }], kf, 8, 22), { cap: [true, true] });
    // (the tassets: two lames hung over it from his fauld)
    const tf = sq(hips.way([1, 0, 0]), th), to = mul(sq(hips.way([0, 1, 0]), th), s);
    const P = (d: number, a: number, r: number): V3 => at3(at3(hip, th, d), tf, Math.cos(a * D) * r, to, Math.sin(a * D) * r);
    for (let i = 0; i < 2; i++) {
      const [d0, d1, r0, r1] = [[-4, 7.5, 11.2, 12.4], [5.5, 16, 11.2, 11.9]][i], A = [-34, 0, 32, 62, 96];
      plate(`tass${N}${i}`, [A.map((a) => P(d0, a, r0)), A.map((a) => P((d0 + d1) / 2, a, r1 + 0.4)), A.map((a, j) => P(d1 + (j === 1 || j === 2 ? 1.6 : 0), a, r1))].map((r) => (s > 0 ? r : [...r].reverse())), { open: true });
    }
    // the knee: a cop with a keel, a wing to the outside
    const KP = (u0: number, v: number, o0: number, u = u0 * 1.2, o = o0 * 1.2): V3 => at3(knee, kf, o, sq(out, kf), u, norm(sub(sh, mul(kf, dot(sh, kf)))), v);
    plate(`cop${N}`, [[KP(-5.8, -6.2, 3.2), KP(0, -7.8, 6.0), KP(5.8, -6.2, 3.2)], [KP(-7.4, 0, 3.4), KP(0, 0, 10.6), KP(7.4, 0, 3.4)], [KP(-5.6, 6.0, 3.0), KP(0, 8.0, 6.4), KP(5.6, 6.0, 3.0)]], { open: true, dk: (i, j) => (i ? -0.06 : 0.06) + (j ? -0.03 : 0.03) });
    plate(`wing${N}`, [[KP(6.0, -3.4, 4.0), KP(6.2, 3.4, 4.0)], [KP(9.6, -6.2, -0.4), KP(9.6, 6.4, -0.6)], [KP(8.4, -4.6, -6.4), KP(8.4, 4.8, -6.0)]], { open: true });
    plate(`greave${N}`, along([{ p: at3(knee, sh, 5), x: 9.58, y: 9.07 }, { p: at3(knee, sh, SHIN * 0.45), x: 10.08, y: 9.32, o: -1 }, { p: at3(knee, sh, SHIN - 3), x: 7.81, y: 7.56 }, { p: at3(ankle, sh, 0), x: 8.82, y: 8.57 }], kf, 8, 0, (_i, d) => (d === 0 ? 1.18 : 1)), { cap: [true, true] });
    // his foot: blunt lames, rocked onto its toes about the ball of it
    const fF: V3 = [fwd[0] * Math.cos(toe), fwd[1] * Math.cos(toe), -Math.sin(toe)], fU: V3 = [fwd[0] * Math.sin(toe), fwd[1] * Math.sin(toe), Math.cos(toe)], fL = cross([0, 0, 1], fwd);
    const heel = sub(ankle, mul(fU, 7)), ball = at3(heel, fF, 7);
    const F = (d: number, w: number, hh: number): V3[] => {
      const on = d <= 7, o = on ? at3(heel, fF, d) : at3(ball, fwd, d - 7), up: V3 = on ? fU : [0, 0, 1];
      return [at3(o, fL, -w, up, 0.3), at3(o, fL, -w * 0.94, up, hh * 0.55), at3(o, fL, -w * 0.5, up, hh), at3(o, fL, w * 0.5, up, hh), at3(o, fL, w * 0.94, up, hh * 0.55), at3(o, fL, w, up, 0.3)];
    };
    const at = [-7, 0.5, 6, 11, 15.6, 20], w = [6.2, 7.8, 8.6, 8.6, 7.4, 5.0], h = [8.4, 11, 9.8, 8, 6.4, 4.0];
    for (let i = 0; i < 5; i++) plate(`foot${N}${i}`, [F(at[i], w[i] + 0.5, h[i] + 0.5), F(at[i + 1] + 0.9, w[i + 1], h[i + 1])], { cap: [true, true], rough: 0.5 });
  }

  // =============================================================================================
  // HIS TRUNK
  {
    const keel = (k: number) => (d: number): number => { const a = Math.abs(((d + 540) % 360) - 180); return a < 14 ? 1 + k : a < 42 ? 1 + k * 0.4 : 1; };
    b.loft('mail', M.mail, [oval(hips, [0, 0, 38], 11.5, 15, 10), oval(hips, [0, 0, 52], 12, 15, 10), oval(waist, [0, 0, 62], 12, 15.5, 10)], { cap: [true, true] });
    // (his fauld: three lames, each out over the next)
    for (let i = 2; i >= 0; i--) { const z = 57 - i * 5.2; plate(`fauld${i}`, [oval(hips, [0.4, 0, z], 13.4 + i * 0.5, 17.2 + i * 1.0, 16), oval(hips, [0.4, 0, z - 6.4], 15.4 + i * 0.5, 19.4 + i * 1.0, 16)], { rough: 0.8 }); }
    b.loft('belt', M.wrap, [oval(waist, [0.4, 0, 60], 15.4, 19.6, 14), oval(waist, [0.4, 0, 56.2], 15.8, 20, 14)]);
    plate('plack', [oval(waist, [1.6, 0, 70 + br * 0.5], 16.6, 21, 12, keel(0.05)), oval(waist, [2.6, 0, 63], 18.6, 22.4, 12, keel(0.07)), oval(waist, [1.6, 0, 56.6], 16.4, 20.4, 12, keel(0.03))]);
    // THE BREAST: a deep plate with a keel, broad planes, its lower edge standing out over his belly
    plate('breast', [oval(chest, [3.6, 0, 93 + br], 13, 17, 14, keel(0.04)), oval(chest, [3.4, 0, 88 + br], 18, 24, 14, keel(0.06)), oval(chest, [3, 0, 79 + br], 21.4 + br * 0.3, 26.6, 14, keel(0.08)), oval(chest, [2, 0, 70 + br], 19.4, 24, 14, keel(0.09)), oval(chest, [1.6, 0, 64.4 + br], 18, 22, 14, keel(0.06))], { cap: [true, true], rough: 1.3 });
    plate('gorget', [oval(chest, [4.4, 0, 95 + br], 11.6, 12.4, 12), oval(chest, [3.6, 0, 88.4 + br], 14.6, 16, 12)], { cap: [true, false] });
  }


  // (straps across it, one with a buckle)
  {
    const on = (l: number, u: number, o: number): V3 => { const z = clamp((u - 64) / 29, 0, 1), rx = z < 0.5 ? 18 + 7 * z : 21.6 - 14 * (z - 0.5), ry = z < 0.5 ? 22 + 9 * z : 26.6 - 16 * (z - 0.5); return chest.at([2.8 + (rx + o) * Math.sqrt(Math.max(0.02, 1 - (l / (ry + o)) ** 2)), l, u + br]); };
    const pts = Array.from({ length: 9 }, (_, i) => [-19 + i * 4.4, 90 - i * 3.1] as const);
    b.loft('strap', M.strap, pts.map(([l, u]) => [on(l - 1.4, u - 2.6, 1.6), on(l + 1.4, u + 2.6, 1.6)]), { open: true });
    b.loft('buckle', M.worn, [[on(-3.4, 74.6, 2.4), on(0.4, 81, 2.4)], [on(2.2, 71.6, 2.4), on(5.4, 77.4, 2.4)]], { open: true });
  }
  const eyes: V3[] = [];
  // =============================================================================================
  // HIS HEAD: a cell's small window, bars and all, on a neck like a bull's; his horns
  {
    const H = (f: number, l: number, u: number): V3 => head.at([f, l, u]);
    const X = head.way([1, 0, 0]), Yh = head.way([0, 1, 0]), Zh = head.way([0, 0, 1]);
    b.loft('neck', M.mail, [oval(head, [3, 0, 76], 10.5, 12, 8), oval(head, [7.5, 0, 90], 9.6, 10.6, 8)]);
    const row = (z: number, x0: number, x1: number, w: number, c: number): V3[] => [[x1, -w + c], [x1, w - c], [x1 - c, w], [x0 + c, w], [x0, w - c], [x0, -w + c], [x0 + c, -w], [x1 - c, -w]].map(([f, l]) => H(f, l, z));
    // (its back and its sides: a riveted iron box, a low hipped lid on it)
    plate('helmbox', [row(110, -2.4, 9, 12.6, 3), row(98, -3, 9, 13, 3), row(85, -1.6, 9, 12.4, 3)], { cap: [false, true], helm: true });
    plate('helmlid', [row(117.4, 4, 14, 4.6, 1.6), row(113.4, -1.4, 21, 11.4, 3), row(109, -3.4, 23.6, 13.6, 3)], { cap: [true, true], helm: true });
    // (the wall's own frame round the window: sill, two jambs, the lintel is the lid)
    // (however the light stands on it, his window's frame is iron and not white)
    M.frame ??= b.stuff({ ramp: WORN, gain: 1.4, lift: -0.12, bold: 1.25, paint: (_u, _v, t) => (t > 4 ? 4 - t : 0) });
    box('sill', M.frame, H(19.6, 0, 86.6), mul(X, 4.4), mul(Yh, 12.8), mul(Zh, 2.6));
    for (const s of [1, -1]) box(`jamb${s}`, M.frame, H(15.6, s * 11.8, 98.6), mul(X, 7.8), mul(Yh, 1.5), mul(Zh, 10.6), -0.1);
    box('dark', M.black, H(9.6, 0, 98.8), mul(X, 1), mul(Yh, 10.6), mul(Zh, 11));
    box('darkt', M.black, H(16, 0, 109.4), mul(X, 7), mul(Yh, 10.6), mul(Zh, 0.6));
    for (let i = 0; i < 4; i++) { const y = (i - 1.5) * 5.6; b.loft(`hbar${i}`, M.bar, [ring(H(22, y, 88), mul(X, 1.0), mul(Yh, 1.0), 4), ring(H(22, y, 110), mul(X, 1.0), mul(Yh, 1.0), 4)]); }
    // (far back in it: a face of bone, more guessed than seen; the eyes go from bar to bar)
    const fr = (z: number, w: number, f: number): V3[] => [H(12, -w, z), H(f, -w * 0.62, z), H(f + 1, 0, z), H(f, w * 0.62, z), H(12, w, z)];
    b.loft('bone', M.face, [fr(107, 6, 13), fr(102.4, 7.6, 14.6), fr(97, 7.4, 14.2), fr(92.6, 5.4, 14.8), fr(89.4, 4.4, 14.4)].map((r) => [...r].reverse()), { open: true });
    const gy = clamp(Q.look ?? 0, -1, 1) * 2.4;
    const E = (y: number, z: number, w: number, h: number, f: number, n: string, m: number, v: number): void => b.quad(n, m, H(f, y - w, z - h), H(f, y + w, z - h), H(f, y + w, z + h), H(f, y - w, z + h), 0, -1, [v, 0, v, 0]);
    for (const s of [1, -1]) {
      E(s * 3.7, 99.8, 2.7, 2.6, 15.9, `sock${s}`, M.black, 0);
      if ((Q.eyesDark ?? 0) < 0.5) { E(s * 5 + gy * 0.5, 99.6, 3.5, 3.0, 19.2, `halo${s}`, M.fire, 2); E(s * 5 + gy * 0.5, 99.6, 2.5, 2.2, 19.6, `eye${s}`, M.fire, 4); E(s * 5 + gy * 0.5, 99.8, 1.1, 1.0, 19.9, `eyec${s}`, M.fire, 6); eyes.push(H(16.6, s * 3.7 + gy * 0.5, 99.8)); }
    }
    E(0, 91.8, 3.6, 0.9, 15.9, 'teeth', M.black, 0);
    for (const s of [1, -1]) {
      const P: V3[] = ([[9, 10, 105], [10, 18, 105.4], [11.6, 26, 108.6], [12.4, 31.6, 115.6], [11.6, 33.4, 124.6], [10, 31.6, 133], [8, 28.8, 141]] as const).map(([f, l, u]) => H(f, s * l, u));
      const r = [6.2, 5.9, 5.1, 4.3, 3.2, 2.0, 0.3];
      b.loft(`horn${s}`, M.horn, along(P.map((p, i) => ({ p, x: r[i] * (1 + 0.1 * (hash(i, s + 2, 72) - 0.5)), y: r[i] })), head.way([1, 0, 0]), 7, 13, (i) => 1 + 0.12 * (hash(i, 3, 73) - 0.5)), { cap: [true, true], dk: (i, j) => (hash(i, j, 74) - 0.5) * 0.12 });
      b.loft(`collar${s}`, M.worn, along([{ p: H(9, s * 11.8, 105), x: 7.2, y: 7.2 }, { p: H(9.4, s * 15, 105.2), x: 6.8, y: 6.8 }], head.way([1, 0, 0]), 8), { cap: [true, true] });
    }
  }

  // =============================================================================================
  // THE PORTCULLIS on his back: six uprights and four rails, its iron points over his head
  const Gz = norm(add(chest.way([0, 0, 1]), mul(chest.way([1, 0, 0]), -0.2))), Gy = chest.way([0, 1, 0]), Gx = cross(Gy, Gz), G0 = chest.at([-21, 0, 76]);
  const GP = (y: number, z: number, x = 0): V3 => at3(G0, Gy, y, Gz, z - 76, Gx, x);
  {
    const Y = [-27, -16.2, -5.4, 5.4, 16.2, 27];
    Y.forEach((y, i) => {
      const top = 128 + [0, 5, 8, 8, 5, 0][i], w = 2.3;
      const S = (z: number, r: number, k = 1): V3[] => [GP(y - r, z, -w * k), GP(y + r, z, -w * k), GP(y + r, z, w * k), GP(y - r, z, w * k)];
      plate(`gate${i}`, [S(top, w), S(60, w)], { cap: [true, true], rough: 0.6 });
      b.loft(`point${i}`, M.worn, [S(top + 17, 0.2, 0.1), S(top + 4.4, 4.4, 0.9), S(top, 2.3, 1)].map((r) => r), { cap: [false, false], dk: (_i, j) => (j % 2 ? 0.06 : -0.03) });
    });
    [118, 98, 74].forEach((z, i) => {
      plate(`rail${i}`, [-31, 31].map((y) => [GP(y, z - 2.6, -3.4), GP(y, z + 2.6, -3.4), GP(y, z + 2.6, 0.6), GP(y, z - 2.6, 0.6)]), { cap: [true, true], rough: 0.8 });
      Y.forEach((y, j) => stud(`gr${i}${j}`, GP(y, z, -3.4), mul(Gx, -1), 1.5));
    });
    // (what holds it to him: two straps of iron over his shoulders)
    for (const s of [1, -1]) plate(`strap${s}`, [[GP(s * 15, 92, 2), GP(s * 9, 92, 2)], [chest.at([-4, s * 15, 97 + br]), chest.at([-4, s * 9, 97.4 + br])], [chest.at([10, s * 15.4, 92 + br]), chest.at([10.4, s * 9.4, 93 + br])], [chest.at([20.4, s * 14, 78 + br]), chest.at([21.6, s * 8.4, 78 + br])]].map((r) => (s > 0 ? r : [...r].reverse())), { open: true });
  }

  // =============================================================================================
  // THE CELL DOOR at his left: oak boards bound in iron, a barred window one sees through, its hinges and its lock still on
  const hang = norm(Q.doorHang), U = mul(hang, -1);
  const DW = 19.5, DH = 36, pin = add(chest.at([13, 33, 95 + br]), Q.doorOut ?? [0, 0, 0]);
  const caz = Math.atan2(chest.way([1, 0, 0])[1], chest.way([1, 0, 0])[0]) + Q.doorAz * D;
  const DN = sq([Math.cos(caz), Math.sin(caz), 0], U), DX = cross(U, DN);
  let DC = at3(pin, hang, DH + 2, DN, 3);
  { const low = Math.min(...[1, -1].map((k) => at3(DC, U, -DH - 1, DX, k * DW)[2])); if (low < 2) DC = [DC[0], DC[1], DC[2] + 2 - low]; }
  const DP = (x: number, z: number, n = 0): V3 => at3(DC, DX, x, U, z, DN, n);
  let lock: V3 = DP(-14, -5, 3.4);
  {
    const board = (n: string, x0: number, x1: number, z0: number, z1: number, dk: number): void => box(n, M.oak, DP((x0 + x1) / 2, (z0 + z1) / 2), mul(U, (z1 - z0) / 2), mul(DX, (x1 - x0) / 2 - 0.25), mul(DN, 2.1), dk);
    const B = [-19.5, -11.4, -3.8, 3.8, 11.4, 19.5], [w0, w1] = [10, 27];
    for (let i = 0; i < 5; i++) {
      const dk = (hash(i, 5, 31) - 0.5) * 0.16, e = i % 2 ? 0 : 1.2;
      if (i === 0 || i === 4) board(`bd${i}`, B[i], B[i + 1], -DH + e, DH, dk);
      else { board(`bd${i}`, B[i], B[i + 1], -DH + e, w0, dk); board(`bu${i}`, B[i], B[i + 1], w1, DH, dk); }
    }
    const iron = (n: string, x0: number, x1: number, z0: number, z1: number, t = 3.1): void => plate(n, [x0, x1].map((x) => [DP(x, z0, -t), DP(x, z1, -t), DP(x, z1, t), DP(x, z0, t)]), { cap: [true, true], rough: 0.8 });
    // (the straps, long tongues from the hinges; the window's frame)
    for (const [i, z] of [-26, 32].entries()) { iron(`st${i}`, -18, 21.6, z - 2.7, z + 2.7); for (const x of [-14.5, -6, 6, 14.5]) stud(`sn${i}${x}`, DP(x, z, 3.1), DN, 1.5); }
    iron('stm', -20.2, 21.6, -1.6, 3.4); for (const x of [-6, 4, 14.5]) stud(`snm${x}`, DP(x, 1, 3.1), DN, 1.5);
    iron('wf0', -13, 13, w0 - 2.6, w0 + 0.6, 3.4); iron('wf1', -13, 13, w1 - 0.6, w1 + 2.6, 3.4);
    for (const s of [1, -1]) plate(`wfs${s}`, [w1 + 1, w0 - 1].map((z) => [DP(s * 11.6 - 1.7, z, -3.4), DP(s * 11.6 + 1.7, z, -3.4), DP(s * 11.6 + 1.7, z, 3.4), DP(s * 11.6 - 1.7, z, 3.4)]), { cap: [true, true], rough: 0.7 });
    if (Q.barsGone < 0.5) for (const x of [-6, 0, 6]) b.loft(`wbar${x}`, M.bar, [ring(DP(x, w0), mul(DX, 1.5), mul(DN, 1.5), 5), ring(DP(x, w1), mul(DX, 1.5), mul(DN, 1.5), 5)]);
    else for (const x of [-6, 0, 6]) for (const [z, k] of [[w0, 1], [w1, -1]] as const) b.loft(`wstub${x}${k}`, M.worn, [ring(DP(x, z), mul(DX, 1.5), mul(DN, 1.5), 5), ring(DP(x + k * 1.6, z + k * (3 + 2 * hash(x, k + 3, 33)), 1.4), mul(DX, 0.7), mul(DN, 0.7), 5)], { cap: [false, true] });
    // (his lantern behind it: the hole behind the bars full of its light, brightest at the flame)
    if (Q.within) for (const [x, z, w, h, t] of [[0, 18.5, 12, 8.6, 1], [0.6, 17.6, 9.2, 7.4, 2], [1, 16.6, 6.2, 6, 3], [1.2, 16, 3.6, 4.4, 5]] as const) { const v = Math.max(0, t - Math.round((1 - Q.within) * 3)), o = -3.2 + t * 0.12; b.quad(`wl${t}`, M.flame, DP(x - w, z - h, o), DP(x + w, z - h, o), DP(x + w, z + h, o), DP(x - w, z + h, o), 0, -1, [v, 0, v, 0]); }
    // (its hinges: two great knuckles on the outer edge)
    for (const z of [-26, 1, 32]) b.loft(`knk${z}`, M.worn, [ring(DP(22.4, z - 5), mul(DX, 3.2), mul(DN, 3.2), 7), ring(DP(22.4, z + 5), mul(DX, 3.2), mul(DN, 3.2), 7)], { cap: [true, true] });
    // (the lock's plate; the three keys, the only gold of him: one in the lock, the ring through its bow)
    plate('lockp', [[DP(-19.4, 4 - 4, 3.6), DP(-8.4, 0, 3.6)], [DP(-19.4, -13, 3.8), DP(-8.4, -13, 3.8)]], { open: true });
    lock = DP(-14, -5.6, 3.8);
    b.quad('hole', M.black, DP(-15.2, -9.4, 4.2), DP(-12.8, -9.4, 4.2), DP(-13.2, -3.6, 4.2), DP(-14.8, -3.6, 4.2));
    // (what it hangs by: two short chains from his shoulder)
    for (const x of [-9, 9]) chain(`dch${x}`, at3(pin, Gy, x * 0.35, Gz, 3), DP(x, DH, 0), 0, 0.95);
    // (its handle within, where his left hand has it)
    b.loft('handle', M.worn, along([DP(-4, 2, -2.6), DP(-4, 2, -8), DP(-4, -14, -8), DP(-4, -14, -2.6)].map((p) => ({ p, x: 1.5, y: 1.5 })), DX, 5), { cap: [true, true] });
  }
  if (Q.doorHeld > 1.5) J = wardenJoints({ ...Q, two: 0, handL: at3(lock, DN, 10.5) });
  else if (Q.doorHeld > 0) J = wardenJoints({ ...Q, two: Q.two * (1 - Q.doorHeld), handL: lerp3(Q.handL, DP(-4, -6, -8), Q.doorHeld), handLWay: U });

  // THE KEYS
  const keys = at3(lock, DN, 5.4);
  {
    const q = Q.keyTurn * D, ky = add(mul(DX, Math.cos(q)), mul(U, Math.sin(q))), kz = cross(DN, ky);
    b.loft('lkey', M.gold, [ring(at3(lock, DN, -1), mul(ky, 1.3), mul(kz, 1.3), 5), ring(at3(lock, DN, Q.doorHeld > 1.5 ? 14 : 5), mul(ky, 1.3), mul(kz, 1.3), 5)], { cap: [true, true] });
    const loop = (n: string, c: V3, x: V3, y: V3, r: number, th: number): void => b.loft(n, M.gold, along(Array.from({ length: 11 }, (_, j) => { const a = (j / 10) * 2 * Math.PI; return { p: at3(c, x, Math.cos(a) * r, y, Math.sin(a) * r), x: th, y: th }; }), cross(x, y), 4, 45));
    const RR = 6.6, rc = at3(lock, DN, 3.4, [0, 0, -1], RR - 0.6);
    loop('lring', rc, DX, [0, 0, 1], RR, 1.05);
    [[-0.62, 12], [0, 15.5], [0.62, 10.5]].forEach(([g, long], i) => {
      const lean = g + (Q.keySwing?.[0] ?? 0), at = at3(rc, DX, Math.sin(g) * RR, [0, 0, 1], -Math.cos(g) * RR), dn = norm(add([0, 0, -1], mul(DX, (lean - g) + g * 0.12))), o = at3(at, DN, 1.2 - Math.abs(i - 1) * 1.4), x = sq(DX, dn), e = i === 0 ? -1 : 1;
      loop(`kb${i}`, at3(o, dn, 1.4), x, dn, 2.1, 0.95);
      b.loft(`ks${i}`, M.gold, along([{ p: at3(o, dn, 3.2), x: 1.15, y: 1.15 }, { p: at3(o, dn, long), x: 1.15, y: 1.15 }], x, 4, 45), { cap: [true, true] });
      box(`kt${i}`, M.gold, at3(o, dn, long - 1.6, x, e * 1.9), mul(x, 1.9), mul(dn, 1.7), mul(cross(x, dn), 0.95));
    });
  }

  // =============================================================================================
  // HIS ARMS AND HANDS
  for (const s of [1, -1] as const) {
    const N = s > 0 ? 'L' : 'R', { top, elbow, wrist, fist } = J.arm[s];
    const ua = norm(sub(elbow, top)), fa = norm(sub(wrist, elbow));
    const eb = norm(sub(elbow, lerp3(top, wrist, 0.5)), chest.way([-1, 0, 0]));
    b.loft(`armm${N}`, M.mail, along([{ p: top, x: 9, y: 9 }, { p: elbow, x: 7, y: 7 }, { p: at3(elbow, fa, 6), x: 6.4, y: 6.4 }], eb, 7), { cap: [true, true] });
    // (his coat's sleeve, torn off below the elbow)
    b.loft(`sleeve${N}`, M.red, along([{ p: at3(top, ua, 6), x: 11.4, y: 11 }, { p: at3(elbow, ua, -3), x: 11, y: 10.6 }, { p: at3(elbow, fa, 7), x: 11.4, y: 11 }], eb, 8, 22, (i, d) => (i === 2 ? 0.94 + 0.2 * hash(Math.round(d), s + 3, 59) : 1)), { back: M.redback });
    { const y = cross(fa, eb), C = at3(elbow, eb, 0.6); const O = (r: number, o: number): V3[] => ring(at3(C, eb, o), mul(fa, r), mul(y, r * 0.94), 6); plate(`elb${N}`, [O(4.4, 9), O(8.6, 4.4), O(9, -3)], { cap: [true, false], dome: true }); }
    const fl = len(sub(wrist, elbow));
    plate(`fore${N}`, along([{ p: at3(elbow, fa, 4), x: 8.6, y: 8.4 }, { p: at3(elbow, fa, fl * 0.5), x: 9, y: 8.6 }, { p: at3(wrist, fa, -1), x: 7.0, y: 6.8 }], eb, 7, 0), { cap: [true, true] });
    // (a prisoner's shackle on it, broken)
    b.loft(`shackle${N}`, M.bar, along([{ p: at3(wrist, fa, -8), x: 9.2, y: 9 }, { p: at3(wrist, fa, -3.4), x: 9.0, y: 8.8 }], eb, 8), { cap: [true, true] });

    // THE SHOULDER: three great lames, the uppermost with a rolled rim; the left one carries the door
    const rest = chest.way(norm([0.05, s * 0.32, -0.95] as V3)), c = cross(rest, ua), cs = len(c), g = (Math.atan2(cs, dot(rest, ua)) * 0.3) / D;
    const T = (v: V3): V3 => (cs < 1e-6 ? v : turn(v, mul(c, 1 / cs), g));
    const [pf, pl, pu] = [T(chest.way([1, 0, 0])), T(chest.way([0, 1, 0])), T(chest.way([0, 0, 1]))], tl = s * 14 * D;
    const Y = add(mul(pl, Math.cos(tl)), mul(pu, -Math.sin(tl))), Z = add(mul(pu, Math.cos(tl)), mul(pl, Math.sin(tl))), O = at3(top, chest.way([0, s, 0]), 1.5);
    const PR = (rx: number, ry: number, z: number, l = 2.4, n = 10): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * 2 * Math.PI; return at3(O, pf, Math.cos(a) * rx, Y, s * l + Math.sin(a) * ry, Z, z); });
    plate(`pl3${N}`, [PR(15.6, 14.6, -5, 4), PR(16.6, 15.6, -14.6, 4.6)], { cap: [true, true] });
    plate(`pl2${N}`, [PR(18, 17, 0, 3.4), PR(19, 18, -8.4, 4)], { cap: [true, true] });
    plate(`pl1${N}`, [PR(5, 5, 18.4, 1.4), PR(13.4, 12.8, 15.4, 2), PR(19.2, 18.4, 8, 2.6), PR(21, 20, -1, 2.8), PR(20.4, 19.4, -3.4, 2.8)], { cap: [true, true], dome: true, rough: 1.6, dk: (_i, j) => (hash(j, s + 2, 81) - 0.5) * 0.08 });
    for (let i = 0; i < 9; i++) { const a = ((i + 1) / 9) * 2 * Math.PI, n = norm(add(mul(pf, Math.cos(a)), mul(Y, Math.sin(a)))); stud(`ps${N}${i}`, at3(O, pf, Math.cos(a) * 20, Y, s * 2.8 + Math.sin(a) * 19, Z, 0.2), n, 1.5); }

    // THE HAND
    const open = s > 0 ? Q.openL ?? 0 : Q.openR ?? 0;
    const rod = s > 0 ? (Q.doorHeld > 1.5 ? DN : Q.doorHeld > 0.5 ? U : Q.two > 0.5 ? Q.haft : Q.handLWay ?? null) : Q.handR ? Q.handRWay ?? null : Q.haft;
    const tw = (s > 0 ? (Q.doorHeld > 1.5 ? mul(DN, -1) : Q.doorHeld > 0.5 ? U : Q.thumbL) : Q.thumbR) ?? rod ?? sq(add([0, 0, 1], mul(fa, 0.2)), fa);
    gauntlet(b, M, N, s, fist, norm(sub(fist, elbow)), norm(tw), s > 0 && Q.doorHeld > 1.5 ? 1.5 : s > 0 && Q.doorHeld > 0.5 ? 1.8 : rod ? 3.7 : 1.6, open);
  }

  if (Q.bigKey) {
    const f = J.arm[1].fist, d = norm(Q.bigKey), x = sq([0, 0, 1], d), y = cross(d, x);
    b.loft('gkbow', M.gold, along(Array.from({ length: 11 }, (_, j) => { const a = (j / 10) * 2 * Math.PI; return { p: at3(f, d, -13 + Math.cos(a) * 6, x, Math.sin(a) * 6), x: 1.7, y: 1.7 }; }), y, 4, 45));
    b.loft('gkst', M.gold, along([{ p: at3(f, d, -8), x: 1.9, y: 1.9 }, { p: at3(f, d, 26), x: 1.9, y: 1.9 }], x, 5), { cap: [true, true] });
    for (const [u, l] of [[24, 9], [17, 6.5]] as const) b.block(`gkb${u}`, M.gold, at3(f, d, u, x, -l / 2), mul(x, l / 2), mul(d, 2), mul(y, 1.5));
  }
  if (Q.keyR) {
    M.gkey = b.stuff({ ramp: GOLD, gain: 1.15, lift: 0.36, least: 3, gloss: 0.84, shine: 1, bold: 1.5, takes: 0.4 });
    // (as long as his forearm: a bow of three loops' weight, a collar, two teeth)
    const f = J.arm[-1].fist, d = norm(Q.keyR), r = sq(Q.thumbR ?? [0, 0, 1], d), y = cross(d, r), L = GREAT_KEY - (Q.keyIn ?? 0), c = at3(f, d, 8);
    b.loft('grbow', M.gkey, along(Array.from({ length: 15 }, (_, j) => { const a = (j / 14) * 2 * Math.PI; return { p: at3(c, d, Math.cos(a) * 11.4, r, Math.sin(a) * 13.6), x: 3, y: 2.6 }; }), y, 5, 45));
    b.loft('grst', M.gkey, along([{ p: at3(f, d, 18), x: 3.1, y: 3.1 }, { p: at3(f, d, Math.max(20, L)), x: 2.9, y: 2.9 }], r, 6), { cap: [true, true] });
    b.loft('grcol', M.gkey, [ring(at3(f, d, 21), mul(r, 5), mul(y, 5), 7), ring(at3(f, d, 25), mul(r, 5), mul(y, 5), 7)], { cap: [true, true] });
    for (const [u, l] of [[GREAT_KEY - 3, 16], [GREAT_KEY - 12, 11.5]] as const) if (u + 3 < L) b.block(`grb${u}`, M.gkey, at3(f, d, u, r, l / 2), mul(r, l / 2), mul(d, 3), mul(y, 2.3));
  }
  // THE SEVEN BARS out of his own door, a fan in his fist
  if ((Q.irons ?? 0) > 0.5) {
    const f = J.arm[1].fist, w = norm(Q.ironsWay ?? [0, 0, 1]), y = sq(way.eye[0] ? cross(w, way.eye) : [0, 1, 0], w), x = cross(y, w);
    for (let i = -3; i <= 3; i++) {
      const d = norm(at3(w, y, i * 0.19)), o = at3(f, y, i * 1.0), R = (u: number, r: number): V3[] => ring(at3(o, d, u), mul(sq(y, d), r), mul(x, r), 5), tip = 35 - Math.abs(i) * 1.6;
      b.loft(`iron${i}`, M.link, [R(-11, 1.4), R(tip - 7, 1.6)], { cap: [true, true] });
      const from = b.tris.length;
      b.loft(`ipt${i}`, M.fire, [R(tip - 7, 1.8), R(tip, 0.3)], { cap: [false, true] });
      for (let j = from; j < b.tris.length; j++) (b.tris[j] as unknown as { uv: number[] }).uv = [4, 0, 4, 0, 4, 0];
    }
  }

  // =============================================================================================
  // THE HAMMER: a tower's corner, three courses high, half a window with one bar in it, its broken edge clean; a roof beam through it
  const mw = norm(Q.haft), ms = sq(Q.strike, mw), ma = cross(mw, ms), butt = sub(Q.grip, mul(mw, Q.gripR));
  const W = (u: number, x = 0, y = 0): V3 => at3(butt, mw, u, ms, x, ma, y);
  const rune = W(MAUL);
  const before = b.tris.length;
  if (!Q.noHammer) {
    const beam = (u: number, r: number): V3[] => [[-1, -0.7], [-0.7, -1], [0.7, -1], [1, -0.7], [1, 0.7], [0.7, 1], [-0.7, 1], [-1, 0.7]].map(([x, y]) => W(u, x * r, y * r));
    b.loft('beam', M.wood, [beam(-7, 3.0), beam(-5.4, 3.9), beam(20, 3.7), beam(MAUL - 8, 4.2)], { cap: [true, true] });
    for (const u of [17, MAUL - 21]) b.loft(`bband${u}`, M.worn, [beam(u, 4.9), beam(u + 4, 4.9)], { cap: [true, true] });
    const [S, A, H3] = STONE_HALF, h = H3 / 3;
    // (within it, between the stones: dark; before a blow the joints burn)
    const v = heat > 0.9 ? 4 : 3, core = (n: string, x0: number, x1: number, u0: number, u1: number): void => {
      const from = b.tris.length;
      box(n, hot ? M.fire : M.black, W(MAUL + (u0 + u1) / 2, (x0 + x1) / 2), mul(ms, (x1 - x0) / 2), mul(ma, A - 1.5), mul(mw, (u1 - u0) / 2));
      if (hot) for (let i = from; i < b.tris.length; i++) (b.tris[i] as unknown as { uv: number[] }).uv = [v, 0, v, 0, v, 0];
    };
    core('core0', -S + 4, S - 1.6, -H3 + 1.2, -h - 1.4); core('core1', 9.4, S - 1.6, -h, H3 - 1.6); core('core2', -S + 3, -9.4, -h, h - 0.6);
    // (a course: its long stones and its short ones by turns at the corner; toward -S it is torn off, each course somewhere else)
    const G = hot ? 0.8 : 0.4;
    const stone = (n: string, x0: number, x1: number, y0: number, y1: number, c: number, seed: number, up = 0): void => ashlar(n, W(MAUL + (c - 1) * 2 * h + up / 2, (x0 + x1) / 2, (y0 + y1) / 2), mul(ms, (x1 - x0) / 2 - G), mul(ma, (y1 - y0) / 2 - G), mul(mw, h - G + up / 2), seed);
    stone('t00', 1, S, -A, A, 0, 11); stone('t01', -S + 5, 1, -A, 2, 0, 12); stone('t02', -S - 1, 1, 2, A, 0, 13);
    stone('t10', 8, S, -A, 2, 1, 14); stone('t11', 8, S, 2, A, 1, 15); stone('t12', -S - 3, -8, -A, A, 1, 16);
    stone('t20', 8, S + 1, -A, A, 2, 17); stone('t21', -S + 4, -8, -A + 6, A, 2, 18, -5);
    // (half a window, right through its two upper courses and torn open above; one bar left in it, bent)
    b.loft('tbar', M.bar, along([W(MAUL - h - 1, 0, 0), W(MAUL + h, 0.4, 0), W(MAUL + H3 + 1, 2.6, 0), W(MAUL + H3 + 6, 6, 0)].map((q) => ({ p: q, x: 1.9, y: 1.9 })), ma, 5), { cap: [true, true] });
  }
  const hammer = b.tris.slice(before);

  // =============================================================================================
  // HIS COAT: heavy, oxblood, torn; from his shoulders over the iron, open before him; nearly black inside
  {
    const bl = Q.blow, K = 31, rows: V3[][] = [], wav = Q.wave ?? 0;
    // (round him from the right front edge, over his back, to the left front edge)
    const ang = (k: number): number => (36 + (288 * k) / (K - 1)) * D * -1;
    const body: readonly (readonly [number, number, number, number, WdJoints['chest']])[] = [[96, 15, 22, 1, chest], [89, 21.6, 29, 1, chest], [78, 25.4, 31, 1, chest], [66, 25.4, 31, 1, waist], [56, 26, 31.6, 1, hips]];
    for (const [z, rx, ry, x, fr] of body) rows.push(Array.from({ length: K }, (_, k) => fr.at([x + Math.cos(ang(k)) * rx, Math.sin(ang(k)) * ry, z + (fr === chest ? br : 0)])));
    const hem = 52, n = 9, top = rows[rows.length - 1], c = hips.at([0, 0, 57]);
    for (let j = 1; j <= n; j++) rows.push(top.map((p, k) => {
      const t = j / n, out: V3 = norm([p[0] - c[0], p[1] - c[1], 0]), a = k / (K - 1), side = Math.sin(a * Math.PI);
      // (few deep folds, each deeper as it falls; the whole of it one long wave when it flies)
      const fold = (Math.sin(a * 23 + 0.6 + t * 0.7 + wav * 0.5) + 0.6 * Math.sin(a * 37 + 2.2)) * (1.2 + 4.2 * t), run = Math.sin(t * 4.4 - wav + a * 3) * 5 * t * Math.min(1.4, len(bl));
      // (its two edges fall away to the sides of his knees)
      const g = -(36 + 40 * t + ((288 - 80 * t) * k) / (K - 1)) * D, p1 = hips.at([1 + Math.cos(g) * 27, Math.sin(g) * 32.6, 56]), o1 = norm([p1[0] - c[0], p1[1] - c[1], 0] as V3);
      const q = at3(lerp3(p, p1, Math.min(1, t * 4)), lerp3(out, o1, 1), 8 * t + fold + run * 0.5, bl, hem * t * (0.35 + 0.65 * t));
      const long = hem * t * (1 - 0.16 * (1 - side) + 0.34 * (hash((k + 1) >> 2, 5, 55) - 0.6) - 0.3 * Math.exp(-((k - 15) ** 2) / 1.6));
      return [q[0], q[1], Math.max(1, q[2] - long + run)] as V3;
    }));
    const L = rows.length;
    rows.push(rows[L - 1].map((p, k) => { const d = norm(sub(p, rows[L - 2][k])), h1 = hash(k >> 1, 9, 55), q = at3(p, d, (k % 2 ? 0 : 5 + 10 * h1) - 5 * hash(k, 8, 56)); return [q[0], q[1], Math.max(0.7, q[2])] as V3; }));
    b.loft('coat', M.red, rows.map((q) => [...q].reverse()), { open: true, back: M.redback, dk: (_j, k) => (hash(k >> 1, 3, 57) - 0.5) * 0.06 });
    // (its collar turned up behind his neck, torn; a strip of it gone over each upper arm)
    const col = (z: number, rx: number, ry: number): V3[] => Array.from({ length: 13 }, (_, k) => { const a = (78 + (204 * k) / 12) * D; return chest.at([-1 + Math.cos(a) * rx, Math.sin(a) * ry, z + br + (z > 100 ? 3.4 * hash(k, 2, 58) : 0)]); });
    b.loft('collar', M.red, [col(104, 15.4, 20.5), col(94, 13.6, 19)], { open: true, back: M.redback });
  }

  // =============================================================================================
  // HIS LANTERN on a hook of the gate, over his left shoulder; the way it hangs: `lamp`
  const hookEnd = at3(GP(27, 122), Gx, 20, Gy, 15), hangs = norm(Q.lamp ?? [0, 0, -1]), light = at3(hookEnd, hangs, 17 + 0);
  if (Q.lampGone === undefined || Q.lampGone < 0.5) {
    b.loft('hook', M.worn, along([GP(27, 112), GP(28, 124), at3(GP(28, 129), Gx, 8, Gy, 6), at3(GP(27, 127), Gx, 17, Gy, 13), hookEnd].map((p, i) => ({ p, x: 2.3 - i * 0.2, y: 2.3 - i * 0.2 })), Gy, 5), { cap: [true, true] });
    lantern(b, M, at3(hookEnd, hangs, 5), hangs, DX);
    b.glows.push({ a: at3(light, hangs, -4), b: at3(light, hangs, 6), r: 60, k: 1.1 });
  }
  if (Q.onlyHammer) (b as unknown as { tris: unknown[] }).tris = hammer;
  return { b, J, Q, rune, eyes, keys, door: DC, lamp: light, lock, lockN: DN };

}

/** The cold edge of light along whatever of him stands against the dark, on the light's side. */
function coldEdge(b: Solid7, dr: Drawn7): void {
  const { w: W, h: H, d } = dr.px, { stuff, z } = dr;
  // (HIS HEAD FOUND FIRST, from every side: the torches' light along his horns and his brow, both edges, two dots deep above)
  const lit = b.stuffs.map((s) => s.ramp === HORN || s.ramp === HELM), warm = new Uint8Array(W * H);
  for (let y = 2; y < H - 1; y++) for (let x = 2; x < W - 2; x++) {
    const k = y * W + x, s = stuff[k];
    if (s < 0 || !lit[s]) continue;
    const off = (j: number): boolean => stuff[j] < 0 || (!lit[stuff[j]] && z[k] - z[j] > 5);
    warm[k] = off(k - W) ? 2 : off(k - 1) || off(k + 1) ? 1 : off(k - 2 * W) ? 1 : 0;
  }
  const kind = b.stuffs.map((s) => (s.glows || s.ramp === FACE || s.ramp === GOLD || s.ramp === DARK ? 0 : s.ramp === RED || s.ramp === HORN || s.ramp === OAK ? 1 : 2));
  const on = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x, s = stuff[k];
    if (s < 0 || !kind[s]) continue;
    for (const j of [k - 1, k - W]) if (stuff[j] < 0 || (kind[s] === 2 && z[k] - z[j] > 14)) on[k] = kind[s];
  }
  const seen = new Uint8Array(W * H);
  for (let k0 = 0; k0 < on.length; k0++) if (on[k0] && !seen[k0]) {
    const own = [k0];
    seen[k0] = 1;
    for (let i = 0; i < own.length; i++) for (const q of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) { const j = own[i] + q; if (on[j] && !seen[j]) { seen[j] = 1; own.push(j); } }
    if (own.length >= 5) for (const k of own) d.set(on[k] === 2 ? COLD_METAL : COLD_CLOTH, k * 4);
  }
  for (let k = 0; k < warm.length; k++) if (warm[k]) d.set(warm[k] === 2 ? TORCH : TORCH_LOW, k * 4);
}


export interface WpDrawn { px: Px; dr: Drawn7; at: (p: V3) => readonly [number, number]; J: WdJoints; rune: V3; eyes: V3[]; keys: V3; door: V3; lamp: V3; lock: V3 }
/** HIM painted, turned `yaw` degrees to his left of facing the eye's lower right (art/warden2_sculpt.ts WD_TURN). */
export function paintPrison(pose: Partial<WpPose>, base: WpPose, yaw = 0, C: { w: number; h: number; ax: number; ay: number } = WD_CANVAS): WpDrawn {
  const a = yaw * D;
  const [F0, L0]: [V3, V3] = [norm([1, -1, 0]), norm([1, 1, 0])], F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a))), L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  { const e = norm([1, -1, 0.8]); way.eye = [dot(e, F), dot(e, L), e[2]]; }
  const r = prisonSolid(pose, base), b = r.b;
  const out = (q: V3): V3 => [F[0] * q[0] + L[0] * q[1], F[1] * q[0] + L[1] * q[1], q[2]];
  for (const t of b.tris as unknown as { p: V3[]; n: V3 }[]) { t.p = t.p.map((p) => out([p[0], p[1], Math.max(0.1, p[2])])); t.n = out(t.n); }
  for (const g of b.glows as unknown as { a: V3; b: V3 }[]) { g.a = out(g.a); g.b = out(g.b); }
  const st = stage('front', C.ax, C.ay, C), dr = paint7(b, st, [], C.w, C.h, null);
  coldEdge(b, dr);
  if (!r.Q.rimless) edge(dr.px, ENEMY_RIM);
  if (r.Q.fx) {
    const e = fxSolid(r.Q.fx);
    for (const t of e.tris as unknown as { p: V3[]; n: V3 }[]) { t.p = t.p.map(out); t.n = out(t.n); }
    const dx = paint7(e, stage('front', C.ax, C.ay, C), [], C.w, C.h, null), d = dr.px.d, f = dx.px.d;
    for (let k = 0; k < C.w * C.h; k++) if (f[k * 4 + 3] && (!d[k * 4 + 3] || dr.stuff[k] < 0 || dx.z[k] > dr.z[k] + 1)) d.set(f.subarray(k * 4, k * 4 + 4), k * 4);
  }
  return { px: dr.px, dr, at: (p) => st.at(out(p)) as [number, number], J: r.J, rune: r.rune, eyes: r.eyes, keys: r.keys, door: r.door, lamp: r.lamp, lock: r.lock };
}

/** A prison lantern hung at `p` the way `d` goes: a ring, a peaked cap, four bars round a flame, a foot. */
export function lantern(b: Solid7, M: Mats, p: V3, d: V3, ref: V3, k = 1): void {
  const x = sq(ref, d), y = cross(d, x), R = (u: number, r: number, n = 6): V3[] => ring(at3(p, d, u * k), mul(x, r * k), mul(y, r * k), n, undefined, 30);
  b.loft('lring', M.worn, along(Array.from({ length: 9 }, (_, j) => { const a = (j / 8) * 2 * Math.PI; return { p: at3(p, d, (-1.5 + Math.cos(a) * 2.8) * k, x, Math.sin(a) * 2.8 * k), x: 0.9 * k, y: 0.9 * k }; }), y, 4, 45));
  b.loft('lcap', M.iron, [R(1, 1), R(4, 4.4), R(6.6, 7.4), R(8, 7.4)], { cap: [true, true] });
  const from = b.tris.length;
  b.loft('lglass', M.flame, [R(8, 4.6), R(12.5, 5.4), R(18, 4.6)], { cap: [true, true] });
  for (let i = from; i < b.tris.length; i++) (b.tris[i] as unknown as { uv: number[] }).uv = [4, 0, 4, 0, 4, 0];
  b.quad('lflame', M.flame, at3(p, d, 9.4 * k, y, -5.8 * k), at3(p, d, 16.6 * k, x, -2.4 * k, y, -5.8 * k), at3(p, d, 17 * k, y, -5.8 * k), at3(p, d, 16.6 * k, x, 2.4 * k, y, -5.8 * k), 0, -1, [6, 0, 6, 0]);
  for (let i = 0; i < 6; i++) { const a = (30 + i * 60) * D, o = (u: number): V3 => at3(p, d, u * k, x, Math.cos(a) * 6.2 * k, y, Math.sin(a) * 6.2 * k); b.loft(`lbar${i}`, M.bar, along([{ p: o(7.6), x: 0.8 * k, y: 0.8 * k }, { p: o(18.6), x: 0.8 * k, y: 0.8 * k }], x, 4), {}); }
  b.loft('lfoot', M.worn, [R(18, 6.8), R(20.2, 7.2), R(21.4, 4)], { cap: [true, true] });
}

/** HIS HAND, a gauntlet, right (`s` -1) or left: at `g`, the forearm come to it along `fa`, its thumb's side the way `tw` says, closed round a beam as thick as `r`:
 *  the back of the hand one plate straight on from the forearm, four fingers in one block bent round the beam, the thumb over their tips from the other side.
 *  `open`: the block of fingers laid straight, the thumb away. */
function gauntlet(b: Solid7, M: Mats, N: string, s: 1 | -1, g: V3, fa: V3, tw: V3, r: number, open: number): void {
  const ax = tw, o = sq(mul(fa, -1), ax), t = mul(cross(ax, o), s < 0 ? 1 : -1), W = 6.6;
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  // (the back of it: from the wrist, over the outside of the beam, to the knuckles)
  const wr = at3(g, fa, -(r + 9.4)), sideW = sq(ax, fa), sideT = mul(cross(sideW, fa), s < 0 ? -1 : 1), st = dot(sideT, t) < 0 ? mul(sideT, -1) : sideT;
  const w0 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([h, k]) => at3(wr, sideW, h * 5.0, st, k * 4.6));
  const w1 = [P(8, r + 5.4, -W * 0.92), P(8, r + 5.4, W * 0.92), P(48, r + 4.6, W * 0.96), P(48, r + 4.6, -W * 0.96)].map((p, i) => (i < 2 ? at3(p, t, -4.2) : p));
  const w2 = [P(20, r + 0.1, -W), P(20, r + 0.1, W), P(78, r + 3.8, W), P(78, r + 3.8, -W)];
  b.loft(`palm${N}`, M.glove, [w0, w1, w2].map((q) => q), { cap: [true, true] });
  // (the fingers: at each bend inner and outer edge; straight on out of the knuckles when open)
  const A = [70, 104, 146, 188, 222], k0 = P(70, r + 1.8, 0), way = norm(at3(mul(o, -1), t, 0.45)), nn = sq(t, way);
  const sec = A.map((deg, i) => {
    const th = 3.4 - i * 0.25, wide = W - i * 0.22, c = lerp3(P(deg, r + 0.2 + th / 2, 0), at3(k0, way, i * 5.2), open), out = norm(lerp3(norm(sub(P(deg, 1, 0), g)), nn, open), nn);
    return [at3(c, ax, -wide, out, -th / 2), at3(c, ax, -wide, out, th / 2), at3(c, ax, wide, out, th / 2), at3(c, ax, wide, out, -th / 2)];
  });
  if (open > 0.3) {
    // (open: each finger its own, spread and a little bent)
    for (let i = 0; i < 4; i++) {
      const h = (i - 1.5) * 3.3, side = (i - 1.5) * 0.2, d = norm(at3(way, ax, side)), long = [11.5, 14, 15, 13][i], root = at3(k0, ax, h, way, -1.5);
      const pts = [root, at3(root, d, long * 0.45), at3(root, d, long * 0.78, nn, -1.8), at3(root, d, long, nn, -4.2)];
      b.loft(`fo${N}${i}`, M.thumb, along(pts.map((p, j) => ({ p, x: 1.85 - j * 0.2, y: 1.75 - j * 0.2 })), nn, 5), { cap: [true, true] });
    }
  } else b.loft(`fing${N}`, M.fing, sec, { cap: [true, true], dk: (i, j) => (j === 1 ? [0.06, 0.02, -0.02, -0.04][i] : 0) });
  // (the thumb: from the wrist's inner side, across the tips)
  const T = [P(-42, r + 3.4, W * 0.5), P(-88, r + 4.4, W * 0.62), P(-134, r + 5.0, W * 0.3)], away = [T[0], at3(T[0], ax, 7, t, -2), at3(T[0], ax, 13, t, -3)];
  b.loft(`thumb${N}`, M.thumb, along(T.map((p, i) => ({ p: lerp3(p, away[i], open), x: 2.7 - i * 0.3, y: 2.9 - i * 0.35 })), ax, 6), { cap: [true, true] });
}
