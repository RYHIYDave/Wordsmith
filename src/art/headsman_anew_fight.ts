// THE HEADSMAN'S FIGHT (floor 2's boss; godot/scripts/headsman_fight.gd HEADSMAN_FIGHT, off): his new axe, his new moves and the pictures of them. He
// himself is art/headsman_anew.ts, a tenth larger; where a move is one of today's (his stand, his walk, his darts, how he is struck, his end) it is
// that move with the new blade in it. Baked by tools/headsman_fight_bake.ts.
// HIS AXE: one broad heavy blade on one side of the haft, a long edge all but straight, its beard running down along the haft, a thick back.
// HIS EDGE: a thin line of light on it, in EDGE pieces from the beard up, each painted in a colour of its own (EDGE_COLOURS): the game paints them
// white or dead by changing his list of colours, never his pictures.
import { leftOut } from './body_only';
import type { Px } from '../engine/px';
import { Solid7, along, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { footOn } from './bosses3';
import type { Plant } from './bosses3';
import { EIGHT_VIEW } from './facings_turn';
import { AXE2_LEN, H2_BODY as B, axe2Of, axed } from './headsman2';
import { HEADSMAN_2, H2_READY as R } from './headsman2_moves';
import { buildHa, paintHa } from './headsman_anew';
import type { Built, HaExtra } from './headsman_anew';
import { clothOf } from './headsman_anew_cloth';
import type { Hung } from './headsman_anew_cloth';
import { biteAt } from './headsman_anew_fx';
import { BLADE, HA_MOVES, bonesOf, builtAt, hungOf } from './headsman_anew_moves';
import type { Stand } from './headsman_anew_moves';
import { tall } from './headsman_anew_tall';
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Bones, Key3, Skeleton, V3 } from './skeleton';
import type { WuSide } from './warrior_up';

/** How much larger than he was. */
export const HF_K = 1.1;
export const HF_CANVAS = { w: 700, h: 600, ax: 350, ay: 400 };
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), [0, 0, 1]);
type RGB = readonly [number, number, number];

// --- HIS AXE --------------------------------------------------------------------------------------------------------------------------------------------
const STEEL = ramp7('#100e2c', '#1e1f4a', '#343a68', '#525e88', '#7684a4', '#a4b2c6', '#dce4ea');
const LIGHT = ramp7('#14122e', '#25244c', '#403f70', '#686894', '#9698ba', '#c4c6dc', '#f0f0f8');
const IRON = ramp7('#0e0c28', '#1e1c42', '#383860', '#5c607e', '#8a92a4', '#bcc6ca', '#f0f4ec');
/** The edge's pieces from the beard to its upper corner, each in a white of its own. */
export const EDGE = 8;
export const EDGE_COLOURS: readonly RGB[] = Array.from({ length: EDGE }, (_, i) => [255, 254, 240 + i] as const);
export const AXE_TOP = 17, AXE_LOW = 43;
export interface Axe { butt: V3; pt: V3; out: V3 }
/** A place on the blade: `y` -1 (the beard's foot) to 1 (its upper corner), `u` 0 at the haft to 1 the edge. */
export function onBlade(a: Axe, y: number, u: number): V3 {
  const eye = at3(a.butt, a.pt, AXE2_LEN - 4), root = y > 0 ? 11 : 14, far = y > 0 ? AXE_TOP : AXE_LOW, h = y * (root + (far - root) * u ** (y > 0 ? 1.1 : 2.3));
  return at3(eye, a.out, 2.4 + (36 - 2.6 * y * y - 2.4) * u, a.pt, h);
}
/** Where its ground edge has been knocked out: two notches, one large, one small (`y` along the edge, how wide, how deep). */
const NOTCH: readonly (readonly [number, number, number])[] = [[-0.34, 0.1, 0.17], [0.4, 0.085, 0.13]];
const notched = (y: number): number => NOTCH.reduce((d, [at, w, k]) => Math.max(d, k * Math.max(0, 1 - Math.abs(y - at) / w)), 0);
const RUST = ramp7('#120a1c', '#261326', '#3e1e28', '#5c302c', '#7c4636', '#9a6044', '#b47e5c');
function hisAxe(b: Solid7, a: Axe): void {
  const n = norm(cross(a.pt, a.out)), dark = b.stuff({ ramp: STEEL, gain: 0.8, lift: -0.13 }), ground = b.stuff({ ramp: STEEL, gain: 0.9, lift: 0.14, gloss: 0.9, shine: 1 }), iron = b.stuff({ ramp: IRON, gain: 1.2, lift: -0.16, gloss: 0.92, shine: 1, bold: 1.2 }), rust = b.stuff({ ramp: RUST, gain: 0.9, lift: 0.02 });
  const edges = EDGE_COLOURS.map((c) => b.stuff({ ramp: Array.from({ length: 7 }, () => c), takes: 0, glows: true, bold: 1.9 }));
  // (forged: a dark body beaten in flat facets, one blow beside the other; rust creeping out from the socket; then the broad ground bevel, and the edge)
  const N = 32, Y = (j: number): number => (j / N) * 2 - 1, U = [0, 0.09, 0.19, 0.3, 0.42, 0.54, 0.66, 0.77, 0.915];
  const P = (j: number, u: number, side: number): V3 => at3(onBlade(a, Y(j), u - (u > 0.9 ? notched(Y(j)) : 0)), n, side * (3.4 - 2.7 * u)), E = (j: number): V3 => onBlade(a, Y(j), 1 - notched(Y(j)));
  for (const side of [1, -1]) for (let j = 0; j < N; j++) {
    for (let i = 0; i < 8; i++) {
      const p = P(j, U[i], side), q = P(j, U[i + 1], side), r = P(j + 1, U[i + 1], side), t = P(j + 1, U[i], side), no = mul(n, side), bevel = i === 7;
      // (a hammer mark covers some three by two of them, each beaten a little otherwise; a few struck deep)
      const mark = hash(Math.floor((j + (i >> 1) * 1.7) / 3), i >> 1, side + 5), deep = mark > 0.8 ? -0.24 : mark < 0.2 ? 0.17 : (mark - 0.5) * 0.16, stain = hash(j >> 1, i, 11 + side) < 0.95 - U[i] * 3.6;
      const dk = bevel ? (j % 5 === 2 ? 0.1 : 0.02) : deep - 0.05 * (1 - U[i]);
      const m = bevel ? ground : stain ? rust : dark;
      b.tri('hblade', m, p, q, r, dk, -1, undefined, no); b.tri('hblade', m, p, r, t, dk, -1, undefined, no);
    }
    b.quad('hedge', edges[Math.min(EDGE - 1, Math.floor((j / N) * EDGE))], P(j, 0.915, side), E(j), E(j + 1), P(j + 1, 0.915, side));
  }
  for (const j of [0, N]) for (const [u0, u1] of [[0, 0.42], [0.42, 0.915]]) b.quad('hblade', ground, P(j, u0, 1), P(j, u1, 1), P(j, u1, -1), P(j, u0, -1), j ? 0.1 : -0.1);
  const eye = at3(a.butt, a.pt, AXE2_LEN - 4);
  b.block('mhead', iron, at3(eye, a.out, -0.2, a.pt, -1), mul(a.out, 4.0), mul(n, 3.8), mul(a.pt, 14));
  for (const [h, t] of [[8, 0.05], [-10, -0.04]]) b.block(`mband${h}`, rust, at3(eye, a.out, -0.2, a.pt, h), mul(a.out, 4.3), mul(n, 4.1), mul(a.pt, 1.7), t);
  b.loft('mpoll', iron, [[-3.5, 9, 3.4], [-8.5, 9.5, 4.0], [-11, 8, 3.4]].map(([x, h, w]) => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([p, q]) => at3(eye, a.out, x, n, p * w, a.pt, q * h - 1))), { cap: [true, true] });
  for (let k = 0; k < 4; k++) b.glows.push({ a: onBlade(a, -1 + k / 2, 1), b: onBlade(a, -0.5 + k / 2, 1), r: 24, k: 0.5 });
}
const OLD_BLADE = /^(head|poll|blade|bevel|tassel|cap)$/;
/** The new blade in the place of the old one. */
function newBlade(b: Solid7, a: Axe | null): void {
  const nm = b.partNames();
  for (const q of b.tris) if (OLD_BLADE.test(nm[q.g])) (q as { p: unknown }).p = [[0, 0, 40], [0, 0, 40], [0, 0, 40]];
  b.fire = LIGHT;
  if (a) hisAxe(b, a);
}
/** The axe alone (thrown, stuck, lying): its haft with it. */
export function axeAlone(a: Axe): Solid7 {
  const b = new Solid7(), n = norm(cross(a.pt, a.out)), wood = b.stuff({ ramp: ramp7('#140a26', '#2a1634', '#4a2a40', '#744a48', '#a27256', '#cea070', '#f2d2a0'), gain: 1.3, lift: -0.04, bold: 1.6 }), iron = b.stuff({ ramp: IRON, gain: 1.3, lift: -0.08, bold: 1.3 });
  b.fire = LIGHT;
  const hx = (h: number, r: number): V3[] => ring(at3(a.butt, a.pt, h), mul(a.out, r * 1.12), mul(n, r), 6, undefined, 30);
  b.loft('haft', wood, [0, 22, 46, 74, AXE2_LEN + 2].map((h) => hx(h, 1.7)), { cap: [true, true] });
  for (const h of [16, 40, 66]) b.loft(`band${h}`, iron, [hx(h - 1.2, 2.4), hx(h + 1.2, 2.4)], { cap: [true, true] });
  b.loft('spike', iron, [hx(5, 2.2), hx(-1, 2.1), hx(-9, 0.35)], { cap: [true, true] });
  hisAxe(b, a);
  return b;
}

