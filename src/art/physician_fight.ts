// THE PHYSICIAN'S NEW FIGHT (floor 14; drawn on docs/audit/2026-12-23/physician-fight/fight_drawn.png): his body, cloth and face are his painter's
// (art/physician_anew.ts, _moves.ts); here are HIS NEEDLE, AS LONG AS HE IS, the cask of an arm, the tails of his coat on all fours, the bed on
// wheels, the leeches, and his lists of moves in it. In the game behind PHYSICIAN_FIGHT (godot/scripts/physician_fight.gd), off. Baked by
// tools/physician_fight_bake.ts. What is in the glass is always painted pale (JUICE.pale's own seven tones, nobody else's): the game turns it
// red, green or blue by his list of colours.
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { BRASS, STEEL, lensOf, solidOf, sq, PA_CANVAS } from './physician_anew';
import type { Extra, PaFrame } from './physician_anew';
import { PA_MOVES, REST, beats, f, hangsOf, held, ramp, shiver, standAs } from './physician_anew_moves';
import type { PaMove, Pose } from './physician_anew_moves';
import { stage } from './skin';
import type { PaintView } from './skin';
import { TILE3 } from './new_mobs3';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { Bones, Skeleton, V3 } from './skeleton';

const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
export const JUICE = {
  pale: ramp7('#1c3226', '#2c5a3c', '#4c8a50', '#86bc64', '#c4e486', '#eefab4', '#fffff0'),
  red: ramp7('#3a0614', '#6e0a1c', '#b01a22', '#ec3c2c', '#ff7c4a', '#ffc08a', '#fff0d8'),
  green: ramp7('#06301a', '#0a5a22', '#1c9a2c', '#58dc34', '#a4fa50', '#dcff98', '#fbffe4'),
  blue: ramp7('#100a3c', '#1e1470', '#3426b4', '#5648f0', '#8a80ff', '#c4beff', '#f4f2ff'),
  none: ramp7('#142434', '#22404c', '#386062', '#5c8c80', '#92bca0', '#d0ecc8', '#fbfff0'),
} as const;
type Juice = keyof typeof JUICE;
const LINEN = ramp7('#262440', '#403f5e', '#66667f', '#96969f', '#c4c2bc', '#e8e5d4', '#fffdf0'), IRON = ramp7('#0c1a20', '#14303a', '#1e4a4c', '#2f6a62', '#508c7c', '#88bca0', '#d0ecc8');
const FLESH = ramp7('#2c0a26', '#560f32', '#8c1c34', '#c23636', '#e8664a', '#f8a47c', '#ffe4c8'), WAXY = ramp7('#0b0820', '#15102e', '#211a42', '#33305c', '#4a5c7a', '#7cb09c', '#bce8b8');
const LEECH = ramp7('#0a0614', '#1c0c1e', '#38142c', '#5c1e38', '#8c3448', '#d47a78', '#ffe0d8'), /** Full of what they drank: the hero's own light. */
  FULL = ramp7('#0a0a24', '#10304c', '#14607c', '#1ea0b4', '#4cdce0', '#a8f6f2', '#f0ffff');

/** HIS SYRINGE, as long as he is: `ring` the thumb ring at its end, `w` the way of the quill, `rod` how much of the plunger's rod stands out. */
const ROD = 44, BARREL = 34, NOSE = 5, QUILL = 25;
export interface Syr { ring: V3; w: V3; rod?: number; j?: Juice; fill?: number }
export function syringe(b: Solid7, q: Syr, glow = 1): { mid: V3; tip: V3; ring: V3 } {
  const { ring: o, w } = q, rod = q.rod ?? ROD, j = JUICE[q.j ?? 'pale'], fill = q.fill ?? 0.72, r = sq([0.2, 0.5, 1], w), s = cross(w, r), on = (h: number): V3 => at3(o, w, h);
  const brass = b.stuff({ ramp: BRASS, gain: 1.7, lift: 0.06, gloss: 0.88, shine: 1, bold: 1.4, takes: 0.7 }), grip = b.stuff({ ramp: WAXY, gain: 1.5, lift: 0.1, takes: 1 });
  const glass = b.stuff({ ramp: JUICE.none, gain: 1.5, lift: 0.0, gloss: 0.84, shine: 2 }), hot = b.stuff({ ramp: j, gain: 0.9, lift: 0.22, least: 2, takes: 0, glows: true, gloss: 0.86, shine: 2, paint: (u, v) => (hash(Math.floor(u * 9), Math.floor(v * 7), 3) > 0.8 ? 1 : 0) });
  const quill = b.stuff({ ramp: LINEN, gain: 1.3, lift: 0.2, bold: 2 });
  const cy = (nm: string, m: number, a: number, c: number, ra: number, rc = ra, n = 8): void => b.loft(nm, m, along([{ p: on(a), x: ra, y: ra }, { p: on(c), x: rc, y: rc }], r, n), { cap: [true, true] });
  b.loft('Yring', brass, Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI * 2, c = at3(on(6.5), w, -Math.cos(a) * 6.4, r, Math.sin(a) * 6.4), n = norm(at3(mul(w, -Math.cos(a)), r, Math.sin(a))); return ring(c, mul(n, 1.3), mul(s, 1.3), 5); }));
  cy('Yrod', brass, 12, rod + 2, 1.5, 1.5, 6);
  cy('Ywrap', grip, Math.min(14, rod * 0.3), Math.min(rod - 3, 40), 1.9, 1.9, 6);
  const B0 = rod, B1 = rod + BARREL;
  cy('Ybutt', brass, B0 - 1.5, B0 + 2.5, 8.8, 9.6); b.block('Ybar', brass, on(B0 + 0.5), mul(r, 12), mul(w, 1.3), mul(s, 1.6));
  const f1 = B1 - 1, f0 = f1 - (BARREL - 4) * fill;
  if (fill < 0.96) cy('Yglass', glass, B0 + 2, f0, 8.2);
  if (fill > 0.03) cy('Yhot', hot, f0, f1, 8.4);
  // (a cage of brass round the glass: he strikes with it)
  for (const h of [0.36, 0.7]) cy(`Yband${h}`, brass, B0 + BARREL * h - 0.8, B0 + BARREL * h + 0.8, 9.3);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.6, d = at3(mul(r, Math.cos(a)), s, Math.sin(a)); b.loft(`Ycage${i}`, brass, along([{ p: at3(on(B0 + 2), d, 9.4), x: 0.7, y: 0.7 }, { p: at3(on(B1), d, 9.2), x: 0.7, y: 0.7 }], d, 4), { cap: [true, true] }); }
  cy('Ynose', brass, B1 - 1, B1 + 2, 9.6, 8.6); cy('Ymouth', brass, B1 + 2, B1 + NOSE + 1, 3.6, 2.2);
  const Q0 = B1 + NOSE;
  b.loft('Yquill', quill, along([{ p: on(Q0), x: 1.35, y: 1.35 }, { p: on(Q0 + QUILL * 0.7), x: 1.05, y: 1.05 }, { p: on(Q0 + QUILL), x: 0.12, y: 0.12 }], r, 5, 45), { cap: [true, true] });
  b.fire = j;
  if (glow > 0 && fill > 0.05) b.glows.push({ a: on(f0 + 3), b: on(f1), r: 20 * glow + 10, k: 0.95 * glow });
  return { mid: on((f0 + f1) / 2), tip: on(Q0 + QUILL), ring: on(3) };
}

