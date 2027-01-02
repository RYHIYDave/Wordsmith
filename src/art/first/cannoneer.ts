// THE CANNONEER DRAWN ANEW, PAINTED (the heroes first): the same man in the same clothes, a new drawing from nothing on bones of his own (cannoneer_bones.ts). Numbers in, dots out.
//   WHO HE IS: a pirate gunner built like a power lifter, who carries barrels of gunpowder all day. WHERE: the quay. WHAT HE IS MADE OF: sunburnt meat, wet canvas, old bronze.
//   HOW HE IS READ: first the gun's black mouth in its bronze ring, then the great bare arm that bears it, then the red cloth over a beard. Legs and back go down into slate and indigo.
//   THE LIGHT: one, from the upper left (art/anew_solid.ts). THE LINE of all heroes (the owner's pick of 26 December: “Yeah A for the lining”): one dot of near-black indigo round him, inside the
//   friend's cyan, and where one part ends before another; none inside a part. So what belongs together has ONE NAME here (a hand with its fingers, the gun with its hoops, a keg, a boot, a face).
//   MUSCLE is laid into the rows of a limb as lumps ([where round it, how wide, how far out]), every second row turned half a piece, so that it breaks into planes with edges and is no lathe.
import type { Px } from '../../engine/px';
import { Solid7, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7 } from '../anew_solid';
import { stage } from '../skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { WU_RIM, turnedStage } from '../warrior_up';
import { CF_BARREL, CF_BUILD, CF_GUN, CF_ROD, barrelR, cfIron, gunAt } from './cannoneer_bones';
import type { CfPosed, Grip, Gun, Keg } from './cannoneer_bones';
import { CF_CANVAS, CF_KEG, CF_SIDES, CF_SPIN, cfBackKegs, kegR } from './cannoneer_dummy';
import type { CfSide } from './cannoneer_dummy';
import { layCfSkin } from './cannoneer_skins';
import type { CfWorn } from './cannoneer_skins';
export { CF_CANVAS, CF_SIDES, CF_SPIN };
export type { CfSide };

// ---- HIS COLOURS, seven tones each: pale and warm in the light, his own loud colour in the middle, violet and indigo in the dark
/** (the line: the first tone of every stuff, used for nothing else) */
const LINE = '#120f2c';
const SKIN = ramp7(LINE, '#4e1f42', '#83384a', '#b8583e', '#e08650', '#f8b878', '#ffe6bc');
const FACE = ramp7(LINE, '#5c2744', '#94434a', '#c96c50', '#ec9c6c', '#fbcb98', '#fff2d6');
const HAIR = ramp7(LINE, '#2a142e', '#3c1a30', '#522430', '#6c3230', '#8a4632', '#b0683e');
const RED = ramp7(LINE, '#580a36', '#8a102e', '#bc1e2a', '#e03228', '#f4502e', '#ff8652');
const CREAM = ramp7(LINE, '#443e6c', '#6c6488', '#988e9c', '#c2b6ac', '#e0d4be', '#f8f0d8');
const BAND = ramp7(LINE, '#202860', '#2b3a80', '#3a539e', '#5274ba', '#7a9cd4', '#aac6ea');
const SLATE = ramp7(LINE, '#1e2150', '#2b3364', '#3b4a78', '#50658c', '#7389a4', '#a6b8c4');
const LEATHER = ramp7(LINE, '#2e1736', '#46233c', '#60313a', '#7e4538', '#a0603e', '#c98a54');
const BOOT = ramp7(LINE, '#261a3c', '#3a2646', '#52364a', '#704c4c', '#94705a', '#c8a27e');
const OAK = ramp7(LINE, '#40203e', '#64363c', '#8c503c', '#b47442', '#d89c54', '#fbd48c');
const HOOP = ramp7(LINE, '#20264a', '#303a60', '#475478', '#66768e', '#9aa8b4', '#dee6e4');
const BRONZE = ramp7(LINE, '#2d2538', '#483838', '#6b5238', '#92723a', '#be9a4a', '#f0d48a');
const GREEN = ramp7(LINE, '#124248', '#1b6058', '#2c8068', '#4ba27c', '#80c69a', '#c0ecc4');
const IRON = ramp7(LINE, '#1c2242', '#2a3454', '#3f4d6c', '#5c6f8a', '#90a4b4', '#e6f0f0');
/** (HIS GUN'S OWN COLOURS, a hair off those of his buckle and his kegs, so that another gun is the same pictures with these colours changed: tools/first/cannoneer_lists.ts `looks`) */
const nudged = (c: readonly string[]): string[] => c.map((h) => `#${(parseInt(h.slice(1), 16) ^ 0x000100).toString(16).padStart(6, '0')}`);
const GB = ['#2d2538', '#483838', '#6b5238', '#92723a', '#be9a4a', '#f0d48a'], GG = ['#124248', '#1b6058', '#2c8068', '#4ba27c', '#80c69a', '#c0ecc4'], GI = ['#1c2242', '#2a3454', '#3f4d6c', '#5c6f8a', '#90a4b4', '#e6f0f0'];
export const GUN_TONES = { body: nudged(GB), groove: nudged(GG), hoop: nudged(GI) };
const gunRamp = (c: readonly string[]): ReturnType<typeof ramp7> => ramp7(LINE, c[0], c[1], c[2], c[3], c[4], c[5]);
const ROPE = ramp7(LINE, '#46283e', '#6c4444', '#98694e', '#c29662', '#e4c288', '#fcecc0');
const BORE = ramp7('#080614', '#080614', '#0a0818', '#0c0a1c', '#100e24', '#16142e', '#1e1c3a');
const LIGHT7 = ramp7('#0a3450', '#0f5f7c', '#1c86a4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');

