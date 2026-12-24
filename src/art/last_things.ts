// THE LAST OLD THINGS ON THE NEW FLOORS, the small ones (behind the switch THINGS_ANEW, off: godot/scripts/things_anew.gd): THE FALLEN WORDSMITH, two of
// him, before and after he is searched; GOLD in three sizes; THE DROP OF LIFE. Flat pieces under one light (anew_solid.ts), seen as the game's camera
// sees them: X to the picture's right, Y toward the eye along the ground, Z up, in true lengths (a man of 58 dots standing is 67 long lying down).
// Each picture carries its own sharp shadow on the ground (see-through, a floor's own dark). Baked by tools/godot_last_things.ts.
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB, Stuff } from './anew_solid';
import type { Stage } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export interface Thing { w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray }
const UP = 0.866, IN = 0.5;
function flatStage(w: number, h: number, ax: number, ay: number): Stage {
  return { under: new Px(w, h), over: new Px(w, h), at: (p: V3) => [ax + p[0], ay + p[1] * IN - p[2] * UP], near: (p: V3) => p[1] * UP + p[2] * IN } as unknown as Stage;
}
/** A see-through dot laid where nothing is yet. */
const mist = (o: Px, x: number, y: number, c: readonly number[]): void => { const i = (y * o.w + x) * 4; if (x >= 0 && y >= 0 && x < o.w && y < o.h && !o.d[i + 3]) for (let k = 0; k < 4; k++) o.d[i + k] = c[k]; };
const SHADE: readonly [number, number, number, number] = [16, 10, 38, 118];
/** The picture, and under it its shadow, thrown to the lower right (shorter than the light would have it: small things keep theirs near). */
function finish(b: Solid7, w: number, h: number, ax: number, ay: number, over?: (o: Px) => void, reach = 0.7, shade = true): Thing {
  const st = flatStage(w, h, ax, ay);
  const o = paint7(b, st, [], w, h, null).px;
  const on = new Uint8Array(w * h);
  for (const t of b.tris) {
    if (!shade) break;
    const q = t.p.map((p) => [ax + p[0] + p[2] * reach * 0.95, ay + (p[1] - p[2] * reach * 0.25) * IN + 0.6]);
    const x0 = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0])));
    const y0 = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1])));
    const s = (a: number[], c: number[], x: number, y: number): number => (c[0] - a[0]) * (y - a[1]) - (c[1] - a[1]) * (x - a[0]);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const e = [s(q[0], q[1], x + 0.5, y + 0.5), s(q[1], q[2], x + 0.5, y + 0.5), s(q[2], q[0], x + 0.5, y + 0.5)];
      if (e.every((v) => v >= -0.01) || e.every((v) => v <= 0.01)) on[y * w + x] = 1;
    }
  }
  const under = new Px(w, h);
  over?.(under);
  for (let k = 0; k < w * h; k++) {
    if (o.d[k * 4 + 3]) continue;
    if (under.d[k * 4 + 3]) for (let i = 0; i < 4; i++) o.d[k * 4 + i] = under.d[k * 4 + i];
    else if (on[k]) for (let i = 0; i < 4; i++) o.d[k * 4 + i] = SHADE[i];
  }
  return { w, h, ax, ay, d: o.d as unknown as Uint8ClampedArray };
}

