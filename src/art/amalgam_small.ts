// ALL THAT IS THE GIANT AMALGAMATION'S BESIDE ITS OWN BODY, painted with the body's own tool, stuffs and light (art/amalgam_giant.ts, art/amalgam_bones.ts):
// THE HEAPS it lies in before it stands up, running empty; THE FLOOD they pour into; its bones one by one, tumbling; THE SKULL that comes to the hero's
// feet; its BONE MITES and BONE BEASTS (the poses and times of art/amalgam_mites.ts and art/bosses3.ts BONE_BEAST, which the rules go by: only what is
// seen is new), and the splinters they leave. Baked by tools/bake_amalgam_small.ts. In the body's own lengths (SIZE of them a dot); the two small ones in dots.
import { Px } from '../engine/px';
import { Solid7, paint7, ramp7, ring } from './anew_solid';
import { AG_STUFF, SIZE } from './amalgam_giant';
import { at3, blade, clamp, deadHand, longBone, mixn, rib, skullSolid, sq, turn } from './amalgam_bones';
import { BONE_MITE, miteGeometry } from './amalgam_mites';
import { BONE_BEAST, bbGeometry } from './bosses3';
import { EIGHT_VIEW } from './facings_turn';
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { posedOfMob, skeletonAt } from './new_mobs3';
import type { Mob, MobMove, Ropes } from './new_mobs3';
import { stage } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export type Drawn = { px: Px; ax: number; ay: number };
export type View = keyof typeof EIGHT_VIEW;
const D = Math.PI / 180, UP: V3 = [0, 0, 1];
/** THE FIRE OF ITS GULLET, small, in a skull's sockets: ember, orange, gold. */
const EMBER = ramp7('#5e1040', '#8c184a', '#d0442c', '#ff7a3c', '#ff9a5c', '#ffcc90', '#fff2cc');
const CORE = ramp7('#0b0720', '#0e0926', '#130c2e', '#1a1038', '#231542', '#2c1a4a', '#372052');
const begin = (): { b: Solid7; ivory: number; honey: number; old: number; black: number; core: number; fire: number } => {
  const b = new Solid7();
  b.fire = AG_STUFF.warm;
  return { b, ivory: b.stuff(AG_STUFF.ivory), honey: b.stuff(AG_STUFF.honey), old: b.stuff(AG_STUFF.old), black: b.stuff(AG_STUFF.black), core: b.stuff({ ramp: CORE, takes: 0.5 }), fire: b.stuff({ ramp: EMBER, takes: 0, glows: true, bold: 1.5, paint: (u, _v, tn) => Math.round(u) - tn }) };
};
/** (what is under the floor is not seen) */
const floored = (b: Solid7): void => {
  const keep = b.tris.filter((t) => t.p.some((p) => p[2] > 0));
  b.tris.length = 0;
  for (const t of keep) { t.p = t.p.map((p) => [p[0], p[1], Math.max(0, p[2])] as V3) as unknown as typeof t.p; b.tris.push(t); }
};
const finish = (b: Solid7, view: View, w: number, h: number, ax: number, ay: number, rim: string | null, size = SIZE): Drawn => {
  if (size !== 1) {
    for (const t of b.tris) t.p = [mul(t.p[0], size), mul(t.p[1], size), mul(t.p[2], size)];
    b.glows.forEach((l, i) => { b.glows[i] = { a: mul(l.a, size), b: mul(l.b, size), r: l.r * size, k: l.k }; });
  }
  return { px: paint7(b, stage(EIGHT_VIEW[view], ax, ay, { w, h }), [], w, h, rim).px, ax, ay };
};
/** THE SHADOW a solid throws on the floor, one flat tone: the hall's own light (solid_place.gd FALL: 1.25 tiles on, 0.52 to its left, for each it falls). */
export const SHADE = '#171034';
function shadow(b: Solid7, view: View, w: number, h: number, ax: number, ay: number, k = 0.72): Drawn {
  const px = new Px(w, h), st = stage(EIGHT_VIEW[view], ax, ay, { w, h });
  for (const t of b.tris) {
    const q = t.p.map((p) => st.at([(p[0] + p[2] * 1.25 * k) * SIZE, (p[1] + p[2] * 0.52 * k) * SIZE, 0]));
    const x0 = Math.max(0, Math.floor(Math.min(...q.map((p) => p[0])))), x1 = Math.min(w - 1, Math.ceil(Math.max(...q.map((p) => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...q.map((p) => p[1])))), y1 = Math.min(h - 1, Math.ceil(Math.max(...q.map((p) => p[1]))));
    const e = (a: readonly number[], c: readonly number[], x: number, y: number): number => (c[0] - a[0]) * (y - a[1]) - (c[1] - a[1]) * (x - a[0]);
    const s = Math.sign(e(q[0], q[1], q[2][0], q[2][1])) || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ([0, 1, 2].every((i) => s * e(q[i], q[(i + 1) % 3], x, y) >= -0.6)) px.d.set([0x17, 0x10, 0x34, 255], (y * w + x) * 4);
  }
  return { px, ax, ay };
}

// --- ITS BONES ONE BY ONE ---
/** A jaw by itself, broken off its skull. */
function jawBone(b: Solid7, n: string, m: number, c: V3, f: V3, l: V3, u: V3, k: number): void {
  const P = (x: number, y: number, z: number): V3 => at3(c, f, x * k, l, y * k, u, z * k);
  const U = (z: number, w: number, x: number, th: number): V3[] => [P(-3.4, w, z + 1.8), P(0, w * 0.95, z), P(x - 0.8, w * 0.6, z), P(x, 0, z), P(x - 0.8, -w * 0.6, z), P(0, -w * 0.95, z), P(-3.4, -w, z + 1.8), P(-3.4, -w + th, z + 1.8), P(-0.2, -(w - th) * 0.9, z), P(x - th, 0, z), P(-0.2, (w - th) * 0.9, z), P(-3.4, w - th, z + 1.8)];
  b.loft(`${n}j`, m, [U(1.6, 4.3, 4.0, 1.1), U(-0.8, 3.8, 4.2, 1.1), U(-1.8, 2.8, 3.4, 1.1)], { cap: [true, true] });
  for (const s of [1, -1]) longBone(b, `${n}r${s}`, m, P(-3.2, s * 3.9, 2.2), P(-4.6, s * 4.2, 6.4), 0.95 * k, l, 0, 1.3);
  for (let i = 0; i < 6; i++) { const y = (i - 2.5) * 1.0; b.block(`${n}t${i}`, m, P(3.2 - Math.abs(i - 2.5) * 0.55, y, 2.5), mul(f, 0.5 * k), mul(l, 0.4 * k), mul(u, (i === 1 ? 0.4 : 0.95) * k), 0.1); }
}
/** Ribs still on their breastbone. */
function ribs(b: Solid7, n: string, m: number, c: V3, x: V3, y: V3, z: V3, k: number): void {
  rib(b, `${n}s`, m, [-9, -3, 3, 9].map((q) => at3(c, x, q * k, z, 6 * k)), z, 3.0 * k, 1.9 * k, 0.8);
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const X = (i - 1.5) * 5.2, L = 1 - 0.1 * Math.abs(i - 1.2); rib(b, `${n}${s}${i}`, m, [[1.5, 6.2], [8 * L, 5], [12 * L, -1], [9.5 * L, -7.5]].map(([a, h]) => at3(c, x, X * k, y, s * a * k, z, h * k)), at3(mul(y, s), z, 0.5), 1.9 * k, 1.35 * k, 0.6); }
}
export const LOOSE = ['long', 'thigh', 'shin', 'rib', 'blade', 'skull', 'jaw', 'hand', 'ribs'] as const;
export const LOOSE_TURNS = 8;
/** One of them put down: its middle, its length's way, its back's way. */
function one(q: ReturnType<typeof begin>, n: string, kind: (typeof LOOSE)[number], c: V3, x: V3, z0: V3, k = 1, tone = 0): void {
  const { b, ivory, honey, old, black, fire } = q, z = sq(z0, x), y = cross(z, x), m = [ivory, honey, old][tone % 3];
  if (kind === 'skull') skullSolid(b, n, { bone: m, black, fire }, c, x, y, z, 0.3, 0, 1.5 * k);
  else if (kind === 'jaw') jawBone(b, n, m, c, x, y, z, 1.5 * k);
  else if (kind === 'blade') blade(b, n, m, c, mul(x, 13 * k), mul(y, 9.5 * k), z, 2.6 * k);
  else if (kind === 'rib') rib(b, n, m, [-1, -0.5, 0, 0.5, 1].map((u) => at3(c, x, u * 15 * k, z, 8 * k * (1 - u * u) - 4 * k)), z, 2.8 * k, 1.8 * k, 0.6);
  else if (kind === 'ribs') ribs(b, n, m, c, x, y, z, 1.05 * k);
  else if (kind === 'hand') { const w = at3(c, x, -5 * k); longBone(b, `${n}u`, m, at3(c, x, -30 * k, y, 2 * k), at3(w, y, 1.9 * k), 2.3 * k, z, 1); longBone(b, `${n}v`, m, at3(c, x, -27 * k, y, -2.4 * k), at3(w, y, -1.9 * k), 1.9 * k, z, -1); deadHand(b, n, m, w, x, z, 1, 0.22, 3.5 * k, 1.1); }
  else { const [L, r] = { long: [15, 3.0], thigh: [19, 4.3], shin: [13, 3.2] }[kind]; longBone(b, n, m, at3(c, x, -L * k), at3(c, x, L * k), r * k, z, 1.5 * k); }
}
/** A loose bone tumbling end over end, `i` eighths round: seen in eight true turnings. */
export function looseOne(kind: (typeof LOOSE)[number], i: number, tone = 0): Drawn {
  const q = begin(), n = LOOSE.indexOf(kind), ax = norm([0.35 + 0.2 * Math.sin(n * 2.1), 0.75, 0.55 - 0.25 * (n % 3)]), R = (v: V3): V3 => turn(v, ax, i * 45 + n * 23);
  one(q, 'q', kind, [0, 0, 0], R([1, 0, 0]), R(UP), 1, tone);
  return finish(q.b, 'toward', 110, 110, 55, 55, null);
}

