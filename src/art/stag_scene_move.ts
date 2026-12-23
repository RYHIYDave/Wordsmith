// THE HOLLOW STAG'S ENTRANCE IN MOTION (art/stag_scene.ts: its things; tools/bake_stag_entrance.ts bakes it; godot/scripts/boss_cines/
// stag.gd plays it). One move, from the branches to his fight's own stand. Said on the floor's own axes as `front` sees them (forward
// down and to the right, left up and to the right), round the point he waits at; he is painted turned (`turn<degrees>`), truly from
// where the eye is. The other side of the clearing (`l`): the same scene in a mirror of the FLOOR, himself never mirrored.
import { ENEMY_RIM, FLAME } from './mkit';
import type { Painted, Ramp } from './kit';
import { paintBits } from './new_mobs3';
import type { Bit, Put } from './new_mobs3';
import { stage } from './skin';
import type { PaintView } from './skin';
import type { V3 } from './skeleton';
import type { Px } from '../engine/px';
import { ANTLER, K0, STAG_FEET, STAND0, along, easeIn, eyeOf, easeOut, fromKey, headFrame, keyed, lin, reared, shiver, plus, sm, stagBits, swell, turn, worldOf } from './hollow_stag';
import type { Key, StagPose } from './hollow_stag';
import { DEAD, cleftAt, dressed, edgeLit, headTo, inSplit, toward } from './stag_scene';

export type Side = 'r' | 'l';
/** The scene's times, seconds from his being met. */
export const T = { hush: 0.65, eyes: 0.95, blink: 1.6, move: 2.05, open: 3.0, opened: 3.95, falls: [3.74, 4.42, 5.1], out: 5.5, up: 6.12, down: 7.02, hit: 7.16, low: 7.68, stand: 8.1, end: 8.5 } as const;
const D = Math.PI / 180;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const cl = (v: number): number => Math.max(0, Math.min(1, v));
const st01 = (a: number, b: number, t: number): number => sm(cl((t - a) / (b - a)));

// --- his way out of the tree ---
const TREE_AT = 34;
const FROM = -30;
const WAY = 132;
const HEAD0 = -45;
const TURNED = 90;
interface Root { x: number; y: number; phi: number }
const headingAt = (s: number): number => HEAD0 + TURNED * st01(60, WAY, s);
const PATH: Root[] = (() => {
  const out: Root[] = [{ x: Math.cos(HEAD0 * D) * FROM, y: Math.sin(HEAD0 * D) * FROM, phi: HEAD0 }];
  for (let i = 1; i <= WAY * 4; i++) {
    const p = out[i - 1];
    const phi = headingAt((i - 0.5) / 4);
    out.push({ x: p.x + Math.cos(phi * D) / 4, y: p.y + Math.sin(phi * D) / 4, phi: headingAt(i / 4) });
  }
  return out;
})();
const onWay = (s: number): Root => PATH[Math.round(cl(s / WAY) * WAY * 4)];
/** How far along his way: slow, a surge with each hoof's fall. */
const gone = (t: number): number => {
  const k = cl((t - T.open - 0.12) / (T.out - T.open - 0.12));
  const e = 0.72 * Math.pow(k, 1.3) + 0.28 * sm(k);
  return WAY * (e - 0.012 * Math.sin(e * Math.PI * 2 * 3));
};
const rootAt = (t: number): Root => onWay(gone(t));
export const END: Root = PATH[PATH.length - 1];
/** A point of his, on the floor's axes; and back. */
const toFloor = (r: Root, p: V3): V3 => add(turn(p, r.phi, 0, 0), [r.x, r.y, 0]);
const toHis = (r: Root, p: V3): V3 => turn([p[0] - r.x, p[1] - r.y, p[2]], -r.phi, 0, 0);

