// WHAT THE PRINCESS PAINTED ANEW SENDS OUT (floor 16): WHAT WARNS ON HER FLOOR GROWS. Nettles come up out of the grass along the edges of what she will
// strike, taller as the blow comes, their hairs burning at the last; torn flat by it. The snare's thicket, stems as thick as an arm; her swans, white, in
// flat feathers, truly turned eight ways. Baked by tools/princess_anew_fx_bake.ts; laid by godot/scripts/princess_anew_fx.gd.
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { DEAD7, LEAF7, MIST7, PLUME7, STEM7, at3, leafSolid } from './princess_anew';

const D = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, t: number): number => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const HOT = ramp7('#7a1058', '#a8185f', '#d8306f', '#ff4f8a', '#ff86a4', '#ffc0b8', '#fff0d8');
interface Green { leaf: number; leaf2: number; stem: number; hot: number }
const greens = (b: Solid7, dead = 0): Green => {
  const mix = (a: ReturnType<typeof ramp7>): ReturnType<typeof ramp7> => a.map((c, i) => c.map((v, j) => Math.round(v + (DEAD7[i][j] - v) * dead)) as never);
  return { leaf: b.stuff({ ramp: mix(LEAF7), gain: 1.5, lift: 0.06, edge: true, whole: 2 }), leaf2: b.stuff({ ramp: mix(LEAF7), gain: 1.3, lift: -0.06, edge: true, whole: 2 }), stem: b.stuff({ ramp: mix(STEM7), gain: 1.4, lift: 0.03, edge: true }), hot: b.stuff({ ramp: HOT, gain: 1.1, lift: 0.14 }) };
};

// --- A NETTLE COMING UP ----------------------------------------------------------------------------------------------------------------------------------
export const SPROUT = { w: 40, h: 40, ax: 20, ay: 32 }, SPROUT_KINDS = 5, SPROUT_N = 8;
/** `i` 0 to 4: how far it is grown; 5: grown, and burning; 6, 7: torn flat by what came over it. `grey`: withered, for the ring of silence. */
export function sproutAt(kind: number, i: number, grey = false): Px {
  const b = new Solid7(), st = stage('front', SPROUT.ax, SPROUT.ay, { w: SPROUT.w, h: SPROUT.h }), G = greens(b, grey ? 0.8 : 0), flat = i >= 6 ? (i - 5) / 2 : 0, g = [0.2, 0.4, 0.62, 0.82, 0.96, 1.1, 1, 0.8][i];
  const n = 1 + (kind % 3 === 0 ? 1 : 0) + (kind === 4 ? 1 : 0);
  for (let q = 0; q < n; q++) {
    const a = hash(kind, q, 71) * TAU, h = (17 + 7 * hash(kind, q + 3, 71)) * g * (q ? 0.72 : 1), base: V3 = q ? [Math.cos(a) * 4.5, Math.sin(a) * 4.5, 0] : [0, 0, 0], ln = 0.18 + 1.5 * flat, tip: V3 = add(base, [Math.cos(a + 1) * h * ln, Math.sin(a + 1) * h * ln, h * (1 - 0.86 * flat)]);
    const at = (u: number): V3 => add(lerp3(base, tip, u), [0, 0, 1.4 * Math.sin(Math.PI * u) * (1 - flat)]);
    b.loft(`s${q}`, G.stem, along([0, 0.35, 0.7, 1].map((u) => ({ p: at(u), x: 1.15 - 0.6 * u, y: 1.15 - 0.6 * u })), [0.3, 0.2, 0.1], 4, 45), { cap: [true, true] });
    const pairs = i < 1 ? 1 : i < 3 ? 2 : 3;
    for (let k = 0; k < pairs; k++) for (const sd of [0, Math.PI]) {
      if (i === 7 && hash(kind + k, sd > 0 ? 1 : 2, 73) < 0.5) continue;
      const u = pairs === 1 ? 0.9 : 0.34 + (0.62 * k) / (pairs - 1), an = a + k * 1.45 + sd + 0.4, o: V3 = norm([Math.cos(an), Math.sin(an), (i < 2 ? 1.1 : 0.32) - flat * 0.3]);
      leafSolid(b, `l${q}${k}${sd > 0}`, (k + (sd > 0 ? 1 : 0)) % 2 ? G.leaf2 : G.leaf, at(u), o, [0, 0, 1], (9.5 - 1.8 * k) * (0.45 + 0.6 * g), 0.36, 0.35, 3);
    }
  }
  const px = paint7(b, st, [], SPROUT.w, SPROUT.h, null).px;
  if (i === 4 && !grey) edge(px, '#8a1450');
  if (i === 5) edge(px, FLAME[2]);
  return px;
}
/** A creeping leaf of the runner between them, lying on the grass: `i` which way it lies (0 to 7), `hot` burning. */
export function creeperAt(i: number, hot: boolean): Px {
  const b = new Solid7(), st = stage('front', 12, 12, { w: 24, h: 24 }), G = greens(b), a = (i / 8) * TAU;
  leafSolid(b, 'l', G.leaf, [0, 0, 1], [Math.cos(a), Math.sin(a), 0.12], [0, 0, 1], 9, 0.4, 0.05, 3);
  const px = paint7(b, st, [], 24, 24, null).px;
  if (hot) edge(px, FLAME[2]);
  return px;
}

