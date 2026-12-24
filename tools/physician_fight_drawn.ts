// THE PHYSICIAN'S NEW FIGHT, DRAWN: the figures in it (tools/physician_fight_drawn.py lays them out over his hall). Nothing of this is in the game.
//   npx tsx tools/physician_fight_drawn.ts <out dir> [names]     one picture an actor, and actors.json: where its floor point is in it, and where his things are
// His body, his cloth and his face are his live painter's (src/art/physician_anew.ts). New here: HIS SYRINGE, as long as he is, held as a man holds a pole.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BRASS, PA_BODY, lensOf, solidOf, sq, turn } from '../src/art/physician_anew';
import type { Extra, PaFrame } from '../src/art/physician_anew';
import { PA_MOVES, REST, hangsOf, standAs } from '../src/art/physician_anew_moves';
import type { PaMove, Pose } from '../src/art/physician_anew_moves';
import { Solid7, along, paint7, ramp7, ring } from '../src/art/anew_solid';
import type { RGB } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { stage } from '../src/art/skin';
import { add, cross, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { Bones, V3 } from '../src/art/skeleton';
import { WU_WHIRL3 } from '../src/art/warrior_up_moves';
import { paintWarriorUp } from '../src/art/warrior_up';
import { elbowFor, solve, standing as upright } from '../src/art/skeleton';
import type { Posed } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
void PA_BODY;
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };

// --- WHAT IS IN THE GLASS ---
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
interface Syr { ring: V3; w: V3; rod?: number; j?: Juice; fill?: number }
function syringe(b: Solid7, q: Syr, glow = 1): { mid: V3; tip: V3; ring: V3 } {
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
interface Bed { sheet: 'none' | 'made' | 'lies' | 'beak' | 'flat'; straps?: boolean; cut?: boolean }
const BED = { half: 38, wide: 15, top: 25 } as const;
function bed(b: Solid7, c: V3, q: Bed): void {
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
    return Math.max(body * w, head) + 0.9 * (hash(Math.round(x / 3), Math.round(v * 5), 9) - 0.5);
  };
  const rows = Array.from({ length: N }, (_, i) => { const x = x0 + (x1 - x0) * (i / (N - 1)); return Array.from({ length: M }, (_, j) => { const v = (j / (M - 1)) * 2 - 1, a = Math.abs(v), side = a > 0.74; const y = Math.sign(v) * (side ? W + 1.2 + 0.8 * Math.sin(i * 1.7) : (a / 0.74) * W); const z = side ? T + 1 - ((a - 0.74) / 0.26) * (13 + 3 * Math.sin(i * 0.9 + (v > 0 ? 2 : 0))) : T + 2 + over(x, a / 0.74); return P(x, y, z); }); });
  b.loft('Bsheet', lin, rows, { open: true, dk: (i, j) => (hash(i >> 1, j, 6) - 0.5) * 0.16 });
  const lea = b.stuff({ ramp: ramp7('#180c1e', '#2e1826', '#4c2a30', '#70443c', '#986850', '#c89a74', '#f2d8ac'), gain: 1.2, lift: 0 });
  if (q.straps) for (const x of [-14, 4]) { const pt = (v: number): V3 => P(x, v * W * 1.09, T + 3.2 + over(x, v)); const vs = q.cut ? [-1, -0.7, -0.45] : [-1, -0.6, -0.3, 0, 0.3, 0.6, 1]; b.loft(`Bstrap${x}`, lea, vs.map((v) => [add(pt(v), [-2, 0, 0]), add(pt(v), [2, 0, 0])]), { open: true, back: lea }); }
}