// --- his hoofs: each lifted at `a`, down at `b`, on the spot it will want in the middle of its stand there; never sliding between ---
const SWING: { i: number; a: number; b: number }[] = [
  { i: 0, a: 3.24, b: T.falls[0] }, { i: 3, a: 3.3, b: 3.7 }, { i: 2, a: 3.66, b: 4.06 }, { i: 1, a: 3.76, b: T.falls[1] },
  { i: 3, a: 4.2, b: 4.6 }, { i: 0, a: 4.46, b: T.falls[2] }, { i: 2, a: 4.62, b: 5.02 }, { i: 1, a: 5.14, b: 5.5 }, { i: 3, a: 5.12, b: 5.48 }, { i: 0, a: 5.52, b: 5.72 }, { i: 2, a: 5.5, b: 5.72 },
];
/** Where his hoofs are for the rear: his hind ones wide fore and aft (his near one forward). */
const WIDE: V3[] = [[0, 0, 0], [0, 0, 0], [10, -2.5, 0], [-13, 2.5, 0]];
const plantFor = (i: number, from: number): V3 => {
  const next = SWING.filter((s) => s.i === i && s.a >= from)[0];
  const last = !next;
  const r = last ? END : rootAt(from + (next.a - from) * 0.5);
  const p = toFloor(r, last ? add(STAG_FEET[i], WIDE[i]) : STAG_FEET[i]);
  return [p[0], p[1], 0];
};
function hoof(i: number, t: number): { at: V3; fold: number } {
  let at = toFloor(PATH[0], STAG_FEET[i]);
  for (const s of SWING.filter((q) => q.i === i)) {
    if (t < s.a) break;
    const to = plantFor(i, s.b);
    if (t < s.b) {
      const v = (t - s.a) / (s.b - s.a);
      const fore = i < 2;
      // (lifted high and carried forward hanging, then set down hard on its spot)
      const high = (fore ? 30 : 13) * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.8);
      const p = lerp(at, to, sm(cl(v * 1.12)));
      return { at: [p[0], p[1], Math.max(0, high)], fold: (fore ? 46 : 26) * Math.sin(Math.PI * cl(v)) * (v < 0.75 ? 1 : (1 - v) / 0.25 + 0.0) };
    }
    at = to;
  }
  return { at, fold: 0 };
}

// --- his body, by its keys ---
const HID = keyed({ z: -11, x: 0, neck: 6, hp: -2, hr: 0, hy: 0, ears: -30, glow: 0.4, pitch: 2 });
const RISE = keyed({ z: -6, neck: -10, hp: -12, ears: -34, glow: 1.2 });
const PUSH = keyed({ z: -8, neck: 26, hp: 20, ears: -38, glow: 1.6, pitch: 5 });
const TALL = keyed({ z: -4.5, neck: -4, hp: 2, ears: -26, glow: 1.9, pitch: 0 });
const GATHER = keyed({ x: -7, z: -14, pitch: 7, neck: 18, hp: 16, ears: -36, glow: 2.2, breath: 2.4 });
const REARED = keyed({ x: -9, z: -13, neck: 12, ears: -40, glow: 3, jaw: 1, breath: 2.4 });
const STRUCK = keyed({ x: 5, z: -8, pitch: 8, neck: 26, hp: 20, ears: -42, glow: 2.8, jaw: 1, breath: -1.8 });
const LOWERED = keyed({ x: 2, z: -5, pitch: 5, neck: 50, hp: 34, ears: -42, glow: 2.3, jaw: 0.25 });
const STANDS: Key = K0;
export const REAR_UP = 50;
const rearing = (t: number): number => (t < T.out + 0.24 ? 0 : t < T.up ? REAR_UP * swell((t - T.out - 0.24) / (T.up - T.out - 0.24)) : t < T.down ? REAR_UP + 2.2 * Math.sin((t - T.up) * 3.2) : t < T.hit ? REAR_UP * (1 - easeIn((t - T.down) / (T.hit - T.down))) : 0);

