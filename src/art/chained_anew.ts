// THE CHAINED ONE PAINTED ANEW: floor 3's boss, the same man on the same bones (art/bosses3.ts CO_KIT, 1.2 times as big: art/chained_look.ts LOOK_K), as a
// solid of flat pieces under one light from the upper left (art/anew_solid.ts), with a second light of his own where iron is strained to breaking and in the
// eyes behind his cage. How he MOVES, and how his chains hang, is art/chained_anew_moves.ts; what he sends out, art/chained_anew_fx.ts; the bake,
// tools/chained_anew_bake.ts. In the game behind CHAINED_ANEW (godot/scripts/chained_anew.gd), off.
// WHO HE IS stays: the prisoner of the deepest cell; a starved giant, muzzled; wound in his own chains; wilder as they break. Nothing gory: old scars and the
// print of iron.
// Lengths are the heroes' (art/skeleton.ts): x the way he faces, y to his left, z up; 1 is a picture dot.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { CO_KIT } from './bosses3';
import { scaled } from './new_mobs3';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Build, Rot, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
/** How much bigger he is than the bones his moves are written on. */
export const CK = 1.2;
/** The old bones, his arms a hand's breadth longer, his shoulders and his back broader and longer: a giant's. */
export const CA_BONES: Build = { ...CO_KIT.body, upperArm: CO_KIT.body.upperArm * 1.12, foreArm: CO_KIT.body.foreArm * 1.13, shoulderHalf: CO_KIT.body.shoulderHalf * 1.1, chest: CO_KIT.body.chest * 1.14, ribs: CO_KIT.body.ribs * 1.06, neck: CO_KIT.body.neck * 0.95 };
export const CA_BODY = scaled(CA_BONES, CK);
const B = CA_BODY;
/** His canvas, and the point on it that stands on the floor. */
export const CA_CANVAS = { w: 620, h: 500, ax: 310, ay: 340 };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** Ash: a pale cold grey in the light, mauve between, violet in the shade, never black; warm only where fire lies on it. */
const SKIN = ramp7('#2b2352', '#43376c', '#625182', '#857696', '#aaa1b4', '#cfccd6', '#f0eff4');
/** Iron, blue and cold, dark but never black; one hard light on it. */
export const IRON7 = ramp7('#10152a', '#1c243f', '#2c3857', '#3f4e70', '#5a6c90', '#90a6cc', '#f4faff');
/** Rust, in the joints only. */
const RUSTY = ramp7('#10081a', '#241226', '#43202e', '#6e3430', '#a0563a', '#c98450', '#e8b880');
/** Rags: wine gone brown. */
const RAG = ramp7('#241433', '#3a1c40', '#562a4a', '#78404e', '#985a54', '#b57e68', '#d0a488');
const HAIR = ramp7('#1a1533', '#251e45', '#332a5a', '#463b72', '#5f528c', '#8478a8', '#b0a8c8');
const NAIL = ramp7('#2a2048', '#443658', '#665668', '#8c7f80', '#b4a99c', '#d8d0bc', '#f2ecdc');
const DARK_IN = ramp7('#05030f', '#07041a', '#0b0724', '#120a30', '#1c1040', '#2a1850', '#3a2260');
/** The enemy's fire: pink burning to gold, white at its heart. */
export const FIRE7 = ramp7('#4c0c46', '#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffbea');
/** Iron about to tear: red to white. */
export const HOT7 = ramp7('#5a1240', '#96204a', '#dc3c50', '#ff7650', '#ffb060', '#ffe08e', '#fffbe2');
/** What those lights make of a plane they lie on, by the plane's own tone. */
const WARM = ramp7('#3c0c40', '#74174e', '#b22e58', '#ee6264', '#ff9c70', '#ffd09a', '#fff4d6');
const GHOST = ramp7('#1c1838', '#282250', '#3a3268', '#564a82', '#8076a4', '#b4aac8', '#ece2ee');
export const STONE7 = ramp7('#0c0a1e', '#19162f', '#2c2843', '#48435e', '#6c667c', '#98939f', '#ccc8c8');

/** How free he is: 0 all his chains on him, 1 the left wrist's torn, 2 the ball's too. */
export type Free = 0 | 1 | 2;
/** What a pose says that the bones do not. */
export interface CoExtra {
  /** His eyes: 0 out, 1 as they burn, 2 flaring. */
  eyes: number;
  /** His mouth behind the bars, 0 shut to 1 roaring. */
  roar: number;
  /** Each hand: how closed (0 spread, 1 a fist), bent back at the wrist (degrees). */
  curlL: number; curlR: number; wristL: number; wristR: number;
  /** How hot each chain is by its strain or its tearing (0 to 1), from its held end; `hotEnd`: at its other end instead. */
  hotL: number; hotR: number; hotBall: number;
  /** The lights in him, 1 to 0 as he dies. */
  lamp: number;
  /** The cage is off his head, at `cage` (his death's end). */
  cage?: { c: V3; r: Rot } | null;
  /** How tight the chains that drag him down lie on him. */
  heap?: readonly (readonly V3[])[];
  /** The cage broken open before his face (his fight drawn anew, docs/audit/2026-12-23/chained-fight; nowhere in the game yet). */
  broken?: boolean;
  /** The iron off his right wrist (his end on the shore: src/art/anchor_moves.ts). */
  bareR?: boolean;
  bareL?: boolean;
  /** The great chain at his neck in place of the ball (his new fight). */
  post?: boolean;
}
/** A chain as it hangs this moment: its points from its held end to its free one, and what is at that end. */
export interface CoRopeAt { pts: readonly V3[]; end: 'torn' | 'hook' | 'ball' | null; hot?: number; hotFrom?: number; /** Hot from `hotFrom` all along to here, not round `hotFrom` alone. */ hotTo?: number }
export interface CoFrame {
  s: Skeleton;
  x: CoExtra;
  free: Free;
  ropes: Readonly<Record<string, CoRopeAt>>;
  /** Strands of his hair, and the rags at his hips, each from its root on. */
  hair: readonly (readonly V3[])[];
  rags: readonly (readonly V3[])[];
  /** The ball, if it is his to show: its middle, the way to its staple. */
  ball: { c: V3; up: V3 } | null;
  t: number;
  /** His new fight's iron: IRONWORK. */
  flat?: boolean;
  /** What else is painted with him, in his own space (his fight drawn anew: the great chain, its post). */
  also?: (b: Solid7, m: Record<string, number>, eye: V3) => void;
  /** Only that, and not him. */
  only?: boolean;
}

export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const turnv = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};
/** A turning part way between two. */
export function mixRot(a: Rot, b: Rot, k: number): Rot {
  const u = norm(lerp3(a[2], b[2], k)), f = sq(lerp3(a[0], b[0], k), u);
  return [f, cross(u, f), u];
}

// --- CHAIN ------------------------------------------------------------------------------------------------------------------------------------
/** HIS NEW FIGHT'S IRON (chained_fight_moves.ts sets it for each of its pictures; today's figure and his entrance never have it): beaten black iron in flat pieces, some
 * of it rust, nothing polished; no link quite as the next. */
export const IRONWORK = { flat: false, rust: -1, n: 0 };
/** The Warden's own iron and rust (art/warden_prison.ts), so that one smith made both. */
export const BLACK7 = ramp7('#07071a', '#11122a', '#1f2138', '#34374e', '#595d74', '#8d90a0', '#d2cfca');
export const RUST7B = ramp7('#170a1c', '#2a1224', '#472028', '#66342e', '#824a38', '#a06c50', '#c4a084');
/** A link beaten flat: four bars round a long gap, its ends blunt, bent a little out of true; every fifth or so eaten by rust. By where it is in its chain (IRONWORK.n), so
 * that it stays itself from picture to picture. */