// --- A BED ON WHEELS: its middle at `c`, its head the way he pushes it (+x) ---
export interface Bed { sheet: 'none' | 'made' | 'lies' | 'beak' | 'flat'; straps?: boolean; cut?: boolean }
export const BED = { half: 38, wide: 15, top: 25 } as const;
export function bed(b: Solid7, c: V3, q: Bed): void {
  const iron = b.stuff({ ramp: IRON, gain: 1.6, lift: 0.08, gloss: 0.86, shine: 1, edge: true, takes: 0.9 }), lin = b.stuff({ ramp: LINEN, gain: 1.4, lift: 0.02, least: 1, whole: 3, takes: 0.8 }), dark = b.stuff({ ramp: WAXY, gain: 1.3, lift: 0.12, takes: 0.7 });
  const P = (x: number, y: number, z: number): V3 => add(c, [x, y, z]), bar = (nm: string, a: V3, e: V3, w: number): void => b.loft(nm, iron, along([{ p: a, x: w, y: w }, { p: e, x: w, y: w }], [0.3, 0.7, 0.6], 5), { cap: [true, true] });
  const { half: H, wide: W, top: T } = BED;
  for (const y of [-W, W]) bar(`Brail${y}`, P(-H, y, T - 6), P(H, y, T - 6), 1.5);
  for (const [x, h] of [[-H, 15], [H, 24]] as const) {
    for (const y of [-W, W]) bar(`Bpost${x}${y}`, P(x, y, 5), P(x, y, T + h - 4), 1.5);
    b.loft(`Barch${x}`, iron, along(Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (i / 6); return { p: P(x, -Math.cos(a) * W, T + h - 4 + Math.sin(a) * 4), x: 1.4, y: 1.4 }; }), [1, 0, 0], 5), { cap: [true, true] });
    for (const y of [-7, 0, 7]) bar(`Brung${x}${y}`, P(x, y, T - 4), P(x, y, T + h - 1), 0.9);
    for (const y of [-W, W]) { b.loft(`Bwheel${x}${y}`, iron, [ring(P(x, y - 1.2, 4), [4.4, 0, 0], [0, 0, 4.4], 10), ring(P(x, y + 1.2, 4), [4.4, 0, 0], [0, 0, 4.4], 10)], { cap: [true, true] }); b.block(`Bhub${x}${y}`, dark, P(x, y - Math.sign(-y) * 1.5, 4), [1.4, 0, 0], [0, 0.5, 0], [0, 0, 1.4]); }
  }
  b.block('Bmat', lin, P(0, 0, T - 3), [H - 1.5, 0, 0], [0, W - 0.5, 0], [0, 0, 4], -0.1);
  b.ball('Bpillow', lin, P(H - 9, 0, T + 3), [7.5, 0, 0], [0, 11, 0], [0, 0, 3.2], 4, 8, 0.05);
  if (q.sheet === 'none') return;
  // (the sheet: how high it lies along his length, and how broad what is under it is)
  const x0 = -H + 1, x1 = q.sheet !== 'flat' ? H - 18 : H - 2, N = 21, M = 13;
  const over = (x: number, v: number): number => {
    const g = (m: number, s: number): number => Math.exp(-(((x - m) / s) ** 2));
    const body = q.sheet === 'made' || q.sheet === 'flat' ? 0 : 9 * Math.max(g(-26, 7) * 1.05, g(-14, 12) * 0.6, g(4, 12) * 0.85, g(16, 8) * 0.95);
    const w = Math.max(0, 1 - Math.abs(v / 0.62) ** 2.6), head = 0;
    return Math.max(body * w, head);
  };
  const rows = Array.from({ length: N }, (_, i) => { const x = x0 + (x1 - x0) * (i / (N - 1)); return Array.from({ length: M }, (_, j) => { const v = (j / (M - 1)) * 2 - 1, a = Math.abs(v), side = a > 0.74; const y = Math.sign(v) * (side ? W + 1.2 + 0.8 * Math.sin(i * 1.7) : (a / 0.74) * W); const z = side ? T + 1 - ((a - 0.74) / 0.26) * (13 + 3 * Math.sin(i * 0.9 + (v > 0 ? 2 : 0))) : T + 2 + over(x, a / 0.74); return P(x, y, z); }); });
  b.loft('Bsheet', lin, rows, { open: true, dk: (i, j) => (j <= 1 || j >= M - 2 ? 0.09 * Math.sin(i * 1.7 + (j > 6 ? 2 : 0)) : q.sheet === 'flat' && (i === 6 || i === 13) ? -0.1 : 0) });
  const lea = b.stuff({ ramp: ramp7('#180c1e', '#2e1826', '#4c2a30', '#70443c', '#986850', '#c89a74', '#f2d8ac'), gain: 1.2, lift: 0 });
  if (q.straps) for (const x of [-14, 4]) { const pt = (v: number): V3 => P(x, v * W * 1.09, T + 3.2 + over(x, v)); const vs = q.cut ? [-1, -0.7, -0.45] : [-1, -0.6, -0.3, 0, 0.3, 0.6, 1]; b.loft(`Bstrap${x}`, lea, vs.map((v) => [add(pt(v), [-2, 0, 0]), add(pt(v), [2, 0, 0])]), { open: true, back: lea }); }
}