/** Him at `t` (the eye to his right; `near` his right side). */
function bodyAt(t: number): StagPose {
  let K = along(t, [[T.move, HID, lin], [T.open + 0.05, RISE, sm], [T.falls[0] - 0.1, PUSH, sm], [T.falls[1] + 0.1, TALL, sm], [T.falls[2] + 0.1, TALL, lin], [T.out + 0.22, GATHER, sm],
    [T.up, REARED, easeOut], [T.down, REARED, lin], [T.hit, STRUCK, easeIn], [T.hit + 0.1, STRUCK, lin], [T.low, LOWERED, sm], [T.stand - 0.06, LOWERED, lin], [T.end, STANDS, sm]]);
  // (the branches: they turn, both together, one side down and then the other, the wrong way for any wind)
  const w = st01(T.move, T.move + 0.35, t) * (1 - st01(T.open - 0.25, T.open + 0.1, t));
  K = plus(K, { hr: 15 * Math.sin((t - T.move) * 5.4) * w, hy: 10 * Math.sin((t - T.move) * 4.1 + 0.4) * w });
  for (const f of T.falls) { const s = t - f; if (s > 0 && s < 0.4) K = plus(K, { z: -3.4 * Math.exp(-s * 9) * Math.sin(Math.min(Math.PI, s * 16)), roll: 1.6 * Math.exp(-s * 6), neck: 3 * Math.exp(-s * 8) }); }
  if (t > T.up && t < T.down) K = plus(K, shiver(t, 0.8));
  const deg = rearing(t);
  if (deg) K = reared(K, deg);
  const P = fromKey(K);
  // his head turned to whoever looks as he rears, both his antlers spread to the full; turned back as he comes down
  const look = st01(T.out + 0.24, T.up - 0.05, t) * (1 - st01(T.down, T.hit, t));
  if (look > 0) {
    const H = headTo(P, -60, -33, -3);
    P.head = lerp(P.head as V3, H, look) as [number, number, number];
  }
  const r = rootAt(t);
  const set = (i: number, v: V3, up = 0): void => { P.feet[i] = [v[0], v[1], Math.max(up, v[2])]; };
  P.feet = [0, 1, 2, 3].map((i) => hoof(i, t)).map((h, i) => { P.fold[i] = h.fold; return toHis(r, h.at); });
  // (struck down and up again: the forehoofs from their ground into the air by the knee, and back to it)
  if (t > T.out + 0.2 && t < T.hit) {
    const up = st01(T.out + 0.24, T.up - 0.08, t);
    const back = t > T.down ? easeIn((t - T.down) / (T.hit - T.down)) : 0;
    const beat = Math.sin((t - T.up) * 7) * (t > T.up && t < T.down ? 1 : 0);
    const fore = (i: 0 | 1, ang: number, far: number, fold: number): void => {
      const j = worldOf(P, [20, i ? 8.5 : -8.5, 49]);
      const knee: V3 = [j[0] + Math.cos(ang * D) * far, j[1] + (i ? 3 : -4), j[2] + Math.sin(ang * D) * far];
      const low = turn([-2.5, 0, 20.5], 0, fold, 0);
      const air: V3 = [knee[0] - low[0], knee[1], knee[2] - low[2]];
      const down = add(STAG_FEET[i], [0, 0, 0]);
      const g = t > T.down ? down : P.feet[i];
      set(i, lerp(lerp(g, air, up), down, back));
      P.fold[i] = fold * up * (1 - back);
    };
    fore(0, 4 + 8 * beat, 31, -30 + 14 * beat);
    fore(1, 46 - 8 * beat, 31, -52 - 14 * beat);
    // (his hocks driven back and down under him)
    P.fold[2] = -26 * up * (1 - back);
    P.fold[3] = -14 * up * (1 - back);
  }
  if (t >= T.hit) for (const i of [0, 1]) { P.feet[i] = [...STAG_FEET[i]]; P.fold[i] = 0; }
  // (his hind hoofs stepped back to where his fight has them)
  if (t > T.low) for (const i of [2, 3]) {
    const a = T.low + 0.06 + (i - 2) * 0.3;
    const v = cl((t - a) / 0.26);
    P.feet[i] = add(add(STAG_FEET[i], lerp(WIDE[i], [0, 0, 0], sm(v))), [0, 0, 5 * Math.sin(Math.PI * v)]);
    P.fold[i] = 14 * Math.sin(Math.PI * v);
  }
  P.tail = [46 * st01(T.out, T.up, t) * (1 - st01(T.low, T.end, t)), 0];
  const d = st01(T.stand, T.end, t);
  if (t >= T.end) return { ...STAND0 };
  P.look = [STAND0.look[0] * d, STAND0.look[1] * d];
  P.lid = 0;
  return P;
}
/** The other side of the clearing: his pose in a mirror of the floor, his own right and left as they are. */
function mirrored(P: StagPose): StagPose {
  const m = (v: V3): V3 => [v[0], -v[1], v[2]];
  return { ...P, y: -P.y, yaw: -P.yaw, roll: -P.roll, head: [-P.head[0], P.head[1], -P.head[2]], feet: [1, 0, 3, 2].map((i) => m(P.feet[i])), fold: [1, 0, 3, 2].map((i) => P.fold[i]), look: [-P.look[0], P.look[1]] };
}
export const rootOf = (t: number, side: Side): Root => { const r = rootAt(t); return side === 'r' ? r : { x: -r.y, y: -r.x, phi: -90 - r.phi }; };
export const poseAt = (t: number, side: Side): StagPose => (side === 'r' || t >= T.end ? bodyAt(t) : mirrored(bodyAt(t)));