const D = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  const p = y ? add(c, add(mul(x, a), mul(y, b))) : add(c, mul(x, a));
  return z ? add(p, mul(z, e)) : p;
};
/** Lumps of flesh round a row: [at how many degrees (0 ahead, 90 to its left), how wide, how far out]. */
type Lumps = readonly (readonly [number, number, number])[];
const lumps = (L: Lumps | undefined, deg: number): number => {
  let s = 0;
  if (L) for (const [at, wide, far] of L) { const d = Math.abs(((deg - at + 900) % 360) - 180) / wide; if (d < 1) s += far * (1 - d * d); }
  return s;
};
/** A row round a limb or a trunk: its middle, its ways ahead and to the left, how far it goes ahead, back and to each side. */
interface Row { c: V3; x: V3; y: V3; f: number; b: number; s: number; L?: Lumps; q?: number }
const on = (r: Row, deg: number, out = 0): V3 => {
  const co = Math.cos(deg * D), si = Math.sin(deg * D), q = r.q ?? 2.3, k = Math.pow(Math.pow(Math.abs(co), q) + Math.pow(Math.abs(si), q), -1 / q), e = lumps(r.L, deg) + out;
  return at3(r.c, r.x, co * (k * (co > 0 ? r.f : r.b) + e), r.y, si * (k * r.s + e));
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const between = (a: Row, b: Row, k: number): Row => ({ c: lerp3(a.c, b.c, k), x: norm(lerp3(a.x, b.x, k)), y: norm(lerp3(a.y, b.y, k)), f: mix(a.f, b.f, k), b: mix(a.b, b.b, k), s: mix(a.s, b.s, k), L: k < 0.5 ? a.L : b.L, q: a.q });

/** A closed skin over rows, every second one turned half a piece; `us`: what `u` is at each row; shut at both ends. */
function skin(b: Solid7, name: string, m: number, rows: readonly Row[], n: number, o: { us?: readonly number[]; dk?: number; open?: boolean; off?: number; low?: number } = {}): void {
  const R = rows.length, P = rows.map((r, i) => Array.from({ length: n }, (_, j) => { const p = on(r, ((j + (o.off ?? 0) + (i % 2) * 0.5) / n) * 360); return o.low !== undefined && p[2] < o.low ? [p[0], p[1], o.low] as V3 : p; }));
  const u = (i: number): number => o.us?.[i] ?? i / (R - 1), dk = o.dk ?? 0;
  const T = (a: V3, c: V3, d: V3, uv: readonly number[]): void => b.tri(name, m, a, c, d, dk, -1, uv as unknown as [number, number, number, number, number, number]);
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < n; j++) {
    const k = (j + 1) % n, a = P[i][j], c = P[i + 1][j], d = P[i + 1][k], e = P[i][k], h = (i % 2) * 0.5, g = 0.5 - h, v = (x: number): number => x / n;
    if (i % 2 === 0) { T(a, c, e, [u(i), v(j + h), u(i + 1), v(j + g), u(i), v(j + 1 + h)]); T(e, c, d, [u(i), v(j + 1 + h), u(i + 1), v(j + g), u(i + 1), v(j + 1 + g)]); }
    else { T(a, c, d, [u(i), v(j + h), u(i + 1), v(j + g), u(i + 1), v(j + 1 + g)]); T(a, d, e, [u(i), v(j + h), u(i + 1), v(j + 1 + g), u(i), v(j + 1 + h)]); }
  }
  if (!o.open) for (const i of [0, R - 1]) for (let j = 1; j < n - 1; j++) T(P[i][0], P[i][j], P[i][j + 1], [u(i), 0, u(i), j / n, u(i), (j + 1) / n]);
}
/** Rows along a line from `a` to `z`, `x0` the way its front looks: [how far along, ahead, back, side, lumps]. */
const limb = (a: V3, z: V3, x0: V3, rows: readonly (readonly [number, number, number, number, Lumps?])[], q = 2.2): Row[] => {
  const w = norm(sub(z, a)), x = sq(x0, w), y = cross(w, x);
  return rows.map(([t, f, k, s, L]) => ({ c: lerp3(a, z, t), x, y, f, b: k, s, L, q }));
};

interface Stuffs { [k: string]: number }
export function cfStuffs(b: Solid7, ember: number): Stuffs {
  const calm = [1, 1, 2, 3, 4, 5, 6], deep = [1, 2, 2, 3, 4, 5, 6], band = b.stuff({ ramp: BAND, gain: 1.35, lift: 0.0, steps: calm, seam: 0.8, whole: 5, takes: 0.4 });
  const green = b.stuff({ ramp: GREEN, gain: 1.45, lift: -0.02, steps: calm, seam: 0.8, whole: 3, takes: 0.4 });
  return {
    band, green,
    skin: b.stuff({ ramp: SKIN, gain: 1.6, lift: -0.16, steps: [1, 2, 2, 3, 4, 5, 6], seam: 0.8, whole: 7, takes: 0.35 }),
    face: b.stuff({ ramp: FACE, gain: 1.3, lift: -0.04, steps: [1, 2, 2, 3, 4, 5, 5], seam: 0.9, whole: 3, takes: 0.3 }),
    hair: b.stuff({ ramp: HAIR, gain: 1.45, lift: -0.02, steps: calm, seam: 1.7, whole: 4, takes: 0.2 }),
    tache: b.stuff({ ramp: ramp7(LINE, '#3a1a30', '#562630', '#703430', '#8c4a34', '#a8623c', '#c88650'), gain: 1.4, lift: 0.0, steps: calm, seam: 1.0, whole: 3, takes: 0.2 }),
    red: b.stuff({ ramp: RED, gain: 1.4, lift: -0.06, steps: deep, seam: 0.6, whole: 5, takes: 0 }),
    shirt: b.stuff({ ramp: CREAM, gain: 1.4, lift: -0.05, steps: deep, seam: 0.8, whole: 5, takes: 0.4, paint: (u, _v, t) => ((((Math.floor(u) % 2) + 2) % 2) ? [band, t] as const : 0) }),
    slate: b.stuff({ ramp: SLATE, gain: 1.6, lift: -0.11, steps: deep, seam: 0.8, whole: 8, takes: 0.3 }),
    leather: b.stuff({ ramp: LEATHER, gain: 1.4, lift: -0.06, steps: deep, seam: 0.6, whole: 5, takes: 0.3 }),
    boot: b.stuff({ ramp: BOOT, gain: 1.6, lift: -0.13, steps: deep, seam: 0.7, whole: 6, takes: 0.2 }),
    oak: b.stuff({ ramp: OAK, gain: 1.5, lift: -0.12, steps: deep, seam: 0.7, whole: 5, takes: 0.3 }),
    hoop: b.stuff({ ramp: HOOP, gain: 1.45, lift: -0.12, steps: deep, seam: 0.6, whole: 3, takes: 0.4 }),
    brass: b.stuff({ ramp: BRONZE, gain: 1.6, lift: -0.05, steps: calm, seam: 0.6, whole: 3, takes: 0.4 }),
    bronze: b.stuff({ ramp: BRONZE, gain: 1.75, lift: -0.13, steps: calm, seam: 0.6, whole: 6, takes: 0.5 }),
    iron: b.stuff({ ramp: IRON, gain: 1.75, lift: -0.13, steps: calm, seam: 0.6, whole: 4, takes: 0.5 }),
    rope: b.stuff({ ramp: ROPE, gain: 1.3, lift: 0, steps: calm, seam: 0.6, whole: 3, takes: 0.3 }),
    bore: b.stuff({ ramp: BORE, takes: 0 }),
    teeth: b.stuff({ ramp: CREAM, gain: 0.8, lift: 0.24, steps: [3, 3, 4, 4, 5, 5, 5], takes: 0 }),
    match: b.stuff({ ramp: LIGHT7, takes: 0, glows: true, paint: (u, _v, t) => Math.round(clamp(u, 0, 6)) - t }),
    // (the gun's inside after a shot: his own light going out into black)
    hot: b.stuff({ ramp: ramp7('#080614', '#0a1c34', '#0e3a56', '#105f7d', '#1d86a5', '#3ddce9', '#d9fffb'), takes: 0, glows: true, paint: (u, _v, t) => Math.round(clamp(u, 0, 6)) - t }),
    glow: b.stuff({ ramp: LIGHT7, takes: 0, glows: true, paint: (_u, _v, t) => (ember > 0.8 ? 6 : ember > 0.6 ? 4 : 2) - t }),
    spark: b.stuff({ ramp: LIGHT7, takes: 0, glows: true, paint: (_u, _v, t) => 5 - t }),
    eye: b.stuff({ ramp: ramp7('#180a20', '#22102a', '#3a2034', '#80607a', '#d8d0d4', '#f8f4ee', '#ffffff'), takes: 0 }),
  };
}

