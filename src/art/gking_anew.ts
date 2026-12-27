// THE KING OF THE HIGH CITY PAINTED ANEW: floor 19's boss, the same man, as a solid of flat pieces under one light (art/anew_solid.ts). How he MOVES is
// art/gking_anew_moves.ts; the bake, tools/gking_anew_bake.ts. In the game behind GKING_ANEW (godot/scripts/gking_anew.gd), off.
// WHO HE IS stays (art/king.ts, docs/mockups/king): an old, gaunt, white-bearded king, alive and dying, in ornate plate, the royal swan on his mantle,
// his great sword dragged on the stones, the Hush riding on his back.
// WHAT IS NEW: A TOWER THAT IS FALLING DOWN SLOWLY. Bowed so deep that his head hangs before his breast and the hump of his mantle stands over it;
// broad as a door in the shoulder, long in the leg, small in the head. His plate is ENAMEL: night-blue glass fired on steel: nearly black, one hard
// window of light high on each plate, the blue lit from inside low on it, crazed, chipped to the steel along every edge. One shoulder plate has lost
// its strap, and hangs, and knocks. THE HUSH is a long thin thing of ash with a smooth hollow for a face, its knees over his shoulders, its hands on
// his crown; where it touches him the enamel goes grey.
// Lengths are the heroes' (art/skeleton.ts): x the way he faces, y to his left, z up; 1 is a picture dot.
import { leftOut } from './body_only';
import type { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, Lay } from './anew_solid';
import { royalSwan } from './king';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, reach, sub } from './skeleton';
import type { Build, Rot, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
/** Turned about `k` by `deg`. */
export const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

/** His body: a sixth taller than today's, all of it in the leg, the back and the shoulder. */
export const KA_BODY: Build = buildOf(112, 1, { shoulders: 1.3, chest: 1.26, depth: 1.16, waist: 1.06, hips: 1.12, legs: 1.2, arms: 1.14, trunk: 1.08, limbs: 1.35, pad: 3.2 });
/** The canvas, and the point on it that stands on the floor. */
export const KA_CANVAS = { w: 520, h: 420, ax: 260, ay: 290 };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** Enamel: night-blue glass on steel. */
const ENAMEL = ramp7('#070720', '#0d0f38', '#16205c', '#22388c', '#3a5cc0', '#86a8ea', '#f2f7ff');
/** Enamel the Hush has touched: its blue gone out of it. */
const GONE = ramp7('#131120', '#232034', '#38344a', '#544f64', '#787286', '#aaa4b2', '#e6e2e8');
/** The steel under it. */
const UNDER = ramp7('#141430', '#24264a', '#3c4064', '#5e6484', '#8e94ac', '#c4cad6', '#fbfcff');
/** Gold worn to brown brass. */
const BRASS = ramp7('#1a0e26', '#321c30', '#523036', '#7a4c38', '#a47444', '#d2aa6a', '#fff2cc');
/** Mail. */
const MAIL = ramp7('#0f0e26', '#1c1c3a', '#2e3052', '#484c6c', '#6c7290', '#a0a8bc', '#e0e6ee');
/** The mantle: velvet that was royal blue. */
const VELVET = ramp7('#0e0a26', '#191238', '#282050', '#3a326c', '#524c8a', '#7876ac', '#aeb0d2');
/** Ermine gone grey. */
const ERMINE = ramp7('#2c263e', '#4a4258', '#6e6676', '#968e96', '#bab2b2', '#dcd6d0', '#f8f4ea');
const TAIL = ramp7('#0e0a1a', '#0e0a1a', '#161022', '#1e1628', '#2a2032', '#3a2e3e', '#4e404c');
/** His skin: hollow, white; his hair and his beard. */
const SKIN = ramp7('#3a2a44', '#644c5c', '#94767a', '#c4a49a', '#e6cbb8', '#fae8d4', '#fffaee');
const HAIR = ramp7('#3c3654', '#68627c', '#9a96a6', '#c6c4c8', '#e6e6e2', '#fbfbf4', '#fefffc');
/** The great sword: old iron. */
const IRON = ramp7('#16162e', '#2c2e4e', '#4a4e70', '#767c9a', '#aab2c4', '#dee6ec', '#ffffff');
const LEATHER = ramp7('#150c1c', '#2a1826', '#462a30', '#6a443c', '#90644e', '#bc9270', '#e8cca4');
const SAPPHIRE = ramp7('#0a0a34', '#14187a', '#2432b4', '#4460e4', '#86a4fa', '#ccdcff', '#ffffff');
/** The Hush: ash, and what is inside its hollow. */
export const ASH = ramp7('#161022', '#292136', '#40364c', '#5e5266', '#827586', '#ab9ea6', '#dcd2ce');
const HOLLOW = ramp7('#4c4056', '#6c5e70', '#8e808a', '#afa2a4', '#cdc2be', '#e2d9d2', '#f1ebe3');
/** THE COLD EDGE: the light along whatever of him stands against the dark, on the light's side: on metal; on cloth, fur and ash. */
const COLD_METAL = [214, 226, 250] as const, COLD_CLOTH = [148, 160, 206] as const;
/** WHAT KEEPS ITS LIGHT WHATEVER THE ROOM DOES (gk_anew_light.gd draws it again over the dark, this much of it): the Hush's face; his beard; the cold edge. */
export const KEEPS: readonly (readonly [readonly [number, number, number], number])[] = [
  ...HOLLOW.map((c, i) => [c, i < 2 ? 0.5 : 0.8] as const), ...HAIR.slice(3).map((c) => [c, 0.62] as const), [COLD_METAL, 0.6], [COLD_CLOTH, 0.5],
];
/** Sparks and hot iron. */
export const FIRE7 = ramp7('#4c0c46', '#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffbea');
const WARM = ramp7('#3c0c40', '#7a1652', '#bc2c60', '#f0586c', '#ff9470', '#ffcc90', '#fff2cc');

/** THE HUSH at a moment, by its joints. */
export interface HushPose {
  seat: V3; chest: V3; nape: V3; head: V3; face: Rot; left: V3;
  handL: V3; handR: V3; elL: V3; elR: V3; footL: V3; footR: V3; kneeL: V3; kneeR: V3;
  /** Which way each hand's fingers go; how far they are closed (0 to 1). */
  fingL: V3; fingR: V3; claw: number;
  /** Its fog, dragged; how much of it has gone (0 to 1); how much of its legs is fog (0: they hold him; 1: it hangs in the air). */
  drag: V3; gone: number; hangs: number;
  /** Going as breath goes off glass (0 to 1): from its ends in toward its face, which goes last. */
  breath?: number;
}
/** What a pose says that the bones do not. `sunk`: how much of the blade is in the stones. */
export interface Extra {
  sword: { way: V3; across: V3; at: V3 | null; sunk: number };
  /** His crown: on his head, away, or lying somewhere. */
  crown: 'on' | 'away' | { c: V3; up: V3; fwd: V3 };
  /** His entrance: his mouth open (0 to 1); his right fist shut round something that goes along `fist`. */
  cry?: number;
  fist?: V3;
  /** The left hand: 0 hanging half shut, 1 open wide, 2 closed on the sword's grip. */
  left: number;
  /** The point of the sword cutting the stones (0 none, 1 dragged, 2 the charge); sparks thrown from a place: how long ago. */
  cut: number;
  burst: { at: V3; t: number; n: number; far: number } | null;
  /** Where the blade was, these last moments (its guard and its point, oldest first). */
  smear: readonly (readonly [V3, V3])[];
}
/** His cloth and what hangs, this moment (moves.ts). */
export interface Hang { c: V3[]; l: V3[]; drag: V3; knock: number }
export interface KaFrame { s: Skeleton; x: Extra; head: { c: V3; r: Rot }; hang: Hang; hush: HushPose | null; t: number }

/** THE GREAT SWORD: as tall as the hero and a half. From his fist back to the pommel; the guard before it; the blade. */
export const SWORD = { pommel: 13, guard: 4, blade: 74, half: 4.6 } as const;
export function swordOf(f: Pick<KaFrame, 's' | 'x'>): { hand: V3; guard: V3; tip: V3; way: V3; across: V3 } {
  const { way, across, at } = f.x.sword, h = at ?? f.s.handR;
  const g = add(h, mul(way, SWORD.guard));
  return { hand: h, guard: g, tip: add(g, mul(way, SWORD.blade)), way, across };
}
/** The crown's ring on his head. */
export const crownOn = (h: { c: V3; r: Rot }): { c: V3; up: V3; fwd: V3 } => ({ c: at3(h.c, h.r[2], 7.6, h.r[0], -2.4), up: norm(at3(h.r[2], h.r[0], -0.3)), fwd: h.r[0] });

/** A gauntlet's (or a claw's) fingers closed round a shaft: at `g` along `ax`, the hand come to it from `from`. */
export function grip(b: Solid7, name: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.2 * big, wd * 0.9), P(deg, r + 2.2 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-56, 2.0 * big), pal(0, 2.9 * big), pal(56, 2.9 * big)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.5 * big, LAST = [208, 226, 220, 200][i];
    const pts = [46, 100, 152, LAST].map((deg, j) => P(deg, r + [2.0, 1.8, 1.4, 1.0][j] * big ** 0.6, h));
    b.loft(`${name}f${i}`, m, along(pts.map((p, j) => ({ p, x: (1.0 - j * 0.1) * big ** 0.7, y: (1.0 - j * 0.1) * big ** 0.7 })), ax, 4, 45), { cap: [true, true], dk: (k) => (k % 2 ? -0.05 : 0.06) });
  }
  const th = [P(-46, r + 1.9 * big, 1.6 * big), P(-104, r + 1.6, 2.9 * big), P(-160, r + 1.1, 3.3 * big)];
  b.loft(`${name}th`, m, along(th.map((p, j) => ({ p, x: 1.4 - j * 0.25, y: 1.4 - j * 0.25 })), ax, 4, 45), { cap: [true, true] });
}
/** An open hand: from the wrist `w` along `d`, its back toward `n`; its fingers curled by `curl`. `long`, `thin`: the Hush's. */
export function openHand(b: Solid7, name: string, m: number, w: V3, d: V3, n: V3, side: number, curl: number, big = 1, long = 1, thin = 1): void {
  const a = norm(cross(n, d)), K = big;
  const pal = (h: number, wd: number, th: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => at3(w, d, h * K, a, u * wd * K, n, v * th * K));
  b.loft(`${name}palm`, m, [pal(-0.6, 1.4 * thin, 1.0), pal(2.4, 2.5 * thin, 1.2), pal(4.8, 2.7 * thin, 0.9)], { cap: [true, true] });
  const finger = (nm: string, base: V3, dir: V3, L: number, bend: number): void => {
    const ax = norm(cross(n, dir));
    let p = base, v = dir;
    const pts: V3[] = [p];
    for (const f of [0.44, 0.33, 0.23]) { v = turn(v, ax, bend); p = at3(p, v, L * f); pts.push(p); }
    b.loft(nm, m, along(pts.map((q, i) => ({ p: q, x: (1.05 - i * 0.18) * K ** 0.8, y: (1.05 - i * 0.18) * K ** 0.8 })), n, 4, 45), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) { const k = (i - 1.5) / 1.5; finger(`${name}f${i}`, at3(w, d, 4.8 * K, a, k * 2.0 * thin * K), norm(at3(d, a, k * 0.4 * (1 - curl))), [6.4, 7.6, 7.2, 5.8][i] * K * long, mixn(6, 62, curl)); }
  finger(`${name}th`, at3(w, d, 1.6 * K, a, side * 2.0 * thin * K), norm(at3(mul(d, 0.6), a, side * 0.9, n, -0.3)), 6 * K * long, mixn(4, 34, curl));
}

/** The stuffs of both. */
interface Mats { [k: string]: number }
/** A plate as it was laid: how long and how wide it is, so that a chip is as big on every one. */
type PlateOf = { u: number; v: number; dome: boolean };

function mats(b: Solid7, plates: PlateOf[], touch: readonly { p: V3; r: number }[]): Mats {
  const M: Mats = {};
  // THE ENAMEL. `u` along a plate (0 its upper edge), `v` round it, in dots, a plate's own number in the thousands. In the light a plate is a window: one hard white pane high on it,
  // deep blue under that, and low on it the light that went in coming out again, bright blue. In the shadow it is nearly black, with that last glow alone.
  M.under = b.stuff({ ramp: UNDER, gain: 1.6, lift: 0.04, gloss: 0.88, shine: 1 });
  M.gone = b.stuff({ ramp: GONE, gain: 1.4, lift: -0.04 });
  const chip = (u: number, v: number, tone: number, p: V3): number | readonly [number, number] => {
    const k = Math.floor(u / 1000), q = plates[k];
    if (!q) return 0;
    const U = u - k * 1000, e = Math.min(U, q.u - U);
    const c = hash(Math.floor(U / 2.6), Math.floor(v / 3.1), 60 + k), c2 = hash(Math.floor(U / 5.2), Math.floor(v / 5.6), 90 + k);
    // (chipped: bitten in from its edges, a few flakes gone from its middle; each bite has a lit lower lip)
    const out = e < 1.3 ? 0.4 : e < 3.2 ? 0.2 : 0.035;
    if (c < out || (c2 < 0.07 && e < 9)) return [M.under, clamp(tone + (c < out * 0.5 ? 1 : -1), 1, 5)];
    let grey = 0;
    for (const t of touch) { const d = len(sub(p, t.p)); if (d < t.r) grey = Math.max(grey, 1 - d / t.r); }
    const f = U / q.u, w = hash(Math.floor(v / 5.5), k, 71);
    let t = tone;
    if (q.dome) t = tone >= 6 ? (f < 0.34 && w > 0.3 ? 6 : 5) : tone === 5 ? 4 : tone === 4 ? 3 : tone === 3 ? 2 : f > 0.84 && tone < 2 && w > 0.3 ? 2 : Math.min(2, tone);
    else if (tone >= 4) t = f > 0.1 + 0.1 * w && f < 0.34 + 0.12 * w && w > 0.16 ? (tone >= 5 ? 6 : 5) : f > 0.74 ? 4 : f > 0.55 ? 3 : 2;
    else if (tone >= 2) t = f > 0.8 ? 3 : f < 0.12 ? 3 : 2;
    else t = f > 0.86 && w > 0.35 ? 2 : tone;
    // (crazed: a crack or two over a big plate, dark)
    if (q.u > 12 && Math.abs(((v * 0.31 + U * 0.23 + 2 * Math.sin(U * 0.5 + k)) % 7) - 3) < 0.24 && t < 5) t = Math.max(0, t - 1);
    if (grey > 0.08 + 0.3 * c) return [M.gone, clamp(t, 0, 5)];
    return [M.enamel, t];
  };
  M.enamel = b.stuff({ ramp: ENAMEL, gain: 1.55, lift: -0.03, paint: chip, takes: 1 });
  M.domed = b.stuff({ ramp: ENAMEL, gain: 1.2, lift: -0.05, gloss: 0.93, shine: 3, paint: (u, v, t, p) => { const r = chip(u, v, t, p); return r; } });
  M.brass = b.stuff({ ramp: BRASS, gain: 1.6, lift: -0.02, gloss: 0.9, shine: 1, bold: 1.35, paint: (u, v, t) => (t >= 3 && hash(Math.floor(u * 9), Math.floor(v * 23), 5) > 0.86 ? 2 : hash(Math.floor(u * 7), Math.floor(v * 17), 6) > 0.8 ? -1 : 0) });
  M.mail = b.stuff({ ramp: MAIL, gain: 1.5, lift: -0.05, paint: (u, v) => ((Math.floor(u * 9) + Math.floor(v * 26)) % 2 ? 0 : -1) });
  M.velvet = b.stuff({ ramp: VELVET, gain: 1.45, lift: -0.1, whole: 3 });
  M.gold = b.stuff({ ramp: BRASS, gain: 1.4, lift: 0.1, least: 2 });
  M.tail = b.stuff({ ramp: TAIL, bold: 1.2 });
  M.fur = b.stuff({ ramp: ERMINE, gain: 1.45, lift: -0.09, edge: true, paint: (u, v) => { const h1 = hash(Math.floor(u * 11), Math.floor(v * 34), 66); return h1 > 0.8 ? -1 : h1 < 0.12 ? 1 : 0; } });
  M.skin = b.stuff({ ramp: SKIN, gain: 1.5, lift: 0.2, least: 2, bold: 1.3 });
  M.hair = b.stuff({ ramp: HAIR, gain: 1.5, lift: 0.16, least: 1, bold: 1.35, edge: true });
  M.black = b.stuff({ ramp: ramp7('#0c0716', '#0c0716', '#120b1e', '#180f26', '#1e142c', '#241a32', '#2c203a'), takes: 0.4, bold: 1.2 });
  M.eye = b.stuff({ ramp: ramp7('#2a2038', '#584c66', '#8e8698', '#c0bec8', '#dfe4ea', '#f4f8fa', '#ffffff'), lift: 0.3, bold: 1.5 });
  M.iron = b.stuff({ ramp: IRON, gain: 1.7, lift: 0.1, least: 1, gloss: 0.84, shine: 1, bold: 1.7 });
  M.dull = b.stuff({ ramp: IRON, gain: 1.4, lift: -0.12, bold: 1.2 });
  M.leather = b.stuff({ ramp: LEATHER, gain: 1.5, lift: 0.04 });
  M.gem = b.stuff({ ramp: SAPPHIRE, gain: 1.6, lift: 0.1, gloss: 0.8, shine: 2, bold: 1.6 });
  M.fire = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 2.2, paint: (u, _v, tn) => Math.round(u) - tn });
  M.ash = b.stuff({ ramp: ASH, gain: 1.6, lift: 0.0, edge: true, paint: (u, v, t) => {
    // (burnt: flakes of it lifted, a crack along it)
    const h1 = hash(Math.floor(u * 13), Math.floor(v * 9), 47);
    return h1 > 0.88 ? 1 : h1 < 0.13 && t > 1 ? -2 : 0;
  } });
  M.fog = b.stuff({ ramp: ASH, gain: 1.4, lift: -0.04, glows: true });
  M.hollow = b.stuff({ ramp: HOLLOW, gain: 1.5, lift: 0.3, least: 2, takes: 0.3 });
  return M;
}