// --- THE HEADS HE HAS TAKEN: three men's, each his own: one ash-skinned and bald, one olive with dark hair, one brown with a beard ------------------------------
const PIT = ramp7('#0a0416', '#0a0416', '#0e061a', '#120820', '#160a26', '#1a0c2a', '#1e0e2e');
const SKIN = [ramp7('#1c1626', '#302636', '#4a3e48', '#665a5e', '#807472', '#9a8e86', '#b2a69a'), ramp7('#18121e', '#2e2228', '#483a30', '#64543e', '#7e6c4c', '#96845e', '#ae9c74'), ramp7('#160c1a', '#2a1824', '#42282c', '#5c3a34', '#764c3e', '#8e614c', '#a6785e')];
const HAIR = ramp7('#0a0614', '#140c1e', '#1e1428', '#2a1c32', '#38283c', '#483648', '#5a4656'), GORE = ramp7('#0e0418', '#1c0820', '#300a26', '#480e2a', '#601430', '#761c36', '#8a2a3e');
const AMBER = ramp7('#6e5020', '#7a5a24', '#866428', '#92702e', '#9e7c36', '#a88840', '#b2944c'), TOOTH = ramp7('#1e1626', '#342a34', '#50443e', '#6c5e4c', '#84745c', '#98886c', '#a8987a');
/** `c` its middle, `f` the way it looks, `u0` up; `gape` how far its mouth is open; `awake`: its eyes, one of them, or none open. */
export function head(b: Solid7, c: V3, f: V3, u0: V3, r: number, gape: number, who: number, i = 0, awake = 2): void {
  const u = sq(u0, f), l = cross(u, f), k = `h${who}${i}`, skin = b.stuff({ ramp: SKIN[who % 3], gain: 1.35, lift: 0, edge: true, whole: 3 }), hair = b.stuff({ ramp: HAIR, gain: 1.2, lift: 0.02, edge: true }), pit = b.stuff({ ramp: PIT, takes: 0 }), gore = b.stuff({ ramp: GORE, gain: 1.1, lift: 0 }), eye = b.stuff({ ramp: AMBER, gain: 0.5, bold: 1.8 }), tooth = b.stuff({ ramp: TOOTH, gain: 0.8 });
  const P = (x: number, y: number, z: number): V3 => at3(c, f, x * r, l, y * r, u, z * r);
  // (a ring of eight round it at height z: how far it reaches before, behind and to its sides; its brow and its jaw square)
  const rg = (z: number, fr: number, bk: number, w: number, up = 0): V3[] => ([[1, 0.42], [0.62, 0.9], [-0.35, 1], [-0.95, 0.5], [-0.95, -0.5], [-0.35, -1], [0.62, -0.9], [1, -0.42]] as const).map(([x, y]) => P(x > 0 ? x * fr : x * bk, y * w, z + (x > 0 ? up : 0)));
  const drop = gape * 0.42;
  b.loft(`${k}skull`, skin, [rg(-0.42, 0.8, 0.62, 0.62), rg(-0.12, 0.84, 0.86, 0.72), rg(0.14, 0.76, 0.98, 0.76), rg(0.4, 0.88, 1.02, 0.78), rg(0.76, 0.66, 0.9, 0.66), rg(0.98, 0.24, 0.5, 0.34)], { cap: [true, true], dk: (q, j) => (q === 1 ? -0.12 : j === 0 || j === 7 ? 0.04 : -0.02) });
  // the jaw, let down as the mouth opens, and the dark of the mouth with a few poor teeth in it
  b.loft(`${k}maw`, pit, [rg(-0.4, 0.78, 0.2, 0.5), rg(-0.56 - drop, 0.74, 0.2, 0.46)], { cap: [true, true] });
  b.loft(`${k}jaw`, skin, [rg(-0.5 - drop, 0.82, 0.55, 0.58, -0.02), rg(-0.78 - drop, 0.84, 0.4, 0.46, -0.02), rg(-0.98 - drop, 0.62, 0.1, 0.28)], { cap: [true, true], dk: () => -0.05 });
  if (gape > 0.25) for (const y of [-0.28, -0.08, 0.2]) b.block(`${k}t${y}`, tooth, P(0.76, y, -0.47), mul(f, 0.05 * r), mul(l, 0.07 * r), mul(u, 0.09 * r));
  // the neck where the axe went through
  b.loft(`${k}neck`, gore, [rg(-0.4, 0.1, 0.6, 0.42), rg(-1.0, 0.0, 0.62, 0.38)], { cap: [false, true] });
  // nose, brow, eyes: shut, a dark slit under a heavy lid; open, dull amber in a dark hole
  b.loft(`${k}nose`, skin, [[P(0.84, 0.07, 0.3), P(0.84, -0.07, 0.3), P(0.78, 0, 0.3)], [P(1.12, 0.17, -0.14), P(1.12, -0.17, -0.14), P(0.78, 0, -0.14)]], { cap: [true, true], dk: (_q, j) => (j === 0 ? 0.16 : -0.1) });
  for (const [q, y] of [[0, 0.38], [1, -0.38]] as const) {
    const open = awake > q;
    b.block(`${k}pit${q}`, pit, P(0.8, y, 0.12), mul(f, 0.08 * r), mul(l, 0.23 * r), mul(u, (open ? 0.16 : 0.06) * r));
    if (open) b.block(`${k}eye${q}`, eye, P(0.89, y * 0.95, 0.11), mul(f, 0.03 * r), mul(l, 0.1 * r), mul(u, 0.09 * r));
    else b.block(`${k}lid${q}`, skin, P(0.84, y, 0.2), mul(f, 0.08 * r), mul(l, 0.23 * r), mul(u, 0.07 * r), 0.08);
    b.block(`${k}brow${q}`, who % 3 === 0 ? skin : hair, P(0.92, y * 0.98, 0.36), mul(f, 0.07 * r), mul(l, 0.27 * r), mul(u, 0.07 * r), who % 3 === 0 ? 0.14 : 0);
    b.block(`${k}ear${q}`, skin, P(-0.12, y * 2.05, 0.08), mul(f, 0.13 * r), mul(l, 0.07 * r), mul(u, 0.2 * r), -0.08);
  }
  if (who % 3 !== 0) {
    // hair: in thick locks, back from the brow and down behind
    b.loft(`${k}hair`, hair, [rg(0.5, 0.86, 1.12, 0.88, 0.06), rg(0.86, 0.66, 0.98, 0.74), rg(1.1, 0.2, 0.52, 0.36)], { cap: [true, true], dk: (_q, j) => (j % 2 ? 0.12 : -0.06) });
    b.loft(`${k}nape`, hair, [0.7, 0.2, -0.34, -0.82].map((z, q) => ([[-0.3, 0.86], [-1.12, 0.52], [-1.16, 0], [-1.12, -0.52], [-0.3, -0.86], [-0.62, 0]] as const).map(([x, y]) => P(x * (1 - 0.06 * q), y * (1 - 0.1 * q), z - (q === 3 ? 0.14 * ((Math.abs(y * 10) | 0) % 3) : 0)))), { cap: [true, true], dk: (_q, j) => (j % 2 ? 0.12 : -0.06) });
  }
  if (who % 3 === 2) b.loft(`${k}beard`, hair, [rg(-0.42 - drop * 0.6, 0.9, 0.1, 0.68, -0.04), rg(-0.86 - drop, 0.98, 0.0, 0.6, -0.04), rg(-1.36 - drop, 0.8, -0.2, 0.3)], { cap: [false, true], dk: (_q, j) => (j % 2 ? 0.12 : -0.05) });
}
/** His basket, on its side or upright (`tip` 0 standing to 1 kicked over). */
export function basket(b: Solid7, tip: number): void {
  const w = b.stuff({ ramp: ramp7('#140c22', '#261730', '#3e2937', '#5b413e', '#7a5a46', '#9a7a54', '#bfa074'), gain: 1.3, lift: -0.02, edge: true, bold: 1.2 }), dark = b.stuff({ ramp: PIT, takes: 0 });
  const ax = norm([Math.sin(tip * 1.75) * 0.62, -Math.sin(tip * 1.75) * 0.78, Math.cos(tip * 1.75)] as V3), u = sq([0.01, 0, 1], ax), l = cross(ax, u), c: V3 = [tip * 6, 0, 16 - tip * 3], rg = (d: number, r: number): V3[] => ring(at3(c, ax, d), mul(u, r), mul(l, r), 14);
  b.loft('bk', w, [rg(-15, 10), rg(-9, 12), rg(-3, 12.6), rg(3, 13.6), rg(9, 14.2), rg(14, 15)], { cap: [true, false], back: w, dk: (i, j) => ((i + j) % 2 ? -0.07 : 0.02) });
  b.loft('bkrim', w, [rg(13, 15.8), rg(16, 16), rg(16, 13.8)], {}); b.loft('bkin', dark, [rg(8, 12.5), rg(9, 0.5)], { cap: [false, true] });
  // (three heads, each turned its own way, in straw; the one before has an eye open on whoever comes)
  if (tip < 0.5) {
    const straw = b.stuff({ ramp: ramp7('#1a1022', '#2e2030', '#473638', '#645040', '#80694a', '#9a8258', '#b29a6c'), gain: 1.2, lift: -0.02, bold: 1.2 });
    head(b, [c[0] + 9, c[1] + 6, c[2] + 27], norm([0.55, -0.8, 0.22]), [0.3, 0.1, 1], 11.5, 0.45, 1, 1, 0);
    head(b, [c[0] - 10, c[1] - 1, c[2] + 23], norm([-0.42, -0.88, 0.2]), [-0.3, 0, 1], 11.5, 0.12, 0, 2, 0);
    head(b, [c[0] + 5, c[1] - 11, c[2] + 17], norm([0.14, -0.94, 0.38]), [0.1, 0, 1], 12.5, 0.3, 2, 3, 1);
    for (let q = 0; q < 13; q++) { const an = q * 1.07 + 0.3, x = Math.cos(an), y = Math.sin(an), out = 4 + 5 * hash(q, 2, 7), at0: V3 = [c[0] + x * 13, c[1] + y * 13, c[2] + 15.5]; b.loft(`straw${q}`, straw, along([{ p: at0, x: 1.3, y: 1.3 }, { p: [at0[0] + x * out, at0[1] + y * out, at0[2] + 5 * hash(q, 5, 7) - 3], x: 1, y: 1 }], [0, 0, 1], 3), { cap: [true, true] }); }
  }
}