// --- the split tree ---
/** How far it has been forced apart. */
export const parted = (t: number): number => { const k = cl((t - T.open) / (T.opened - T.open)); return k <= 0 ? 0 : 0.12 * st01(0, 0.2, k) + 0.88 * easeIn(st01(0.12, 1, k)) ** 0.8; };
export const treeRoot = (side: Side): Root => { const r = { x: Math.cos(HEAD0 * D) * TREE_AT, y: Math.sin(HEAD0 * D) * TREE_AT, phi: HEAD0 }; return side === 'r' ? r : { x: -r.y, y: -r.x, phi: -90 - r.phi - 1e-9 }; };
const moved = (b: Bit, f: (p: V3) => V3): Bit => (b.shape.k === 'rod' ? { ...b, shape: { ...b.shape, a: f(b.shape.a), b: f(b.shape.b) } } : b);
function treeBits(t0: number): Bit[] {
  // (its pictures fifteen a second)
  const t = Math.floor(t0 * 15 + 1e-6) / 15;
  const out: Bit[] = [];
  cleftAt((part, piece, shape) => out.push({ part, piece, shape }), 104, parted(t), t);
  return out;
}

// --- painting ---
export const CANVAS = { w: 560, h: 480, ax: 270, ay: 330 } as const;
export const PROJ = (x: number, y: number): [number, number] => [0.8164965809 * (x + y), 0.8164965809 * 0.5 * (x - y)];
const mix = (a: Ramp, b: Ramp, k: number): Ramp => a.map((c, i) => { const p = (h: string, n: number): number => parseInt(h.slice(n, n + 2), 16); return '#' + [1, 3, 5].map((n) => Math.round(p(c, n) + (p(b[i], n) - p(c, n)) * k).toString(16).padStart(2, '0')).join(''); }) as unknown as Ramp;
const viewAt = (phi: number): PaintView => `turn${Math.round(phi)}` as PaintView;
/** Where the scene hangs him from: where he waits, or, his way done, where he stands. */
export const hungAt = (on: boolean, side: Side): [number, number] => { const r = rootOf(on ? 99 : -99, side); const p = PROJ(r.x, r.y); return on ? p : [0, 0]; };