/** THE HUSH: a long thin thing of ash. Its bones are seen through it, it ends in rags of fog, and its face is a smooth hollow. */
export function hushSolid(b: Solid7, M: Mats, h: HushPose, t: number): void {
  const G = clamp(h.gone), there = (i: number): boolean => (i === 40 ? 0.52 : i === 20 ? 0.6 : hash(i, 3, 77)) > G * 1.15 - 0.08;
  const F = norm(cross(h.left, norm(sub(h.nape, h.seat)))), S = norm(sub(h.nape, h.seat));
  const limb = (name: string, a: V3, k: V3, z: V3, r: readonly [number, number, number], ref: V3, id: number): void => {
    if (!there(id)) return;
    // (a bone with a little on it: thick at each joint, thin between)
    const seg = (nm: string, p: V3, q: V3, ra: number, rb: number): void => b.loft(nm, M.ash, along([{ p, x: ra, y: ra * 0.9 }, { p: lerp3(p, q, 0.22), x: ra * 0.92, y: ra * 0.8 }, { p: lerp3(p, q, 0.6), x: (ra + rb) * 0.36, y: (ra + rb) * 0.34 }, { p: q, x: rb, y: rb * 0.92 }], ref, 5, 20), { cap: [true, true], dk: (i, j) => (hash(i, j, id) - 0.5) * 0.14 });
    // (one crooked branch, bent on its way as a dry branch is)
    const d1 = sub(k, a), d2 = sub(z, k), bow = sq(ref, norm(d1)), w1 = 1.6 * (hash(id, 1, 48) - 0.2), w2 = 1.8 * (hash(id, 2, 48) - 0.2);
    void seg;
    b.loft(name, M.ash, along([{ p: a, x: r[0], y: r[0] * 0.9 }, { p: at3(at3(a, d1, 0.4), bow, w1), x: r[0] * 0.74, y: r[0] * 0.66 }, { p: at3(at3(a, d1, 0.8), bow, w1 * 0.4), x: r[1] * 0.9, y: r[1] * 0.84 }, { p: k, x: r[1] * 1.22, y: r[1] * 1.2 }, { p: at3(at3(k, d2, 0.22), bow, w2 * 0.4), x: r[1] * 0.86, y: r[1] * 0.8 }, { p: at3(at3(k, d2, 0.6), bow, w2), x: r[1] * 0.74, y: r[1] * 0.66 }, { p: z, x: r[2], y: r[2] * 0.92 }], ref, 5, 20), { cap: [true, true], dk: (i, j) => (hash(i, j, id) - 0.5) * 0.14 });
  };
  // its legs
  for (const L of [true, false]) {
    const n = L ? 'L' : 'R', side = mul(h.left, L ? 1 : -1), hip = at3(h.seat, side, 4.2), kn = L ? h.kneeL : h.kneeR, ft = L ? h.footL : h.footR;
    limb(`hleg${n}`, hip, kn, ft, [3.6, 2.8, 1.7], F, L ? 11 : 12);
    if (h.hangs < 0.6 && there(L ? 13 : 14)) {
      const d = norm(sub(ft, kn)), n2 = sq(F, d);
      // (long toes, dug in)
      for (let i = 0; i < 3; i++) { const a = at3(ft, side, (i - 1) * 1.6), c = at3(a, d, 4.2, n2, 2.6), e = at3(c, d, 4.4, n2, -1.6); b.loft(`htoe${n}${i}`, M.ash, along([{ p: a, x: 1.3, y: 1.3 }, { p: c, x: 1.0, y: 1.0 }, { p: e, x: 0.5, y: 0.5 }], n2, 4, 45), { cap: [true, true] }); }
    }
  }
  // its trunk: a spine bent like a bow, a cage of ribs over nothing
  if (there(20)) {
    const row = (p: V3, x: number, y: number, o = 0): { p: V3; x: number; y: number; o: number } => ({ p, x, y, o });
    const mid = at3(lerp3(h.seat, h.chest, 0.5), F, -2.2);
    b.loft('htrunk', M.ash, along([row(at3(h.seat, S, -3), 3.6, 4.6), row(at3(h.seat, S, 3), 3.8, 5.0), row(mid, 2.6, 2.9), row(lerp3(mid, h.chest, 0.55), 4.6, 6.0), row(h.chest, 4.8, 8.0), row(lerp3(h.chest, h.nape, 0.7), 3.4, 5.0), row(h.nape, 2.4, 2.6)], F, 8, 22), {
      cap: [true, true], dk: (i, j) => (i >= 2 && i <= 4 ? (j % 2 ? 0.05 : -0.05) : 0) + (hash(i, j, 21) - 0.5) * 0.08,
    });
    // (ribs: dark between them)
    for (let i = 0; i < 4; i++) for (const q of [1, -1]) {
      const c = lerp3(lerp3(mid, h.chest, 0.4), at3(h.chest, S, 2), i / 3), a0 = at3(c, F, 4.9, h.left, q * 1.2, S, -0.9), a1 = at3(c, F, 3.4, h.left, q * 5.6, S, 0.5), a2 = at3(c, F, -1.2, h.left, q * 7.4, S, 1.3);
      b.loft(`hrib${i}${q}`, M.black, along([{ p: a0, x: 0.6, y: 0.6 }, { p: a1, x: 0.75, y: 0.75 }, { p: a2, x: 0.4, y: 0.4 }], S, 4, 45), { dk: () => -0.2 });
    }
  }
  // its arms, too long
  for (const L of [true, false]) {
    if (!there(L ? 31 : 32)) continue;
    const n = L ? 'L' : 'R', side = mul(h.left, L ? 1 : -1), sh = at3(h.chest, side, 7.6, S, 3), el = L ? h.elL : h.elR, hd = L ? h.handL : h.handR, fg = L ? h.fingL : h.fingR;
    b.ball(`hsh${n}`, M.ash, sh, mul(F, 3.2), mul(h.left, 3.4), mul(S, 3.2), 3, 6);
    const fd = norm(sub(hd, el));
    limb(`harm${n}`, sh, el, hd, [2.9, 2.3, 1.5], sq(F, norm(sub(el, sh))), L ? 33 : 34);
    openHand(b, `hhand${n}`, M.ash, hd, norm(fg, fd), sq(at3(fd, S, 0.6), norm(fg, fd)), L ? -1 : 1, h.claw, 1.05, 1.45, 0.86);
  }
  // THE HEAD, too large, bent over; its face a smooth hollow, from brow to chin: no eyes, no mouth
  if (there(40)) {
    const [f, l, u] = h.face, c = h.head;
    b.loft('hneck', M.ash, along([{ p: at3(h.nape, S, -2), x: 2.9, y: 2.9 }, { p: lerp3(h.nape, c, 0.45), x: 2.2, y: 2.2 }, { p: at3(c, f, -2, u, -3), x: 2.8, y: 2.8 }], F, 6), { dk: (i, j) => (hash(i, j, 41) - 0.5) * 0.12 });
    const R = (px: number, w: number, top: number, bot: number, z = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, s = Math.sin(a), q = Math.cos(a); return at3(c, f, px + (px > 2 ? 1.2 * s * s - 3.4 * q * q : 0), l, q * w * (s < 0 ? 1 - 0.3 * s * s : 1), u, z + (s > 0 ? top : bot) * Math.abs(s) * Math.sign(s)); });
    b.loft('hskull', M.ash, [R(-9.6, 2.6, 3.2, 1.8, 3), R(-7.4, 6.6, 7.0, 4.2, 2.4), R(-2.2, 8.8, 9.6, 8.6, 1.2), R(3.6, 8.9, 9.8, 12.2, 0.4), R(6.6, 8.0, 9.0, 12.4, 0)], { cap: [true, false], dk: (i, j) => (hash(i, j >> 1, 43) - 0.5) * 0.08 });
    b.loft('hface', M.hollow, [R(6.6, 8.0, 9.0, 12.4), R(5.2, 7.0, 7.9, 11.2), R(2.0, 5.0, 5.8, 8.8), R(0.2, 2.6, 3.0, 5.0), R(-0.4, 0.1, 0.1, 0.1, -0.6)], {});
    // (its ash goes up off the back of its head in rags)
    for (let i = 0; i < 5; i++) {
      const p = (t / 1.8 + i / 5 + hash(i, 1, 44)) % 1, y = (i - 2) * 2.7, a = at3(c, f, -7.5 + (i % 2) * 2.5, l, y, u, [2, 7, 5.5, 8, 1][i]);
      const w = Math.sin(t * 3.49 + i * 1.9), L = 9 + 11 * hash(i, 4, 44), to = add(at3(a, f, -L, l, 2.2 * w + y * 0.5, u, 1 + 3 * hash(i, 5, 44) - 3 * p), mul(h.drag, 0.7)), m2 = at3(lerp3(a, to, 0.5), u, 2.8, l, w);
      b.loft(`hrag${i}`, M.fog, along([{ p: a, x: 2.2, y: 1.1 }, { p: m2, x: 1.8, y: 0.9 }, { p: to, x: 0.3, y: 0.3 }], l, 4, 45), { cap: [true, true] });
    }
  }
  // ITS FOG: torn rags off its back and its hips, each its own length, dragged after it
  const N = 13;
  for (let i = 0; i < N; i++) {
    if (!there(50 + i)) continue;
    const k = i / (N - 1) - 0.5, from = i % 3 === 0 ? at3(h.chest, F, -4.2, h.left, k * 15, S, 1) : i % 3 === 1 ? at3(lerp3(h.seat, h.chest, 0.5), F, -4.6, h.left, k * 11, S, 0) : at3(h.seat, F, -3.4, h.left, k * 13, S, 0);
    const L = (i % 3 === 0 ? 30 : i % 3 === 1 ? 26 : 30) * (0.75 + 0.5 * hash(i, 2, 45)) * (1 + 1.3 * h.hangs), wd = 1 + 0.55 * h.hangs, w = Math.sin(t * 3.49 + i * 1.7) * 2.6;
    const back = mul(norm([F[0], F[1], 0], [1, 0, 0]), -1);
    const p1 = add(at3(from, back, 6, [0, 0, 1], -L * 0.3), mul(h.drag, 0.35)), p2 = add(at3(from, back, 6.5 + w * 0.5, h.left, w * 0.6, [0, 0, 1], -L * 0.68), mul(h.drag, 0.85)), p3 = add(at3(from, back, 5 + w, h.left, w * 1.3, [0, 0, 1], -L), mul(h.drag, 1.4));
    const up = (q: V3): V3 => [q[0], q[1], Math.max(1.2, q[2])];
    b.loft(`hfog${i}`, M.fog, along([{ p: from, x: 1.2, y: 1.8 * wd }, { p: up(p1), x: 1.5, y: (3.4 - 1.4 * hash(i, 5, 45)) * wd }, { p: up(p2), x: 1.0, y: 2.3 * wd }, { p: up(p3), x: 0.3, y: 0.4 }], F, 4, 45), { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.1 : 0.05) + (hash(i, 6, 45) - 0.5) * 0.2 });
  }
  // (going: flakes of it on the air)
  if (G > 0.02 && G < 1) for (let i = 0; i < 40; i++) {
    const s0 = hash(i, 1, 46), q = clamp((G - s0 * 0.75) / 0.25);
    if (q <= 0 || q >= 1) continue;
    const b0 = [h.seat, h.chest, h.head, h.elL, h.elR, h.handL, h.handR][i % 7], a = i * 2.4 + q * 2, r = 5 + 16 * q;
    const p = add(b0, [Math.cos(a) * r, Math.sin(a) * r, 26 * q * (0.4 + hash(i, 2, 46))]), z = 2.4 * (1 - q) + 0.5;
    b.quad(`hflake${i}`, M.fog, at3(p, h.left, z, S, 0.4), at3(p, S, z), at3(p, h.left, -z * 0.8), at3(p, S, -z * 0.7), 0.1);
  }
}

