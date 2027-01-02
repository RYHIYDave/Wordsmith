// THE DEMON PAINTED ANEW (23 Dec 2026): the same demon (dev/demon_ideas.ts shadowInto on dev/demon_new.ts WOLF_B), the same bones, poses and
// size; what is new is the painter. He was one black shape with teeth; now he is flat planes of dark hide under one cold light, lit from below by
// his own fire (art/demon_solid.ts), with iron talons strapped over his claws.
//   His sculpture is still built (shadowInto lays its solids; nothing marches them): where his claws, horns, tail, wings, teeth and eyes are is
//   read off it, so that every move is where it was. The big forms (trunk, arms, legs, skull) are laid here, from his bones.
// Behind DEMON_ANEW, off: off, dev/demon_new.ts paintDemon draws him as ever.
import type { Drawn, Prim, Sculpt } from '../dev/sculpt';
import { HEAD_K, arm, carry, from, leg, lifted } from '../dev/demon_new';
import type { Built, Kit } from '../dev/demon_new';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { Rot, V3 } from './skeleton';
import { Heap, at3, tones } from './solid_anew';
import type { RGB, Tones } from './solid_anew';
import { HOT, LOW, burn, fourteen, ink, paintTwoLights } from './demon_solid';
import type { Skin4 } from './demon_solid';

export const DEMON_ANEW = { on: false };
/** THE CLAWS HE HAS FOUND, each with ONE thing of its own besides its colours (2 January 2027; his body stays as it is): at his wrists and round his horns. '' his plain talons. Painted in the inks of his blades,
 * plates and straps, so that the game gives them the colours of their kind with all the rest (KINDS).
 *   debtcollectors  what he has collected: gold rings thick round wrist and horn, gold coins strung from the wrist
 *   longburn        it never goes out: fire stands along the back of each bracer, two burning bands round each horn
 *   unsignedpair    the pact nobody signed: its blank parchment in long torn strips from wrist and horn, a seal of wax on the bracer */
export const DEMON_WORN: { claws: '' | 'debtcollectors' | 'longburn' | 'unsignedpair' } = { claws: '' };

// ---- WHAT HE IS MADE OF
const HIDE = ink('hide', tones('#0a0d1c', '#10152c', '#181e3e', '#242a52', '#353a68', '#4e5284', '#7476a8'), { dull: 0.05, cracks: true });
const WING = ink('wing', tones('#0e0c1a', '#171326', '#231b33', '#322541', '#463352', '#5e4666', '#806482'), { dull: 0.05, by: 0.14 });
const HORN = ink('horn', tones('#110f1a', '#1f1c28', '#322d3a', '#4d4652', '#70676c', '#9a8f8a', '#d0c4b2'), { rim: 1.4, by: 0.2 });
const IRON = ink('iron', tones('#0e1220', '#1c2436', '#334056', '#53647c', '#8295ac', '#b8c8d8', '#f2f8ff'), { rim: 1.6, by: 0.12 });
const PLATE = ink('plate', tones('#0c0e1a', '#181d2e', '#2a3348', '#44526a', '#6c7c94', '#9caec0', '#dde8f0'), { rim: 1.5, by: 0.14 });
const STRAP = ink('strap', tones('#160c10', '#28161a', '#3e2424', '#5a3630', '#7a4e3e', '#9e6e54', '#c49878'), { rim: 0.6 });
// (what burns: his teeth, his eyes; the fire standing in the cracks of his hide and between his spines)
const GLOW = burn('glow', tones('#0c6a80', '#22d0e0', '#7af0ec', '#b8fff8', '#f0ffff'), tones('#22d0e0', '#7af0ec', '#b8fff8', '#f0ffff', '#ffffff'));
const CRACK = burn('crack', tones('#0b4a60', '#128ca2', '#22c8da', '#22c8da', '#7af0ec'), tones('#22d0e0', '#5ae8ea', '#c8fffa', '#c8fffa', '#ffffff'));
// (as he burns out: teeth, eyes and cracks at one of these, by how much is left)
const DIM = burn('dim', tones('#0a2c40', '#0c4a60', '#0c6a80', '#18a0b4', '#22d0e0'), tones('#0a2c40', '#0c4a60', '#0c6a80', '#18a0b4', '#22d0e0'));
void HOT;
/** Where a stuff's colours begin in the list: what a talon of another kind changes (tools/demon_anew_bake.ts). */
export const PARTS = { iron: IRON.at, plate: PLATE.at, strap: STRAP.at };
/** HIS TALONS' KINDS, in the order of their icons (tools/godot_talon_icons.py: the same metals): the blades, the plates, the straps. The first is as painted. */
const STEEL = tones('#0e1220', '#1c2436', '#334056', '#53647c', '#8295ac', '#b8c8d8', '#f2f8ff'), GOLD = tones('#2a1608', '#4c2a0c', '#7a4a14', '#a87020', '#d29a34', '#f0c860', '#fff4c4');
export const KINDS: readonly { iron: Tones; plate: Tones; strap: Tones }[] = [
  { iron: STEEL, plate: tones('#0c0e1a', '#181d2e', '#2a3348', '#44526a', '#6c7c94', '#9caec0', '#dde8f0'), strap: tones('#160c10', '#28161a', '#3e2424', '#5a3630', '#7a4e3e', '#9e6e54', '#c49878') },
  { iron: STEEL, plate: tones('#0c1234', '#16205a', '#223a8c', '#3458c0', '#5684ec', '#94b8ff', '#e4eeff'), strap: tones('#0c1030', '#141c4c', '#1e2e72', '#2e469c', '#4468c8', '#7094e4', '#b4ccff') },
  { iron: tones('#141420', '#262838', '#444858', '#6c7078', '#a49c8c', '#e0cc98', '#fff8dc'), plate: GOLD, strap: tones('#1c0e0a', '#34180e', '#542a14', '#7a4420', '#a06430', '#c88c48', '#ecc080') },
  // The Debt Collectors: brass blades, green ledger cloth
  { iron: GOLD, plate: tones('#08180e', '#0f2c1a', '#18462a', '#24683e', '#3a9058', '#6cbc84', '#c0f0cc'), strap: tones('#08180e', '#0f2c1a', '#18462a', '#24683e', '#3a9058', '#6cbc84', '#c0f0cc') },
  // The Long Burn: black iron, burning along every edge
  { iron: tones('#08070e', '#0e0d18', '#171524', '#241f36', '#12647a', '#22d0e0', '#e8ffff'), plate: tones('#08070e', '#0e0d18', '#171524', '#241f36', '#38304e', '#1ea4b8', '#7af0ec'), strap: tones('#0a0810', '#13101c', '#1e1a2a', '#2c263c', '#403854', '#5c5274', '#847a9c') },
  // The Unsigned Pair: bone-pale paper wound round, the blades dark, edged in rust
  { iron: tones('#14121f', '#221e30', '#383248', '#544c68', '#786c84', '#b88460', '#f0c090'), plate: tones('#2a2016', '#4a3a28', '#74603f', '#a08c64', '#ccb68a', '#ece0bc', '#fffbe8'), strap: tones('#241008', '#40200f', '#643418', '#8c4c24', '#b47038', '#d89c64', '#f4cc9c') },
];
/** The blades' and the plates' and the straps' own colours of a kind, low and hot, as they stand in the list from `PARTS` on. */
export const kindOf = (i: number): Record<'iron' | 'plate' | 'strap', { low: RGB[]; hot: RGB[] }> => ({ iron: fourteen(KINDS[i].iron, { by: 0.12 }), plate: fourteen(KINDS[i].plate, { by: 0.3 }), strap: fourteen(KINDS[i].strap, { by: 0.25 }) });