/** His arm swollen to a club: the sleeve burst, the fist as big as a cask. */
export function club(b: Solid7, fr: PaFrame, keys: Record<string, V3>): void {
  const s = fr.s, m = b.stuff({ ramp: FLESH, gain: 1.6, lift: 0.1, gloss: 0.9, shine: 1, edge: true, takes: 0.4, paint: (u, v) => (Math.abs(((v * 5 + 0.5 * Math.sin(u * 9)) % 1) - 0.5) < 0.05 ? 1 : 0) }), rag = b.stuff({ ramp: WAXY, gain: 1.5, lift: 0.02, gloss: 0.9, shine: 1 });
  const ud = norm(sub(s.elbowR, s.shoulderR)), fd = norm(sub(s.handR, s.elbowR)), up = sq([0, 0, 1], fd), sd = cross(fd, up), fist = at3(s.handR, fd, 9);
  b.loft('Cup', m, along([{ p: at3(s.shoulderR, ud, -3), x: 7, y: 7 }, { p: lerp3(s.shoulderR, s.elbowR, 0.45), x: 9.5, y: 9 }, { p: s.elbowR, x: 8, y: 8 }, { p: lerp3(s.elbowR, s.handR, 0.45), x: 12, y: 11.5 }, { p: at3(s.handR, fd, -1), x: 9, y: 9 }], up, 9), { cap: [true, true] });
  b.loft('Cfist', m, [[-2, 9, 9.5], [4, 12.5, 14], [13, 13, 14.5], [19, 10, 12]].map(([h, a, c]) => ring(at3(s.handR, fd, h), mul(up, a), mul(sd, c), 9)), { cap: [true, true], dk: (i, j) => (j % 2 ? -0.05 : 0.05) - (i === 1 ? 0.04 : 0) });
  for (let i = 0; i < 4; i++) b.ball(`Cknuck${i}`, m, at3(at3(s.handR, fd, 18.5), sd, (i - 1.5) * 6, up, 3), mul(fd, 4), mul(sd, 3.4), mul(up, 6), 4, 6);
  b.loft('Cthumb', m, along([{ p: at3(at3(s.handR, fd, 4), up, 11, sd, 6), x: 4, y: 4 }, { p: at3(at3(s.handR, fd, 14), up, 14, sd, 1), x: 3.4, y: 3.4 }], sd, 6), { cap: [true, true] });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, d = at3(mul(up, Math.cos(a)), sd, Math.sin(a)), c = at3(s.shoulderR, ud, 5), e = cross(ud, d); b.tri('Crag', rag, at3(at3(c, d, 9), e, 4), at3(at3(c, d, 9), e, -4), at3(at3(c, ud, 10 + 4 * hash(i, 1, 2)), d, 13), 0, rag); }
  b.fire = JUICE.red; b.glows.push({ a: s.shoulderR, b: fist, r: 12, k: 0.4 }); keys.fist = at3(s.handR, fd, 14);
}
/** The coat split over his back: two tails of it flying from his hips. */
export function tails(b: Solid7, fr: PaFrame): void {
  const m = b.stuff({ ramp: WAXY, gain: 1.6, lift: 0.02, gloss: 0.9, shine: 1 }), l = b.stuff({ ramp: ramp7('#08161c', '#0c2428', '#123a38', '#1c5648', '#30785a', '#5aa272', '#a6d696'), gain: 1.3 }), s = fr.s;
  for (const S of [1, -1]) { const rows = Array.from({ length: 8 }, (_, i) => { const u = i / 7, c = add(s.pelvis, [-3 - 40 * u, S * (4 + 9 * u), 5 + 9 * Math.sin(u * 4.4 + S * 0.5) * u + 3 * u]), w = 6.4 * (1 - 0.5 * u); return [-1, -0.33, 0.33, 1].map((k, j) => add(c, [i === 7 && j % 2 ? 5 : 0, k * w, -Math.abs(k) * 4 * (1 - u) + (j % 2 ? 1 : 0)] as V3)); }); b.loft(`tail${S}`, m, rows, { open: true, back: l, dk: (_i, j) => (j === 1 ? 0.08 : -0.06) }); }
}
/** A leech from `a`, `L` long, `fat` thick, humped by `hump`. */
export function leech(b: Solid7, a: V3, L: number, fat: number, hump: number, full: boolean): void {
  const m = b.stuff({ ramp: full ? FULL : LEECH, gain: 1.2, lift: full ? -0.06 : -0.14, gloss: 0.93, shine: 2, takes: 0.4 });
  const pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8, r = fat * (0.28 + 0.72 * Math.sin(Math.PI * (0.12 + 0.8 * u ** 0.8)) ** 0.8) * (i % 2 ? 0.9 : 1.06); return { p: [a[0] + L * (u - 0.5), a[1] + 3 * Math.sin(u * 5), Math.max(r * 0.8, a[2] + r * 0.8 + hump * Math.sin(Math.PI * u) ** 2)] as V3, x: r * 0.85, y: r }; });
  b.loft('Lbody', m, along(pts, [0, 0, 1], 9), { cap: [true, true] });
  const mouth = b.stuff({ ramp: FULL, gain: 1, lift: 0.3 }), e = pts[8]; b.loft('Lmouth', mouth, [ring(add(e.p, [1.5, 0, 0]), [0, 0, e.x * 1.3], [0, e.y * 1.3, 0], 8), ring(add(e.p, [3, 0, 0]), [0, 0, e.x * 0.9], [0, e.y * 0.9, 0], 8)], { cap: [true, true] });
}
export function jar(b: Solid7, h: V3, u: V3, tilt: V3): V3 {
  const z = norm(add(u, tilt)), x = sq([1, 0, 0], z), y = cross(z, x), gl = b.stuff({ ramp: JUICE.pale, gain: 1.1, lift: 0.1, gloss: 0.84, shine: 2, takes: 0, glows: true, paint: (p, q) => (hash(Math.floor(p * 5), Math.floor(q * 6), 12) > 0.66 ? -3 : 0) }), br = b.stuff({ ramp: BRASS, gain: 1.6, lift: 0.1, gloss: 0.88, shine: 1 });
  const R = (o: number, r: number): V3[] => ring(at3(h, z, o), mul(x, r), mul(y, r), 10);
  b.loft('Jglass', gl, [R(-9, 7), R(-7, 9), R(6, 9), R(9, 6.5)], { cap: [true, false] }); b.loft('Jrim', br, [R(9, 7), R(11, 7.4)], {}); b.loft('Jfoot', br, [R(-10.5, 8), R(-8.5, 8.4)], { cap: [true, true] });
  b.fire = JUICE.pale; b.glows.push({ a: h, b: at3(h, z, 8), r: 22, k: 0.8 }); return at3(h, z, 12);
}

// --- HIS LISTS ----------------------------------------------------------------------------------------------------------------------------------
/** How his needle is held at a moment: by the right hand so far from its ring (and the left); by the left; stood on the boards; slung on his back; a rat's tail. */
type Hold = { by: 'right'; grip: number; left?: number } | { by: 'left'; grip: number } | { by: 'stood'; ring: V3; w: V3; grip: number; rod?: number } | { by: 'back' } | { by: 'none' };
export interface PfMove { long: number; fps: number; n: number; loop?: boolean; pose: (t: number) => Pose; hold: (t: number) => Hold; fill?: (t: number) => number; club?: boolean; tails?: boolean; jar?: (t: number) => boolean; fan?: boolean; knife?: boolean; say?: (t: number) => Partial<Extra>; go?: number }
const P0: Partial<Pose> = { cp: 0 };
const D = Math.PI / 180, UP: V3 = [0, 0, 1];
const lean = (x: number, y: number): V3 => norm([x, y, 1]);
/** Standing: its ring on the boards at his right, the glass over his shoulder's height, a little away from his face. */
const STAFF = { ring: [17, -17, 1] as V3, w: lean(0.1, -0.1), grip: 41 };
const STOOD: Partial<Pose> = { ...P0, lhx: 11, lhy: 13, lhz: -23, wL: 0, wR: 0, ft: -10, eyes: 1 };
const stood = (): Hold => ({ by: 'stood', ...STAFF });
const on = (b: Partial<Pose>) => (p: Partial<Pose>): Pose => ({ ...REST, ...STOOD, ...b, ...p });
const S0 = on({});
const EASEJ = (u: number): number => 1 - (1 - Math.max(0, Math.min(1, u))) ** 5;