// ---- the fallen wordsmith ----
const COAT = ramp7('#1a1030', '#33183f', '#54264c', '#7a3a56', '#a05664', '#c47c78', '#e8b49a');
const LINING = ramp7('#0c1636', '#103452', '#125668', '#17797e', '#2a9f92', '#62c8a8', '#baeecb');
const LINEN = ramp7('#2c2850', '#504a72', '#7e7690', '#aea2a4', '#d2c4b0', '#eee2c4', '#fffaea');
const SKIN = ramp7('#3a1c3a', '#663248', '#965450', '#c47e62', '#e2a67e', '#f4cca0', '#ffecca');
const HAIR = ramp7('#231f45', '#403c66', '#66628a', '#928eaa', '#bcb8c4', '#dedada', '#ffffff');
const LEATHER = ramp7('#1c1024', '#3a1e30', '#64343a', '#8e5040', '#b4744a', '#d69c60', '#f4cc90');
const BOOT = ramp7('#120c22', '#221730', '#3a2840', '#58404c', '#7a5c58', '#a08068', '#ccae88');
const HOLLOW = ramp7('#0c0818', '#120c20', '#18102a', '#201632', '#2a1c3a', '#342442', '#40304c');
const BRASS = ramp7('#3a1c30', '#6c3a30', '#a06434', '#d09640', '#f0c25a', '#ffe48c', '#fffbe0');
type P = readonly [number, number, number];
interface Man {
  head: P; face: P; crown: P; neck: P; chest: P; belly: P; hip: P; back: P;
  arm: readonly P[]; arm2: readonly P[]; leg: readonly P[]; leg2: readonly P[]; toe: P; toe2: P; coat: readonly (readonly P[])[]; bag: P; bagX: P; bagY: P; strap: readonly P[];
  word: readonly (readonly (readonly [number, number])[])[]; w: number; h: number; ax: number; ay: number;
}
const cloth = (ramp: Stuff['ramp'], more: Partial<Stuff> = {}): Stuff => ({ ramp, gain: 1.15, edge: true, whole: 4, ...more });
function man(q: Man, searched: boolean): Thing {
  const b = new Solid7();
  const coat = b.stuff(cloth(COAT)), lining = b.stuff(cloth(LINING, { lift: 0.04 })), linen = b.stuff(cloth(LINEN)), skin = b.stuff({ ramp: SKIN, lift: 0.1, least: 2, whole: 3 });
  const hair = b.stuff({ ramp: HAIR, lift: 0.08, least: 2, whole: 3 }), leather = b.stuff(cloth(LEATHER)), boot = b.stuff(cloth(BOOT)), hollow = b.stuff({ ramp: HOLLOW }), brass = b.stuff({ ramp: BRASS, lift: 0.1 });
  const limb = (name: string, m: number, ps: readonly P[], rs: readonly (readonly [number, number])[], n = 6, turn = 30): void =>
    b.loft(name, m, along(ps.map((p, i) => ({ p, x: rs[i][0], y: rs[i][1] })), [0, 0.2, 1], n, turn), { cap: [true, true] });
  // his trunk: ribs, belly, hips, flat pieces round it
  limb('trunk', coat, [lerp3(q.neck, q.chest, 0.35), q.chest, q.belly, q.hip, add(q.hip, mul(norm(sub(q.hip, q.belly)), 5))], [[5, 6], [8.2, 8.4], [6.4, 7.4], [7, 8.2], [4.5, 6]], 8, 22);
  // legs, boots
  for (const [n, l, toe] of [['legA', q.leg, q.toe], ['legB', q.leg2, q.toe2]] as const) {
    limb(n, boot, [l[0], l[1], lerp3(l[1], l[2], 0.35)], [[5.4, 5.2], [4.3, 4.2], [3.9, 3.8]]);
    limb(n + 'boot', leather, [lerp3(l[1], l[2], 0.3), lerp3(l[1], l[2], 0.7), l[2]], [[4.7, 4.5], [3.9, 3.7], [3.5, 3.4]]);
    limb(n + 'foot', leather, [add(l[2], mul(norm(sub(l[2], toe)), 2)), lerp3(l[2], toe, 0.45), toe], [[3.4, 2.8], [3.2, 2.6], [2, 1.8]]);
  }
  // the coat's skirt, spread over the thighs and along the floor, its lining seen where it is thrown back
  b.loft('skirt', coat, q.coat, { open: true, back: lining, dk: (_, j) => (j % 2 ? -0.1 : 0.04) });
  // arms: linen from the elbow of the one that is stretched out, a hand with a finger
  const hand = (n: string, l: readonly P[], point: boolean): void => {
    const d = norm(sub(l[2], l[1]));
    limb(n + 'hand', skin, [l[2], add(l[2], mul(d, 3)), add(l[2], mul(d, 5.6))], [[2.1, 2.3], [2, 3], [1.4, 2.4]], 6);
    if (point) limb(n + 'finger', skin, [add(l[2], mul(d, 5)), add(add(l[2], mul(d, 9.6)), [0, 0, -0.6])], [[1.15, 1.15], [0.85, 0.85]], 5);
    const side = norm(cross(d, [0, 0, 1]));
    limb(n + 'thumb', skin, [add(l[2], mul(d, 1.5)), add(add(l[2], mul(d, 3.8)), mul(side, 3.4))], [[1.1, 1.1], [0.9, 0.9]], 5);
  };
  limb('armA', coat, [q.arm[0], lerp3(q.arm[0], q.arm[1], 0.55), q.arm[1]], [[4.8, 4.8], [4.4, 4.2], [4.2, 4]]);
  limb('cuffA', lining, [lerp3(q.arm[0], q.arm[1], 0.88), lerp3(q.arm[1], q.arm[2], 0.16)], [[4.7, 4.5], [4.5, 4.3]]);
  limb('foreA', linen, [q.arm[1], lerp3(q.arm[1], q.arm[2], 0.5), q.arm[2]], [[3.4, 3.2], [3.2, 3], [2.4, 2.3]]);
  hand('A', q.arm, true);
  limb('armB', coat, [q.arm2[0], lerp3(q.arm2[0], q.arm2[1], 0.5), q.arm2[1], lerp3(q.arm2[1], q.arm2[2], 0.7)], [[4.9, 4.9], [4.4, 4.3], [4, 4], [3.8, 3.8]]);
  limb('cuffB', lining, [lerp3(q.arm2[1], q.arm2[2], 0.6), lerp3(q.arm2[1], q.arm2[2], 0.86)], [[4.3, 4.3], [4.3, 4.3]]);
  hand('B', q.arm2, false);
  // his neck, the hood fallen back behind it, his head: grey hair, a face one sees, a short beard
  const H = q.head, F = norm(q.face), C = norm(q.crown), R = norm(cross(F, C));
  const at = (f: number, r: number, c: number): V3 => add(H, add(mul(F, f), add(mul(R, r), mul(C, c))));
  limb('neck', skin, [q.neck, at(-0.6, 0, -3.2)], [[2.9, 2.9], [2.7, 2.7]]);
  limb('hood', lining, [add(q.neck, mul(norm(sub(q.chest, q.neck)), 4)), q.neck, add(q.neck, mul(C, 2.6))], [[7, 7.4], [6.6, 6.8], [4.6, 4.8]], 7);
  b.ball('head', skin, at(0.4, 0, 0), mul(F, 5), mul(R, 4.3), mul(C, 5.6), 5, 8);
  b.ball('hair', hair, at(-1.5, 0, 1.5), mul(F, 4.9), mul(R, 5), mul(C, 5.6), 5, 8);
  b.ball('beard', hair, at(2.3, 0, -3.7), mul(F, 3.2), mul(R, 3.3), mul(C, 2.9), 4, 7);
  b.block('nose', skin, at(5.3, 0, -0.2), mul(F, 1.2), mul(R, 0.8), mul(C, 1.5), 0.08);
  b.block('browA', hair, at(4.9, 2, 1.7), mul(F, 0.6), mul(R, 1.5), mul(C, 0.55));
  b.block('browB', hair, at(4.9, -2, 1.7), mul(F, 0.6), mul(R, 1.5), mul(C, 0.55));
  for (const s of [-1, 1]) for (const k of [0, 1]) b.dot(at(4.6, s * (1.6 + k), 0.55), hollow, 1, 'head', 0, 0, 3);
  // the satchel, its strap over his shoulder
  const X = q.bagX, Y = q.bagY, Z = norm(cross(norm(X), norm(Y)));
  const z = Z[2] < 0 ? mul(Z, -1) : Z, B = q.bag;
  const inBag = (u: number, v: number, t: number): V3 => add(B, add(mul(X, u), add(mul(Y, v), mul(z, t))));
  b.loft('bag', leather, [[inBag(-1, -1, 0), inBag(1, -1, 0), inBag(1, 1, 0), inBag(-1, 1, 0)], [inBag(-1.05, -1.05, 3.4), inBag(1.05, -1.05, 3.4), inBag(1.05, 1.05, 3.4), inBag(-1.05, 1.05, 3.4)], [inBag(-0.9, -0.9, 5.6), inBag(0.9, -0.9, 5.6), inBag(0.9, 0.9, 5.6), inBag(-0.9, 0.9, 5.6)]], { cap: [true, !searched] });
  if (searched) {
    b.quad('inside', hollow, inBag(-0.88, -0.88, 5), inBag(0.88, -0.88, 5), inBag(0.88, 0.88, 5), inBag(-0.88, 0.88, 5));
    // (its flap thrown back, its lining up)
    b.quad('flap', lining, inBag(-0.95, -0.9, 5.6), inBag(0.95, -0.9, 5.6), inBag(1.05, -2.1, 8.8), inBag(-1.05, -2.1, 8.8), 0.06);
    b.quad('flap', leather, inBag(-1.05, -2.1, 8.8), inBag(1.05, -2.1, 8.8), inBag(0.9, -2.5, 7.4), inBag(-0.9, -2.5, 7.4), 0.06);
  } else {
    b.quad('flap', leather, inBag(-1.08, -1.05, 6.2), inBag(1.08, -1.05, 6.2), inBag(1.14, 0.7, 6.5), inBag(-1.14, 0.7, 6.5), 0.12);
    b.quad('flap', leather, inBag(-1.14, 0.7, 6.5), inBag(1.14, 0.7, 6.5), inBag(0.7, 1.22, 2.6), inBag(-0.7, 1.22, 2.6), 0.02);
    b.block('buckle', brass, inBag(0, 1.12, 3.9), mul(norm(X), 1.5), mul(norm(Y), 0.7), mul(z, 1.3));
  }
  b.loft('strap', leather, along(q.strap.map((p) => ({ p, x: 0.7, y: 1.3 })), [0, 0, 1], 4, 45), {});
  if (!searched) {
    const f = add(q.arm[2], mul(norm(sub(q.arm[2], q.arm[1])), 9));
    b.glows.push({ a: [f[0] - 3, f[1] + 2, 1], b: [f[0] + 1, f[1], 1], r: 9, k: 1.1 });
  }
  return finish(b, q.w, q.h, q.ax, q.ay, (o) => {
    // HIS LAST WORD, half drawn: the strokes he got to, cyan, and nothing after them (searched: only their scratches in the stone)
    const put = (x: number, y: number, c: string): void => { o.set(Math.round(x), Math.round(y), c); };
    for (const line of q.word) for (let i = 0; i + 1 < line.length; i++) {
      const [x0, y0] = line[i], [x1, y1] = line[i + 1], n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2);
      for (let k = 0; k <= n; k++) {
        const x = q.ax + x0 + ((x1 - x0) * k) / n, y = q.ay + y0 + ((y1 - y0) * k) / n;
        if (searched) { put(x, y, '#2a2546'); continue; }
        for (const [a, c] of [[-2, 0], [2, 0], [0, -1], [0, 2], [-1, -1], [2, 1], [-1, 1], [1, 2]]) { const X0 = Math.round(x) + a, Y0 = Math.round(y) + c; mist(o, X0, Y0, [30, 168, 192, 110]); }
      }
    }
    if (!searched) for (const line of q.word) for (let i = 0; i + 1 < line.length; i++) {
      const [x0, y0] = line[i], [x1, y1] = line[i + 1], n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2);
      for (let k = 0; k <= n; k++) { const x = q.ax + x0 + ((x1 - x0) * k) / n, y = q.ay + y0 + ((y1 - y0) * k) / n; put(x, y + 1, '#1ea8c0'); put(x + 1, y, '#48d4e0'); }
      for (let k = 0; k <= n; k++) put(q.ax + x0 + ((x1 - x0) * k) / n, q.ay + y0 + ((y1 - y0) * k) / n, '#e8ffff');
    }
  });
}
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 9): [number, number][] => Array.from({ length: n }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55]; });
/** THE FIRST: on his side, his back to the wall he came along, his cheek on his arm, the arm stretched out along the floor, his legs drawn up a little. */
const ON_HIS_SIDE: Man = {
  head: [-24, 2, 7.6], face: [-0.3, 0.86, 0.36], crown: [-0.93, -0.2, 0.05], neck: [-17, 0, 7.6], chest: [-8, -1, 8.4], belly: [3, 0, 7.4], hip: [13, -1, 8], back: [0, -1, 0],
  arm: [[-13, 5, 4.6], [-28, 14, 3.6], [-41, 19, 2.6]], arm2: [[-10, 3, 15], [2, 13, 9.5], [11, 21, 4.6]],
  leg: [[13, 2, 5], [28, 14, 4.4], [43, 7, 3.6]], leg2: [[14, -1, 11.4], [32, 4, 9], [48, -6, 4]], toe: [48, 13, 2.6], toe2: [54.5, -1, 2.4],
  coat: [
    [[9, -9, 1], [8, -8.4, 9], [8.6, -3, 17.4], [9, 5, 16.4], [9.6, 9.4, 8.6]],
    [[20, -14, 0.8], [20, -11, 8], [21, -4, 18], [21.5, 5, 16.4], [21, 11.4, 9]],
    [[32, -20, 0.6], [33, -15, 4.4], [34, -5, 13.2], [35, 4.4, 13], [31, 12.6, 9.8]],
    [[39, -24, 0.4], [42, -17, 1], [41, -8, 7.4], [43, 1, 9.6], [36, 11.6, 10.4]],
  ],
  bag: [17, 25, 0], bagX: [8.6, -1.6, 0], bagY: [1.4, 6, 0], strap: [[-15, 3, 15], [-6, 9, 15.4], [3, 12, 12.6], [10, 20, 7]],
  word: [arc(-60, 10, 9, 20, 290, 14), arc(-60, 10, 3.6, 200, 20, 6)], w: 150, h: 76, ax: 74, ay: 42,
};
/** THE SECOND: on his back, his head to the other side and fallen toward us, a knee still up, his arm flung out over the floor. */
const ON_HIS_BACK: Man = {
  head: [27, 7, 6.6], face: [-0.3, 0.72, 0.62], crown: [0.9, 0.3, 0.06], neck: [19.6, 4, 7], chest: [10, 1, 8.6], belly: [-2, 0, 7.6], hip: [-12, 0, 7.4], back: [0, 0, -1],
  arm: [[15, 10, 6.6], [27, 22, 3.6], [40, 27, 2.6]], arm2: [[12, -7, 8.6], [2, -8, 14.6], [-4, 3, 15]],
  leg: [[-13, 4, 7], [-25, 9, 21], [-36, 12, 5]], leg2: [[-13, -4, 7], [-30, -9, 5], [-46, -13, 4.4]], toe: [-42.5, 17, 2.6], toe2: [-51, -11, 9],
  coat: [
    [[-7, 13, 2], [-8, 9.4, 11], [-8, 2, 15.6], [-8, -7, 14], [-7, -12, 2]],
    [[-17, 20, 0.6], [-18, 12, 5], [-19, 3, 12.6], [-20, -8, 11], [-17, -17, 0.8]],
    [[-27, 25, 0.4], [-28, 14, 1], [-29, 3, 3], [-31, -8, 9.6], [-27, -22, 0.6]],
    [[-33, 26, 0.3], [-37, 17, 0.5], [-35, 4, 0.8], [-41, -8, 7], [-36, -26, 0.4]],
  ],
  bag: [-1, 25, 0], bagX: [8.4, 1.4, 0], bagY: [-1.2, 6, 0], strap: [[18, -4, 14], [10, 5, 17], [3, 12, 12], [0, 20, 7]],
  word: [arc(60, 14, 9, 160, -110, 14), arc(60, 14, 3.6, -20, 160, 6)], w: 150, h: 80, ax: 66, ay: 42,
};
export const fallen = (which: 0 | 1, searched: boolean): Thing => man(which ? ON_HIS_BACK : ON_HIS_SIDE, searched);

