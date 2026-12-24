// THE CITY'S SECOND HALF ANEW, WHAT FLIES LOOSE OF THEIRS AND WHAT THEY LEAVE, painted by the same hand: the watch's lantern as it flies, the dredger's
// net (in the air, on the floor), the orderly's gurney (standing, rolling, wrecked), the broken marble the keeper flings, and the floor where his
// marble head came down. Baked by tools/godot_bake_city_two.ts `loose`, one strip each; shown by godot/scripts/city_two.gd.
import { D, TAU, hash, lerp } from './desert_kit';
import type { Canvas } from './desert_kit';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { light } from './cult_light';
import type { Stuff } from './cult_light';
import { begin } from './cult_anew';
import { CT, headFace, lantern, marbleHead } from './city_two';
import type { CTone } from './city_two';
import { YAWS } from './city_small';
import type { Px } from '../engine/px';

export interface Strip { C: Canvas; n: number; draw: (i: number) => Px }
const spun = (a: number, b: number): { x: V3; y: V3; z: V3 } => {
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  return { x: [ca, sa * cb, sa * sb], y: [-sa, ca * cb, ca * sb], z: [0, -sb, cb] };
};
const kit = (yaw: number) => { const k = begin(yaw); return { ...k, st: (t: CTone, more: Partial<Stuff> = {}): number => k.of({ tones: CT[t], hollow: 0.18, ...more }) }; };
const S1 = 1.2;

/** Turning in the air, 16 pictures a turn: its middle on the canvas's foot point. */
const LANTERN: Strip = { C: { w: 48, h: 48, ax: 24, ay: 24 }, n: 16, draw: (i) => {
  const { fig: g, stuff, st } = kit(0);
  g.floor = false;
  const a = (i / 16) * TAU, w: V3 = [Math.sin(a) * 0.9, 0.3, -Math.cos(a)];
  const p = mul(norm(w), -9 * 1.15);
  const at = lantern(g, { iron: st('lacquer', { least: 0.2 }), glow: st('fire', { least: 0.7 }) }, p, w, 1.15);
  // (its fire torn out behind it)
  const f = st('fire', { own: true });
  for (let k = 0; k < 4; k++) g.cone(f, 'tongue' + k, add(at, [-2 - k * 2.4, (hash(i, k, 3) - 0.5) * 4, 1.6 + k * 1.2]), add(at, [-6 - k * 3 - 3 * hash(i, k, 4), (hash(i, k, 5) - 0.5) * 6, 4 + k * 2]), 1.8 - k * 0.36, 0.3, 0.2);
  return light(g.sc, stuff, 24, 24, 48, 48, null, { size: S1 }).px;
} };
/** The net: 0 to 7 in the air, opening as it goes and turning; 8 and 9 on the floor (as it falls, and lain). A round of cord 0.85 tiles out. */
const NET: Strip = { C: { w: 132, h: 96, ax: 66, ay: 56 }, n: 10, draw: (i) => {
  const { fig: g, stuff, st } = kit(0);
  const lying = i >= 8, k = lying ? 1 : lerp(0.3, 1, Math.min(1, i / 5)), R = 33.3 * k, turn = i * 0.34, dome = lying ? (i === 8 ? 3 : 0.4) : lerp(15, 9, i / 7);
  if (!lying) g.floor = false;
  const cord = st('sack', { least: 0.34, at: (p) => ({ d: Math.sin((p[0] + p[1]) * 1.3) > 0.4 ? -1 : 0 }) }), lead = st('iron', { shine: 0.4, least: 0.36 });
  const P = (r: number, a: number): V3 => { const q = r * R * (1 + (lying ? 0.1 : 0.06) * Math.sin(a * 3 + r * 4)); return [Math.cos(a + turn) * q, Math.sin(a + turn) * q, Math.max(0.5, dome * (1 - r * r) + (lying ? 1.2 * hash(Math.round(r * 4), Math.round(a * 5), 2) : 0) + 0.5)]; };
  const N = 12, M = 4;
  for (let r = 1; r <= M; r++) for (let a = 0; a < N; a++) {
    const o = r % 2 ? 0 : TAU / N / 2, q = (a / N) * TAU + o, p = P(r / M, q);
    // (its meshes run aslant, knot to knot)
    if (r < M) for (const s of [-1, 1]) g.cone(cord, 'net', p, P((r + 1) / M, q + (s * TAU) / N / 2), 0.62, 0.62, 0);
    if (r === M) g.cone(cord, 'rope', p, P(1, q + TAU / N), 1.05, 1.05, 0.2);
    if (r === 1) g.cone(cord, 'net', [0, 0, dome + 0.6], p, 0.62, 0.62, 0);
  }
  for (let a = 0; a < N; a++) { const o = M % 2 ? 0 : TAU / N / 2, p = P(1, (a / N) * TAU + o); g.ellOn(lead, 'lead' + a, [p[0] * 1.03, p[1] * 1.03, Math.max(1.2, p[2] - (lying ? 0 : 2))], [1.7, 0, 0], [0, 1.7, 0], [0, 0, 1.8], 0); }
  return light(g.sc, stuff, 66, 56, 132, 96, null, { rim: false }).px;
} };
/** THE GURNEY, from the four sides the game has (0 to 3), ten pictures each: 0 standing, 1 to 4 rolling (it rattles, its sheet flies), 5 to 9 wrecked:
 *  thrown up on its end, over, down on its side, a wheel off it. */