export function treePainted(t: number, side: Side): Px {
  const r = treeRoot(side);
  const [dx, dy] = PROJ(r.x, r.y);
  const st = stage(viewAt(r.phi), CANVAS.ax + dx, CANVAS.ay + dy, CANVAS);
  paintBits(st, treeBits(t), [0, 0, 50]);
  return st.whole(null);
}
/** Him at `t`, what of the tree is before him cut out of him; hung from the point he waits at (`on`: from where he comes to stand). */
export function himPainted(t: number, side: Side, on: boolean): Painted {
  const P = poseAt(t, side);
  const r = rootOf(t, side);
  const view = viewAt(r.phi);
  const [rx, ry] = PROJ(r.x, r.y);
  const [ox, oy] = hungAt(on, side);
  const C = CANVAS;
  const ax = C.ax + rx - ox;
  const ay = C.ay + ry - oy;
  const bark = 1 - st01(T.move + 0.25, T.open, t);
  const dark = 0.9 * (1 - st01(T.open + 0.1, T.falls[1] + 0.1, t));
  const great = st01(T.out, T.up - 0.1, t) * (1 - st01(T.hit, T.low, t));
  const bits: Bit[] = [];
  const antler = bark > 0 ? mix(ANTLER, DEAD, bark) : ANTLER;
  const flare = great * (1 + 0.25 * Math.sin(Math.max(0, t - T.up) * 9));
  stagBits(P, (part, piece, shape) => {
    if (bark > 0.99 && /^moss/.test(part)) return;
    if (/^antler/.test(part) && shape.k === 'rod') shape = { ...shape, ramp: antler };
    if (part === 'glow') return;
    if (part === 'eye' && shape.k === 'ball' && great > 0) {
      // (the light in his ribs swells: it stands forward in the window of them)
      const g = 1 + 0.3 * flare;
      const e = eyeOf(view);
      const push = 2.2 * great;
      const m3 = (v: V3): V3 => [v[0] * g, v[1] * g, v[2] * g];
      shape = { ...shape, c: add(shape.c, [e[0] * push, e[1] * push, e[2] * push]), ax: [m3(shape.ax[0]), m3(shape.ax[1]), m3(shape.ax[2])] };
    }
    bits.push({ part, piece, shape });
  }, view);
  if (t < T.open + 0.1) dressed(P, (part, piece, shape) => bits.push({ part, piece, shape }), (n) => t < T.move + 0.35 + 0.075 * n);
  const isCrown = (p: string): boolean => /^(antler|moss|crown|hang)/.test(p);
  const st = stage(view, ax, ay, C);
  const pivot = worldOf(P, [0, 0, 50]);
  let px: Px;
  const hidden = t < T.open;
  if (hidden) {
    // (behind the tree still: his body only in the dark of the split, his antlers over it)
    paintBits(st, bits.filter((b) => !isCrown(b.part)), pivot);
    px = st.whole(null);
    toward(px, '#12141b', 0.9);
    const tr = treeRoot(side);
    const [tx, ty] = PROJ(tr.x, tr.y);
    const ts = stage(viewAt(tr.phi), C.ax + tx, C.ay + ty, C);
    inSplit(px, (q) => ts.at(q), 104);
    const st2 = stage(view, ax, ay, C);
    paintBits(st2, bits.filter((b) => isCrown(b.part)), pivot);
    const rim = st01(T.move + 0.3, T.open - 0.1, t);
    const crown = st2.whole(rim > 0.05 ? mix([ENEMY_RIM, ENEMY_RIM, ENEMY_RIM, ENEMY_RIM, ENEMY_RIM] as unknown as Ramp, ['#1b2224', '#1b2224', '#1b2224', '#1b2224', '#1b2224'] as unknown as Ramp, 1 - rim)[0] : null);
    for (let i = 0; i < px.d.length; i += 4) if (crown.d[i + 3]) px.d.set(crown.d.subarray(i, i + 4), i);
    // (and the tree's own wood before all of it)
    cutBy(px, treePainted(t, side));
  } else {
    paintBits(st, bits, pivot);
    const order: string[] = [];
    for (const b of bits) if (!order.includes(b.part)) order.push(b.part);
    const own = new Uint8Array(C.w * C.h);
    px = st.whole(ENEMY_RIM, (ids) => { for (let k = 0; k < own.length; k++) own[k] = ids[k] >= 0 && isCrown(order[ids[k]] ?? '') ? 1 : 0; });
    if (dark > 0.01) toward(px, '#12141b', (x, y) => (own[y * C.w + x] ? 0 : dark));
    // (his body comes to be seen behind the tree as it opens, not all at once)
    const come = st01(T.open - 0.02, T.open + 0.45, t);
    if (come < 1) {
      const keep = px.d.slice();
      const box = { w: px.w, h: px.h, d: px.d.slice() } as unknown as Px;
      const tr = treeRoot(side);
      const [tx, ty] = PROJ(tr.x, tr.y);
      const ts = stage(viewAt(tr.phi), C.ax + tx, C.ay + ty, C);
      inSplit(box, (q) => ts.at(q), 104);
      for (let k = 0; k < own.length; k++) if (!own[k] && keep[k * 4 + 3] && !box.d[k * 4 + 3]) px.d[k * 4 + 3] = Math.round(255 * come);
    }
    if (!on) {
      const f = (p: V3): V3 => toHis(r, toFloor(treeRoot(side), p));
      const tb = treeBits(t).map((b) => ({ ...moved(b, f), part: `T${b.part}` }));
      const st3 = stage(view, ax, ay, C);
      paintBits(st3, [...bits, ...tb], pivot);
      const names: string[] = [];
      for (const b of [...bits, ...tb]) if (!names.includes(b.part)) names.push(b.part);
      st3.whole(null, (ids, w, h) => { for (let k = 0; k < w * h; k++) if (ids[k] >= 0 && names[ids[k]]?.startsWith('T')) px.d[k * 4 + 3] = 0; });
    }
  }
  const lights: Painted['lights'] = [];
  const H = headFrame(P);
  // HIS EYES IN THE DARK of the split, open, one blink; gone out in the light as he comes
  const lid = t < T.eyes ? 0 : st01(T.eyes, T.eyes + 0.22, t) * (1 - Math.max(0, 1 - Math.abs(t - T.blink) / 0.11)) * (1 - st01(T.falls[0], T.falls[1], t));
  if (lid > 0.12) for (const s of [1, -1]) {
    const [x, y] = st.at(H.p([6.2, s * 5.0, 3.0]));
    const X = Math.round(x), Y = Math.round(y);
    if (X < 3 || Y < 3 || X > C.w - 4 || Y > C.h - 4) continue;
    if (t > T.open && !px.d[(Y * px.w + X) * 4 + 3]) continue;
    for (let dx = -2; dx <= 2; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (Math.abs(dx) === 2 && dy !== (dx * s > 0 ? -1 : 0)) continue;
      if (Math.abs(dy) > lid * 1.5) continue;
      px.set(X + dx, Y + dy, dx === 0 && dy === 0 ? FLAME[4] : Math.abs(dx) === 2 ? FLAME[2] : FLAME[3]);
    }
    lights.push({ x: X, y: Y, r: 10, color: FLAME[3], a: 0.32 * lid });
  }
  // THE LIGHT IN HIS RIBS: on the bones and hide round it, more and more as he rears
  if (!hidden) {
    const e = bits.find((b) => b.part === 'eye');
    const c = e && e.shape.k === 'ball' ? st.at(e.shape.c) : [0, 0];
    const lit = (0.25 + 0.75 * flare) * (1 - dark / 0.9);
    if (great > 0.02) {
      const src = px.d.slice();
      toward(px, '#12101a', (x, y) => { const i = (y * px.w + x) * 4; const pink = x > 0 && src[i] === 0xff && src[i + 2] > 0x60 && src[i + 1] < 0x80; return pink ? 0 : Math.hypot(x - c[0], y - c[1]) < 15 ? 0 : 0.5 * great; });
      if (great > 0.5) litEdge(px, side === 'r' ? -1 : 1);
    }
    if (great > 0.02) {
      const R = 20 + 16 * flare;
      const cols = [FLAME[2], FLAME[3], FLAME[3]].map((h) => [1, 3, 5].map((n) => parseInt(h.slice(n, n + 2), 16)));
      for (let y = Math.max(0, Math.floor(c[1] - R)); y < c[1] + R; y++) for (let x = Math.max(0, Math.floor(c[0] - R)); x < c[0] + R; x++) {
        const i = (y * px.w + x) * 4;
        if (x >= px.w || y >= px.h || !px.d[i + 3]) continue;
        const k = 1 - Math.hypot(x - c[0], y - c[1]) / R;
        if (k <= 0) continue;
        const lum = (px.d[i] + px.d[i + 1] + px.d[i + 2]) / 765;
        const q = cols[k > 0.66 ? 2 : k > 0.36 ? 1 : 0];
        if (Math.hypot(x - c[0], y - c[1]) < 9 + 3 * flare) continue;
        const a = Math.min(0.9, great * Math.pow(k, 0.8) * (0.16 + 2.1 * lum));
        for (let j = 0; j < 3; j++) px.d[i + j] = Math.round(px.d[i + j] + (q[j] - px.d[i + j]) * a);
      }
    }
    if (lit > 0.05) lights.push({ x: c[0], y: c[1], r: 13 + 12 * great, color: FLAME[3], a: 0.32 * lit * (1 - great) + 0.13 * great });
  }
  return { px, lights };
}
function litEdge(p: Px, dx: number): void {
  // (inside his pink edge: that one dot is stepped over)
  const src = p.d.slice();
  const pink = parseInt(ENEMY_RIM.slice(1, 3), 16);
  const isRim = (i: number): boolean => src[i] === pink && src[i + 1] === parseInt(ENEMY_RIM.slice(3, 5), 16) && src[i + 2] === parseInt(ENEMY_RIM.slice(5, 7), 16);
  const hold: number[] = [];
  for (let i = 0; i < src.length; i += 4) if (src[i + 3] && isRim(i)) { hold.push(i); p.d[i + 3] = 0; }
  edgeLit(p, dx, -1, ['#f2f0e4', '#b9bdc0']);
  for (const i of hold) p.d.set(src.subarray(i, i + 4), i);
}
function cutBy(p: Px, over: Px): void {
  for (let i = 3; i < p.d.length; i += 4) if (over.d[i]) p.d[i] = 0;
}