/** HIS CROWN: worn gold, eight tall points, one broken off short, sapphires at their feet. `c` its ring's middle; `k` times as big. */
export function crownSolid(b: Solid7, m: { gold: number; gem: number; dark: number }, c: V3, up: V3, fwd: V3, k = 1): void {
  const f = sq(fwd, up), l = cross(up, f), N = 16, R = 6.6 * k;
  const O = (r: number, z: number): V3[] => Array.from({ length: N }, (_, j) => { const a = (j / N) * Math.PI * 2; return at3(c, f, Math.cos(a) * r * 1.06, l, Math.sin(a) * r, up, z); });
  b.loft('crownband', m.gold, [O(R, -1.5 * k), O(R + 0.55 * k, -1.5 * k), O(R + 0.55 * k, -0.9 * k), O(R + 0.15 * k, -0.7 * k), O(R + 0.25 * k, 1.3 * k), O(R + 0.65 * k, 1.5 * k), O(R + 0.65 * k, 2.1 * k), O(R, 2.1 * k)], { dk: (_i, j) => (hash(j, 2, 31) - 0.5) * 0.1 });
  b.loft('crownin', m.dark, [O(R, 2.1 * k), O(R - 0.4 * k, -1.4 * k)], { dk: () => -0.06 });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2, o = at3(mul(f, Math.cos(a)), l, Math.sin(a)), sd = cross(up, o), base = at3(c, o, R + 0.2 * k, up, 1.6 * k);
    const tall = (i % 2 ? 6.6 : 11) * k * (i === 5 ? 0.42 : 1), P = (h: number, w: number, d = 0): V3 => at3(base, up, h, sd, w, o, d + h * 0.12);
    const w = 1.9 * k;
    // (a point: a blade of gold, a ridge down its middle, two leaves)
    b.tri(`cp${i}`, m.gold, P(0, -w), P(tall, i === 5 ? 1.0 * k : 0), P(0, 0, 0.7 * k), 0.08);
    b.tri(`cp${i}`, m.gold, P(0, 0, 0.7 * k), P(tall, i === 5 ? 1.0 * k : 0), P(0, w), -0.06);
    b.quad(`cq${i}`, m.dark, P(0, w, -0.2 * k), P(0, -w, -0.2 * k), P(tall * 0.96, -0.2 * k, -0.2 * k), P(tall * 0.96, 0.2 * k, -0.2 * k));
    if (i % 2 === 0) for (const q of [1, -1]) b.quad(`cl${i}${q}`, m.gold, P(tall * 0.34, 0, 0.5 * k), P(tall * 0.46, q * 2.6 * k, 0.4 * k), P(tall * 0.66, q * 2.2 * k, 0.4 * k), P(tall * 0.52, 0, 0.5 * k), q > 0 ? -0.05 : 0.06);
    b.ball(`cg${i}`, m.gem, at3(c, o, R + 0.7 * k, up, 0.3 * k), mul(o, 0.8 * k), mul(sd, 1.25 * k), mul(up, 1.15 * k), 3, 5);
  }
}