const M = { hide: 0, wing: 1, horn: 2, iron: 3, strap: 4, glow: 5, eye: 6, bone: 7, plate: 8, throat: 9 } as const;
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const U: V3 = [0, 0, 1];
const flat = (v: V3, off: V3): V3 => norm(sub(v, mul(off, dot(v, off))));

/** How far out his skin stands at an angle (0 ahead, 90 to its left): lumps of [where, how wide, how far]. */
type Lumps = readonly (readonly [number, number, number])[];
const lumps = (L: Lumps, deg: number): number => {
  let s = 0;
  for (const [at, wide, far] of L) {
    const d = Math.abs(((deg - at + 540) % 360) - 180) / wide;
    if (d < 1) s += far * (1 - d * d);
  }
  return s;
};
/** One row round a point: `x` ahead `a`/`b` (before, behind), `y` to its left `c`; squarer than round. */
function row(c: V3, x: V3, front: number, behind: number, y: V3, side: number, n: number, off: number, L: Lumps = [], square = 2.3): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const t = ((i + off) / n) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t);
    const k = Math.pow(Math.pow(Math.abs(co), square) + Math.pow(Math.abs(si), square), -1 / square);
    const e = lumps(L, (t * 180) / Math.PI);
    return at3(c, x, co * (k * (co > 0 ? front : behind) + e), y, si * (k * side + e));
  });
}
interface Ring3 { t: number; f: number; b: number; s: number; at?: number; L?: Lumps }

class Body {
  readonly h = new Heap();
  constructor(readonly k: Kit) { for (let i = 0; i < 10; i++) this.h.stuff({ tones: [], rim: 0 }); }
  /** A limb from `a` to `b`: rows along it, `x` the way its front faces. */
  limb(m: number, name: string, a: V3, b: V3, x0: V3, rows: readonly Ring3[], n = 10, tag = 0): void {
    const z = norm(sub(b, a)), x = flat(x0, z), y = cross(z, x);
    this.h.begin(m, name);
    this.skin(rows.map((r, i) => row(at3(lerp3(a, b, r.t), x, r.at ?? 0), x, r.f, r.b, y, r.s, n, (i % 2) * 0.5, r.L)), tag);
  }
  /** Rows that close on themselves, every piece a plane, both ends shut. (each second row turned half a piece: planes with edges, no lathe) */
  skin(rows: readonly (readonly V3[])[], tag = 0): void {
    const R = rows.length, C = rows[0].length, h = this.h;
    const tri = (a: V3, b: V3, c: V3, u: readonly number[][]): void => {
      const nn = norm(cross(sub(b, a), sub(c, a)));
      h.tri(a, b, c, nn, nn, nn, u[0], u[1], u[2], tag);
    };
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < C; j++) {
      const j2 = (j + 1) % C, a = rows[i][j], b = rows[i + 1][j], c = rows[i + 1][j2], d = rows[i][j2];
      const o0 = (i % 2) * 0.5, o1 = ((i + 1) % 2) * 0.5, u0 = i / (R - 1), u1 = (i + 1) / (R - 1);
      const A = [u0, (j + o0) / C], B = [u1, (j + o1) / C], CC = [u1, (j + 1 + o1) / C], D = [u0, (j + 1 + o0) / C];
      if (i % 2 === 0) { tri(a, b, d, [A, B, D]); tri(d, b, c, [D, B, CC]); } else { tri(a, c, d, [A, CC, D]); tri(a, b, c, [A, B, CC]); }
    }
    for (const [r, u] of [[rows[0], 0], [rows[R - 1], 1]] as const) for (let j = 1; j < C - 1; j++) tri(r[0], r[j], r[j + 1], [[u, 0], [u, j / C], [u, (j + 1) / C]]);
  }
  /** A spike or a blade along points: `w` wide and `d` deep at its root, to nothing at its tip; `flatTo` the way its broad side faces. */
  blade(m: number, name: string, pts: readonly V3[], w: number, d: number, side: V3, n = 4, tip = 0.05, tag = 0, power = 0.8): void {
    this.h.begin(m, name);
    const L = pts.length - 1;
    this.skin(pts.map((p, i) => {
      const z = norm(sub(pts[Math.min(L, i + 1)], pts[Math.max(0, i - 1)])), y = flat(side, z), x = cross(y, z), k = i === L ? tip : 1 - Math.pow(i / L, 1 / power) * (1 - tip);
      return Array.from({ length: n }, (_, j) => { const a = (j / n) * Math.PI * 2; return at3(p, y, Math.cos(a) * w * k, x, Math.sin(a) * d * k); });
    }), tag);
  }
  /** A facetted lump: half-lengths along three lines. */
  lump(m: number, name: string, c: V3, x: V3, a: number, y: V3, b: number, z: V3, e: number, n = 8, tag = 0, shape?: (deg: number, up: number) => number): void {
    this.h.begin(m, name);
    const ups = [-1, -0.62, 0, 0.62, 1];
    this.skin(ups.map((u, i) => {
      const r = u * u === 1 ? 0.28 : Math.sqrt(1 - u * u);
      return Array.from({ length: n }, (_, j) => {
        const t = ((j + (i % 2) * 0.5) / n) * Math.PI * 2, k = r * (shape ? shape((t * 180) / Math.PI, u) : 1);
        return at3(c, x, Math.cos(t) * a * k, y, Math.sin(t) * b * k, z, u * e * (u * u === 1 ? 0.94 : 1));
      });
    }), tag);
  }
}

const ell = (p: Prim): p is Extract<Prim, { k: 'ell' }> => p.k === 'ell';
const cone = (p: Prim): p is Extract<Prim, { k: 'cone' }> => p.k === 'cone';

/** The fire standing in the cracks of his hide: jagged lines over a part's own skin (u along it, v round it). */
type Crack = readonly (readonly [number, number])[];
const CRACKS: Record<number, readonly Crack[]> = {
  // his breast and belly (v: 0 ahead)
  1: [[[0.42, 0.02], [0.52, 0.07], [0.58, 0.04], [0.7, 0.12], [0.78, 0.1]], [[0.55, 0.055], [0.5, 0.13], [0.56, 0.19]], [[0.4, 0.97], [0.5, 0.9], [0.62, 0.93], [0.7, 0.86]], [[0.45, 0.45], [0.58, 0.4], [0.72, 0.44]], [[0.4, 0.62], [0.55, 0.58], [0.66, 0.64]]],
  // his arms
  2: [[[0.12, 0.2], [0.3, 0.27], [0.42, 0.2], [0.6, 0.29]], [[0.3, 0.27], [0.36, 0.36]], [[0.2, 0.75], [0.42, 0.82], [0.55, 0.74]]],
  3: [[[0.1, 0.1], [0.34, 0.2], [0.48, 0.12], [0.8, 0.22]], [[0.34, 0.2], [0.42, 0.33], [0.6, 0.36]], [[0.15, 0.7], [0.4, 0.62], [0.62, 0.7]]],
  // his thighs
  4: [[[0.15, 0.1], [0.4, 0.18], [0.6, 0.1]], [[0.2, 0.7], [0.5, 0.78]]],
};
const WIDTH: Record<number, readonly [number, number]> = { 1: [0.016, 0.0085], 2: [0.026, 0.016], 3: [0.024, 0.016], 4: [0.026, 0.018] };
function cracked(u: number, v: number, tag: number): boolean {
  const list = CRACKS[tag];
  if (!list) return false;
  const [wu, wv] = WIDTH[tag];
  for (const c of list) for (let i = 1; i < c.length; i++) {
    const [u0, v0] = c[i - 1], [u1, v1] = c[i];
    const du = (u1 - u0) / wu, dv = (v1 - v0) / wv, pu = (u - u0) / wu, pv = (((v - v0 + 1.5) % 1) - 0.5) / wv;
    const t = Math.max(0, Math.min(1, (pu * du + pv * dv) / (du * du + dv * dv)));
    if (Math.hypot(pu - du * t, pv - dv * t) < (i === c.length - 1 ? 0.8 * (1 - 0.5 * t) : 0.8)) return true;
  }
  return false;
}