// (his walk: a heron's: long, slow, high; the head stays and is thrown on; the needle over his shoulder)
export const STRIDE = 1.45;
function wade(u0: number): { x: number; z: number; p: number } {
  const u = ((u0 % 1) + 1) % 1, ST = 0.6, far = STRIDE * TILE3 * ST, mix = (a: number, b: number, k: number): number => a + (b - a) * k, sm = (k: number): number => { const v = Math.max(0, Math.min(1, k)); return v * v * (3 - 2 * v); };
  if (u < ST) { const p = u > ST - 0.1 ? 26 * ((u - ST + 0.1) / 0.1) : 0; return { x: far * (0.5 - u / ST), z: p * 0.13, p }; }
  const k = (u - ST) / (1 - ST), x = k < 0.45 ? mix(-0.5, 0.3, sm(k / 0.45)) : mix(0.3, 0.5, sm((k - 0.45) / 0.55)), z = k < 0.4 ? Math.max(3.4, 22 * sm(k / 0.4)) : 22 * (1 - sm((k - 0.4) / 0.6));
  return { x: x * far, z, p: k < 0.6 ? 26 + 14 * sm(k / 0.4) : 40 * (1 - sm((k - 0.6) / 0.35)) };
}
const strideOf = (u: number, more: Partial<Pose>): Pose => {
  const L = wade(u), R = wade(u + 0.5), a = u * Math.PI * 2, w = (u * 2 + 0.12) % 1, hold = w < 0.72 ? 0.5 - w / 0.72 : -0.5 + EASEJ((w - 0.72) / 0.28);
  return S0({ px: 0, py: 1.2 * Math.sin(a - 0.5), pz: -3.4 + 0.9 * Math.sin(a * 2 + 0.6), roll: -1.4 * Math.sin(a - 0.5), pitch: 11, bend: 22, yaw: 2 * Math.cos(a), twist: -2 * Math.cos(a), hw: 1, hx: 30 + 9 * hold, hy: 0, hz: 85, ft: -8, fu: -5, lfx: L.x, lfz: L.z, lfp: L.p, rfx: R.x, rfz: R.z, rfp: R.p, lk: 8, rk: -8, lft: 6, rft: -6, lhx: 9, lhy: 10, lhz: -23, ...more });
};
/** Over the shoulder. */
const SLOPED: Partial<Pose> = { ca: 176, ce: 34, rhx: 14, rhy: 1, rhz: -8, ro: 0.8, ru: -0.7, rb: 0.2 };
// THE RAP
const REARED: Partial<Pose> = { ...pick('attack', f(20)), cp: 0 }, DOWN: Partial<Pose> = { ...pick('attack', f(28)), cp: 0, ca: 2, ce: -20, rhx: 23, rhz: -20 };
const LOWER: Partial<Pose> = { ...pick('attack', f(31)), cp: 0, ca: 0, ce: -15, rhx: 23, rhz: -22 };
function pick(m: string, t: number): Pose { return PA_MOVES[m].pose(t); }
export const RAP = { taps: [0.13, 0.31], hit: 1.0, long: 1.6 } as const;
const TAP = (z: number): Partial<Pose> => ({ px: 2, pz: -4 - z * 0.1, pitch: 10, bend: 24, fr: 26, fu: -2, rhx: 24, rhy: -6, rhz: -16 + z, ca: 10, ce: 84, lhx: 20, lhy: 8, lhz: -20 + z });
// THE NEEDLE
export const NEEDLE = { plant: 0.35, full: 1.55, in: 1.8, long: 2.1 } as const;
const NROD = 16;
const LEANT: Partial<Pose> = { px: 2, pz: -9, pitch: 8, bend: 4, twist: -14, yaw: -6, fu: 24, ft: 0, nx: 5, nz: 16, lhx: 27, lhy: 4, lhz: -7, lo: 0.9, lu: -0.5, lb: 0, rhx: 22, rhy: 6, rhz: -20, lfx: 24, lfy: 4, rfx: -24, rfp: 22, rfz: 3, wL: 0.4, wR: 0.6, eyes: 2 };
const SUNK: Partial<Pose> = { ...LEANT, px: 5, pz: -13, pitch: 2, bend: -8, fu: 44, wL: 0.8, wR: 1 };
const needleHold = (t: number): Hold => { const q = standAs({ ...REST, ...LEANT, cp: 0 } as Pose), tip = add(lerp3(q.s.elbowL, q.s.handL, 0.4), [0, 0, 1]), L = NROD + BARREL + NOSE + QUILL - 4 + (t < NEEDLE.full ? 7 : 0), hz = tip[2] - 1, base: V3 = [tip[0] + Math.sqrt(L * L - hz * hz - 9), tip[1] - 3, 1]; return { by: 'stood', ring: base, w: norm(sub(tip, base)), grip: NROD * 0.55, rod: NROD }; };
// THE FLING, THE BED, THE OPERATION, HIS LAST
export const FLING = { hit: 0.66, long: 1.2 } as const;
const PUSH: Partial<Pose> = { px: 0, pz: -11, yaw: 0, pitch: 34, bend: 16, twist: 0, nx: 16, nz: 9, fu: 0, ft: 0, lhx: 27, lhy: 0, lhz: -8, rhx: 27, rhy: 0, rhz: -8, lo: 0.8, lu: -0.5, lb: 0, ro: 0.8, ru: -0.5, rb: 0, wL: 0.45, wR: 0.5, eyes: 2 };
export const OPER = { hit: f(42), work: 1.6, round: 0.6, long: 2.2 } as const;
/** Over the bed, as his page has him: the long knife straight up in his left, the fan of steel out over the sheet in his right; and the other way about. */
const STEEL_UP: Partial<Pose> = {
  px: 2, pz: -9, py: 0, yaw: 10, pitch: 18, bend: 14, twist: 18, side: -3, nx: 17, ny: -2, nz: 7, ft: 0, fu: -2, fr: 0, rhx: 26, rhy: 2, rhz: -6, ro: 0.6, ru: 0.4, rb: 0, cp: 0, ca: 14, ce: -18,
  lhx: -5, lhy: 17, lhz: 39, lo: 1, lu: 0.5, lb: 0, over: 0, lfx: 22, lfz: 0, lfp: 0, rfx: -26, rfz: 3, rfp: 22, rft: -24, wL: 1, wR: 1, eyes: 2, flare: 0, fan: 1,
};
const STEEL_IN: Partial<Pose> = {
  ...STEEL_UP, px: 8, pz: -16, yaw: 14, pitch: 32, bend: 30, twist: 30, nz: 5, fu: -10, rhx: 2, rhy: -14, rhz: 22, ro: 1, ru: 0.7, rb: 0.2, ca: -14, ce: 128, lhx: 30, lhy: 12, lhz: -9, lo: 0.7, lu: 0, lb: 0,
};
/** The long knife in his left hand: up when that is up, down into the bed when it is down. */
function knife(b: Solid7, s: Skeleton, p: Pose, L = 37): void {
  const u = Math.max(0, Math.min(1, (p.lhz + 10) / 44)), a = ((-58 + 146 * u) * Math.PI) / 180, w = norm([Math.cos(a), 0.1, Math.sin(a)]), o = sq([Math.sin(a), 0, -Math.cos(a)], w), n = cross(w, o), c = s.handL;
  const steel = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.22, least: 2, gloss: 0.8, shine: 1, bold: 2.4 }), brass = b.stuff({ ramp: BRASS, gain: 1.7, lift: 0.04, gloss: 0.9, shine: 1, bold: 1.5 });
  const P = (h: number, x: number, t = 0): V3 => add(add(add(c, mul(w, h)), mul(o, x)), mul(n, t));
  b.loft('kniveh', brass, [-6, 0, 7].map((h) => [P(h, -1.3), P(h, 0, 1.3), P(h, 1.3), P(h, 0, -1.3)]), { cap: [true, true] });
  b.loft('kniveg', brass, [6.6, 8].map((h) => [P(h, -3.4), P(h, 0, 1.5), P(h, 3.4), P(h, 0, -1.5)]), { cap: [true, true] });
  b.loft('kniveb', steel, ([[8, -1.6, 2.6], [L * 0.55, -1.6, 4.2], [L * 0.85, -1.6, 3.4], [L, -1.4, -0.9]] as const).map(([h, x0, x1]) => [P(h, x0), P(h, (x0 + x1) / 2, 0.8), P(h, x1), P(h, (x0 + x1) / 2, -0.8)]), { cap: [true, true] });
}
const RAT = { px: 0, pz: -25, py: 0, yaw: 0, pitch: 100, bend: 20, twist: 0, side: 0, nx: 22, ny: 0, nz: 1, ft: 0, fu: 2, fr: 0, lhx: 21, lhy: 5, lhz: -11, lo: 0.35, lu: 1, lb: 0.2, rhx: 8, rhy: -9, rhz: -12, ro: 0.45, ru: 1, rb: 0.4, lfx: 10, lfy: 10, lfz: 0, lfp: 10, rfx: -34, rfy: -8, rfz: 2, rfp: 40, rft: -10, lft: 10, lk: 40, rk: -30, wL: 0, wR: 0, eyes: 2 };
const ratRun = (u: number): Pose => { const a = u * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); return { ...REST, ...RAT, pz: -25 + 3 * c, pitch: 100 - 7 * c, bend: 20 + 8 * c, lhx: 21 + 9 * s, lhz: -11 + 5 * Math.max(0, c), rhx: 8 + 9 * Math.sin(a + 0.8), rhz: -12 + 5 * Math.max(0, Math.cos(a + 0.8)), lfx: -10 - 24 * s, lfz: 9 * Math.max(0, -c), lfp: 20 - 20 * s, rfx: -14 - 24 * Math.sin(a + 0.7), rfz: 9 * Math.max(0, -Math.cos(a + 0.7)), rfp: 22 - 20 * Math.sin(a + 0.7) } as Pose; };
const clubBase: Partial<Pose> = { ...STOOD, rhx: 10, rhy: -13, rhz: -22, ro: 1, ru: 0, rb: 0.2, ca: -10, ce: -78, lhx: 20, lhy: 12, lhz: -14, sa: 60, se: 86, roll: 7, side: 6, pitch: 12, eyes: 2 };
const breathe = (t: number, long: number): Partial<Pose> => { const b = Math.sin((t / long) * Math.PI * 2); return { pz: REST.pz + 0.7 * b, bend: REST.bend - 1.2 * b, lhz: -23 + 0.6 * b }; };
export const PF_MOVES: Readonly<Record<string, PfMove>> = {
  // (he listens: once in the round his head tips over sideways, stays, and jerks up again)
  idle: { long: 2, fps: 8, n: 16, loop: true, pose: (t) => { const tip = EASEJ((t - 0.75) / 0.16) * (1 - EASEJ((t - 1.6) / 0.16)); return S0({ ...breathe(t, 2), hw: 1, hx: 26, hy: -1 - tip, hz: 88 - tip, fr: 34 * tip, fu: -4 - 4 * tip, ...SLOPED, rhz: -8 + 0.5 * Math.sin(t * Math.PI) }); }, hold: () => ({ by: 'right', grip: 20 }) },
  walk: { long: 1.5, fps: 12, n: 18, loop: true, go: STRIDE, pose: (t) => strideOf(t / 1.5, SLOPED), hold: () => ({ by: 'right', grip: 20 }) },
  reel: { long: 0.4, fps: 20, n: 8, pose: beats(0.4, [[f(2), { ...pick('reel', f(2)), cp: 0, ca: 176, ce: 60 }, 'lin'], [f(5), { ...pick('reel', f(5)), cp: 0, ca: 176, ce: 52 }, 'out'], [f(9), { ...pick('reel', f(9)), ...SLOPED }]], {}, { start: { ...STOOD, ...SLOPED }, end: { ...STOOD, ...SLOPED } }), hold: () => ({ by: 'right', grip: 20 }) },
  rap: { long: RAP.long, fps: 20, n: 33, pose: beats(RAP.long, [[0.05, TAP(7), 'out'], [RAP.taps[0], TAP(0), 'in'], [0.22, TAP(6), 'out'], [RAP.taps[1], TAP(0), 'in'], [0.62, REARED], [0.88, { ...REARED, px: -13, bend: -24, ce: 158 }, 'lin'], [0.94, { ...DOWN, px: 2, pz: -9, pitch: 16, bend: 6, twist: -8, rhx: 8, rhz: 22, ce: 98, rfp: 20, wL: 0.7, wR: 0.95 }, 'lin'], [RAP.hit, DOWN, 'lin'], [1.1, LOWER, 'out'], [1.3, { ...LOWER, wL: 0.3, wR: 0.3 }], [1.48, { ...SLOPED, px: 1, pz: -5, pitch: 14, bend: 24, ce: 60, rhx: 16, lhx: 10, lhz: -20, wL: 0, wR: 0, lfx: 10, rfx: -6, rfz: 0, rfp: 0 }]], { rhz: (t) => shiver(t, 0.7, 2) * held(0.62, 0.88)(t), ce: (t) => shiver(t, 1.6, 1) * held(0.62, 0.88)(t) }, { start: { ...STOOD, ...TAP(4) }, end: { ...STOOD, ...SLOPED } }), hold: (t) => ({ by: 'right', grip: t < 0.45 ? 36 : t > 1.4 ? 20 : 28, ...(t < 1.4 ? { left: t < 0.45 ? 20 : 9 } : {}) }) },
  lens: { long: 22 / 12, fps: 12, n: 22, pose: (t) => { const k = ramp(t, 0.05, 0.42) * (1 - ramp(t, 1.5, 1.8)), L = pick('diagnose', f(24 + 40 * Math.max(0, Math.min(1, (t - 0.5) / 1)))), o = S0({}), out = { ...o } as Record<string, number>; for (const n of Object.keys(o)) out[n] = (o as unknown as Record<string, number>)[n] * (1 - k) + (L as unknown as Record<string, number>)[n] * k; return { ...(out as unknown as Pose), cp: 0, wL: 0.1 * k, wR: 0, fr: 0, ca: 180, ce: 66, rhx: 4, rhy: -14, rhz: -16 }; }, say: (t) => ({ lens: t > 0.2 && t < 1.62, syrOn: false, lid: 1, flare: t > 0.45 && t < 1.5 ? 0.6 : 0 }), hold: () => ({ by: 'right', grip: 40 }) },
  needle: { long: NEEDLE.long, fps: 12, n: 26, pose: beats(NEEDLE.long, [[NEEDLE.plant, LEANT], [NEEDLE.full, { ...LEANT, pz: -10, fu: 30 }, 'lin'], [1.64, SUNK, 'out'], [NEEDLE.in, SUNK, 'lin'], [2.0, { ...LEANT, pz: -5, fu: 0, wL: 0.2, wR: 0.2 }]], { lhz: (t) => shiver(t, 0.7, 2) * held(1.62, NEEDLE.in)(t) }, { start: STOOD, end: STOOD }), hold: needleHold, fill: (t) => (t < NEEDLE.plant ? 0.04 : t < NEEDLE.full ? 0.04 + 0.92 * ((t - NEEDLE.plant) / (NEEDLE.full - NEEDLE.plant)) : 0.96 - 0.9 * ramp(t, 1.62, NEEDLE.in)) },
  clubidle: { long: 1, fps: 8, n: 8, loop: true, club: true, pose: (t) => ({ ...S0(clubBase), ...{ pz: -3 + 0.9 * Math.sin(t * Math.PI * 2), rhz: -22 + 1.2 * Math.sin(t * Math.PI * 2) } }), hold: () => ({ by: 'left', grip: 38 }), fill: () => 0.1 },
  clubwalk: { long: 1.2, fps: 12, n: 14, loop: true, club: true, go: STRIDE, pose: (t) => { const u = t / (14 / 12), p = strideOf(u, { ...clubBase, fr: 0 }); return { ...p, roll: 8 + 3 * Math.sin(u * Math.PI * 2), rhx: 8 + 7 * Math.sin(u * Math.PI * 2) }; }, hold: () => ({ by: 'left', grip: 38 }), fill: () => 0.1 },
  clubhit: { long: 1.35, fps: 20, n: 27, club: true, pose: beats(1.35, [[0.14, { px: 2, pz: -9, pitch: 16, bend: 30 }], [0.42, { ...REARED, ce: 120, sa: 60, se: 80 }], [0.62, { ...REARED, ce: 124, px: -13, bend: -25, sa: 60, se: 80 }, 'lin'], [0.7, { ...DOWN, px: 2, pz: -9, pitch: 16, bend: 6, twist: -8, rhx: 14, rhz: 22, rfp: 20, sa: 150, se: 50 }, 'lin'], [0.75, { ...DOWN, rhx: 25, rhy: -3, rhz: -18, ru: 0.2, ce: -40, ca: 0, sa: 165, se: 40 }, 'lin'], [0.84, { ...LOWER, rhx: 25, rhy: -3, rhz: -20, ru: 0.2, ce: -40, ca: 0, sa: 165, se: 36 }, 'out'], [1.05, { ...LOWER, rhx: 25, rhz: -20, ce: -40, sa: 160, se: 40, wL: 0.3, wR: 0.3 }]], {}, { start: { ...STOOD, ...clubBase }, end: { ...STOOD, ...clubBase } }), hold: () => ({ by: 'left', grip: 34 }), fill: () => 0.1 },
  ratrun: { long: 0.5, fps: 16, n: 8, loop: true, tails: true, go: 1.6, pose: (t) => ratRun(t / 0.5), hold: () => ({ by: 'none' }) },
  ratidle: { long: 0.75, fps: 8, n: 6, loop: true, tails: true, pose: (t) => ({ ...REST, ...RAT, bend: 20 + 2 * Math.sin((t / 0.75) * Math.PI * 2), fr: t > 0.35 ? 24 : 0, ft: t > 0.35 ? 12 : -8 }) as Pose, hold: () => ({ by: 'none' }) },
  sleep: { long: 2, fps: 6, n: 12, loop: true, pose: (t) => { const b = Math.sin((t / 2) * Math.PI * 2); return S0({ lfx: 20, lfz: 32, lfp: 50, py: -5, pz: 0.6 + 1.2 * b, nx: 13, ny: -3, nz: 2 + 1.4 * b, fu: -50, ft: -10, fr: 12 + 3 * b, bend: 31 - 2.4 * b, side: 2, eyes: 0, lhx: 8, lhy: 12, lhz: -24 }); }, hold: stood, fill: () => 0.2 },
  fling: { long: FLING.long, fps: 15, n: 19, pose: beats(FLING.long, [[0.2, { ...SLOPED, lhx: 4, lhy: -4, lhz: -14, bend: 28 }], [0.46, { ...REARED, ...SLOPED, px: -11, twist: -30, lhx: -16, lhy: 16, lhz: 22, ca: 176, ce: 20, lfz: 18, wL: 0.8, wR: 0.5 }], [0.58, { ...REARED, ...SLOPED, px: -12, twist: -34, lhx: -17, lhy: 16, lhz: 24, lfz: 20, wL: 0.8, wR: 0.5 }, 'lin'], [FLING.hit, { ...pick('operate', f(42)), ...SLOPED, cp: 0, ca: 170, ce: 34, rhx: -8, rhy: -14, rhz: -4, ro: 1, ru: 0, lhx: 28, lhy: 8, lhz: 6, lo: 1, lu: 0.2, lb: 0, over: 0, fan: 0, flare: 0 }, 'lin'], [0.85, { ...pick('operate', f(46)), ...SLOPED, cp: 0, ca: 170, ce: 34, rhx: -8, rhy: -14, rhz: -4, ro: 1, ru: 0, lhx: 24, lhy: 0, lhz: -6, lo: 1, lu: 0.2, lb: 0, over: 0, fan: 0, flare: 0, wL: 0.4, wR: 0.4 }, 'out'], [1.05, { ...SLOPED, px: 2, pz: -5, pitch: 14, bend: 24, twist: 4, lfx: 10, rfx: -6, rfz: 0, rfp: 0, wL: 0.05, wR: 0.05 }]], {}, { start: { ...STOOD, ...SLOPED }, end: { ...STOOD, ...SLOPED } }), hold: () => ({ by: 'right', grip: 24 }), jar: (t) => t > 0.16 && t < FLING.hit + 0.3 },
  push: { long: 0.6, fps: 14, n: 8, loop: true, go: 2.4, pose: (t) => { const u = t / (8 / 14), a = u * Math.PI * 2, leg = (q: number): { x: number; z: number; p: number } => { const s = Math.sin(q), c = Math.cos(q); return { x: 30 * s - 6, z: 15 * Math.max(0, c) + (s < -0.6 ? 6 : 0), p: s < 0 ? 44 * -s : -10 * s }; }, L = leg(a), R = leg(a + Math.PI); return S0({ ...PUSH, pz: -11 + 2 * Math.cos(a * 2), lfx: L.x, lfz: L.z, lfp: L.p, rfx: R.x, rfz: R.z, rfp: R.p }); }, hold: () => ({ by: 'none' }) },
  // (as his page has it: he stands clear at the bed's foot, both wings of his coat thrown wide open, the long knife high over his hat; down with it into the
  // bed; then, over an empty one, he works on: the knife up as high again, and down, round and round from `work`, his wings open all the while)
  op: { long: OPER.long, fps: 15, n: 33, fan: true, knife: true, pose: beats(OPER.long, [
    [0.14, { ...S0(PUSH), pz: -4, pitch: 14, wL: 0.6, wR: 0.6, fan: 0.4, lhx: 14, lhy: 18, lhz: 12 }], [0.4, STEEL_UP], [1.2, { ...STEEL_UP, px: -3, pz: -6, pitch: 12, bend: 8, lhx: -8, lhz: 41 }, 'lin'],
    [1.31, { ...STEEL_UP, px: 5, pz: -12, pitch: 26, bend: 22, lhx: 14, lhy: 15, lhz: 26 }, 'lin'], [OPER.hit, STEEL_IN, 'lin'], [OPER.work, { ...STEEL_IN, pz: -18, bend: 34 }, 'out'],
    [1.82, STEEL_UP], [1.92, { ...STEEL_UP, px: -2, bend: 10 }, 'lin'], [2.02, STEEL_IN, 'lin'], [OPER.long, { ...STEEL_IN, pz: -18, bend: 34 }, 'out'],
  ], { lhz: (t) => shiver(t, 0.9, 5) * held(0.4, 1.2)(t), wL: (t) => -0.12 * held(0.4, 1.2)(t) * (0.5 + 0.5 * Math.sin(t * 16)) }, { start: S0(PUSH) }), say: () => ({ lens: false, syrOn: false, flare: 0 }), hold: () => ({ by: 'none' }) },
  // HIS LAST: he hauls off, and it does not come down (from 0.8 s round and round); then he is drawn back by it, off his feet (from 1.2 s)
  die: { long: 2, fps: 15, n: 30, pose: beats(2, [[0.12, { ...S0({}), ...SLOPED, px: -6, bend: 8 }], [0.5, REARED], [0.8, { ...REARED, px: -13, bend: -24, ce: 150 }, 'lin'], [1.2, { ...REARED, px: -13, bend: -24, ce: 146 }, 'lin'], [1.4, { ...REARED, px: -24, pz: 2, bend: -34, pitch: -30, ce: 166, lfx: 26, lfz: 34, fu: 30, wL: 0.9, wR: 1 }, 'in'], [1.7, { ...REARED, px: -38, pz: -6, pitch: -66, bend: -20, ce: 178, rhx: -8, rhz: 24, lfx: 30, lfz: 44, lfp: -20, rfx: 6, rfz: 22, rfp: -10, fu: 60, hw: 0, wL: 1, wR: 1, lhx: 10, lhy: 24, lhz: 14 }, 'in'], [2, { ...REARED, px: -44, pz: -16, pitch: -86, bend: -4, ce: 178, rhx: -2, rhz: 26, lfx: 22, lfz: 40, lfp: -30, rfx: 4, rfz: 30, rfp: -30, fu: 78, wL: 0.8, wR: 0.8, lhx: 6, lhy: 22, lhz: 10, eyes: 2 }, 'out']], { ce: (t) => 5 * Math.sin(t * 50) * held(0.8, 1.2)(t), px: (t) => 1.6 * Math.sin(t * 40) * held(0.8, 1.2)(t) }, { start: { ...STOOD, ...SLOPED } }), hold: (t) => ({ by: 'right', grip: 30, ...(t > 0.3 && t < 1.35 ? { left: 13 } : {}) }), fill: () => 0.12 },
};
export const PF_LISTS = ['idle', 'walk', 'reel', 'rap', 'lens', 'needle', 'clubidle', 'clubwalk', 'clubhit', 'ratrun', 'ratidle', 'sleep', 'fling', 'push', 'op', 'die'] as const;