// --- HIS NEW MOVES: his hands said, the axe in them ----------------------------------------------------------------------------------------------------------
type Foot = Plant & { lift?: number };
interface Hold { az?: number; twist?: number; px?: number; py?: number; pz?: number; lean?: number; bend?: number; hunch?: number; rh: V3; pt: V3; out: V3; hold?: number; lh?: V3 | number; le?: V3; re?: V3; L: Foot; R: Foot; look?: readonly [number, number, number] }
const handsOf = (h: Hold): Partial<Bones> => {
  const pt = norm(h.pt), hold = h.hold ?? 40, butt = at3(h.rh, pt, -hold);
  const st: Stand = { az: h.az ?? -20, twist: h.twist ?? 0, px: h.px ?? 0, py: h.py ?? 0, pz: h.pz ?? -4, lean: h.lean ?? 6, bend: h.bend ?? 6, hunch: h.hunch ?? 4, eye: at3(h.rh, pt, AXE2_LEN - hold), pt, out: sq(h.out, pt), hold,
    lh: typeof h.lh === 'number' ? at3(butt, pt, h.lh) : h.lh ?? [16, 14, 58], le: h.le ?? [-0.2, 0.8, -0.6], re: h.re ?? [-0.3, -0.8, -0.5] };
  const feet = { ...footOn(B, 'L', h.L, h.L.lift ?? 0), ...footOn(B, 'R', h.R, h.R.lift ?? 0) }, k = h.look ?? [0, -10, 0];
  return { ...bonesOf(st, feet), faceTurn: k[0], faceUp: k[1], faceTilt: k[2] };
};
const over = (p: V3): V3 => { const q = norm(p); return [q[2], 0, -q[0]]; };
const flat = (p: V3): V3 => { const q = norm(p); return norm([-q[1], q[0], 0]); };
/** (a flat stroke's blade tipped toward the eye: seen from above its broad side is what one sees) */
const tipped = (p: V3, k = 0.12): V3 => { const q = norm(p), f = flat(q); return norm([f[0], f[1], k]); };
const FL: Foot = { at: [14, 12], turn: 12 }, FR: Foot = { at: [-13, -11], turn: -26 };
/** His stand as these moves say it. */
const G: Hold = { az: -34, twist: 6, pz: -5, rh: [4, -22, 68], pt: [-0.42, -0.2, 0.88], out: [-0.1, -1, 0], hold: 50, lh: [18, 13, 60], L: FL, R: FR };
const S = {
  // THE STROKE
  coil: { az: -30, twist: -30, px: -9, pz: -12, lean: -2, bend: -2, rh: [-6, -20, 98], pt: [-0.86, -0.3, 0.3], out: over([-0.86, -0.3, 0.3]), hold: 34, lh: 8, le: [0.3, 0.9, 0.1], re: [-0.7, -0.6, 0.1], L: { at: [20, 9], turn: 6 }, R: { at: [-18, -10], turn: -40 }, look: [0, -12, 8] },
  up: { az: -24, twist: -36, px: -8, pz: -6, lean: -11, bend: -11, rh: [-8, -18, 110], pt: [-0.8, -0.28, 0.42], out: over([-0.8, -0.28, 0.42]), hold: 34, lh: 8, le: [0.3, 0.9, 0.1], re: [-0.7, -0.6, 0.1], L: { at: [22, 8], turn: 6, lift: 11, pitch: -14 }, R: { at: [-18, -10], turn: -40 }, look: [0, -12, 8] },
  top: { az: -10, twist: -8, px: 5, pz: -5, lean: 8, bend: 8, rh: [16, -10, 116], pt: [0.25, -0.12, 0.96], out: over([0.25, -0.12, 0.96]), hold: 34, lh: 8, L: { at: [36, 8], turn: 4, lift: 4 }, R: { at: [-18, -10], turn: -30, pitch: 20 } },
  hit: { az: 6, twist: 16, px: 18, pz: -18, lean: 27, bend: 21, rh: [46, 0, 50], pt: [0.94, 0.12, -0.34], out: over([0.94, 0.12, -0.34]), hold: 32, lh: 6, L: { at: [44, 7], turn: 2 }, R: { at: [-20, -10], turn: -24, pitch: 38 }, look: [4, -18, 0] },
  thru: { az: 14, twist: 34, px: 17, pz: -18, lean: 26, bend: 21, rh: [42, 16, 46], pt: [0.74, 0.6, -0.3], out: [-0.2, 0.5, -0.84], hold: 32, lh: 7, L: { at: [44, 7], turn: 8 }, R: { at: [-18, -12], turn: -20, pitch: 38 }, look: [16, -16, 0] },
  past: { az: 18, twist: 46, px: 14, pz: -16, lean: 24, bend: 20, rh: [32, 26, 46], pt: [0.3, 0.93, -0.22], out: [-0.45, 0.35, -0.8], hold: 32, lh: 8, le: [-0.4, 0.8, 0.2], L: { at: [44, 7], turn: 12 }, R: { at: [-14, -14], turn: -20, pitch: 34 }, look: [26, -16, 0] },
  // (the same with a dead edge: his hands far up the haft, a short chop from the elbows)
  dcoil: { az: -30, twist: -24, px: -5, pz: -9, lean: 2, bend: 2, rh: [0, -20, 92], pt: [-0.6, -0.3, 0.72], out: over([-0.6, -0.3, 0.72]), hold: 62, lh: 26, le: [0.3, 0.9, 0], re: [-0.7, -0.6, -0.1], L: { at: [16, 10], turn: 6 }, R: { at: [-15, -10], turn: -40 }, look: [0, -14, 8] },
  dhit: { az: -4, twist: 12, px: 9, pz: -13, lean: 22, bend: 18, rh: [32, -2, 50], pt: [0.86, 0.1, -0.5], out: over([0.86, 0.1, -0.5]), hold: 62, lh: 26, L: { at: [26, 9], turn: 4 }, R: { at: [-16, -10], turn: -26, pitch: 30 }, look: [4, -20, 0] },
  dpast: { az: 6, twist: 26, px: 9, pz: -13, lean: 22, bend: 18, rh: [28, 10, 48], pt: [0.62, 0.6, -0.5], out: [-0.4, 0.4, -0.82], hold: 62, lh: 26, L: { at: [26, 9], turn: 6 }, R: { at: [-16, -10], turn: -26, pitch: 28 }, look: [14, -20, 0] },
  // HEADS WILL ROLL
  kick0: { az: -14, twist: 14, px: -4, pz: -10, lean: 8, rh: [-4, -22, 80], pt: [-0.9, -0.12, 0.42], out: over([-0.9, -0.12, 0.42]), hold: 42, lh: [14, 18, 62], L: { at: [14, 9], turn: 10 }, R: { at: [-34, -8], turn: -6, lift: 22, pitch: 40 }, look: [0, -24, 0] },
  kick: { az: 14, twist: -26, px: -5, pz: -3, lean: -18, bend: -5, rh: [-8, -26, 82], pt: [-0.92, -0.16, 0.36], out: over([-0.92, -0.16, 0.36]), hold: 42, lh: [16, 34, 82], le: [-0.4, 0.9, 0], L: { at: [4, 8], turn: 16, pitch: 14 }, R: { at: [64, -4], turn: 0, lift: 42, pitch: -30 }, look: [0, -16, -6] },
  bit0: { az: 14, twist: 20, px: -12, pz: -9, lean: -22, bend: -14, hunch: 0, rh: [-18, -30, 56], pt: [-0.86, -0.34, -0.1], out: [0.1, -0.2, 1], hold: 44, lh: [54, 8, 92], le: [0, 0.4, -0.9], L: { at: [22, 11], turn: 20, lift: 10, pitch: -22 }, R: { at: [-20, -11], turn: -50 }, look: [10, 14, 14] },
  bit1: { az: 34, twist: 34, px: -7, pz: -13, lean: 4, bend: 6, hunch: 0, rh: [-20, -28, 60], pt: [-0.84, -0.4, 0.04], out: [0.1, -0.2, 1], hold: 44, lh: [38, 30, 58], le: [0, 0.6, -0.6], L: { at: [22, 13], turn: 26 }, R: { at: [-20, -11], turn: -44, lift: 7, pitch: 24 }, look: [30, -16, -10] },
  // FROM THE WALL
  spring: { az: -10, twist: -6, px: -2, pz: -26, lean: 22, bend: 18, rh: [4, -20, 58], pt: [-0.9, -0.2, 0.36], out: over([-0.9, -0.2, 0.36]), hold: 36, lh: [-14, 20, 40], L: { at: [14, 10], turn: 4 }, R: { at: [-16, -10], turn: -20, pitch: 24 }, look: [0, 10, 0] },
  soar: { az: 0, twist: 10, px: 6, pz: 12, lean: 14, bend: 4, rh: [10, -18, 98], pt: [-0.9, -0.12, 0.42], out: over([-0.9, -0.12, 0.42]), hold: 36, lh: [26, 24, 92], L: { at: [20, 7], turn: 0, lift: 52, pitch: 20 }, R: { at: [-32, -7], turn: 0, lift: 40, pitch: 70 }, look: [0, 0, 0] },
  runA: { az: 0, twist: 12, px: 6, pz: -5, lean: 26, bend: 10, hunch: 6, rh: [14, -16, 84], pt: [-0.92, -0.1, 0.38], out: over([-0.92, -0.1, 0.38]), hold: 36, lh: [28, 14, 66], le: [-0.8, 0.4, -0.4], L: { at: [-30, 5], turn: 0, lift: 24, pitch: 62 }, R: { at: [32, -5], turn: 0, lift: 4, pitch: -18 }, look: [0, -4, 0] },
  runB: { az: 0, twist: 0, px: 6, pz: -9, lean: 26, bend: 10, hunch: 6, rh: [13, -16, 81], pt: [-0.92, -0.1, 0.36], out: over([-0.92, -0.1, 0.36]), hold: 36, lh: [8, 20, 58], le: [-0.8, 0.4, -0.4], L: { at: [2, 5], turn: 0, lift: 22, pitch: 30 }, R: { at: [0, -5], turn: 0, lift: 0 }, look: [0, -4, 0] },
  runC: { az: 0, twist: -10, px: 6, pz: -5, lean: 26, bend: 10, hunch: 6, rh: [12, -16, 84], pt: [-0.92, -0.1, 0.38], out: over([-0.92, -0.1, 0.38]), hold: 36, lh: [-12, 22, 60], le: [-0.8, 0.4, -0.4], L: { at: [32, 5], turn: 0, lift: 4, pitch: -18 }, R: { at: [-30, -5], turn: 0, lift: 24, pitch: 62 }, look: [0, -4, 0] },
  runD: { az: 0, twist: 0, px: 6, pz: -9, lean: 26, bend: 10, hunch: 6, rh: [13, -16, 81], pt: [-0.92, -0.1, 0.36], out: over([-0.92, -0.1, 0.36]), hold: 36, lh: [8, 20, 58], le: [-0.8, 0.4, -0.4], L: { at: [0, 5], turn: 0, lift: 0 }, R: { at: [2, -5], turn: 0, lift: 22, pitch: 30 }, look: [0, -4, 0] },
  leap: { az: -6, twist: -14, px: 4, pz: 6, lean: -18, bend: -24, hunch: 0, rh: [0, -9, 134], pt: [-0.84, -0.06, 0.54], out: over([-0.84, -0.06, 0.54]), hold: 26, lh: 6, le: [0.5, 0.8, 0.2], re: [0.4, -0.8, 0.2], L: { at: [26, 8], turn: 0, lift: 40, pitch: 24 }, R: { at: [-30, -8], turn: 0, lift: 36, pitch: 66 }, look: [0, -34, 0] },
  slam: { az: 0, twist: 4, px: 12, pz: -26, lean: 30, bend: 26, rh: [42, -2, 42], pt: [0.9, 0.02, -0.44], out: over([0.9, 0.02, -0.44]), hold: 32, lh: 6, L: { at: [30, 9], turn: 4 }, R: { at: [-22, -10], turn: -20, pitch: 48 }, look: [0, -14, 0] },
  haulA: { az: 0, twist: 0, px: -20, pz: -17, lean: -26, bend: 6, hunch: 8, rh: [22, -3, 58], pt: [0.74, 0, -0.67], out: [-0.67, 0, -0.74], hold: 36, lh: 8, L: { at: [26, 8], turn: 4, pitch: -16 }, R: { at: [-8, -11], turn: -34 }, look: [0, -24, 0] },
  haulB: { az: 0, twist: 8, px: -6, pz: -20, lean: 4, bend: 16, hunch: 12, rh: [24, -3, 56], pt: [0.74, 0, -0.67], out: [-0.67, 0, -0.74], hold: 36, lh: 8, L: { at: [26, 8], turn: 4 }, R: { at: [-8, -11], turn: -34 }, look: [0, -30, 6] },
  // HE HONES (his block under him)
  sit: { az: 4, twist: -8, px: -8, pz: -36, lean: 16, bend: 12, hunch: 14, rh: [26, 4, 46], pt: [0.12, -1, 0.1], out: [-0.3, 0, 0.95], hold: 62, lh: [34, -40, 92], le: [0.4, 0.7, -0.4], re: [-0.3, -0.8, -0.3], L: { at: [30, 14], turn: 18 }, R: { at: [26, -14], turn: -20 }, look: [-34, -26, -12] },
  // THE AXE GOES ROUND
  cast0: { az: -44, twist: -52, px: -9, pz: -11, lean: -2, bend: 0, rh: [-24, -30, 82], pt: [-0.72, -0.66, 0.2], out: tipped([-0.72, -0.66, 0.2]), hold: 24, lh: [26, 14, 82], L: { at: [22, 9], turn: 0 }, R: { at: [-18, -10], turn: -50 } },
  cast: { az: 26, twist: 36, px: 20, pz: -14, lean: 24, bend: 16, rh: [58, 12, 88], pt: [0.96, 0.2, 0.1], out: tipped([0.96, 0.2, 0.1]), hold: 24, lh: [-22, 26, 66], le: [-0.6, 0.6, 0.2], re: [0.1, -0.8, -0.5], L: { at: [38, 7], turn: 10 }, R: { at: [-30, -8], turn: -10, lift: 20, pitch: 66 }, look: [6, 0, 0] },
  gA: { az: 0, twist: 14, px: 6, pz: -8, lean: 24, bend: 12, rh: [36, -16, 74], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [24, 20, 60], re: [-0.2, -0.9, 0], le: [-0.2, 0.9, -0.2], L: { at: [-28, 6], turn: 0, lift: 22, pitch: 60 }, R: { at: [30, -6], turn: 0, lift: 3, pitch: -16 }, look: [0, -8, 0] },
  gB: { az: 0, twist: 0, px: 6, pz: -12, lean: 24, bend: 12, rh: [30, -18, 66], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [30, 20, 66], re: [-0.2, -0.9, 0], le: [-0.2, 0.9, -0.2], L: { at: [2, 6], turn: 0, lift: 20, pitch: 30 }, R: { at: [0, -6], turn: 0 }, look: [0, -8, 0] },
  gC: { az: 0, twist: -14, px: 6, pz: -8, lean: 24, bend: 12, rh: [24, -18, 60], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [36, 18, 74], re: [-0.2, -0.9, 0], le: [-0.2, 0.9, -0.2], L: { at: [30, 6], turn: 0, lift: 3, pitch: -16 }, R: { at: [-28, -6], turn: 0, lift: 22, pitch: 60 }, look: [0, -8, 0] },
  gD: { az: 0, twist: 0, px: 6, pz: -12, lean: 24, bend: 12, rh: [30, -18, 66], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [30, 20, 66], re: [-0.2, -0.9, 0], le: [-0.2, 0.9, -0.2], L: { at: [0, 6], turn: 0 }, R: { at: [2, -6], turn: 0, lift: 20, pitch: 30 }, look: [0, -8, 0] },
  claw0: { az: -30, twist: -40, px: -4, pz: -12, lean: 4, bend: 4, rh: [-18, -34, 96], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [34, 14, 78], re: [-0.6, -0.6, 0.2], L: { at: [20, 9], turn: 4 }, R: { at: [-18, -10], turn: -34, pitch: 20 }, look: [0, -12, 0] },
  claw: { az: 18, twist: 34, px: 18, pz: -18, lean: 28, bend: 20, rh: [60, 14, 48], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [2, 30, 56], re: [0.1, -0.9, -0.2], L: { at: [40, 8], turn: 8 }, R: { at: [-22, -10], turn: -16, pitch: 42 }, look: [8, -20, 0] },
  reachA: { az: 10, twist: 22, px: 8, pz: -2, lean: 6, bend: -10, rh: [40, -14, 130], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [10, 30, 72], re: [0.2, -0.8, -0.4], L: { at: [16, 11], turn: 20 }, R: { at: [-15, -11], turn: -30, pitch: 16 }, look: [-6, 22, -6] },
  catch: { az: 24, twist: 20, px: -8, pz: -12, lean: -6, bend: 2, rh: [16, -30, 92], pt: [-0.5, -0.6, 0.62], out: over([-0.5, -0.6, 0.62]), hold: 40, lh: [10, 30, 64], L: { at: [18, 12], turn: 24 }, R: { at: [-20, -12], turn: -40 }, look: [-10, 0, 0] },
  miss: { az: 40, twist: 24, px: -8, pz: -6, lean: -12, bend: -10, rh: [16, -34, 124], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [8, 34, 70], re: [0.2, -0.8, -0.4], L: { at: [16, 12], turn: 30, lift: 10, pitch: -20 }, R: { at: [-16, -12], turn: -40 }, look: [-26, 24, -10] },
  missB: { az: 54, twist: 30, px: 2, pz: -16, lean: 18, bend: 14, rh: [30, -20, 60], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [20, 34, 52], re: [0.1, -0.9, -0.2], L: { at: [26, 14], turn: 40 }, R: { at: [-14, -12], turn: -20, pitch: 30 }, look: [40, -10, 0] },
  // AT THE HEIGHT OF YOUR NECK
  wind: { az: -36, twist: -58, px: -5, pz: -20, lean: 10, bend: 10, rh: [-16, -32, 66], pt: [-0.72, -0.66, 0.2], out: tipped([-0.72, -0.66, 0.2], 0.2), hold: 26, lh: 6, le: [0.4, 0.6, -0.5], re: [-0.8, -0.3, -0.4], L: { at: [28, 13], turn: 0 }, R: { at: [-22, -14], turn: -54 }, look: [4, -10, 10] },
  wind2: { az: -40, twist: -64, px: -8, pz: -23, lean: 12, bend: 11, rh: [-20, -32, 66], pt: [-0.8, -0.56, 0.2], out: tipped([-0.8, -0.56, 0.2], 0.2), hold: 22, lh: 5, le: [0.4, 0.6, -0.5], re: [-0.8, -0.3, -0.4], L: { at: [28, 13], turn: 0 }, R: { at: [-22, -14], turn: -54 }, look: [6, -10, 10] },
  side: { az: -12, twist: -18, px: 4, pz: -22, lean: 14, bend: 8, rh: [26, -34, 62], pt: [0.3, -0.95, 0.04], out: tipped([0.3, -0.95, 0.04]), hold: 12, lh: 2, L: { at: [36, 13], turn: 6 }, R: { at: [-24, -13], turn: -44, pitch: 14 }, look: [0, -12, 0] },
  sweep: { az: 8, twist: 14, px: 9, pz: -23, lean: 15, bend: 8, rh: [46, -4, 62], pt: [0.99, 0.02, 0.04], out: tipped([0.99, 0.02, 0.04]), hold: 12, lh: 2, L: { at: [38, 13], turn: 12 }, R: { at: [-26, -12], turn: -36, pitch: 24 }, look: [0, -12, 0] },
  swept: { az: 40, twist: 46, px: 10, pz: -21, lean: 16, bend: 8, rh: [26, 40, 62], pt: [0.1, 0.99, 0.05], out: tipped([0.1, 0.99, 0.05]), hold: 12, lh: 2, le: [-0.6, 0.5, -0.4], L: { at: [38, 13], turn: 30 }, R: { at: [-20, -18], turn: -10, pitch: 34 }, look: [20, -12, 0] },
  round: { az: 62, twist: 56, px: 6, pz: -17, lean: 12, bend: 8, rh: [2, 38, 64], pt: [-0.62, 0.76, 0.16], out: tipped([-0.62, 0.76, 0.16]), hold: 16, lh: 4, le: [-0.6, 0.3, -0.4], L: { at: [36, 13], turn: 40 }, R: { at: [-16, -18], turn: 6, pitch: 38 }, look: [40, -10, 0] },
  // HIS OWN GALLOWS ON HIM
  under0: { az: -6, twist: -4, px: -4, pz: -8, lean: -16, bend: -12, rh: [16, -13, 126], pt: [0, 0, 1], out: [1, 0, 0], hold: 40, lh: [20, 14, 130], le: [0.5, 0.5, -0.5], re: [0.5, -0.5, -0.5], L: { at: [20, 13], turn: 16 }, R: { at: [-20, -13], turn: -30 }, look: [0, 40, 0] },
  under: { az: 10, twist: -8, px: -10, pz: -36, lean: 26, bend: 30, hunch: 16, rh: [34, -12, 26], pt: [0, 0, 1], out: [1, 0, 0], hold: 40, lh: [36, 16, 24], le: [-0.4, 0.7, 0.2], re: [-0.4, -0.7, 0.2], L: { at: [22, 14], turn: 20 }, R: { at: [-26, -13], turn: -30, pitch: 62 }, look: [0, -34, 0] },
  underB: { az: 10, twist: 4, px: -8, pz: -31, lean: 14, bend: 18, hunch: 14, rh: [34, -13, 32], pt: [0, 0, 1], out: [1, 0, 0], hold: 40, lh: [32, 18, 60], le: [-0.4, 0.7, 0.2], re: [-0.4, -0.7, 0.2], L: { at: [22, 14], turn: 20 }, R: { at: [-26, -13], turn: -30, pitch: 62 }, look: [0, 0, 6] },
} satisfies Record<string, Hold>;