/** Old scars: straight cuts, a pale lip and a dark one. */
const SCARS: Record<number, readonly Crack[]> = {
  1: [[[0.62, 0.1], [0.78, 0.2]], [[0.6, 0.13], [0.74, 0.22]], [[0.55, 0.36], [0.7, 0.3]], [[0.72, 0.56], [0.6, 0.66]], [[0.36, 0.95], [0.5, 0.02]]],
  2: [[[0.3, 0.42], [0.5, 0.5]], [[0.5, 0.05], [0.7, 0.14]], [[0.56, 0.9], [0.7, 0.98]]],
  3: [[[0.3, 0.45], [0.46, 0.55]], [[0.22, 0.88], [0.4, 0.97]], [[0.3, 0.85], [0.48, 0.94]]],
  4: [[[0.3, 0.3], [0.44, 0.4]], [[0.4, 0.92], [0.56, 0.02]]],
  5: [[[0.3, 0.1], [0.62, 0.2]], [[0.34, 0.55], [0.6, 0.66]], [[0.3, 0.6], [0.55, 0.71]]],
};
const lineAt = (c: Crack, u: number, v: number, wu: number, wv: number): number => {
  const [u0, v0] = c[0], [u1, v1] = c[1], dv0 = ((v1 - v0 + 1.5) % 1) - 0.5;
  const du = (u1 - u0) / wu, dv = dv0 / wv, pu = (u - u0) / wu, pv = (((v - v0 + 1.5) % 1) - 0.5) / wv, l = Math.hypot(du, dv);
  const t = (pu * du + pv * dv) / l, side = (pu * dv - pv * du) / l;
  return t < 0 || t > l ? 9 : side;
};
/** 0 none, 1 its pale lip, 2 its dark one. */
function scarred(u: number, v: number, tag: number): number {
  const list = SCARS[tag];
  if (!list) return 0;
  const [wu, wv] = WIDTH[tag] ?? [0.05, 0.02];
  for (const c of list) { const d = lineAt(c, u, v, wu, wv); if (d > -0.9 && d <= 0.1) return 1; if (d > 0.1 && d < 1) return 2; }
  return 0;
}