// --- HIS POSES ---
type Hands = { grip: number; left?: number };
const Q = (p: Partial<Pose>): Pose => ({ ...REST, cp: 0, ...p });
const still = (p: Pose): PaMove => ({ long: 0.4, fps: 30, n: 1, loop: true, pose: () => p });
/** One picture of him: `m` whose cloth it is and which of its pictures; `ch`: the pose changed; his hands on the syringe so far from its ring. */
function him(m: PaMove, i: number, ch: Partial<Pose>, hold: Hands | null, say: Partial<Extra> = {}): { fr: PaFrame; syr: Syr | null } {
  const mv: PaMove = Object.keys(ch).length ? { ...m, pose: (t) => ({ ...m.pose(t), ...ch }) } : m, t = i / m.fps, p = mv.pose(t);
  let g = standAs(p, undefined, m.say ? (q) => m.say!(t, q) : undefined), syr: Syr | null = null;
  const w = g.x.cane;
  if (hold) {
    if (hold.left !== undefined) { const l = at3(g.s.handR, w, hold.left - hold.grip); g = standAs(p, { lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2] } as Partial<Bones>); g.x.syr = w; g.x.syrOn = true; }
    syr = { ring: at3(g.s.handR, w, -hold.grip), w };
  }
  const x = { ...g.x, cane: w, ...say };
  return { fr: { s: g.s, x, head: g.head, hang: hangsOf(mv)[i], t }, syr };
}
interface Actor { h: () => { fr: PaFrame; syr: Syr | null }; view: keyof typeof EIGHT_VIEW; k: number; j?: Juice; fill?: number; rod?: number; only?: boolean; cane?: boolean; small?: boolean; more?: (b: Solid7, fr: PaFrame, keys: Record<string, V3>, syr: Syr | null) => void; keep?: RegExp; drop?: RegExp; rim?: string | null }
const K = 1.5, P = PA_MOVES, idle = P.idle;
/** Standing with it: its ring on the boards, the glass beside his head. */
const STOOD: Partial<Pose> = { cp: 0, ca: 40, ce: 86, rhx: 19, rhy: -10, rhz: -14 };
const standing = (more: Partial<Pose> = {}): { fr: PaFrame; syr: Syr | null } => { const a = him(still(Q({ ...STOOD, ...more })), 0, {}, { grip: 40 }); if (a.syr) { const g = a.fr.s.handR; a.syr = { ring: [g[0] - a.syr.w[0] * g[2], g[1] - a.syr.w[1] * g[2], 0.5], w: a.syr.w }; } return a; };
/** His arm swollen to a club: the sleeve burst, the fist as big as a cask. */
function club(b: Solid7, fr: PaFrame, keys: Record<string, V3>): void {
  const s = fr.s, m = b.stuff({ ramp: FLESH, gain: 1.6, lift: 0.1, gloss: 0.9, shine: 1, edge: true, takes: 0.4, paint: (u, v) => (Math.abs(((v * 5 + 0.5 * Math.sin(u * 9)) % 1) - 0.5) < 0.05 ? 1 : 0) }), rag = b.stuff({ ramp: WAXY, gain: 1.5, lift: 0.02, gloss: 0.9, shine: 1 });
  const ud = norm(sub(s.elbowR, s.shoulderR)), fd = norm(sub(s.handR, s.elbowR)), up = sq([0, 0, 1], fd), sd = cross(fd, up), fist = at3(s.handR, fd, 9);
  b.loft('Cup', m, along([{ p: at3(s.shoulderR, ud, -3), x: 7, y: 7 }, { p: lerp3(s.shoulderR, s.elbowR, 0.45), x: 9.5, y: 9 }, { p: s.elbowR, x: 8, y: 8 }, { p: lerp3(s.elbowR, s.handR, 0.45), x: 12, y: 11.5 }, { p: at3(s.handR, fd, -1), x: 9, y: 9 }], up, 9), { cap: [true, true] });
  b.loft('Cfist', m, [[-2, 9, 9.5], [4, 12.5, 14], [13, 13, 14.5], [19, 10, 12]].map(([h, a, c]) => ring(at3(s.handR, fd, h), mul(up, a), mul(sd, c), 9)), { cap: [true, true], dk: (i, j) => (j % 2 ? -0.05 : 0.05) - (i === 1 ? 0.04 : 0) });
  for (let i = 0; i < 4; i++) b.ball(`Cknuck${i}`, m, at3(at3(s.handR, fd, 18.5), sd, (i - 1.5) * 6, up, 3), mul(fd, 4), mul(sd, 3.4), mul(up, 6), 4, 6);
  b.loft('Cthumb', m, along([{ p: at3(at3(s.handR, fd, 4), up, 11, sd, 6), x: 4, y: 4 }, { p: at3(at3(s.handR, fd, 14), up, 14, sd, 1), x: 3.4, y: 3.4 }], sd, 6), { cap: [true, true] });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, d = at3(mul(up, Math.cos(a)), sd, Math.sin(a)), c = at3(s.shoulderR, ud, 5), e = cross(ud, d); b.tri('Crag', rag, at3(at3(c, d, 9), e, 4), at3(at3(c, d, 9), e, -4), at3(at3(c, ud, 10 + 4 * hash(i, 1, 2)), d, 13), 0, rag); }
  b.fire = JUICE.red; b.glows.push({ a: s.shoulderR, b: fist, r: 12, k: 0.4 }); keys.fist = at3(s.handR, fd, 14);
}
/** A leech from `a`, `L` long, `fat` thick, humped by `hump`. */
function leech(b: Solid7, a: V3, L: number, fat: number, hump: number, full: boolean): void {
  const m = b.stuff({ ramp: full ? FULL : LEECH, gain: 1.2, lift: full ? -0.06 : -0.14, gloss: 0.93, shine: 2, takes: 0.4 });
  const pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8, r = fat * (0.28 + 0.72 * Math.sin(Math.PI * (0.12 + 0.8 * u ** 0.8)) ** 0.8) * (i % 2 ? 0.9 : 1.06); return { p: [a[0] + L * (u - 0.5), a[1] + 3 * Math.sin(u * 5), Math.max(r * 0.8, a[2] + r * 0.8 + hump * Math.sin(Math.PI * u) ** 2)] as V3, x: r * 0.85, y: r }; });
  b.loft('Lbody', m, along(pts, [0, 0, 1], 9), { cap: [true, true] });
  const mouth = b.stuff({ ramp: FULL, gain: 1, lift: 0.3 }), e = pts[8]; b.loft('Lmouth', mouth, [ring(add(e.p, [1.5, 0, 0]), [0, 0, e.x * 1.3], [0, e.y * 1.3, 0], 8), ring(add(e.p, [3, 0, 0]), [0, 0, e.x * 0.9], [0, e.y * 0.9, 0], 8)], { cap: [true, true] });
}
function jar(b: Solid7, h: V3, u: V3, tilt: V3): V3 {
  const z = norm(add(u, tilt)), x = sq([1, 0, 0], z), y = cross(z, x), gl = b.stuff({ ramp: JUICE.pale, gain: 1.1, lift: 0.1, gloss: 0.84, shine: 2, takes: 0, glows: true, paint: (p, q) => (hash(Math.floor(p * 5), Math.floor(q * 6), 12) > 0.66 ? -3 : 0) }), br = b.stuff({ ramp: BRASS, gain: 1.6, lift: 0.1, gloss: 0.88, shine: 1 });
  const R = (o: number, r: number): V3[] => ring(at3(h, z, o), mul(x, r), mul(y, r), 10);
  b.loft('Jglass', gl, [R(-9, 7), R(-7, 9), R(6, 9), R(9, 6.5)], { cap: [true, false] }); b.loft('Jrim', br, [R(9, 7), R(11, 7.4)], {}); b.loft('Jfoot', br, [R(-10.5, 8), R(-8.5, 8.4)], { cap: [true, true] });
  b.fire = JUICE.pale; b.glows.push({ a: h, b: at3(h, z, 8), r: 22, k: 0.8 }); return at3(h, z, 12);
}
const nobody = (): { fr: PaFrame; syr: Syr | null } => him(still(Q({})), 0, {}, null);
/** He sets its ring against the boards and leans his bare arm on to the quill, his whole weight behind it. */
const NROD = 16, NEEDLE: Partial<Pose> = { px: 2, pz: -9, pitch: 8, bend: 4, twist: -14, yaw: -6, fu: 30, ft: 0, nx: 5, nz: 16, lhx: 27, lhy: 4, lhz: -7, lo: 0.9, lu: -0.5, lb: 0, rhx: 22, rhy: 6, rhz: -20, lfx: 24, lfy: 4, rfx: -24, rfp: 22, rfz: 3, wL: 0.5, wR: 0.8, eyes: 2 };
const RAT: Partial<Pose> = { px: 0, pz: -25, py: 0, yaw: 0, pitch: 100, bend: 20, twist: 0, side: 0, nx: 22, ny: 0, nz: 1, ft: 0, fu: 2, fr: 0, lhx: 21, lhy: 5, lhz: -11, lo: 0.35, lu: 1, lb: 0.2, rhx: 8, rhy: -9, rhz: -12, ro: 0.45, ru: 1, rb: 0.4, lfx: 10, lfy: 10, lfz: 0, lfp: 10, rfx: -34, rfy: -8, rfz: 2, rfp: 40, rft: -10, lft: 10, lk: 40, rk: -30, wL: 0, wR: 0, eyes: 2 };
/** The coat split over his back: two tails of it flying from his hips. */
function tails(b: Solid7, fr: PaFrame): void {
  const m = b.stuff({ ramp: WAXY, gain: 1.6, lift: 0.02, gloss: 0.9, shine: 1 }), l = b.stuff({ ramp: ramp7('#08161c', '#0c2428', '#123a38', '#1c5648', '#30785a', '#5aa272', '#a6d696'), gain: 1.3 }), s = fr.s;
  for (const S of [1, -1]) { const rows = Array.from({ length: 8 }, (_, i) => { const u = i / 7, c = add(s.pelvis, [-3 - 40 * u, S * (4 + 9 * u), 5 + 9 * Math.sin(u * 4.4 + S * 0.5) * u + 3 * u]), w = 6.4 * (1 - 0.5 * u); return [-1, -0.33, 0.33, 1].map((k, j) => add(c, [i === 7 && j % 2 ? 5 : 0, k * w, -Math.abs(k) * 4 * (1 - u) + (j % 2 ? 1 : 0)] as V3)); }); b.loft(`tail${S}`, m, rows, { open: true, back: l, dk: (_i, j) => (j === 1 ? 0.08 : -0.06) }); }
}
const PUSHING: Partial<Pose> = { px: 0, pz: -11, yaw: 0, pitch: 34, bend: 16, twist: 0, nx: 16, nz: 9, fu: 0, ft: 0, lhx: 27, lhy: 0, lhz: -8, rhx: 27, rhy: 0, rhz: -8, lo: 0.8, lu: -0.5, lb: 0, ro: 0.8, ru: -0.5, rb: 0, lfx: 22, lfz: 6, lfp: -12, rfx: -38, rfz: 11, rfp: 48, wL: 0.8, wR: 0.95, eyes: 2 };
const A: Record<string, Actor> = {
  // HIS LOOK
  look: { h: () => standing(), view: 'toward', k: K }, lookside: { h: () => standing(), view: 'sideL', k: K }, lookback: { h: () => standing(), view: 'away', k: K }, look2: { h: () => standing(), view: 'frontL', k: K },
  carry: { h: () => him(P.walk, 4, { cp: 0, ca: 180, ce: 32, rhx: 13, rhy: 0, rhz: -7, ro: 0.8, ru: -0.7, rb: 0.2 }, { grip: 20 }), view: 'side', k: K },
  // THE RAP
  rap1: { h: () => him(P.attack, 20, {}, { grip: 30, left: 12 }), view: 'side', k: K }, rap2: { h: () => him(P.attack, 28, { cp: 0, ca: 2, ce: -20, rhx: 23, rhz: -20 }, { grip: 26, left: 8 }), view: 'side', k: K },
  rap3: { h: () => him(P.attack, 31, { cp: 0, ca: 0, ce: -14, rhx: 23, rhz: -22, ft: -10, fu: -26 }, { grip: 26, left: 8 }), view: 'side', k: K },
  // THE LENS
  lens1: { h: () => { const a = him(P.diagnose, 30, { ca: 180, ce: 66, cp: 0, rhx: 2, rhy: -14, rhz: -16 }, { grip: 40 }); return a; }, view: 'sideL', k: K, j: 'pale' },
  stoop: { h: () => him(P.attack, 40, { cp: 0, pitch: 30, bend: 34, ca: 176, ce: 40, rhx: 6, rhz: -8, lhx: 24, lhy: 6, lhz: -18, fu: -26, ft: 0, wL: 0.3, wR: 0.3 }, { grip: 22 }), view: 'side', k: K },
  // THE NEEDLE
  needle: { h: () => { const q = Q(NEEDLE), a = standAs(q), tip = add(lerp3(a.s.elbowL, a.s.handL, 0.4), [0, 0, 1]), Lg = NROD + BARREL + NOSE + QUILL - 4, hz = tip[2] - 1, base: V3 = [tip[0] + Math.sqrt(Lg * Lg - hz * hz - 9), tip[1] - 3, 1], w = norm(sub(tip, base)), h = NROD * 0.55; const g = standAs(q, { rhIn: 2, rhx: base[0] + w[0] * h, rhy: base[1] + w[1] * h, rhz: base[2] + w[2] * h } as Partial<Bones>); return { fr: { s: g.s, head: g.head, x: { ...g.x, cane: w, syrOn: false }, hang: hangsOf(still(q))[0], t: 0 }, syr: { ring: base, w, rod: NROD } }; }, view: 'sideL', k: K, j: 'red', fill: 0.85 },
  club1: { h: () => him(P.attack, 20, { ce: 120 }, null), view: 'side', k: K, j: 'red', more: (b, fr, k) => club(b, fr, k) }, club2: { h: () => him(P.attack, 28, { cp: 0, rhx: 25, rhy: -3, rhz: -18, ru: 0.2, ce: -40, ca: 0 }, null), view: 'side', k: K, j: 'red', more: (b, fr, k) => club(b, fr, k) },
  rat: { drop: /^(skirt|bind)/, h: () => him(P.draw, 32, { ...RAT, ce: 0 }, null), view: 'side', k: K, j: 'green', more: (b, fr) => { tails(b, fr); b.fire = JUICE.green; b.glows.push({ a: fr.s.ribs, b: fr.head.c, r: 26, k: 0.7 }); } },
  sleep: { h: () => standing({ ...idle.pose(1.6), ...STOOD, hw: 0, lfx: 20, lfz: 32, lfp: 50, nx: 13, ny: -3, nz: 2, fu: -50, ft: -10, fr: 14, bend: 30, eyes: 0, rhx: 15, rhy: -8, wL: 0, wR: 0, lhx: 8, lhy: 12, lhz: -24 }), view: 'sideL', k: K, j: 'blue', fill: 0.3 },
  // THE LEECHES
  fling: { h: () => him(P.operate, 42, { cp: 0, ca: 170, ce: 34, rhx: -8, rhy: -14, rhz: -4, ro: 1, ru: 0, lhx: 28, lhy: 8, lhz: 6, lo: 1, lu: 0.2, lb: 0, over: 0, flare: 0, fan: 0 }, { grip: 24 }, { lens: false, syrOn: false }), view: 'side', k: K, more: (b, fr, k) => { k.jar = jar(b, at3(fr.s.handL, [0, 0, 1], 0), [0.2, 0, 1], [1.5, 0, 0]); } },
  tall: { h: () => standing({ pz: 2, pitch: -8, bend: -8, fu: 14, nx: 7, nz: 16, lhx: 10, lhy: 22, lhz: 4, sa: 20, se: 60, wL: 0.8, wR: 0.7, eyes: 2 }), view: 'sideL', k: K, j: 'pale', fill: 0.95 },
  leech1: { h: nobody, view: 'side', k: K, only: true, more: (b) => leech(b, [0, 0, 0], 26, 4.6, 9, false) }, leech2: { h: nobody, view: 'sideL', k: K, only: true, more: (b) => leech(b, [0, 0, 0], 28, 4.4, 2, false) },
  fat1: { h: nobody, view: 'sideL', k: K, only: true, more: (b) => leech(b, [0, 0, 0], 32, 11, 3, true) }, fat2: { h: nobody, view: 'sideL', k: K, only: true, more: (b) => leech(b, [0, 0, 0], 28, 9.5, 8, true) },
  // THE BED
  run: { h: () => him(P.attack, 28, { ...PUSHING, cp: 0, ca: 90, ce: 0 }, null), view: 'side', k: K, more: (b, fr) => bed(b, [fr.s.handR[0] + BED.half + 1, 0, 0], { sheet: 'flat' }) },
  run1: { h: () => him(P.attack, 28, { ...PUSHING, cp: 0, ca: 90, ce: 0 }, null), view: 'side', k: 1, more: (b, fr) => bed(b, [fr.s.handR[0] + BED.half + 1, 0, 0], { sheet: 'flat' }) },
  op1: { h: () => him(P.operate, 38, {}, null), view: 'side', k: K, small: true }, op2: { h: () => him(P.operate, 42, { cp: 0 }, null), view: 'side', k: K, small: true }, op3: { h: () => him(P.operate, 38, {}, null), view: 'frontL', k: K, small: true },
  bedflat: { h: nobody, view: 'side', k: K, only: true, more: (b) => bed(b, [0, 0, 0], { sheet: 'made', straps: false }) }, bedlies: { h: nobody, view: 'side', k: K, only: true, more: (b) => bed(b, [0, 0, 0], { sheet: 'lies', straps: true }) },
  bed1: { h: nobody, view: 'side', k: 1, only: true, more: (b) => bed(b, [0, 0, 0], { sheet: 'made' }) }, bed1lies: { h: nobody, view: 'side', k: 1, only: true, more: (b) => bed(b, [0, 0, 0], { sheet: 'lies', straps: true }) }, bedcut: { h: nobody, view: 'side', k: K, only: true, more: (b) => bed(b, [0, 0, 0], { sheet: 'flat', straps: true, cut: true }) },
  // HIS END
  last: { h: () => him(P.attack, 20, { eyes: 2, ce: 140 }, { grip: 30, left: 13 }), view: 'sideL', k: K, j: 'pale', fill: 0.1 },
  bedbeak: { h: () => { const a = nobody(); a.fr.head = { c: [27, 0, BED.top + 9], r: [norm([-0.42, 0, 0.9]), [0, -1, 0], norm([0.9, 0, 0.42])] }; a.fr.x.eyes = 1.2; a.fr.x.hat = { c: [0, 0, -400], up: [0, 0, 1], fwd: [1, 0, 0] }; return a; }, view: 'side', k: K * 1.12, keep: /^(mask|beak|cowl|seam|stitch|crack|slit|rim|pane|point|B[a-z])/, more: (b) => bed(b, [0, 0, 0], { sheet: 'beak', straps: true }) },
  bedhat: { h: () => { const a = nobody(); a.fr.x.hat = { c: [20, 0, BED.top + 4.5], up: norm([0.1, -0.1, 1]), fwd: norm([1, 0.3, 0]) }; return a; }, view: 'side', k: K * 1.12, keep: /^(brim|band$|crown|B)/, more: (b) => bed(b, [0, 0, 0], { sheet: 'flat' }) },
  // THE SYRINGE ALONE, standing in the boards
  s_red: { h: nobody, view: 'side', k: K, only: true, more: (b) => void syringe(b, { ring: [37, 0, 92], w: norm([-0.36, 0, -1]), j: 'red', fill: 0.12 }) }, s_green: { h: nobody, view: 'side', k: K, only: true, more: (b) => void syringe(b, { ring: [37, 0, 92], w: norm([-0.36, 0, -1]), j: 'green', fill: 0.12 }) }, s_pale: { h: nobody, view: 'side', k: K, only: true, more: (b) => void syringe(b, { ring: [37, 0, 92], w: norm([-0.36, 0, -1]), j: 'pale', fill: 0.7 }) },
};
if (process.env.Z) { const z = A[process.env.Z].h().fr.s as unknown as Record<string, V3>; for (const k of ['pelvis', 'neck', 'shoulderL', 'elbowL', 'handL', 'shoulderR', 'elbowR', 'handR', 'kneeL', 'ankleL', 'kneeR', 'ankleR']) console.log(k, z[k].map((v) => Math.round(v)).join(' ')); }
const J = `${out}/actors.json`, all = existsSync(J) ? JSON.parse(readFileSync(J, 'utf8')) : {};
const OLD = /^(cane|knob|collar|ferrule)$/, SMALL = /^(rod|thumb|butt|wingbar|glass|drawn|band[\d.]+|nose|mouth|quill|vane.*)$/;
for (const [name, a] of Object.entries(A)) {
  if (only && !only.includes(name)) continue;
  const { fr, syr } = a.h(), keys: Record<string, V3> = {};
  let b: Solid7;
  if (a.only) { b = new Solid7(); a.more?.(b, fr, keys, syr); }
  else {
    b = solidOf(fr).b; const nm = b.partNames();
    const gone = (q: { g: number }): boolean => (!a.cane && OLD.test(nm[q.g])) || (!a.small && SMALL.test(nm[q.g])) || !!a.drop?.test(nm[q.g]);
    b.tris.splice(0, b.tris.length, ...b.tris.filter((q) => !gone(q)));
    if (syr) Object.assign(keys, syringe(b, { ...syr, j: a.j ?? 'pale', fill: a.fill, rod: a.rod ?? syr.rod }));
    a.more?.(b, fr, keys, syr); const s = fr.s;
    Object.assign(keys, { handR: s.handR, handL: s.handL, head: fr.head.c, chest: lerp3(s.ribs, s.neck, 0.4) });
    if (fr.x.lens) keys.lens = lensOf(fr).c;
    if (a.keep) { const n2 = b.partNames(); b.tris.splice(0, b.tris.length, ...b.tris.filter((q) => a.keep!.test(n2[q.g]))); b.glows.length = 0; }
  }
  if (/^s_/.test(name)) for (const q of b.tris) (q as { p: unknown }).p = q.p.map((v) => [v[0], v[1], Math.max(0, v[2])] as V3);
  if (/^bed/.test(name)) Object.assign(keys, { hd: [27, 0, BED.top + 8], neck: [18, 0, BED.top + 7], rib: [8, 0, BED.top + 8], pel: [-8, 0, BED.top + 6], knee: [-19, 0, BED.top + 8], foot: [-31, 0, BED.top + 6], shL: [15, 6, BED.top + 7], shR: [15, -6, BED.top + 7], elL: [4, 9, BED.top + 6], elR: [4, -9, BED.top + 6], haL: [-6, 7, BED.top + 7], haR: [-6, -7, BED.top + 7] });
  const view = EIGHT_VIEW[a.view];
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, a.k));
  for (const s of b.stuffs) if (s.whole) s.whole *= a.k;
  for (const g of b.glows) { g.a = mul(g.a, a.k); g.b = mul(g.b, a.k); g.r *= a.k; }
  const st0 = stage(view, 0, 0, { w: 8, h: 8 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [x, y] = st0.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 6), ay = on(Math.ceil(-y0) + 6), W = ax + Math.ceil(x1) + 7, H = ay + Math.ceil(y1) + 7, st = stage(view, ax, ay, { w: W, h: H });
  const px = paint7(b, st, [], W, H, null).px;
  edge(px, a.rim ?? (/^bed/.test(name) ? '#14102a' : ENEMY_RIM));
  writeFileSync(`${out}/${name}.png`, encodePng(W, H, Buffer.from(px.d.buffer, px.d.byteOffset, px.d.length)));
  all[name] = { ax, ay, keys: Object.fromEntries(Object.entries(keys).map(([k, p]) => [k, st.at(mul(p, a.k)).slice(0, 2).map((v, i) => Math.round(v - (i ? ay : ax)))])) };
}
/** THE HERO, LYING: on his back, his head on the pillow, his knees a little up, one arm over the edge; his sword is laid beside him by the page. His floor point is the bed's middle, on the sheet. */
if (!only || only.includes('herolies')) {
  const B = WU_WHIRL3.build, up = upright(B), hip = solve(B, up as Posed).pelvis[2];
  const q0 = { ...up, pz: 5.5 - hip, px: 2, pitch: -88, bend: 6, faceUp: 78, faceTurn: 20, lhIn: 2, lhx: -9, lhy: 17, lhz: -9, rhIn: 2, rhx: 3, rhy: -4, rhz: 11.5, lfx: 17, lfy: -1, lfz: 0, rfx: 23, rfy: 1, rfz: 0, lft: 4, rft: -4, lk: 6, rk: -4, lkUp: 60, rkUp: 60, stow: 0 } as Posed;
  const q = { ...q0, le: elbowFor(B, q0, true, norm([0, 1, 0.1])), re: elbowFor(B, q0, false, norm([-0.2, -1, 0.3])) } as Posed, s = solve(B, q), f = paintWarriorUp(s, q, 'sideL', B, { prev: s, past: s, held: { lay: () => undefined } });
  writeFileSync(`${out}/herolies.png`, encodePng(f.px.w, f.px.h, Buffer.from(f.px.d.buffer, f.px.d.byteOffset, f.px.d.length)));
  all.herolies = { ax: f.ax, ay: f.ay, keys: {} };
}
writeFileSync(J, JSON.stringify(all));
void turn; type _R = RGB;