type Ease = 'in' | 'out' | 'io' | 'lin' | 'hold';
type K = readonly [number, keyof typeof S | 'G' | 'R', Ease?];
export interface HfMove {
  /** Pictures, so many a second; whether it goes round. */
  n: number; fps: number; loop?: boolean;
  keys: readonly K[];
  /** The axe is not in his hands (from then on). */
  free?: boolean | number;
  /** The air he goes through: from when to when, along his front and his left, and how much his coat is laid out. */
  air?: readonly (readonly [number, number, number, number, number, number])[];
  /** When the blade's own path is seen behind it. */
  sweep?: readonly [number, number];
  /** Where and when it bites the floor. */
  bite?: readonly [number, number];
  eyes?: number;
  more?: (b: Solid7, m: Moment, i: number) => void;
}
const stoneAt = (y: number): V3 => { const p = S.sit as Hold, e: Axe = { butt: at3(p.rh, norm(p.pt), -62), pt: norm(p.pt), out: sq(p.out, norm(p.pt)) }; return at3(onBlade(e, y, 1), e.out, 6); };
const HONE_N = 14;
/** The stone on his edge, picture `i` of the round: drawn from the beard to the upper corner, lifted, and back. */
const honeY = (i: number): readonly [number, number] => (i < 9 ? [-0.7 + (1.5 * i) / 8, 0] : [0.8 - (1.5 * (i - 8)) / 6, 9]);
const NEW: Readonly<Record<string, HfMove>> = {
  stroke: { n: 32, fps: 24, keys: [[0, 'R'], [0.26, 'coil', 'io'], [0.6, 'up', 'io'], [0.7, 'top', 'in'], [0.78, 'hit', 'lin'], [0.86, 'thru', 'lin'], [0.98, 'past', 'out'], [1.1, 'past', 'hold'], [1.32, 'R', 'io']], air: [[0.62, 0.98, -1500, -500, 0.45, 0]], sweep: [0.66, 1.0], bite: [0.78, 1.1] },
  strokeD: { n: 26, fps: 24, keys: [[0, 'R'], [0.34, 'dcoil', 'io'], [0.66, 'dcoil', 'hold'], [0.76, 'dhit', 'in'], [0.88, 'dpast', 'out'], [1.06, 'R', 'io']], air: [[0.66, 0.9, -900, -300, 0.2, 0]], sweep: [0.68, 0.86], bite: [0.76, 0.6] },
  kick: { n: 20, fps: 20, keys: [[0, 'R'], [0.24, 'kick0', 'io'], [0.4, 'kick', 'in'], [0.56, 'kick', 'hold'], [0.96, 'R', 'io']], air: [[0.24, 0.6, -1300, 0, 0.55, 0]] },
  bit: { n: 12, fps: 14, loop: true, keys: [[0, 'bit0'], [0.21, 'bit1', 'io'], [0.43, 'bit0', 'io'], [0.64, 'bit1', 'io'], [0.857, 'bit0', 'io']], eyes: 1.6, more: (b, m, i) => { const s = m.s; head(b, at3(lerp3(s.handL, s.elbowL, 0.12), [0, 0, 1], 4, [1, 0, 0], 9), norm([-0.6, -0.7, -0.1]), [0.1, 0, 1], 11.5, i % 3 === 1 ? 0.35 : 0.9, 1); } },
  spring: { n: 12, fps: 20, keys: [[0, 'R'], [0.2, 'spring', 'io'], [0.32, 'soar', 'in'], [0.6, 'runA', 'io']], air: [[0.24, 0.6, -900, 0, 0.6, 0]] },
  run: { n: 8, fps: 16, loop: true, keys: [[0, 'runA'], [0.125, 'runB', 'io'], [0.25, 'runC', 'io'], [0.375, 'runD', 'io'], [0.5, 'runA', 'io']], air: [[-9, 9, -1900, 0, 0.85, 0]] },
  leap: { n: 40, fps: 24, keys: [[0, 'runA'], [0.22, 'leap', 'io'], [0.56, 'leap', 'hold'], [0.66, 'slam', 'in'], [0.92, 'slam', 'hold'], [1.24, 'haulB', 'io'], [1.62, 'R', 'io']], air: [[0, 0.62, -1500, 0, 0.7, 300]], sweep: [0.57, 0.76], bite: [0.66, 1.5], eyes: 1.5 },
  haul: { n: 10, fps: 12, loop: true, keys: [[0, 'haulB'], [0.36, 'haulA', 'io'], [0.56, 'haulA', 'hold'], [0.833, 'haulB', 'io']] },
  hone: { n: HONE_N, fps: 14, loop: true, keys: [], more: (b, m, i) => {
    const e = norm(S.sit.pt as V3), q = sq(S.sit.out as V3, e), g = b.stuff({ ramp: ramp7('#24223a', '#34324c', '#5e5b7c', '#8884a4', '#aaa6c0', '#c8c4d4', '#e4e0e8'), gain: 1.2 }), way = at3(e, q, -honeY(i)[0] * 0.8), w = norm(way), x = sq([0, 0, 1], w);
    b.block('stone', g, at3(m.s.handL, q, -3.4), mul(w, 9), mul(x, 2.6), mul(cross(w, x), 2.6));
    const o = b.stuff({ ramp: ramp7('#1c1028', '#34203a', '#583840', '#865648', '#b27c58', '#d8a878', '#f4d6a4'), gain: 1.4, edge: true, whole: 5 }), rg = (z: number, r: number): V3[] => ring([-9, 1, z], [r, 0, 0], [0, r * 1.15, 0], 8, undefined, 22);
    b.loft('hisblock', o, [rg(0, 19), rg(3, 17.5), rg(17, 16.5), rg(20, 17.5)], { cap: [true, true] });
  } },
  cast: { n: 18, fps: 24, keys: [[0, 'R'], [0.3, 'cast0', 'io'], [0.42, 'cast0', 'hold'], [0.54, 'cast', 'in'], [0.75, 'gB', 'io']], free: 0.52, air: [[0.42, 0.7, -900, -300, 0.3, 0]], sweep: [0.44, 0.52] },
  chase: { n: 8, fps: 15, loop: true, keys: [[0, 'gA'], [0.133, 'gB', 'io'], [0.267, 'gC', 'io'], [0.4, 'gD', 'io'], [0.533, 'gA', 'io']], free: true, air: [[-9, 9, -1300, 0, 0.5, 0]], eyes: 1.6 },
  claw: { n: 14, fps: 20, keys: [[0, 'gB'], [0.2, 'claw0', 'io'], [0.34, 'claw0', 'hold'], [0.44, 'claw', 'in'], [0.7, 'gB', 'io']], free: true, air: [[0.34, 0.56, -900, -300, 0.35, 0]], eyes: 1.6 },
  reach: { n: 6, fps: 15, loop: true, keys: [[0, 'reachA'], [0.2, 'reachA', 'io'], [0.4, 'reachA', 'io']], free: true, eyes: 1.4 },
  caught: { n: 10, fps: 24, keys: [[0, 'catch'], [0.16, 'catch', 'hold'], [0.41, 'R', 'io']] },
  miss: { n: 16, fps: 20, keys: [[0, 'reachA'], [0.1, 'miss', 'out'], [0.36, 'miss', 'hold'], [0.56, 'missB', 'io'], [0.8, 'gB', 'io']], free: true, eyes: 1.6 },
  neck: { n: 44, fps: 24, keys: [[0, 'R'], [0.36, 'wind', 'io'], [0.94, 'wind2', 'io'], [1.02, 'side', 'in'], [1.08, 'sweep', 'lin'], [1.16, 'swept', 'lin'], [1.26, 'round', 'out'], [1.44, 'round', 'hold'], [1.8, 'R', 'io']], air: [[0.96, 1.3, -300, 1300, 0.4, 0]], sweep: [0.97, 1.28], eyes: 1.6 },
  under: { n: 20, fps: 12, keys: [[0, 'under0'], [0.12, 'under', 'in'], [0.6, 'underB', 'io'], [0.9, 'under', 'io'], [1.2, 'underB', 'io'], [1.65, 'gB', 'io']], free: true, eyes: 1.8 },
};
/** Of today's, with the new blade in them. */
const SAME = ['idle', 'walk', 'setOff', 'halt', 'reel', 'heavy', 'dashL', 'dashR', 'die'] as const;
export const HF_LISTS: readonly string[] = [...SAME, ...Object.keys(NEW)];
export const HF_MOVES: Readonly<Record<string, { n: number; fps: number }>> = { ...Object.fromEntries(SAME.map((l) => [l, { n: HA_MOVES[l].n, fps: HA_MOVES[l].fps }])), ...NEW };
export const HF_LOOPS = ['idle', 'walk', ...Object.keys(NEW).filter((l) => NEW[l].loop)];