export function flatLink(b: Solid7, name: string, m: number, c: V3, t: V3, n0: V3, long: number, wide: number, r: number, dk = 0): void {
  const i = IRONWORK.n++, h = (k: number): number => hash(i % 41, k, 77), n = turnv(n0, t, (h(1) - 0.5) * 34), s = cross(n, t);
  const L = (long / 2) * (0.92 + 0.2 * h(2)) - r, W = (wide / 2) * (0.88 + 0.22 * h(3)) - r, k = (h(4) - 0.5) * 0.24 * W, rusty = IRONWORK.rust >= 0 && h(5) < 0.17;
  // (the ends broad and blunt, the sides straight: eight corners, not a ring)
  const P: [number, number][] = [[L, W * 0.42], [L * 0.7, W + k], [-L * 0.66, W - k], [-L, W * 0.5], [-L, -W * 0.42], [-L * 0.7, -W + k], [L * 0.66, -W - k], [L, -W * 0.5]];
  const rings = P.map(([a, d], j) => {
    const q = at3(c, t, a, s, d), [a0, d0] = P[(j + 7) % 8], [a1, d1] = P[(j + 1) % 8], way = norm(add(mul(t, a1 - a0), mul(s, d1 - d0))), out = cross(way, n), f = r * (1.15 + 0.2 * (j % 2)), th = r * 0.62;
    return [at3(q, out, f, n, th), at3(q, out, -f, n, th), at3(q, out, -f, n, -th), at3(q, out, f, n, -th)];
  });
  rings.push(rings[0]);
  // (each bar one tone of its own: its broad face, its edges)
  b.loft(name, rusty ? IRONWORK.rust : m, rings, { dk: (u, j) => dk + (j % 2 ? -0.1 : 0.05) + 0.12 * (hash(u + i * 3, 5, 78) - 0.5) });
}
/** One link: long along `t`, its broad side toward `n`. */
export function link(b: Solid7, name: string, m: number, c: V3, t: V3, n: V3, long = 10.4, wide = 7.6, r = 1.2, dk = 0): void {
  if (IRONWORK.flat) { flatLink(b, name, m, c, t, n, long * 1.12, wide * 0.86, r * 0.82, dk); return; }
  const s = cross(n, t), L = long / 2 - r, W = wide / 2 - r;
  const P: [number, number][] = [[L, W * 0.55], [L * 0.62, W], [-L * 0.62, W], [-L, W * 0.55], [-L, -W * 0.55], [-L * 0.62, -W], [L * 0.62, -W], [L, -W * 0.55]];
  const rings = P.map(([a, d], i) => {
    const q = at3(c, t, a, s, d);
    const [a0, d0] = P[(i + 7) % 8], [a1, d1] = P[(i + 1) % 8];
    const way = norm(add(mul(t, a1 - a0), mul(s, d1 - d0))), out = cross(way, n);
    return [at3(q, out, r, n, r * 0.7), at3(q, out, -r, n, r * 0.7), at3(q, out, -r, n, -r * 0.7), at3(q, out, r, n, -r * 0.7)];
  });
  rings.push(rings[0]);
  b.loft(name, m, rings, { dk: () => dk });
}
export const PITCH = 7.4;
/** Links along a line of points; `hot`: how hot a link is by how far along it lies (0 to 1). */
export function chainOn(b: Solid7, name: string, m: { iron: number; hot: number }, pts: readonly V3[], ref: V3, o: { hot?: (k: number) => number; pitch?: number; long?: number; wide?: number; r?: number; skip?: number; until?: number; dk?: number } = {}): V3[] {
  const pitch = o.pitch ?? PITCH, out: V3[] = [];
  let L = 0;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push((L += len(sub(pts[i], pts[i - 1]))));
  const n = Math.max(1, Math.round(L / pitch));
  const at = (d: number): V3 => { let i = 1; while (i < pts.length - 1 && cum[i] < d) i++; const a = cum[i - 1], z = cum[i]; return lerp3(pts[i - 1], pts[i], z > a ? clamp((d - a) / (z - a)) : 0); };
  let N = ref;
  for (let i = o.skip ?? 0; i < n - (o.until ?? 0); i++) {
    const p = at(((i) / n) * L), q = at(((i + 1) / n) * L), c = lerp3(p, q, 0.5), t = norm(sub(at(((i + 1.25) / n) * L), at(((i - 0.25) / n) * L)), norm(sub(q, p), [0, 0, 1]));
    N = sq(N, t);
    const h = o.hot?.((i + 0.5) / n) ?? 0;
    link(b, `${name}${i % 4}`, h > 0.35 ? m.hot : m.iron, c, t, i % 2 ? cross(t, N) : N, o.long, o.wide, o.r, h > 0.35 ? (h - 0.75) * 0.5 : o.dk ?? 0);
    out.push(c);
  }
  return out;
}
/** The hook for hanging carcasses: an eye, a thick shank, a great bend, a point with its barb. From `c` along `t`, its bend opening toward `n`. */
export function hookOnEnd(b: Solid7, name: string, m: { iron: number; hot: number }, c: V3, t: V3, n: V3, k = 1): void {
  const s = cross(n, t);
  const P = (a: number, d: number): V3 => at3(c, t, a * k, n, d * k);
  link(b, `${name}eye`, m.iron, P(2, 0), t, s, 8.5 * k, 7 * k, 1.5 * k);
  const Q: [number, number, number][] = [[5, 0, 1.7], [10, -0.6, 1.9], [15, -0.8, 2.1], [20, 0.6, 2.35], [24.2, 4.4, 2.5], [25.4, 9.4, 2.4], [22.8, 14, 2.1], [18.2, 16.2, 1.6], [13.2, 16.4, 0.3]];
  b.loft(name, m.iron, along(Q.map(([a, d, r]) => ({ p: P(a, d), x: r * k, y: r * k * 0.95 })), s, 6, 30), { cap: [true, true] });
  b.tri(`${name}b`, m.iron, P(18.4, 14.8), P(16.2, 11.0), P(20.2, 14.2));
  b.tri(`${name}b`, m.iron, at3(P(18.4, 14.8), s, 0.8), P(16.2, 11.0), at3(P(20.2, 14.2), s, 0.8));
}
/** The ball: as big as his rib cage, dented iron, its staple up, a lump of the floor still on it. */
export const BALL_R = 13.2;
export function ballOnEnd(b: Solid7, m: { iron: number; hot: number; stone: number; rust: number }, c: V3, up: V3, R = BALL_R): void {
  const x = sq([0.9, 0.3, 0.2], up), y = cross(up, x);
  const rings: V3[][] = [], N = 10;
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 8, r = Math.max(0.06, Math.cos(a));
    rings.push(Array.from({ length: N }, (_, j) => {
      const t = ((j + (i % 2) * 0.5) / N) * Math.PI * 2, d = hash(i, j, 41);
      const k = R * (d > 0.8 ? 0.9 : d > 0.55 ? 0.965 : 1);
      return at3(c, x, Math.cos(t) * r * k, y, Math.sin(t) * r * k, up, Math.sin(a) * k);
    }));
  }
  b.loft('ball', m.iron, rings, { dk: (i, j) => (hash(i, j, 7) - 0.5) * 0.1 });
  // (a band riveted round it, its staple, and the slab of floor the staple tore out with it)
  const RR = (h: number, k: number): V3[] => ring(at3(c, up, h), mul(x, R * k), mul(y, R * k), 14);
  b.loft('ballband', m.iron, [RR(-2.4, 1.0), RR(-2.4, 1.09), RR(2.4, 1.09), RR(2.4, 1.0)], { dk: () => 0.06 });
  for (let j = 0; j < 7; j++) { const a = (j / 7) * Math.PI * 2, o = at3(mul(x, Math.cos(a)), y, Math.sin(a)); b.block(`rv${j}`, m.iron, at3(c, o, R * 1.1), mul(o, 0.9), mul(cross(up, o), 1.1), mul(up, 1.1), 0.24); }
  const top = at3(c, up, R * 0.93);
  const S: [V3, V3, V3][] = [[at3(top, x, 4.5, y, 1.5, up, 0.6), at3(mul(x, 5.2), y, 1.2), at3(mul(y, 4.2), up, 0.8)], [at3(top, x, -4.2, y, -2.5, up, 0.4), at3(mul(x, 3.8), y, -1.6), at3(mul(y, 3.6), x, 0.8)]];
  S.forEach(([p, e, g], i) => b.block(`slab${i}`, m.stone, p, e, g, mul(up, 1.8)));
  link(b, 'staple', m.iron, at3(top, up, 4.2), up, y, 11, 8.5, 1.9);
}

// --- FLESH ------------------------------------------------------------------------------------------------------------------------------------
type Sec = readonly [number, number, number, number?, number?];
/** A limb: skin from ring to ring along a bone; each ring how far along, out to its front and to its side, its middle put forward and aside. */
function limb(b: Solid7, name: string, m: number, a: V3, c: V3, front: V3, S: readonly Sec[], n = 8, dk?: (i: number, j: number) => number, cap: readonly [boolean, boolean] = [true, true]): V3[][] {
  const t = norm(sub(c, a)), f = sq(front, t), s = cross(t, f), L = len(sub(c, a));
  const R = S.map(([k, fr, sd, of = 0, os = 0]) => ring(at3(a, t, k * L, f, of, s, os), mul(f, fr), mul(s, sd), n, undefined, 180 / n));
  b.loft(name, m, R, { cap, dk });
  return R;
}
/** A sinew: a thin ridge lying on a limb. */
function sinew(b: Solid7, name: string, m: number, ps: readonly V3[], r: number, dk = 0.04): void {
  b.loft(name, m, along(ps.map((p, i) => ({ p, x: i === 0 || i === ps.length - 1 ? r * 0.35 : r, y: i === 0 || i === ps.length - 1 ? r * 0.35 : r })), [0.2, 0.3, 0.9], 4, 45), { cap: [true, true], dk: () => dk });
}

