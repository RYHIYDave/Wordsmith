// THE SNOW'S SMALL ONES. THE HALF-THAWED: a man to the belt, a block of ice below, who slides like a curling stone. THE CROSSBOWMAN: the
// army's own, behind a bow of iron wider than he is tall, whose bolts stay standing in the snow.
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Fig, hash, seg } from './snow_kit';
import type { Canvas } from './snow_kit';
import { BRASS, COAT, HIDE, WOOD, buildMan, iced } from './snow_army';
import type { ManLook, Shot } from './snow_army';
import { bolt, clearIce, drip, end, ghostsOf, glass, iceOf, spear } from './snowfolk_kit';
import type { State } from './snowfolk_kit';

export const FOLK_CANVAS: Canvas = { w: 340, h: 280, ax: 170, ay: 205 };

const HALF: Readonly<Record<State, Partial<ManLook>>> = {
  // (caught as he ran, his sword just up)
  ice: { hips: [8, 0, 6], chest: [12, 0, 16], head: [-18, 0, -14], handR: [4, -17, 60], arm: [0.5, -0.35, 0.8], handL: [13, 13, 40], gripL: [0.42, 0.24, 0.88], shout: 1 },
  // (punting himself round: both his shoulders in it, his weight on the pole)
  awake: { hips: [10, 6, 14], chest: [16, 8, 34], head: [-14, 0, -40], handR: [-2, -22, 58], arm: [-0.3, -0.62, 0.72], handL: [11, 19, 41], gripL: [-0.42, -0.1, 0.9], shout: 1 },
  // (the slide: lying out over the ice as far as his back goes, the sword at the end of his arm, the pole trailing)
  blow: { hips: [14, -14, -8], chest: [16, -16, -26], head: [-24, 12, 20], handR: [4, -31, 40], arm: [0.12, -0.98, 0.16], handL: [-9, 15, 36], gripL: [0.8, 0.02, 0.6], elbowL: [-0.6, 0.8, 0.2], shout: 1 },
};
/** `yaw` is the way his belly points: as he spins, it turns. */
export function halfThawed(yaw: number, st: State, seed = 4, coat: keyof typeof COAT = 'red', crackd = 0, C: Canvas = FOLK_CANVAS): Shot {
  const g = new Fig(yaw);
  const ice = iceOf(st);
  const P = HALF[st];
  const b = buildMan(g, { kind: 'officer', hat: 'helm', seed, coat, ice, eyes: st === 'ice' ? 'shut' : 'awake', girth: 1.12, hip: [0, 0, 1], footR: [-12, -4, 5], footL: [11, 4, 5], toeR: 40, wind: [-0.12, 0.1, 0.06], ...P }, [0, 0, [0, 0, 1.5]]);
  g.whole = seg([0, 0, 0], 0, 0, 0);
  const inIt = ghostsOf(g, b.J, COAT[coat], HIDE, 8);
  // THE BLOCK: broken out of the ground with him in it: slabs at angles, a skirt of clear ice under, polished by the going
  const M = glass(g, inIt, seed, { crackd, snow: st === 'blow' ? 0.35 : 1 });
  for (const [f, l, u, x, y, z, tw, le] of [[0, 0, 12.5, 15.5, 13, 11.5, 8, 0], [8, -5, 11, 11, 10.5, 10.5, 38, 6], [-9, 4, 13, 11, 11, 12, -28, -7], [3, 9, 10, 12, 8.5, 9.5, 62, 0], [-5, -9, 11.5, 10, 8.5, 10.5, 20, 8], [-3, 3, 21, 9.5, 9, 7, 45, -10]] as const) {
    const s = seg([f, l, u], le, -le * 0.7, tw);
    g.box(M, 'block', [f, l, u], [x, y, z], 1.6, 0.5, undefined, s);
  }
  g.ell(M, 'block', [0, 0, 2.6], [22, 20, 2.8], 1.6);
  // (it climbs his coat on one side)
  for (let i = 0; i < 6; i++) g.ell(M, 'climb', [-5 + hash(i, 1, seed) * 8, (st === 'ice' ? 9 : 10) - i * 1.1, 25 + i * 2.3], [4.6 - i * 0.4, 3.4, 4], 1.6, undefined, b.J.hips);
  // (the pole: its butt in the snow, whichever way he leans on it)
  const pole = spear(g, b.J.arm.L.fist, P.gripL!, Math.min(64, b.J.arm.L.fist[2] / norm(P.gripL!)[2] - 0.6), st === 'blow' ? 14 : 20, ice, seed + 3);
  return end(g, C, st !== 'ice', { tip: b.tip, butt: pole.butt });
}