/** THE GUN: a ship's gun sawn short: a tiller bound in rope where its knob was; a round breech; bronze gone brown, two iron hoops shrunk on it, green standing in the grooves beside them and
 * run down from them; two trunnions sawn off short; a swelling mouth, black inside. */
export function layCfGun(b: Solid7, m0: Stuffs, g: Gun, ember = 0, nm = 'gun', hot = 0, worn?: CfWorn): void {
  const l = cross(g.up, g.u), N = 14, R = (x: number, r: number): V3[] => ring(gunAt(g, x), mul(g.up, r), mul(l, r), N, undefined, 12);
  if (worn) layCfSkin(b, m0, g, worn, nm); else {
  const own = (k: string, c: readonly string[]): number => b.stuff({ ...b.stuffs[m0[k]], ramp: gunRamp(c) }), m: Stuffs = { ...m0, bronze: own('bronze', GUN_TONES.body), brass: own('brass', GUN_TONES.body), iron: own('iron', GUN_TONES.hoop), green: own('green', GUN_TONES.groove) };
  // (the green: in the groove on either side of each hoop and ring, and wept down from there, the lower the farther)
  const groove = [11.4, 20.6, 25.2, 41.8], where = (p: V3): readonly [number, number] => { const d = sub(p, g.p); return [dot(d, g.u), Math.atan2(dot(d, l), dot(d, g.up))]; };
  const old = b.stuff({ ...b.stuffs[m.bronze], paint: (_u, _v, t, p) => {
    const [x, a] = where(p), side = Math.abs(a);
    for (const [i, o] of groove.entries()) { const run = 0.9 + (side > 0.7 ? [2.6, 0.6, 3.4, 1.2][i] * clamp((side - 0.7) / 1.6) * (0.6 + 0.4 * Math.sin(a * 3 + i * 2)) : 0), d = (x - o) * (i % 2 ? -1 : 1); if (d > -0.9 && d < run) return [m.green, t]; }
    return 0;
  } });
  b.loft(nm, m.rope, [R(-6.2, 2.5), R(3.6, 2.6)], { dk: (_i, j) => (j % 2 ? 0.06 : -0.04) });
  b.loft(nm, m.iron, [R(-9.2, 1.6), R(-8.8, 3.0), R(-7.4, 3.6), R(-6.4, 3.0), R(-6.0, 2.0)], { cap: [true, true] });
  b.loft(nm, old, [R(3.4, 2.4), R(3.8, 4.8), R(5.4, 7.0), R(7.6, 8.0)], { cap: [true, false] });
  b.loft(nm, m.iron, [R(7.4, 7.6), R(7.5, 9.0), R(10.9, 9.0), R(11.0, 7.6)]);
  b.loft(nm, old, [R(10.9, 8.0), R(16, 7.8), R(21.2, 7.4)]);
  b.loft(nm, m.iron, [R(20.9, 7.2), R(21.0, 8.6), R(24.6, 8.5), R(24.7, 7.0)]);
  b.loft(nm, old, [R(24.6, 7.1), R(30, 6.6), R(37, 6.2)]);
  b.loft(nm, old, [R(36.8, 6.2), R(39.6, 7.4), R(42.4, 9.2)]);
  b.loft(nm, m.brass, [R(42.2, 8.6), R(42.4, 9.9), R(45.6, 9.9), R(46.2, 9.2), R(46.2, CF_GUN.bore)]);
  b.loft(nm, m.bore, [R(46.1, CF_GUN.bore + 0.05), R(38, CF_GUN.bore - 0.6)], { cap: [false, true] });
  // (the trunnions, sawn off flat)
  for (const s of [1, -1]) { const T = (y: number, r: number): V3[] => ring(gunAt(g, CF_GUN.trunnion, y * s, -1), mul(g.u, r), mul(g.up, r), 8, undefined, 22.5); b.loft(nm, m.bronze, [T(6.6, 3.2), T(10.4, 3.2)], { cap: [false, true] }); }
  }
  const m = m0;
  if (hot > 0.04) {
    // (deepest in it is hottest: three rings of it)
    for (const [x, x1, r, k] of [[45.2, 43.4, 0.1, 0.45], [43.4, 41.2, 0.5, 0.75], [41.2, 38.6, 0.8, 1]] as const) { const a = R(x, CF_GUN.bore - r), z = R(x1, CF_GUN.bore - r - 0.35), t = 6 * hot * k; for (let j = 0; j < N; j++) b.quad(nm, m.hot, a[j], z[j], z[(j + 1) % N], a[(j + 1) % N], 0, -1, [t, 0, t, 1]); }
    { const t = 6 * hot, c = gunAt(g, 38.5), z = R(38.6, CF_GUN.bore - 1); for (let j = 0; j < N; j++) b.tri(nm, m.hot, c, z[j], z[(j + 1) % N], 0, -1, [t, 0, t, 0, t, 1]); }
  }
  if (ember > 0.5) {
    // (his own light gathers in its mouth: brightest in the middle, and up toward the lip as the shot comes)
    { const x = 40 + 3.4 * clamp((ember - 0.5) * 2), c = gunAt(g, x - 0.6), top = ember > 0.8 ? 5 : ember > 0.65 ? 4 : 3; for (const [r0, r1, t] of [[0, 2.4, top], [2.4, 4.2, top - 1], [4.2, CF_GUN.bore - 0.1, top - 2]] as const) { const A = r0 ? R(x, r0) : null, Z = R(x, r1); for (let j = 0; j < N; j++) { const k = (j + 1) % N; if (A) b.quad(nm, m.match, A[j], Z[j], Z[k], A[k], 0, -1, [t, 0, t, 1]); else b.tri(nm, m.match, c, Z[j], Z[k], 0, -1, [t, 0, t, 0, t, 1]); } } }
    b.block(nm, m.glow, gunAt(g, 6.6, 0, 7.6), mul(g.u, 1.2), mul(l, 1.2), mul(g.up, 0.7));
    b.glows.push({ a: gunAt(g, 46), b: gunAt(g, 50), r: 7, k: ember * 0.9 });
  }
}

