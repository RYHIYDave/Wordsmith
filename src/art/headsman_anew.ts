// THE HEADSMAN PAINTED ANEW: floor 2's boss, the same man, his bones, his size, his axe's size and every move's time as they were
// (art/headsman2.ts, headsman2_moves.ts), as a solid of flat pieces under one light from the upper left (art/anew_solid.ts). His cloth:
// art/headsman_anew_cloth.ts; what he is painted in and when: art/headsman_anew_moves.ts. In the game behind HEADSMAN_ANEW, off.
// WHO HE IS stays: lean and wiry, a tall blood-red hood with nobody in it, a long close coat, a long axe with a broad solid blade.
// WHAT IS NEW: he is TALL (art/headsman_anew_tall.ts); black leather in hard folds, scuffed at its edges, lined blood-red, open before over a long wound
// leg; hands with fingers, closed round the haft; a blade that takes the light as one clean plane, with a ground edge; A CLOSE HOOD, no peak: a seam
// over the crown and a torn slit with two hot points in it; and A MANTLE of the same red, torn into six strips that stream from his shoulders.
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { AXE2_LEN, BLADE_OUT, BLADE_TALL, D, H2_BODY as B, HAFT_TOP, SPIKE, axe2Of } from './headsman2';
import type { Hung } from './headsman_anew_cloth';
import { COLS, LINKS, ROWS, STRIPS, beltOf, edgeOf } from './headsman_anew_cloth';
import type { Moment } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

/** His canvas: today's (art/headsman2.ts H2_CANVAS), with room on every side for what his blade leaves in the air. */
export const HA_CANVAS = { w: 756, h: 600, ax: 348, ay: 392 };
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

// --- WHAT HE IS MADE OF: seven tones each, darkest first --------------------------------------------------------------------------------------
const COAT = ramp7('#05021a', '#0a0620', '#120a2a', '#1e1238', '#322048', '#5c5c88', '#a4b0cc');
/** Where it is scuffed: the edges, the elbows. */
const SCUFF = ramp7('#0e0820', '#1c1230', '#35233c', '#583e48', '#826050', '#ac8a6a', '#d0b08a');
const LINING = ramp7('#2c0626', '#540a30', '#8a1034', '#a81636', '#c4263a', '#d63a42', '#ea6452');
const HOOD = ramp7('#0e0420', '#1c0828', '#320a30', '#520c32', '#7c1230', '#ae1e34', '#dc4640');
const WRAP = ramp7('#050214', '#0a061c', '#120c2a', '#1e163a', '#33284c', '#524866', '#84809a');
const BOOT = ramp7('#040110', '#080416', '#0e0820', '#160e2c', '#20163a', '#2e2450', '#443c6a');
const WOOD = ramp7('#140a26', '#2a1634', '#4a2a40', '#744a48', '#a27256', '#cea070', '#f2d2a0');
const IRON = ramp7('#0e0c28', '#1e1c42', '#383860', '#5c607e', '#8a92a4', '#bcc6ca', '#f0f4ec');
export const STEEL7 = ramp7('#141238', '#262858', '#3c4274', '#58648e', '#7888a8', '#a8bac8', '#e4eee8');
const GROUND = ramp7('#8088ac', '#98a4c0', '#b4c2d2', '#d2dee0', '#eaf2ea', '#fafcf2', '#fffff8');
const BLACK = ramp7('#070314', '#070314', '#090416', '#0b0518', '#0b0518', '#0b0518', '#0b0518');
export const HOT7 = ramp7('#4c0c46', '#8c1058', '#d0206a', '#ff4f8a', '#ff8a94', '#ffb8a0', '#fff0dc');
const WARM = ramp7('#3c0c40', '#7a1652', '#bc2c60', '#f0586c', '#ff9470', '#ffcc90', '#fff2cc');

export interface HaExtra {
  /** His own axe lies or falls by itself: its foot, its way, its edge's way. */
  axe?: { butt: V3; way: V3; out: V3 } | null;
  /** The edge led round and the blade's face kept to the eye (art/headsman2.ts `Painted2`). */
  lead?: number;
  /** How lit his eyes are (1), how far his left hand is closed when it holds nothing. */
  eyes?: number;
  curl?: number;
  /** HIS DEATH: how far each part of him is gone out of his clothes (0 a man, 1 cloth on the floor), and the hood where it lies. */
  gone?: number;
  hood?: { c: V3; f: V3; l: V3; u: V3 } | null;
  /** A whetstone in his left hand, and so on: anything more of his scene's own. */
  more?: (b: Solid7, m: { stone: number; black: number }) => void;
}

/** The coat's hem, how far up each fold is torn (of its last row). */
const TORN = { L: [0.3, 0.1, 0, 0.28, 0.42, 0.16, 0.05, 0.3, 0.2], R: [0.1, 0.34, 0.4, 0.12, 0, 0.26, 0.44, 0.3, 0.2] } as const;
/** A sleeve's or a leg's rings from `a` to `c` with a bend at `m`. */
const limbRing = (c: V3, t: V3, ref: V3, rx: number, ry: number, n: number, tn = 0, f?: (j: number) => number): V3[] => {
  const x = sq(ref, t), y = cross(t, x);
  return ring(c, mul(x, rx), mul(y, ry), n, f ? (_d, j) => f(j) : undefined, tn);
};