/** HIM, on the bones and among the solids `shadowInto` laid. */
function build(k: Kit, prims: readonly Prim[], seen: (p: V3) => readonly [number, number], turn: number): Heap {
  const { s } = k;
  const B = new Body(k), h = B.h;
  const C = (v: V3): V3 => carry(k, 'chest', v);
  const ch: Rot = s.chest, be: Rot = s.belly, hi: Rot = s.hips;
  const top = add(lerp3(s.shoulderL, s.shoulderR, 0.5), C([-4, 0, 7.5]));
  const by = (tag: string, piece?: string): Prim[] => prims.filter((p) => p.tag === tag && (!piece || p.piece === piece));

  // ---- HIS TRUNK, one skin from his hips to the hump over his shoulders: small hips, a waist drawn in, a barrel of ribs, slabs of breast
  const up = norm(sub(top, s.back)), hx = flat(ch[0], up), hy = ch[1];
  const PEC: Lumps = [[24, 34, 4.4], [-24, 34, 4.4], [0, 12, -2.6]];
  const LAT: Lumps = [[112, 40, 3.5], [-112, 40, 3.5], [180, 16, -2.4]];
  const N = 16;
  h.begin(M.hide, 'trunk');
  const rib = from(lerp3(s.ribs, s.back, 0.6), ch, 3, 0, 1);
  const rows: [V3, V3, number, number, V3, number, Lumps][] = [
    [from(s.pelvis, hi, -1, 0, -5.5), hi[0], 4.5, 5, hi[1], 5.5, []],
    [from(s.pelvis, hi, -1, 0, -1.5), hi[0], 7, 7.6, hi[1], 9, []],
    [from(s.pelvis, hi, -1, 0, 4), hi[0], 7, 7, hi[1], 8.2, [[0, 20, -1]]],
    [lerp3(s.waist, s.ribs, 0.05), be[0], 6.6, 6.6, be[1], 7.6, [[28, 20, 1.2], [-28, 20, 1.2], [0, 10, -1]]],
    [lerp3(s.waist, s.ribs, 0.55), be[0], 8, 8.4, be[1], 10.2, [[26, 20, 1.6], [-26, 20, 1.6], [0, 10, -1.2]]],
    [from(rib, ch, 0, 0, -9), ch[0], 13.5, 11.5, ch[1], 16, [[0, 14, -1.6], ...LAT]],
    [from(rib, ch, 0, 0, -3.5), ch[0], 16.4, 13.4, ch[1], 19.6, [...PEC.map(([a, w, f]) => [a, w, f * 0.35] as const), ...LAT]],
    [from(rib, ch, 0, 0, 2.5), ch[0], 17, 14.5, ch[1], 20.6, [...PEC, ...LAT]],
    [from(rib, ch, 0, 0, 9), ch[0], 16, 14, ch[1], 20.4, [...PEC, [180, 16, -1.6]]],
    [add(from(s.ribs, ch, 2, 0, 19), mul(up, 1)), hx, 12.5, 12.5, hy, 21, [[180, 14, -1.4]]],
    [add(top, mul(up, 1)), hx, 11, 11.5, hy, 18, [[60, 30, 1.6], [-60, 30, 1.6], [180, 16, -1]]],
    [add(top, mul(up, 6.5)), hx, 7, 8, hy, 11.5, []],
    [add(top, mul(up, 9)), hx, 3, 4, hy, 5, []],
  ];
  B.skin(rows.map(([c, x, f, b, y, w, L], i) => row(c, x, f, b, y, w, N, (i % 2) * 0.5, L, 2.4)), 1);

  // ---- HIS ARMS: a boulder of a shoulder, the upper arm in two muscles, the forearm swelling to his wrist
  for (const side of [1, -1] as const) {
    const { piece, sh, el, ha } = arm(s, side);
    const F0 = C([1, 0, 0]), out = C([0, side, 0]);
    const ua = norm(sub(el, sh));
    B.limb(M.hide, piece, lerp3(sh, el, -0.16), lerp3(sh, el, 1.04), F0, [
      { t: 0, f: 6, b: 6, s: 6 }, { t: 0.2, f: 9.4, b: 9, s: 8.6 }, { t: 0.42, f: 10.4, b: 9.2, s: 8 }, { t: 0.64, f: 9.4, b: 9.6, s: 7.4 }, { t: 0.84, f: 6.6, b: 7.8, s: 6.6 }, { t: 1, f: 5.6, b: 6.4, s: 6 },
    ].map((r) => ({ ...r, L: [[90, 24, -1.6], [-90, 24, -1.6]] as Lumps })), 10, 2);
    // (the shoulder over it: three slabs of muscle, higher outside)
    const dz = norm(add(mul(ua, -0.55), add(mul(out, 0.6), mul(U, 0.5))));
    const dx = flat(F0, dz);
    B.lump(M.hide, `delt${side}`, add(sh, C([0, side * 2.4, 1.5])), dx, 12.6, cross(dz, dx), 11.6, dz, 10.6, 12, 5, (deg, u) => 1 + (u < 0.8 ? 0.1 : 0.02) * Math.cos((deg * Math.PI) / 60));
    // (the elbow, a knot; the forearm)
    const fa = norm(sub(ha, el)), back = flat(mul(ua, 1), fa);
    B.limb(M.hide, `fore${side}`, lerp3(el, ha, -0.12), lerp3(el, ha, 0.98), mul(back, -1), [
      { t: 0, f: 4, b: 5.4, s: 4.8 }, { t: 0.13, f: 7.6, b: 8.8, s: 7.6 }, { t: 0.36, f: 10.6, b: 9.4, s: 9.8, L: [[45, 30, 1.6], [-45, 30, 1.6]] }, { t: 0.58, f: 9.6, b: 8.6, s: 9.2, L: [[45, 30, 1], [-45, 30, 1]] }, { t: 0.8, f: 7.4, b: 7.6, s: 7.8 }, { t: 1, f: 6.4, b: 6.8, s: 7.4 },
    ], 10, 3);
    // (a spur of horn off the elbow)
    B.blade(M.horn, `spur${side}`, [add(el, mul(back, 4)), add(el, add(mul(back, 10), mul(ua, -1))), add(el, add(mul(back, 15), mul(ua, -5)))], 2.6, 2, out, 5);

    // ---- THE TALONS OVER HIS CLAWS: his fingers as they are; a cap of iron over each end of one, a hooked blade out of it; a plate on the
    // back of the hand, a strap over the knuckles and two round the wrist
    const palm = by('palm', piece).find(ell);
    if (palm) {
      const [px, py, pz] = [norm(palm.axes[0]), norm(palm.axes[1]), norm(palm.axes[2])];
      const [la, lb, lc] = palm.axes.map((v) => Math.hypot(...v));
      B.lump(M.hide, `palm${side}`, palm.c, px, la * 1.18, py, lb * 1.12, pz, lc * 1.45, 8);
      // (the back of his hand is away from where his fingers bend; on the floor it is up)
      const f1 = by('finger', piece).filter(cone), mid = f1[3] ?? f1[1];
      const bent = mid ? sub(mid.b, add(palm.c, mul(px, dot(sub(mid.b, palm.c), px)))) : pz;
      const planted = Math.abs(pz[2]) > 0.96 && k.paws || ha[2] < 14;
      const backOf = planted ? U : mul(pz, dot(bent, pz) > 0 ? -1 : 1);
      const knee = at3(palm.c, px, la * 0.72, backOf, lc * 1.0);
      const wrist = at3(palm.c, px, -la * 0.7, backOf, lc * 0.9);
      const wide = (c: V3, w: number, tall: number): V3[] => [at3(c, py, -w, backOf, -tall * 0.4), at3(c, py, -w * 0.62, backOf, tall), at3(c, py, w * 0.62, backOf, tall), at3(c, py, w, backOf, -tall * 0.4)];
      h.begin(M.plate, `plate${side}`);
      h.skin([wide(add(wrist, mul(px, -2)), lb * 0.55, 1.6), wide(lerp3(wrist, knee, 0.5), lb * 0.86, 2.6), wide(knee, lb * 1.0, 2.0)], { hard: true, tag: 9 });
      B.limb(M.strap, `knuckle${side}`, at3(palm.c, px, la * 0.28), at3(palm.c, px, la * 0.62), backOf, [{ t: 0, f: lc * 1.62 + 1, b: lc * 1.62, s: lb * 1.2 }, { t: 1, f: lc * 1.6 + 1, b: lc * 1.6, s: lb * 1.18 }], 8);
      for (const f of f1) {
        const L = Math.hypot(...sub(f.b, f.a));
        B.limb(M.hide, `finger${side}`, lerp3(f.a, f.b, -0.1), lerp3(f.a, f.b, 1.06), backOf, [{ t: 0, f: f.ra * 1.12, b: f.ra, s: f.ra * 1.05 }, { t: 0.55, f: f.ra * 0.96, b: f.ra * 0.9, s: f.ra * 0.92 }, { t: 1, f: f.rb * 1.2, b: f.rb, s: f.rb * 1.12 }], 6);
        void L;
      }
      const th = by('thumb', piece).filter(cone);
      for (const f of th) B.limb(M.hide, `finger${side}`, f.a, f.b, backOf, [{ t: 0, f: f.ra * 1.1, b: f.ra, s: f.ra * 1.1 }, { t: 1, f: f.rb * 1.15, b: f.rb, s: f.rb * 1.15 }], 6);
    }
    // (each talon's solids follow one another, end to end)
    const runs: V3[][] = [];
    let r0 = 0;
    const wides: number[] = [];
    for (const c of by('claw', piece).filter(cone)) {
      const last = runs[runs.length - 1];
      if (last && Math.hypot(...sub(last[last.length - 1], c.a)) < 0.01) last.push(c.b);
      else { runs.push([c.a, c.b]); r0 = c.ra; wides.push(r0); }
    }
    runs.forEach((pts, i) => {
      const w = wides[i], out0 = norm(sub(pts[1], pts[0])), n = cross(out0, norm(sub(pts[pts.length - 1], pts[0])));
      const across = Math.hypot(...n) > 0.05 ? norm(n) : norm(cross(out0, U));
      // (the cap it is held by, over the finger's end)
      B.limb(M.iron, `cap${side}`, at3(pts[0], out0, -w * 2.2), at3(pts[0], out0, w * 0.9), across, [{ t: 0, f: w * 1.5, b: w * 1.5, s: w * 1.6 }, { t: 0.6, f: w * 1.72, b: w * 1.72, s: w * 1.85 }, { t: 1, f: w * 1.2, b: w * 1.2, s: w * 1.4 }], 6);
      // (the blade: longer than the claw was by a fifth, deep and thin, its edge inward)
      const end = pts[pts.length - 1], far = add(end, mul(norm(sub(end, pts[pts.length - 2])), w * 1.6));
      const way = pts.length === 2 ? [pts[0], lerp3(pts[0], pts[1], 0.5), far] : [...pts.slice(0, -1), end, far];
      B.blade(M.iron, `talon${side}`, way, w * 0.85, w * 1.75, across, 4, 0.04, 8, 0.62);
    });
    // (the wrist: two straps, a plate between them on its outside)
    for (const t of [0.72, 0.86]) {
      const c = lerp3(el, ha, t);
      B.limb(M.strap, `wrist${side}`, c, add(c, mul(fa, 2.6)), mul(back, -1), [{ t: 0, f: 9 - t * 1.2, b: 9 - t * 1.4, s: 9.4 - t * 1.2 }, { t: 1, f: 9 - t * 1.4, b: 9 - t * 1.4, s: 9.4 - t * 1.4 }], 9);
    }
    const pb = lerp3(el, ha, 0.62), pe = lerp3(el, ha, 0.97), po = flat(add(mul(back, -0.4), mul(out, 1)), fa), pq = cross(fa, po);
    const plate = (c: V3, w: number, far: number): V3[] => [at3(c, pq, -w, po, far * 0.62), at3(c, pq, -w * 0.45, po, far), at3(c, pq, w * 0.45, po, far), at3(c, pq, w, po, far * 0.62)];
    h.begin(M.plate, `guard${side}`);
    h.skin([plate(pb, 1.5, 9.6), plate(lerp3(pb, pe, 0.35), 5, 10.6), plate(pe, 5.6, 9.4)], { hard: true, tag: 9 });
    const worn = DEMON_WORN.claws, band = (m: number, t: number, w: number, r: number): void => { const c = lerp3(el, ha, t); B.limb(m, `worn${side}`, c, add(c, mul(fa, w)), po, [{ t: 0, f: r - 1, b: r - 1, s: r - 1 }, { t: 0.2, f: r, b: r, s: r }, { t: 0.8, f: r, b: r, s: r }, { t: 1, f: r - 1, b: r - 1, s: r - 1 }], 12); };
    if (worn === 'debtcollectors') {
      band(M.iron, 0.56, 4.4, 11.4); band(M.iron, 0.84, 4.0, 10.8);
      // (three strings of coins off the upper ring, each coin a hand's breadth, hanging as weights hang)
      for (const [i, [q, n]] of ([[-7.5, 2], [0, 3], [7.5, 2]] as const).entries()) for (let j = 0; j < n; j++) { const c = at3(at3(lerp3(el, ha, 0.6), pq, q), po, 9.8 - Math.abs(q) * 0.25), z = Math.max(3.4, c[2] - 5.5 - j * 6.6); B.lump(M.iron, `coin${side}${(i + j) % 2}`, [c[0], c[1], z], pq, 3.9, U, 3.9, flat(po, U), 1.1, 10); }
    } else if (worn === 'longburn') {
      band(M.iron, 0.52, 3.4, 11.0);
      for (const [i, [t, l]] of ([[0.5, 11], [0.58, 19], [0.68, 13], [0.78, 17], [0.9, 9]] as const).entries()) { const r = at3(lerp3(el, ha, t), po, 8.5), b = mul(fa, -1); B.blade(M.glow, `fire${side}${i % 2}`, [r, at3(at3(at3(r, po, l * 0.3), b, l * 0.05), U, l * 0.18), at3(at3(at3(r, po, l * 0.34 + (i % 2) * 2), b, l * 0.3), U, l * 0.55), at3(at3(at3(r, po, l * 0.5), b, l * 0.42), U, l * 1.05)], 1.5, 2.5, pq, 5); }
    } else if (worn === 'unsignedpair') {
      // (a strip, folded once along its middle; `at` where it is tied, torn aslant at its end)
      for (const [i, [q, l, w]] of ([[-8.5, 22, 4.2], [0, 30, 4.8], [9, 20, 4.0]] as const).entries()) { const c = at3(at3(lerp3(el, ha, 0.6 + i * 0.07), pq, q), po, 9.6 - Math.abs(q) * 0.2), back0 = flat(mul(fa, -1), U), ac = i === 1 ? flat(fa, U) : pq, rows = Array.from({ length: 7 }, (_, j): V3[] => { const v = j / 6, m0 = at3(at3(c, back0, l * 0.34 * v * v), po, 1.8 * Math.sin(v * 5 + i * 2)), m: V3 = [m0[0], m0[1], Math.max(1.2, c[2] - l * v)]; return [at3(m, ac, w * (j === 6 ? 0.1 : 1)), at3(m, po, j % 2 ? 1.5 : 0.4), at3(m, ac, -w)]; }); h.begin(M.plate, `strip${side}${i}`); h.skin(rows, { hard: true, tag: 9 }); }
      B.lump(M.strap, `seal${side}`, at3(lerp3(pb, pe, 0.5), po, 10.9), pq, 4.2, fa, 4.2, po, 1.6, 9);
    }
  }

  // ---- HIS LEGS, lean and bent, on three talons of horn
  for (const side of [1, -1] as const) {
    const { piece, hip, knee, hock, toe } = leg(s, side);
    const kn = norm(sub(knee, lerp3(hip, hock, 0.5)));
    B.limb(M.hide, piece, lerp3(hip, knee, -0.18), lerp3(hip, knee, 1.02), kn, [
      { t: 0, f: 5.5, b: 6, s: 5.4 }, { t: 0.22, f: 9, b: 8.6, s: 7.8 }, { t: 0.48, f: 9.2, b: 8, s: 7.4, L: [[0, 24, 1]] }, { t: 0.76, f: 6.8, b: 6, s: 5.8 }, { t: 1, f: 5.6, b: 4.2, s: 4.6 }], 9, 4);
    B.limb(M.hide, `shin${side}`, lerp3(knee, hock, -0.1), lerp3(knee, hock, 1.04), kn, [{ t: 0, f: 4.4, b: 3.6, s: 4.4 }, { t: 0.28, f: 5, b: 5.4, s: 4.8 }, { t: 0.62, f: 3.7, b: 3.8, s: 3.5 }, { t: 1, f: 3, b: 3.8, s: 3 }], 8);
    for (const c of by('cannon', piece).filter(cone)) B.limb(M.hide, `foot${side}`, c.a, c.b, kn, [{ t: 0, f: 3, b: 3.4, s: 3 }, { t: 0.6, f: 2.8, b: 2.6, s: 2.8 }, { t: 1, f: 3.6, b: 2.6, s: 3.6 }], 7);
    for (const p of by('paw', piece).filter(ell)) {
      const [x, y, z] = p.axes;
      B.lump(M.hide, `foot${side}`, p.c, norm(x), 5.2, norm(y), 4.3, norm(z), 3, 8);
    }
    for (const c of prims.filter((p) => p.piece === piece && p.tag === 'claw').filter(cone)) B.blade(M.horn, `toe${side}`, [c.a, lerp3(c.a, add(c.b, [0, 0, 1.2]), 0.5), add(c.b, mul(sub(c.b, c.a), 0.25))], 1.9, 1.9, U, 5);
    for (const c of by('spur', piece).filter(cone)) B.blade(M.horn, `toe${side}`, [c.a, c.b], 1.8, 1.8, U, 5);
    void toe;
  }

  // ---- HIS TAIL, ridged, a blade of horn at its end
  {
    const t = by('tail').filter(cone);
    if (t.length) {
      const pts = [t[0].a, ...t.map((c) => c.b)], n = pts.length - 1;
      h.begin(M.hide, 'tail');
      B.skin(pts.map((p, i) => {
        const z = norm(sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)])), x = flat(U, z), r = i === 0 ? 4.4 : t[i - 1].rb * 1.12;
        return row(p, x, r * 1.25, r * 0.9, cross(z, x), r, 6, (i % 2) * 0.5);
      }));
      const e = pts[n], d = norm(sub(e, pts[n - 1])), sd = norm(cross(d, U));
      B.blade(M.horn, 'barb', [e, add(e, mul(d, 4)), add(e, add(mul(d, 8), [0, 0, 3])), add(e, add(mul(d, 11), [0, 0, 8]))], 3.4, 1.5, sd, 4);
      for (let i = 2; i < n; i += 2) B.blade(M.horn, 'ridge', [pts[i], add(pts[i], add(mul(norm(sub(pts[i + 1], pts[i])), 3), [0, 0, 6 - i * 0.4]))], 1.6, 1.4, sd, 4);
    }
  }

  // ---- HIS BACK: a spine of horn at each knuckle of it, his fire standing at its root
  {
    const e = by('ember').filter(ell);
    e.forEach((p, i) => {
      const along = norm(p.axes[0]), outw = norm(p.axes[2]), acr = norm(cross(along, outw));
      const L = [7, 10, 11, 10, 8.6, 7.4, 6, 5][i] ?? 5;
      B.lump(M.eye, 'ember', add(p.c, mul(outw, -0.9)), along, 2.6, acr, 3.6 - i * 0.2, outw, 1.5, 6);
      B.blade(M.horn, 'spines', [add(p.c, mul(outw, -2)), add(p.c, add(mul(outw, L * 0.55), mul(along, L * 0.2))), add(p.c, add(mul(outw, L * 0.95), mul(along, L * 0.72)))], 1.7, 3.0, acr, 4);
    });
  }

  head(B, by, top);
  wings(B, by, seen, turn);
  return h;
}