const footLift = (h: Foot): number => h.lift ?? 0;
const plantsOf = (k: K): readonly [Foot, Foot] => { const h = (k[1] === 'R' || k[1] === 'G' ? G : S[k[1]]) as Hold; return [h.L, h.R]; };
const ezz = (v: number): number => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
/** His feet between two keys: one that goes elsewhere is lifted on the way; one that stays, stays. */
function feetAt(keys: readonly K[], t: number): Partial<Bones> {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = plantsOf(keys[i]), b = plantsOf(keys[Math.min(i + 1, keys.length - 1)]), t0 = keys[i][0], t1 = keys[Math.min(i + 1, keys.length - 1)][0], u = ezz((t - t0) / Math.max(1e-6, t1 - t0));
  const mix = (p: Foot, q: Foot): { p: Plant; lift: number } => {
    const d = Math.hypot(q.at[0] - p.at[0], q.at[1] - p.at[1]), up = footLift(p) + (footLift(q) - footLift(p)) * u;
    return { p: { at: [p.at[0] + (q.at[0] - p.at[0]) * u, p.at[1] + (q.at[1] - p.at[1]) * u], turn: p.turn + (q.turn - p.turn) * u, pitch: (p.pitch ?? 0) + ((q.pitch ?? 0) - (p.pitch ?? 0)) * u } as Plant, lift: Math.max(up, d > 3 ? Math.min(9, d * 0.35) * Math.sin(Math.PI * u) : 0) };
  };
  const L = mix(a[0], b[0]), Rr = mix(a[1], b[1]);
  return { ...footOn(B, 'L', L.p, L.lift), ...footOn(B, 'R', Rr.p, Rr.lift) };
}
const tallOf = (s: Skeleton, m: Moment): Skeleton => {
  const a = axe2Of(s, m.q), on = (p: V3): number => { const k = Math.max(0, Math.min(1, (len(sub(p, at3(a.butt, s.point, dot(sub(p, a.butt), s.point)))) - 2.6) / 14)); return 1 - k * k * (3 - 2 * k); };
  return tall(s, m.q as unknown as Bones, on(s.handL), on(s.handR));
};
const MOTIONS = new Map<string, MobMove>();
function motionOf(list: string): MobMove {
  const have = MOTIONS.get(list);
  if (have) return have;
  const d = NEW[list];
  let mv: MobMove;
  if (list === 'hone') {
    const p = S.sit as Hold, feet = { ...footOn(B, 'L', p.L), ...footOn(B, 'R', p.R) };
    mv = { name: 'f:hone', rest: R, feet: () => feet, motion: { loop: 0, keys: Array.from({ length: HONE_N + 1 }, (_, i) => { const [y, up] = honeY(i % HONE_N), q = sq(p.out, norm(p.pt)); return { at: i / d.fps, pose: handsOf({ ...p, twist: (p.twist ?? 0) - 6 * y, bend: (p.bend ?? 0) + 3 * y, lh: at3(stoneAt(y), q, up) }), ease: 'lin' } as Key3; }) } } as MobMove;
  } else {
    const keys = d.keys.map(([at, name, ease]) => ({ at, pose: name === 'R' ? {} : handsOf(name === 'G' ? G : (S[name] as Hold)), ease: ease ?? 'io' }) as Key3);
    mv = { name: `f:${list}`, rest: R, feet: (t: number) => feetAt(d.keys, d.loop ? ((t % (d.n / d.fps)) + d.n / d.fps) % (d.n / d.fps) : t), motion: axed({ keys, ...(d.loop ? { loop: 0 } : {}) } as MobMove['motion'], R) };
  }
  MOTIONS.set(list, mv);
  return mv;
}
function poseAt(list: string, t: number): Moment { const m = momentOf(HEADSMAN_2, motionOf(list), t); return { ...m, s: tallOf(m.s, m) }; }
const FROM_IDLE = new Set(['stroke', 'strokeD', 'kick', 'spring', 'cast', 'neck']);
function clothFor(list: string): Hung[] {
  const d = NEW[list], idle = hungOf('idle')[0], air = d.air ?? [], ends = d.keys.length ? d.keys[d.keys.length - 1][1] === 'R' : false;
  const at = (t: number): readonly [number, V3, number] => { let k = 0, w: V3 = [0, 0, 0]; for (const [a, b, x, y, , z] of air) { const u = t < a || t > b ? 0 : a < -5 ? 1 : Math.sin(((t - a) / (b - a)) * Math.PI); w = add(w, [x * u, y * u, z * u]); } for (const [a, b, , , r] of air) { const u = a < -5 ? 1 : ezz((t - a + 0.03) / (0.4 * (b - a))) * (1 - ezz((t - b + 0.04) / 0.3)); k = Math.max(k, u * r); } return [k, w, 0]; };
  return clothOf(`f:${list}`, HEADSMAN_2, motionOf(list), { n: d.n, fps: d.fps, loop: !!d.loop, bones: tallOf, ...(FROM_IDLE.has(list) ? { from: idle } : {}), ...(ends && !d.loop ? { to: idle } : {}), ...(air.length ? { wind: (t: number) => at(t)[1], rush: (t: number) => { const [k, w] = at(t); return [k, norm([w[0], w[1], 0], [-1, 0, 0])] as const; } } : {}) });
}
const axOf = (m: Moment): Axe => { const a = axe2Of(m.s, m.q); return { butt: a.butt, pt: m.s.point, out: a.out }; };