// ---- gold ----
const GOLD = ramp7('#2c1230', '#5e2a2c', '#96562a', '#cc8a2c', '#eeb83c', '#ffe07a', '#fffbdc');
const seeded = (s: number) => () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; };
/** A coin: a flat piece with an edge, lying as `n` says. */
function coin(b: Solid7, m: number, name: string, c: V3, n: V3, r: number, t: number): void {
  const N = norm(n), x = norm(cross(N, [0.3, 1, 0.1])), y = cross(N, x);
  b.loft(name, m, [ring(c, mul(x, r), mul(y, r), 9), ring(add(c, mul(N, t)), mul(x, r), mul(y, r), 9)], { cap: [true, true] });
}
/** GOLD: 0 a few coins fallen as they fell, 1 a small stack that has slid, 2 a heap out of a torn purse. */
export function gold(size: 0 | 1 | 2): Thing {
  const b = new Solid7(), m = b.stuff({ ramp: GOLD, gain: 1.35, lift: 0.05, gloss: 0.93, shine: 1, whole: 2 }), sack = b.stuff(cloth(LEATHER));
  const R = seeded(77 + size * 13), r = 4.3, t = 1.5;
  let k = 0;
  const put = (x: number, y: number, z: number, lean: number, way: number): void => coin(b, m, `c${k++}`, [x, y, z], [Math.cos(way) * lean, Math.sin(way) * lean, 1], r, t);
  const stack = (x: number, y: number, n: number, slide: number, way: number): void => { for (let i = 0; i < n; i++) put(x + Math.cos(way) * slide * i * i * 0.12 + (R() - 0.5) * 0.9, y + Math.sin(way) * slide * i * i * 0.12 + (R() - 0.5) * 0.9, i * (t + 0.12), 0.05, R() * 6); };
  if (size === 0) {
    put(-4, 1, 0, 0, 0); put(5, 3, 0, 0, 0); put(0.6, -3, 0.9, 0.42, 2.2); put(7, -5, 0, 0.04, 1);
  } else if (size === 1) {
    stack(-5, -2, 5, 0.5, 2.4); stack(4, 1, 3, 0.9, 0.4); put(12, 5, 0, 0, 0); put(-1, 9, 0, 0, 0); put(8.5, 6.5, 1, 0.5, 3.4); put(-12.6, 5, 0, 0, 0); put(0.6, 4.4, 2, 0.8, 1.3);
  } else {
    stack(-9, -6, 6, 0.4, 2.9); stack(1, -7, 8, 0.35, 5); stack(9, -3, 5, 0.6, 0.2); stack(-3, 1, 5, 0.5, 1.6); stack(5, 5, 3, 0.8, 0.8);
    for (const [x, y, z, l, w] of [[-14, 4, 0, 0, 0], [-9, 9, 0, 0, 0], [16, 6, 0, 0, 0], [18, -4, 0, 0.1, 1], [11, 11, 0, 0, 0], [1, 12.5, 0, 0, 0], [-5, 7, 1.6, 0.7, 1.8], [12, 5, 1.4, 0.6, 0.7], [-13, -1, 2, 0.8, 3], [3, 0.8, 8, 0.5, 1]] as const) put(x, y, z, l, w);
    // (the purse it came out of, slumped behind)
    b.loft('sack', sack, along([[17, -13, 0], [16, -12, 5], [15, -11, 9.6], [13.4, -9.4, 12], [12, -8, 14.6]].map((p, i) => ({ p: p as unknown as V3, x: [8.4, 8.8, 6, 2.6, 4][i], y: [8.4, 9, 6, 2.6, 4][i] })), [0, 1, 0], 7), { cap: [true, true] });
  }
  const [w, h, ax, ay] = [[30, 20, 13, 12], [44, 30, 20, 19], [62, 40, 26, 26]][size];
  return finish(b, w, h, ax, ay, undefined, 0.8);
}
// ---- the drop of life ----
const LIFE = ramp7('#24041a', '#420820', '#680c26', '#90142c', '#b02032', '#ca343c', '#f4b4a4');
/** THE DROP OF LIFE: a heavy drop of blood, deep red, its belly round, its tip short, one small light high on its left; it hangs over its own red shade and
 * bobs slowly. `f` 0 to 3: low, rising, high, falling. */