/** HIS HEAD: a wedge of skull, a brow in a V over burning slits, hollow cheeks, the grin from ear to ear, horns. */
function head(B: Body, by: (tag: string, piece?: string) => Prim[], top: V3): void {
  const { k, h } = B, s = k.s, F = lifted(s.face, 22), K = HEAD_K;
  const hp = (f: number, l: number, u: number): V3 => from(s.head, F, f * K, l * K, u * K);
  const J = Math.max(0, Math.min(1, k.jaw ?? 0));
  // (its neck: a bull's, two cords down it)
  B.limb(M.hide, 'neck', add(top, carry(k, 'chest', [2, 0, -2])), hp(-3, 0, -1), F[2], [{ t: 0, f: 11, b: 12, s: 15 }, { t: 0.4, f: 11.5, b: 11.5, s: 13.6, L: [[60, 26, 1.4], [-60, 26, 1.4]] }, { t: 0.75, f: 11, b: 10.5, s: 11.8 }, { t: 1, f: 8, b: 8, s: 8 }], 12);
  // (the skull, rows from behind to its front, each a ring across and up: low and broad, its crown flat, its cheeks out)
  const rows: [number, number, number, number, number, Lumps?][] = [
    // f, middle u, across, up, down
    [-12.5, 3, 5, 5, 6], [-9.5, 3, 9.6, 8.4, 9.4], [-3.5, 3, 12.2, 10.4, 10.2], [3, 2.6, 12.4, 10, 8.6], [7.8, 2.4, 11, 7.6, 4.8, [[90, 24, -0.8]]], [10.8, 1.8, 8.8, 5.4, 3.4], [12.4, 1.2, 5.6, 4, 2.4]];
  h.begin(M.hide, 'skull');
  B.skin(rows.map(([f, u, a, up, dn, L], i) => row(hp(f, 0, u), F[2], up * K, dn * K, F[1], a * K, 12, (i % 2) * 0.5, L, 2.5)));
  // (the bridge of its nose, two pits under it)
  B.blade(M.hide, 'nose', [hp(13.2, 0, -0.6), hp(13.2, 0, 2.2), hp(11, 0, 6.4)], 2.2 * K, 2.2 * K, F[1], 5, 0.5);
  for (const side of [1, -1]) {
    // (its brow: a wedge low over its nose and high at its temple, cut back over the eye so that from the side the whole of it is seen)
    const a = hp(13.2, side * 0.5, 5.4), b = hp(9.8, side * 6.6, 10.4), c = hp(3, side * 12, 12.4);
    h.begin(M.hide, `brow${side}`);
    B.skin([[a, 1.5], [lerp3(a, b, 0.55), 2.1], [b, 2.3], [c, 1.5]].map(([p, r]) => Array.from({ length: 5 }, (_, j) => { const t = (j / 5) * Math.PI * 2; return at3(p as V3, F[2], Math.sin(t) * (r as number) * K, F[0], Math.cos(t) * (r as number) * K); })));
    // (the pit its eye burns in: the dark round it)
    B.lump(M.bone, `pit${side}`, hp(10.2, side * 5.4, 4.2), norm(add(F[0], mul(F[1], side * 0.55))), 2.2 * K, norm(add(F[1], mul(F[0], -side * 0.55))), 5.6 * K, F[2], 4.2 * K, 9);
    // (a torn ear of horn, swept back)
    B.blade(M.hide, `ear${side}`, [hp(-3, side * 11, 4), hp(-7, side * 15.5, 6.5), hp(-12, side * 18.5, 11)], 3.4 * K, 1.4 * K, F[2], 4);
  }
  // (a crest of three short spines over its crown)
  for (let i = 0; i < 3; i++) B.blade(M.horn, 'crest', [hp(7.5 - i * 6, 0, 9.4 + i * 1.4), hp(6 - i * 6.6, 0, 14 + i * 1.2), hp(2.5 - i * 7, 0, 17.5 + i * 0.8)], 1.5 * K, 2.6 * K, F[1], 4);
  // (its lower jaw: hung from its hinge, as shadowInto swings it)
  const jaw = by('jaw').find(ell);
  if (jaw) {
    const [x, y, z] = jaw.axes.map((v) => norm(v));
    B.lump(M.hide, 'jaw', jaw.c, x, 11.2 * K, y, 11 * K, z, 4.6 * K, 10, 0, (deg, u) => (u < 0 ? 0.92 : 1) * (Math.abs(((deg + 180) % 360) - 180) < 30 ? 1.03 : 1));
    // (a beard of short spikes under it)
    for (const l of [-5, 0, 5]) {
      const r = at3(jaw.c, x, (10.2 - Math.abs(l) * 0.3) * K, y, l * K, z, -2.4 * K);
      B.blade(M.horn, 'chin', [r, at3(r, x, 2.6 * K, z, -3 * K), at3(r, x, 2.4 * K, z, -(l ? 5 : 7) * K)], 1.4 * K, 1.4 * K, y, 5);
    }
  }
  // (THE GRIN: the darkest place on him, a black gash from ear to ear, and in it a row of big teeth with dark between, above and below)
  const gash = (u: number, deg: number, r: number, l: number, f0: number): V3 => hp(f0 + Math.cos(deg) * r, Math.sin(deg) * l, u);
  h.begin(M.bone, 'maw');
  B.lump(M.bone, 'maw', hp(1.6 - 5 * J, 0, -6.4 - 4 * J), F[0], (10.4 - 3.4 * J) * K, F[1], 10.8 * K, F[2], (4.4 + 4.6 * J) * K, 12);
  const hinge = [-5, -5], jt = (40 * J * Math.PI) / 180, Fj = J > 0 ? lifted(F, -40 * J) : F;
  const jp = (p: V3): V3 => {
    if (!J) return p;
    const v = mul(sub(p, s.head), 1 / K), f = dot(v, F[0]) - hinge[0], l = dot(v, F[1]), u = dot(v, F[2]) - hinge[1];
    return hp(hinge[0] + f * Math.cos(jt) + u * Math.sin(jt), l, hinge[1] - f * Math.sin(jt) + u * Math.cos(jt));
  };
  /** A tooth: broad and flat at the gum, to a blunt point; `n` out of the mouth, `w` along the gum. */
  const tooth = (root: V3, down: V3, n: V3, w: V3, wide: number, long: number): void => {
    h.begin(M.glow, 'fang');
    B.skin([[0, 1, 0.7], [0.55, 0.86, 0.6], [1, 0.16, 0.16]].map(([t, a, d]) => [[1, 0], [0.4, 1], [-0.4, 1], [-1, 0], [0, -0.6]].map(([x, y]) => at3(at3(root, down, long * t), w, x * a * wide, n, y * d * 1.3))));
  };
  for (const [n, way] of [[9, -1], [8, 1]] as const) for (let i = 0; i < n; i++) {
    const deg = ((i + 0.5) / n - 0.5) * 3.3, big = i % 2 === (n === 9 ? 0 : 1) ? 1.12 : 0.9;
    const up = way < 0 ? gash(-3.0 + Math.abs(deg) * 0.9, deg, 11.4, 11.2, 1.4) : jp(gash(-11.2 + Math.abs(deg) * 1.1, deg, 11.0, 10.8, 1.4));
    const G = way < 0 ? F : Fj, out = norm(add(mul(G[0], Math.cos(deg)), mul(G[1], Math.sin(deg)))), w = norm(cross(G[2], out));
    tooth(up, mul(G[2], way), out, w, 1.55 * K * (1 - 0.12 * Math.abs(deg)), 4.0 * K * big * (1 - 0.16 * Math.abs(deg)));
  }
  // (his fire down its throat: set back, across the whole of its mouth, dark at its lip, white only deep in the middle)
  for (const p of by('throat').filter(ell)) {
    const [x, y, z] = p.axes.map((v) => norm(v)), [a, b, c] = p.axes.map((v) => Math.hypot(...v));
    B.h.begin(M.throat, 'throat');
    B.skin([[-0.2, 1.5, 1.6], [-0.75, 1.15, 1.2], [-1.0, 0.6, 0.62]].map(([f, w, u]) => row(at3(p.c, x, f * a), z, c * u, c * u, y, b * w, 10, 0)));
  }
  // (its eyes: whole slanted blades, high, the outer end up)
  for (const side of [1, -1]) {
    const c = hp(12.2, side * 5.2, 4.3), out = norm(add(mul(F[1], side), add(mul(F[0], -0.42), mul(F[2], 0.5)))), n = norm(add(F[0], mul(F[1], side * 0.42))), up = norm(cross(n, out));
    const g = k.glow ?? 1, tall = (1.55 - 0.45 * J) * K * (side > 0 ? 1 : -1) * (g > 0.2 ? 1 : 0.7);
    h.begin(M.eye, 'eye');
    const pts: V3[] = [at3(c, out, -4.2 * K, up, -0.3 * tall), at3(c, out, -1.2 * K, up, -1.15 * tall), at3(c, out, 2.4 * K, up, -0.75 * tall), at3(c, out, 5 * K, up, 0.9 * tall), at3(c, out, 1.2 * K, up, 1.05 * tall), at3(c, out, -2 * K, up, 0.62 * tall)];
    h.flat(pts.map((p) => add(p, mul(n, 0.9 * K))));
  }
  // (its horns: the same sweep, ringed, thicker at the root)
  const hs = by('horn').filter(cone);
  for (const half of [hs.slice(0, hs.length / 2), hs.slice(hs.length / 2)]) {
    if (!half.length) continue;
    const pts = [half[0].a, ...half.map((c) => c.b)], fine: V3[] = [];
    // (twice as many points, the way round smooth)
    for (let i = 0; i < pts.length - 1; i++) fine.push(pts[i], lerp3(lerp3(pts[i], pts[i + 1], 0.5), add(pts[i], mul(sub(pts[i + 1], pts[Math.max(0, i - 1)]), 0.25)), 0.5));
    fine.push(pts[pts.length - 1]);
    const L = fine.length - 1;
    h.begin(M.horn, 'horn');
    B.skin(fine.map((p, i) => {
      const z = norm(sub(fine[Math.min(L, i + 1)], fine[Math.max(0, i - 1)])), x = flat(F[0], z), y = cross(z, x), r = (4.0 * Math.pow(1 - i / L, 0.75) + 0.25) * K * (i % 2 && i < L ? 1.08 : 0.94);
      return row(p, x, r, r, y, r, 6, 0);
    }));
    const worn = DEMON_WORN.claws, l = hs.indexOf(half[0]) ? 1 : 0, round = (m: number, k0: number, wide: number, out: number): void => { const i = Math.min(L - 1, Math.floor(k0 * L)), c = lerp3(fine[i], fine[i + 1], k0 * L - i), z = norm(sub(fine[Math.min(L, i + 2)], fine[Math.max(0, i - 1)])), r = (4.0 * Math.pow(1 - k0, 0.75) + 0.25) * K + out; B.limb(m, `hornband${l}`, at3(c, z, -wide / 2), at3(c, z, wide / 2), flat(F[0], z), [{ t: 0, f: r - 0.9, b: r - 0.9, s: r - 0.9 }, { t: 0.25, f: r, b: r, s: r }, { t: 0.75, f: r, b: r, s: r }, { t: 1, f: r - 0.9, b: r - 0.9, s: r - 0.9 }], 10); };
    if (worn === 'debtcollectors') { round(M.iron, 0.3, 4.6, 1.5); round(M.iron, 0.46, 3.8, 1.4); round(M.iron, 0.6, 3.0, 1.3); }
    else if (worn === 'longburn') { round(M.iron, 0.27, 7.0, 1.0); round(M.glow, 0.27, 3.0, 1.7); round(M.iron, 0.52, 5.6, 0.9); round(M.glow, 0.52, 2.4, 1.6); }
    else if (worn === 'unsignedpair') {
      for (const [k0, w0, o0] of [[0.16, 6.2, 1.0], [0.27, 6.0, 1.7], [0.38, 5.4, 1.0], [0.48, 4.8, 1.6], [0.57, 4.0, 1.0]] as const) round(M.plate, k0, w0, o0);
      const i = Math.floor(0.5 * L), c = fine[i], out = flat([c[0] - fine[0][0], c[1] - fine[0][1], 0], U), r = 3.4 * K;
      h.begin(M.plate, `hornstrip${l}`); h.skin(Array.from({ length: 6 }, (_, j): V3[] => { const v = j / 5, m = add(at3(c, out, r + 2 * Math.sin(v * 4)), [0, 0, -24 * v]); return [at3(m, F[0], 3.4 * (j === 5 ? 0.1 : 1)), at3(m, out, j % 2 ? 1.4 : 0.2), at3(m, F[0], -3.4)]; }), { hard: true, tag: 9 });
    }
  }
}