/** Those of a move as the cloth is hung on them. */
const AS = new Map<PfMove, PaMove>();
const asMove = (m: PfMove): PaMove => { let q = AS.get(m); if (!q) AS.set(m, (q = { long: m.long, fps: m.fps, n: m.n, loop: m.loop, pose: m.pose, ...(m.go ? { go: () => (m.go! * TILE3) / m.long } : {}) })); return q; };
const OLD = /^(cane|knob|collar|ferrule)$/, SMALL = /^(rod|thumb|butt|wingbar|glass|drawn|band[\d.]+|nose|mouth|quill|vane.*)$/, SKIRT = /^(skirt|bind)/;
/** Picture `i` of a list as a solid. */
export function pfSolid(m: PfMove, i: number): { b: Solid7; fr: PaFrame; keys: Record<string, V3> } {
  const t = i / m.fps, p = m.pose(t), h = m.hold(t), keys: Record<string, V3> = {}, fill = m.fill ? m.fill(t) : 0.72;
  let g = standAs(p), syr: Syr | null;
  const w = g.x.cane;
  g.x.syrOn = false;
  if (h.by === 'stood') {
    const at = at3(h.ring, h.w, h.grip); g = standAs(p, { rhIn: 2, rhx: at[0], rhy: at[1], rhz: at[2] } as Partial<Bones>); g.x.cane = h.w; g.x.syrOn = false; syr = { ring: h.ring, w: h.w, rod: h.rod };
  } else if (h.by === 'right') {
    if (h.left !== undefined) { const l = at3(g.s.handR, w, h.left - h.grip); g = standAs(p, { lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2] } as Partial<Bones>); g.x.syr = w; g.x.syrOn = true; }
    syr = { ring: at3(g.s.handR, w, -h.grip), w };
  } else if (h.by === 'left') {
    const lw = g.x.syr; g.x.syrOn = true; let r = at3(g.s.handL, lw, -h.grip); if (r[2] < 1) r = [r[0], r[1], 1]; syr = { ring: r, w: norm(sub(g.s.handL, r)) };
  } else if (h.by === 'back') {
    const [cf, cl, cu] = g.s.chest, bw = norm(at3(mul(cu, 1), cl, 0.42)); syr = { ring: at3(at3(g.s.ribs, cf, -13), bw, -44), w: bw };
  } else syr = null;
  const x: Extra = { ...g.x, ...(m.say ? m.say(t) : {}), ...(m.fan ? {} : { fan: 0 }) };
  if (h.by === 'right' && h.left !== undefined) x.syrOn = true;
  const fr: PaFrame = { s: g.s, x, head: g.head, hang: hangsOf(asMove(m))[i], t }, b = solidOf(fr).b, nm = b.partNames();
  b.tris.splice(0, b.tris.length, ...b.tris.filter((q) => !OLD.test(nm[q.g]) && !SMALL.test(nm[q.g]) && !(m.tails && SKIRT.test(nm[q.g]))));
  if (syr) Object.assign(keys, syringe(b, { ...syr, j: 'pale', fill }));
  if (m.club) club(b, fr, keys);
  if (m.knife) knife(b, fr.s, p);
  if (m.tails) tails(b, fr);
  if (m.jar?.(t)) keys.jar = jar(b, fr.s.handL, UP, [t > 0.6 ? 1.5 : 0, 0, 0]);
  if (x.lens) keys.lens = lensOf(fr).c;
  b.fire = JUICE.pale;
  Object.assign(keys, { handR: fr.s.handR, head: fr.head.c });
  return { b, fr, keys };
}
export const PF_CANVAS = { w: 640, h: 480, ax: 320, ay: 310 };
export function paintPf(name: string, i: number, view: PaintView): { px: import('../engine/px').Px; ax: number; ay: number; at: (p: V3) => [number, number]; keys: Record<string, V3> } {
  const { b, keys } = pfSolid(PF_MOVES[name], i), { w: W, h: H, ax, ay } = PF_CANVAS, st = stage(view, ax, ay, PF_CANVAS), px = paint7(b, st, [], W, H, null).px;
  edge(px, ENEMY_RIM);
  return { px, ax, ay, at: (p) => st.at(p) as [number, number], keys };
}
void PA_CANVAS; void D;