const IRONB: Ramp = ['#1c1a34', '#38385c', '#5e6288', '#9a9cbc', '#dcd4e4'];
/** A GREAT CROSSBOW: the trigger hand at `R`, along `way`; `up` its upper side; `span` 1 drawn, 0 loose; its bow's own width. */
function greatBow(g: Fig, R: V3, way: V3, up0: V3, span: number, loaded: boolean, ice: number, seed: number): { nose: V3; nut: V3; side: V3; w: V3 } {
  const w = norm(way), side = norm(cross(up0, w)), up = norm(cross(w, side));
  const M = (r: Ramp, crust = 1): number => g.sc.mat({ ramp: r, paint: iced(r, ice, seed, undefined, crust), crease: 0.2 });
  const at = (a: number, s = 0, u = 0): V3 => add(add(R, mul(w, a)), add(mul(side, s), mul(up, u + 2.4)));
  const wood = M(WOOD), iron = M(IRONB, 0.8), brass = M(BRASS), red = M(COAT.red);
  g.boxOn(wood, 'stock', at(8), mul(w, 25), mul(side, 2.1), mul(up, 2.3), 0.9);
  g.boxOn(wood, 'butt', at(-15, 0, -1.8), mul(w, 4), mul(side, 2.1), mul(up, 4.2), 1.2, 1.2);
  g.boxOn(brass, 'nut', at(3, 0, 2.4), mul(w, 2), mul(side, 2.5), mul(up, 1.3), 0.6);
  // (its bow of iron, bound to the stock with red cord; drawn, it bends back)
  const tips: V3[] = [];
  for (const s of [1, -1]) {
    const pts = [0, 0.2, 0.42, 0.64, 0.84, 1].map((t) => at(31 - (3.5 + span * 13) * t * t + (t > 0.95 ? 2.5 : 0), s * t * (37 - span * 4), 0.4));
    g.rod(iron, 'bow' + s, pts, [3.2, 3.0, 2.7, 2.3, 1.9, 1.1], 0.6);
    tips.push(pts[5]);
    for (const t of [3, 6]) g.cone(red, 'bind' + s, at(31 - 0.6 * (3.5 + span * 13) * (t / 31) ** 2, s * t, 0.4), at(31 - (3.5 + span * 13) * ((t + 2) / 31) ** 2, s * (t + 2), 0.4), 3.7, 3.6, 0.2);
    if (ice > 0.3) for (let i = 1; i < 5; i++) drip(g, clearIce(g), pts[i], 3 + hash(seed, i, s + 3) * 8, 1);
  }
  const nut = at(span > 0.5 ? 4 : 26 - 0, 0, 1.8);
  const cord = g.sc.mat({ ramp: ['#5a4660', '#947a84', '#ccb0a4', '#f0dcc4', '#fff4e2'], crease: 0 });
  for (const t of tips) g.cone(cord, 'cord', t, nut, 0.6, 0.6, 0.05);
  // (the stirrup)
  const ring = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return at(33 + Math.sin(a) * 8, Math.cos(a) * 4.6, 0); });
  g.rod(iron, 'stirrup', ring, ring.map(() => 1.2), 0.3);
  if (loaded) bolt(g, at(4, 0, 3), w, ice, seed + 1);
  return { nose: at(33), nut, side, w };
}
const BOWMAN: Readonly<Record<State, Partial<ManLook>>> = {
  // (caught as he drew it: his foot in the stirrup, all of his back in the string)
  ice: { hip: [-5, 0, -5], hips: [26, 0, 0], chest: [30, 0, 0], head: [-42, 0, 0], handR: [9, -7, 27], handL: [9, 7, 27], gripL: [0, 1, 0], arm: [0, 1, 0], footR: [-14, -6, 2.6], footL: [13, 2, 4], shout: 0.8, elbowR: [-0.7, -0.8, 0.2], elbowL: [-0.7, 0.8, 0.2] },
  awake: { hip: [0, 0, -4], hips: [4, 0, -24], chest: [6, 0, -14], head: [4, 14, 30], handR: [5, -8, 44], arm: [1, 0.06, 0.02], handL: [21, 1.5, 44], gripL: [0.3, 1, 0], footR: [-14, -7, 2.6], footL: [13, 5, 2.6], outR: -50, shout: 0.2, elbowR: [-0.5, -0.9, -0.1], elbowL: [0, 0.3, -1] },
  // (it kicks like a horse: he is thrown back on his heel, the bow up over him)
  blow: { hip: [-7, 0, -5], hips: [-14, 0, -20], chest: [-20, 0, -14], head: [14, 8, 30], handR: [-6, -11, 48], arm: [0.86, 0.05, 0.5], handL: [9, 1.5, 58], gripL: [0.3, 1, 0], footR: [-19, -7, 2.6], footL: [15, 6, 9], toeL: -26, outR: -50, shout: 1, elbowR: [-0.5, -0.9, -0.1], elbowL: [0, 0.4, -1] },
};
export function crossbowman(yaw: number, st: State, seed = 6, coat: keyof typeof COAT = 'gold', C: Canvas = FOLK_CANVAS): Shot & { nose: V3 } {
  const g = new Fig(yaw);
  const ice = iceOf(st);
  const P = BOWMAN[st];
  const b = buildMan(g, { kind: 'empty', hat: 'cap', seed, coat, ice, eyes: st === 'ice' ? 'shut' : 'awake', girth: 1.05, ...P }, [0, 0, [0, 0, 0]]);
  const A = b.J.arm;
  const w: V3 = st === 'ice' ? norm([0.12, 0, -1]) : norm(sub(add(A.L.fist, [0, -1.5, 0]), A.R.fist));
  const bow = st === 'ice' ? greatBow(g, add(A.R.fist, [3.5, 7, 9]), w, [-1, 0, 0], 0.62, false, ice, seed) : greatBow(g, A.R.fist, w, [0, 0, 1], st === 'awake' ? 1 : 0, st === 'awake', ice, seed);
  // A FAN OF BOLTS on his back, each as long as his arm
  const M = (r: Ramp): number => g.sc.mat({ ramp: r, paint: iced(r, ice, seed, undefined, 1) });
  g.cone(M(COAT.wine), 'quiv', b.J.chest.to([-9, 6, 27]), b.J.chest.to([-10, -4, 45]), 3.8, 4.8, 0.3);
  g.cone(M(COAT.red), 'quivb', b.J.chest.to([-10, -3, 43]), b.J.chest.to([-10, -4, 45.6]), 5.2, 5.2, 0.3);
  for (let i = 0; i < 5; i++) { const t = (i - 2) * 0.17, e = b.J.chest.to([-10, -4 + (i - 2) * 1.6, 45]), o = b.J.chest.way(norm([-0.12, Math.sin(t - 0.35), Math.cos(t - 0.35)])); bolt(g, add(e, mul(o, 19 - Math.abs(i - 2) * 2)), mul(o, -1), ice, seed + i, 'qb' + i, 20); }
  return { ...end(g, C, st !== 'ice', { tip: bow.nose, butt: A.R.fist }), nose: bow.nose };
}