// --- THE HEAPS ---
/** How full it is, picture by picture, as the flood takes it. */
export const HEAP_FULL = [1, 0.9, 0.78, 0.66, 0.54, 0.42, 0.31, 0.21, 0.13, 0.06] as const;
/** A HEAP OF THE DEAD, `which` 0 the broad one, 1 the steep one: bones thrown down on one another over a dark violet inside, a lit side and a dark one; whole hands reach out of it, skulls and jaws look out. */
function heapSolid(which: 0 | 1, full: number): Solid7 {
  const q = begin(), { b, core } = q, sd = 1201 + which * 40, RX = [74, 58][which], RY = [92, 74][which], H = [50, 58][which];
  const wide = 0.42 + 0.58 * full ** 0.6, high = H * full ** 0.75;
  // (its back: one crown to a side and a shoulder lower down, never a clean dome)
  const top = (x: number, y: number): number => {
    const g = (cx: number, cy: number, w: number): number => Math.exp(-(((x - cx * RX) / (RX * w)) ** 2 + ((y - cy * RY) / (RY * w)) ** 2));
    const e = Math.hypot(x / RX, y / RY);
    return Math.max(0, high * (which ? 0.95 * g(-0.1, 0.12, 0.48) + 0.34 * g(0.25, -0.5, 0.36) : 0.78 * g(-0.12, 0.3, 0.4) + 0.62 * g(0.1, -0.36, 0.34)) + 7 * full - 9 * e ** 4);
  };
  if (full > 0.36) {
    const N = 26, at = (i: number, j: number): V3 => { const r = (i / 9) * (0.62 + 0.3 * full), a = (j / N) * 2 * Math.PI, x = Math.cos(a) * r * RX * wide, y = Math.sin(a) * r * RY * wide; return [x, y, Math.max(-2, top(x / wide, y / wide) - 5)]; };
    for (let i = 0; i < 9; i++) for (let j = 0; j < N; j++) b.quad('core', core, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
  }
  const nAt = (x: number, y: number): V3 => norm([-(top(x + 2, y) - top(x - 2, y)) / 4, -(top(x, y + 2) - top(x, y - 2)) / 4, 1]);
  const put = (i: number, n: number, kind: (typeof LOOSE)[number], r: number, a: number, k: number, lift: number, stand = 0): void => {
    // (taken from the crown down and here and there: the last lie flat on the floor)
    if ((hash(i, 9, sd + n) * 0.55 + 0.45 * (1 - r)) > full * 1.02 + 0.02) return;
    const h = (z: number): number => hash(i, z, sd + n), x = Math.cos(a) * r * RX, y = Math.sin(a) * r * RY, nn = nAt(x, y);
    const down = norm([Math.cos(a), Math.sin(a), 0]), along = norm(turn(sq(add(down, [0, 0, -0.2]), nn), nn, (h(1) - 0.5) * (r > 0.8 ? 230 : 150)));
    const way = stand ? norm(at3(mul(along, 1 - stand), nn, stand, [h(2) - 0.5, h(3) - 0.5, 0], 0.5)) : norm(at3(along, nn, 0.34 * (h(4) - 0.35)));
    const c: V3 = at3([x * wide, y * wide, top(x, y)], nn, lift);
    if (kind === 'skull') {
      const f = norm(at3(at3([0, 0, 0], nn, 0.4), [0.7, -0.7, 0], 1.1, [0.7, 0.7, 0], 1.5 * (h(6) - 0.35))), u = turn(sq(UP, f), f, (h(7) - 0.5) * 90);
      one(q, `h${n}_${i}`, kind, [c[0], c[1], Math.max(c[2], 8 * k)], f, u, k, Math.floor(h(8) * 2.4));
    } else one(q, `h${n}_${i}`, kind, [c[0], c[1], Math.max(c[2], 3)], way, kind === 'hand' ? norm(at3(mul(way, -0.2), [-0.6, 0.3, 0.7], 1)) : nn, k, [0, 0, 1, 1, 2][Math.floor(h(8) * 5)]);
  };
  // the long ones, each lying over the next, rings from the foot up
  let i = 0;
  for (const [r, n] of [[1.02, 26], [0.9, 25], [0.77, 23], [0.64, 20], [0.5, 16], [0.36, 12], [0.2, 7], [0.05, 3]] as const) for (let j = 0; j < Math.round(n * [1, 0.86][which]); j++, i++) {
    const h = (z: number): number => hash(i, z, sd);
    put(i, 0, (['long', 'thigh', 'shin', 'rib', 'long', 'shin', 'rib', 'thigh'] as const)[Math.floor(h(11) * 8)], r + 0.07 * (h(12) - 0.5), ((j + 0.7 * h(13)) / (n * [1, 0.86][which])) * 2 * Math.PI, 0.82 + 0.3 * h(14), 1 + 2.4 * h(15));
  }
  // what one knows at a glance: skulls, jaws, a breast, plates, and hands that reach out of it
  const big: readonly (readonly [(typeof LOOSE)[number], number, number, number, number, number])[] = which === 0
    ? [['skull', 0.7, -52, 1.12, 8, 0], ['skull', 0.92, -14, 1.02, 6, 0], ['skull', 0.95, -84, 1, 6, 0], ['skull', 0.42, -20, 1.05, 8, 0], ['skull', 0.36, -112, 1, 8, 0], ['skull', 0.62, 24, 1.05, 7, 0], ['skull', 0.86, 66, 0.95, 6, 0], ['jaw', 0.99, -46, 1.15, 5, 0], ['jaw', 0.72, -4, 1, 6, 0], ['ribs', 0.62, -92, 1.05, 6, 0], ['blade', 0.55, -66, 1.15, 5, 0], ['blade', 0.8, 40, 1.1, 4, 0], ['hand', 0.3, 60, 1.25, 12, 0.8], ['hand', 0.8, -34, 1.15, 9, 0.6], ['hand', 0.5, -138, 1.15, 10, 0.75]]
    : [['skull', 0.6, -40, 1.12, 8, 0], ['skull', 0.86, -70, 1.02, 6, 0], ['skull', 0.9, -8, 1, 6, 0], ['skull', 0.4, 10, 1, 8, 0], ['skull', 0.5, -100, 1, 8, 0], ['jaw', 0.98, -34, 1.12, 5, 0], ['ribs', 0.66, 30, 0.95, 6, 0], ['blade', 0.44, -66, 1.1, 5, 0], ['hand', 0.12, 0, 1.3, 13, 0.85], ['hand', 0.8, -52, 1.1, 9, 0.6]];
  big.forEach(([kind, r, a, k, lift, stand], j) => put(j, 7, kind, r, a * D, k, lift, stand));
  floored(b);
  return b;
}
const HEAP_C = { w: 300, h: 230, ax: 150, ay: 145 };
export const heapPainted = (which: 0 | 1, full: number): Drawn => finish(heapSolid(which, full), 'front', HEAP_C.w, HEAP_C.h, HEAP_C.ax, HEAP_C.ay, null);
export const heapShade = (which: 0 | 1, full: number): Drawn => shadow(heapSolid(which, full), 'front', 400, 260, 170, 150);

// --- THE FLOOD ---
/** A LENGTH OF THE FLOOD, one of three, `i` eighths of its round: bones that climb over one another, each turning over in its own time and going down under the next. */
export const FLOOD_TURNS = 8, FLOODS = 3;
export function floodPainted(which: number, i: number): Drawn {
  const q = begin(), { b, core } = q, sd = 1401 + which * 20, w = (i / FLOOD_TURNS) * 2 * Math.PI, n = [23, 21, 21][which];
  b.ball('core', core, [0, 0, 1], [17, 0, 0], [0, 17, 0], [0, 0, 7], 4, 10);
  for (let j = 0; j < n; j++) {
    const h = (z: number): number => hash(j, z, sd), a = ((j + 0.6 * h(1)) / n) * 2 * Math.PI * 3.3, r = 32 * Math.sqrt((j + 0.5) / n), ph = w + h(2) * 2 * Math.PI;
    const up = Math.max(0, Math.sin(ph)), c: V3 = [Math.cos(a) * r + 6 * Math.cos(ph), Math.sin(a) * r + 6 * Math.cos(ph) * 0.4, 5 + (1 - (r / 36) ** 2) * 12 + 10 * up];
    // (over once in a round about a level axis of its own: end over end)
    const ax = norm([Math.cos(a + 1.3 + h(3)), Math.sin(a + 1.3 + h(3)), 0.25 * (h(4) - 0.5)]), x0 = norm(cross(ax, UP)), an = (j % 2 ? 1 : -1) * i * 45 + h(5) * 360, x = turn(x0, ax, an), z = turn(UP, ax, an);
    const kind = j === 3 || j === 14 ? 'skull' : j === 9 ? (['hand', 'jaw', 'ribs'] as const)[which] : (['long', 'thigh', 'shin', 'rib', 'long', 'blade'] as const)[Math.floor(h(6) * 5.6)];
    one(q, `f${j}`, kind, c, x, z, kind === 'skull' ? 1 : 0.9 + 0.2 * h(7), [0, 0, 1, 1, 2][Math.floor(h(8) * 5)]);
  }
  floored(b);
  return finish(b, 'front', 170, 140, 85, 90, null);
}

/** A HAND OF ITS OWN ON ITS WAY HOME, along the floor in the flood and up into its shoulder: `i` quarters of its round (reached out flat, gripping, hauling its arm after it, lifted on). */
export const CRAWLS = 4;
export function crawlPainted(i: number, view: View): Drawn {
  const q = begin(), { b, ivory, honey } = q, [x, z, curl] = ([[10, 5, 0.05], [4, 5, 0.3], [-7, 8, 0.62], [2, 12, 0.3]] as const)[i], w: V3 = [x, 0, z + 2], el: V3 = [x - 30, i % 2 ? 5 : -4, z + [13, 17, 15, 14][i]], d = norm([1, 0.1, i === 3 ? 0.15 : -0.22]);
  longBone(b, 'u', ivory, at3(el, [0, 1, 0], 3), at3(w, [0, 1, 0], 2.6), 3.5, UP, 1.6, 1.45);
  longBone(b, 'v', honey, at3(el, [0, 1, 0], -3), at3(w, [0, 1, 0], -2.6), 3.0, UP, -1.6, 1.45);
  longBone(b, 'e', honey, at3(el, [0, 0, 1], 0), [el[0] - 26, el[1] * -1.6, 4], 4.0, UP, 2, 1.5);
  deadHand(b, 'h', ivory, w, d, sq(UP, d), 1, curl, 4.6, 1.2, i === 3 ? null : 0);
  floored(b);
  return finish(b, view, 180, 140, 90, 90, null);
}

// --- THE SKULL AT HIS FEET ---
/** Half its height as it lies, dots: how fast it turns over as it rolls (amalgam.gd _skull). */
export const SKULL_ROLL = 7.7;
const rollWay = (side: number): V3 => [Math.cos(20 * D), side * Math.sin(20 * D), 0];
/** (art/amalgam_rise.ts rolledSkull's own way of asking) `over`: how far it has rolled past where it lies, degrees; `look`: how far it has turned to look up at him; `eyes`: how lit. */
export function skullPainted(view: 'front' | 'frontL', over: number, look: number, eyes: number): Drawn {
  const q = begin(), { b, ivory, black, fire } = q, st = stage(EIGHT_VIEW[view], 0, 0, { w: 90, h: 90 }), side = view === 'front' ? 1 : -1;
  const eye: V3 = norm([st.eye[0], st.eye[1], 0]), across = norm(cross(UP, eye)), d = rollWay(side), axis = norm(cross(UP, d)), k = 1.5;
  const mixv = (a: V3, c: V3, t: number): V3 => norm(add(mul(a, 1 - t), mul(c, t)));
  // (lying on its cheek, its face half to the eye; then up at him, still a little toward the eye)
  const f0 = norm(at3(eye, across, -0.25, UP, 0.12)), u0 = norm(at3(mul(across, 0.9), UP, 0.5)), f1 = norm(at3(mul(d, 0.85), eye, 0.7, UP, 0.5));
  const f = turn(mixv(f0, f1, look), axis, over), u = turn(sq(mixv(u0, UP, look), mixv(f0, f1, look)), axis, over), l = cross(u, f);
  skullSolid(b, 's', { bone: ivory, black, fire }, [0, 0, 0], f, l, u, 0.12 + 0.5 * look * eyes, eyes > 0.02 ? 0.35 + 1.05 * eyes : 0, k);
  const low = Math.min(...b.tris.flatMap((t) => t.p.map((p) => p[2])));
  for (const t of b.tris) t.p = t.p.map((p) => [p[0], p[1], p[2] - low] as V3) as unknown as typeof t.p;
  if (eyes > 0.02) { const g = at3([0, 0, -low], f, 9.5 * k); b.glows.push({ a: at3(g, l, 3 * k), b: at3(g, l, -3 * k), r: 11 * k, k: 0.5 * eyes }); }
  return finish(b, view, 90, 90, 45, 62, null);
}
export const skullShade = (): Drawn => { const q = begin(); one(q, 's', 'skull', [0, 0, 10], [1, 0, 0], UP); return shadow(q.b, 'front', 90, 60, 40, 30); };

// --- THE SPLINTERS its small ones leave ---
export const CHIPS = 5, CHIP_TURNS = 4;
export function chipPainted(kind: number, i: number): Drawn {
  const q = begin(), { b, ivory, honey, old, black, fire } = q, ax = norm([0.4, 0.8, 0.4]), R = (v: V3): V3 => turn(v, ax, i * 90 + kind * 31), x = R([1, 0, 0]), y = R([0, 1, 0]), z = R(UP), o: V3 = [0, 0, 0];
  if (kind === 0) longBone(b, 'c', ivory, mul(x, -5.5), mul(x, 5.5), 1.7, z, 0.6);
  else if (kind === 1) { b.loft('c', honey, [ring(mul(x, -5), mul(z, 1.4), mul(y, 2.4), 5), ring(mul(x, 1), mul(z, 1.3), mul(y, 2.0), 5), ring(at3(mul(x, 6), y, 1), mul(z, 0.2), mul(y, 0.3), 5)], { cap: [true, true] }); }
  else if (kind === 2) blade(b, 'c', ivory, o, mul(x, 5.4), mul(y, 4.6), z, 1.3);
  else if (kind === 3) rib(b, 'c', old, [-1, 0, 1].map((u) => at3(o, x, u * 5.5, z, 2.6 * (1 - u * u))), z, 1.7, 1.2, 0.5);
  else skullSolid(b, 'c', { bone: honey, black, fire }, o, x, y, z, 0, 0, 0.62);
  return finish(b, 'toward', 34, 34, 17, 17, null, 1);
}

// --- ITS ARMS ROUND HIM, AND WHAT ITS RAIN LEAVES ---
/** Seconds since they burst up: the pictures of one arm of the ring that closes like a hand (amalgam.gd GRASP: shut at 0.5, up till 1.0). */
export const GRASP_AT = [0, 0.04, 0.1, 0.2, 0.32, 0.4, 0.46, 0.5, 0.98, 1.1, 1.22, 1.34] as const;
/** ONE ARM OF THE RING, seen as it leans in along `view`: straight up with its hand wide open, then over at the wrist and the elbow, its fingers in over whoever stands in the middle; and dragged down again. */
export function graspArm(t: number, view: View): Drawn {
  const q = begin(), { b, ivory, honey, old, black } = q, up = t < 0.1 ? mixn(0.32, 1, (t / 0.1) ** 0.6) : t < 1 ? 1 : Math.max(0.04, 1 - ((t - 1) / 0.36) ** 1.3), shut = clamp((t - 0.2) / 0.3) ** 1.6, k = 9.4, lift = 82 * up;
  const foot: V3 = [-7 - 5 * shut, 0, -60], el: V3 = [-9 + 5 * shut, 0, lift * mixn(0.42, 0.5, shut) - 6], wr: V3 = [mixn(-8, 25, shut), 0, lift - mixn(18, 14, shut)], d = norm([mixn(-0.12, 0.92, shut), 0, mixn(1, -0.28, shut)]), sd: V3 = [0, 1, 0];
  longBone(b, 'e', honey, foot, el, k * 0.7, [1, 0, 0], 2.5, 1.45);
  longBone(b, 'u', ivory, at3(el, sd, k * 0.5), at3(wr, sd, k * 0.55), k * 0.56, sd, 2, 1.45);
  longBone(b, 'v', honey, at3(el, sd, -k * 0.5), at3(wr, sd, -k * 0.55, d, -2), k * 0.48, mul(sd, -1), 2, 1.45);
  deadHand(b, 'h', ivory, wr, d, sq([-1, 0, 0.5 * shut], d), 1, mixn(0.02, 0.42, shut), 6.1, 1.25);
  for (let i = 0; i < 9; i++) { const e = (j: number): V3 => { const a = (j / 9) * 2 * Math.PI, w = 20 * (0.8 + 0.4 * hash(j % 9, 7, 3)); return [Math.cos(a) * w - 6, Math.sin(a) * w, 0.5]; }; b.tri('o', black, [-6, 0, 0.5], e(i), e(i + 1), 0, 0); }
  for (let i = 0; i < 6; i++) {
    const h = (z: number): number => hash(i, z, 917), a = (i + 0.5 * h(1)) * 1.05, r = 20 + 8 * h(2) + 5 * clamp(t / 0.1), o: V3 = [Math.cos(a), Math.sin(a), 0], s = norm(cross(UP, o)), n = norm(at3(UP, o, -0.7 - 0.5 * h(3)));
    b.block(`p${i}`, old, [o[0] * r - 6, o[1] * r, 3.5], mul(s, 7 + 4 * h(4)), mul(cross(n, s), 5 + 3 * h(5)), mul(n, 1.8), -0.1);
  }
  floored(b);
  return finish(b, view, 200, 190, 100, 140, ENEMY_RIM);
}
/** WHAT A SKULL OF ITS RAIN LEAVES LYING: broken paving and bones on it, knee-high, in the way. */
export const RUBBLES = 3;
export function rubble(i: number): Drawn {
  const q = begin(), { b, old } = q, h = (j: number, z: number): number => hash(j + i * 20, z, 1801);
  for (let j = 0; j < 7; j++) { const a = (j + 0.6 * h(j, 1)) * 0.9, r = 9 + 15 * h(j, 2), n = norm([0.7 * (h(j, 3) - 0.5), 0.7 * (h(j, 4) - 0.5), 1]), x = sq([Math.cos(a * 2), Math.sin(a * 2), 0], n); b.block(`p${j}`, old, [Math.cos(a) * r, Math.sin(a) * r, 3 + 5 * h(j, 5) * (1 - r / 26)], mul(x, 7 + 4 * h(j, 6)), mul(cross(n, x), 5 + 3 * h(j, 7)), mul(n, 2.2), -0.1); }
  for (let j = 0; j < 6; j++) { const a = h(j, 8) * 6.28, r = 4 + 17 * h(j, 9), w = h(j, 10) * 6.28; one(q, `b${j}`, (['long', 'rib', 'shin', 'blade', 'jaw', 'thigh'] as const)[(j + i) % 6], [Math.cos(a) * r, Math.sin(a) * r, 9 - 0.2 * r], norm([Math.cos(w), Math.sin(w), 0.35 * (h(j, 11) - 0.4)]), UP, 0.8, j % 3); }
  floored(b);
  return finish(b, 'front', 120, 90, 60, 55, null);
}

// --- ITS TWO SMALL KINDS ---
export const SMALL_VIEWS = ['front', 'back', 'frontL', 'backL'] as const;
const SMALL_C = { w: 150, h: 130, ax: 75, ay: 85 };
const moveOf = (mob: Mob, list: string): MobMove => (list === 'idle' ? mob.stand : list === 'walk' ? mob.walk : list === 'attack' ? mob.attack : list === 'die' ? mob.dying : list === 'reel' ? mob.reel : mob.more?.[list]) as MobMove;
const nameOf = (list: string): string => ({ idle: 'stand', die: 'dying' })[list] ?? list;
const ropesAt = (mv: MobMove, t: number): Ropes | undefined => {
  const L = mv.motion.keys[mv.motion.keys.length - 1].at;
  return mv.ropes?.(mv.motion.loop !== undefined ? ((t % L) + L) % L : t);
};
/** THE PICTURES each list is made of (`at`, each shown till the next), and how fast the game plays it (lists.json's own paces, `n` to a list). */
const every = (n: number, k: number): number[] => Array.from({ length: Math.ceil(n / k) }, (_, i) => i * k);
export const SMALL_LISTS: Record<'mite' | 'beast', Record<string, { fps: number; n: number; at: number[] }>> = {
  // (few where it waits, each one where it strikes)
  mite: { idle: { fps: 10, n: 12, at: every(12, 3) }, walk: { fps: 30, n: 6, at: every(6, 1) }, attack: { fps: 30, n: 32, at: [0, 3, 12, 13, 14, 17, 21, 25] }, die: { fps: 20, n: 10, at: [0, 1, 2, 3, 4, 5] }, reel: { fps: 30, n: 10, at: [0, 2, 6] }, form: { fps: 30, n: 16, at: [0, 4, 7, 10, 12, 14] } },
  beast: { idle: { fps: 10, n: 16, at: every(16, 4) }, walk: { fps: 20, n: 8, at: every(8, 1) }, attack: { fps: 30, n: 35, at: [0, 4, 8, 15, 16, 17, 18, 19, 23, 29] }, die: { fps: 20, n: 27, at: [0, 2, 5, 8, 10, 13, 17, 21] }, reel: { fps: 30, n: 10, at: [0, 2] }, setOff: { fps: 30, n: 10, at: [0, 5] }, halt: { fps: 30, n: 10, at: [0, 5] }, emerge: { fps: 30, n: 31, at: [0, 2, 4, 6, 8, 12, 19] }, dragged: { fps: 20, n: 8, at: every(8, 2) } },
};

/** A BONE MITE: a skull of its maker's on six long finger bones, its tail a finger with a claw. */
export function mitePainted(list: string, t: number, view: View, flat = false): Drawn {
  const s = skeletonAt(BONE_MITE, nameOf(list), t), P = posedOfMob(BONE_MITE, nameOf(list), t), R = ropesAt(moveOf(BONE_MITE, list), t), { frame: F, legs } = miteGeometry(s, P, R);
  const q = begin(), { b, ivory, honey, old, black, fire } = q, since = R?.burstT?.[0]?.[0] ?? -1, [lf, ll, lu] = F.look;
  // (its head a notch larger than its rules' picture of it had: seen first on a phone)
  const k = 1.12, c = at3(F.skull, UP, 1.6 * (1 - F.apart));
  if (since > 0) {
    // (burst: the skull's own plates and the legs flung out)
    for (let i = 0; i < 9; i++) { const h = (z: number): number => hash(i, z, 2311), a = (i / 9 + 0.1 * h(1)) * 2 * Math.PI, d: V3 = [Math.cos(a), Math.sin(a), 0], p: V3 = at3([c[0], c[1], Math.max(1.5, c[2] + (60 + 80 * h(2)) * since - 330 * since * since)], d, (70 + 60 * h(3)) * since), w = norm([h(4) - 0.5, h(5) - 0.5, h(6) - 0.5]); if (i % 3) longBone(b, `c${i}`, i % 2 ? ivory : honey, at3(p, w, -4), at3(p, w, 4), 1.4, UP); else blade(b, `c${i}`, ivory, p, mul(w, 4.4), mul(sq(UP, w), 3.8), cross(w, sq(UP, w)), 1.2); }
  } else {
    skullSolid(b, 's', { bone: ivory, black, fire }, c, lf, ll, lu, F.jaw, F.lit * 1.15, k);
    legs.forEach((g, i) => {
      const m = i % 2 ? honey : ivory, out = norm(at3(sub(g.el, g.sh), UP, 1)), claw = at3(g.hand, norm(sub(g.hand, g.el)), 2.4);
      longBone(b, `l${i}a`, m, g.sh, g.el, 1.55, out, 0.6, 1.45);
      longBone(b, `l${i}b`, m, g.el, [g.hand[0], g.hand[1], Math.max(1.4, g.hand[2] + 0.8)], 1.3, out, 0.6, 1.5);
      b.loft(`l${i}c`, old, [ring(g.hand, [1.1, 0, 0], [0, 1.1, 0], 4), ring([claw[0], claw[1], Math.max(0.2, claw[2])], [0.2, 0, 0], [0, 0.2, 0], 4)], { cap: [true, true] });
    });
    let p = at3(c, lf, -6.6 * k, lu, -0.5);
    const wag = Math.sin(t * 11) * 0.18;
    for (let i = 0; i < 4; i++) { const th = (-20 + 42 * i) * D + wag, n = at3(p, norm(at3(at3([0, 0, 0], F.f, -Math.cos(th)), UP, Math.sin(th) + 0.25, F.l, wag * 1.5)), 3.9 - 0.3 * i); longBone(b, `t${i}`, i % 2 ? old : honey, p, n, 1.4 - 0.14 * i, F.l, 0, 1.4); p = n; }
    for (const z of R?.loose ?? []) { const a = hash(Math.round(z[2]), 1, 2301) * 6.28, d: V3 = [Math.cos(a), Math.sin(a), 0]; longBone(b, `o${Math.round(z[2])}`, honey, at3([z[0], z[1], 1.6], d, -3.6), at3([z[0], z[1], 1.6], d, 3.6), 1.3, UP); }
    if (F.lit > 0.2) b.glows.push({ a: at3(c, lf, 6.5, ll, 3), b: at3(c, lf, 6.5, ll, -3), r: 6, k: 0.4 * F.lit });
  }
  floored(b);
  return finish(b, view, SMALL_C.w, SMALL_C.h, SMALL_C.ax, SMALL_C.ay, flat || since > 0 ? null : ENEMY_RIM, 1);
}

/** A BONE BEAST: a breast of ribs, ember-lit from within, that runs on four arms of the dead, a skull before it. */
export function beastPainted(list: string, t: number, view: View, flat = false): Drawn {
  const s = skeletonAt(BONE_BEAST, nameOf(list), t), P = posedOfMob(BONE_BEAST, nameOf(list), t), { frame: F, arms } = bbGeometry(s, P);
  const q = begin(), { b, ivory, honey, old, black, core, fire } = q, { f, l, knot } = F, r = knot.r, [lf, ll, lu] = F.look, on = 1 - F.apart;
  const K = (x: number, y: number, z: number): V3 => at3(knot.c, f, x * r[0], l, y * r[1], UP, z * r[2]);
  b.ball('core', core, K(-0.05, 0, -0.1), mul(f, r[0] * 0.8), mul(l, r[1] * 0.74), [0, 0, r[2] * 0.74], 5, 8);
  // the back's bone, a ridge of knuckles along it, up behind its head; the ribs sprung from it, down round its sides
  const SP = [-1.12, -0.8, -0.44, -0.06, 0.32, 0.66, 0.92].map((x, i) => K(x, 0, [0.5, 0.95, 1.18, 1.26, 1.2, 1.02, 0.72][i]));
  rib(b, 'sp', honey, SP, UP, 2.2, 1.9, 0.95);
  SP.slice(1, 6).forEach((p, i) => b.loft(`k${i}`, ivory, [ring(p, mul(f, 1.5), mul(l, 1.3), 4), ring(at3(p, UP, 3.4 - 0.3 * i, f, -2), mul(f, 0.35), mul(l, 0.3), 4)], { cap: [false, true] }));
  for (const g of [1, -1]) for (let i = 0; i < 5; i++) { const x = -0.82 + i * 0.36, w = 1.16 - 0.14 * Math.abs(i - 2), sag = 0.22 * F.apart * (i % 2 ? 1 : -0.4); rib(b, `r${g}${i}`, i % 3 === 1 ? honey : ivory, [K(x, 0.1 * g, 1.1), K(x + 0.05, g * w * 0.72, 0.86), K(x + 0.1 + sag, g * w * 1.08, 0.08), K(x + 0.2 + sag, g * w * 0.84, -0.72)], at3(mul(l, g), UP, 0.4), 1.5, 1.15, 0.65); }
  // two of the dead that went with it
  for (const [g, x] of [[1, -0.55], [-1, 0.15]] as const) { const d = norm(at3(mul(l, g), UP, 0.35, f, -0.3)); skullSolid(b, `x${g}`, { bone: old, black, fire }, at3(K(x, g * 0.72, 0.5), d, 1.5), d, norm(cross(UP, d)), cross(d, norm(cross(UP, d))), 0.2, 0, 0.58); }
  skullSolid(b, 's', { bone: ivory, black, fire }, at3(F.skull, UP, 1.2 * on), lf, ll, lu, F.jaw, F.lit * 1.15, 1.06);
  arms.forEach((a, i) => {
    const m = i % 2 ? honey : ivory, fore = norm(sub(a.hand, a.el)), up = Math.max(0, a.hand[2]), side = a.name.endsWith('L') ? 1 : -1, out = norm(at3([a.hand[0] - knot.c[0], a.hand[1] - knot.c[1], 0], f, a.name[0] === 'F' ? 9 : -3)), pole = norm(at3(sub(a.el, a.sh), UP, 1)), wr: V3 = [a.hand[0], a.hand[1], Math.max(3.0, a.hand[2] + 2.4)];
    b.ball(`j${i}`, m, a.sh, [2.7, 0, 0], [0, 2.7, 0], [0, 0, 2.5], 4, 6);
    longBone(b, `u${i}`, m, a.sh, a.el, 2.1, pole, 0.8, 1.45);
    const y = norm(cross(fore, pole));
    longBone(b, `v${i}`, m, at3(a.el, y, 1.0), at3(wr, y, 0.9), 1.35, pole, 0.6, 1.3);
    longBone(b, `w${i}`, i % 2 ? ivory : honey, at3(a.el, y, -1.1), at3(wr, y, -0.9), 1.15, pole, -0.6, 1.3);
    const air = clamp((up - 3) / 6), d = norm(at3(mul(out, 1), UP, mixn(-0.3, 0.5, air))), n = norm(at3(mul(UP, 1), out, -0.3 * air));
    deadHand(b, `h${i}`, m, wr, d, n, -side, 0.15 + 0.2 * air, 1.22, 1.25, up < 3 ? 0 : null);
  });
  if (F.lit > 0.2) { const h = at3(F.skull, lf, 6); b.glows.push({ a: at3(h, ll, 3), b: at3(h, ll, -3), r: 6 + 4 * F.jaw, k: 0.45 * F.lit }); b.glows.push({ a: K(-0.5, 0, 0), b: K(0.5, 0, 0), r: 9, k: 0.35 * F.lit }); }
  floored(b);
  return finish(b, view, SMALL_C.w, SMALL_C.h, SMALL_C.ax, SMALL_C.ay, flat || (list === 'die' && t > 0.5) ? null : ENEMY_RIM, 1);
}

// --- ITS MARKS ON THE FLOOR: the paving breaks where it will strike, and the fire under it shows ---
type P2 = [number, number];
const HOT: readonly (readonly number[])[] = [[94, 16, 64], [184, 44, 60], [255, 122, 60], [255, 204, 144]];
const SLAB_FIRE: readonly (readonly number[])[] = [[168, 40, 40], [224, 86, 44], [255, 122, 60], [255, 204, 144]];
/** THE PAVING BROKEN: three or four great slabs pushed up out of the floor on their edges, each cut straight, highest where they part; between them, and nowhere else, his fire. Nothing runs out past them.
 * `rim`: the piece of floor that is broken (tiles from its middle, corner to corner); `cuts`: straight lines through it ([a point, the way it runs, which piece it parts]: -1 all of it); `open` 0 to 1 how far they have parted; `up` dots the highest edge stands; `hot` how much fire (0: cold); `gap` how much smaller than its place each slab is. */
type Cut = { at: P2; way: number; of: number };
export function slabs(rim: readonly P2[], cuts: readonly Cut[], open: number, up: number, hot: number, seed: number, gap = 0.1): Drawn {
  const R = Math.max(...rim.map(([x, y]) => Math.hypot(x, y))), W = Math.ceil(R * 100) + 60, H = Math.ceil(R * 52) + 70, px = new Px(W, H), cx = W >> 1, cy = (H >> 1) + 12, h = (i: number, k: number): number => hash(i, k, seed);
  const on = ([x, y]: P2): P2 => [cx + (x - y) * 32, cy + (x + y) * 16];
  const poly = (P: readonly P2[], c: readonly number[]): void => {
    const y0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...P.map((p) => p[1]))));
    for (let y = y0; y <= y1; y++) { const xs: number[] = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] <= y + 0.5) !== (b[1] <= y + 0.5)) xs.push(a[0] + ((y + 0.5 - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.round(xs[i])); x < Math.min(W, Math.round(xs[i + 1])); x++) px.d.set([...c, 255], (y * W + x) * 4); }
  };
  const mid = (P: readonly P2[]): P2 => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
  const part = (P: readonly P2[], c: Cut, g: number): P2[] => {
    const nx = -Math.sin(c.way) * g, ny = Math.cos(c.way) * g, d = (p: P2): number => (p[0] - c.at[0]) * nx + (p[1] - c.at[1]) * ny, out: P2[] = [];
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], u = d(a), v = d(b); if (u >= 0) out.push(a); if ((u >= 0) !== (v >= 0)) { const k = u / (u - v); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } });
    return out;
  };
  let pieces: P2[][] = [[...rim]];
  for (const c of cuts) pieces = pieces.flatMap((P, i) => (c.of < 0 || c.of === i ? [part(P, c, 1), part(P, c, -1)].filter((q) => q.length > 2) : [P]));
  const about = (P: readonly P2[], m: P2, k: number): P2[] => P.map((p) => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]), O = mid(rim);
  // the hole under them, and the fire in it: brightest in the middle
  poly(about(rim, O, 0.99).map((p) => { const q = on(p); return [q[0], q[1] + 2]; }), [172, 128, 108]);
  poly(about(rim, O, 0.98).map(on), [0x13, 0x0d, 0x2e]);
  if (hot > 0.05) { const n = Math.max(1, Math.round(hot * 3)); for (let k = 0; k <= n; k++) poly(about(rim, O, 0.96 - 0.15 * k * (1.3 - 0.45 * hot)).map(on), SLAB_FIRE[k]); }
  // the slabs, the furthest first: each lies on its outer edge and stands up toward where they part
  pieces.map((P, i) => ({ P, i, m: mid(P) })).sort((a, b) => a.m[0] + a.m[1] - b.m[0] - b.m[1]).forEach(({ P, i, m }) => {
    const Q = about(P, [m[0] + (m[0] - O[0]) * 0.25 * open, m[1] + (m[1] - O[1]) * 0.25 * open], 1 - (gap + 0.05 * h(i, 1)) * open), l = Math.hypot(m[0] - O[0], m[1] - O[1]) || 1, turn1 = (h(i, 2) - 0.5) * 0.9, dx = (O[0] - m[0]) / l, dy = (O[1] - m[1]) / l, wx = dx * Math.cos(turn1) - dy * Math.sin(turn1), wy = dx * Math.sin(turn1) + dy * Math.cos(turn1);
    const go = Q.map((p) => p[0] * wx + p[1] * wy), lo = Math.min(...go), hi = Math.max(...go), z = up * (0.6 + 0.4 * h(i, 3)), T = 3 + 2.5 * R, face = Q.map((p, k): P2 => { const q = on(p); return [q[0], q[1] - 1 - z * ((go[k] - lo) / (hi - lo || 1))]; });
    // (its thickness, seen on the edges that look down the screen; where they look on the fire they are red with it)
    const c = on(m), area = face.reduce((a, p, k) => { const q = face[(k + 1) % face.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
    face.forEach((p, k) => {
      const q = face[(k + 1) % face.length], down = (q[0] - p[0]) * (area > 0 ? -1 : 1) > 0, inner = (go[k] + go[(k + 1) % face.length]) / 2 > (lo + hi) / 2;
      const d: P2[] = [on(Q[k]), on(Q[(k + 1) % Q.length])];
      if (down) poly([p, q, [q[0], Math.min(q[1] + T, d[1][1] + 3)], [p[0], Math.min(p[1] + T, d[0][1] + 3)]], inner && hot > 0.3 ? [168, 72, 44] : p[0] + q[0] < 2 * c[0] ? [92, 58, 56] : [40, 28, 46]);
    });
    poly(face, [66, 52, 66]);
    const fm = mid(face); poly(about(face, [fm[0], fm[1] + 0.6], 1 - 2.2 / (R * 26)), [[128, 112, 118], [158, 138, 130], [143, 124, 122]][i % 3]);
    // (worn: a few flecks on its face)
    for (let k = 0; k < 5 * R; k++) { const a = face[k % face.length], u = 0.25 + 0.5 * h(i * 7 + k, 5), x = Math.round(fm[0] + (a[0] - fm[0]) * u), y = Math.round(fm[1] + (a[1] - fm[1]) * u); for (let w = 0; w < 3 + 3 * h(k, 6); w++) px.d.set([92, 78, 88, 255], (y * W + x + w) * 4); }
  });
  return { px, ax: cx, ay: cy };
}
const rimOf = (r: number, n: number, seed: number, long = 1): P2[] => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5 * (hash(i, 1, seed) - 0.5)) / n) * 2 * Math.PI, d = r * (0.9 + 0.16 * hash(i, 2, seed)); return [Math.cos(a) * d * long, Math.sin(a) * d]; });
const small3 = (seed: number): readonly [P2[], Cut[]] => [rimOf(0.93, 6, seed), [{ at: [0.06, -0.05], way: 0.35 + seed * 1.3, of: -1 }, { at: [-0.05, 0.08], way: 1.75 + seed * 1.3, of: 0 }]];
const DROP3 = small3(1), SPLIT3 = small3(2);
/** WHERE IT SLAMS, seen from one of the eight ways (eighths from the screen's right-down): four slabs before it as long as a man, the fire under them; cold (`hot` false) as they lie. */
export function slamSlabs(eighth: number, hot: boolean): Drawn {
  const a = (-eighth * Math.PI) / 4, turned = ([f, l]: P2): P2 => [f * Math.cos(a) + l * Math.sin(a), f * Math.sin(a) - l * Math.cos(a)], F = 2.5, rim = rimOf(1.45, 7, 5, 1.25);
  const q = slabs(rim.map(turned), [{ at: turned([0.1, 0.05]), way: a + 0.25, of: -1 }, { at: turned([0.45, 0]), way: a + 1.75, of: 0 }, { at: turned([-0.4, 0]), way: a + 1.35, of: 2 }], 1, hot ? 21 : 15, hot ? 1 : 0, 31 + eighth), m = turned([F, 0]);
  return { px: q.px, ax: q.ax - (m[0] - m[1]) * 32, ay: q.ay - (m[0] + m[1]) * 16 };
}
/** Where a skull of its rain will burst: six pictures as it nears, then the place it struck, cold. */
export const DROPS = 6;
export const dropMark = (i: number): Drawn => { const k = Math.min(1, i / (DROPS - 1)); return i < DROPS ? slabs(...DROP3, 0.5 + 0.5 * k, 3 + 7 * k, 0.55 + 0.45 * k, 1601, 0.24) : slabs(...DROP3, 0.8, 5, 0, 1601, 0.24); };
/** Where a hand of its will come up: five pictures as it nears, then cold. */
export const SPLITS = 5;
export const splitMark = (i: number): Drawn => { const k = Math.min(1, i / (SPLITS - 1)); return i < SPLITS ? slabs(...SPLIT3, 0.5 + 0.5 * k, 3 + 8 * k, 0.55 + 0.45 * k, 1711, 0.24) : slabs(...SPLIT3, 1, 8, 0, 1711, 0.24); };