// --- WHAT THE BLADE HAS SWEPT ----------------------------------------------------------------------------------------------------------------------------------
const h2 = (c: string): RGB => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as unknown as RGB;
const SHEET = ['#f6f4fa', '#c8c8de', '#9494ba', '#5e5f92', '#3a3a6c'].map(h2), RIM = ['#ffc8d8', '#ff4f8a', '#c0286c', '#7a1a5c'].map(h2);
/** The sheet the edge itself has swept, from horn to horn: whole and white at the blade, torn to long rags the further back; behind him where the blade was. */
function sweepBehind(px: Px, dr: Drawn7, st: Stage, way: (b: number) => Axe, span: number, seed: number, K = HF_K): void {
  if (leftOut()) return;
  const W = px.w, H = px.h, N = 30, U = 60, at = Array.from({ length: N + 1 }, (_, i) => way((span * i) / N)), P = at.map((a) => Array.from({ length: U + 1 }, (_, j) => mul(onBlade(a, -1 + (2 * j) / U, 1), K)));
  const gone = [0];
  for (let i = 1; i <= N; i++) gone.push(gone[i - 1] + len(sub(P[i][U >> 1], P[i - 1][U >> 1])));
  const all = Math.min(250, gone[N]);
  if (all < 14) return;
  const z = new Float32Array(W * H).fill(-Infinity);
  for (let i = 0; i < N; i++) {
    const steps = Math.max(1, Math.ceil((gone[i + 1] - gone[i]) * 1.3));
    for (let q = 0; q < steps; q++) {
      const f = q / steps, k = (gone[i] + (gone[i + 1] - gone[i]) * f) / all;
      if (k > 1) return;
      for (let j = 0; j <= U; j++) {
        const u = j / U, rag = 0.6 * hash(Math.floor(u * 13), Math.floor(k * 2.4 + 0.6 * hash(Math.floor(u * 13), 3, seed)), seed) + 0.4 * hash(Math.floor(u * 30), Math.floor(k * 5), seed + 2), stay = 0.96 - k * 1.3 + (rag - 0.55) * 0.95;
        if (stay < 0.3 || k < 0.03) continue;
        const p = lerp3(P[i][j], P[i + 1][j], f), [x, y] = st.at(p), X = Math.floor(x), Y = Math.floor(y);
        if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue;
        const o = Y * W + X, d = st.near(p);
        if (d < z[o] || (dr.stuff[o] >= 0 && dr.z[o] > d - 0.5)) continue;
        // (it thins as it goes: dots left out, in the game's own dots)
        if (stay < 0.62 && ((X >> 1) + (Y >> 1)) % 2) continue;
        z[o] = d;
        const c = u > 0.965 && stay > 0.45 ? RIM[Math.min(3, Math.floor(k * 4))] : SHEET[Math.min(4, Math.max(0, Math.floor((1 - stay) * 5.8 + k * 1.2)))];
        px.d[o * 4] = c[0]; px.d[o * 4 + 1] = c[1]; px.d[o * 4 + 2] = c[2]; px.d[o * 4 + 3] = 255;
      }
    }
  }
}