/** A swan's feather, fallen: `i` which way it lies (0 to 7). */
export function featherAt(i: number): Px {
  const b = new Solid7(), st = stage('front', 8, 8, { w: 16, h: 16 }), m = b.stuff({ ramp: PLUME7, gain: 1.3, lift: 0.2 }), a = (i / 8) * TAU + 0.3, f: V3 = [Math.cos(a), Math.sin(a), 0.1 * (i % 3)], l: V3 = [-f[1], f[0], 0.35];
  for (const q of [1, -1]) b.loft('f', m, [[at3([0, 0, 0.6], f, -5), at3([0, 0, 0.6], f, -5, l, q * 0.3)], [at3([0, 0, 1], f, -1), at3([0, 0, 1], f, -2, l, q * 1.7)], [at3([0, 0, 1], f, 3), at3([0, 0, 1], f, 2, l, q * 1.8)], [at3([0, 0, 0.8], f, 6), at3([0, 0, 0.8], f, 5.6, l, q * 0.3)]], { open: true, back: m, dk: () => (q > 0 ? 0.05 : -0.16) });
  return paint7(b, st, [], 16, 16, null).px;
}

// --- MIST AND TURF, thrown up where its hooves come down ------------------------------------------------------------------------------------------------------
export const PUFF = { w: 74, h: 44 }, PUFF_KINDS = 3, PUFF_N = 5;
/** Moonlit mist in rags, leaning the way it goes (to the right), gone from its tail inward. */
export function puffAt(kind: number, i: number): Px {
  const { w: W, h: H } = PUFF, px = new Px(W, H), k = i / (PUFF_N - 1), rolls = Array.from({ length: 8 }, (_, j) => { const u = j / 7, r = (3 + 6 * hash(j, kind, 81)) * (0.7 + 0.6 * Math.sin(Math.PI * u)) * (0.75 + 0.35 * k); return { x: 6 + u * (W - 14), y: H - 5 - r * 0.7 - hash(j, kind, 82) * 9 * u - 5 * k * u, r }; });
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    let lit = -9;
    for (const q of rolls) { const dx = (x + 0.5 - q.x) / (q.r * 1.8), dy = (y + 0.5 - q.y) / (q.r * 0.8), d = dx * dx + dy * dy; if (d < 1) lit = Math.max(lit, 3.4 - 2.4 * dy - 1.3 * dx); }
    if (lit < -5) continue;
    const n = 0.55 * hash((x + y) >> 2, y >> 1, kind * 7 + i) + 0.45 * hash(x >> 3, y >> 1, kind * 7 + 91);
    if (n < 0.27 + 0.6 * k * (1.25 - x / W)) continue;
    const c = MIST7[Math.max(3, Math.min(6, Math.floor(lit + 1.2)))], j = (y * W + x) * 4;
    px.d[j] = c[0]; px.d[j + 1] = c[1]; px.d[j + 2] = c[2]; px.d[j + 3] = n < 0.35 + 0.5 * k ? 150 : 225;
  }
  return px;
}
/** A clod of turf turning over: grass on one side, wet earth on the other. */
export function clodAt(i: number): Px {
  const b = new Solid7(), st = stage('front', 10, 11, { w: 20, h: 20 }), G = greens(b), soil = b.stuff({ ramp: ramp7('#120c1c', '#221622', '#3a2628', '#583a2c', '#7c5838', '#a07c50', '#c8a878'), gain: 1.3 }), a = (i / 6) * TAU, x: V3 = [Math.cos(a), 0, Math.sin(a)], z: V3 = [-Math.sin(a), 0, Math.cos(a)];
  b.loft('c', soil, [ring(mul(z, -2.2), mul(x, 2.0), [0, 1.8, 0], 5), ring(mul(z, 0.8), mul(x, 4.0), [0, 3.4, 0], 6 - 1)], { cap: [true, true] });
  b.loft('g', G.leaf, [ring(mul(z, 0.9), mul(x, 4.2), [0, 3.6, 0], 5), ring(mul(z, 2.0), mul(x, 3.4), [0, 2.8, 0], 5)], { cap: [true, true] });
  return paint7(b, st, [], 20, 20, null).px;
}

