// THE DRUMMER, BUILT TO MOVE: the old war elephant of the snow's first floor (its first picture: src/art/snow_drummer.ts), every part of it
// put by a pose: its back, four feet each where it stands, its head, its ears, the drum on its chains, and the trunk, a chain of 28 joints
// whose end is shod in iron. In its own lengths: 100 to the shoulder; `f` forward, `l` to its left, `u` up; `k` makes it the picture's size.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
const RIM = [1, 3, 5].map((i) => parseInt(ENEMY_RIM.slice(i, i + 2), 16)) as unknown as readonly [number, number, number];
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, bend, clamp01, crack, dot3, hash, len3, lerp, lerp3, mod, reach, seg, shadeOf } from './snow_kit';
import type { Canvas, Seg } from './snow_kit';
import { HIDE, ICE, LYING, WOOD, vnoise } from './snow_army';
import { Light } from './drummer_light';
import type { Stuff, Told } from './drummer_light';

export const BEAST_CANVAS: Canvas = { w: 1000, h: 780, ax: 500, ay: 560 };
const SKIN: Ramp = ['#1a1630', '#312a48', '#54485f', '#80707a', '#b6a29c'];
const IRON: Ramp = ['#14142a', '#282a48', '#464a6c', '#7a7c9c', '#d4ccd8'];
const TUSK: Ramp = ['#4a3850', '#846a70', '#bca08e', '#e8d0ac', '#fff2d4'];
const DRUM: Ramp = ['#6a4048', '#a87460', '#dcae88', '#f8dcb0', '#fff6de'];
const BLACKWOOD: Ramp = ['#120c18', '#261a26', '#42302e', '#664c3e', '#957258'];
const ROPE: Ramp = ['#2a1c24', '#4e3632', '#7c5a46', '#ac8662', '#d8b88c'];
const MAW: Ramp = ['#1c0818', '#3c1024', '#6c2234', '#a04448', '#cc7468'];

/** One foot: where its sole is, and how far its toes hang (degrees). */
export type Foot = readonly [f: number, l: number, u: number, toe?: number];
export interface BeastPose {
  /** Its back about its hind hips: pitched forward, leant to its left, turned to its left (degrees), and moved. */
  lean?: number; roll?: number; twist?: number; by?: V3;
  /** Fore left, fore right, hind left, hind right. */
  feet: readonly [Foot, Foot, Foot, Foot];
  /** Its head on its neck: bowed, leant to its left, turned to its left. */
  head?: V3;
  /** Each ear: 0 laid back along the neck, 1 thrown out square. */
  ears?: readonly [number, number];
  /** THE TRUNK, by the way it runs at places along it: how far along (0 to 1), how steep (90 straight up), how far to its left (degrees). */
  trunk: readonly (readonly [at: number, up: number, left: number])[];
  /** How far the club's middle is drawn onto the drum's skin (0 to 1), wherever the chain would leave it. */
  onto?: number;
  /** How the ears hang after themselves: their hem dragged behind (degrees), and the wave in them (how much, where). */
  drag?: number; wave?: readonly [number, number];
  /** HE HOLDS THE CLUB: 1 the trunk's end wound round its handle, 0 let go; and where it stands when it is let go (its head's middle, the way it points). */
  grip?: number; stuck?: readonly [at: V3, way: V3, k: number];
  mouth?: number;
  drum?: 'hung' | 'broken';
  /** How far the drum swings out from its breast (degrees), and how far its skin is driven in. */
  swing?: number; beat?: number;
  /** How far it is thrown out to its left (degrees). */
  sway?: number;
  tower?: boolean;
  /** Slabs of ice on its back and flanks. */
  slabs?: boolean;
  ice?: number;
  awake?: boolean;
}
/** ONE LENGTH OF TRUNK, whatever it does. */
export const LONG = 138;
const EYE: V3 = [0.6124, -0.6124, 0.5];
/** FROST AS IT LIES: snow on what looks up, rime along the edges and in the folds, bare stuff between; never in patches. `own`: a painter's word on
 *  the stuff itself, how many tones up or down. */
function rime(ice: number, own?: (h: Hit) => number, much = 1): (h: Hit) => Told | number {
  return (h) => {
    const n = ice >= 1 ? vnoise(h.p, 5, 71) * 0.55 + vnoise(h.p, 1.7, 72) * 0.45 : vnoise(h.p, 13, 71), up = h.n[2];
    if (up + (n - 0.5) * 0.5 > 1.18 - 0.34 * Math.min(1, ice) * much) return { stuff: 'snow', word: 0.4 };
    const w = own ? own(h) : 0, edge = dot3(h.n, EYE);
    if (ice >= 0.6 && edge < 0.1 + 0.2 * ice && up > -0.15 && n > 0.62 - 0.2 * ice) return { stuff: 'ice', word: 0.6 };
    if (ice >= 1 && w < -1 && n > 0.42) return { stuff: 'ice', word: 0.6 };
    return w;
  };
}
export interface Beast { d: Drawn; g: Fig; club: V3; root: V3; trunk: V3[]; hold: V3; drum: V3; rim: (out: number, a: number, r: number) => V3; long: number; off: number; chest: V3 }