/** For the checks: how much further than its bones each leg would have to reach (0, none), and how near he comes to the tree's wood (rods' skins). */
export function measured(t: number): { over: number; gap: number; what: string } {
  const P = bodyAt(t);
  const r = rootAt(t);
  const top: V3[] = [[20, -8.5, 49], [20, 8.5, 49], [-27, -8, 52], [-27, 8, 52]];
  let over = 0;
  P.feet.forEach((f0, i) => {
    const a = worldOf(P, top[i]);
    const j = add(f0, turn(i < 2 ? [-2.5, 0, 20.5] : [-4, 0, 23], 0, P.fold[i], 0));
    over = Math.max(over, Math.hypot(a[0] - j[0], a[1] - j[1], a[2] - j[2]) - (i < 2 ? 32.5 : 36));
  });
  const bits: Bit[] = [];
  stagBits(P, (part, piece, shape) => bits.push({ part, piece, shape }), viewAt(r.phi));
  const pts = (b: Bit): [V3, number][] => b.shape.k === 'rod' ? [0, 0.25, 0.5, 0.75, 1].map((k) => { const q = b.shape as Extract<Bit['shape'], { k: 'rod' }>; return [lerp(q.a, q.b, k), q.ra + (q.rb - q.ra) * k] as [V3, number]; }) : b.shape.k === 'ball' ? [[b.shape.c, Math.min(...b.shape.ax.map((v) => Math.hypot(...v)))]] : [];
  const his = bits.filter((b) => !/^(moss|mane|ruff|nest|hollow|eye|glow)/.test(b.part)).flatMap((b) => pts(b).map(([p, q]) => ({ p: toFloor(r, p), q, w: b.piece })));
  const tree = treeBits(t).flatMap((b) => pts(b).map(([p, q]) => ({ p: toFloor(treeRoot('r'), p), q, w: b.piece })));
  let gap = 1e9;
  let what = '';
  for (const h of his) for (const w of tree) { const d = Math.hypot(h.p[0] - w.p[0], h.p[1] - w.p[1], h.p[2] - w.p[2]) - h.q - w.q; if (d < gap) { gap = d; what = `${h.w} / ${w.w}`; } }
  return { over, gap, what };
}