export function life(f: number): Thing {
  const b = new Solid7(), up = [0, 1.6, 3.2, 1.6][f], m = b.stuff({ ramp: LIFE, gain: 1.05, lift: 0.02, whole: 5, steps: [1, 1, 2, 3, 4, 5, 5] });
  const at = (z: number, r: number, x = 0): { p: V3; x: number; y: number } => ({ p: [x, 0, 3 + up + z], x: r, y: r });
  b.loft('drop', m, along([at(0, 1.4), at(1.4, 5.6), at(4.4, 8.6), at(8.6, 9.6), at(12.6, 8.4), at(16, 5.4, 0.2), at(18.6, 2.6, 0.7), at(21, 0.5, 1.5)], [1, 0.3, 0], 10, 12), { cap: [true, true] });
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 2]]) b.dot([-3.6, 6.4, 14 + up], m, 6, 'drop', dx, dy, 9);
  return finish(b, 36, 46, 17, 38, (o) => {
    for (let y = 0; y < 46; y++) for (let x = 0; x < 36; x++) {
      const e = Math.hypot((x + 0.5 - 17.5) / (12 - up * 0.7), (y + 0.5 - 39) / (5.4 - up * 0.3));
      if (e < 0.6) mist(o, x, y, [120, 14, 36, 150]); else if (e < 1) mist(o, x, y, [96, 10, 36, 90]);
    }
  }, 0, false);
}
// ---- spikes out of the floor ----
/** A SPIKE `k` of 7 steps up: forged iron, four-sided, broad at the foot, in the floor's own light (`own`: its paving's nine tones). */
export function spike(k: number, own: readonly RGB[]): Thing {
  const w = 15, h = 38, d = new Uint8ClampedArray(w * h * 4), high = Math.round(5 + k * 4.6), ax = 7, ay = 34, iron = ramp7('#141430', '#2c2e54', '#4c5078', '#767c9c', '#a6acbe', '#d6d8dc', '#ffffff');
  const mix = (i: number, t: number, k = 0.45): RGB => [0, 1, 2].map((n) => iron[i][n] * (1 - k) + own[t][n] * k) as unknown as RGB;
  const put = (x: number, y: number, c: readonly number[], a = 255): void => { if (x >= 0 && y >= 0 && x < w && y < h) d.set([c[0], c[1], c[2], a], (y * w + x) * 4); };
  for (let i = 0; i < high; i++) {
    const t = i / high, half = Math.max(0.5, 5.8 * (1 - t) ** 0.95 * (0.55 + 0.45 * Math.min(1, high / 26))), y = ay - i;
    for (let x = Math.ceil(ax - half); x <= Math.floor(ax + half); x++) put(x, y + (i < 1 ? 0 : 0), x < ax ? mix(t > 0.75 ? 6 : 5, 7, 0.75 - 0.6 * t) : x === ax ? mix(4, 6, 0.75 - 0.6 * t) : mix(t < 0.25 ? 1 : 2, 2, 0.75 - 0.4 * t));
    put(Math.floor(ax + half) + 1, y, [12, 10, 30]);
  }
  // (its foot, rounded into the hole, and the shadow it throws)
  for (let x = -3; x <= 3; x++) put(ax + x, ay + 1, x < 0 ? mix(3, 4) : mix(1, 1));
  for (let i = 1; i < high * 0.32 && i < 8; i++) put(ax + 4 + i, ay + 1 - (i >> 2), SHADE, 120);
  return { w, h, ax, ay, d };
}
/** THE HOLES a tile's nine spikes come out of: cut into the floor as it lies there, which is seen between them (`warn`: a glint of iron in each). */
export function holes(warn: boolean, own: readonly RGB[]): Thing {
  const w = 64, h = 34, d = new Uint8ClampedArray(w * h * 4), ax = 32, ay = 16;
  const put = (x: number, y: number, c: readonly number[], a = 255): void => { if (x >= 0 && y >= 0 && x < w && y < h) d.set([c[0], c[1], c[2], a], (y * w + x) * 4); };
  // (a plate of the floor's own stone, a tone darker, its edge cut)
  for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) { const e = Math.abs(x + 0.5 - 32) / 32 + Math.abs(y + 0.5 - 16) / 16; if (e < 0.97) put(x, y, e > 0.9 ? (y < 16 ? own[1] : own[6]) : own[0], e > 0.9 ? 190 : 70); }
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const X = ax + ((a - b) * 32) / 3, Y = ay + ((a + b) * 16) / 3;
    for (let y = -4; y <= 4; y++) for (let x = -7; x <= 7; x++) {
      const e = Math.hypot((x + 0.2) / 6.2, (y + 0.2) / 3.3);
      if (e < 0.8) put(Math.round(X) + x, Math.round(Y) + y, [10, 8, 24]); else if (e < 1.08) put(Math.round(X) + x, Math.round(Y) + y, y > 0 ? own[7] : own[1]);
    }
    if (warn) { for (let i = -2; i <= 1; i++) put(Math.round(X) + i, Math.round(Y), [214, 216, 220]); put(Math.round(X) - 1, Math.round(Y) - 1, [255, 255, 255]); put(Math.round(X), Math.round(Y) - 1, [255, 255, 255]); }
  }
  return { w, h, ax, ay, d };
}
/** A dart's plate: a slab of the floor's own stone a finger proud, or trodden in. */
export function plate(down: boolean, own: readonly RGB[]): Thing {
  const w = 64, h = 36, d = new Uint8ClampedArray(w * h * 4), lift = down ? 0 : 3;
  for (let y = 0; y < 36; y++) for (let x = 0; x < 64; x++) {
    const X = Math.abs(x + 0.5 - 32) / 32, top = X + Math.abs(y + 0.5 - 18 + lift) / 16, low = X + Math.abs(y + 0.5 - 18) / 16; let c: readonly number[] | null = null;
    if (top < 0.8) c = top > 0.72 ? (down ? own[y < 18 ? 1 : 6] : own[y < 18 - lift ? 7 : 5]) : own[down ? 3 : 5]; else if (low < 0.8) c = x < 32 ? own[3] : own[1]; else if (low < 0.92) c = own[1];
    if (c) d.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
  }
  return { w, h, ax: 32, ay: 18, d };
}