/** Fingers closed round the haft: at `g` along `ax`, the hand come to it from `from`. */
function gripHand(b: Solid7, nm: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.3 * big, wd * 0.88), P(deg, r + 2.3 * big, -wd * 0.88)];
  b.loft(`${nm}palm`, m, [pal(-58, 2.1 * big), pal(0, 2.9 * big), pal(56, 2.9 * big)], { cap: [true, true], dk: () => 0.03 });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.55 * big;
    const pts = [40, 100, 156, [214, 230, 224, 204][i]].map((deg, j) => P(deg, r + [1.9, 1.7, 1.35, 1.05][j], h - j * 0.45));
    b.loft(`${nm}f${i}`, m, along(pts.map((p, j) => ({ p, x: 1.08 - j * 0.1, y: 1.0 - j * 0.08 })), ax, 4, 45), { cap: [true, true], dk: (k) => (k === 0 ? 0.07 : 0) - (i % 2) * 0.03 });
  }
  const th = [P(-48, r + 2.1 * big, 1.9 * big), P(-104, r + 1.8, 3.5 * big), P(-160, r + 1.2, 4.0 * big)];
  b.loft(`${nm}th`, m, along(th.map((p, j) => ({ p, x: 1.25 - j * 0.25, y: 1.2 - j * 0.25 })), ax, 4, 45), { cap: [true, true] });
}
/** An open hand in black leather: from the wrist `w` along `d`, its back toward `n`; `curl` 0 spread to 1 shut. */
function openHand(b: Solid7, nm: string, m: number, w: V3, d: V3, n: V3, side: number, curl: number, big: number): void {
  const a = norm(cross(n, d)), S = 4.0 * big;
  const pal = (h: number, wd: number, th: number): V3[] => [[-1, -0.6], [-1, 0.6], [0, 1], [1, 0.6], [1, -0.6], [0, -0.8]].map(([u, v]) => at3(w, d, h, a, u * wd, n, v * th));
  b.loft(`${nm}palm`, m, [pal(-0.6, 1.5 * big, 1.2 * big), pal(S * 0.45, 2.1 * big, 1.2 * big), pal(S, 2.4 * big, 0.95 * big)], { cap: [true, true], dk: () => 0.03 });
  const finger = (f: string, base: V3, dir: V3, nn: V3, L: number, bend: number, r: number): void => {
    const ax = norm(cross(nn, dir));
    let p = base, v = dir;
    const pts: V3[] = [p];
    [0.42, 0.33, 0.25].forEach((q, j) => { v = turn(v, ax, j === 0 ? bend * 0.6 : bend); p = at3(p, v, L * q); pts.push(p); });
    b.loft(f, m, along(pts.map((q, i) => ({ p: q, x: r * [1.1, 1.02, 0.9, 0.5][i], y: r * [1.1, 1.02, 0.9, 0.5][i] })), nn, 4, 45), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) {
    const k = (i - 1.5) / 1.5, dir = norm(at3(d, a, k * Math.tan(22 * D) * (1 - 0.7 * curl), n, 0.1 * (1 - curl)));
    finger(`${nm}f${i}`, at3(w, d, S, a, k * 1.85 * big), dir, norm(sub(n, mul(dir, dot(n, dir)))), [5.0, 5.8, 5.6, 4.5][i] * big, mixn(13, 80, curl), 0.98 * big);
  }
  const dir = norm(at3(mul(d, 0.62), a, side * mixn(0.95, 0.35, curl), n, -0.35 * curl - 0.05));
  finger(`${nm}th`, at3(w, d, S * 0.3, a, side * 1.9 * big), dir, norm(sub(n, mul(dir, dot(n, dir)))), 4.8 * big, mixn(6, 44, curl), 1.05 * big);
}

/** How far the blade's edge stands from the haft at `y` of its height (-1 to 1), and its height so far out: as today's, to the length. */
const edgeX = (y: number): number => BLADE_OUT + 1.5 - 5 * y * y;
const NICK: Readonly<Record<number, number>> = { 3: 0.9, 9: 1.5, 13: 0.8 };
/** THE AXE from its foot along `pt`, its blade out along `out`. */
export function axeSolid(b: Solid7, m: { wood: number; iron: number; steel: number; edge: number; red: number }, butt: V3, pt: V3, out: V3, hang?: V3): void {
  const n = norm(cross(pt, out)), eye = at3(butt, pt, AXE2_LEN);
  const hx = (h: number, r: number): V3[] => ring(at3(butt, pt, h), mul(out, r * 1.12), mul(n, r), 6, undefined, 30);
  // the haft: dark wood, worn pale where his hands go
  b.loft('haft', m.wood, [0, 12, 22, 36, 46, 60, 74, 88, AXE2_LEN + HAFT_TOP].map((h) => hx(h, 1.62)), { cap: [true, true], dk: (i) => [0.1, 0.14, 0, 0.06, 0.12, 0.04, -0.02, -0.06][i] });
  for (const [i, h] of [16, 40, 66, 84].entries()) b.loft(`band${i}`, m.iron, [hx(h - 1.2, 2.3), hx(h + 1.2, 2.3)], { cap: [true, true] });
  b.loft('spike', m.iron, [hx(5, 2.2), hx(2, 2.5), hx(-1, 2.1), hx(-SPIKE, 0.35)], { cap: [true, true] });
  b.loft('cap', m.iron, [hx(AXE2_LEN + HAFT_TOP - 1.5, 2.2), hx(AXE2_LEN + HAFT_TOP + 0.8, 2.4), hx(AXE2_LEN + HAFT_TOP + 2.4, 1.0)], { cap: [true, true] });
  // its head: the eye and the poll, one block of iron, chamfered
  b.block('head', m.iron, at3(eye, pt, 1.5, out, -0.6), mul(out, 3.6), mul(n, 3.1), mul(pt, 6.2));
  b.loft('poll', m.iron, [[-4.2, 3.4], [-7.6, 4.4], [-8.6, 3.6]].map(([x, h]) => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([p, q]) => at3(eye, out, x, n, p * 2.4, pt, 1.5 + q * h))), { cap: [true, true] });
  // THE BLADE: two broad sides, each one clean plane, thick at the eye and thin at the edge; then the ground bevel, two dots wide
  const Y = 16, half = BLADE_TALL / 2, neck = 5.4, U = [0, 0.3, 0.55, 0.78, 1];
  const P = (u: number, j: number, side: number): V3 => {
    const y = (j / Y) * 2 - 1, ex = edgeX(y) - 3.4 - (NICK[j] ?? 0) * 0.3;
    const x = mixn(2.6, ex, u), h = neck + (half - neck) * u ** 1.55, th = mixn(2.5, 1.05, u);
    return at3(eye, out, x, pt, 1.5 + y * h, n, side * th);
  };
  const E = (j: number): V3 => { const y = (j / Y) * 2 - 1; return at3(eye, out, edgeX(y) - (NICK[j] ?? 0), pt, 1.5 + y * half); };
  const plane = (p: V3, q: V3, r: V3, t: V3, no: V3, dk: number): void => { b.tri('blade', m.steel, p, q, r, dk, -1, undefined, no); b.tri('blade', m.steel, p, r, t, dk, -1, undefined, no); };
  for (const side of [1, -1]) {
    for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j < Y; j++) plane(P(U[i], j, side), P(U[i + 1], j, side), P(U[i + 1], j + 1, side), P(U[i], j + 1, side), mul(n, side), i > 1 ? 0.05 : -0.04);
    for (let j = 0; j < Y; j++) b.quad('bevel', m.edge, P(1, j, side), E(j), E(j + 1), P(1, j + 1, side));
  }
  for (const j of [0, Y]) for (let i = 0; i + 1 < U.length; i++) b.quad('blade', m.steel, P(U[i], j, 1), P(U[i + 1], j, 1), P(U[i + 1], j, -1), P(U[i], j, -1), 0.04);
  for (const j of [0, Y]) b.tri('bevel', m.edge, P(1, j, 1), E(j), P(1, j, -1));
  if (hang) {
    const k = at3(eye, pt, -7, out, -1.4);
    b.loft('tassel', m.red, along([{ p: k, x: 1.0, y: 1.0 }, { p: at3(k, hang, 4), x: 1.7, y: 1.3 }, { p: at3(k, hang, 10), x: 2.2, y: 1.2 }], n, 4, 45), { cap: [true, true] });
  }
}