/** A cask of oak staves under iron hoops: `half` high, `r` how thick at each height; its lid sunk in; a fuse if it is lit. */
function cask(b: Solid7, m: Stuffs, k: Keg, nm: string, half: number, r: (z: number) => number, n: number, hoops: readonly number[], wide: number, proud: number): void {
  const u = k.u, x = sq(k.f ?? [1, 0, 0], u, [0, 1, 0]), y = cross(u, x), R = (z: number, q: number): V3[] => ring(at3(k.p, u, z), mul(x, q), mul(y, q), n, undefined, 180 / n);
  const TONE = [0, 0.12, -0.05, 0.07, 0.02, -0.08, 0.1, -0.02];
  b.loft(nm, m.oak, [-1, -0.62, 0, 0.62, 1].map((q) => R(q * half, r(q * half))), { cap: [true, false], dk: (_i, j) => TONE[(j * 3) % 8] });
  for (const [i, z] of hoops.entries()) b.loft(nm, m.hoop, [R(z - wide, r(z - wide) - 0.2), R(z - wide + 0.1, r(z - wide) + proud), R(z + wide - 0.1, r(z + wide) + proud), R(z + wide, r(z + wide) - 0.2)]);
  b.loft(nm, m.oak, [R(half, r(half)), R(half, r(half) - 1.2), R(half - 1.3, r(half) - 1.4)], { dk: () => 0.02 });
  b.loft(nm, m.oak, [R(half - 1.3, r(half) - 1.3), R(half - 1.35, 0.1)], { dk: () => -0.05 });
  if (k.lit === undefined) return;
  const left = 1 - k.lit, pts = [0, 0.34, 0.67, 1].map((q) => at3(k.p, u, half - 1.4 + 8 * q * (0.25 + 0.75 * left), x, 3 * q * q * left)), tip = pts[3];
  b.loft(`${nm}fuse`, m.rope, pts.map((p) => ring(p, mul(x, 1), mul(y, 1), 5)), { cap: [false, true] });
  b.ball(`${nm}spark`, m.spark, tip, [2.2, 0, 0], [0, 2.2, 0], [0, 0, 2.2], 3, 6);
  b.glows.push({ a: tip, b: tip, r: 8, k: 1 });
}
/** THE FULL SIZED BARREL, as high as his belt: three hoops. */
export const layCfBarrel = (b: Solid7, m: Stuffs, k: Keg, nm: string): void => cask(b, m, k, nm, CF_BARREL.half, barrelR, 16, [-12.4, 0, 12.4], 1.8, 0.9);
/** A keg of his back: two hoops. */
const layCfKeg = (b: Solid7, m: Stuffs, k: Keg, nm: string): void => cask(b, m, k, nm, CF_KEG.half, kegR, 12, [-5.8, 5.8], 1.5, 0.8);

/** A HAND WITH FINGERS closed round a bar: `c` a point of the bar's middle line, `g` its way, `o` the way from there out to his palm, `way` the way his fingers go round it, `r` how thick it is. */
function closed(b: Solid7, m: number, nm: string, c: V3, g: V3, o: V3, way: V3, r: number, side: number, bend = 1): void {
  const slab = (deg: number, w: number, h: number, shift: number): V3[] => {
    const a = deg * D, n = add(mul(o, Math.cos(a)), mul(way, Math.sin(a))), t = add(mul(o, -Math.sin(a)), mul(way, Math.cos(a)));
    void t;
    return ([[-1, 0], [1, 0], [1, 1], [-1, 1]] as const).map(([i, j]) => at3(at3(c, g, i * w + shift), n, r + 0.1 + j * h));
  };
  // (how far round a finger of that length goes on a bar so thick)
  const far = clamp((10.5 / (r + 1.6)) / D, 60, 175) * bend;
  b.loft(nm, m, [slab(-52, 3.0, 3.6, 0), slab(-22, 4.7, 4.3, 0), slab(14, 4.9, 4.2, 0)], { cap: [true, true], dk: (_i, j) => (j === 2 ? 0.04 : 0) });
  for (const [i, x] of [-3.75, -1.25, 1.25, 3.75].entries()) {
    const e = far * [0.86, 1, 0.98, 0.84][i];
    b.loft(nm, m, [slab(10, 1.2, 4.4, x), slab(10 + e * 0.34, 1.25, 4.0, x), slab(10 + e * 0.7, 1.15, 3.3, x), slab(10 + e, 0.95, 2.6, x)], { cap: [true, true], dk: () => (i % 2 ? 0.05 : -0.02) });
  }
  b.loft(nm, m, [slab(-30, 1.6, 3.6, -3.4 * side), slab(-52 - far * 0.1, 1.5, 3.4, -5.0 * side), slab(-60 - far * 0.42, 1.2, 2.8, -5.4 * side)], { cap: [true, true], dk: () => 0.05 });
}
/** An open hand: a broad palm looking `n`, four fingers a little apart, the thumb out. */
function open(b: Solid7, m: number, nm: string, h: V3, n: V3, way: V3, side: number): void {
  const ac = cross(n, way), S = (x: number, w: number, t: number, sh: number, dn = 0): V3[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => at3(at3(h, way, x), ac, i * w + sh, n, j * t + dn));
  b.loft(nm, m, [S(-3.6, 3.2, 2.0, 0), S(0.6, 4.8, 2.2, 0), S(4.2, 4.6, 1.7, 0)], { cap: [true, true] });
  for (const [i, x] of [-3.6, -1.2, 1.2, 3.6].entries()) b.loft(nm, m, [S(3.6, 1.15, 1.5, x), S(6.4, 1.15, 1.35, x * 1.1, 0.2), S(8.6 + [0, 0.9, 0.7, -0.6][i], 0.9, 1.0, x * 1.18, 1.2)], { cap: [true, true], dk: () => (i % 2 ? 0.05 : -0.02) });
  b.loft(nm, m, [S(-2.2, 1.5, 1.5, -4.2 * side), S(1.4, 1.4, 1.4, -6.6 * side, 0.6), S(4.2, 1.1, 1.1, -7.4 * side, 1.4)], { cap: [true, true], dk: () => 0.05 });
}