// --- THE SNARE: a thicket bursts up round you -------------------------------------------------------------------------------------------------------------------
export const SNARE = { w: 420, h: 310, ax: 210, ay: 200 };
const R = 2.5 * 39.19;
export interface SnareAt { up: number; hp: number; sway: number; hit: number; wither: number; broken: number }
/** (as godot/scripts/act3/pr_marks.gd SNARE_F counts its pictures) */
export const SNARE_FRAMES = 4 + 3 * 18 + 14;
export function snareSpec(n: number): SnareAt {
  const base: SnareAt = { up: 1, hp: 1, sway: 0, hit: 0, wither: 0, broken: -1 };
  if (n < 4) return { ...base, up: [0.1, 0.55, 1.14, 1.04][n] };
  if (n < 58) {
    const s = Math.floor((n - 4) / 18), k = (n - 4) % 18, hp = 1 - s / 3;
    if (k < 10) return { ...base, hp, sway: Math.floor(k / 2) / 5 };
    if (k < 12) return { ...base, hp, hit: k === 10 ? 1 : 0.45 };
    return { ...base, hp, wither: (Math.floor((k - 12) / 1.5) + 1) / 4 };
  }
  return { ...base, hp: 1 / 3, broken: Math.floor((n - 58) / 2) / 7 };
}
/** Half of it: `near` what stands before whoever is in it, or behind. */
export function snareAt(q: SnareAt, near: boolean): Px {
  const b = new Solid7(), st = stage('front', SNARE.ax, SNARE.ay, { w: SNARE.w, h: SNARE.h }), G = greens(b, Math.round(q.wither * 4) / 4), N = 13, M = 15;
  for (let i = 0; i < N + M; i++) {
    const tall = i < N, a = tall ? (i / N) * TAU + 0.25 * hash(i, 0, 91) : hash(i, 3, 91) * TAU, r = tall ? R * (0.93 + 0.1 * hash(i, 1, 91)) : R * (0.55 + 0.38 * hash(i, 4, 91)), foot: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0];
    if (st.near(foot) > 0 !== near) continue;
    const alive = hash(i, 21, 92) * 0.8 + (tall ? 0 : 0.2) <= q.hp + 0.001, tw = a + (tall ? (i % 2 ? 0.95 : -0.75) + 0.4 * hash(i, 9, 91) : hash(i, 7, 91) * TAU), H = tall ? 62 + 20 * hash(i, 2, 91) : 20 + 16 * hash(i, 5, 91), reach = tall ? r * (0.55 + 0.2 * hash(i, 8, 91)) : 14, L = 12;
    // (before him they arch lower, so that he is seen in it)
    const h = H * (near && tall ? 0.66 : 1) * (1 - 0.75 * smooth(0.2, 1, q.wither)), br = q.broken, sw = Math.sin(q.sway * TAU + i * 1.7), sh = q.hit * (i % 2 ? 5 : -5);
    const at = (k: number): V3 => [foot[0] - Math.cos(tw) * reach * k ** 1.6 + sh * k + sw * 2.4 * k + 5 * Math.sin(k * 7 + i), foot[1] - Math.sin(tw) * reach * k ** 1.6 + sw * 1.6 * k + 5 * Math.cos(k * 6 + i * 2), h * Math.sin(k * Math.PI * 0.62) - (1 - q.up) * (h + 8)];
    const cut = alive ? 1 : 0.3, thick = tall ? 4.2 : 2.6;
    let pts = Array.from({ length: L + 1 }, (_, j) => at((j / L) * cut));
    if (br >= 0 && !alive) { if (br > 0.45) continue; }
    const parts: V3[][] = [];
    if (br >= 0 && alive) for (let p = 0; p < 3; p++) {
      // (broken: each snapped in three and flung out, over and down)
      if (br > 0.82) break;
      const seg = pts.slice(p * 4, p * 4 + 5), c = seg[2], an = a + (hash(i, p, 93) - 0.5) * 1.4, d = br * (40 + 60 * hash(i, p + 3, 93)), spin = br * (p % 2 ? 5 : -5), up = 60 * br - 150 * br * br;
      parts.push(seg.map((s) => { const v = sub(s, c), cs = Math.cos(spin), sn = Math.sin(spin); return [c[0] + v[0] * cs - v[2] * sn + Math.cos(an) * d, c[1] + v[1] + Math.sin(an) * d, Math.max(1.5, c[2] * (1 - br * br) + v[0] * sn + v[2] * cs + up)] as V3; }));
    } else {
      // (only what is out of the ground is seen)
      const seen: V3[] = [];
      pts.forEach((p, j) => { if (p[2] >= 0) { if (j && pts[j - 1][2] < 0) { const o = pts[j - 1], u = -o[2] / (p[2] - o[2]); seen.push(lerp3(o, p, u)); } seen.push(p); } });
      pts = seen; if (pts.length > 1) parts.push(pts);
    }
    parts.forEach((v, p) => {
      const n = v.length - 1, name = `v${i}${p}`;
      b.loft(name, G.stem, along(v.map((o, j) => ({ p: o, x: thick * (1 - 0.6 * (p * 4 + j) / 13) , y: thick * (1 - 0.6 * (p * 4 + j) / 13) })), [0.1, 0.3, 0.2], 6, 15), { cap: [true, true], dk: (j) => (j % 3 ? 0.03 : -0.08) });
      for (let j = 1; j <= n; j++) for (const sd of tall ? [1, -1] : [j % 2 ? 1 : -1]) {
        if (q.wither > 0.4 && hash(i * 20 + j, sd + 2, 94) < q.wither) continue;
        const tn = norm(sub(v[Math.min(n, j + 1)], v[j - 1])), ac = norm(cross(tn, [0, 0, 1]), [1, 0, 0]), o = norm(add(add(mul(ac, sd), mul(tn, 0.9 * hash(i * 5 + j, sd + 6, 96) - 0.3)), [0, 0, 1.1 * hash(i * 3 + j, sd + 4, 96) - 0.35 - 0.8 * q.wither]));
        if (alive ? hash(i * 7 + j, sd + 9, 96) < 0.48 : j % 4 !== 2) continue;
        leafSolid(b, `${name}l${j}${sd}`, (j + (sd > 0 ? 1 : 0)) % 2 ? G.leaf2 : G.leaf, v[j], o, [0, 0, 1], (tall ? 23 : 17) * (0.65 + 0.5 * hash(i * 9 + j, sd + 5, 94)) * (q.up < 1 ? 0.5 + 0.5 * q.up : 1), 0.33, 0.45, 4);
      }
      // (hooked thorns, their points burning)
      if (tall && q.wither < 0.3) for (let j = 1; j < n; j += 2) { const u = norm(cross(sub(v[j + 1], v[j - 1]), [i % 2 ? 1 : -1, 0.6, 0.2])); b.tri(`${name}t${j}`, G.hot, at3(v[j], u, thick * 0.5), at3(at3(v[j], u, thick * 0.4), [0, 0, 1], 2.2), at3(at3(v[j], u, thick + 4), [0, 0, 1], -1.5), 0.1); }
    });
    // (the turf it broke through, heaved up round its foot)
    if (q.up > 0.05 && q.wither < 0.9 && br < 0.5) for (let c = 0; c < (tall ? 3 : 1); c++) { const an = a + (c - 1) * 0.09, o: V3 = [Math.cos(an) * (r + 5 + 3 * hash(i, c, 95)), Math.sin(an) * (r + 5), 0.4]; leafSolid(b, `turf${i}${c}`, G.leaf2, o, norm([Math.cos(an + c - 1), Math.sin(an + c - 1), 0.5]), [0, 0, 1], 9, 0.45, 0.6, 3); }
  }
  const px = paint7(b, st, [], SNARE.w, SNARE.h, null).px;
  edge(px, ENEMY_RIM);
  return px;
}