/** THE GREAT SWORD, notched. */
function swordSolid(b: Solid7, M: Mats, w: { hand: V3; way: V3; across: V3 }, sunk = 0): void {
  const { hand, way, across } = w, n = cross(way, across), g = at3(hand, way, SWORD.guard);
  const P = (h: number, o: number, t = 0): V3 => at3(g, way, h, across, o, n, t);
  const L = SWORD.blade, H = SWORD.half;
  // (its two edges, bitten)
  const NICK: readonly (readonly [number, number])[] = [[13, 1.5], [24, 0.9], [31, 2.1], [44, 1.2], [52, 1.8], [61, 1.0]], NICK2: typeof NICK = [[18, 1.1], [27, 1.9], [39, 1.0], [47, 2.0], [57, 1.3], [66, 0.9]];
  const hs = new Set<number>([0, 6, 7, L * 0.55, L - 9, L]);
  for (const [h] of [...NICK, ...NICK2]) { hs.add(h - 1.3); hs.add(h); hs.add(h + 1.6); }
  hs.add(L - sunk);
  const at = [...hs].filter((q) => q <= L - sunk + 1e-6).sort((x, y) => x - y);
  const half = (h: number, N: typeof NICK): number => { const base = h < 6.5 ? H * 0.62 : h > L - 9 ? H * 0.8 * (L - h) / 9 + 0.1 : mixn(H, H * 0.82, (h - 7) / (L - 16)); const q = N.find(([x]) => Math.abs(x - h) < 0.01); return q ? base - q[1] : base; };
  for (const S of [1, -1]) {
    const N = S > 0 ? NICK : NICK2;
    b.loft(`blade${S}`, M.iron, at.map((h) => [P(h, S * half(h, N)), P(h, S * Math.min(half(h, N) * 0.7, H * 0.52), 0.85), P(h, S * Math.min(half(h, N) * 0.7, H * 0.52), -0.85)]), { dk: (i, j) => (j === 1 ? 0 : 0.1) + (hash(i, S + 2, 61) - 0.5) * 0.1 });
  }
  b.loft('fuller', M.dull, [0, L * 0.4, L * 0.78, L - 5].map((h) => Math.min(h, L - sunk)).map((h, i) => { const o = [1.7, 1.6, 1.2, 0.2][i]; return [P(h, o, 0.62), P(h, -o, 0.62), P(h, -o, -0.62), P(h, o, -0.62)]; }));
  // the cross: bent, one arm of it lower; the grip; the pommel
  for (const S of [1, -1]) b.loft(`quillon${S}`, M.brass, along([{ p: P(-0.6, 0), x: 1.8, y: 1.8 }, { p: P(-0.2, S * 6), x: 1.5, y: 1.5 }, { p: P(S > 0 ? 2.4 : 1.2, S * 11.5), x: 1.7, y: 1.6 }, { p: P(S > 0 ? 4.4 : 2.0, S * 13.4), x: 0.7, y: 0.7 }], way, 5), { cap: [true, true] });
  b.ball('swgem', M.gem, P(-0.4, 0, 0), mul(way, 1.5), mul(across, 1.5), mul(n, 2.4), 3, 5);
  const q = (h: number, r: number): { p: V3; x: number; y: number } => ({ p: at3(hand, way, h), x: r, y: r });
  b.loft('swgrip', M.leather, along([q(SWORD.guard - 1, 1.6), q(0, 1.7), q(-5, 1.5), q(-SWORD.pommel + 2.4, 1.4)], across, 6), { cap: [true, true], dk: (i) => (i % 2 ? -0.06 : 0.06) });
  b.ball('pommel', M.brass, at3(hand, way, -SWORD.pommel + 0.6), mul(across, 2.9), mul(n, 2.3), mul(way, 2.7), 4, 6);
}

/** Splinters of hot iron from `at`, thrown back along `back`: `t` its clock. */
function sparks(b: Solid7, M: Mats, at: V3, back: V3, t: number, n: number, far: number, seed: number): void {
  const sd = norm(cross(back, [0, 0, 1]), [0, 1, 0]);
  for (let i = 0; i < n; i++) {
    const life = (t * (2.6 + 1.6 * hash(i, 1, seed)) + hash(i, 2, seed)) % 1, turnNo = Math.floor(t * (2.6 + 1.6 * hash(i, 1, seed)) + hash(i, 2, seed));
    const h1 = hash(i, turnNo + 3, seed), h2 = hash(i, turnNo + 9, seed), r = far * (0.35 + 0.65 * h1);
    const P = (u: number): V3 => { const p = at3(at, back, r * u, sd, (h2 - 0.5) * r * 0.8 * u, [0, 0, 1], r * 0.62 * (0.4 + h2) * 4 * u * (1 - u) + 0.6); return p; };
    const p0 = P(Math.max(0, life - 0.16)), p1 = P(life), d = norm(sub(p1, p0), back), o = mul(sq([0, 0, 1], d), 0.55 * (1 - life * 0.6)), v = life < 0.3 ? 6 : life < 0.55 ? 5 : life < 0.8 ? 4 : 3;
    b.quad(`spark${seed}${i}`, M.fire, p0, add(lerp3(p0, p1, 0.7), o), p1, sub(lerp3(p0, p1, 0.7), o), 0, -1, [v, 0, v, 0]);
  }
}

/** Where his leg (or the way down from it) is at height `z`. */
export const legAt = (s: Skeleton, S: 'L' | 'R', z: number): V3 => {
  const [h, k, a] = S === 'L' ? [s.hipL, s.kneeL, s.ankleL] : [s.hipR, s.kneeR, s.ankleR];
  const on = (p: V3, q: V3): V3 => lerp3(p, q, clamp((p[2] - z) / Math.max(0.5, p[2] - q[2])));
  return z > k[2] ? on(h, k) : on(k, a);
};
/** How wide the mantle is at each of its rings (half), and how deep its folds. */
export const MANTLE = { wide: [17, 25, 28, 28, 28, 29, 31, 33, 35, 36, 36, 34, 31], fold: [0.2, 0.8, 2.2, 3.4, 4.2, 4.7, 5.0, 4.6, 4.0, 3.4, 3.0, 2.6, 2.0] } as const;