/** ALL OF HIM as flat pieces. `kegs`: how many are on his back. */
export function buildCf(o: CfPosed, kegs = 3, worn?: CfWorn): Solid7 {
  const { s, gun } = o, B = CF_BUILD, b = new Solid7(), ember = o.ember, m = cfStuffs(b, ember);
  b.sun = 0.56; 
  const [hf, hl, hu] = s.hips, [bf, bl, bu] = s.belly, [cf, cl, cu] = s.chest, [uf, ul, uu] = s.upper, [ff, fl, fu] = s.face, sw: V3 = o.swing ?? [0, 0, 0];

  // ---- THE LEGS: two columns set wide: canvas full round the thigh, drawn in under the knee into sea boots with a broad turned-down top
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', j = (k: string): V3 => (s as unknown as Record<string, V3>)[k + S], out = L ? 90 : -90, hip = j('hip'), knee = j('knee'), ankle = j('ankle'), heel = j('heel'), toe = j('toe'), foot = norm(sub(toe, heel));
    skin(b, `leg${S}`, m.slate, limb(hip, knee, foot, [
      [-0.12, 8.6, 9.6, 8.4], [0.12, 10.2, 10.6, 9.6, [[out, 60, 1.0]]], [0.45, 10.4, 9.4, 9.2, [[20, 40, 0.8]]], [0.82, 8.9, 7.6, 8.0], [1.02, 8.6, 7.0, 7.8, [[0, 40, 1.0]]], [1.16, 6.4, 6.0, 6.4],
    ]), 9);
    skin(b, `leg${S}`, m.slate, limb(knee, ankle, foot, [[-0.1, 7.2, 6.6, 6.8], [0.12, 7.9, 8.0, 7.7], [0.4, 7.0, 7.8, 7.0], [0.5, 5.6, 6.4, 5.8]]), 9);
    skin(b, `boot${S}`, m.leather, limb(knee, ankle, foot, [[0.3, 6.8, 7.6, 6.8], [0.32, 8.6, 9.4, 8.6], [0.52, 8.2, 9.0, 8.2], [0.62, 7.4, 8.2, 7.6], [0.64, 5.6, 6.2, 5.6]]), 9, { low: 0.05 });
    skin(b, `boot${S}`, m.boot, limb(knee, ankle, foot, [[0.5, 6.2, 7.0, 6.2], [0.78, 5.9, 6.6, 5.9], [1.02, 6.2, 6.0, 5.8]]), 9, { low: 0.05 });
    const up0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), side = norm(cross(up0, foot)), long = len(sub(toe, heel)), sole = add(heel, mul(up0, -Math.min(1, Math.max(0, heel[2]))));
    const F = (x: number, w: number, hi: number, k = 0.6): V3[] => [[-1, 0], [-1, 0.42], [-k, 1], [k, 1], [1, 0.42], [1, 0]].map(([a, z]) => { const p = at3(at3(sole, foot, x), side, a * w, up0, z * hi); return p[2] < 0.03 ? [p[0], p[1], 0.03] as V3 : p; });
    b.loft(`boot${S}`, m.boot, [F(-2.4, 3.6, 5.4), F(long * 0.28, 4.7, 8.2), F(long * 0.62, 5.6, 7.0), F(long + 0.6, 5.9, 5.6), F(long + 3.4, 4.6, 4.2, 0.7), F(long + 4.6, 3.0, 2.2, 0.8)], { cap: [true, true] });
  }

  // ---- THE TRUNK: his seat, the lifter's belt, a hard belly hung over it, a breast like a cask, the neck of a bull
  const hipMid = lerp3(s.hipL, s.hipR, 0.5), H = (z: number, f: number, k: number, w: number, L?: Lumps): Row => ({ c: at3(s.pelvis, hu, z), x: hf, y: hl, f, b: k, s: w, L });
  skin(b, 'seat', m.slate, [{ ...H(0, 6.5, 7.5, 8.6), c: at3(hipMid, hu, -7) }, { ...H(0, 10.4, 10.8, 13.8), c: at3(hipMid, hu, -1.6) }, H(4.4, 11, 10.4, 14.0)], 12);
  const swing = (k: number): V3 => mul(sw, k), bc = add(lerp3(s.waist, s.ribs, 0.45), swing(0.55)), PEC: Lumps = [[27, 36, 2.6], [-27, 36, 2.6], [0, 12, -1.4]], LAT: Lumps = [[118, 42, 2.4], [-118, 42, 2.4], [180, 18, -1.8]];
  const T: Row[] = [
    { ...H(6.4, 13.4, 10.6, 14.4) },
    { c: at3(bc, bu, -2.2), x: bf, y: bl, f: 17.6, b: 10.8, s: 15.6, L: [[0, 50, 0.6]] },
    { c: at3(bc, bu, 3.0), x: bf, y: bl, f: 17.2, b: 11.0, s: 16.2 },
    { c: add(at3(s.ribs, cu, 4.0), swing(0.2)), x: cf, y: cl, f: 14.2, b: 11.8, s: 16.8, L: LAT },
    { c: at3(s.ribs, cu, 8.4), x: cf, y: cl, f: 14.0, b: 12.4, s: 17.6, L: [...PEC, ...LAT] },
    { c: at3(s.neck, uu, -2.6, uf, 0), x: uf, y: ul, f: 11.0, b: 11.8, s: 16.4, L: [...PEC.map(([a, w, f]) => [a, w, f * 0.6] as const), [180, 18, -1.2]] },
  ];
  // (the shirt's bands go by how far down his side they are: as broad as his hand)
  const down = [0]; for (let i = 1; i < T.length; i++) down.push(down[i - 1] + 0.5 * (len(sub(on(T[i], 90), on(T[i - 1], 90))) + len(sub(on(T[i], 0), on(T[i - 1], 0)))));
  skin(b, 'shirt', m.shirt, T, 14, { us: down.map((d) => d / 5.6 + 0.25) });
  // (bare above it: the slope from neck to shoulder)
  skin(b, 'traps', m.skin, [
    { c: at3(s.neck, uu, -4.6), x: uf, y: ul, f: 9.8, b: 11.6, s: 16.8, L: [[0, 16, -1.2]] },
    { c: at3(s.neck, uu, -1.0, uf, -0.6), x: uf, y: ul, f: 8.6, b: 10.4, s: 13.6, L: [[0, 16, -1]] },
    { c: at3(s.neck, uu, 2.4, uf, 0.4), x: uf, y: ul, f: 6.4, b: 7.6, s: 8.4 },
    { c: lerp3(s.neck, s.head, 0.72), x: ff, y: fl, f: 5.0, b: 5.8, s: 5.8 },
  ], 12);
  const belt = (z: number, k: number): Row => H(z, 13.2 + k, 11.0 + k, 14.4 + k);
  skin(b, 'belt', m.leather, [belt(1.0, -1), belt(1.2, 0.6), belt(3.8, 1.4), belt(7.0, 0.9), belt(7.2, -1)], 14, { open: true });
  { const c = on(belt(3.6, 1.4), 0); b.block('belt', m.brass, at3(c, hf, 0.5), mul(hl, 3.6), mul(hu, 2.7), mul(hf, 0.8)); }

  // ---- THE HARNESS: two broad straps over his shoulders and under his arms, to the board his kegs stand on
  for (const sd of [1, -1]) {
    const pts: V3[] = [], outs: V3[] = [], put = (r: Row, deg: number, k: number): void => { const p = on(r, deg * sd, k); pts.push(p); outs.push(norm(sub(p, r.c))); };
    put(T[2], 118, 0.7); put(T[3], 84, 0.8); put(between(T[3], T[4], 0.6), 58, 0.9); put(T[5], 50, 0.8);
    pts.push(at3(s.neck, uu, 0.9, ul, 11.2 * sd, uf, 0.4)); outs.push(uu);
    put(T[5], 128, 0.9); put(T[4], 142, 0.8);
    b.loft(`strap${sd}`, m.leather, pts.map((p, i) => { const t = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), a = norm(cross(t, outs[i])); return [at3(p, a, 2.3), at3(p, a, -2.3)]; }), { open: true });
  }
  if (kegs > 0) {
    const K = cfBackKegs(o), f = mul(uf, -1);
    K.slice(0, kegs).forEach((k, i) => layCfKeg(b, m, { ...k, f }, `keg${i}`));
  }

  // ---- THE ARMS: bare from the shoulder; hams for forearms; a strap of leather round each wrist
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', sd = L ? 1 : -1, sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hand = L ? s.handL : s.handR;
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf), raw = sub(fd, ud), front = len(raw) > 0.12 ? norm(raw) : cf, flex = clamp(1 - (dot(ud, fd) + 1) / 2);
    const top = add(sh, mul(uu, 1.2));
    skin(b, `upper${S}`, m.skin, limb(top, el, front, [
[-0.36, 3.4, 3.8, 3.8], [-0.2, 7.0, 7.4, 7.0], [0.04, 9.2, 9.4, 9.0, [[90 * sd, 50, 0.8]]], [0.28, 8.8, 9.2, 8.8, [[90 * sd, 40, 1.0], [38 * sd, 22, -0.9], [142 * sd, 22, -0.8]]], [0.42, 7.6 + flex * 1.0, 8.2, 6.7, [[0, 40, 1.0], [180, 44, 0.8]]], [0.6, 7.7 + flex * 1.7, 8.2, 6.5, [[0, 40, 1.3 + flex * 1.4], [180, 44, 1.0]]], [0.84, 6.4, 6.6, 6.2], [1.04, 5.2, 6.0, 5.6], [1.14, 3.2, 4.0, 3.6],
    ]), 10);
    skin(b, `fore${S}`, m.skin, limb(el, hand, norm(add(mul(sq(front, fd), 0.7), mul(sq(mul(cl, sd), fd), 0.7))), [
      [-0.16, 4.2, 4.6, 4.4], [0.0, 6.6, 6.8, 6.6], [0.18, 9.1, 7.8, 8.0, [[24 * sd, 40, 1.0], [-50 * sd, 26, -0.7]]], [0.4, 8.6, 7.4, 7.6, [[24 * sd, 40, 0.9], [-50 * sd, 26, -0.7]]], [0.66, 6.6, 6.0, 6.4], [0.84, 5.2, 4.8, 5.2],
    ]), 10);
    skin(b, `fore${S}`, m.leather, limb(el, hand, sq(cu, fd), [[0.58, 5.6, 5.6, 5.6], [0.6, 7.4, 7.0, 7.4], [0.8, 6.3, 6.0, 6.3], [0.82, 4.6, 4.6, 4.6]]), 10);
    const grip: Grip = L ? o.gripL : o.gripR;
    if (!Array.isArray(grip) && 'over' in grip) {
      const og = sq(grip.over, grip.u), t0 = cross(grip.u, og);
      // (the fingers go on the way his forearm comes)
      closed(b, m.skin, `fore${S}`, at3(hand, og, -grip.r), grip.u, og, mul(t0, dot(t0, fd) >= 0 ? 1 : -1), grip.r - 1.5, L ? 1 : -1);
    } else if (Array.isArray(grip)) {
      const g = norm(grip as unknown as V3), og = sq(mul(fd, -1), g, sq(cu, g)), t0 = cross(g, og), inn = L ? mul(cl, -1) : cl;
      // (A FIST WITH NOTHING IN IT IS SHUT: no bar in it, so none to be seen the end of: his fingers lie in his palm)
      const d = sub(hand, gun.p), x = dot(d, gun.u), bar = (x > -8 && x < CF_GUN.mouth && len(sub(d, mul(gun.u, x))) < 12) || !!o.rod;
      closed(b, m.skin, `fore${S}`, hand, g, og, mul(t0, dot(t0, inn) >= 0 ? -1 : 1), bar ? 2.6 : 0.9, L ? 1 : -1);
      if (!bar) b.ball(`fore${S}`, m.skin, hand, mul(g, 4.9), mul(og, 3.4), mul(t0, 3.4), 4, 8);
    } else { const n = norm((grip as { palm: V3 }).palm); open(b, m.skin, `fore${S}`, at3(hand, fd, 1), n, sq(fd, n, sq(cf, n)), sd); }
  }

  // ---- THE HEAD: pushed forward on a bull's neck: a red cloth tied hard over the skull, a shelf of a brow, a broken nose, a great brown beard
  const R = B.headR, P = (x: number, y: number, z: number): V3 => at3(s.head, ff, x * R[0], fl, y * R[1], fu, z * R[2]);
  const hr = (z: number, f: number, k: number, w: number, tip = 0, at = 0, L?: Lumps): Row => { const x = norm(at3(mul(ff, R[0]), fu, tip * R[2])); return { c: P(at, 0, z), x, y: fl, f: f * R[0], b: k * R[0], s: w * R[1], L }; };
  skin(b, 'face', m.face, [hr(-1.0, 0.7, 0.6, 0.76), hr(-0.5, 1.02, 0.9, 1.04), hr(0.0, 1.02, 1.0, 1.08), hr(0.34, 1.0, 1.02, 1.06), hr(0.6, 0.9, 0.96, 0.98)], 10);
  for (const sd of [1, -1]) {
    b.block('face', m.face, P(-0.18, 1.16 * sd, -0.1), mul(ff, 1.3), mul(fl, 0.8), mul(fu, 1.8));
    b.loft('face', m.face, [[P(0.98, 0.24 * sd, -0.06), P(0.72, 0.98 * sd, 0.0), P(0.66, 1.0 * sd, -0.4), P(1.02, 0.3 * sd, -0.42)], [P(1.14, 0.34 * sd, -0.12), P(0.88, 0.94 * sd, -0.08), P(0.84, 0.94 * sd, -0.34), P(1.14, 0.38 * sd, -0.36)]], { cap: [true, true], dk: () => 0.05 });
    // (the brow: a shelf of bone, the hair on it)
    b.loft('face', m.hair, [[P(1.02, 0.08 * sd, 0.42), P(1.26, 0.1 * sd, 0.24), P(1.02, 0.08 * sd, 0.1)], [P(0.98, 0.6 * sd, 0.56), P(1.16, 0.62 * sd, 0.4), P(0.98, 0.6 * sd, 0.25)], [P(0.66, 1.04 * sd, 0.48), P(0.72, 1.1 * sd, 0.36), P(0.66, 1.02 * sd, 0.26)]], { cap: [true, true], dk: () => -0.42 });
  }
  b.loft('face', m.face, [[P(1.0, 0.2, 0.2), P(1.0, -0.2, 0.2), P(1.18, 0, 0.22)], [P(1.0, 0.42, -0.3), P(1.0, -0.42, -0.3), P(1.62, 0, -0.18)], [P(1.0, 0.36, -0.42), P(1.0, -0.36, -0.42), P(1.4, 0, -0.42)]], { cap: [true, true], dk: () => 0.08 });
  // (the cloth: tight, higher over his brow than at his nape)
  skin(b, 'cloth', m.red, [hr(0.34, 1.02, 1.1, 1.1, 0.24), hr(0.42, 1.16, 1.24, 1.24, 0.24), hr(0.72, 1.14, 1.2, 1.2, 0.18), hr(1.06, 0.86, 0.96, 0.92, 0.1, -0.06), hr(1.26, 0.4, 0.5, 0.44, 0.06, -0.1)], 10);
  {
    const kn = P(-1.24, -0.3, 0.12), lag = o.lag, tau = o.wave * TAU;
    b.ball('cloth', m.red, kn, mul(ff, 2.2), mul(fl, 2.5), mul(fu, 2.2), 3, 6);
    // (two long ends: they hang, are blown the way he does not go, and wave)
    for (const [i, L0, w0, y0] of [[0, 30, 3.3, -0.7], [1, 20, 2.8, 0.9]] as const) {
      const n = 6, step = L0 / n, blow = add(mul(lag, 0.13), add(mul(ff, -0.5), mul(fl, -0.16 + i * 0.3))), flow = clamp(0.3 + len(lag) / 13);
      let p = at3(kn, fl, y0 * 1.2, ff, -1), dn = norm(add(mul(ff, -0.9), [0, 0, (0.3 - i * 0.4) * flow - 0.35 * (1 - flow)]));
      const pts: V3[] = [p], ways: V3[] = [dn];
      for (let k = 1; k <= n; k++) {
        const g = 0.34 + 0.12 * k, wv = Math.sin(tau - k * 0.95 - i * 1.3) * (0.16 + 0.26 * flow) * (k / n);
        dn = norm(add(mul(dn, 1), add(mul([0, 0, -1], g * (1 - 0.78 * flow)), add(mul(blow, 0.42), add(mul(fl, wv * 0.7), [0, 0, wv])))));
        // (never on end: out behind him and down in a bow, as cloth goes)
        { const top = 0.14 - 0.1 * k; if (dn[2] > top) dn = norm([dn[0], dn[1], top]); }
        p = at3(p, dn, step); pts.push(p); ways.push(dn);
      }
      // (a strip folded once along its middle, so that one half is in the light and one is not; its end cut aslant)
      const rows = pts.map((q, k) => {
        const u0 = sq([0, 0, 1], ways[k], fl), c0 = cross(ways[k], u0), tw = 0.42 - i * 0.75 + 0.26 * Math.sin(tau - k * 0.7 - i), a = add(mul(u0, Math.cos(tw)), mul(c0, Math.sin(tw))), h = add(mul(c0, Math.cos(tw)), mul(u0, -Math.sin(tw)));
        const w = w0 * [0.42, 0.72, 0.95, 1.06, 1.08, 1.0, 0.8][k], f = 1.5 + 0.7 * Math.sin(tau - k * 1.1);
        return [at3(q, a, w, ways[k], k === n ? 2.6 : 0), at3(q, h, f * (k ? 1 : 0.4), a, 0.1 * w), at3(q, a, -w, ways[k], k === n ? -2.2 : 0)];
      });
      for (let k = 0; k < n; k++) for (const e of [0, 1]) b.quad(`end${i}`, m.red, rows[k][e], rows[k + 1][e], rows[k + 1][e + 1], rows[k][e + 1], e ? -0.07 : 0.05);
    }
  }
  // (the beard: from ear to ear, broad over his breast, three thick locks; it shakes after him)
  const roar = clamp(o.roar), shake = (k: number): V3 => add(mul(sw, 0.5 * k), mul(fu, -roar * 5.2 * clamp(k * 3))), BR = (z: number, f: number, k: number, w: number, at: number, q: number, L?: Lumps): Row => { const r = hr(z, f, k, w, 0, at, L); return { ...r, c: add(r.c, shake(q)) }; };
  skin(b, 'beard', m.hair, [BR(-0.12, 0.6, 0.1, 1.14, 0, 0), BR(-0.4, 1.02, 0.14, 1.3, 0, 0), BR(-0.95, 1.16, 0.2, 1.4, 0, 0.2, [[24, 22, 0.7], [-24, 22, 0.7]]), BR(-1.5, 1.08, 0.1, 1.24, 0.08, 0.5, [[24, 22, 1.0], [-24, 22, 1.0], [0, 12, -0.8]]), BR(-2.05, 0.92, -0.1, 0.94, 0.16, 0.8, [[0, 14, -1.0]])], 12);
  // (its locks: one long in the middle, one at each side, cut by nobody)
  for (const [i, y, z, w] of [[0, 0.0, -3.5, 2.5], [1, 0.62, -2.9, 2.2], [2, -0.62, -3.0, 2.2]] as const) {
    const Q = (x: number, yy: number, zz: number, r: number, q: number): V3[] => { const c = add(P(x, yy, zz), shake(q)); return [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([j, k]) => at3(c, ff, j * r * 0.85, fl, k * r)); };
    b.loft('beard', m.hair, [Q(0.62, y * 0.8, -1.7, w, 0.7), Q(0.72, y * 0.9, -2.3, w * 0.86, 1), Q(0.7, y * 1.05, z, 0.3, 1.4)], { cap: [true, true], dk: () => [0.03, -0.03, 0.0][i] });
  }
  if (roar > 0.15) {
    const W = 0.62 + 0.12 * roar, z1 = -0.62, z2 = -0.7 - roar * 0.95, M = (x: number, y: number, z: number): V3 => P(x, y, z);
    b.loft('beard', m.bore, [[M(1.0, W, z1), M(1.0, -W, z1), M(0.96, -W * 0.8, z2), M(0.96, W * 0.8, z2)], [M(1.3, W * 0.86, z1), M(1.3, -W * 0.86, z1), M(1.24, -W * 0.66, z2), M(1.24, W * 0.66, z2)]], { cap: [true, true] });
    if (roar > 0.4) b.loft('beard', m.teeth, [[M(1.2, W * 0.6, z1), M(1.2, -W * 0.6, z1), M(1.2, -W * 0.56, z1 - 0.26), M(1.2, W * 0.56, z1 - 0.26)], [M(1.36, W * 0.56, z1), M(1.36, -W * 0.56, z1), M(1.34, -W * 0.5, z1 - 0.26), M(1.34, W * 0.5, z1 - 0.26)]], { cap: [true, true] });
  }
  // (the moustache: two thick wings from under his nose down past the corners of his mouth, the lightest of his hair)
  for (const sd of [1, -1]) {
    const Q = (x: number, y: number, z: number, r: number, t = 1): V3[] => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => at3(P(x, y * sd, z), ff, i * r, fu, j * r * t));
    b.loft('beard', m.tache, [Q(1.2, 0.0, -0.46, 0.9), Q(1.18, 0.42, -0.58, 1.4), Q(1.06, 0.88, -0.86, 1.2), Q(0.96, 1.1, -1.2, 0.35)], { cap: [true, true] });
  }
  if (!o.shut) for (const sd of [1, -1]) { b.dot(P(0.98, 0.7 * sd, 0.03), m.eye, 5, 'face', 0, 0, 4); b.dot(P(1.03, 0.46 * sd, 0.0), m.eye, 0, 'face', 0, 0, 4); }
  else for (const sd of [1, -1]) for (const y of [0.4, 0.62, 0.84]) b.dot(P(1.0, y * sd, 0.0), m.eye, 1, 'face', 0, 0, 4);
  b.ball('face', m.brass, P(-0.1, 1.3 * sideOf(s, fl), -0.5), mul(ff, 1.3), mul(fl, 0.8), mul(fu, 1.4), 3, 6);

  layCfGun(b, m, gun, ember, 'gun', o.hot, worn);
  if (o.keg) layCfBarrel(b, m, o.keg, 'kegheld');
  if (o.rod) { const u = norm(sub(o.rod.b, o.rod.a)), x = sq([1, 0, 0], u, [0, 1, 0]), y = cross(u, x), Q = (k: number, r: number): V3[] => ring(at3((o.rod as { a: V3 }).a, u, k), mul(x, r), mul(y, r), 6); b.loft('rod', m.oak, [Q(0, 1.3), Q(CF_ROD, 1.3)], { cap: [true, true] }); b.loft('rodhead', m.rope, [Q(-0.2, 2.2), Q(0.7, 3.6), Q(4.8, 3.6), Q(5.4, 2)], { cap: [true, true] }); }
  if (o.ball) b.ball('shot', m.iron, o.ball, [5.2, 0, 0], [0, 5.2, 0], [0, 0, 5.2], 6, 10);
  return b;
}
/** (the ring of gold is in his left ear) */
const sideOf = (_s: unknown, _l: V3): number => 1;
void cfIron;