export const GURNEY_N = 10;
const GURNEY: Strip = { C: { w: 130, h: 108, ax: 65, ay: 72 }, n: 40, draw: (j) => {
  const side = Math.floor(j / GURNEY_N), i = j % GURNEY_N;
  const { fig: g, stuff, st } = kit(YAWS[side]);
  const w = i >= 5 ? i - 5 : -1;
  const tilt = w < 0 ? (i ? (i % 2 ? 2.4 : -2) : 0) : [22, 48, 74, 88, 90][w], up = w < 0 ? (i ? 0.8 * (i % 2) : 0) : [5, 14, 9, 2, 0][w];
  // (over on its side, not on its end: rolled about its length)
  const ca = Math.cos(tilt * D), sa = Math.sin(tilt * D), pitch = w < 0 ? 0 : [16, 20, 8, 2, 0][w] * D, cp = Math.cos(pitch), sp = Math.sin(pitch);
  const T = (x: number, y: number, z: number): V3 => { const rx = w < 0 ? tilt * D * 0.35 : 0; if (w < 0) return [x, y, Math.max(0, z + up + x * Math.sin(rx))]; const y1 = (y + 12) * ca + z * sa - 12, z1 = -(y + 12) * sa + z * ca; const zz = z1 < 0 ? -z1 : z1; return [x * cp, y1 + (w > 1 ? 4 : 0), Math.max(0, zz + up + x * sp + (x > 0 ? 0 : 0))]; };
  const iron = st('iron', { shine: 0.45, least: 0.26 }), dark = st('lacquer', { shine: 0.4, least: 0.1 }), bed = st('linen', { hollow: 0.2, at: (p) => ({ d: hash(Math.floor(p[0] / 4), Math.floor(p[1] / 4), 6) < 0.16 ? -1.2 : 0 }) }), lea = st('leather', { shine: 0.2, least: 0.2 }), stain = st('band', { least: 0.2 });
  const H = 21, L = 28, W = 11.4;
  const c = (m: number, n: string, a: V3, b: V3, r: number): void => g.cone(m, n, T(...a), T(...b), r, r, 0.2);
  for (const y of [W, -W]) { c(iron, 'rail' + y, [-L, y, H], [L, y, H], 1.25); c(dark, 'brace' + y, [-L * 0.8, y, 6], [L * 0.8, y, H - 1], 0.8); }
  for (const x of [L, -L]) { c(iron, 'end' + x, [x, -W, H], [x, W, H], 1.25); c(iron, 'top' + x, [x, -W, H + 11], [x, W, H + 11], 1.4); for (const y of [W, -W]) { c(iron, 'post' + x + y, [x, y, 5], [x, y, H + 11], 1.3); } c(iron, 'bar' + x, [x, -4, H], [x, -4, H + 11], 0.8); c(iron, 'bar2' + x, [x, 4, H], [x, 4, H + 11], 0.8); }
  // (wheels, spoked)
  for (const x of [L, -L]) for (const y of [W, -W]) {
    if (w >= 2 && x > 0 && y > 0) continue;
    const n = 8; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, b = ((k + 1) / n) * TAU; c(dark, 'wh' + x + y, [x + Math.cos(a) * 4, y * 1.1, 4.8 + Math.sin(a) * 4], [x + Math.cos(b) * 4, y * 1.1, 4.8 + Math.sin(b) * 4], 0.95); }
    const s = i * 0.8; c(iron, 'sp' + x + y, [x + Math.cos(s) * 3.6, y * 1.1, 4.8 + Math.sin(s) * 3.6], [x - Math.cos(s) * 3.6, y * 1.1, 4.8 - Math.sin(s) * 3.6], 0.6);
  }
  if (w >= 2) { const a0: V3 = [22 + w * 5, 20 + w * 3, 1.2]; for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, b = ((k + 1) / 8) * TAU; g.cone(dark, 'off', add(a0, [Math.cos(a) * 4, Math.sin(a) * 4, w === 2 ? 5 : 0]), add(a0, [Math.cos(b) * 4, Math.sin(b) * 4, w === 2 ? 5 : 0]), 0.95, 0.95, 0.2); } }
  // (the mattress and its straps)
  for (let k = 0; k < 7; k++) { const a = T(-L + 3 + k * 7.6, 0, H + 2.4), b = T(-L + 9 + k * 7.6, 0, H + 2.4), l = T(-L + 6 + k * 7.6, W - 2.4, H + 2.4), l0 = T(-L + 6 + k * 7.6, 0, H + 2.4), t = T(-L + 6 + k * 7.6, 0, H + 4.8); g.boxOn(k === 6 ? st('sack', { least: 0.3 }) : bed, 'bed', l0, mul(add(b, mul(a, -1)), 0.62), add(l, mul(l0, -1)), add(t, mul(l0, -1)), 1.4, 0.8); }
  for (const x of [-14, 1, 15]) { c(lea, 'strap' + x, [x, -W, H + 5.4], [x, W, H + 5.4], 1.2); if (i) { const e = T(x, W, H + 4), z: V3 = [e[0] - (w < 0 ? 7 : 1), e[1] + 3, Math.max(1, e[2] + (w < 0 ? 2 : -7))]; g.cone(lea, 'loose' + x, e, z, 1.1, 0.7, 0); } else c(lea, 'hang' + x, [x, W + 0.6, H + 4], [x, W + 1.4, H - 6], 1.05); }
  void stain;
  return light(g.sc, stuff, 65, 72, 130, 108, null, { rim: w < 3 }).px;
} };
/** BROKEN MARBLE, three pieces (a head, a hand, a corner of a slab with a curl of carving), 12 turns each; then the same three lying. */
export const RUBBLE_TURNS = 12;
const RUBBLE: Strip = { C: { w: 44, h: 44, ax: 22, ay: 22 }, n: 39, draw: (i) => {
  const lying = i >= 36, kind = lying ? i - 36 : Math.floor(i / RUBBLE_TURNS), t = lying ? 1 : (i % RUBBLE_TURNS) / RUBBLE_TURNS;
  const { fig: g, stuff, st } = kit(30);
  g.floor = false;
  const a = t * TAU + kind * 1.1, R = spun(a, lying ? 1.2 : a * 1 + 0.6);
  const m = st('marble', { least: 0.3, hollow: 0.3 }), dk = st('ink');
  const q = (x: number, y: number, z: number): V3 => add(mul(R.x, x), add(mul(R.y, y), mul(R.z, z)));
  if (kind === 0) marbleHead(g, { stone: m, hair: st('marble', { least: 0.12, at: () => ({ d: -1.5 }) }), dark: dk }, [0, 0, 0], R.x, R.z, 0.86);
  else if (kind === 1) {
    // (a hand off a statue, broken at the wrist, two fingers gone)
    g.cone(m, 'hand', q(-8, 0, 0), q(-3, 0, 0), 2.9, 2.5, 0.8); g.boxOn(m, 'hand', q(0, 0, 0), mul(R.x, 3.6), mul(R.y, 3.8), mul(R.z, 1.9), 1.2, 0.8);
    for (const [y, l] of [[-2.7, 6.4], [-0.6, 7.4], [1.5, 2]] as const) { g.cone(m, 'f' + y, q(3, y, 0), q(3 + l * 0.6, y, 0.6), 1.35, 1.2, 0.3); if (l > 3) g.cone(m, 'f' + y, q(3 + l * 0.6, y, 0.6), q(3 + l, y, -1), 1.2, 0.9, 0.2); }
    g.cone(m, 'thumb', q(-1, 3.4, 0), q(3, 6.6, 1), 1.5, 1.1, 0.4);
  } else {
    g.boxOn(m, 'slab', q(0, 0, 0), mul(R.x, 7), mul(R.y, 5), mul(R.z, 2.8), 0.6, 0);
    g.tri(m, 'slab', q(6, -5, 0), q(6, 4, 0), q(10.4, 1, 0.6), 2.2, 0.3);
    for (let k = 0; k < 9; k++) { const b = k * 0.75, r = 0.6 + k * 0.36; g.ellOn(m, 'curl', q(-1 + Math.cos(b) * r, Math.sin(b) * r, 3), mul(R.x, 1), mul(R.y, 1), mul(R.z, 0.9), 0.3); }
  }
  const lit = light(g.sc, stuff, 22, 22, 44, 44, null, { rim: !lying });
  if (kind === 0) headFace(lit, g, [0, 0, 0], R.x, R.z, 0.86);
  return lit.px;
} };
/** THE FLOOR WHERE THE MARBLE HEAD CAME DOWN: a dint, slabs of the paving tilted up round it, splinters of marble; two of them. */
const DINT: Strip = { C: { w: 150, h: 96, ax: 75, ay: 48 }, n: 2, draw: (i) => {
  const { fig: g, stuff, st } = kit(0);
  const pav = st('dark', { least: 0.05 }), pl = st('lacquer', { least: 0.05 }), m = st('marble', { least: 0.3 });
  for (let k = 0; k < 11; k++) {
    const a = ((k + hash(k, i, 3) * 0.7) / 11) * TAU, r = 11 + 7 * hash(k, i, 5), w = 4 + 3.4 * hash(k, i, 7), o: V3 = [Math.cos(a), Math.sin(a), 0], s: V3 = [-Math.sin(a), Math.cos(a), 0], hi = 2 + 3.6 * hash(k, i, 9);
    const p0 = mul(o, r - 4), p1 = mul(o, r + 4);
    g.tri(k % 2 ? pav : pl, 'pave' + k, add(add(p0, mul(s, -w)), [0, 0, 0.3]), add(add(p0, mul(s, w)), [0, 0, 0.3]), add(add(p1, mul(s, w * 0.8)), [0, 0, hi]), 0.7, 0);
    g.tri(k % 2 ? pav : pl, 'pave' + k, add(add(p0, mul(s, -w)), [0, 0, 0.3]), add(add(p1, mul(s, w * 0.8)), [0, 0, hi]), add(add(p1, mul(s, -w * 0.9)), [0, 0, hi * 0.8]), 0.7, 0);
  }
  for (let k = 0; k < 14; k++) { const a = hash(k, i, 13) * TAU, r = 16 + 24 * hash(k, i, 15), q = 0.9 + 1.7 * hash(k, i, 17); g.boxOn(m, 'chip' + k, [Math.cos(a) * r, Math.sin(a) * r, q * 0.5], mul([Math.cos(k), Math.sin(k), 0.2], q * 1.5), mul([-Math.sin(k), Math.cos(k), 0], q), [0, 0, q * 0.8], 0.2, 0); }
  return light(g.sc, stuff, 75, 48, 150, 96, null, { rim: false }).px;
} };
export const LOOSE: Record<string, Strip> = { lantern: LANTERN, net: NET, gurney: GURNEY, rubble: RUBBLE, dint: DINT };