/** HIS WINGS: bones, knuckled; leather hung between them in folds, its edge torn, holes in it the light comes through. */
const TURNED = new Map<string, number>();
/** HOW FAR A WING IS TURNED OUT for the side he is seen from, so that it does not stand on its edge: about its root, up to 38 degrees, whichever way shows
 *  more of its skin; the same for every picture of that side, measured on him standing. `area`: how much of it is seen, turned so far. */
function turnOut(key: string, area: (deg: number) => number): number {
  let d = TURNED.get(key);
  if (d === undefined) {
    const now = area(0);
    d = now > 1000 ? 0 : [-38, 38].sort((a, b) => area(b) - area(a))[0];
    TURNED.set(key, d);
  }
  return d;
}
function wings(B: Body, by: (tag: string, piece?: string) => Prim[], seen: (p: V3) => readonly [number, number], turn: number): void {
  const { h } = B;
  for (const piece of ['wingL', 'wingR'] as const) {
    const side = piece === 'wingL' ? 1 : -1;
    const arms = by('wingarm', piece).filter(cone), f = by('finger', piece).filter(cone), last = by('membrane', piece);
    if (arms.length < 2 || f.length < 6) continue;
    const R = arms[0].a;
    let E = arms[1].a, W = arms[1].b;
    const m0 = last[last.length - 1] as Extract<Prim, { k: 'tri' }>;
    const Bk = m0.c;
    const about = (p: V3, deg: number): V3 => { const a = (deg * Math.PI) / 180, x = p[0] - R[0], y = p[1] - R[1]; return [R[0] + x * Math.cos(a) - y * Math.sin(a), R[1] + x * Math.sin(a) + y * Math.cos(a), p[2]]; };
    const area = (deg: number): number => {
      const q = [W, f[1].b, f[3].b, f[5].b, Bk].map((p, i) => seen(i === 4 ? p : about(p, deg)));
      let A = 0;
      for (let i = 1; i < 4; i++) A += Math.abs((q[i][0] - q[0][0]) * (q[i + 1][1] - q[0][1]) - (q[i + 1][0] - q[0][0]) * (q[i][1] - q[0][1])) / 2;
      return A;
    };
    const out = turnOut(`${turn}:${piece}`, area);
    if (out) { E = about(E, out); W = about(W, out); }
    const bone = (pts: V3[], r0: number, r1: number, name: string): void => {
      h.begin(M.hide, name);
      const L = pts.length - 1;
      B.skin(pts.map((p, i) => {
        const z = norm(sub(pts[Math.min(L, i + 1)], pts[Math.max(0, i - 1)])), x = flat(Math.abs(z[2]) > 0.9 ? [1, 0, 0] : U, z), r = r0 + (r1 - r0) * (i / L);
        return row(p, x, r, r, cross(z, x), r, 6, (i % 2) * 0.5);
      }));
    };
    bone([R, lerp3(R, E, 0.5), E], out ? 3.6 : 4.6, 3.0, `wingarm${side}`);
    bone([E, lerp3(E, W, 0.5), W], 3.3, 2.4, `wingarm${side}`);
    B.lump(M.hide, `wingarm${side}`, E, [1, 0, 0], 3.8, [0, 1, 0], 3.8, U, 3.8, 6);
    // (the talon at its wrist, horn)
    const cl = by('claw', piece).filter(cone);
    if (cl.length) B.blade(M.horn, `thumb${side}`, [cl[0].a, ...cl.map((c) => c.b)].map((p) => (out ? about(p, out) : p)), 2.4, 2.4, [0, 1, 0], 5);
    // (each finger bowed: from the wrist, by its middle, to its tip)
    const fingers = [0, 1, 2].map((i) => ({ W, mid: out ? about(f[i * 2].b, out) : f[i * 2].b, tip: out ? about(f[i * 2 + 1].b, out) : f[i * 2 + 1].b }));
    // (turned out, its fingers spread wider)
    if (out) {
      const [t0, t1, t2] = fingers.map((g) => g.tip);
      fingers[0].tip = add(t0, mul(sub(t0, t1), 0.4)); fingers[0].mid = add(fingers[0].mid, mul(sub(t0, t1), 0.18));
      fingers[2].tip = add(t2, mul(sub(t2, t1), 0.2));
    }
    const along = (g: { W: V3; mid: V3; tip: V3 }, u: number): V3 => {
      const a = 0.55, t = Math.max(0, Math.min(1, u));
      // (through its middle)
      const c = sub(mul(g.mid, 1), add(mul(g.W, (1 - a) * (1 - a)), mul(g.tip, a * a)));
      const q = mul(c, 1 / (2 * a * (1 - a)));
      return add(add(mul(g.W, (1 - t) * (1 - t)), mul(q, 2 * t * (1 - t))), mul(g.tip, t * t));
    };
    for (const g of fingers) bone([0, 0.3, 0.6, 0.85, 1.04].map((u) => along(g, u)), 2, 0.45, `wfinger${side}`);
    // THE LEATHER, a sheet from bone to bone: eight pieces along, five across; its lower edge drawn up between the tips and torn; holes
    const sheet = (at: (u: number) => V3, to: (u: number) => V3, belly: V3, deep: number, seed: number, hem: number): void => {
      const NU = 9, NV = 6;
      const r = (a: number, b: number): number => { const x = Math.sin(seed * 71.3 + a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
      const P = (i: number, j: number): V3 => {
        const v = j / NV;
        // (its hem: a scallop, and each strip of it torn to its own length)
        const end = 1 - hem * 4 * v * (1 - v) * (0.85 + 0.3 * r(j, 1)) - (j % NV ? 0.05 * r(j, 2) : 0);
        const u = (i / NU) * end, fold = (j % 2 ? 1 : -1) * 1.3 * (i / NU);
        return at3(lerp3(at(u), to(u), v), belly, 4 * v * (1 - v) * deep * Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.5) + fold);
      };
      h.begin(M.wing, `sheet${side}:${seed}`);
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        const inner = i > 2 && j > 0 && j < NV - 1;
        // (a hole: one piece gone and the half of the next; a tear up from the hem: a notch)
        const hole = inner && i < NU - 2 && r(i, j + 9) > 0.9, notch = i === NU - 1 && r(j, 5) > 0.45;
        if (hole) { h.flat([a, b, lerp3(a, c, 0.25)]); continue; }
        if (notch) { h.flat(r(j, 6) > 0.5 ? [a, b, d] : [a, c, d]); continue; }
        h.flat(i === NU - 1 ? [a, b, lerp3(b, c, 0.5), d] : [a, b, c], 0);
        h.flat(i === NU - 1 ? [d, lerp3(b, c, 0.5), c] : [a, c, d], 0);
      }
    };
    const mem = by('membrane', piece) as Extract<Prim, { k: 'tri' }>[];
    for (let i = 0; i < 2; i++) {
      const t = mem[i * 2], n = norm(cross(sub(t.b, t.a), sub(mem[i * 2 + 1].c, t.a)));
      const bl = dot(sub(t.c, lerp3(W, t.b, 0.5)), n) > 0 ? n : mul(n, -1);
      sheet((u) => along(fingers[i], u), (u) => along(fingers[i + 1], u), bl, 4.5, i + 1, 0.2);
    }
    // (the last, from the third finger to his back, over the arm of the wing)
    const third = fingers[2], q = norm(cross(sub(third.tip, W), sub(Bk, W)));
    const bl = dot(sub(Bk, W), [1, 0, 0]) > 0 ? q : mul(q, 1);
    sheet((u) => along(third, u), (u) => lerp3(E, Bk, u), bl, 3, 3, 0.17);
    h.begin(M.wing, `sheet${side}:4`);
    h.flat([W, E, lerp3(E, Bk, 0.3)]);
    h.flat([R, E, lerp3(E, Bk, 0.55)]);
    h.flat([R, lerp3(E, Bk, 0.55), Bk]);
  }
}