// ---- the songbird's pieces ----
/** Its KEY: a winding key of brass, two broad ears, a square stem, standing on its edge against a stone chip of its own; its SPRING: a coil of blued steel sprung open. */
export function birdPiece(which: 'key' | 'spring'): Thing {
  const b = new Solid7(), brass = b.stuff({ ramp: GOLD, gain: 1.4, lift: 0.04, gloss: 0.92, shine: 1, whole: 2 }), steel = b.stuff({ ramp: ramp7('#121434', '#222a5a', '#3a4c86', '#5c7cb0', '#8cb0d0', '#c6e0ea', '#ffffff'), gain: 1.4, lift: 0.06, gloss: 0.9, shine: 1 });
  if (which === 'key') {
    const o: V3 = [0, 0, 6], x = norm([0.92, 0.3, 0.26] as V3), y = norm([-0.3, 0.3, 0.9] as V3), z = norm(cross(x, y)), at = (u: number, v: number, w = 0): V3 => add(o, add(mul(x, u), add(mul(y, v), mul(z, w))));
    for (const s of [-1, 1]) {
      // (an ear: a flat ring, its hole seen through)
      const n = 10, ringOf = (r: number, w: number): V3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return at(-6 + Math.cos(a) * r * 0.95, s * 5.4 + Math.sin(a) * r, w); });
      b.loft(`ear${s}`, brass, [ringOf(2.1, -1.1), ringOf(5.2, -1.1), ringOf(5.2, 1.1), ringOf(2.1, 1.1), ringOf(2.1, -1.1)]);
    }
    b.block('hub', brass, at(-3.6, 0), mul(x, 2.6), mul(y, 2.2), mul(z, 1.6));
    b.block('stem', brass, at(4.6, 0), mul(x, 7), mul(y, 1.3), mul(z, 1.3));
    b.block('bit', brass, at(10.2, 0), mul(x, 1.7), mul(y, 2.1), mul(z, 2.1));
  } else {
    const turns = 3.2, n = 40, ps = Array.from({ length: n + 1 }, (_, i) => { const k = i / n, a = k * turns * Math.PI * 2, r = 6.6 - 1.6 * k; return { p: [-9 + 19 * k + Math.cos(a) * 0.6, Math.sin(a) * r, 7.4 + Math.cos(a) * r] as V3, x: 1.25, y: 1.25 }; });
    b.loft('coil', steel, along(ps, [1, 0, 0], 5), { cap: [true, true] });
    b.loft('end', steel, along([{ p: ps[n].p, x: 1.2, y: 1.2 }, { p: add(ps[n].p, [6, 3, 3]), x: 1.1, y: 1.1 }, { p: add(ps[n].p, [9, 4, 0]), x: 0.8, y: 0.8 }], [0, 0, 1], 5), { cap: [true, true] });
  }
  for (const t of b.tris) (t as { p: readonly [V3, V3, V3] }).p = t.p.map((q) => mul(q, 1.6)) as unknown as [V3, V3, V3];
  return finish(b, 64, 50, 30, 35);
}