/** The chain: from `root`, 28 joints, each as long as the last, the way it runs eased from place to place; then drawn to where it must be. */
export const JOINTS = 28;
export function chain(root: V3, keys: BeastPose['trunk'], long: number, to?: V3): { P: V3[]; off: number } {
  const way = (s: number): V3 => {
    let i = 0;
    while (i < keys.length - 2 && s > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    const t = clamp01((s - a[0]) / Math.max(1e-6, b[0] - a[0])), e = t * t * (3 - 2 * t) * 0.6 + t * 0.4;
    const up = lerp(a[1], b[1], e) * D, le = lerp(a[2], b[2], e) * D;
    return [Math.cos(up) * Math.cos(le), Math.cos(up) * Math.sin(le), Math.sin(up)];
  };
  let P: V3[] = [root];
  for (let i = 0; i < JOINTS; i++) {
    const L = long / JOINTS;
    let q = add(P[i], mul(way((i + 0.5) / JOINTS), L));
    // (on the ground it lies along it)
    const low = i > JOINTS - 7 ? 14 : 8;
    if (q[2] < low) { const dz = Math.max(-L * 0.9, low - P[i][2]), f = norm([q[0] - P[i][0], q[1] - P[i][1], 0], [1, 0, 0]), h = Math.sqrt(Math.max(0, L * L - dz * dz)); q = [P[i][0] + f[0] * h, P[i][1] + f[1] * h, P[i][2] + dz]; }
    P.push(q);
  }
  let off = 0;
  if (to) {
    off = len3(sub(to, P[JOINTS]));
    // (drawn to its place and kept its own length: no link stretched)
    const L = long / JOINTS;
    for (let n = 0; n < 40; n++) {
      P[JOINTS] = to;
      for (let i = JOINTS - 1; i >= 0; i--) P[i] = add(P[i + 1], mul(norm(sub(P[i], P[i + 1])), L));
      P[0] = root;
      for (let i = 1; i <= JOINTS; i++) P[i] = add(P[i - 1], mul(norm(sub(P[i], P[i - 1])), L));
    }
    // (and its kinks eased)
    for (let n = 0; n < 3; n++) P = P.map((p, i) => (i === 0 || i === JOINTS ? p : add(mul(p, 0.5), mul(add(P[i - 1], P[i + 1]), 0.25))));
  }
  return { P, off };
}

export function beast(yaw: number, k: number, P: BeastPose, C: Canvas = BEAST_CANVAS, bare = false): Beast {
  const g = new Fig(yaw, undefined, k);
  const ice = P.ice ?? 0.7;
  const B = seg([-42, 0, 60], P.lean ?? 0, P.roll ?? 0, P.twist ?? 0, P.by ?? [0, 0, 0]);
  const HD = P.head ?? [6, 0, 0];
  const H = seg([44, 0, 86], HD[0], HD[1], HD[2], [0, 0, 0], B);
  const L = new Light(C.w, C.h);
  const M = (stuff: Stuff, r: Ramp, own?: (h: Hit) => number, crust = 1, more = {}): number => L.mat(g.sc, stuff, r, rime(ice, own, crust), more);
  const knees: V3[] = [];
  const folds: { bend: V3; way: V3; under: V3 }[] = [];
  /** THE TRUNK'S SKIN: folds of unlike depth at unlike distance, close and deep on the inside of a bend, drawn flat on its outside, few of them
   *  going all the way round; its underside paler, flat, finely lined. */
  const places: number[] = [0.4];
  while (places[places.length - 1] < 46) { const p0 = places[places.length - 1]; places.push(p0 + (0.55 + 1.25 * hash(places.length, 7, 41)) * (1.15 - 0.5 * Math.min(1, p0 / 30))); }
  const trunkSkin = (h: Hit, i: number, _w: V3): Told | number => {
    if (h.prim.k !== 'cone') return 0;
    const a = h.prim.a, v = sub(h.prim.b, a), t = clamp01(dot3(sub(h.p, a), v) / Math.max(1e-6, dot3(v, v))), f = folds[Math.min(i, folds.length - 1)];
    if (!f) return 0;
    const n: V3 = [dot3(h.n, g.F), dot3(h.n, g.L), h.n[2]], side = cross(f.way, f.under), un = dot3(n, f.under), ar = Math.atan2(dot3(n, side), un);
    const bent = Math.min(1, len3(f.bend) * 2.6), inside = bent > 0.05 ? dot3(n, norm(f.bend)) * bent : 0;
    const frost = rime(ice, undefined, 0.7)(h);
    if (typeof frost === 'object') return frost;
    const under = un > 0.62, s = i + t + 0.3 * Math.sin(ar * 2 + i * 0.7) + 0.16 * Math.sin(ar * 5 + 1.3);
    let word = under ? 0.2 : 0;
    for (let j = 0; j < places.length; j++) {
      const d = (s - places[j]) * (i < 22 ? 4.45 : 4.05);
      if (d < -3.2 || d > 2.4) continue;
      const deep = 0.38 + 0.62 * hash(j, 1, 43) + inside * 0.7 - (under ? 0.4 : 0), round = Math.sin(ar * 0.5 + hash(j, 2, 43) * 6.28) * 0.5 + 0.5;
      // (it thins out toward its two ends, and is gone: no fold stops square)
      const taper = clamp01((round - 0.1 - (1 - Math.min(1, deep)) * 0.3) * 3.2), w = (0.45 + 1.9 * Math.min(1.15, deep) * Math.min(1, 1.3 - i / 60)) * taper;
      if (w < 0.4) continue;
      if (d > -w && d <= 0) { word = Math.min(word, -2.6 * Math.min(1, 0.5 + deep * 0.5)); continue; }
      if (d <= -w && d > -w - 0.9) word = Math.min(word, -0.9);
      if (d > 0 && d < 0.8 + deep * 0.9 * taper && word >= 0) word = Math.max(word, 0.95);
    }
    return { stuff: under ? 'pale' : 'hide', word };
  };
  const skin = L.mat(g.sc, 'hide', SKIN, (h) => {
    const w = g.own(h), tag = h.prim.tag ?? '';
    if (tag.startsWith('trunk') && h.prim.k === 'cone') return trunkSkin(h, Number(tag.slice(5)), w);
    return rime(ice, (q) => {
      if (tag.startsWith('leg')) {
        // (slack skin hung over the joint: two or three deep folds, each with a lit lip under its shadow, none all the way round)
        const kn = knees[Number(tag[3])], u = w[2] - kn[2] + Math.sin(w[1] * 0.35 + w[0] * 0.25) * 1.6, a = Math.atan2(w[1] - kn[1], w[0] - kn[0]);
        for (const [c, d, ph] of [[7, 2.1, 0.4], [1.2, 2.6, 2.1], [-5.5, 1.8, 3.9], [-13, 1.3, 1.2]] as const) { const v = u - c - Math.sin(a + ph) * 2.4, on = 0.5 + 0.5 * Math.sin(a * 1.0 + ph); if (on > 0.24) { if (v > -d * on && v < 0) return -2.6; if (v >= 0 && v < 2.0) return 1; } }
        return w[2] < 11 && vnoise(w, 3, 9) > 0.62 ? -0.8 : 0;
      }
      const q2 = B.back(w), s = Math.sign(q2[1]);
      if (tag === 'body' || h.prim.piece === 'body') {
        // THE GREAT FOLDS: behind the shoulder, before the thigh, along the belly: each a dark cut and the skin rolling out bright below it
        for (const [f0, u0, u1, lean, d] of [[7, 46, 92, 0.16, 2.2], [0, 44, 80, 0.3, 1.7], [-24, 46, 78, -0.2, 2.0], [-31, 50, 88, -0.1, 1.5]] as const) if (q2[2] > u0 && q2[2] < u1) { const e = Math.min(1, (q2[2] - u0) / 9, (u1 - q2[2]) / 13), v = q2[0] - f0 - (q2[2] - u0) * lean - Math.sin(q2[2] * 0.16 + f0) * 2.4; if (v > -d * e && v < 0.25) return -2.6; if (v >= 0.25 && v < 2.4 * e) return 0.9; }
        for (const [u, d] of [[53, 1.8], [46, 1.5]] as const) { const v = q2[2] - u - Math.sin(q2[0] * 0.11 + u) * 2.6 - Math.abs(q2[0] + 6) * 0.09; if (q2[0] > -26 && q2[0] < 12 && v > -d && v < 0.2) return -2.4; if (q2[0] > -26 && q2[0] < 12 && v >= 0.2 && v < 2) return 0.8; }
        return h.n[2] < 0.8 && crack([q2[0], q2[1] + s, q2[2] * 1.3], 17) < 0.42 ? -1.2 : 0;
      }
      // (the head: hollows at the temple and over the eye, wrinkles where the jaw begins)
      const e = H.back(w);
      if (Math.abs(e[1]) > 9 && Math.hypot(e[0] - 60, (e[2] - 97) * 0.8) < 5.5) return -1.6;
      if (e[2] < 84 && e[2] > 70 && mod(e[2] + Math.sin(e[0] * 0.4) * 1.5, 4.6) < 1.1 && Math.abs(e[1]) > 6) return -1.8;
      return crack([e[0], e[1], e[2]], 14) < 0.4 ? -1 : 0;
    }, 0.8)(h);
  }, { crease: 0.42 });
  const ear = L.mat(g.sc, 'hide', SKIN, rime(ice, (h) => { const q = H.back(g.own(h)), v = Math.atan2(q[2] - 96, Math.hypot(q[0] - 51, q[1] - Math.sign(q[1]) * 15)), far = Math.hypot(q[0] - 51, q[1] - Math.sign(q[1]) * 15); const m = mod(v * 3.6 + Math.sin(far * 0.12) * 0.3, 1); return far > 8 && m < 0.09 ? -1.5 : far > 8 && m < 0.2 ? 0.7 : 0; }, 0.8));
  const iron = M('iron', IRON, (h) => { const q = B.back(g.own(h)); return mod(q[0] + 1, 7) < 1.3 && mod(q[2], 7) < 1.3 ? 1.6 : vnoise(q, 4, 3) > 0.72 ? -1 : 0; }, 0.75);
  const chainM = M('iron', IRON, undefined, 0.6, { crease: 0 });
  const clubM = L.mat(g.sc, 'iron', IRON, (h) => (vnoise(g.own(h), 3.2, 4) > 0.7 ? -1.1 : 0), { crease: 0.2 });
  const tusk = M('tusk', TUSK, (h) => (vnoise([g.own(h)[0] * 0.3, g.own(h)[1], g.own(h)[2]], 4, 5) > 0.68 ? -0.9 : 0), 0.4);
  const wood = M('dark', BLACKWOOD, (h) => { const q = B.back(g.own(h)); return mod(q[1] * 0.7 + q[0] * 0.7, 6.5) < 0.8 ? -1.4 : 0; }, 1);
  const beam = M('wood', WOOD, (h) => (vnoise([h.p[0] / k, h.p[1] / k, (h.p[2] / k) * 0.25], 2.2, 6) > 0.66 ? -1 : 0), 1);
  const rope = M('rope', ROPE, (h) => (mod(h.p[2] / k * 1.6 + h.p[0] / k, 2.4) < 0.8 ? -1.4 : 0), 0.6);
  const hide = M('cloth', HIDE, undefined, 1.05);
  const clear = L.mat(g.sc, 'ice', ICE, (h) => (h.n[2] > 0.75 ? { stuff: 'snow', word: 0.3 } : 0), { crease: 0.1 });
  const burn = g.sc.mat({ ramp: FLAME, crease: 0, paint: () => FLAME[3] });
  const maw = L.mat(g.sc, 'maw', MAW, undefined, { crease: 0.3 });
  const dark = g.sc.mat({ ramp: ['#0e0818', '#0e0818', '#1a1026', '#241630', '#301e3a'], crease: 0 });
  /** A band round something: `n` short rods in a ring, so that it lies flat (a rod's own ends are round). */
  const band = (m: number, piece: string, c: V3, way: V3, r: number, w: number, n = 14): void => {
    const a = norm(cross(way, Math.abs(way[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), b = cross(way, a);
    const q = (i: number): V3 => add(c, add(mul(a, Math.cos((i / n) * TAU) * r), mul(b, Math.sin((i / n) * TAU) * r)));
    for (let i = 0; i < n; i++) g.cone(m, piece, q(i), q(i + 1), w, w, 0.4);
  };
  // (icicles all over him while he is frozen; awake, only about the ice on his back)
  const hung = P.slabs ?? true;
  const drip = (at: V3, long: number, w = 1, back = false): void => { if ((ice >= 1 || (back && hung)) && long > 1.5) g.cone(clear, 'drip', at, add(at, [0, 0, -long]), w, 0.15, 0.4); };
  const e = (m: number, piece: string, c: V3, r: V3, blend: number, s: Seg = B, tag?: string): void => g.ell(m, piece, c, r, blend, tag, s);

  // ITS BODY: high shoulders, the back falling away behind, a belly slung low; shoulder blade and haunch stand out of it
  e(skin, 'body', [-8, 0, 68], [42, 27, 28], 8);
  e(skin, 'body', [24, 0, 74], [23, 26, 27], 9);
  e(skin, 'body', [-42, 0, 66], [20, 24, 27], 9);
  e(skin, 'body', [-6, 0, 52], [30, 22, 17], 8);
  for (const s of [1, -1]) { e(skin, 'body', [23, s * 18, 71], [13, 11, 23], 4); e(skin, 'body', [-41, s * 15, 66], [16, 12, 22], 4); }
  for (let i = 0; i < 8; i++) e(skin, 'spine', [26 - i * 11, 0, 99 - i * 1.2 - (i > 4 ? (i - 4) * 3.2 : 0)], [6, 3.4, 3.6], 3);
  const tailSwing = (P.lean ?? 0) * 0.4;
  const T0 = seg([-60, 0, 76], tailSwing, 0, 0, [0, 0, 0], B);
  g.rod(skin, 'tail', ([[-60, 0, 76], [-68, 0, 62], [-71, 2, 46], [-69, 3, 34]] as V3[]).map(T0.to), [4, 2.6, 1.8, 1.4], 2);
  g.rod(hide, 'tuft', ([[-69, 3, 36], [-70, 3, 28], [-68, 4, 21]] as V3[]).map(T0.to), [2.2, 3, 0.4], 1);
  // THE LEGS: columns, and a joint in each: the fore one breaks backward at the elbow, the hind one forward at the knee
  const tops: readonly V3[] = [[25, 17, 66], [25, -17, 66], [-43, 15, 62], [-43, -15, 62]];
  P.feet.forEach((ft, i) => {
    const fore = i < 2, m = 'leg' + i, top = B.to(tops[i]);
    const S = seg([0, 0, 0], ft[3] ?? 0, 0, 0, [ft[0], ft[1], ft[2]]);
    const la = fore ? 30 : 29, lb = fore ? 27 : 26;
    const ankle = reach(top, S.to([-1, 0, 11]), la + lb - 0.5);
    // (a foot never leaves its leg: if it cannot be reached it comes with the ankle)
    const F = seg([0, 0, 0], ft[3] ?? 0, 0, 0, sub(ankle, S.way([-1, 0, 11])));
    const kn = bend(top, ankle, la, lb, B.way(fore ? [-1, 0, 0.1] : [1, 0, 0]));
    knees[i] = kn;
    g.cone(skin, m, top, kn, fore ? 14.5 : 17, fore ? 10.8 : 11.6, 5, m);
    g.cone(skin, m, kn, ankle, fore ? 11 : 11.4, 8.8, 4, m);
    g.ell(skin, m, [0, 0, 0], [6, 9.6, 7], 3, m, seg([0, 0, 0], 0, 0, 0, add(kn, [fore ? 2 : 4, 0, 0])));
    g.cone(skin, m, ankle, F.to([0.5, 0, 5]), 8.8, 10.2, 3, m);
    g.ell(skin, m, [1.2, 0, 3.6], [12, 11.2, 4.6], 2, m, F);
    for (let n = -2; n <= 2; n++) g.ell(tusk, 'nail' + i, [1.5 + Math.cos(n * 0.45) * 11.4, Math.sin(n * 0.45) * 10.8, 3.4], [2.0, 2.5, 3], 0.2, undefined, F);
    // (an iron cuff)
    if (i !== 1) for (let n = 0; n < 14; n++) { const t = (n / 14) * TAU; g.box(iron, 'cuff' + i, [-0.5 + Math.cos(t) * 9.7, Math.sin(t) * 9.7, 13], [2.3, 2.3, 3.2], 0.8, 0.4, undefined, F); }
    for (let n = 0; n < 4; n++) drip([kn[0] + (hash(n, i, 2) - 0.5) * 14, kn[1] + (kn[1] > 0 ? 8.5 : -8.5), kn[2] - 1 - n * 2], (6 + hash(n, i, 3) * 10) * Math.min(1, kn[2] / 40), 1.4);
  });
  // THE HEAD: two domes, hollow temples, the brow over the eye; a jaw that opens
  g.cone(skin, 'body', B.to([24, 0, 80]), H.to([52, 0, 88]), 25, 19, 8);
  e(skin, 'head', [62, 0, 91], [17, 16.5, 21], 6, H);
  const jaw = seg([62, 0, 76], (P.mouth ?? 0) * 38, 0, 0, [0, 0, 0], H);
  g.cone(skin, 'jaw', jaw.to([58, 0, 76]), jaw.to([78, 0, 67]), 9, 4.2, 3);
  if ((P.mouth ?? 0) > 0.2) { e(maw, 'maw', [74, 0, 77], [8, 8, 7], 1, H); g.cone(maw, 'tongue', jaw.to([66, 0, 79]), jaw.to([79, 0, 71.5]), 4.6, 2.6, 1); }
  for (const s of [1, -1]) {
    e(skin, 'head', [59, s * 7, 107], [11, 8.4, 9.5], 4, H);
    e(skin, 'head', [68, s * 11, 82], [10, 7, 11], 4, H);
    e(skin, 'browr' + s, [74, s * 12.4, 96.5], [6.2, 3.8, 2.8], 1.5, H);
    e(dark, 'sock' + s, [74.4, s * 13.4, 91.8], [5.2, 3, 3.9], 0.1, H);
    if (P.awake) e(burn, 'eye' + s, [75.8, s * 14.6, 91.7], [3.7, 2.2, 2.5], 0.05, H);
    else e(skin, 'lid' + s, [75, s * 14, 91.4], [4.2, 2.4, 2.8], 0.05, H);
    // THE EARS: heavy cloth. The root moves, the hem comes after it; torn at the edge, one bite long gone out of it
    const open = P.ears?.[s > 0 ? 0 : 1] ?? 0.5, turn = lerp(-36, 62, open), drag = P.drag ?? 14, [wa, wp] = P.wave ?? [0.25, 0];
    const NI = 6, NJ = 4, at2: V3[][] = [];
    for (let i = 0; i <= NI; i++) {
      const v = i / NI, row: V3[] = [], r0: V3 = [51 + 4 * (v - 0.35) ** 2 * 4, s * (15.5 + 2 * Math.sin(v * 3.1)), 108 - v * 38];
      // (how broad it is here: broadest a third down, its lower end drawn to a tongue)
      const wide = 50 * Math.sin(0.62 + v * 2.05) ** 0.8;
      let p = r0;
      row.push(p);
      for (let j = 1; j <= NJ; j++) {
        const u = j / NJ, a = (52 + turn - drag * u * u * 1.6 + wa * 34 * u * Math.sin(v * 5.2 + u * 2.4 + wp)) * D;
        const step = wide / NJ, tear = j === NJ ? 1 - 0.55 * hash(i, s, 5) * (i % 2) : 1;
        p = add(p, [-Math.cos(a) * step * tear, s * Math.sin(a) * step * tear, (0.5 - v) * 5 - u * 3.4 - (i === 0 ? 2 : 0)]);
        row.push(p);
      }
      at2.push(row);
    }
    for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
      if (s > 0 && i === 2 && j === NJ - 1) continue;
      g.tri(ear, 'ear' + s, at2[i][j], at2[i][j + 1], at2[i + 1][j + 1], 1.5, 1.6, undefined, H);
      g.tri(ear, 'ear' + s, at2[i][j], at2[i + 1][j + 1], at2[i + 1][j], 1.5, 1.6, undefined, H);
    }
    g.rod(ear, 'ear' + s, at2[0].map(H.to), [2.6, 2.3, 2.0, 1.7, 1.3], 1.6);
    for (let i = 1; i <= NI; i++) drip(H.to(at2[i][NJ]), 5 + hash(i, s, 4) * 12, 1.3);
  }
  // (iron over its brow, riveted; a horn of iron on it)
  g.box(iron, 'brow', [77.4, 0.2, 101], [1.9, 9.5, 12], 1.6, 0.4, undefined, H);
  g.box(iron, 'brow', [71, 0, 114], [7, 8.4, 2.0], 1.6, 1, undefined, H);
  g.cone(iron, 'horn', H.to([79, 0, 110]), H.to([93, 0, 123]), 3.4, 0.5, 0.6);
  // TUSKS: the far one whole, a great hook; the near one snapped short and bound
  const tk = (t: number): V3 => { const Q: V3[] = [[72, -10, 80], [92, -20, 48], [136, -30, 54], [134, -25, 92]], u = 1 - t; return add(add(mul(Q[0], u * u * u), mul(Q[1], 3 * u * u * t)), add(mul(Q[2], 3 * u * t * t), mul(Q[3], t * t * t))); };
  const tr = Array.from({ length: 13 }, (_, i) => H.to(tk(i / 12)));
  g.rod(tusk, 'tuskR', tr, tr.map((_, i) => 5.8 * (1 - (i / 12) ** 2.2) + 0.4), 1.6);
  const tb = ([[71, 11, 81], [78, 16.5, 76], [85, 20.5, 71.5]] as V3[]).map(H.to);
  g.rod(tusk, 'tuskL', tb, [5.6, 5.4, 5], 1);
  for (let i = 0; i < 4; i++) g.cone(tusk, 'snap' + i, add(tb[2], H.way([0, (i - 1.5) * 2, (i % 2) * 3 - 1.5])), add(tb[2], H.way([4 + hash(i, 1, 6) * 7, (i - 1.5) * 2.4, (i % 2) * 4 - 4])), 2.3, 0.3, 0.6);
  for (const [t, m] of [[0.2, iron], [0.5, rope], [0.65, rope], [0.9, iron]] as const) { const p = lerp3(tb[1], tb[2], t), w = norm(sub(tb[2], tb[1])); band(m, 'bind' + t, p, w, 5.2, 1.5, 10); }

  // THE DRUM, hung before its breast by chains over the shoulders: it hangs, whatever the back does
  const hang = B.to([34, 0, 88]);
  const whole = (P.drum ?? 'hung') === 'hung';
  const DS = seg([34, 0, 88], (P.lean ?? 0) * (whole ? 0.45 : 0.12) - (P.swing ?? 0), (P.roll ?? 0) * 0.5 + (P.sway ?? 0), P.twist ?? 0, sub(hang, [34, 0, 88]));
  const dc = DS.to([64, 0, 43]);
  // (tipped to look up: it is struck from above, and seen)
  const ax = DS.way(norm([1, 0, 0.8])), y = DS.way([0, 1, 0]), z = norm(cross(ax, y));
  const R = 29;
  const at = (u: number, a: number, r: number): V3 => add(add(dc, mul(ax, u)), add(mul(y, Math.cos(a) * r), mul(z, Math.sin(a) * r)));
  const stave = M('dark', BLACKWOOD, (h) => { const q = sub(g.own(h), dc); const a = Math.atan2(dot3(q, z), dot3(q, y)); return mod(a * 5.7, 1) < 0.13 ? -3 : 0; }, 0.7);
  const head = L.mat(g.sc, 'drum', DRUM, (h) => {
    const q = sub(g.own(h), dc), a = dot3(q, y), b = dot3(q, z), r = Math.hypot(a, b);
    // (worn dark and broad where it has been struck ten thousand times, stained toward the hoop; no sign on it)
    const n = vnoise([a, b, 3], 7, 8), m = vnoise([a, b, 9], 2.4, 8);
    if (Math.hypot(a + 3, b - 2) < 9 + n * 7) return m > 0.55 ? -1.5 : -0.9;
    return r > 20 + n * 4 ? -1.2 : 0.3;
  }, { crease: 0.1 });
  const N = 26, beat = P.beat ?? 0;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    // (broken: what still hangs is a third of its staves, splintered, in half a hoop)
    if (!whole && !(i > 14 && i < 24 && i % 3 !== 1)) continue;
    const a1 = whole ? a : a + 0.12, end = whole ? 11 : -4 + hash(i, 3, 3) * 13;
    if (whole) g.cone(stave, 'drum', at(-13, a, R - 4.5), at(11, a, R - 2.5), 4, 4, 0.8);
    else { g.cone(stave, 'st' + i, at(-13, a1, R - 4.5), at(end, a1, R - 2 + hash(i, 4, 3) * 5), 3.8, 2.4, 0.3); g.cone(stave, 'st' + i, at(end, a1, R - 2), at(end + 7, a1 + 0.05, R + 1), 2, 0.2, 0.3); }
  }
  for (const u of [-12, 11.5]) for (let i = 0; i < N; i++) if (whole || u > 0 || (i > 13 && i < 25)) g.cone(iron, 'hoop' + u, at(u, (i / N) * TAU, u > 0 ? R + 1 : R - 1), at(u, ((i + 1) / N) * TAU, u > 0 ? R + 1 : R - 1), 2.9, 2.9, 0.4);
  if (whole) {
    // (IT GIVES UNDER THE BLOW: driven in to a hollow where the club stands in it)
    g.ellOn(head, 'skin', add(dc, mul(ax, 8.2)), mul(y, R - 0.6), mul(z, R - 0.6), mul(ax, 6.6), 0.3);
    if (beat > 0.02) { const V = (q: V3): V3 => mul(add(add(mul(g.F, q[0]), mul(g.L, q[1])), [0, 0, q[2]]), k); g.sc.ell(head, 'skin', g.W(add(dc, mul(ax, 15))), [V(mul(y, 21)), V(mul(z, 21)), V(mul(ax, 1 + 7 * beat))], 2 * k, { carve: true }); }
    for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU, b = ((i + 0.5) / 13) * TAU; g.rod(rope, 'lace', [at(12, a, R + 3), at(-11, b, R + 1.5), at(12, ((i + 1) / 13) * TAU, R + 3)], [0.9, 0.9, 0.9], 0.1); }
    for (let i = 0; i < 9; i++) drip(at(-10 + i * 2.4, z[2] > 0 ? -Math.PI / 2 + (i % 2 ? 0.3 : -0.3) : Math.PI / 2 + (i % 2 ? 0.3 : -0.3), R + 1), 5 + hash(i, 2, 5) * 11, 1.4);
  } else {
    // (ITS SKIN, burst: long pale rags hanging from the hoop, turning in the wind; and the lacing that held it, loose)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3, p = at(12, a, R - 1), inn = norm(sub(at(12, a, 0), p)), long = 15 + hash(i, 6, 6) * 15, sw = Math.sin(i * 2.1 + (P.swing ?? 0) * 0.1) * 4;
      const across = norm(cross(inn, ax));
      g.strip(head, 'rag' + i, [p, add(p, add(mul(inn, 7), [1, 0, -3])), add(p, add(mul(inn, 9), [2 + sw * 0.3, sw * 0.5, -long * 0.6])), add(p, add(mul(inn, 8), [3 + sw, sw, -long]))], [17, 15, 10, 6], across, 0.7, 6);
    }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.1, p = at(12, a, R + 2); g.rod(rope, 'lace' + i, [p, add(p, [2, (i % 3) - 1, -9]), add(p, [0, (i % 2) * 3 - 1, -17 - (i % 3) * 5])], [1, 0.9, 0.8], 0.1); }
  }
  for (const s of [1, -1]) {
    if (!whole && s < 0 && false) { // (one chain has let go, and flies)
      const p0 = B.to([20, -25, 92]);
      for (let i = 0; i < 9; i++) { const c = (t: number): V3 => add(p0, [t * 26, -t * 14, -t * 30 + Math.sin(t * 5) * 7]); g.cone(chainM, 'chain-1' + (i % 2), c(i / 9), c((i + 0.8) / 9), 2.4, 2.4, 0.1); }
      continue;
    }
    const a = at(-6, s > 0 ? -0.75 : Math.PI + 0.75, R + 2), b = B.to([20, s * 27, 92]);
    for (let i = 0; i < 11; i++) { const p = lerp3(a, b, i / 11), q = lerp3(a, b, (i + 0.8) / 11), dip: V3 = [0, s * 4, -Math.sin((i / 11) * Math.PI) * 4]; g.cone(chainM, 'chain' + s + (i % 2), add(p, dip), add(q, dip), i % 2 ? 2.0 : 2.7, i % 2 ? 2.0 : 2.7, 0.1); }
    for (let i = 0; i < 6; i++) { const c = (t: number): V3 => B.to([20 - t * 6, s * (27 - t * 24), 92 + Math.sin(t * 1.57) * 9]); g.cone(chainM, 'chain' + s + (i % 2), c(i / 6), c((i + 0.8) / 6), 2.6, 2.6, 0.1); }
  }

  // THE TRUNK, and at its end the club: a boot of iron as thick as a man, ringed and studded, and it hangs as heavy as it is
  const long = LONG;
  const root = H.to([79, 0, 85]);
  const skinMid = add(dc, mul(ax, 14 - 5 * beat));
  let C0 = chain(root, P.trunk, long);
  if (P.onto) {
    // (the middle of the sole on the skin; the club comes onto it square)
    const want = add(skinMid, mul(ax, 12)), end = C0.P[JOINTS], q = lerp3(end, want, P.onto);
    C0 = chain(root, P.trunk, long, q);
  }
  const { P: J, off } = C0;
  // THE CLUB: a young tree's trunk, its head shod with iron; one length, whatever is done with it. `q1` the middle of its head, `cw` its way
  const own = norm(sub(J[JOINTS], J[JOINTS - 4])), kS = P.stuck?.[2] ?? 0, q1 = P.stuck ? lerp3(J[JOINTS], P.stuck[0], kS) : J[JOINTS], cw = P.stuck ? norm(lerp3(own, P.stuck[1], kS)) : own, GRIP = 43;
  const G0 = add(q1, mul(cw, -GRIP));
  // THE TRUNK: ARM joints from his brow to the handle, COIL more wound one and a half times round it, the tip standing off
  const ARM = 22, COIL = 20, armL = 98 / ARM, coilL = 4.05;
  const TR = (i: number): number => (15.4 - 10.6 * Math.min(1, i / ARM) ** 0.72 - 2.3 * Math.max(0, (i - ARM) / COIL)) * (1 + 0.07 * (hash(i, 3, 17) - 0.5) * (i < ARM ? 1 : 0.4));
  const along = (Q: readonly V3[], d: number): V3 => { for (let i = 0; i + 1 < Q.length; i++) { const l = len3(sub(Q[i + 1], Q[i])); if (d <= l) return lerp3(Q[i], Q[i + 1], d / l); d -= l; } return add(Q[Q.length - 1], mul(norm(sub(Q[Q.length - 1], Q[Q.length - 2])), d)); };
  const grip = P.grip ?? 1;
  const pull = (Q: V3[], end: V3, L1: number): V3[] => { for (let n = 0; n < 60; n++) { Q[Q.length - 1] = end; for (let i = Q.length - 2; i >= 0; i--) Q[i] = add(Q[i + 1], mul(norm(sub(Q[i], Q[i + 1])), L1)); Q[0] = root; for (let i = 1; i < Q.length; i++) Q[i] = add(Q[i - 1], mul(norm(sub(Q[i], Q[i - 1])), L1)); } for (let n = 0; n < 2; n++) Q = Q.map((p, i) => (i === 0 || i === Q.length - 1 ? p : add(mul(p, 0.5), mul(add(Q[i - 1], Q[i + 1]), 0.25)))); return Q; };
  let W1: V3[] = Array.from({ length: ARM + 1 }, (_, i) => along(J, i * armL));
  {
    const from = sub(W1[ARM - 3], G0), e1 = norm(sub(from, mul(cw, dot3(from, cw))), Math.abs(cw[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]), e2 = cross(cw, e1);
    const wind = (i: number): V3 => { const u = i / COIL, a = u * 3.25 * Math.PI, R2 = 4.3 + TR(ARM + i) + (u > 0.88 ? (u - 0.88) * 42 : 0); return add(add(G0, mul(cw, -9 + 19 * u)), add(mul(e1, Math.cos(a) * R2), mul(e2, Math.sin(a) * R2))); };
    W1 = pull(W1, wind(0), armL);
    for (let i = 1; i <= COIL; i++) W1.push(wind(i));
  }
  if (grip < 1) {
    // (let go: the whole of it runs as it is told, and between the two it unwinds)
    const free = chain(root, P.trunk, ARM * armL + COIL * coilL).P, F1 = Array.from({ length: ARM + COIL + 1 }, (_, i) => along(free, i < ARM ? i * armL : ARM * armL + (i - ARM) * coilL));
    W1 = W1.map((p, i) => lerp3(F1[i], p, grip));
    for (let i = 1; i < W1.length; i++) W1[i] = add(W1[i - 1], mul(norm(sub(W1[i], W1[i - 1])), i <= ARM ? armL : coilL));
  }
  // (which way each joint bends, and where its underside is: its folds go by that)
  let lat: V3 = H.way([0, 1, 0]);
  for (let i = 0; i < W1.length - 1; i++) {
    const way = norm(sub(W1[i + 1], W1[i])), was = i ? norm(sub(W1[i], W1[i - 1])) : way, next = i + 2 < W1.length ? norm(sub(W1[i + 2], W1[i + 1])) : way;
    lat = norm(sub(lat, mul(way, dot3(lat, way))), [0, 1, 0]);
    folds.push({ way, bend: sub(next, was), under: mul(cross(way, lat), -1) });
  }
  g.cone(skin, 'head', H.to([66, 0, 87]), W1[1], 15.5, TR(1), 5, 'trunk0');
  for (let i = 0; i < W1.length - 1; i++) g.cone(skin, i < ARM ? 'trunk' + Math.floor(i / 8) : 'coil' + Math.floor((i - ARM) / 5), W1[i], W1[i + 1], TR(i), TR(i + 1), 2.2, 'trunk' + i);
  // (its tip: a lip above and one below; and a few stiff hairs along its back)
  { const e = W1[W1.length - 1], f = folds[folds.length - 1]; g.cone(skin, 'tip', e, add(e, add(mul(f.way, 3.4), mul(f.under, -1.6))), 2.2, 1.0, 0.8, 'trunk' + (W1.length - 2)); g.cone(skin, 'tip', e, add(e, add(mul(f.way, 2.4), mul(f.under, 1.6))), 2.0, 0.9, 0.8, 'trunk' + (W1.length - 2)); }
  for (let i = 3; i < ARM + 6; i += 2) { const f = folds[i], a = (hash(i, 1, 23) - 0.5) * 2.2, o = norm(add(mul(f.under, -Math.cos(a)), mul(cross(f.way, f.under), Math.sin(a)))), p = add(W1[i], mul(o, TR(i) - 0.4)); g.cone(dark, 'hair' + i, p, add(p, add(mul(o, 2.6 + hash(i, 2, 23) * 2), mul(f.way, 1.6))), 0.42, 0.2, 0); }
  const cs = norm(cross(cw, Math.abs(cw[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), ct = cross(cw, cs);
  const on = (u: number, a: number, r2: number): V3 => add(add(q1, mul(cw, u)), add(mul(cs, Math.cos(a) * r2), mul(ct, Math.sin(a) * r2)));
  // (the handle, seen before and behind the grip, bark worn off it, a branch's stump on it; it thickens into the head)
  g.cone(beam, 'haft', on(-GRIP - 27, 0.6, 0.8), on(-GRIP, 0, 0), 4.7, 4.0, 0.6);
  g.cone(beam, 'haft', on(-GRIP, 0, 0), on(-20, 2.2, 0.8), 4.0, 5.6, 1);
  g.cone(beam, 'haft', on(-20, 2.2, 0.8), on(-9, 0, 0), 5.6, 10.6, 1.5);
  g.cone(beam, 'haft', on(-9, 0, 0), on(3, 0, 0), 10.8, 11.6, 1);
  g.cone(beam, 'stump1', on(-26, 1.1, 3), on(-23, 1.1, 10), 2.3, 1.7, 0.6);
  g.cone(beam, 'stump2', on(-GRIP - 20, 3.6, 3), on(-GRIP - 22, 3.6, 7.6), 1.9, 1.4, 0.6);
  band(rope, 'cord', on(-GRIP - 23.5, 0, 0), cw, 4.6, 1.1, 10); band(rope, 'cord', on(-GRIP - 21, 0, 0), cw, 4.5, 1.1, 10);
  g.boxOn(clubM, 'club', on(6, 0, 0), mul(cw, 8.6), mul(cs, 13.6), mul(ct, 13.6), 11, 1.2);
  for (const [u, r2, w] of [[-8, 11.2, 2.0], [13, 12.0, 2.2]] as const) band(iron, 'band' + u, on(u, 0, 0), cw, r2, w, 16);
  for (let i = 0; i < 4; i++) { const a = ((i + 0.5) / 4) * TAU; g.cone(clubM, 'strap' + i, on(-8, a, 11), on(4, a, 13.2), 1.7, 1.7, 0.4); }
  for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * TAU; g.cone(clubM, 'stud' + i, on(5, a, 12.8), on(5, a, 17.4), 2.7, 1.2, 0.3); }
  if (ice > 1) for (let i = 2; i < ARM; i += 2) drip(add(W1[i], [0, 0, -TR(i) + 1]), 5 + hash(i, 3, 12) * 15, 1.7);
  if (ice > 1) for (let i = 0; i < 6; i++) drip(add(q1, [(i - 2.5) * 4, (i % 2) * 6 - 3, -9]), 7 + hash(i, 4, 12) * 13, 1.8);
  if (ice > 1) for (let i = 0; i < 6; i++) drip(H.to([84 + i * 7, -14 - i * 2, 62]), 5 + hash(i, 5, 12) * 12, 1.4);

  // IRON ON ITS FLANKS, and ice grown over it
  for (const s of [1, -1]) {
    for (const [f, u, w, h] of [[2, 78, 10, 12], [-20, 76, 10, 11], [-9, 58, 9, 8]] as const) {
      const o = 27 - Math.abs(f + 4) * 0.05 - Math.max(0, 66 - u) * 0.25;
      g.boxOn(iron, 'plate' + f + s, B.to([f, s * o, u]), B.way([w, 0, 1.4]), B.way([0, s * 1.8, 0.8]), B.way([-1, s * -(u > 70 ? 2.6 : -2), h]), 1.2, 0.4);
    }
    if (P.slabs ?? true) for (const [f, u, r] of [[-31, 86, 13], [9, 92, 12], [-10, 70, 8]] as const) {
      const n = B.way(norm([0, s, 0.45]));
      for (let i = 0; i < 9; i++) { const a = hash(f, i, 31) * TAU, q = r * Math.sqrt(hash(f, i, 32)) * 0.9; g.ellOn(clear, 'slab' + f + s, add(B.to([f + Math.cos(a) * q, s * 25.5, u + Math.sin(a) * q * 0.7]), mul(n, 1.5)), B.way([r * (0.3 + hash(i, f, 33) * 0.25), 0, (hash(i, f, 34) - 0.5) * 5]), mul(n, 2.4 + hash(i, f, 35) * 1.6), B.way([1, -s * r * 0.12, r * 0.3]), 1.6); }
      for (let i = 0; i < 3; i++) drip(B.to([f - r * 0.6 + i * r * 0.55, s * 29, u - r * 0.6]), 7 + hash(f, i, 5) * 13, 1.7, true);
    }
  }
  for (let i = 0; i < 12; i++) drip(B.to([-38 + i * 5.4, (i % 3) * 9 - 8, 39]), 6 + hash(i, 1, 7) * 15, 1.9);

  // THE TOWER: black timber, leaning, its top smashed
  const T = seg([-10, 0, 96], -4, 5, 0, [0, 0, 0], B);
  if (P.tower ?? true) {
    const post = (a: V3, b: V3, r: number, m = wood): void => g.cone(m, 'post', T.to(a), T.to(b), r, r * 0.88, 0.3);
    g.box(hide, 'pad', [-10, 0, 97], [27, 21, 3], 2.4, 0.6, undefined, T);
    g.box(wood, 'floor', [-10, 0, 102], [24, 19, 2.2], 0.8, 0.4, undefined, T);
    for (const [f, l, u] of [[14, 19, 146], [14, -19, 138], [-34, 19, 128], [-34, -19, 143]] as const) { post([f, l * 0.95, 100], [f * 0.9 - 1, l * 0.82, u], 2.9, beam); g.cone(beam, 'post', T.to([f * 0.9 - 1, l * 0.82, u - 1]), T.to([f * 0.9 + 1.5, l * 0.82, u + 5]), 2.2, 0.3, 0.4); }
    for (const s of [1, -1]) for (let i = 0; i < 6; i++) { if (s > 0 && i === 3) continue; const top = 119 + hash(i, s, 12) * 8 - (i === 2 && s > 0 ? 6 : 0); g.box(wood, 'wall' + s, [-30 + i * 8, s * 17.6, (102 + top) / 2], [3.7, 1.5, (top - 102) / 2], 0.6, 0.2, undefined, T); }
    for (let i = 0; i < 5; i++) { const top = 118 + hash(i, 4, 12) * 7; g.box(wood, 'front', [13.2, -15 + i * 7.5, (102 + top) / 2], [1.5, 3.4, (top - 102) / 2], 0.6, 0.2, undefined, T); }
    for (const s of [1, -1]) post([-34, s * 18.4, 113], [15, s * 18.4, 114], 1.8, iron);
    post([14.6, -18, 113], [14.6, 18, 114], 1.8, iron);
    post([13, 16, 136], [-32, 16, 127], 2.0, beam); post([12, -16, 134], [-32, -16, 139], 2.0, beam); post([12, -17, 134], [12, 17, 137], 2.0, beam);
    g.tri(hide, 'roof', [13, 16, 138], [13, -17, 136], [-14, 2, 148], 1.1, 0.4, undefined, T);
    g.tri(hide, 'roof', [13, -17, 136], [-32, -17, 141], [-14, 2, 148], 1.1, 0.4, undefined, T);
    for (let i = 0; i < 8; i++) drip(T.to([13 - i * 0.4, 15 - i * 4.4, 136]), 4 + hash(i, 1, 13) * 9, 1.1, true);
  } else {
    // (what is left of it: the pad, two stumps, splinters)
    g.box(hide, 'pad', [-10, 0, 97], [25, 20, 3], 2.4, 0.6, undefined, T);
    for (const [f, l, u] of [[13, 17, 113], [-32, -17, 118], [-31, 16, 108]] as const) { g.cone(beam, 'stump', T.to([f, l, 98]), T.to([f + 1, l * 0.95, u]), 2.9, 2.5, 0.3); g.cone(beam, 'stump', T.to([f + 1, l * 0.95, u - 1]), T.to([f + 4, l * 0.95, u + 7]), 2, 0.2, 0.3); }
    for (let i = 0; i < 3; i++) g.box(wood, 'bit' + i, [-22 + i * 11, 12 - i * 8, 101.5], [9, 2.6, 1.4], 0.5, 0.2, undefined, seg([-10, 0, 100], 4 - i * 5, 6 * i - 5, i * 40, [0, 0, 0], T));
  }
  for (const s of [1, -1]) for (const f of [6, -28]) g.rod(rope, 'girth' + f, [T.to([f, s * 19, 99]), B.to([f, s * 28.4, 80]), B.to([f, s * 25, 58]), B.to([f, s * 14, 40]), B.to([f, 0, 34])], [1.6, 1.6, 1.6, 1.6, 1.6], 0.3);
  // (`bare`: only where its parts are, nothing painted)
  const d = bare ? (null as unknown as Drawn) : draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
  if (!bare) L.paint(d, P.awake ? RIM : null);
  return { d, g, club: q1, root, trunk: W1, hold: mul([0, 1, 2].map((q) => W1.slice(ARM + 1).reduce((t, p) => t + p[q], 0)) as unknown as V3, 1 / COIL), drum: skinMid, rim: at, long, off, chest: B.to([20, 0, 72]) };
}

/** ITS POSES (the first sheet's, STEP 1). */
export const POSE = {
  /** As the hero finds it: stopped with the club over the drum, a breath before the blow. */
  frozen: { lean: 1, feet: [[33, 18, 0], [20, -18, 0], [-38, 17, 0], [-52, -16, 0]], head: [-6, 0, 0], ears: [0.5, 0.62], trunk: [[0, 26, 0], [0.2, 66, -4], [0.5, 34, -6], [0.8, -78, -4], [1, -100, 0]], ice: 1.22, awake: false },
  /** The club at its highest: all its weight thrown back onto its haunches, one forefoot off the ground. */
  high: { lean: -19, by: [-9, 0, -10], roll: -2, feet: [[30, 18, 17, 30], [27, -18, 0], [-34, 18, 0], [-58, -17, 0]], head: [-32, 0, 0], ears: [0.9, 0.9], drag: 26, trunk: [[0, 34, 0], [0.2, 80, 0], [0.5, 106, 0], [0.8, 152, 0], [1, 200, 0]], mouth: 1, swing: 15, ice: 0.62, awake: true },
  /** The beat: everything it has come down on the drum; the ears flung on forward past the head that has stopped. */
  beat: { lean: 10, by: [9, 0, -10], feet: [[47, 25, 0], [30, -25, 0], [-26, 18, 0], [-57, -17, 0, 14]], head: [-30, 0, 0], ears: [1.0, 1.0], drag: -30, trunk: [[0, 44, 0], [0.2, 40, 0], [0.5, -22, 0], [0.8, -96, 0], [1, -122, 0]], onto: 1, beat: 1, swing: 21, ice: 0.62, awake: true },
  /** The sweep: shoulder, neck and head all thrown after the club, which runs along the ground. */
  sweep: { lean: 13, roll: 9, twist: -10, by: [0, 0, -3], feet: [[24, 25, 0], [40, -24, 0], [-34, 20, 0], [-54, -19, 0]], head: [22, 8, -26], ears: [0.75, 0.2], drag: 34, trunk: [[0, -20, -60], [0.2, -36, -62], [0.5, -16, -48], [0.8, 0, -16], [1, 4, 18]], mouth: 0.7, ice: 0.5, awake: true },
  /** The charge: head down, the tusk before it, the club flung up behind its brow, the ears streaming. */
  charge: { lean: 6, by: [10, 0, 5], roll: 3, feet: [[72, 20, 15, -28], [2, -18, 8, 50], [0, 18, 0, 0], [-88, -17, 9, 56]], head: [9, 0, 6], ears: [0.2, 0.2], drag: 8, wave: [0.7, 0.6], trunk: [[0, 14, 4], [0.2, 56, 8], [0.5, 104, 10], [0.8, 162, 8], [1, 206, 0]], mouth: 1, sway: 62, swing: 8, ice: 0.5, awake: true },
  /** The drum broken: up on its hind legs, both forefeet and the club over the ground they are about to break. */
  rear: { lean: -47, by: [4, 0, -9], roll: -3, feet: [[56, 20, 86, 26], [50, -19, 104, 40], [-24, 19, 0], [-52, -18, 0]], head: [18, 0, 6], ears: [0.9, 0.9], drag: 24, trunk: [[0, 30, 0], [0.2, 66, 4], [0.5, 104, 8], [0.8, 142, 10], [1, 196, 0]], mouth: 1, drum: 'broken', swing: 16, tower: false, slabs: false, ice: 0.3, awake: true },
} as const satisfies Record<string, BeastPose>;

/** SLABS OF THE FIELD'S ICE broken up round a place: thick, tilted outward, their broken sides lit through. */
export function slabs(k: number, seed: number, n: number, near: number, far: number, size = 1, C: Canvas = { w: 460, h: 300, ax: 230, ay: 190 }): Drawn {
  const g = new Fig(0, undefined, k);
  const top = g.sc.mat({ ramp: ICE, crease: 0.2, paint: (h) => (h.n[2] > 0.72 && hash(Math.floor(h.x / 5), Math.floor(h.y / 3), seed) > 0.3 ? shadeOf(LYING, h.tone + 0.4) : null) });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash(i, 1, seed) * 0.7, r = lerp(near, far, hash(i, 2, seed)), s = size * (5 + 9 * hash(i, 3, seed) ** 1.6), t = (18 + hash(i, 4, seed) * 44) * D;
    const o: V3 = [Math.cos(a), Math.sin(a), 0], w: V3 = [-Math.sin(a), Math.cos(a), 0];
    // (its inner edge down, its outer edge up)
    const x = add(mul(o, Math.cos(t)), [0, 0, Math.sin(t)] as V3), up = add(mul(o, -Math.sin(t)), [0, 0, Math.cos(t)] as V3);
    const c = add(mul(o, r), [0, 0, s * Math.sin(t) * 0.62] as V3), wd = s * (0.6 + 0.7 * hash(i, 5, seed)), sk = (hash(i, 6, seed) - 0.5) * 0.9;
    // (two corners cut into one slab, so that it is no brick)
    g.boxOn(top, 'slab' + i, c, mul(add(x, mul(w, sk)), s), mul(w, wd * 0.7), mul(up, 2.1 * size), 0.6, 0.6);
    g.boxOn(top, 'slab' + i, add(c, mul(w, wd * 0.6)), mul(add(x, mul(w, -sk)), s * 0.6), mul(w, wd * 0.6), mul(up, 2.0 * size), 0.6, 0.6);
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
}

/** WHAT LIES OF THE DRUM (and of the tower) when it has broken them: half its hoop on edge, staves every way, its skin on the snow. */
export function wreck(k: number, what: 'drum' | 'tower', C: Canvas = { w: 420, h: 260, ax: 210, ay: 170 }): Drawn {
  const g = new Fig(what === 'drum' ? 30 : -50, undefined, k);
  const M = (r: Ramp): number => g.sc.mat({ ramp: r, paint: (h) => (h.n[2] + (vnoise(h.p, 8, 71) - 0.5) * 0.5 > 0.98 ? shadeOf(LYING, h.tone) : null) });
  const w = M(BLACKWOOD), b = M(WOOD), fe = M(IRON), sk = g.sc.mat({ ramp: DRUM });
  if (what === 'drum') {
    const R = 27;
    for (let i = 0; i < 15; i++) { const p = (j: number): V3 => { const a = (j / 24) * TAU + 0.1; return [Math.cos(a) * R, Math.sin(a) * 9 - 4, Math.sin(a) * R * 0.86 + 1]; }; g.cone(fe, 'hoop', p(i), p(i + 1), 2.8, 2.8, 0.4); }
    g.tri(sk, 'skin', [-24, 2, 2], [10, 14, 1.5], [-2, -14, 7], 0.9, 0.4); g.tri(sk, 'skin', [10, 14, 1.5], [22, -8, 2], [-2, -14, 7], 0.9, 0.4); g.tri(sk, 'skin', [22, -8, 2], [16, -20, 1], [-2, -14, 7], 0.9, 0.4);
    for (let i = 0; i < 13; i++) { const a = hash(i, 1, 3) * TAU, r = 16 + hash(i, 2, 3) * 34, t = hash(i, 3, 3) * TAU, c: V3 = [Math.cos(a) * r, Math.sin(a) * r, 3 + hash(i, 5, 3) * 3], d: V3 = [Math.cos(t) * 12, Math.sin(t) * 12, (hash(i, 4, 3) - 0.4) * 12]; g.cone(w, 's' + i, sub(c, d), add(c, d), 3.4, 3, 0.3); g.cone(w, 's' + i, add(c, d), add(c, mul(d, 1.6)), 2.2, 0.2, 0.3); }
  } else {
    for (let i = 0; i < 9; i++) { const a = hash(i, 1, 5) * TAU, r = hash(i, 2, 5) * 26, t = hash(i, 3, 5) * TAU, l = 14 + hash(i, 6, 5) * 14, c: V3 = [Math.cos(a) * r, Math.sin(a) * r, 5 + hash(i, 5, 5) * 9], d: V3 = [Math.cos(t) * l, Math.sin(t) * l, (hash(i, 4, 5) - 0.5) * 20]; g.cone(i % 3 ? b : w, 'p' + i, sub(c, d), add(c, d), 3, 2.7, 0.3); g.cone(b, 'p' + i, add(c, d), add(c, mul(d, 1.35)), 2, 0.2, 0.3); }
    for (let i = 0; i < 4; i++) g.box(w, 'b' + i, [i * 9 - 14, 6 - i * 6, 6 + i], [4, 13, 1.4], 0.5, 0.2, undefined, seg([0, 0, 0], 12 * (i - 1), 20 - i * 12, i * 33));
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
}

/** WHERE HIS LOOKS DIFFER on the picture: the box round the tower and the ice, or round the drum, at a pose (dots from his own place). */
export function boxOf(yaw: number, k: number, P: BeastPose, what: 'back' | 'drum'): readonly [number, number, number, number] {
  const { g } = beast(yaw, k, P, BEAST_CANVAS, true), is = what === 'back' ? /^(post|pad|floor|wall|front|roof|slab|stump|bit|girth|drip)/ : /^(drum|hoop|skin|lace|st\d|rag)/;
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  const at = (p: V3, r: number): void => { const x = 0.8165 * (p[0] + p[1]), y = 0.40825 * (p[0] - p[1]) - p[2]; a = Math.min(a, x - r); c = Math.max(c, x + r); b = Math.min(b, y - r); d = Math.max(d, y + r); };
  for (const p of g.sc.prims) {
    if (!is.test(p.piece)) continue;
    if (p.k === 'cone') { at(p.a, p.ra); at(p.b, p.rb); } else if (p.k === 'tri') { at(p.a, p.thick); at(p.b, p.thick); at(p.c, p.thick); } else at(p.c, Math.hypot(...p.axes.map((v) => len3(v))));
  }
  return [Math.floor(a) - 3, Math.floor(b) - 3, Math.ceil(c) + 3, Math.ceil(d) + 3];
}