/** Drawn in place of dev/sculpt.ts `draw`: the sculpture `sc` as built, not marched. */
export function drawDemonAnew(k: Kit, sc: Sculpt, _built: Built, view: PaintView, ax: number, ay: number, size: { w: number; h: number }): Drawn {
  const st = stage(view, ax, ay, size), g = k.glow ?? 1, h = build(k, sc.prims, (p) => { const q = st.at(sc.at(p)); return [q[0] / sc.small, q[1] / sc.small]; }, sc.spin);
  const dim = g >= 0.85 ? -1 : Math.max(0, Math.min(4, Math.floor(g * 5)));
  const glowing = (at: number): Skin4 => (dim >= 0 ? { ink: null, glow: at, paint: () => DIM + dim } : { ink: null, glow: at });
  const crack = dim >= 0 ? DIM + Math.max(0, dim - 1) : CRACK;
  const skins: Skin4[] = [
    { ink: HIDE, paint: (u, v, _p, tag, lit) => {
      if (!tag) return null;
      if (cracked(u, v, tag)) return dim >= 0 ? crack : crack + 1 + (Math.abs(Math.sin(u * 40 + v * 23)) > 0.6 ? 1 : 0);
      const sc4 = scarred(u, v, tag);
      return sc4 === 1 ? HIDE.at + Math.min(6, Math.round(lit * 6) + 1) : sc4 === 2 ? HIDE.at + Math.max(0, Math.round(lit * 6) - 2) : null;
    } },
    { ink: WING }, { ink: HORN, thin: true }, { ink: IRON, thin: true }, { ink: STRAP }, glowing(GLOW), glowing(GLOW), { ink: HIDE, paint: () => HIDE.at }, { ink: PLATE },
    { ink: null, glow: GLOW, paint: (u) => (dim >= 0 ? DIM + dim : u > 0.6 ? GLOW + 4 : u > 0.36 ? GLOW + 2 : u > 0.14 ? CRACK + 2 : CRACK) },
  ];
  const turn = (p: V3): V3 => sc.at(p);
  const d = paintTwoLights(h, skins, st, turn, size.w, size.h, { tall: 118 * sc.small, low: Math.max(0.25, g), form: { c: k.s.ribs, r: 62 * sc.small, k: 0.1 }, big: sc.small });
  return { px: d.px, z: d.z, stuff: d.stuff, st };
}
export { LOW, HOT };
export type { Tones };