/** HIM as a solid. */
export function solidOf(fr: KaFrame): { b: Solid7 } {
  const { s, x, hang } = fr, b = new Solid7(), plates: PlateOf[] = [], h = fr.hush;
  b.fire = WARM;
  const B = KA_BODY, U = s.upper;
  const [cf, cl] = s.chest, [uf, ul, uu] = U, [hf, hl, hu] = s.hips;
  const touch = h && h.hangs < 0.5 && h.gone < 0.7 && (h.breath ?? 0) < 0.6 ? [{ p: h.footL, r: 11 }, { p: h.footR, r: 11 }, { p: lerp3(h.kneeL, h.footL, 0.4), r: 9 }, { p: lerp3(h.kneeR, h.footR, 0.4), r: 9 }, { p: h.kneeL, r: 11 }, { p: h.kneeR, r: 11 }, { p: h.handL, r: 9 }, { p: h.handR, r: 9 }] : [];
  const M = mats(b, plates, touch);
  /** A plate of enamel: its rings from its upper edge down; its trim of brass along its lower edge (and its upper). */
  const plate = (name: string, rings: readonly (readonly V3[])[], o: Lay & { trim?: number; both?: boolean; off?: number; dome?: boolean } = {}): void => {
    const k = plates.length, from = b.tris.length;
    let Lu = 0, Lv = 0;
    const mid = rings[0].length >> 2;
    for (let i = 1; i < rings.length; i++) Lu += len(sub(rings[i][mid], rings[i - 1][mid]));
    const R = rings[rings.length >> 1];
    for (let j = 0; j < R.length - (o.open ? 1 : 0); j++) Lv += len(sub(R[(j + 1) % R.length], R[j]));
    plates.push({ u: Lu, v: Lv, dome: !!o.dome });
    b.loft(name, o.dome ? M.domed : M.enamel, rings, o);
    for (let i = from; i < b.tris.length; i++) { const t = b.tris[i] as unknown as { uv: number[] }; t.uv = t.uv.map((q, n) => (n % 2 ? q * Lv : k * 1000 + q * Lu * 0.999)); }
    const trim = o.trim ?? 1.6;
    if (trim > 0) for (const end of o.both ? [0, 1] : [1]) {
      const a = end ? rings[rings.length - 1] : rings[0], c = end ? rings[rings.length - 2] : rings[1];
      const m = mul(a.reduce((q, p) => add(q, p), [0, 0, 0] as V3), 1 / a.length);
      const out = (p: V3, d: number): V3 => { const v = o.off !== undefined ? mul(uu, o.off) : norm(sub(p, m)); return at3(p, v, d); };
      const up = a.map((p, j) => lerp3(p, c[j], Math.min(0.9, trim / Math.max(0.5, len(sub(c[j], p))))));
      b.loft(`${name}trim${end}`, M.brass, [up.map((p) => out(p, 0.25)), up.map((p) => out(p, 1.0)), a.map((p) => out(p, 1.0)), a.map((p) => out(p, -0.6))], { open: o.open, dk: (i, j) => (i === 1 ? 0.06 : -0.08) + (hash(j, k, 51) - 0.5) * 0.1 });
    }
  };

  // --- THE LEGS: cuisse, knee cop, greave, long sabatons ------------------------------------------------------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', q = left ? 1 : -1, hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ank = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const th = norm(sub(knee, hip)), sh = norm(sub(ank, knee)), fw = norm(sub(toe, heel)), kf = norm(add(sq(fw, th), sq(fw, sh))), out = mul(sq(hl, kf), q);
    plate(`thigh${S}`, along([{ p: at3(hip, th, 2), x: 9.4, y: 8.8 }, { p: lerp3(hip, knee, 0.5), x: 8.8, y: 8.0 }, { p: at3(knee, th, -4.5), x: 7.2, y: 6.6 }], kf, 8, 22), { cap: [true, true] });
    b.loft(`behind${S}`, M.mail, along([{ p: at3(knee, th, -5), x: 5.4, y: 5.4 }, { p: at3(knee, kf, -1), x: 5.6, y: 5.4 }, { p: at3(knee, sh, 5), x: 5.0, y: 5.0 }], kf, 7));
    // (the cop: a keel over the knee, a fan at its outer side)
    const KP = (u: number, v: number, o: number): V3 => at3(knee, kf, o, sq(out, kf), u, norm(sub(sh, mul(kf, dot(sh, kf)))), v);
    b.loft(`cop${S}`, M.brass, [[KP(-5.4, -5.6, 3.0), KP(0, -7.0, 5.4), KP(5.4, -5.6, 3.0)], [KP(-6.8, 0, 3.2), KP(0, 0, 9.4), KP(6.8, 0, 3.2)], [KP(-5.2, 5.6, 2.8), KP(0, 7.2, 5.6), KP(5.2, 5.6, 2.8)]], { open: true, dk: (i, j) => (i ? -0.07 : 0.06) + (j ? -0.03 : 0.03) });
    b.loft(`fan${S}`, M.brass, [[KP(5.6, -2.4, 3.2), KP(5.6, 2.6, 3.2)], [KP(9.4, -5.4, -0.4), KP(9.0, 6.2, -0.6)], [KP(8.2, -4.0, -5.4), KP(8.0, 4.4, -5.0)]], { open: true });
    plate(`greave${S}`, along([{ p: at3(knee, sh, 4.6), x: 7.2, y: 6.6 }, { p: lerp3(knee, ank, 0.4), x: 7.4, y: 6.8, o: -0.8 }, { p: lerp3(knee, ank, 0.8), x: 5.6, y: 5.2 }, { p: at3(ank, sh, 0.6), x: 5.8, y: 5.4 }], kf, 8, 0, (_i, d) => (d === 0 ? 1.16 : 1)), { cap: [true, true], trim: 1.5 });
    const up = sq(mul(sh, -1), fw), sd = cross(up, fw);
    const R = (p: V3, w: number, hh: number): V3[] => [at3(p, sd, -w, up, -0.4), at3(p, sd, -w * 0.85, up, hh * 0.7), at3(p, up, hh), at3(p, sd, w * 0.85, up, hh * 0.7), at3(p, sd, w, up, -0.4)];
    const LT = len(sub(toe, heel)), W = [3.4, 4.4, 5.0, 4.6, 3.0, 0.6], T = [6.4, 7.6, 6.2, 4.6, 3.0, 1.0];
    for (let i = 0; i < 5; i++) { const a = mixn(-0.12, 1.32, i / 5), c = mixn(-0.12, 1.32, (i + 1) / 5) + 0.04; b.loft(`sab${S}${i}`, i % 2 ? M.under : M.brass, [R(at3(heel, fw, a * LT), W[i], T[i]), R(at3(heel, fw, c * LT), W[i + 1] * 0.98, T[i + 1] * 0.96)], { cap: [true, true], dk: () => (i % 2 ? -0.05 : 0) }); }
  }

  // --- THE TRUNK: mail, the great breastplate with its keel, the plates over his thighs ------------------------------------------------------------
  const waistC = at3(s.pelvis, hu, B.waist * 0.6);
  {
    const N = 14, keel = (k: number) => (d: number): number => { const a = Math.abs(((d + 540) % 360) - 180); return a < 14 ? 1 + k : a < 40 ? 1 + k * 0.42 : 1; };
    const row = (c: V3, fx: V3, fy: V3, rx: number, ry: number, k: number, o = 0): V3[] => ring(at3(c, fx, o), mul(fx, rx), mul(fy, ry), N, keel(k));
    // (mail to the middle of his thighs)
    const lt = lerp3(s.hipL, s.kneeL, 0.42), rt = lerp3(s.hipR, s.kneeR, 0.42), c = lerp3(lt, rt, 0.5), sf = Math.abs(dot(sub(lt, rt), hf)) / 2, sl = Math.abs(dot(sub(lt, rt), hl)) / 2;
    b.loft('mail', M.mail, [row(waistC, hf, hl, 10, 12, 0), row(s.pelvis, hf, hl, 12, 14.5, 0), row(c, hf, hl, 11.4 + sf, 11.6 + sl, 0)].map((r, i) => (i === 2 ? r.map((p, j) => at3(p, hu, j % 2 ? -1.6 : 0.8)) : r)));
    const rib = s.ribs, nk = s.neck;
    plate('breast', [
      row(at3(nk, uu, -2.4, uf, 0.6), uf, ul, 9.5, 11.5, 0.05), row(at3(lerp3(rib, nk, 0.62), uf, 1.2), norm(add(cf, uf)), cl, 14.0, 17.5, 0.12), row(at3(rib, cf, 1.4), cf, cl, 14.8, 16.4, 0.18), row(at3(lerp3(waistC, rib, 0.4), cf, 0.8), s.belly[0], s.belly[1], 12.6, 13.6, 0.16), row(at3(waistC, hf, 0.4), hf, hl, 11.2, 12.6, 0.08),
    ], { cap: [true, true], dk: (_i, j) => (j === 0 ? -0.05 : j === N - 1 ? 0.05 : 0) });
    // (a gorget of brass round the root of his neck)
    b.loft('gorget', M.brass, [row(at3(nk, uu, 0.8, uf, 1), uf, ul, 7.4, 8.4, 0), row(at3(nk, uu, -1.6, uf, 0.8), uf, ul, 10.2, 12, 0), row(at3(nk, uu, -3.4, uf, 0.8), uf, ul, 11, 13, 0)], { dk: (i, j) => (hash(i, j, 52) - 0.5) * 0.1 });
    for (const S of [1, -1]) {
      // the tassets: two long plates hinged at his waist, laid along each thigh
      const hip = S > 0 ? s.hipL : s.hipR, kn = S > 0 ? s.kneeL : s.kneeR, td = norm(sub(kn, hip)), tf = sq(hf, td), to = mul(sq(hl, td), S);
      const P = (d: number, a: number, r: number): V3 => at3(at3(hip, td, d), tf, Math.cos(a * D) * r, to, Math.sin(a * D) * r);
      for (let i = 0; i < 2; i++) {
        const d0 = [-7, 5.5][i], d1 = [8, 19][i], r0 = [11.6, 11.2][i], r1 = [12.6, 11.8][i];
        const A = [-22, 8, 38, 70, 104];
        plate(`tass${S}${i}`, [A.map((a) => P(d0, a, r0)), A.map((a) => P((d0 + d1) / 2, a, r1 + 0.6)), A.map((a, j) => P(d1 + (j === 2 ? 2.4 : j === 1 || j === 3 ? 1.2 : 0), a, r1))].map((r) => (S > 0 ? r : [...r].reverse())), { open: true });
      }
    }
  }

  // --- THE MANTLE: velvet that was royal blue, so heavy that he drags it; the royal swan on it in old gold; its lining grey fur --------------------
  {
    const COL = 21, half = (a: readonly number[], i: number): number => { const q = Math.min(a.length - 1.001, i / 2), j = Math.floor(q); return mixn(a[j], a[j + 1], q - j); };
    let C = [...hang.c];
    for (let k = 0; k < 2; k++) C = C.map((c, i) => (i < 1 || i === C.length - 1 ? c : lerp3(c, lerp3(C[i - 1], C[i + 1], 0.5), 0.42)));
    const cs: V3[] = [], ls: V3[] = [];
    for (let i = 0; i < C.length; i++) { cs.push(C[i]); ls.push(hang.l[i]); if (i < C.length - 1) { const a = C[Math.max(0, i - 1)], d = C[Math.min(C.length - 1, i + 2)]; cs.push(add(mul(add(C[i], C[i + 1]), 0.5625), mul(add(a, d), -0.0625))); ls.push(norm(lerp3(hang.l[i], hang.l[i + 1], 0.5))); } }
    const n = cs.length;
    const N: V3[] = cs.map((c, i) => { const t = norm(sub(cs[Math.min(n - 1, i + 1)], cs[Math.max(0, i - 1)]), [0, 0, -1]); return norm(cross(ls[i], t)); });
    const back: V3 = norm([-hf[0], -hf[1], 0], [-1, 0, 0]);
    for (let i = 0; i < n; i++) if (dot(N[i], add(back, [0, 0, 0.8])) < 0) N[i] = mul(N[i], -1);
    // (he lies on his side: it falls down both ways off him)
    const laid = clamp((0.4 - uu[2]) / 0.2) * clamp((Math.abs(uf[1]) - 0.45) / 0.3);
    const P = (i: number, j: number): V3 => {
      const u = (j / (COL - 1)) * 2 - 1, e = Math.min(1, i / 3), c = cs[i];
      // (round his back above; flat on the stones below)
      const low = clamp((16 - c[2]) / 12), wrap = (i === 0 ? 9 : Math.max(3, 15 - 0.6 * i)) * (1 - low) * (i > 4 ? 1 + laid : 1);
      // (four or five great folds, none like the next, one running into another lower down)
      const w1 = Math.sin(u * 7.3 + 0.9 + i * 0.055) + 0.75 * Math.sin(u * 12.1 + 2.6 - i * 0.08) + 0.4 * (hash(j, 1, 53) - 0.5), fold = Math.max(-half(MANTLE.fold, i) * w1 < 0 ? -9 : i < 9 ? -0.8 : -4, half(MANTLE.fold, i) * w1);
      let p = at3(c, ls[i], u * half(MANTLE.wide, i), N[i], fold - wrap * u * u * (0.7 + 0.3 * u * u));
      if (low > 0) p = add(p, [0, 0, low * (1.6 + 1.7 * w1 + 1.6 * hash(j, i, 54))]);
      void e;
      return [p[0], p[1], Math.max(0.8, p[2])];
    };
    const rows = Array.from({ length: n }, (_, i) => Array.from({ length: COL }, (_q, j) => P(i, j)));
    // (its hem worn into points)
    rows.push(rows[n - 1].map((p, j) => { const d = norm(sub(p, rows[n - 2][j])), q = at3(p, d, 3 + 7 * hash(j, 9, 55)); return [q[0], q[1], Math.max(0.7, q[2])] as V3; }));
    const swan = b.stuff({ ramp: VELVET, gain: 1.5, lift: -0.1, paint: (u, v, t) => {
      // the swan, wings raised, as wide as his shoulders
      const a = (v - 0.5) / 0.36, q = (0.35 - u) / 0.17;
      if (Math.abs(a) < 1.02 && Math.abs(q) < 1.02 && royalSwan(-a, q)) return [M.gold, clamp(t + 2, 4, 6)];
      if (v < 0.03 || v > 0.97) return [M.gold, clamp(t, 1, 5)];
      return hash(Math.floor(u * 40), Math.floor(v * 30), 57) > 0.9 ? -1 : 0;
    } });
    const lining = b.stuff({ ramp: ERMINE, gain: 1.3, lift: -0.14, paint: (u, v) => (hash(Math.floor(u * 22), Math.floor(v * 16), 58) > 0.86 ? [M.tail, 2] : 0) });
    b.loft('mantle', swan, rows.map((r) => [...r].reverse()), { open: true, back: lining, dk: (i, j) => (hash(j, i >> 2, 65) - 0.5) * 0.06 - (i === 0 ? 0.1 : 0) });
    // THE ERMINE, a great roll of it over his shoulders and up behind his neck: the top of him
    const K = 15, roll = (a: number, r: number, z: number): V3 => { const q = a * D; return at3(s.neck, uf, Math.cos(q) * (14.5 + r * 0.75) - 3.0, ul, Math.sin(q) * (B.shoulderHalf + 4 + r), norm([uu[0] * 0.5, uu[1] * 0.5, uu[2] * 0.5 + 0.6]), z); };
    const A = Array.from({ length: K }, (_, j) => 40 + (j / (K - 1)) * 280);
    const hi = (j: number): number => Math.sin((j / (K - 1)) * Math.PI);
    b.loft('ermine', M.fur, [
      A.map((a) => roll(a, -21, -5)), A.map((a, j) => roll(a, -11, 2 + 5 * hi(j))), A.map((a, j) => roll(a, -7.5, 5.5 + 9.5 * hi(j))), A.map((a, j) => roll(a, -1 + (j % 2 ? 1 : 0), 5 + 9 * hi(j))), A.map((a, j) => roll(a, 4.5 + (j % 2 ? 0 : 1.6), 0.5 + 4 * hi(j))), A.map((a, j) => roll(a, 5 + (j % 2 ? 2 : 0), -6 - (j % 2 ? 3 : 0))), A.map((a) => roll(a, 0, -6)),
    ], { open: true, dk: (i, j) => (hash(i, j, 59) - 0.5) * 0.2 });
    // (its black tails)
    for (let i = 0; i < 17; i++) {
      const a = 52 + i * 15.6 + 5 * hash(i, 1, 67), j = ((a - 40) / 280) * Math.PI, z = i % 2 ? 0.6 + 5 * Math.sin(j) : 4.6 + 7.4 * Math.sin(j), r = i % 2 ? 7 : 4.4, p = roll(a, r, z), d = norm(sub(roll(a, r + 1.4, z - 6), p)), w = norm(sub(roll(a + 6, r, z), p));
      b.quad(`ertail${i}`, M.tail, at3(p, w, -0.9), at3(p, w, 0.9), at3(p, d, 4.6, w, 0.6), at3(p, d, 5.4, w, -0.5));
    }
  }

  // --- HIS HEAD, small, hung before his breast: hollow, white, tired ----------------------------------------------------------------------------------
  const [ff, fl, fu] = fr.head.r, hc = fr.head.c, HK = 1.16, H = (px: number, y: number, z: number): V3 => at3(hc, ff, px * HK, fl, y * HK, fu, z * HK);
  {
    b.loft('neck', M.skin, along([{ p: at3(s.neck, uu, -1), x: 5.4, y: 5.8 }, { p: lerp3(s.neck, H(-2, 0, -4), 0.55), x: 4.4, y: 4.6 }, { p: H(-2, 0, -4), x: 4.2, y: 4.4 }], uf, 7), { dk: () => -0.14 });
    // (the skull; the face cut out of flat pieces: brow, sockets, cheekbones, the hollows under them)
    const Rg = (px: number, w: number, top: number, bot: number): V3[] => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * Math.PI * 2; return H(px, Math.cos(a) * w, Math.sin(a) > 0 ? Math.sin(a) * top : -Math.sin(a) * bot); });
    b.loft('skull', M.hair, [Rg(-7.2, 2.4, 3.4, -2.4), Rg(-5.0, 5.4, 6.8, -4.4), Rg(-0.5, 6.4, 8.2, -5), Rg(2.6, 6.0, 7.4, -5)], { cap: [true, true] });
    const Q = (n: string, m: number, a: V3, c: V3, d: V3, e: V3, dk = 0): void => b.quad(n, m, a, c, d, e, dk);
    for (const S of [1, -1]) {
      const T = [H(3.4, S * 5.4, 5.4), H(5.6, 0, 6.0), H(6.8, 0, 2.6), H(6.4, S * 3.2, 2.5), H(3.6, S * 5.8, 1.9)] as const; // forehead
      Q('brow', M.skin, T[0], T[1], T[2], T[3], 0.05); b.tri('brow', M.skin, T[0], T[3], T[4], -0.02);
      // the socket: a dark hole under a heavy white brow
      const E = [H(6.0, S * 0.9, 1.6), H(5.8, S * 4.4, 1.9), H(4.6, S * 5.0, -0.9), H(5.4, S * 1.3, -1.0), H(3.6, S * 2.8, 0.4)] as const;
      for (let i = 0; i < 4; i++) b.tri(`socket${S}`, M.black, E[i], E[(i + 1) % 4], E[4], 0.05);
      b.quad(`eye${S}`, M.eye, H(5.2, S * 1.7, 0.7), H(5.1, S * 3.7, 0.7), H(5.0, S * 3.5, -0.7), H(5.1, S * 1.9, -0.7));
      b.quad(`pupil${S}`, M.black, H(5.5, S * 2.3, 0.6), H(5.5, S * 3.1, 0.6), H(5.4, S * 3.0, -0.5), H(5.4, S * 2.4, -0.5));
      b.loft(`ebrow${S}`, M.hair, along([{ p: H(7.2, S * 0.7, 2.0), x: 0.8, y: 0.9 }, { p: H(7.0, S * 3.2, 2.9), x: 1.1, y: 1.0 }, { p: H(5.2, S * 6.0, 2.1), x: 0.6, y: 0.5 }], ff, 4, 45), { cap: [true, true] });
      Q('cheekbone', M.skin, H(5.6, S * 1.2, -1.0), H(4.8, S * 5.2, -0.9), H(4.4, S * 5.4, -2.6), H(6.0, S * 1.5, -2.8), 0.06);
      Q('hollowcheek', M.skin, H(6.0, S * 1.5, -2.8), H(4.4, S * 5.4, -2.6), H(3.4, S * 4.2, -5.6), H(5.4, S * 1.6, -5.2), -0.24);
      Q('temple', M.skin, H(3.6, S * 5.8, 1.9), H(5.8, S * 4.4, 1.9), H(4.8, S * 5.2, -0.9), H(2.4, S * 6.2, -1.2), -0.1);
      // the nose, long
      Q('nose', M.skin, H(6.4, 0, 2.2), H(5.6, S * 1.1, 1.4), H(6.0, S * 1.7, -3.0), H(9.2, 0, -2.6), S > 0 ? 0.0 : 0.02);
      b.tri('nose', M.skin, H(9.2, 0, -2.6), H(6.0, S * 1.7, -3.0), H(6.2, 0, -3.5), -0.2);
      // the moustache, long, into the beard
      b.loft(`mous${S}`, M.hair, along([{ p: H(7.2, S * 0.4, -3.6), x: 1.2, y: 1.1 }, { p: H(6.8, S * 3.2, -5.0), x: 1.5, y: 1.3 }, { p: H(5.6, S * 5.0, -8.6), x: 1.1, y: 1.0 }, { p: H(5.4, S * 5.2, -12), x: 0.4, y: 0.4 }], ff, 5), { cap: [true, true] });
    }
    const cry = clamp(x.cry ?? 0), mw = 1.6 + 1.2 * cry;
    b.quad('mouth', M.black, H(6.4 + cry, -mw, -5.2 + 0.6 * cry), H(6.4 + cry, mw, -5.2 + 0.6 * cry), H(6.0 + 1.6 * cry, mw * 0.8, -6.4 - 4.2 * cry), H(6.0 + 1.6 * cry, -mw * 0.8, -6.4 - 4.2 * cry));
  }
  // THE BEARD in ropes down over the breastplate; his hair in ropes behind and before his shoulders
  {
    const chestAt = (p: V3): V3 => { // (kept before the plate)
      const c = lerp3(s.waist, s.neck, clamp((p[2] - s.waist[2]) / Math.max(1, s.neck[2] - s.waist[2]))), f = mixn(17.4, 13, clamp((p[2] - s.ribs[2]) / 14)), d = dot(sub(p, c), cf), y = dot(sub(p, c), cl);
      const need = f - 0.022 * y * y;
      return Math.abs(y) < 15 && d < need && d > -4 && p[2] > s.pelvis[2] - 4 ? at3(p, cf, need - d) : p;
    };
    const rope = (n: string, from: V3, L: number, out: V3, r: number, w: number, body: boolean, id: number): void => {
      const pts = [0, 0.16, 0.34, 0.52, 0.7, 0.86, 1].map((k, i) => {
        let p = add(at3(from, out, Math.min(1, k * 3) * w, [0, 0, 1], -L * k), mul(hang.drag, k * 1.15 * k));
        p = add(p, mul(fl, Math.sin(k * 7 + id * 2.1) * 0.9));
        if (body) p = chestAt(p);
        p = [p[0], p[1], Math.max(1.4, p[2])];
        return { p, x: r * [0.9, 1.15, 0.95, 1.12, 0.84, 0.7, 0.18][i] * (0.9 + 0.2 * hash(i, id, 63)), y: r * [1, 1.1, 0.92, 1.05, 0.8, 0.62, 0.18][i] };
      });
      b.loft(n, M.hair, along(pts, ff, 5, id * 17), { cap: [true, true], dk: (i, j) => ((i + j + id) % 2 ? -0.07 : 0.05) });
    };
    const BL = [22, 30, 37, 33, 41, 28, 20];
    BL.forEach((L, i) => { const y = i - 3; rope(`beard${i}`, H(4.4 - Math.abs(y) * 0.75, y * 1.5, -6.4 + Math.abs(y) * 0.6), L, norm(at3(ff, fl, y * 0.42)), 2.1 - Math.abs(y) * 0.14, 2.6 + Math.abs(y) * 0.5, true, i); });
    for (const S of [1, -1]) for (let i = 0; i < 3; i++) rope(`hair${S}${i}`, H(1.4 - i * 2.6, S * (6.0 - i * 0.4), -0.6), [22, 19, 15][i], norm(at3(mul(fl, S), ff, 0.3 - i * 0.4)), 1.8, 1.6, i === 0, 10 + i + S);
    for (let i = 0; i < 6; i++) rope(`hairb${i}`, H(-5.0, (i - 2.5) * 2.2, 2.4 - 0.5 * Math.abs(i - 2.5)), 20 + 5 * (i % 2), norm(at3(mul(ff, -1), fl, (i - 2.5) * 0.16)), 2.3, 6, false, 20 + i);
  }
  // THE CROWN
  if (x.crown !== 'away') { const c = x.crown === 'on' ? crownOn(fr.head) : x.crown; crownSolid(b, { gold: M.brass, gem: M.gem, dark: M.leather }, c.c, norm(c.up), c.fwd); }

  // --- THE ARMS: the great shoulder plates, the arm in its plates, gauntlets with a wide cuff ------------------------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', q = left ? 1 : -1, sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hd = left ? s.handL : s.handR, o = mul(ul, q);
    const ud = norm(sub(el, sh)), fd = norm(sub(hd, el), cf), wr = at3(hd, fd, -4.4), rf = sq(uf, ud), r2 = sq(uu, fd);
    b.loft(`armmail${S}`, M.mail, along([{ p: at3(sh, ud, -2), x: 7.2, y: 7.2 }, { p: lerp3(sh, el, 0.6), x: 6.0, y: 6.0 }, { p: el, x: 5.0, y: 5.0 }], rf, 7), { cap: [true, true] });
    plate(`upper${S}`, along([{ p: lerp3(sh, el, 0.3), x: 7.4, y: 7.2 }, { p: lerp3(sh, el, 0.6), x: 7.0, y: 6.8 }, { p: lerp3(sh, el, 0.84), x: 6.0, y: 5.9 }], rf, 8, 22), { cap: [true, true] });
    // the elbow: a cup with a point
    const bk = norm(sub(ud, fd), mul(uf, -1)), ex = norm(cross(ud, bk), ul);
    b.loft(`cup${S}`, M.brass, [ring(at3(el, bk, -1.5), mul(ex, 5.8), mul(cross(bk, ex), 6.4), 7), ring(at3(el, bk, 3.4), mul(ex, 5.0), mul(cross(bk, ex), 5.6), 7), ring(at3(el, bk, 7.6), mul(ex, 0.8), mul(cross(bk, ex), 0.8), 7)], { cap: [false, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.05) });
    b.loft(`foremail${S}`, M.mail, along([{ p: el, x: 4.6, y: 4.6 }, { p: hd, x: 3.0, y: 3.0 }], r2, 6), { cap: [true, true] });
    plate(`fore${S}`, along([{ p: lerp3(el, wr, 0.2), x: 5.8, y: 5.6 }, { p: lerp3(el, wr, 0.5), x: 6.0, y: 5.6 }, { p: lerp3(el, wr, 0.74), x: 4.8, y: 4.5 }], r2, 8, 22), { cap: [true, true], trim: 0 });
    b.loft(`cuff${S}`, M.brass, along([{ p: lerp3(el, wr, 0.52), x: 7.4, y: 6.9 }, { p: lerp3(el, wr, 0.58), x: 7.6, y: 7.1 }, { p: lerp3(el, wr, 0.98), x: 4.4, y: 4.2 }], r2, 8, 22), { cap: [true, true], dk: (i, j) => (i ? 0 : 0.1) + (hash(j, i, 64) - 0.5) * 0.1 });
    const from = sub(el, hd), wield = !left && !x.sword.at;
    const holds = !left && !!x.sword.at && len(sub(x.sword.at, hd)) < 6; // (his hand on it where it lies)
    if (holds) grip(b, 'handR', M.under, x.sword.at as V3, x.sword.way, from, 1.6, 1.5);
    else if (!left && x.fist) grip(b, 'handR', M.under, hd, x.fist, from, 2.6, 1.5);
    else if (wield) grip(b, 'handR', M.under, hd, x.sword.way, from, 1.6, 1.5);
    else if (left && x.left === 2) grip(b, 'handL', M.under, hd, x.sword.way, from, 1.6, 1.5);
    else openHand(b, `hand${S}`, M.under, at3(hd, fd, -2), fd, sq(at3(mul(ul, q), uf, 0.4), fd), left ? 1 : -1, left ? mixn(0.62, 0.12, clamp(x.left)) : 0.5, 1.5);

    // THE SHOULDER: lames like the shell of a beetle, broad as his head is long twice over; the left has lost its strap
    const up = norm(at3(at3([0, 0, 0.6], uu, 0.4), o, 0.62)), sidew = norm(sub(o, mul(up, dot(o, up)))), fv = cross(sidew, up), fv2 = dot(fv, uf) < 0 ? mul(fv, -1) : fv, c0 = at3(at3(sh, uu, -2.0, o, 4.0), [0, 0, 1], -1);
    const dome = (c: V3, a0: number, a1: number, r: number, n = 3): V3[][] => Array.from({ length: n + 1 }, (_, i) => { const a = mixn(a0, a1, i / n) * D; return Array.from({ length: 12 }, (_q, j) => { const g = ((j + 0.5) / 12) * Math.PI * 2, fl2 = 1, pt = 1 + 0.34 * Math.max(0, Math.sin(g)) ** 4; return at3(at3(c, up, Math.cos(a) * 9.6 * r), fv2, Math.cos(g) * Math.sin(a) * 13.6 * r * fl2, sidew, Math.sin(g) * Math.sin(a) * 12.4 * r * fl2 * pt); }); });
    if (!left) {
      plate('pauldR2', dome(at3(c0, ud, 8), 56, 92, 0.82, 2), { dome: true, trim: 1.1 });
      plate('pauldR1', dome(at3(c0, ud, 3.4), 40, 86, 0.95, 2), { dome: true, trim: 1.1 });
      plate('pauldR0', dome(c0, 8, 66, 1.08, 3), { cap: [true, false], trim: 2.0, dome: true });
    } else {
      plate('pauldL1', dome(at3(c0, ud, 2), 40, 84, 0.9, 2), { dome: true });
      plate('pauldL0', dome(at3(c0, uu, 0.4), 8, 54, 1.0, 3), { cap: [true, false], trim: 2.0, dome: true });
      // (the loose one: hung by its fore strap alone, it has turned on it and swings: `knock`)
      const pin = at3(at3(c0, ud, 5), fv2, 8.5, sidew, 9), down = norm(add(turn([0, 0, -1], fv2, q * (12 + hang.knock)), mul(hang.drag, 0.02))), face = sq(at3(sidew, fv2, 0.5), down), ww = cross(face, down), tl = turn(ww, face, 30), dn = turn(down, face, 30);
      const P = (h: number, w: number): V3 => at3(at3(pin, dn, h, tl, w - 5), face, 3.4 - 0.045 * w * w);
      const wd = [-9, -4.5, 0, 4.5, 9];
      plate('loose', [0, 6, 12, 18].map((hh, i) => wd.map((w) => P(hh - 1.5, w * [0.86, 1, 1, 0.8][i]))), { open: true, off: 0.01, trim: 2.0 });
      b.loft('looseback', M.under, [0, 18].map((hh) => wd.map((w) => at3(P(hh - 1.5, w * 0.94), face, -1.0))), { open: true, dk: () => -0.2 });
      const st = at3(pin, face, 3.4); // the strap that holds, the strap that does not
      b.loft('strapa', M.leather, along([{ p: at3(pin, up, 4, face, 1.5), x: 1.2, y: 0.8 }, { p: at3(st, dn, 3), x: 1.2, y: 0.8 }], tl, 4), { cap: [true, true] });
      const e = P(1, 9), f1 = at3(e, [0, 0, 1], -4, tl, 1.2 + hang.knock * 0.04), f2 = at3(f1, [0, 0, 1], -5, tl, -0.6 + hang.knock * 0.08);
      b.loft('strapb', M.leather, along([{ p: e, x: 1.1, y: 0.7 }, { p: f1, x: 1.1, y: 0.7 }, { p: f2, x: 0.8, y: 0.6 }], face, 4), { cap: [true, true] });
    }
  }

  // --- THE SWORD, what it cuts out of the stones, and the air torn behind it ------------------------------------------------------------------------------
  const w = swordOf(fr);
  swordSolid(b, M, w, x.sword.sunk);
  if (x.cut > 0) {
    const back = norm([w.way[0], w.way[1], 0], [-1, 0, 0]);
    sparks(b, M, [w.tip[0], w.tip[1], 1.2], back, fr.t, x.cut > 1.5 ? 16 : 7, x.cut > 1.5 ? 40 : 15, 7);
    b.glows.push({ a: add(w.tip, [0, 0, 2]), b: add(w.tip, [0, 0, 5]), r: x.cut > 1.5 ? 11 : 6, k: x.cut > 1.5 ? 1 : 0.7 });
  }
  if (x.burst && !leftOut()) {
    const { at, t, n, far } = x.burst, LB = 0.5;
    if (t >= 0 && t < LB) for (let i = 0; i < n; i++) {
      const a = i * 2.39996, h1 = hash(i, 1, 81), h2 = hash(i, 2, 81), L = LB * (0.5 + 0.5 * h2), u = t / L;
      if (u >= 1) continue;
      const P = (v: number): V3 => [at[0] + Math.cos(a) * far * h1 * (1 - (1 - v) ** 2), at[1] + Math.sin(a) * far * h1 * (1 - (1 - v) ** 2), 1 + far * (0.35 + 0.8 * h2) * 4 * v * (1 - v)];
      const p0 = P(Math.max(0, u - 0.14)), p1 = P(u), d = norm(sub(p1, p0), [0, 0, 1]), oo = mul(sq([0.3, 0.2, 1], d), 0.8 * (1 - 0.6 * u)), v = u < 0.25 ? 6 : u < 0.5 ? 5 : u < 0.75 ? 4 : 3;
      b.quad(`burst${i}`, M.fire, p0, add(lerp3(p0, p1, 0.7), oo), p1, sub(lerp3(p0, p1, 0.7), oo), 0, -1, [v, 0, v, 0]);
    }
    if (t < 0.12) b.glows.push({ a: add(at, [0, 0, 3]), b: add(at, [0, 0, 8]), r: 22, k: 1.3 });
  }
  // (sheets of torn air: broad at the point, ragged, three tones, the oldest third already in holes)
  if (x.smear.length > 1 && !leftOut()) {
    const n = x.smear.length - 1, bands = [[0.62, 0.78, 2], [0.74, 0.9, 3], [0.85, 0.97, 5], [0.94, 1.0, 6]] as const;
    for (let i = 0; i < n; i++) for (let j = 0; j < bands.length; j++) {
      // (each tongue of it its own length and breadth, torn off behind)
      const [a, c, v0] = bands[j], age = 1 - (i + 1) / n, h1 = hash(i, j, 84), h2 = hash(i, j, 85);
      if (h1 < age * 1.05 - 0.12) continue;
      const v = clamp(v0 + (age < 0.35 ? 0 : age > 0.7 ? -2 : -1), 1, 6), [g0, t0] = x.smear[i], [g1, t1] = x.smear[i + 1], q = (g: V3, t: V3, k: number): V3 => lerp3(g, t, Math.min(1, k));
      const w = (c - a) * (1 - 0.55 * age), m = a + (c - a) * (0.35 + 0.5 * h2);
      b.tri(`smear${j}`, M.fire, q(lerp3(g0, g1, -0.6 * h1), lerp3(t0, t1, -0.6 * h1), m), q(g1, t1, m - w * 0.6), q(g1, t1, m + w * 0.6), 0, -1, [v, 0, v, 0, v, 0]);
      b.quad(`smear${j}`, M.fire, q(g0, t0, m - w * 0.35), q(g0, t0, m + w * 0.4), q(g1, t1, m + w * 0.6), q(g1, t1, m - w * 0.6), 0, -1, [v, 0, v, 0]);
    }
  }
  if (h && h.gone < 0.995) hushSolid(b, M, h, fr.t);
  // (he lies: nothing of him is under the stones)
  if (uu[2] < 0.4) for (const t of b.tris) if (t.p.some((p) => p[2] < 0.4)) (t as { p: readonly [V3, V3, V3] }).p = t.p.map((p) => [p[0], p[1], Math.max(0.4, p[2])] as V3) as unknown as [V3, V3, V3];
  return { b };
}
/** The Hush by itself (his last phase). */
export function hushAlone(h: HushPose, t: number): Solid7 {
  const b = new Solid7();
  hushSolid(b, mats(b, [], []), h, t);
  return b;
}
/** It small, `k` of its size about `to` (what sat on his chest). */
export function hushSmall(b: Solid7, h: HushPose, t: number, to: V3, k: number): void {
  const n = b.tris.length;
  hushSolid(b, mats(b, [], []), h, t);
  for (let i = n; i < b.tris.length; i++) { const q = b.tris[i] as unknown as { p: V3[] }; q.p = q.p.map((p) => lerp3(to, p, k)); }
}
/** The cold edge along the dots of him that have nothing of him to their left or above them, or him much further off (an arm before his body). */
function coldEdge(b: Solid7, dr: Drawn7): void {
  const { w: W, h: H, d } = dr.px, { stuff, z } = dr;
  const kind = b.stuffs.map((s) => (s.glows || s.ramp === SKIN || s.ramp === HAIR || s.ramp === HOLLOW ? 0 : [ENAMEL, UNDER, BRASS, IRON, GONE].includes(s.ramp as typeof ENAMEL) ? 2 : 1));
  const on = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x, s = stuff[k];
    if (s < 0 || !kind[s]) continue;
    for (const j of [k - 1, k - W]) if (stuff[j] < 0 || (kind[s] === 2 && !b.stuffs[stuff[j]].glows && z[k] - z[j] > 12)) on[k] = kind[s];
  }
  // (a scrap of it is no edge)
  const seen = new Uint8Array(W * H);
  for (let k0 = 0; k0 < on.length; k0++) if (on[k0] && !seen[k0]) {
    const own = [k0];
    seen[k0] = 1;
    for (let i = 0; i < own.length; i++) for (const q of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) { const j = own[i] + q; if (on[j] && !seen[j]) { seen[j] = 1; own.push(j); } }
    if (own.length >= 5) for (const k of own) d.set(on[k] === 2 ? COLD_METAL : COLD_CLOTH, k * 4);
  }
}
/** The Hush going off him as breath goes off glass: what is left of `full` round its face, the rest as it is without it (`bare`). */
function breathOff(full: Drawn7, bare: Drawn7, face: readonly [number, number], gone: number): void {
  const W = full.px.w, H = full.px.h, a = full.px.d, c = bare.px.d;
  const its = full.names.map((n) => /^h(leg|toe|trunk|rib|sh|arm|hand|neck|skull|face|rag|fog|flake)[^a-z]*$|^hhand|^h(neck|skull|face|trunk)$/.test(n) && !/^hand/.test(n));
  const rough = (x: number, y: number): number => { const g = (q: number, r: number, s: number): number => { const i = Math.floor(q), j = Math.floor(r), u = sm(q - i), v = sm(r - j); return mixn(mixn(hash(i, j, s), hash(i + 1, j, s), u), mixn(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v); }; return g(x / 11, y / 11, 91) * 0.7 + g(x / 4, y / 4, 92) * 0.3; };
  const R = 1.3 * (1 - gone) ** 1.25 - 0.03;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, i = k * 4, p = full.piece[k], mine = full.stuff[k] >= 0 && its[p];
    if (full.stuff[k] >= 0 && !mine) continue;
    const o = Math.hypot(x - face[0], (y - face[1]) * 0.9) / 120 + 0.34 * (1 - gone) ** 0.5 * (rough(x, y) - 0.35);
    if (mine && o < R) { if (o > R - 0.05 && hash(x, y, 93) > 0.45) a.set(ASH[4], i); continue; }
    for (let q = 0; q < 4; q++) a[i + q] = c[i + q];
    full.stuff[k] = -1;
  }
}
export function paintSolid(b: Solid7, view: PaintView, C = KA_CANVAS, going?: { h: HushPose; bare: Solid7 }): { px: Px; ax: number; ay: number; at: (p: V3) => [number, number] } {
  const st = stage(view, C.ax, C.ay, C), dr = paint7(b, st, [], C.w, C.h, null);
  coldEdge(b, dr);
  if (going) {
    const bare = paint7(going.bare, stage(view, C.ax, C.ay, C), [], C.w, C.h, null);
    coldEdge(going.bare, bare);
    breathOff(dr, bare, st.at(at3(going.h.head, going.h.face[0], 5)) as [number, number], going.h.breath as number);
  }
  edge(dr.px, ENEMY_RIM);
  return { px: dr.px, ax: C.ax, ay: C.ay, at: (p) => st.at(p) as [number, number] };
}
/** HIM, one moment, from one side. */
export const paintKa = (fr: KaFrame, view: PaintView): ReturnType<typeof paintSolid> => {
  const g = fr.hush?.breath ?? 0;
  if (g >= 0.995) return paintSolid(solidOf({ ...fr, hush: null }).b, view);
  return paintSolid(solidOf(fr).b, view, KA_CANVAS, g > 0 ? { h: fr.hush!, bare: solidOf({ ...fr, hush: null }).b } : undefined);
};
/** THE HUSH BY ITSELF, one moment, from one side. */
export const paintHush = (h: HushPose, t: number, view: PaintView): ReturnType<typeof paintSolid> => paintSolid((h.breath ?? 0) >= 0.995 ? new Solid7() : hushAlone(h, t), view, KA_CANVAS, h.breath ? { h, bare: new Solid7() } : undefined);
export { reach };