// --- HER SWANS ------------------------------------------------------------------------------------------------------------------------------------------------------
export const SWAN = { w: 150, h: 140, ax: 75, ay: 78 }, FLY_N = 12, DIVE_N = 8;
/** One of her eleven brothers: `dive`: low and fast, its wings half shut, its neck a spear; else flying, a slow deep beat. */
export function swanAt(dive: boolean, i: number, view: PaintView): Px {
  const b = new Solid7(), st = stage(view, SWAN.ax, SWAN.ay, { w: SWAN.w, h: SWAN.h }), white = b.stuff({ ramp: PLUME7, gain: 1.55, lift: 0.16, edge: true, whole: 2 }), under = b.stuff({ ramp: PLUME7, gain: 1.2, lift: -0.1 }), bill = b.stuff({ ramp: ramp7('#5a1a2c', '#8a2c28', '#c04a24', '#e87428', '#ffa040', '#ffce7a', '#fff0c0'), gain: 1.1, lift: 0.1 }), black = b.stuff({ ramp: ramp7('#07060f', '#0a0a18', '#101022', '#181830', '#2a2c48', '#4a4e70', '#8088a8') }), eye = b.stuff({ ramp: HOT, lift: 0.3 });
  const ph = (i / (dive ? DIVE_N : FLY_N)) * TAU, beat = dive ? 24 + 5 * Math.sin(ph) : 34 * Math.cos(ph) + 6, late = dive ? 6 : 30 * Math.cos(ph - 0.9) - 4, K = dive ? 0.86 : 0.7;
  const up = dive ? 0 : -2.2 * Math.cos(ph), tip = dive ? -9 : 2, rot = (p: V3): V3 => { const c = Math.cos(tip * D), s = Math.sin(tip * D); return [(p[0] * c - p[2] * s) * K, p[1] * K, (p[0] * s + p[2] * c + up) * K]; };
  const T = (name: string, m: number, rows: readonly (readonly [number, number, number, number])[]): void => b.loft(name, m, rows.map(([x, z, h, w]) => ring(rot([x, 0, z]), [0, w * K, 0], [0, 0, h * K], 8, undefined, 22)), { cap: [true, true], dk: (_i, j) => (j % 2 ? 0.02 : -0.02) });
  T('body', white, [[-19, 1.5, 0.8, 3.2], [-13, 0.8, 3.4, 4.6], [-5, 0, 5.4, 6.0], [4, 0, 5.8, 6.0], [11, 0.9, 4.2, 4.2], [15, 1.8, 2.8, 2.7]]);
  // (its neck, stretched out, a slow bend in it)
  const nk = Array.from({ length: 7 }, (_, j) => { const u = j / 6; return rot([14 + 26 * u, 0.7 * Math.sin(ph + u * 3) * u, 1.8 + 2.4 * Math.sin(u * 3.1) * (dive ? 0.3 : 1) - (dive ? 2.5 * u : 0)]); });
  b.loft('neck', white, along(nk.map((p, j) => ({ p, x: 2.5 - 0.14 * j, y: 2.4 - 0.14 * j })), [0, 0, 1], 7), {});
  const hd = nk[6], hf = norm(sub(nk[6], nk[4])), hu = norm(cross(hf, [0, 1, 0]).map((v) => -v) as unknown as V3), U: V3 = hu[2] < 0 ? mul(hu, -1) : hu;
  b.ball('head', white, at3(hd, hf, 1.5), mul(hf, 3.6), [0, 2.4, 0], mul(U, 2.5), 4, 7);
  b.loft('bill', bill, along([{ p: at3(hd, hf, 4.4), x: 1.7, y: 1.6 }, { p: at3(hd, hf, 7.5), x: 1.1, y: 1.3 }, { p: at3(hd, hf, 10), x: 0.5, y: 0.8 }], U, 5), { cap: [true, true] });
  b.ball('knob', black, at3(at3(hd, hf, 4.4), U, 1.5), mul(hf, 1.4), [0, 1.5, 0], mul(U, 1.1), 3, 5);
  for (const q of [1, -1]) b.ball(`eye${q}`, eye, at3(at3(hd, hf, 2.8), U, 0.5, [0, 1, 0], q * 2.2), mul(hf, 0.8), [0, 0.6, 0], mul(U, 0.8), 2, 4);
  // ITS WINGS: an arm of small feathers, then the great ones, each by itself, spread like fingers at the end of the stroke
  for (const q of [1, -1]) {
    const sweep = dive ? 38 : 6, dir = (el: number, sw: number): V3 => [-Math.sin(sw * D) * Math.cos(el * D), q * Math.cos(sw * D) * Math.cos(el * D), Math.sin(el * D)], S0: V3 = [7, q * 4.2, 3], E = add(S0, mul(dir(beat, -10 + sweep * 0.3), 17)), W1 = add(E, mul(dir(late, sweep), 15)), fw: V3 = [1, 0, 0];
    const arm = (u: number): V3 => (u < 0.53 ? lerp3(S0, E, u / 0.53) : lerp3(E, W1, (u - 0.53) / 0.47));
    const rows = Array.from({ length: 8 }, (_, j) => { const u = j / 7, p = arm(u), back = 17.5 - 3 * u; return [rot(at3(p, fw, 2.4)), rot(at3(at3(p, fw, -4), [0, 0, 1], 1.7)), rot(at3(p, fw, -back * 0.62, [0, 0, 1], 0.6)), rot(at3(p, fw, -back, [0, 0, 1], -0.8))]; });
    b.loft(`wing${q}`, white, rows, { open: true, back: under, dk: (_j, c) => (c === 0 ? 0.08 : c === 2 ? -0.09 : 0) });
    for (let f = 0; f < 6; f++) { const u = 0.1 + 0.15 * f, p = at3(arm(u), fw, -11), e = at3(p, fw, -11.5 - 1.2 * (f % 2), [0, 0, 1], -1.2, [0, q, 0], 1.6); b.quad(`sec${q}${f}`, white, rot(at3(p, [0, 1, 0], -2.2)), rot(at3(p, [0, 1, 0], 2.2)), rot(at3(e, [0, 1, 0], 1.2)), rot(at3(e, [0, 1, 0], -1.2)), f % 2 ? -0.08 : 0.02, under); }
    for (let f = 0; f < 6; f++) {
      const an = sweep * 0.8 + 6 + f * (dive ? 9 : 13), L = (24 - 1.7 * f) * (dive ? 1.05 : 1), el = late * 0.75 + (dive ? 0 : 9 * Math.cos(ph - 1.3)), d = dir(el, an), p = at3(W1, fw, -1.4 * f), m = add(p, mul(d, L * 0.55)), e = add(p, mul(d, L)), w = norm(cross(d, [0, 0, 1]));
      b.loft(`pri${q}${f}`, white, [[rot(at3(p, w, -1.5)), rot(at3(p, w, 1.5))], [rot(at3(m, w, -2.0)), rot(at3(m, w, 2.0))], [rot(at3(e, w, -0.5)), rot(at3(e, w, 0.5))]], { open: true, back: under, dk: () => (f % 2 ? -0.07 : 0.03) });
    }
  }
  for (let f = 0; f < 3; f++) b.quad(`tail${f}`, white, rot([-16, (f - 1) * 2 - 1.4, 2]), rot([-16, (f - 1) * 2 + 1.4, 2]), rot([-26, (f - 1) * 5 + 1.6, 1]), rot([-26, (f - 1) * 5 - 1.6, 1]), f === 1 ? 0.04 : -0.05, under);
  for (const q of [1, -1]) b.loft(`foot${q}`, black, along([{ p: rot([-10, q * 2, -4]), x: 0.8, y: 0.8 }, { p: rot([-20, q * 2, -3]), x: 0.7, y: 1.2 }], [0, 0, 1], 4), { cap: [true, true] });
  const px = paint7(b, st, [], SWAN.w, SWAN.h, null).px;
  edge(px, ENEMY_RIM);
  return px;
}