export interface Built { b: Solid7; axe: { butt: V3; eye: V3; edge: V3; horns: readonly [V3, V3]; out: V3; spike: V3; pt: V3 } | null; eyes: V3[] }

/** HIM, BUILT: the moment's bones, his cloth as it hangs. */
export function buildHa(m: Moment, w: Hung, x: HaExtra = {}, eye?: V3): Built {
  const { s, q } = m;
  const b = new Solid7();
  b.fire = WARM;
  const coat = b.stuff({ ramp: COAT, gain: 1.3, lift: -0.105, edge: false, whole: 5 });
  const sleeve = b.stuff({ ramp: COAT, gain: 1.3, lift: -0.095, edge: false, whole: 4 });
  const scuff = b.stuff({ ramp: SCUFF, gain: 1.4, lift: -0.05, bold: 1.5 });
  const cold = b.stuff({ ramp: COAT, gain: 1.9, lift: 0.11, bold: 1.3 });
  const lining = b.stuff({ ramp: LINING, gain: 1.2, lift: -0.03, whole: 4 });
  const hood = b.stuff({ ramp: HOOD, gain: 1.6, lift: -0.09, edge: true, whole: 4 });
  // (the mantle's own)
  const caped = b.stuff({ ramp: HOOD, gain: 1.5, lift: -0.12, edge: true, whole: 5, seam: 1.4 });
  const ridge = b.stuff({ ramp: HOOD, gain: 1.6, lift: 0.07, bold: 1.5, edge: true });
  const wrap = b.stuff({ ramp: WRAP, gain: 1.35, lift: -0.02, edge: true, whole: 3 });
  // (his boots: dark in every light, and one cold light on each)
  const boot = b.stuff({ ramp: BOOT, gain: 0.95, lift: -0.13, edge: true, whole: 4, takes: 0.25 });
  const hands = b.stuff({ ramp: WRAP, gain: 1.35, lift: 0.04, bold: 1.6, edge: true });
  const wood = b.stuff({ ramp: WOOD, gain: 1.3, lift: -0.08, bold: 1.7 });
  const iron = b.stuff({ ramp: IRON, gain: 1.3, lift: -0.08, gloss: 0.9, shine: 1, bold: 1.3 });
  const steel = b.stuff({ ramp: STEEL7, gain: 1.15, lift: -0.03, gloss: 0.985, shine: 1, whole: 6, least: 2 });
  const ground = b.stuff({ ramp: GROUND, gain: 1.1, lift: 0.25, bold: 2.4, least: 3, takes: 0 });
  const black = b.stuff({ ramp: BLACK, takes: 0 });
  const hot = b.stuff({ ramp: HOT7, takes: 0, glows: true, bold: 1.8, paint: (u, _v, tn) => Math.round(u) - tn });
  const gone = x.gone ?? 0, slack = 1 + 0.45 * gone, man = gone < 0.02;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  const eyes: V3[] = [];

  // --- HIS LEGS: lean, in leather; tall boots, turned down at the knee -----------------------------------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const hip = S === 'L' ? s.hipL : s.hipR, knee = S === 'L' ? s.kneeL : s.kneeR, ankle = S === 'L' ? s.ankleL : s.ankleR;
    const heel = S === 'L' ? s.heelL : s.heelR, toe = S === 'L' ? s.toeL : s.toeR;
    const ud = norm(sub(knee, hip), [0, 0, -1]), sd = norm(sub(ankle, knee), [0, 0, -1]), ref = norm(sub(toe, heel), hf);
    if (man) {
      b.loft(`leg${S}`, sleeve, [limbRing(hip, ud, ref, 5.6, 5.2, 6, 30), limbRing(lerp3(hip, knee, 0.5), ud, ref, 5.0, 4.5, 6, 30), limbRing(at3(knee, ud, -1), norm(add(ud, sd)), ref, 4.4, 4.1, 6, 30), limbRing(at3(knee, sd, 4), sd, ref, 4.3, 4.0, 6, 30)], { cap: [true, true], dk: (i) => (i === 1 ? 0.05 : -0.02) });
    }
    // (the boot: its cuff, the calf, the ankle; with nobody in it, it slumps)
    b.loft(`boot${S}`, boot, Array.from({ length: 9 }, (_, i) => { const k = i / 8, w0 = [4.3, 4.5, 4.6, 4.4, 4.0, 3.5, 3.1, 2.9, 3.2][i] + (i % 2) * 0.35; return limbRing(at3(lerp3(lerp3(knee, ankle, 0.66 * gone), ankle, 0.1 + 0.9 * k), sd, k), sd, ref, w0, w0 * 0.93, 7); }), { back: black, cap: [man, true], dk: (i, j) => (i % 2 ? -0.02 : 0.07) + (j === 0 ? 0.03 : 0) });
    const fwd = norm(sub(toe, heel), [1, 0, 0]);
    const side3 = norm(Math.abs(fwd[2]) < 0.95 ? [-fwd[1], fwd[0], 0] : cross(hu, fwd), [0, 1, 0]);
    const steep = clamp((Math.abs(fwd[2]) - 0.35) / 0.4), up3 = norm(add(mul([0, 0, 1], 1 - steep), mul(cross(fwd, side3), steep)), [0, 0, 1]);
    const L = len(sub(toe, heel)), sole = (d: number, wd: number, h: number): V3[] => [at3(heel, fwd, d, side3, -wd, up3, 0.1), at3(heel, fwd, d, side3, wd, up3, 0.1), at3(heel, fwd, d, side3, wd * 0.72, up3, h), at3(heel, fwd, d, side3, -wd * 0.72, up3, h)];
    b.loft(`foot${S}`, boot, [sole(-1.2, 2.4, 4.6), sole(L * 0.32, 2.9, 5.6), sole(L * 0.7, 3.3, 3.4), sole(L + 1.6, 1.7, 1.6)], { cap: [true, true], dk: () => 0.02 });
    if (man) { const o = mul(fwd, 1), c = [0.3, 0.52, 0.74].map((k) => at3(lerp3(knee, ankle, k), o, 4.7 - 2.0 * k)); b.loft(`bootlight${S}`, cold, c.map((p, i) => [at3(p, side3, -0.55 + 0.15 * i), at3(p, side3, 0.45 - 0.1 * i)]), { open: true, back: cold }); }
  }

  // --- THE COAT'S TWO SKIRTS, as they hang: old leather without, blood-red within ------------------------------------------------------------
  for (const [S, g0, sd] of [['L', w.L, 1], ['R', w.R, -1]] as const) {
    const g1 = g0.map((r) => r.slice());
    g1[ROWS - 1] = g1[ROWS - 1].map((p, j) => lerp3(p, g1[ROWS - 2][j], TORN[S][j]));
    const g = sd > 0 ? g1 : g1.map((r) => r.slice().reverse());
    const J = (j: number): number => (sd > 0 ? j : COLS - 2 - j);
    // (each fold one plane from belt to hem, not a patch a row: a row's light is that of its neighbours too)
    const raw = Array.from({ length: ROWS - 1 }, (_, i) => Array.from({ length: COLS - 1 }, (_q, j) => norm(cross(sub(g[i + 1][j + 1], g[i][j]), sub(g[i][j + 1], g[i + 1][j])), [1, 0, 0])));
    for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < COLS - 1; j++) {
      let no: V3 = [0, 0, 0];
      for (let k = -2; k <= 2; k++) if (raw[i + k]) no = add(no, mul(raw[i + k][j], [1, 0.75, 0.4][Math.abs(k)]));
      no = norm(no, raw[i][j]);
      if (dot(no, raw[i][j]) < 0.5) no = raw[i][j];
      const dk = [0.05, 0.02, -0.08, 0.05, 0.02, -0.08, 0.04, 0.0][J(j)] + (i === ROWS - 2 ? 0.02 : 0);
      b.tri(`skirt${S}`, coat, g[i][j], g[i + 1][j], g[i + 1][j + 1], dk, lining, undefined, no);
      b.tri(`skirt${S}`, coat, g[i][j], g[i + 1][j + 1], g[i][j + 1], dk, lining, undefined, no);
    }
    // (hard narrow cold lights down its folds)
    const strip = (j: number, wd: number, m: number, up: number, from: number): void => {
      const row = g.map((q, i) => { const a = q[Math.max(0, j - 1)], c = q[Math.min(COLS - 1, j + 1)], e = norm(sub(c, a)), v = norm(sub(g[Math.min(ROWS - 1, i + 1)][j], g[Math.max(0, i - 1)][j])), o = norm(cross(v, e)), k = wd * (0.55 + 0.45 * Math.sin(i * 1.7 + j)); return [at3(q[j], e, j === 0 ? 0 : -k, o, up), at3(q[j], e, j === COLS - 1 ? 0 : k, o, up)]; });
      b.loft(`strip${S}${j}`, m, row.slice(from), { open: true, back: lining });
    };
    for (const j of [1, 4, 7]) strip(sd > 0 ? j : COLS - 1 - j, 0.75, cold, 0.45, 1);
    // (its hem: dark and wet, a cold light on it here and there)
    const hem = g[ROWS - 1], up = g[ROWS - 2];
    const lip = (k: number): V3 => { const j = Math.min(COLS - 2, Math.floor(k)), p = lerp3(hem[j], hem[j + 1], k - j); return at3(p, norm(sub(p, at3(beltOf(s), [0, 0, 1], p[2] - beltOf(s)[2])), hf), 0.7); };
    for (const k0 of sd > 0 ? [2.1, 6.3] : [3.4]) { const k = sd > 0 ? k0 : COLS - 1 - k0 - 0.7, v = norm(sub(up[Math.round(k)], hem[Math.round(k)])); b.loft(`hem${S}${k0}`, cold, [[lip(k), at3(lip(k), v, 1.3)], [lip(k + 0.35), at3(lip(k + 0.35), v, 1.5)], [lip(k + 0.7), at3(lip(k + 0.7), v, 1.1)]], { open: true, back: cold }); }
  }

  // --- HIS TRUNK: the coat close over it, a high collar, the belt, the strap slantwise ----------------------------------------------------------
  const c0 = beltOf(s), be = s.belly;
  const N = 12, flat = (j: number): number => (j === 0 ? 0.97 : 1);
  const rows: V3[][] = [
    ring(at3(c0, hu, -3.5), mul(hf, 7.5 + 5 * gone), mul(hl, 10.7 + 5 * gone), N, undefined, 15),
    ring(at3(c0, hu, 1.0), mul(hf, 7.2), mul(hl, 10.6), N, undefined, 15),
    ring(at3(s.waist, be[2], 2), mul(be[0], 7.4), mul(be[1], 11.0), N, undefined, 15),
    ring(at3(s.ribs, cu, 1.5), mul(cf, 8.4 * slack), mul(cl, 12.6 * slack), N, (_d, j) => flat(j), 15),
    ring(lerp3(s.ribs, s.neck, 0.62), mul(cf, 8.2 * slack), mul(cl, 14.6 * slack), N, undefined, 15),
    ring(at3(s.neck, cu, -1.0), mul(cf, 5.6), mul(cl, 9.8), N, undefined, 15),
    ring(at3(s.neck, cu, 2.0), mul(cf, 4.8), mul(cl, 5.4), N, undefined, 15),
  ];
  if (gone < 0.98) {
    // (from the throat down, so that its outside is its outside)
    b.loft('trunk', coat, rows.slice().reverse(), { cap: [true, true], dk: (i, j) => (j === 0 || j === 11 ? -0.05 : 0) + (i < 2 ? 0.05 : i === 3 ? -0.03 : 0.01) });
    const strapAt = (k: number, wd: number): V3 => {
      // (from his left shoulder over the chest to his right hip, lying on the coat)
      const up = mixn(1, 0, k), y = mixn(0.66, -0.86, k), row = mixn(4.7, 1.2, k), i = Math.min(5, Math.floor(row)), f = row - i;
      const ctr = lerp3(at3(s.neck, cu, -1), c0, k), wY = mixn(11.6, 10.6, k), wX = mixn(8.0, 7.2, k), a = Math.asin(clamp(y, -1, 1));
      const X = norm(lerp3(cf, hf, k)), Yv = norm(lerp3(cl, hl, k)), Z = norm(lerp3(cu, hu, k));
      void up; void i; void f;
      return at3(at3(ctr, X, Math.cos(a) * wX + 1.7, Yv, y * wY), Z, wd * 0.8, Yv, wd * 0.6);
    };
    b.loft('strap', wrap, Array.from({ length: 7 }, (_, i) => [strapAt(i / 6, -1.7), strapAt(i / 6, 1.7)]), { open: true, dk: () => 0.05 });
    b.block('buckle', iron, strapAt(0.46, 0), mul(cf, 0.9), mul(norm(add(cl, mul(cu, 0.6))), 2.0), mul(norm(add(cu, mul(cl, -0.6))), 2.0));
    // the sash wound round him, blood-red, and its two tails on his left thigh, lying on the skirt as it swings
    b.loft('sash', hood, [ring(at3(c0, hu, 2.4), mul(hf, 7.8), mul(hl, 11.2), N, undefined, 15), ring(at3(c0, hu, -0.2), mul(hf, 8.2), mul(hl, 11.6), N, undefined, 15), ring(at3(c0, hu, -2.8), mul(hf, 8.1), mul(hl, 11.5), N, undefined, 15)], { cap: [true, true], dk: (_i, j) => (j % 3 ? -0.02 : 0.05) });
    for (const [k, j0, upto] of [[0, 3, 5], [1, 4, 4]] as const) {
      const g = w.L, line = Array.from({ length: upto }, (_, i) => {
        const p = g[i][j0], e = norm(sub(g[i][j0 + 1], g[i][j0 - 1])), v = norm(sub(g[Math.min(ROWS - 1, i + 1)][j0], g[Math.max(0, i - 1)][j0])), o = norm(cross(v, e));
        const out = dot(o, sub(p, at3(c0, [0, 0, 1], p[2] - c0[2]))) < 0 ? mul(o, -1) : o, c = at3(p, out, 1.5 + k * 0.5);
        return [at3(c, e, -2.0 + i * 0.15), at3(c, e, 2.0 - i * 0.1)];
      });
      b.loft(`tail${k}`, hood, line, { open: true, back: lining, dk: (i) => (i % 2 ? -0.05 : 0.02) });
    }
  }

  // --- HIS ARMS: the coat's sleeves close to him, worn pale at shoulder and elbow; from the cuff on black leather, wound ----------------------------
  const ax = x.axe === null ? null : x.axe ? { butt: x.axe.butt, pt: x.axe.way, out: x.axe.out } : m.bare ? null : ((): { butt: V3; pt: V3; out: V3 } => { const a = axe2Of(s, q, x.lead ?? 0); return { butt: a.butt, pt: s.point, out: a.out }; })();
  if (man) for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR;
    const ud = norm(sub(el, sh)), fd = norm(sub(hand, el)), bendV = norm(add(ud, fd), ud);
    const ref = sq(norm(sub(lerp3(sh, hand, 0.5), el), cf), ud);
    const RR = (c: V3, t: V3, rx: number, ry: number): V3[] => limbRing(c, t, ref, rx, ry, 7);
    b.loft(`arm${S}`, sleeve, [RR(at3(sh, ud, -3.4), ud, 2.8, 3.0), RR(at3(sh, ud, -1), ud, 4.7, 4.9), RR(at3(sh, ud, 5), ud, 4.4, 4.4), RR(lerp3(sh, el, 0.66), ud, 3.7, 3.5), RR(at3(el, ud, -1), bendV, 3.9, 3.7), RR(at3(el, fd, 4.5), fd, 3.9, 3.6), RR(lerp3(el, hand, 0.44), fd, 3.7, 3.5)], { cap: [true, true], dk: (i) => [0.04, 0.03, 0, -0.03, 0.02, 0.0][i] });
    // (one hard cold light down the sleeve's own edge)
    { const q = [at3(sh, ud, 1), at3(lerp3(sh, el, 0.5), ud, 0), at3(el, ud, -3)], o = mul(ref, -1), w0 = norm(cross(ud, o)); b.loft(`sheen${S}`, cold, q.map((c, i) => [at3(c, o, 4.5 - i * 0.35, w0, -0.7), at3(c, o, 4.5 - i * 0.35, w0, 0.7)]), { open: true }); }
    b.ball(`elbow${S}`, scuff, at3(el, norm(sub(ud, fd), ud), 1.9), mul(ud, 2.3), mul(norm(cross(ud, ref)), 2.4), mul(norm(sub(ud, fd), ud), 2.4), 3, 6);
    b.loft(`turn${S}`, lining, [RR(lerp3(el, hand, 0.36), fd, 4.2, 4.0), RR(lerp3(el, hand, 0.5), fd, 4.7, 4.5)], { cap: [true, true], dk: () => -0.1 });
    // (the forearm wound in black leather: a turn light, a turn dark)
    const W = Array.from({ length: 6 }, (_, i) => RR(at3(el, fd, mixn(len(sub(hand, el)) * 0.46, len(sub(hand, el)) - 2.6, i / 5)), fd, mixn(3.5, 2.7, i / 5) + (i % 2) * 0.35, mixn(3.3, 2.5, i / 5) + (i % 2) * 0.35));
    b.loft(`wound${S}`, wrap, W, { cap: [true, true], dk: (i) => (i % 2 ? -0.03 : 0.06) });
    const near = ax ? add(ax.butt, mul(ax.pt, dot(sub(hand, ax.butt), ax.pt))) : null;
    const h = near && ax ? dot(sub(near, ax.butt), ax.pt) : 0;
    if (near && ax && len(sub(near, hand)) < 3.2 && h > -SPIKE && h < AXE2_LEN + HAFT_TOP) gripHand(b, `hand${S}`, hands, near, ax.pt, sub(el, near), 1.6, 1.12);
    else {
      // (open: the back of it up and out)
      const n0 = sq(add(mul([0, 0, 1], 1 - Math.abs(fd[2])), add(mul(left ? cl : mul(cl, -1), 0.5 + Math.max(0, -fd[2])), mul(cf, 0.2))), fd);
      openHand(b, `hand${S}`, hands, at3(hand, fd, -2.4), fd, n0, left ? -1 : 1, x.curl ?? (left ? 0.75 : 0.3), 1.05);
    }
  }

  // (nobody in it: the sleeves hang empty from the shoulders and lie where they come to the floor)
  if (!man) for (const S of [1, -1]) {
    const sh = S > 0 ? s.shoulderL : s.shoulderR, o = mul(cl, S), fall = (d: number): V3 => { const z = sh[2] - d, over = Math.max(0, 2.4 - z); return at3([sh[0], sh[1], Math.max(2.4, z)], o, 2 + over * 0.8, cf, over * 0.35); };
    const pts = [0, 7, 15, 23, 31].map(fall);
    b.loft(`arm${S}`, lining, along(pts.map((p, i) => ({ p, x: [5.2, 5.4, 4.8, 4.8, 5.4][i], y: [4.6, 3.6, 2.8, 2.4, 2.4][i] })), cf, 7), { back: sleeve, cap: [true, false], dk: (i) => (i % 2 ? -0.05 : 0.04) });
  }

  // --- THE HOOD'S SHOULDER CAPE: heavy red cloth over his shoulders, its hem torn in few big tongues --------------------------------------------------
  if (gone < 0.98) {
    const M = 14, k0 = 1 - 0.45 * gone, k1 = 1 - 0.2 * gone;
    const edgeAt = (drop: number, fx: number, wy: number, z0: number): V3[] => Array.from({ length: M }, (_, j) => {
      const a = ((j + 0.5) / M) * 360 * D, c = Math.cos(a), r = Math.sin(a);
      let p = at3(s.neck, cf, c * fx * k1 - 0.4, cl, r * wy * k1, cu, z0 - drop * (0.72 + 0.28 * Math.abs(r)));
      if (man) for (const S of [1, -1]) {
        const g = clamp(r * S - 0.25) / 0.75;
        if (g <= 0) continue;
        const sh = S > 0 ? s.shoulderL : s.shoulderR, ud = norm(sub(S > 0 ? s.elbowL : s.elbowR, sh));
        const up = clamp((ud[2] + 0.86) / 1.2), nn = sq(add(cu, mul(cl, S * 0.25)), ud);
        p = lerp3(p, at3(sh, ud, wy * 0.42 + drop * 0.12, nn, 6.6 - drop * 0.05, cf, c * fx * 0.75), g ** 0.8 * (0.3 + 0.7 * up));
      }
      return p;
    });
    const low = edgeAt(8.4 * k0, 9.4, 19.0, 0.9).map((p, j) => at3(p, cu, [-3.2, 1.4, -2.2, 1.6, -3.0, 1.2, -2.6, -2.6, 1.2, -3.0, 1.6, -2.2, 1.4, -3.2][j]));
    b.loft('cape', caped, [ring(at3(s.neck, cu, 3.4), mul(cf, 4.8), mul(cl, 5.2), M, undefined, 180 / M), edgeAt(2.0, 7.2, 13.0, 2.2), edgeAt(5.4, 9.0, 17.8, 1.4), low], { back: lining, dk: (i, j) => [0.05, -0.1, 0.04, 0.02, -0.09, 0.03, -0.03, -0.03, 0.03, -0.09, 0.02, 0.04, -0.1, 0.05][j] + (i === 2 ? 0.02 : 0) });
    // ITS SIX LONG STRIPS, torn from it: a ragged red wing behind him when he moves, each going its own way
    for (const [n, [deg, long]] of STRIPS.entries()) {
      const q = [lerp3(at3(s.neck, cu, -2), edgeOf(s, deg), 0.7), ...w.strips[n]], line = q.map((p, i) => {
        const v = norm(sub(q[Math.min(q.length - 1, i + 1)], q[Math.max(0, i - 1)]), [0, 0, -1]), o = norm(sub(p, at3(s.neck, cu, -14)), mul(cf, -1)), e = norm(cross(v, o), cl);
        const k = i / LINKS, wd = i === LINKS ? 0.35 : mixn(2.5, 1.2, k) * (0.72 + 0.56 * hash(i, n, 61)) * (long > 30 ? 1 : 0.86), off = (hash(i, n, 62) - 0.5) * 1.1;
        return [at3(p, e, off + wd, o, 0.5), at3(p, e, off - wd, o, 0.5)];
      });
      b.loft(`strip${n}`, caped, line, { open: true, back: lining, dk: (i) => (n % 2 ? -0.05 : 0.02) + (i % 3 === 1 ? 0.03 : -0.02) });
    }
  }

  // --- THE HOOD: close on the skull; behind it falls from the crown straight onto the shoulders -----------------------------------------------------------
  {
    const H = x.hood;
    let [ff, fl, fu] = H ? [H.f, H.l, H.u] : s.face;
    if (eye && !H && gone < 0.02) {
      // (the hood's mouth a little round toward whoever looks on, as today's: the dark in it and its two points are his face)
      const cam = Math.atan2(dot(eye, fl), dot(eye, ff)) / D, k = Math.max(-34, Math.min(34, cam * 0.6)) * clamp((112 - Math.abs(cam)) / 30);
      ff = turn(ff, fu, k); fl = turn(fl, fu, k);
    }
    const c = H ? H.c : at3(s.head, ff, -0.3, fu, 0.4);
    const n = 14;
    const O = (x0: number, hw: number, up: number, dn: number, z: number, beak = 0, pinch = 0): V3[] => Array.from({ length: n }, (_, j) => {
      const a = (j / n) * Math.PI * 2, y = Math.sin(a), v = Math.cos(a);
      return at3(c, ff, x0 + beak * Math.max(0, v) ** 2 - (v < 0 ? -v * 1.4 : 0), fl, y * hw * (v < 0 ? 1 - 0.4 * v * v : 1 - pinch * v * v), fu, z + (v > 0 ? v * up : v * dn));
    });
    const DK = [0.05, -0.04, 0.02, 0.03, -0.05, -0.02, 0, 0, 0, -0.02, -0.05, 0.03, 0.02, -0.04];
    // (the mouth of it cut back at the brow, so that the dark and the two points in it are seen from above; the crown high behind it)
    const cap = [[-6.6, 2.6, 4.4, 4.6, 0.6], [-5.0, 4.8, 7.0, 7.6, 0.4], [-1.6, 6.0, 8.6, 9.4, 0.2], [2.2, 6.1, 8.5, 10.2, 0], [5.4, 5.3, 7.4, 10.8, -0.2], [7.4, 4.3, 5.8, 11.0, -0.5]] as const;
    b.loft('hood', hood, cap.map(([x0, hw, up, dn, z], i) => O(x0, hw, up, dn, z, i > 3 ? 0.5 : 0, 0.12)).reverse(), { cap: [false, true], dk: (i, j) => (i < 4 ? [0.03, -0.07, -0.03, 0.03, -0.07, -0.03, 0, 0, 0, -0.03, -0.07, 0.04, 0.02, -0.06][j] : -0.03) });
    // (one coarse seam over the crown, from the brow to the nape: a ridge, and its stitches across it)
    {
      const over = [[6.6, 6.6], [4.4, 8.2], [0.8, 9.1], [-2.4, 9.2], [-5.6, 8.2], [-7.9, 5.2], [-9.0, 0.6], [-9.3, -4.6]] as const, C = over.map(([d, u]) => at3(c, ff, d, fu, u));
      b.loft('seam', ridge, C.map((p, i) => { const o = norm(sub(p, at3(c, ff, -1.5))), h = [0.7, 1.4, 1.7, 1.7, 1.7, 1.6, 1.4, 0.6][i]; return [at3(p, fl, -1.15), at3(p, o, h), at3(p, fl, 1.15)]; }), { open: true, dk: (_i, j) => (j ? 0.06 : -0.1) });
      for (let i = 0; i < 11; i++) { const u = (i + 0.5) / 11 * (C.length - 1), k = Math.floor(u), p = lerp3(C[k], C[k + 1], u - k), v = norm(sub(C[k + 1], C[k])); b.block(`stitch${i}`, caped, at3(p, norm(sub(p, c)), 0.45), mul(fl, 1.9), mul(v, 0.42), mul(norm(sub(p, c)), 0.35), -0.2); }
    }
    // THE LEATHER BEHIND: from the crown over the nape straight down onto his shoulders, one piece with the mantle, in three hard folds: no neck is seen
    {
      const K = 13, fold = (j: number): number => [0, 0.5, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0.5, 0][j];
      const back = (o: V3, X: V3, Y: V3, r: number, wy: number, f: number): V3[] => Array.from({ length: K }, (_, j) => { const a = (92 + (176 * j) / (K - 1)) * D, k = 1 + f * fold(j); return at3(o, X, Math.cos(a) * r * k, Y, Math.sin(a) * wy * k); });
      const H4 = [[8.7, -1.6, 3.0, 2.4, 0], [5.2, -1.6, 6.3, 6.5, 0.02], [0.4, -1.4, 7.5, 7.2, 0.05], [-5, -1.2, 7.9, 7.5, 0.08]] as const, rowsN = H4.map(([z, dx, r, wy, f]) => back(at3(c, ff, dx, fu, z), ff, fl, r, wy, f));
      if (gone < 0.1) {
        const e = at3(s.neck, cu, -1.6, cf, -0.6), mid = lerp3(at3(c, ff, -1, fu, -9), at3(s.neck, cu, 2.4), 0.5), X = norm(add(ff, cf), cf), Y = norm(add(fl, cl), cl);
        rowsN.push(back(mid, X, Y, 8.6, 8.6, 0.11), back(e, cf, cl, 9.6, 13.4, 0.1));
      } else rowsN.push(back(at3(c, ff, -0.8, fu, -9.5), ff, fl, 7.2, 7.2, 0.14));
      b.loft('nape', hood, rowsN, { open: true, back: lining, dk: (i, j) => (i < 1 ? 0 : [0.02, 0.05, -0.07, -0.1, 0.06, 0.04, -0.06, -0.09, 0.06, 0.03, -0.07, -0.04][j]) });
    }
    // (its mouth: a torn slit; no two places of its edge end alike)
    const T = [0.2, -0.5, 0.5, -0.9, 0.3, -1.1, 0.4, -0.3, 0.6, -0.8, 0.2, -1.0, 0.5, -0.4], torn = (q: V3[], k: number): V3[] => q.map((p, j) => at3(p, ff, T[j] * k));
    b.loft('brim', hood, [O(7.0, 4.6, 6.2, 11.2, -0.5, 0.5, 0.12), torn(O(8.3, 4.1, 5.6, 10.8, -0.5, 0.6, 0.12), 1.2), torn(O(7.8, 3.3, 4.4, 9.8, -0.6, 0.5, 0.12), 0.8)], { dk: (_i, j) => (j > 3 && j < 11 ? -0.05 : 0.05) });
    b.loft('dark', black, [torn(O(7.7, 3.4, 4.5, 9.9, -0.6, 0.5, 0.12), 0.8), O(3.6, 3.6, 4.4, 8.6, -0.6, 0, 0.1)], { cap: [false, true] });
    // (drawn tight round the neck, down into the mantle)
    if (gone < 0.1) b.loft('throat', hood, [ring(at3(c, ff, 0.4, fu, -7.4), mul(ff, 5.8), mul(fl, 5.2), 9), ring(lerp3(at3(c, fu, -7.4), at3(s.neck, cu, 2.4), 0.5), mul(cf, 4.8), mul(cl, 4.8), 9), ring(at3(s.neck, cu, 1.6), mul(cf, 5.6), mul(cl, 6.4), 9)], { dk: (i, j) => (j % 2 ? -0.05 : 0.02) - i * 0.03 });
    const lamp = x.eyes ?? 1;
    if (lamp > 0.08) for (const S of [1, -1]) {
      const e = at3(c, ff, 7.9, fl, S * 1.95, fu, -0.6), g = 0.72 + 0.26 * Math.min(2, lamp), t = lamp > 1.25 ? 6 : lamp > 0.5 ? 5 : 3;
      b.quad(`eye${S}`, hot, at3(e, fl, -g * 1.35, fu, -S * 0.35), at3(e, fu, -g * 0.75), at3(e, fl, g * 1.35, fu, S * 0.35), at3(e, fu, g * 0.75), 0, -1, [t, 0, t, 0]);
      b.glows.push({ a: at3(e, ff, 1.5), b: at3(e, ff, 1.5), r: 3.4 + 1.2 * lamp, k: 0.5 * Math.min(1.5, lamp) });
      eyes.push(e);
    }
  }

  // --- THE AXE ------------------------------------------------------------------------------------------------------------------------------------
  let axe: Built['axe'] = null;
  if (ax) {
    axeSolid(b, { wood, iron, steel, edge: ground, red: hood }, ax.butt, ax.pt, ax.out, norm(add([0, 0, -1], mul(m.come, -0.06))));
    const eye = at3(ax.butt, ax.pt, AXE2_LEN), at = (k: number): V3 => at3(eye, ax.out, BLADE_OUT - 3.5, ax.pt, 1.5 + k * (BLADE_TALL / 2 - 1));
    axe = { ...ax, eye, edge: at3(eye, ax.out, BLADE_OUT + 1, ax.pt, 1.5), horns: [at(1), at(-1)], spike: at3(ax.butt, ax.pt, -SPIKE) };
  }
  x.more?.(b, { stone: iron, black });
  return { b, axe, eyes };
}