// --- WHAT STANDS IN THE HALL: the beds, the leeches, his needle left in the boards; one picture each, as many sides as it is seen from ----------------------
/** The beds' states: the sleeper strapped under his sheet; the straps cut; made; the sheet that lies over whoever is carried (alone, for over him); HE in it; his hat on it. */
export const PF_THINGS = ['bed_lies', 'bed_cut', 'bed_flat', 'bed_none', 'bed_cover', 'bed_beak', 'bed_hat', 'slung', 'slung2', 'needle', 'leech0', 'leech1', 'full0', 'full1'] as const;
export function paintThing(name: (typeof PF_THINGS)[number], view: PaintView): { px: import('../engine/px').Px; ax: number; ay: number; at: (p: V3) => [number, number] } {
  let b = new Solid7(); b.fire = JUICE.pale;
  const c0: V3 = [0, 0, 0], frame = (): PaFrame => { const g = standAs({ ...REST, cp: 0 } as Pose); g.x.syrOn = false; return { s: g.s, x: g.x, head: g.head, hang: hangsOf(PA_MOVES.idle)[0], t: 0 }; };
  const only = (keep: RegExp): void => { const nm = b.partNames(); b.tris.splice(0, b.tris.length, ...b.tris.filter((q) => keep.test(nm[q.g]))); };
  if (name === 'bed_beak') { const fr = frame(); fr.head = { c: [27, 0, BED.top + 9], r: [norm([-0.42, 0, 0.9]), [0, -1, 0], norm([0.9, 0, 0.42])] }; fr.x.eyes = 0; fr.x.hat = { c: [0, 0, -400], up: [0, 0, 1], fwd: [1, 0, 0] }; b = solidOf(fr).b; only(/^(mask|beak|cowl|seam|stitch|crack|slit|rim|pane)/); b.glows.length = 0; bed(b, c0, { sheet: 'beak', straps: true }); }
  else if (name === 'bed_hat') { const fr = frame(); fr.x.hat = { c: [20, 0, BED.top + 4.5], up: norm([0.1, -0.1, 1]), fwd: norm([1, 0.3, 0]) }; b = solidOf(fr).b; only(/^(brim|band$|crown)/); b.glows.length = 0; bed(b, c0, { sheet: 'flat' }); }
  else if (name === 'needle') { syringe(b, { ring: [30, 0, 92], w: norm([-0.33, 0, -1]), j: 'pale', fill: 0.12 }); for (const q of b.tris) (q as { p: unknown }).p = q.p.map((v) => [v[0], v[1], Math.max(0, v[2])] as V3); }
  // (while he pushes the bed and works over it his needle hangs along its right rail, its quill out ahead: on his back it hid his head)
  // (`slung2`: along its left one: while he operates it hangs on the side that is away from us, so that one sees man, bed and hero)
  else if (name === 'slung' || name === 'slung2') { syringe(b, { ring: [-49, (BED.wide + 7) * (name === 'slung' ? -1 : 1), BED.top - 9], w: norm([1, 0, 0.03]), j: 'pale', fill: 0.72 }); }
  else if (name.startsWith('bed')) { bed(b, c0, name === 'bed_lies' ? { sheet: 'lies', straps: true } : name === 'bed_cut' ? { sheet: 'flat', straps: true, cut: true } : name === 'bed_flat' ? { sheet: 'made' } : name === 'bed_cover' ? { sheet: 'lies', straps: true } : { sheet: 'none' }); if (name === 'bed_cover') only(/^(Bsheet|Bstrap)/); }
  else { const n = name.endsWith('1') ? 1 : 0; if (name.startsWith('leech')) leech(b, c0, n ? 22 : 28, 4.6, n ? 10 : 1.5, false); else leech(b, c0, n ? 26 : 32, 10, n ? 8 : 2, true); }
  const { w: W, h: H, ax, ay } = PF_CANVAS, st = stage(view, ax, ay, PF_CANVAS), px = paint7(b, st, [], W, H, null).px;
  if (name !== 'bed_cover') edge(px, name.startsWith('leech') || name === 'needle' || name.startsWith('slung') ? ENEMY_RIM : '#14102a');
  return { px, ax, ay, at: (p) => st.at(p) as [number, number] };
}