/** His entrance's pictures (and all of headsman_anew) with this axe in them: tools/headsman_anew_bake.ts. */
export function withNewBlade(): void {
  BLADE.fit = (g) => { newBlade(g.b, g.axe ? { butt: g.axe.butt, pt: g.axe.pt, out: g.axe.out } : null); return g; };
  BLADE.sweep = (px, dr, st, way, span, seed) => sweepBehind(px, dr, st, way, span, seed, 1);
}

// --- A PICTURE --------------------------------------------------------------------------------------------------------------------------------------------------
export interface HfLight { x: number; y: number; r: number; color: string; a: number }
/** `points`: where in the picture (dots from his floor point) the middle of his edge, the foot of his haft and his left hand are. */
export interface HfPic { px: Px; lights: HfLight[]; points: { edge: [number, number] | null; hand: [number, number] } }
function grown(b: Solid7): void {
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, HF_K));
  for (const s of b.stuffs) if (s.whole) s.whole *= HF_K;
  for (const g of b.glows) { g.a = mul(g.a, HF_K); g.b = mul(g.b, HF_K); g.r *= HF_K; }
}
export function paintHfAt(list: string, i: number, side: WuSide): HfPic {
  const { w, h, ax, ay } = HF_CANVAS, st = stage(EIGHT_VIEW[side], ax, ay, { w, h }), d = NEW[list];
  let g: Built, m: Moment, axe: Axe | null, t = 0, eyes = 1;
  const fit = (b: Built): Built => { if (b.axe) newBlade(b.b, { butt: b.axe.butt, pt: b.axe.pt, out: b.axe.out }); else newBlade(b.b, null); grown(b.b); return b; };
  let still: Built | null = null;
  if (!d) {
    const q = builtAt(list, i, st);
    g = q.g; m = q.m; axe = g.axe ? { butt: g.axe.butt, pt: g.axe.pt, out: g.axe.out } : null; fit(g);
    if (list === 'idle' && i) still = fit(builtAt('idle', 0, st).g);
  } else {
    t = i / d.fps; m = poseAt(list, t); eyes = d.eyes ?? 1;
    const free = d.free === true || (typeof d.free === 'number' && t >= d.free), x: HaExtra = { eyes, axe: free ? null : undefined, curl: free ? 0.15 : 0.45 };
    g = buildHa(m, clothFor(list)[i], x, st.eye); axe = free ? null : axOf(m);
    newBlade(g.b, axe); d.more?.(g.b, m, i); grown(g.b);
  }
  const { px, dr } = paintHa(g, st, still, ENEMY_RIM, HF_CANVAS);
  if (d?.sweep && t >= d.sweep[0] && t <= d.sweep[1] + 0.05 && axe) { const back = Math.min(0.16, t - d.sweep[0] + 0.02), done = Math.max(0, t - d.sweep[1]); if (back > 0.01) sweepBehind(px, dr, st, (b) => axOf(poseAt(list, Math.max(0, t - b))), back, 3 + done); }
  if (d?.bite && axe && t >= d.bite[0] - 1e-6 && t < d.bite[0] + 0.42) { const a = axOf(poseAt(list, d.bite[0])), p = mul(onBlade(a, 0.4, 1), HF_K); biteAt(px, dr, st, [p[0], p[1], 0.5], [0.8, 0, 0], t - d.bite[0], d.bite[1]); }
  const lights: HfLight[] = g.eyes.map((e) => mul(e, HF_K)).filter((e) => st.near(e) > st.near(mul(m.s.head, HF_K)) - 6).map((e) => { const [X, Y] = st.at(e); return { x: Math.round(X * 50) / 100, y: Math.round(Y * 50) / 100, r: 2.4, color: '#ff4f8a', a: 0.3 }; });
  const at = (p: V3): [number, number] => { const [x, y] = st.at(mul(p, HF_K)); return [Math.round(x - ax), Math.round(y - ay)]; };
  return { px, lights: list === 'die' ? [] : lights, points: { edge: axe ? at(onBlade(axe, -0.3, 1)) : null, hand: at(m.s.handL) } };
}

// --- THINGS OF HIS ALONE (one picture each, seen as the yard is) ---------------------------------------------------------------------------------------------------
/** A solid by itself: its picture, and where its floor point is in it. */
export function paintThing(b: Solid7, side: WuSide, k = HF_K): { px: Px; ax: number; ay: number } {
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, k));
  for (const s of b.stuffs) if (s.whole) s.whole *= k;
  for (const g of b.glows) { g.a = mul(g.a, k); g.b = mul(g.b, k); g.r *= k; }
  const w = 360, h = 320, ax = 180, ay = 200, st = stage(EIGHT_VIEW[side], ax, ay, { w, h });
  const { px } = paintHa({ b, axe: null, eyes: [] }, st, null, ENEMY_RIM, { w, h, ax, ay });
  return { px, ax, ay };
}
/** The thrown axe, flat, `deg` round, its middle over its floor point. */
export function axeSpun(deg: number): Solid7 { const a = (deg * Math.PI) / 180, pt: V3 = [Math.cos(a), Math.sin(a), 0], out: V3 = [Math.sin(a), -Math.cos(a), 0]; return axeAlone({ butt: mul(pt, -70), pt, out: norm([out[0], out[1], 0.15]) }); }