export interface CfFrame { px: Px; drawn: Drawn7; ax: number; ay: number; muzzle: { x: number; y: number }; over: boolean; solid: Solid7 }
/** ALL HIS BREATH: him at ten moments of a loop in which he only stands; given to `paintCf`, a plane is as light as it is in the mean of them, so that it hardly blinks as he breathes
 * (tools: of 100 dots that stay, 2.5 blink; 3.0 without, 2.1 in today's). Not for a run or a blow. */
export const breathOf = (pose: (f: number) => CfPosed, n: number, kegs = 3): Solid7[] => Array.from({ length: 10 }, (_, i) => buildCf(pose((i * n) / 10), kegs));
/** HIM, from one of his eight sides. */
export function paintCf(o: CfPosed, side: CfSide, kegs = 3, rim: string | null = WU_RIM, breath: readonly Solid7[] | null = null, worn?: CfWorn): CfFrame {
  const C = CF_CANVAS, st = turnedStage(stage('front', C.ax, C.ay, C), CF_SPIN[side]), b = buildCf(o, kegs, worn);
  if (breath) b.amid = breath;
  const drawn = paint7(b, st, [], C.w, C.h, rim), m = gunAt(o.gun, CF_GUN.mouth), [mx, my] = st.at(m);
  return { px: drawn.px, drawn, ax: C.ax, ay: C.ay, muzzle: { x: mx, y: my }, over: st.near(m) > st.near(o.s.ribs), solid: b };
}