// --- the light he throws, and his breath ---
/** From when to when his light is thrown (a picture every thirtieth of a second, some held for two). */
export const SHINE = { from: 5.8, to: 7.7 } as const;
const GOLD: readonly (readonly [number, number, number])[] = [[255, 214, 140], [250, 178, 84], [232, 138, 62]];
const grain = (x: number, y: number): number => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };
/**
 * THE LIGHT IN HIS RIBS, THROWN INTO THE MIST: seven shafts from the window in his ribs, the ribs' shadows between them, fanning toward the hero; they
 * swell as he rears, stir while he holds it, and swing down across the floor as he comes down. Dimmer where he himself is before them.
 * And his breath as steam, out of his mouth from the top of the rear, blown out by his bellow. In game pixels (one dot to two of his own),
 * round the point he stands at.
 */
export function shinePainted(t: number, side: Side): Px {
  const C = CANVAS;
  const W = C.w / 2, H = C.h / 2;
  const s = side === 'r' ? 1 : -1;
  const P = poseAt(t, side);
  const r = rootOf(t, side);
  const [rx, ry] = PROJ(r.x, r.y);
  const [ox, oy] = hungAt(true, side);
  const him = himPainted(t, side, true);
  const st = stage(viewAt(r.phi), C.ax + rx - ox, C.ay + ry - oy, C);
  let eye: V3 = [0, 0, 50];
  stagBits(P, (part, _piece, shape) => { if (part === 'eye' && shape.k === 'ball') eye = shape.c; }, viewAt(r.phi));
  const [ex, ey] = st.at(eye);
  const out = new (him.px.constructor as new (w: number, h: number) => Px)(W, H);
  const swell01 = st01(SHINE.from, T.up + 0.12, t) * (1 - st01(T.hit + 0.08, SHINE.to - 0.05, t));
  const swing = t < T.down ? -4 + 2.5 * Math.sin((t - T.up) * 4) : -4 + 40 * easeIn((t - T.down) / (T.hit - T.down)) + 5 * st01(T.hit, SHINE.to, t);
  const breathe = 1 + 0.1 * Math.sin((t - T.up) * 11);
  // (the shafts: where each lies from the middle of the fan, how wide, how long; none like its neighbour)
  const shafts = [[-35, 5.5, 205], [-24, 7.5, 262], [-11.5, 6, 290], [0, 8.5, 300], [13, 6.5, 285], [24.5, 7.5, 250], [36, 5, 200]] as const;
  if (swell01 > 0.01) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x * 2 + 1 - ex) * s, dy = y * 2 + 1 - ey;
    const d = Math.hypot(dx, dy);
    if (d < 17 || d > 304) continue;
    const a = Math.atan2(dy, dx) / D - swing;
    let k = 0;
    for (const [at, wide, long] of shafts) {
      const off = Math.abs(a - at) / (wide * 0.68);
      if (off >= 1) continue;
      const L = long * (0.35 + 0.65 * swell01);
      k = Math.max(k, Math.pow(1 - off * off, 0.7) * Math.pow(Math.max(0, 1 - d / L), 0.75) * st01(15, 30, d));
    }
    if (k <= 0.01) continue;
    // (the mist it falls on is not even)
    const fog = 0.82 + 0.18 * Math.sin(x / 9 + y / 5 + t * 3) * Math.sin(y / 7 - x / 23);
    let al = 1.0 * k * swell01 * breathe * fog + grain(x, y) * 0.05 * k;
    const hi = ((y * 2 + 1) * C.w + x * 2 + 1) * 4 + 3;
    if (him.px.d[hi]) al *= 0.22;
    al = Math.round(Math.max(0, Math.min(0.86, al)) * 24) / 24;
    if (al <= 0) continue;
    const c = GOLD[d < 90 ? 0 : d < 190 ? 1 : 2];
    const n = GOLD[d < 90 ? 1 : 2];
    const q = d < 90 ? (d - 17) / 73 : d < 190 ? (d - 90) / 100 : 0;
    const i = (y * W + x) * 4;
    for (let j = 0; j < 3; j++) out.d[i + j] = Math.round(c[j] + (n[j] - c[j]) * q);
    out.d[i + 3] = Math.round(al * 255);
  }
  // his breath: rolling out of his mouth at the top of the rear, and torn out of it by the bellow
  for (const [t0, life, n, far, up] of [[T.up - 0.12, 1.05, 12, 46, 20], [T.down - 0.08, 0.72, 22, 96, 12]] as const) {
    const q = (t - t0) / life;
    if (q <= 0 || q >= 1) continue;
    // (it hangs where it was breathed: from where his mouth was as it began)
    const P0 = poseAt(t0 + 0.12, side), r0 = rootOf(t0 + 0.12, side);
    const h0 = headFrame(P0);
    const st0 = stage(viewAt(r0.phi), C.ax + PROJ(r0.x, r0.y)[0] - ox, C.ay + PROJ(r0.x, r0.y)[1] - oy, C);
    const [mx, my] = st0.at(h0.p([21, 0, -3]));
    for (let i = 0; i < n; i++) {
      const born = (i / n) * 0.35;
      const v = (q - born) / (1 - born);
      if (v <= 0) continue;
      const go = 1 - (1 - v) * (1 - v);
      const cx = mx + s * (4 + far * go * (0.45 + 0.75 * (i / n))) + 7 * grain(i, 3) * go;
      const cy = my - up * go * (0.5 + grain(i, 9)) + 12 * grain(i, 5) * go;
      const R = 5 + (15 + 9 * (grain(i, 7) + 0.5)) * go;
      for (let y = Math.floor((cy - R) / 2); y <= (cy + R) / 2; y++) for (let x = Math.floor((cx - R) / 2); x <= (cx + R) / 2; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const e = Math.hypot(x * 2 + 1 - cx, y * 2 + 1 - cy) / R;
        if (e >= 1) continue;
        const al = Math.pow(1 - e * e, 0.8) * Math.pow(1 - v, 0.8) * 0.9 + grain(x, y) * 0.06;
        const o = (y * W + x) * 4;
        if (al * 255 <= out.d[o + 3] * 0.8) continue;
        // (white where it is lit, going to the mist's own grey under it, by little steps)
        const low = Math.round(cl(0.5 + (y * 2 - cy) / (R * 1.7) + grain(x, y) * 0.2) * 6) / 6;
        for (let j = 0; j < 3; j++) out.d[o + j] = Math.round([255, 252, 242][j] + ([150, 166, 166][j] - [255, 252, 242][j]) * low);
        out.d[o + 3] = Math.round(Math.min(0.92, al) * 255);
      }
    }
  }
  return out;
}