/** HIS HAND, too big for him: knuckles, long nails. From the wrist `w` along `d`, its back toward `n`; `curl` 0 spread to 1 a fist. */
export function gauntHand(b: Solid7, name: string, m: { skin: number; nail: number }, w: V3, d: V3, n: V3, side: number, curl: number, big: number): void {
  const a = norm(cross(n, d)), S0 = 5.6 * big;
  const pal = (h: number, wd: number, th: number, up = 0): V3[] => [[-1, -0.6], [-1, 0.5], [-0.35, 1], [0.35, 1], [1, 0.5], [1, -0.6], [0, -1]].map(([u, v]) => at3(w, d, h, a, u * wd, n, v * th + up));
  b.loft(`${name}palm`, m.skin, [pal(-1.6, 1.7 * big, 1.6 * big), pal(S0 * 0.4, 2.6 * big, 1.5 * big), pal(S0, 3.0 * big, 1.25 * big, 0.3)], { cap: [true, true] });
  const LONG = [5.6, 6.8, 6.5, 5.2];
  const finger = (nm: string, base: V3, dir: V3, nn: V3, L: number, bend: number, r: number): void => {
    const ax = norm(cross(nn, dir));
    let p = base, v = dir;
    const pts: V3[] = [p];
    [0.44, 0.32, 0.24].forEach((f, j) => { v = turnv(v, ax, j === 0 ? bend * 0.75 : bend); p = at3(p, v, L * f); pts.push(p); });
    const q: { p: V3; x: number; y: number }[] = [{ p: pts[0], x: r * 1.25, y: r * 1.2 }, { p: lerp3(pts[0], pts[1], 0.5), x: r * 0.85, y: r * 0.85 }, { p: pts[1], x: r * 1.15, y: r * 1.1 }, { p: lerp3(pts[1], pts[2], 0.5), x: r * 0.8, y: r * 0.8 }, { p: pts[2], x: r * 1.0, y: r * 0.95 }, { p: lerp3(pts[2], pts[3], 0.8), x: r * 0.7, y: r * 0.7 }];
    b.loft(nm, m.skin, along(q, nn, 5, 18), { cap: [true, true] });
    b.loft(`${nm}n`, m.nail, along([{ p: lerp3(pts[2], pts[3], 0.7), x: r * 0.75, y: r * 0.8, o: 0.3 }, { p: at3(pts[3], v, 1.6 * big), x: 0.25, y: 0.3 }], nn, 4, 45), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) {
    const k = (i - 1.5) / 1.5;
    const dir = norm(at3(d, a, k * Math.tan(20 * D) * (1 - 0.85 * curl), n, 0.1 * (1 - curl)));
    finger(`${name}f${i}`, at3(w, d, S0, a, k * 2.5 * big), dir, norm(sub(n, mul(dir, dot(n, dir)))), LONG[i] * big * 1.12, mixn(8, 86, curl), 1.02 * big ** 0.8);
  }
  const dir = norm(at3(mul(d, 0.66), a, side * mixn(0.9, 0.25, curl), n, -0.55 * curl - 0.05));
  finger(`${name}th`, at3(w, d, S0 * 0.34, a, side * 2.5 * big, n, -0.5 * curl * big), dir, norm(sub(n, mul(dir, dot(n, dir)))), 5.8 * big, mixn(6, 42, curl), 1.15 * big ** 0.8);
}

/** HIS CAGE: heavy, riveted, as big as it was before (a twentieth or so over), its bars wide apart; the lowest bent outward by his own jaw when he is free (`bent`). */
export const CAGE = 0.72;
export function cageSolid(b: Solid7, m: { iron: number; rust: number }, c0: V3, r: Rot, bent = 0, broken = false): void {
  const [f, l, u] = r, q0 = CAGE, c = c0;
  // (its round: longer before than behind, a muzzle's jut low in front)
  const at = (deg: number, z: number, k: number): V3 => {
    const a = deg * D, cs = Math.cos(a), sn = Math.sin(a), jut = cs > 0 ? 1.8 * cs * cs * clamp(-(z - 4) / 14) : 0;
    return at3(c, f, ((cs > 0 ? cs * 14.6 : cs * 12.6) * k + jut) * q0, l, sn * 13.8 * k * q0, u, z * q0);
  };
  const BARS = [23, -23, 66, -66, 108, -108, 152, -152];
  const PR: [number, number][] = [[-13.5, 0.9], [-9, 1.0], [-2, 1.07], [5, 1.06], [11, 0.92], [15.4, 0.6], [17.2, 0.24]];
  for (const deg of BARS) {
    if (broken && Math.abs(deg) < 70) {
      // (burst open: a stump of it under the brow, torn outward)
      const o = norm(sub(at(deg, 6, 1), at3(c, u, 6 * q0)));
      b.loft(`bar${deg}`, m.iron, along([{ p: at(deg, 15.4, 0.6), x: 1.25, y: 1.75 }, { p: at(deg, 9, 0.98), x: 1.25, y: 1.75 }, { p: at3(at(deg, 6, 1.04), o, 1.5), x: 1.2, y: 1.6 }, { p: at3(at(deg, Math.abs(deg) < 40 ? 4.5 : 2, 1.1), o, 4.6), x: 0.5, y: 0.6 }], o, 4, 45), { cap: [true, true], dk: () => 0.05 });
      continue;
    }
    const front = Math.abs(deg) < 40, bend = front ? bent : 0;
    const pts = PR.map(([z, k]) => { const q = at(deg, z, k); return bend && z < -5 ? at3(q, f, bend * 6.5 * clamp((-z - 4) / 9), u, -bend * 1.5, l, Math.sign(deg) * bend * 2.6 * clamp((-z - 4) / 9)) : q; });
    const o = norm(sub(at(deg, 0, 1), at3(c, u, 0)));
    b.loft(`bar${deg}`, m.iron, along(pts.map((p) => ({ p, x: 1.25, y: 1.75 })), o, 4, 45), { cap: [true, true], dk: () => 0.05 });
  }
  // (three hoops: under his jaw, at his brow, broad, and the crown's; the lowest torn open in front when it is bent)
  const hoop = (name: string, z: number, k: number, high: number, th: number, open = 0): void => {
    const N = 20, ds = Array.from({ length: N + (open ? 1 : 0) }, (_, j) => (open ? 38 + (j / N) * (360 - 76) : (j / N) * 360));
    const O = (dz: number, e: number): V3[] => ds.map((d) => { const p = at(d, z + dz, k); return at3(p, norm(sub(p, at3(c, u, (z + dz) * q0))), e); });
    b.loft(name, m.iron, [O(-high, 0), O(-high, th), O(high, th), O(high, 0)], { open: !!open, dk: (i) => (i === 1 ? 0.03 : 0) });
    if (!open) return;
  };
  if (!broken) hoop('jawhoop', -12.4, 0.93, 1.7, 1.5, bent > 0.4 ? 1 : 0);
  hoop('browhoop', 9.4, 0.98, 2.1, 1.7);
  if (bent > 0.4 && !broken) {
    // (its two torn ends, thrust out and down by his jaw)
    for (const S of [1, -1]) b.loft(`torn${S}`, m.iron, along([{ p: at(40 * S, -12.4, 0.98), x: 1.3, y: 1.9 }, { p: at3(at(26 * S, -13.5, 1.0), f, 5 * bent, u, -2), x: 1.3, y: 1.8 }, { p: at3(at(20 * S, -14, 1), f, 9.5 * bent, u, -5.5, l, S * 2.5), x: 0.9, y: 1.1 }], u, 4, 45), { cap: [true, true], dk: () => 0.06 });
  }
  b.loft('crown', m.iron, [ring(at3(c, u, 14.6 * q0, f, 0.4), mul(f, 7.6 * q0), mul(l, 7.2 * q0), 10), ring(at3(c, u, 17.2 * q0, f, 0.3), mul(f, 6 * q0), mul(l, 5.6 * q0), 10), ring(at3(c, u, 18 * q0, f, 0.2), mul(f, 2), mul(l, 2), 10)], { cap: [false, true] });
  link(b, 'crownring', m.iron, at3(c, u, 19.6 * q0), u, f, 5.6, 5.2, 1.1);
  for (const deg of BARS) for (const [z, k] of [[9.4, 0.98], [-12.4, 0.93]] as const) {
    if (z < 0 && (broken || (bent > 0.4 && Math.abs(deg) < 40))) continue;
    const p = at(deg, z, k), o = norm(sub(p, at3(c, u, z * q0)));
    b.block(`bolt${deg}${z}`, m.rust, at3(p, o, 2.3), mul(o, 0.7), mul(cross(u, o), 1.1), mul(u, 1.1), 0.1);
  }
}

/** His face when the cage is off it: a starved man's. The brow, the pits of his eyes, cheekbones, the hollows under them, a long jaw as open as `roar`. */
function bareFace(b: Solid7, m: Record<'skin' | 'dim' | 'dark' | 'nail' | 'fire', number>, c: V3, f: V3, l: V3, u: V3, roar: number): void {
  const row = (z: number, d: number, w: number, side: number): V3[] => [at3(c, u, z, l, w, f, side), at3(c, u, z, l, w * 0.62, f, d * 0.86), at3(c, u, z, l, w * 0.2, f, d), at3(c, u, z, l, -w * 0.2, f, d), at3(c, u, z, l, -w * 0.62, f, d * 0.86), at3(c, u, z, l, -w, f, side), at3(c, u, z, f, -4)];
  b.loft('face', m.skin, [row(9, 7.6, 6.4, 0), row(4.6, 10.4, 7.2, 1), row(3.2, 9.4, 7.0, 1.5), row(-1.0, 10.2, 7.2, 2.5), row(-4.4, 9.4, 5.2, 1), row(-6.2, 9.6, 4.6, 0)], { cap: [true, true], dk: (i) => [0.04, 0.02, -0.12, 0.05, -0.16][i] ?? 0 });
  b.loft('nose', m.skin, [[at3(c, f, 10, l, 0.9, u, 2.6), at3(c, f, 11, u, 2.6), at3(c, f, 10, l, -0.9, u, 2.6)], [at3(c, f, 9.6, l, 1.9, u, -3), at3(c, f, 12.9, u, -2.4), at3(c, f, 9.6, l, -1.9, u, -3)]], { cap: [true, true] });
  for (const S of [1, -1]) b.quad(`pit${S}`, m.dark, at3(at3(c, f, 8.6), l, S * 7.0, u, 2.8), at3(at3(c, f, 10.6), l, S * 1.5, u, 3.4), at3(at3(c, f, 10.6), l, S * 1.7, u, -0.4), at3(at3(c, f, 9.2), l, S * 5.8, u, -0.6));
  // (the jaw swings down and back; between it and the lip his throat, and his teeth)
  const dz = -8.5 * roar, back = -2.4 * roar, J = (z: number, d: number, w: number): V3[] => [at3(c, u, z, l, w, f, back - 1), at3(c, u, z, l, w * 0.6, f, d * 0.86 + back), at3(c, u, z, l, 0, f, d + back), at3(c, u, z, l, -w * 0.6, f, d * 0.86 + back), at3(c, u, z, l, -w, f, back - 1), at3(c, u, z, f, -4)];
  b.loft('jaw', m.skin, [J(-7.4 + dz, 9.0, 4.4), J(-10 + dz, 9.4, 3.8), J(-12.6 + dz, 8.0, 2.4)], { cap: [true, true], dk: (i) => (i ? -0.05 : 0.04) });
  for (const S of [1, -1]) b.quad(`cheek${S}`, m.dim, at3(at3(c, f, 0), l, S * 5.4, u, -4), at3(at3(c, f, 5.4), l, S * 4.7, u, -5.4), at3(at3(c, f, 4.6 + back), l, S * 3.8, u, -8 + dz), at3(at3(c, f, -2 + back), l, S * 4.6, u, -9 + dz), -0.12);
  b.quad('throat', m.dark, at3(at3(c, f, 6.6), l, 4.4, u, -5.6), at3(at3(c, f, 6.6), l, -4.4, u, -5.6), at3(at3(c, f, 5.8 + back), l, -3.9, u, -8 + dz), at3(at3(c, f, 5.8 + back), l, 3.9, u, -8 + dz));
  if (roar > 0.5) b.quad('gullet', m.fire, at3(at3(c, f, 6.9), l, 1.9, u, -7.6), at3(at3(c, f, 6.9), l, -1.9, u, -7.6), at3(at3(c, f, 6.3 + back), l, -1.6, u, -8 + dz * 0.62), at3(at3(c, f, 6.3 + back), l, 1.6, u, -8 + dz * 0.62), 0, -1, [0.8, 0, 0.8, 0]);
  for (let i = 0; i < 5; i++) { const y = (i - 2) * 1.7, d = 9.6 - Math.abs(i - 2) * 0.5; b.block(`tu${i}`, m.nail, at3(at3(c, f, d), l, y, u, -6.9), mul(f, 0.5), mul(l, 0.68), mul(u, 1.35), 0.05); b.block(`tl${i}`, m.nail, at3(at3(c, f, d - 0.6 + back), l, y * 0.86, u, -7.0 + dz), mul(f, 0.5), mul(l, 0.6), mul(u, 1.15)); }
}

/** HIM, one moment, from one side. */
export function paintCo(fr: CoFrame, view: PaintView, bare = false): { px: Px; ax: number; ay: number; marks: Record<string, [number, number]>; eyes: number; hot: { at: [number, number]; k: number }[]; cut: boolean; z: Float32Array } {
  const { s, x, free } = fr;
  const b = new Solid7();
  b.fire = WARM;
  // (scars: a few old pale lines; and on what the chain has left, the print of its links)
  const print = (u: number, v: number, t: number): number => { const q = (((u * 5.2 + v) % 1) + 1) % 1, r = (((v * 4 + u * 3) % 1) + 1) % 1; return q < 0.26 ? (r < 0.62 ? -2 : -1) : t > 4 && q < 0.36 ? 0 : 0; };
  // (his light in few, big planes: his ribs, his shoulders, and of his limbs the thigh and the shin nearer to us; the rest of him in the middle tones of the ash)
  const skin = b.stuff({ ramp: SKIN, gain: 1.4, lift: 0.0, edge: true, whole: 16 });
  const dim = b.stuff({ ramp: SKIN, gain: 1.4, lift: -0.02, edge: true, whole: 14, steps: [0, 1, 2, 3, 4, 4, 4] });
  const mark = b.stuff({ ramp: SKIN, gain: 1.4, lift: 0.0, edge: true, whole: 8, paint: print, steps: [0, 1, 2, 3, 4, 5, 5] });
  const flat = !!fr.flat;
  const iron = flat ? b.stuff({ ramp: BLACK7, gain: 1.45, lift: -0.02, edge: true, least: 1, takes: 0.8, bold: 1.35, whole: 3, steps: [0, 1, 2, 2, 3, 4, 5] }) : b.stuff({ ramp: IRON7, gain: 1.35, lift: -0.03, edge: true, gloss: 0.94, shine: 2, whole: 4, takes: 0.9, bold: 1.15, steps: [1, 1, 2, 2, 3, 4, 4] });
  const rust = b.stuff({ ramp: flat ? RUST7B : RUSTY, gain: 1.3, lift: flat ? -0.04 : 0.06, edge: true, ...(flat ? { steps: [0, 1, 1, 2, 3, 3, 4] } : {}) });
  IRONWORK.flat = flat; IRONWORK.rust = flat ? rust : -1; IRONWORK.n = 0;
  const rag = b.stuff({ ramp: RAG, gain: 1.4, lift: 0.02, edge: true, whole: 9 });
  const ragIn = b.stuff({ ramp: RAG, gain: 1.1, lift: -0.16, whole: 4 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.4, lift: 0.02, edge: true, whole: 6, steps: [0, 0, 2, 2, 4, 5, 5] });
  const nail = b.stuff({ ramp: NAIL, gain: 1.3, lift: 0.1, bold: 1.3 });
  const dark = b.stuff({ ramp: DARK_IN, gain: 1.0, lift: -0.1, takes: 0.55 });
  const fire = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.7, paint: (u, _v, tn) => Math.round(u) - tn });
  const hot = b.stuff({ ramp: HOT7, takes: 0, glows: true, gain: 0.9, lift: 0.22, edge: true });
  const stone = b.stuff({ ramp: STONE7, gain: 1.3 });
  // (a chain where it was a moment ago: its lit edges only, thinner the longer ago)
  const ghost = b.stuff({ ramp: GHOST, takes: 0, glows: true, gain: 1.1 }), ghost2 = b.stuff({ ramp: GHOST, takes: 0, glows: true, gain: 0.8, lift: -0.16 });
  const M = { iron, hot, stone, rust };
  const lamp = x.lamp;
  const [hf, hl, hu] = s.hips;
  const [cf, cl, cu] = s.chest;
  const [uf, ul, uu] = s.upper;

  // (a chain hangs as it likes about its own length: every second link of it broad to the eye)
  const eye = stage(view, 0, 0, { w: 8, h: 8 }).eye;
  // --- THE RIBS: one great arch, its lower edge an arch too, the belly fallen in under it ---------------------------------------------------------
  const spineAt = (h: number): { c: V3; r: Rot } => {
    // (0 at the bottom of the ribs, 1 at the root of the neck; below 0, down toward the waist)
    if (h < 0) return { c: at3(s.ribs, mul(sub(s.waist, s.ribs), 1 / len(sub(s.waist, s.ribs))), -h * B.chest), r: mixRot(s.chest, s.belly, clamp(-h * 1.4)) };
    if (h < 0.5) return { c: lerp3(s.ribs, s.back, h * 2), r: s.chest };
    return { c: lerp3(s.back, s.neck, (h - 0.5) * 2), r: mixRot(s.chest, s.upper, clamp((h - 0.45) * 2.5)) };
  };
  const breath = 1 + 0.03 * x.roar;
  {
    const N = 18, ROWS = 13;
    const rows: V3[][] = [];
    for (let i = 0; i < ROWS; i++) {
      const h = -0.42 + (i / (ROWS - 1)) * 1.36;
      const { c, r } = spineAt(h);
      const k = clamp((h + 0.42) / 1.36);
      const wid = 16.6 * (0.8 + 0.42 * Math.sin(Math.PI * clamp(0.16 + k * 0.72)) - 0.3 * clamp((k - 0.78) / 0.22) ** 1.5) * breath;
      const dep = 11.4 * (0.84 + 0.36 * Math.sin(Math.PI * clamp(0.12 + k * 0.7)) - 0.38 * clamp((k - 0.74) / 0.26) ** 1.4) * breath;
      const rib = i % 2 ? 0.75 : -0.85, upk = clamp((k - 0.82) / 0.1);
      rows.push(Array.from({ length: N }, (_, j) => {
        const a = (j / N) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
        // (the ribs run down as they come forward; low in front the arch of them is cut up toward the breastbone)
        const slant = -3.4 * cs * (1 - 0.5 * upk), arch = Math.max(0, cs) ** 1.6 * 11 * (1 - k) ** 1.6;
        const g = rib * (1 - upk) * (cs > 0.93 ? 0.25 : cs < -0.9 ? 0.2 : 1);
        return at3(c, r[0], cs * (cs > 0 ? dep : dep * 0.86) + g * cs + 0.8, r[1], sn * wid + g * sn, r[2], slant + arch);
      }));
    }
    b.loft('ribs', skin, rows, { cap: [false, true], dk: (i, j) => (i > 9 ? 0 : i % 2 ? 0.02 : -0.1) - (j === 0 || j === N - 1 ? 0.05 : 0) });
    // (its lower lip turned in: the dark under the arch)
    b.loft('riblip', skin, [rows[0], rows[0].map((p) => at3(lerp3(p, spineAt(-0.42).c, 0.34), cu, 1.5))], { dk: () => -0.2 });
    // THE BELLY: hollow; the cords of it, and his spine nearly to be seen through it
    const N2 = 12;
    const wc = s.waist, pc = at3(s.pelvis, hu, 3.5);
    const bell = (c: V3, r: Rot, fr: number, bk: number, wd: number, dent: number): V3[] => Array.from({ length: N2 }, (_, j) => {
      const a = (j / N2) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
      return at3(c, r[0], (cs > 0 ? cs * fr - dent * cs ** 4 : cs * bk), r[1], sn * wd);
    });
    const top = spineAt(-0.12);
    b.loft('belly', skin, [bell(at3(pc, hf, 0.4), s.hips, 7.4, 6.4, 9.8, 0), bell(at3(lerp3(pc, wc, 0.55), hf, 0.2), s.belly, 5.0, 6.0, 7.8, 0.6), bell(at3(wc, s.belly[0], -0.4), s.belly, 3.6, 6.2, 7.4, 1.4), bell(lerp3(wc, top.c, 0.6), s.belly, 3.8, 6.4, 8.4, 1.6), bell(top.c, top.r, 6.5, 7.6, 10.4, 1)], { dk: (_i, j) => (j === 0 || j === N2 - 1 ? -0.1 : j % 3 === 1 ? 0.03 : -0.05) });
  }
  // (the knobs of his spine, and the two blades of his shoulders, which throw shadows)
  for (let i = 0; i < 9; i++) {
    const h = -1.0 + i * 0.235, { c, r } = spineAt(h);
    const back = h < -0.3 ? 6.6 : 9.4 - 2.2 * clamp((h - 0.62) / 0.3) * 1.4;
    b.block(`sp${i}`, dim, at3(c, r[0], -back, r[2], 0.6), mul(r[0], 1.5), mul(r[1], 1.35), mul(r[2], 1.35), 0.05);
  }
  for (const S of [1, -1]) {
    const el = S > 0 ? s.elbowL : s.elbowR, sh = S > 0 ? s.shoulderL : s.shoulderR;
    const lift = clamp((norm(sub(el, sh))[2] + 0.9) / 1.6), fwd = clamp(dot(norm(sub(el, sh)), uf));
    const { c, r } = spineAt(0.6);
    const top = at3(c, r[0], -8.6, r[1], S * (6.4 + 3.2 * fwd), r[2], 6.6 + 1.5 * lift), out = at3(c, r[0], -6.0 + 1.5 * fwd, r[1], S * (15.6 + 2 * lift), r[2], 4.8 + 4 * lift), low = at3(c, r[0], -8.4, r[1], S * (7.6 + 5.5 * lift), r[2], -10.5 + 1.5 * lift);
    const o = mul(r[0], -1), pk = at3(lerp3(lerp3(top, out, 0.36), low, 0.25), o, 3.2);
    for (const [p, q] of [[top, out], [out, low], [low, top]] as const) { b.tri(`blade${S}`, skin, pk, p, q); b.quad(`blade${S}`, skin, p, q, at3(q, o, -3), at3(p, o, -3), -0.12); }
  }
  // --- HIS NECK, its sinews; the slope of his shoulders; the collar bones ---------------------------------------------------------------------------
  const hc = x.cage?.c ?? at3(s.head, s.face[0], 0.6, s.face[2], 0.2);
  {
    const nb = at3(s.neck, uu, -3.5), nt = at3(s.skull, s.face[2], 1);
    limb(b, 'neck', skin, nb, nt, uf, [[-0.1, 7.6, 9.4], [0.2, 6.6, 7.2], [0.55, 5.2, 5.4], [0.8, 4.6, 4.8], [1, 4.6, 5.0]], 8);
    for (const S of [1, -1]) {
      sinew(b, `cord${S}`, dim, [at3(nb, uf, 5.8, ul, S * 1.6, uu, 2.4), at3(lerp3(nb, nt, 0.5), uf, 4.6, ul, S * 3.6), at3(nt, uf, 1.0, ul, S * 5.0, uu, 1)], 1.25 + 0.5 * x.roar, 0.08);
      const sh = S > 0 ? s.shoulderL : s.shoulderR;
      // (the slope from neck to shoulder: a thin wing of skin over the bone, hollow above the collar bone)
      const tipS = at3(sh, uu, 3.4, ul, S * 1.0);
      b.loft(`slope${S}`, skin, [
        [at3(s.neck, uf, 5.2, ul, S * 3.4, uu, -2.6), at3(s.neck, uf, 0, ul, S * 4.8, uu, 3.4), at3(s.neck, uf, -6.0, ul, S * 4.0, uu, -1.4)],
        [at3(lerp3(s.neck, tipS, 0.5), uf, 4.4, uu, -3.8), at3(lerp3(s.neck, tipS, 0.5), uf, -1, uu, 0.6), at3(lerp3(s.neck, tipS, 0.5), uf, -6.8, uu, -3.8)],
        [at3(tipS, uf, 3.8, uu, -3.2), tipS, at3(tipS, uf, -4.6, uu, -3.2)],
      ], { open: true, dk: (_i, j) => (j === 0 ? -0.1 : 0) });
      const st0 = at3(spineAt(0.84).c, uf, 9.2, ul, S * 1.8, uu, 0.6);
      b.loft(`clav${S}`, skin, along([{ p: st0, x: 1.9, y: 1.7 }, { p: at3(lerp3(st0, sh, 0.36), uf, 2.6, uu, 1.8), x: 1.5, y: 1.4 }, { p: at3(lerp3(st0, sh, 0.7), uf, 1.4, uu, 3.4), x: 1.4, y: 1.4 }, { p: at3(sh, uu, 3.6, uf, 0.6), x: 1.8, y: 1.8 }], uf, 5), { cap: [true, true], dk: () => 0.05 });
    }
  }

  // --- HIS ARMS -----------------------------------------------------------------------------------------------------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sg = left ? 1 : -1;
    const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, ha = left ? s.handL : s.handR;
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(ha, el), ud);
    const bend = sq(sub(lerp3(sh, ha, 0.5), el), ud), inn = len(sub(lerp3(sh, ha, 0.5), el)) > 0.8 ? bend : sq(uf, ud);
    const bareArm = left && free >= 1;
    const sk = bareArm ? mark : dim;
    // (a bony cap; pinched; a string of muscle; thin above the elbow)
    limb(b, `up${S}`, bareArm ? mark : skin, sh, el, inn, [[-0.09, 3.6, 3.6], [0.0, 6.4, 6.2, 0, 0], [0.12, 5.9, 5.8, 0.2], [0.26, 4.7, 4.5, 0.4], [0.46, 5.0, 4.3, 0.9], [0.66, 4.1, 3.8, 0.4], [0.86, 3.3, 3.8], [0.97, 4.1, 4.9, -0.7], [1.04, 3.4, 4.0, -0.7]], 8, (_i, j) => (j === 2 || j === 5 ? -0.05 : 0));
    const fi = sq(mul(ud, -1), fd), fs = cross(fd, fi), L = len(sub(ha, el));
    limb(b, `fo${S}`, sk, el, ha, fi, [[-0.05, 3.4, 3.8, -0.6], [0.04, 4.3, 4.8, -0.4], [0.2, 4.9, 5.0, 0.5], [0.38, 4.4, 4.5, 0.4], [0.6, 3.3, 3.6], [0.8, 2.8, 3.3], [0.93, 2.9, 3.6], [1.0, 2.6, 3.2]], 8, (_i, j) => (j === 1 || j === 6 ? -0.06 : 0));
    // (the sinews that stand out as he hauls)
    for (const q of [1, -1]) sinew(b, `ten${S}${q}`, sk, [at3(el, fd, 0.12 * L, fi, 3.6, fs, q * 2.4), at3(el, fd, 0.4 * L, fi, 3.9, fs, q * 1.7), at3(el, fd, 0.8 * L, fi, 2.7, fs, q * 1.0)], 1.0, 0.1);
    // THE IRON ON HIS WRIST: a cuff, its flange, its staple; the flesh pinched in under it
    const cu0 = at3(ha, fd, -7.6);
    const C = (h: number, r: number): V3[] => ring(at3(cu0, fd, h), mul(fi, r), mul(fs, r * 1.08), 10);
    if (!(left && free >= 1 && x.hotL < 0) && !(left ? x.bareL : x.bareR)) {
      b.loft(`cuff${S}`, iron, [C(-3.6, 3.6), C(-3.6, 5.2), C(-2.2, 5.6), C(-1.8, 4.9), C(1.8, 4.9), C(2.2, 5.6), C(3.6, 5.2), C(3.6, 3.6)], { dk: (i) => (i === 3 ? 0.04 : 0) });
      b.block(`cuffbolt${S}`, rust, at3(cu0, fi, 5.6), mul(fi, 0.9), mul(fs, 1.5), mul(fd, 1.2), 0.1);
    }
    // HIS HAND
    const curl = left ? x.curlL : x.curlR, wr = left ? x.wristL : x.wristR;
    const n0 = sq(at3(mul(fi, -0.35), ul, sg * 0.9, [0, 0, 1], 0.35 * (1 - Math.abs(fd[2]))), fd), axis = cross(n0, fd);
    const d2 = turnv(fd, axis, -wr), n2 = turnv(n0, axis, -wr);
    gauntHand(b, `hand${S}`, { skin: dim, nail }, at3(ha, fd, -1.2), d2, n2, left ? -1 : 1, curl, 1.52);
  }

  // --- HIS LEGS -----------------------------------------------------------------------------------------------------------------------------------------
  const near = eye[1] > -0.05;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sg = left ? 1 : -1, leg = left === near ? skin : dim;
    const hp = left ? s.hipL : s.hipR, kn = left ? s.kneeL : s.kneeR, an = left ? s.ankleL : s.ankleR, he = left ? s.heelL : s.heelR, to = left ? s.toeL : s.toeR;
    const kf = sq(sub(kn, lerp3(hp, an, 0.5)), norm(sub(an, hp))), kfw = len(sub(kn, lerp3(hp, an, 0.5))) > 0.8 ? kf : hf;
    limb(b, `th${S}`, leg, hp, kn, kfw, [[-0.05, 6.4, 6.4], [0.14, 6.7, 6.0, 0.6], [0.36, 5.8, 5.0, 1.1], [0.6, 4.4, 4.1, 0.7], [0.82, 3.5, 3.6, 0.2], [0.96, 4.4, 4.6, 0.6], [1.03, 3.6, 4.0, 0.4]], 8, (_i, j) => (j === 1 || j === 6 ? -0.06 : 0));
    limb(b, `sh${S}`, leg, kn, an, kfw, [[-0.05, 3.6, 4.0, 0.6], [0.03, 4.7, 4.9, 0.9], [0.12, 3.6, 4.0, 0.2], [0.28, 4.5, 4.3, -1.6, 0.3 * sg], [0.45, 4.0, 3.7, -1.5], [0.68, 2.8, 2.9, -0.4], [0.88, 2.5, 2.8], [0.97, 3.0, 3.8], [1.04, 2.6, 3.2]], 8, (_i, j) => (j === 3 || j === 4 ? -0.05 : 0));
    {
      const td = norm(sub(kn, hp)), ts = cross(td, kfw), TL = len(sub(kn, hp)), sdn0 = norm(sub(an, kn)), s2 = cross(sdn0, kfw), SL = len(sub(an, kn));
      for (const q of [1, -1]) sinew(b, `quad${S}${q}`, dim, [at3(hp, td, 0.16 * TL, kfw, 5.6, ts, q * 3.4), at3(hp, td, 0.48 * TL, kfw, 5.4, ts, q * 2.0), at3(hp, td, 0.93 * TL, kfw, 4.0, ts, q * 1.6)], 1.5, 0.05);
      sinew(b, `shinb${S}`, dim, [at3(kn, sdn0, 2, kfw, 4.0), at3(kn, sdn0, 0.4 * SL, kfw, 2.9, s2, 0.4 * sg), at3(kn, sdn0, 0.86 * SL, kfw, 2.3, s2, 0.8 * sg)], 1.15, 0.1);
      sinew(b, `heel${S}`, dim, [at3(kn, sdn0, 0.3 * SL, kfw, -5.4), at3(kn, sdn0, 0.62 * SL, kfw, -3.4), at3(kn, sdn0, 1.0 * SL, kfw, -4.0)], 1.0, 0.0);
    }
    b.block(`cap${S}`, dim, at3(kn, kfw, 4.6), mul(kfw, 1.3), mul(cross(norm(sub(an, kn)), kfw), 2.3), mul(norm(sub(an, kn)), 2.7), 0.08);
    // the foot: heel, arch, five long toes
    const fw = norm(sub(to, he), [1, 0, 0]), up = sq(sub(an, he), fw), sd = cross(up, fw), FL = len(sub(to, he));
    const F = (h: number, wd: number, hi: number, z = 0): V3[] => [[-1, 0], [-0.8, 0.75], [0, 1], [0.8, 0.75], [1, 0]].map(([a, v]) => at3(he, fw, h * FL, sd, a * wd, up, z + v * hi));
    b.loft(`foot${S}`, dim, [F(-0.14, 2.2, 3.2, 0.4), F(0.02, 3.4, 6.6), F(0.3, 3.3, 6.6), F(0.62, 4.4, 4.6), F(0.94, 5.6, 2.8)], { cap: [true, true] });
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 2.2, big = i === (left ? 0 : 4) ? 1.35 : 1, L = [4.4, 5.4, 5.4, 4.8, 3.8][left ? i : 4 - i] * 1.0;
      const p0 = at3(to, fw, -0.8, sd, a, up, 1.4), p1 = at3(p0, fw, L * 0.55, up, 0.7, sd, a * 0.06), p2 = at3(p0, fw, L, up, -0.6, sd, a * 0.1);
      b.loft(`toe${S}${i}`, dim, along([{ p: p0, x: 1.3 * big, y: 1.25 * big }, { p: p1, x: 1.25 * big, y: 1.2 * big }, { p: p2, x: 0.8 * big, y: 0.9 * big }], up, 5), { cap: [true, true] });
    }
    // an iron on each ankle, its own chain long gone
    const sdn = norm(sub(an, kn)), c0 = at3(an, sdn, -4.2), sf = sq(kfw, sdn), ss = cross(sdn, sf);
    const C = (h: number, r: number): V3[] => ring(at3(c0, sdn, h), mul(sf, r), mul(ss, r * 1.05), 9);
    b.loft(`ankle${S}`, iron, [C(-2.6, 3.0), C(-2.6, 4.7), C(2.6, 4.9), C(2.6, 3.0)]);
  }

  // --- THE RAGS AT HIS HIPS: a rope of cloth, and torn strips that hang and lag ----------------------------------------------------------------------------
  {
    const N = 14;
    const HR = (h: number, fr: number, wd: number): V3[] => ring(at3(s.pelvis, hu, h, hf, 0.4), mul(hf, fr), mul(hl, wd), N);
    b.loft('waistrag', rag, [HR(-7, 8.6, 12.2), HR(-2, 9.4, 13.2), HR(2.4, 9.8, 13.6), HR(5.2, 9.2, 12.8), HR(5.8, 7.4, 10.8)], { dk: (i, j) => (((i + j) % 3) - 1) * 0.06 });
    const n = fr.rags.length;
    fr.rags.forEach((q, i) => {
      const a = (i / n) * Math.PI * 2, out = norm(at3(mul(hf, Math.cos(a)), hl, Math.sin(a)));
      const L = q.length - 1;
      const rows = q.map((p, k) => {
        const t = norm(sub(q[Math.min(L, k + 1)], q[Math.max(0, k - 1)]), [0, 0, -1]), o = sq(out, t), sd = cross(t, o);
        const w = [4.7, 4.9, 4.6, 3.9, 2.2][Math.min(4, k)] * (k === L ? 0.7 + 0.5 * hash(i, 3, 5) : 1), dy = k === L ? (hash(i, 9, 2) - 0.5) * 7 : 0;
        return [at3(p, sd, -w, o, -0.8, t, dy), at3(p, sd, -w * 0.15, o, 1.3), at3(p, sd, w, o, -0.7, t, -dy)];
      });
      b.loft(`rag${i}`, rag, rows, { open: true, back: ragIn, dk: (_r, j) => (j ? -0.09 : 0.05) - 0.03 * (i % 2) });
    });
    for (const S of [1, -1]) b.loft(`crest${S}`, skin, along([{ p: at3(s.pelvis, hu, 5.4, hf, 7.8, hl, S * 7.6), x: 1.2, y: 1.6 }, { p: at3(s.pelvis, hu, 8.4, hf, 5.2, hl, S * 10.6), x: 1.9, y: 2.0 }, { p: at3(s.pelvis, hu, 8.2, hf, -1.5, hl, S * 11.6), x: 1.3, y: 1.6 }], hu, 5), { cap: [true, true], dk: () => 0.05 });
  }

  // --- HIS OWN CHAINS WOUND ROUND HIM: both arms from wrist to shoulder and the trunk; then less, and less -------------------------------------------------
  const wind = (name: string, a: V3, c: V3, ref: V3, r0: number, r1: number, turns: number, ph: number, flat = 1): void => {
    const t = norm(sub(c, a)), f = sq(ref, t), q = cross(t, f), pts: V3[] = [], n = Math.ceil(Math.abs(turns) * 14);
    for (let i = 0; i <= n; i++) { const k = i / n, g = ph + k * turns * Math.PI * 2, r = mixn(r0, r1, k); pts.push(at3(lerp3(a, c, k), f, Math.cos(g) * r, q, Math.sin(g) * r * flat)); }
    windOn(name, pts, (p) => norm(sub(p, at3(a, t, dot(sub(p, a), t)))));
  };
  const windOn = (name: string, pts: readonly V3[], outAt: (p: V3) => V3): void => {
    let L = 0;
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push((L += len(sub(pts[i], pts[i - 1]))));
    const n = Math.max(1, Math.round(L / PITCH));
    const at = (d: number): V3 => { let i = 1; while (i < pts.length - 1 && cum[i] < d) i++; return lerp3(pts[i - 1], pts[i], clamp((d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1))); };
    for (let i = 0; i < n; i++) {
      const c = at(((i + 0.5) / n) * L), t0 = norm(sub(at(((i + 1.1) / n) * L), at(((i - 0.1) / n) * L))), o = sq(outAt(c), t0);
      link(b, `${name}${i % 4}`, iron, at3(c, o, 1.0), t0, i % 2 ? cross(t0, o) : o, 10.2, 7.0, 1.2);
    }
  };
  const armWind = (S: 'L' | 'R', fore: number, upper: number): void => {
    const sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, ha = S === 'L' ? s.handL : s.handR, m = S === 'L' ? 1 : -1;
    if (fore) wind(`wf${S}`, lerp3(ha, el, 0.3), lerp3(ha, el, 0.88), uf, 4.4, 5.6, fore * m, S === 'L' ? 0.4 : 2.2);
    if (upper) wind(`wu${S}`, lerp3(el, sh, 0.16), lerp3(el, sh, 0.86), uf, 4.9, 6.4, upper * m, S === 'L' ? 1.4 : 0.2);
  };
  if (free === 0) armWind('L', 1.7, 1.6);
  armWind('R', free === 2 ? 1.5 : 1.7, free === 2 ? 0 : 1.6);
  if (free < 2) {
    // (slung over his right shoulder, across the ribs, round behind and back over the hollow of the belly)
    const P = (h: number, deg: number, k = 1): V3 => {
      const { c, r } = spineAt(h), a = deg * D, cs = Math.cos(a), sn = Math.sin(a), w = h < -0.4 ? 10.2 : 19.4 - 4 * clamp((h - 0.6) / 0.4), d = h < -0.4 ? 8.8 : 13.4 - 3 * clamp((h - 0.6) / 0.4);
      return at3(c, r[0], cs * d * k + 0.6, r[1], sn * w * k);
    };
    const runs: [number, number][] = free === 0 && !fr.also && !x.post ? [[0.9, -42], [0.66, -14], [0.42, 16], [0.2, 48], [0.0, 82], [-0.12, 118], [-0.22, 155], [-0.32, 192], [-0.46, 230], [-0.62, 268], [-0.74, 305], [-0.82, 340], [-0.9, 372], [-0.98, 404]] : [[0.9, -42], [0.66, -14], [0.42, 16], [0.2, 48], [0.02, 82], [-0.12, 118], [-0.22, 155]];
    windOn('wt', runs.map(([h, d]) => P(h, d)), (p) => norm(sub(p, s.ribs)));
    const back: [number, number][] = [[0.9, -42], [1.02, -78], [0.86, -125], [0.6, -158], [0.3, 178], [0.05, 150]];
    windOn('wb', back.map(([h, d]) => P(h, d, h > 0.95 ? 0.95 : 1)), (p) => norm(sub(p, s.ribs)));
  }

  // --- THE COLLAR, and the cage ------------------------------------------------------------------------------------------------------------------------------
  {
    const nu = norm(lerp3(uu, s.face[2], 0.4)), nf = sq(uf, nu), nl = cross(nu, nf), c = at3(s.neck, nu, 2.4, nf, 0.6);
    const C = (h: number, r: number): V3[] => ring(at3(c, nu, h), mul(nf, r), mul(nl, r * 1.05), 14);
    b.loft('collar', iron, [C(-2.9, 5.8), C(-2.9, 8.6), C(-1.7, 9.4), C(1.7, 9.4), C(2.9, 8.6), C(2.9, 5.8)], { dk: (i) => (i === 2 ? 0.05 : 0) });
    for (let j = 0; j < 8; j++) { const a = ((j + 0.5) / 8) * Math.PI * 2, o = at3(mul(nf, Math.cos(a)), nl, Math.sin(a)); b.block(`cbolt${j}`, rust, at3(c, o, 9.9), mul(o, 0.7), mul(cross(nu, o), 1.1), mul(nu, 1.1), 0.12); }
    link(b, 'cstaple', x.hotBall > 0.35 ? hot : iron, at3(c, nf, -10.6), mul(nf, -1), nu, 8, 7, 1.5);
  }
  const eyeAt: V3[] = [];
  const eyes = Math.max(0, x.eyes) * lamp;
  {
    const [f0, l0, u0] = s.face, f = mul(f0, CAGE), l = mul(l0, CAGE), u = mul(u0, CAGE), head = at3(s.head, f, 0.2, u, 0);
    // (the head in it: skin over a skull, all in the cage's own dark)
    b.ball('skull', x.broken ? skin : dark, at3(head, f, -0.6, u, 2.2), mul(f, 8.6), mul(l, 7.4), mul(u, 9.0), 6, 10);
    if (x.broken) bareFace(b, { skin: b.stuff({ ramp: SKIN, gain: 1.5, lift: 0.26, edge: true, whole: 6, least: 2 }), dim: b.stuff({ ramp: SKIN, gain: 1.2, lift: 0.02, whole: 4, least: 1 }), dark, nail, fire }, at3(head, f, 0.6), mul(f, 1.24), mul(l, 1.24), mul(u, 1.16), x.roar);
    else b.loft('face', dark, [[2.6, 7.6, 5.0], [-2.4, 8.4, 4.6], [-6.6, 7.6, 3.6], [-9.8, 6.2, 2.4]].map(([z, d, w], i) => { const dz = i > 1 ? -3.6 * x.roar : 0; return [at3(head, u, z + dz, l, w), at3(head, u, z + dz, l, w * 0.5, f, d), at3(head, u, z + dz, l, -w * 0.5, f, d), at3(head, u, z + dz, l, -w), at3(head, u, z + dz, f, -3)]; }), { cap: [true, true] });
    for (const S of [1, -1]) {
      const e = x.broken ? at3(head, f, 10.8, l, S * 5.0, u, 1.9) : at3(head, f, 10.4, l, S * 4.3, u, 0.8);
      eyeAt.push(e);
      if (eyes < 0.08) continue;
      const g = 1.36 + 0.46 * Math.min(2, eyes), core = eyes > 1.3 ? 6 : eyes > 0.4 ? 5 : 3;
      // (a slit slanted down to the nose, its pink burning round it)
      const Q = (k: number, d: number): [V3, V3, V3, V3] => [at3(at3(e, f, d), l, S * 2.4 * k, u, 1.5 * k), at3(at3(e, f, d), l, S * 0.2 * k, u, 0.7 * k), at3(at3(e, f, d), l, -S * 1.9 * k, u, -0.9 * k), at3(at3(e, f, d), l, S * 0.7 * k, u, -1.4 * k)];
      b.quad(`eyeh${S}`, fire, ...Q(1.45 * g, 0), 0, -1, [eyes > 1.3 ? 4 : 3, 0, eyes > 1.3 ? 4 : 3, 0]);
      b.quad(`eye${S}`, fire, ...Q(0.95 * g, 0.6), 0, -1, [core, 0, core, 0]);
    }
    if (!x.broken && (x.roar > 0.35 || free === 2)) {
      // (his jaw, dropped; teeth, a red dark behind them)
      const dz = -3.6 * x.roar;
      b.quad('maw', fire, at3(head, f, 8.6, l, 2.6, u, -5.4), at3(head, f, 8.6, l, -2.6, u, -5.4), at3(head, f, 8.2, l, -2.2, u, -7.2 + dz), at3(head, f, 8.2, l, 2.2, u, -7.2 + dz), 0, -1, [0.6 + x.roar, 0, 0.6 + x.roar, 0]);
      for (let i = 0; i < 4; i++) { b.block(`tu${i}`, nail, at3(head, f, 9.2, l, (i - 1.5) * 1.5, u, -5.3), mul(f, 0.5), mul(l, 0.55), mul(u, 0.9), -0.15); b.block(`tl${i}`, nail, at3(head, f, 8.9, l, (i - 1.5) * 1.35, u, -7.4 + dz), mul(f, 0.5), mul(l, 0.5), mul(u, 0.8), -0.2); }
    }
    if (eyes > 0.08) {
      b.glows.push({ a: at3(head, f, 9.5, l, 3.2, u, 0.5), b: at3(head, f, 9.5, l, -3.2, u, 0.5), r: 5.4 + 2.2 * Math.min(2, eyes), k: 0.62 + 0.34 * Math.min(2, eyes) });
      b.glows.push({ a: at3(head, f, 17.5, l, 2.6, u, 0), b: at3(head, f, 17.5, l, -2.6, u, 0), r: 3.4 + 1.6 * Math.min(2, eyes), k: 0.42 * Math.min(2, eyes) });
    }
  }
  cageSolid(b, M, hc, x.cage?.r ?? s.face, free === 2 ? 1 : 0, x.broken);

  // --- HIS HAIR, lank, pushed out between the bars -----------------------------------------------------------------------------------------------------------
  fr.hair.forEach((q, i) => {
    // (the strands before his face went with the bars)
    if (x.broken && [1, 6, 7].includes(i)) return;
    const L = q.length - 1;
    const rows = q.map((p, k) => {
      const t = norm(sub(q[Math.min(L, k + 1)], q[Math.max(0, k - 1)]), [0, 0, -1]), o = sq(sub(p, at3(s.head, s.face[2], -8)), t), sd = cross(t, o), w = k === L ? 0.3 : [1.6, 2.4, 2.3, 1.9, 1.4][Math.min(4, k)] * (0.8 + 0.4 * hash(i, 4, 4));
      return [at3(p, sd, -w), at3(p, o, w * 0.6), at3(p, sd, w), at3(p, o, -w * 0.4)];
    });
    b.loft(`hair${i}`, hair, rows, { cap: [true, true], dk: (_r, j) => (j === 0 ? 0.04 : -0.03) });
  });

  // --- HIS CHAINS, hanging, dragged, thrown -----------------------------------------------------------------------------------------------------------------
  const hots: { at: V3; k: number }[] = [];
  if (!bare) for (const [name, r] of Object.entries(fr.ropes)) {
    if (r.pts.length < 2) continue;
    if (name.startsWith('ghost')) { const j = Number(name[5]), g = j < 2 ? ghost : ghost2; chainOn(b, `g${name}`, { iron: g, hot: g }, r.pts, eye, { pitch: PITCH * (1 + 0.55 * j), long: 9 - j * 0.7, wide: 5.6 - j * 0.5, r: 1.1 - 0.06 * j }); continue; }
    const h = r.hot ?? 0, from = r.hotFrom ?? 0;
    const cs = chainOn(b, `c${name}`, M, r.pts, eye, { hot: h > 0.05 ? (k) => (r.hotTo !== undefined ? (k > r.hotTo + 0.02 ? 0 : h * clamp((k - from) / 0.07)) : h * clamp(1.25 - Math.abs(k - from) * 3.2)) : undefined, until: r.end === 'ball' ? 1 : 0 });
    if (h > 0.2 && cs.length) {
      const i = clamp(Math.round(from * (cs.length - 1)), 0, cs.length - 1), j = clamp(i + (from > 0.5 ? -2 : 2), 0, cs.length - 1);
      b.glows.push({ a: cs[i], b: cs[j], r: 7 + 9 * Math.min(1.2, h), k: 0.95 * Math.min(1.3, h * 1.3) });
      hots.push({ at: cs[i], k: Math.min(1.3, h) });
    }
    const e = r.pts[r.pts.length - 1], t = norm(sub(e, r.pts[r.pts.length - 2]), [0, 0, -1]);
    if (r.end === 'hook') hookOnEnd(b, 'hook', M, at3(e, t, -1), t, sq(e[2] < 6 ? [0.2, 0.9, 0.35] : at3(uf, [0, 0, 1], 0.5), t));
    if (r.end === 'torn') b.loft(`torn${name}`, h > 0.35 ? hot : iron, along([{ p: at3(e, t, 0), x: 1.4, y: 1.4 }, { p: at3(e, t, 3, sq(uf, t), 1.6), x: 1.2, y: 1.2 }, { p: at3(e, t, 4.6, sq(uf, t), 4.2), x: 0.4, y: 0.4 }], uf, 5), { cap: [true, true] });
  }
  if (fr.only) { b.tris.length = 0; b.dots.length = 0; b.glows.length = 0; }
  fr.also?.(b, { iron, hot, stone, rust, skin, fire, dark, ghost, ghost2 }, eye);
  if (fr.ball && !bare) ballOnEnd(b, M, fr.ball.c, fr.ball.up);
  for (const [i, h] of (x.heap ?? []).entries()) chainOn(b, `h${i}`, M, h, eye, {});

  // --- SEEN --------------------------------------------------------------------------------------------------------------------------------------------------
  // (a canvas no bigger than he is this moment, in steps of 48 dots: the point he stands on is given out with it)
  const st0 = stage(view, 0, 0, { w: 8, h: 8 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  const grow = (p: V3, m = 4): void => { const [a, c] = st0.at(p); x0 = Math.min(x0, a - m); x1 = Math.max(x1, a + m); y0 = Math.min(y0, c - m); y1 = Math.max(y1, c + m); };
  for (const t of b.tris) for (const p of t.p) grow(p);
  const ax = Math.ceil(-x0 / 48) * 48, ay = Math.ceil(-y0 / 48) * 48, W = ax + Math.ceil(x1 / 48) * 48 + 1, H = ay + Math.ceil(y1 / 48) * 48 + 1;
  const st = stage(view, ax, ay, { w: W, h: H });
  const dr = paint7(b, st, [], W, H, null), out = dr.px;
  const P = (p: V3): [number, number] => st.at(p) as [number, number];
  edge(out, ENEMY_RIM);
  return { px: out, ax, ay, marks: { eyeL: P(eyeAt[0]), eyeR: P(eyeAt[1]), head: P(hc) }, eyes, hot: hots.map((h) => ({ at: P(h.at), k: h.k })), cut: false, z: dr.z };
}