/** HIM, PAINTED on a stage turned to his side (painted on no more of a canvas than he takes, and laid on his own). */
export function paintHa(g: Built, st: Stage, still?: Built | null, rim: string | null = ENEMY_RIM, can = HA_CANVAS): { px: Px; dr: Drawn7 } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const t of g.b.tris) for (const p of t.p) { const [x, y] = st.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const ox = Math.max(0, Math.floor(x0) - 4), oy = Math.max(0, Math.floor(y0) - 4), w = Math.min(can.w - ox, Math.ceil((x1 - ox + 6) / 64) * 64), h = Math.min(can.h - oy, Math.ceil((y1 - oy + 6) / 64) * 64);
  const small = paint7(g.b, stage(st.view, can.ax - ox, can.ay - oy, { w, h }), [], w, h, null, still?.b ?? null);
  if (rim) edge(small.px, rim);
  const N = can.w * can.h, px = new Px(can.w, can.h), dr: Drawn7 = { ...small, px, st, z: new Float32Array(N).fill(-Infinity), stuff: new Int32Array(N).fill(-1), piece: new Int32Array(N).fill(-1), tone: new Int8Array(N) };
  for (let y = 0; y < h; y++) {
    const a = y * w, b = (y + oy) * can.w + ox;
    px.d.set(small.px.d.subarray(a * 4, (a + w) * 4), b * 4);
    dr.z.set(small.z.subarray(a, a + w), b); dr.stuff.set(small.stuff.subarray(a, a + w), b); dr.piece.set(small.piece.subarray(a, a + w), b); dr.tone.set(small.tone.subarray(a, a + w), b);
  }
  return { px, dr };
}
void hash;
