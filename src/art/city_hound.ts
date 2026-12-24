// THE CITY'S SECOND HALF ANEW, THE MUTE HOUND: the watch's own dog. Behind CITY_TWO_ANEW, off (godot/scripts/city_two.gd). What it is is as it was
// (art/hounds.ts: gagged, so that it makes no sound; fast, in packs at the watch's heels; it crouches, trembles and pounces). NEW FROM THE OUTLINE UP:
// no lean brindled dog but a mastiff: a chest like a barrel, shoulders higher than its rump, a block of a head carried low before them, a collar of
// iron spikes, and the red cloth of all the Hushed wound round its muzzle, its two ends flying behind its jaw. Built and lit as art/city_beasts.ts.
import { D, bend, clamp01, dot3, hash, lerp3, reach, seg } from './desert_kit';
import type { Canvas } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light } from './cult_light';
import { begin } from './cult_anew';
import { hushOut } from './city_folk';
import { CT } from './city_two';
import type { BeastDrawn } from './city_beasts';

export const HT = {
  coat: ['#0e0c26', '#1e1a3e', '#352e56', '#544a6c', '#7c6e80', '#a89a9a', '#dcd2c6'],
  coatRed: ['#140a22', '#2a1230', '#4c203c', '#743a44', '#9c5c50', '#c48a68', '#ecc69c'],
  coatPale: ['#141232', '#2a2850', '#4c4a72', '#747090', '#9c98a8', '#c6c0c2', '#f0eae0'],
  under: ['#1c1230', '#38243e', '#5e4250', '#8a6660', '#b08c74', '#d2b494', '#f2dcb8'],
} as const;
export const HOUND_COLOURS: readonly Partial<Record<'coat', 'coatRed' | 'coatPale'>>[] = [{}, { coat: 'coatRed' }, { coat: 'coatPale' }];
export const HOUND_CANVAS: Canvas = { w: 260, h: 200, ax: 130, ay: 130 };
export const HOUND_SIZE = 1.08;
export interface HoundPose {
  /** All of it moved; pitched (its breast down: more than 0), rolled about its length, turned. */
  at: V3; lean: number; roll: number; yaw: number;
  /** Its back arched up; its fore part pitched and turned on the hind; its neck (down: more than 0), its head on it, both turned. */
  arch: number; fore: number; twist: number; neck: number; head: number; look: number;
  /** Its feet: fore left, fore right, hind left, hind right. */
  feet: readonly [V3, V3, V3, V3];
  tail: V3;
  eyes: number;
  /** The cloth: 1 bound, 0 slipped to the neck. Its jaws. Its hackles. The cloth's ends, whither they fly. */
  gag: number; gape: number; bristle: number; fly: V3;
  hush: number; flick: number; way: readonly [number, number];
  dead: number;
}
export const HOUND_FEET: readonly [V3, V3, V3, V3] = [[13, 6.2, 1.6], [10, -6.2, 1.6], [-13, 5.6, 1.6], [-17, -5.6, 1.6]];
export const HOUND_REST: HoundPose = {
  at: [0, 0, 0], lean: 0, roll: 0, yaw: 0, arch: 0, fore: 0, twist: 0, neck: 0, head: 0, look: 0, feet: HOUND_FEET, tail: [-12, 2, -5], eyes: 1, gag: 1, gape: 0, bristle: 0.4, fly: [-6, 0, -4], hush: 0, flick: 0, way: [-0.2, -1], dead: 0,
};
/** Its parts at a pose: the hind of it, the fore, the neck, the head. */
export function houndParts(Q: HoundPose) {
  const body = seg([0, 0, 18], Q.lean, Q.roll, Q.yaw, Q.at);
  const fore = seg([-2, 0, 19], Q.fore, 0, Q.twist, [0, 0, 0], body);
  const neck = seg([13, 0, 23], Q.neck, 0, Q.look * 0.45, [0, 0, 0], fore);
  const head = seg([20, 0, 26], Q.head, 0, Q.look * 0.55, [0, 0, 0], neck);
  return { body, fore, neck, head };
}
export function paintHound(yaw: number, Q0: HoundPose, C: Canvas = HOUND_CANVAS): BeastDrawn {
  const { fig: g, stuff, of } = begin(yaw);
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  const Q: HoundPose = Q0.dead < 0.5 && dot3(g.F, own) > 0 ? { ...Q0, look: Q0.look + (dot3(g.L, own) > 0 ? 16 : -16) } : Q0;
  const { body, fore, neck, head } = houndParts(Q);
  // (its coat is dry and short: broad bars of a darker tone down its ribs, nothing finer)
  const coat = of({ tones: HT.coat, hollow: 0.24, at: (p) => { const q = body.back([dot3(p, g.F), dot3(p, g.L), p[2]]); const b = Math.sin(q[0] * 0.95 + 0.5 * Math.sin(q[2] * 0.5) + 1); return { d: b > 0.55 && q[2] > 11 && q[0] < 11 ? -1.1 : 0 }; } });
  const hide = of({ tones: HT.coat, hollow: 0.2, least: 0.2 });
  const under = of({ tones: HT.under, hollow: 0.2, least: 0.2 });
  const gag = of({ tones: CT.gag, least: 0.46, hollow: 0.1, at: (p) => ({ d: Math.sin(p[2] * 2.2 + p[0]) > 0.5 ? -0.9 : 0 }) });
  const iron = of({ tones: CT.iron, shine: 0.5, least: 0.5 });
  const leather = of({ tones: CT.leather, shine: 0.2 });
  const maw = of({ tones: CT.black }), tooth = of({ tones: CT.bone, least: 0.6 });
  const a = Q.arch;
  // ITS TRUNK: the barrel of the chest, the withers over it the highest of it, tucked up at the loin, two hard haunches
  g.ell(coat, 'body', [8.6, 0, 18.4], [8.6, 7.4, 8.6], 2, undefined, fore);
  g.ell(coat, 'body', [7.4, 0, 24], [6.4, 6.4, 4.8], 2, undefined, fore);
  g.cone(coat, 'body', body.to([-10, 0, 20 + a * 0.5]), fore.to([5, 0, 20.4 + a]), 5.6, 7.0, 2);
  g.ell(coat, 'body', [-10.4, 0, 19.4 + a * 0.3], [6.6, 6.6, 6.0], 2, undefined, body);
  g.ell(under, 'keel', [13, 0, 14.6], [4.4, 4.6, 5.4], 0.8, undefined, fore);
  for (let i = 0; i < 6; i++) { const x = 12 - i * 3.4, z = 27.4 - i * 0.9 + (i > 2 ? a : 0); const s = i < 4 ? fore : body; g.tri(coat, 'body', s.to([x + 1.8, 0, z]), s.to([x - 1.6, 0, z - 0.6]), s.to([x - 3.6, 0, z + 1 + 3.2 * Q.bristle * (0.7 + 0.5 * hash(i, 2, 8))]), 0.8, 0.8); }
  // ITS NECK, as thick as its head; the collar and its spikes
  g.cone(coat, 'neck', fore.to([11, 0, 22.4]), neck.to([18.4, 0, 25.6]), 6.6, 5.6, 1.6);
  const c0 = neck.to([15.6, 0, 24.4]), cd = norm(sub(neck.to([18.4, 0, 25.6]), fore.to([11, 0, 22.4]))), cl = norm(cross([0, 0, 1], cd), [0, 1, 0]), cu = cross(cd, cl);
  for (let i = 0; i < 12; i++) { const p = (k: number): V3 => { const w = (k / 12) * Math.PI * 2; return add(c0, add(mul(cl, Math.cos(w) * 6.5), mul(cu, Math.sin(w) * 6.6))); }; g.cone(leather, 'collar', p(i), p(i + 1), 1.7, 1.7, 0.2); }
  for (let i = 0; i < 8; i++) { const w = ((i + 0.5) / 8) * Math.PI * 2; const r = add(mul(cl, Math.cos(w)), mul(cu, Math.sin(w))); if (r[2] < -0.75) continue; g.cone(iron, 'spike' + i, add(c0, mul(r, 7.4)), add(c0, mul(r, 13)), 1.6, 0.25, 0); }
  // ITS HEAD: a block, the brow heavy, the cheeks broader than the brow, the muzzle short, deep and bound
  g.ell(hide, 'head', [22.6, 0, 27.4], [5.0, 5.2, 4.8], 1.2, undefined, head);
  for (const s of [1, -1]) {
    g.ell(hide, 'head', [22.8, s * 3.6, 25], [3.6, 2.6, 3.6], 1, undefined, head);
    g.cone(hide, 'head', [26.4, s * 1.2, 30], [25, s * 4.4, 30], 1.5, 1.2, 0.5, undefined, head);
    // (a torn ear, laid out and back)
    const e0 = head.to([20.6, s * 3.6, 31]), e1 = head.to([22.6, s * 5.2, 29.8]), t = add(head.to([17.4, s * 8.4, 33.6]), mul(Q.fly, 0.1));
    g.tri(hide, 'ear' + s, e0, e1, t, 0.9, 0.3); g.tri(under, 'ear' + s, lerp3(e0, e1, 0.6), e1, lerp3(e1, t, 0.8), 1.0, 0.1);
  }
  g.boxOn(hide, 'head', head.to([28.4, 0, 25.6]), head.way([4.4, 0, 0]), head.way([0, 3.5, 0]), head.way([0, 0, 2.9]), 1.8, 1.0);
  g.ell(maw, 'nose', [33, 0, 27.4], [1.2, 1.8, 1.3], 0, undefined, head);
  const jaw = seg([23, 0, 23.4], Q.gape * 34, 0, 0, [0, 0, 0], head);
  g.boxOn(hide, 'jaw', jaw.to([27.4, 0, 22]), jaw.way([4.2, 0, 0]), jaw.way([0, 3.0, 0]), jaw.way([0, 0, 1.4]), 1.2, 0.6);
  if (Q.gape > 0.2) { g.cone(maw, 'maw', head.to([24, 0, 23.4]), lerp3(head.to([31, 0, 23.2]), jaw.to([30, 0, 23]), 0.5), 2.2, 1.8, 0); for (const s of [1, -1]) { g.cone(tooth, 'tooth', head.to([31.4, s * 2, 23.6]), head.to([31.4, s * 2, 20.6]), 0.8, 0.3, 0); g.cone(tooth, 'tooth', jaw.to([30.4, s * 2, 22.8]), jaw.to([30.4, s * 2, 25.4]), 0.7, 0.3, 0); } }
  if (Q.gag > 0.5) {
    // THE CLOTH, three turns of it round both jaws, tied at the nape under the ears
    for (const [x, k] of [[26, 1.06], [28.8, 1], [31, 0.86]] as const) g.boxOn(gag, 'gag', head.to([x, 0, 24.5]), head.way([1.7, 0, 0]), head.way([0, 4.1 * k, 0]), head.way([0, 0, 4.4 * k]), 1.9, 0.4);
    for (const s of [1, -1]) g.rod(gag, 'gagband' + s, [head.to([26, s * 4, 25]), head.to([22, s * 5.9, 26.4]), head.to([17.6, s * 3.4, 29.4])], [1.7, 1.5, 1.2], 0.5);
  } else g.rod(gag, 'gag', [neck.to([20, 0, 18]), neck.to([18.6, 5.6, 21]), neck.to([16.4, 4.6, 28]), neck.to([16, -4.6, 28]), neck.to([18.6, -5.6, 21]), neck.to([20, 0, 18])], [2.1, 1.7, 1.4, 1.4, 1.7, 2.1], 0.5);
  const kn = Q.gag > 0.5 ? head.to([17, 0, 30.4]) : neck.to([15, 0, 30]);
  g.ellOn(gag, 'knot', kn, [1.9, 0, 0], [0, 2, 0], [0, 0, 1.6], 0.4);
  for (const s of [1, -1]) {
    const e = add(kn, add(Q.fly, [s * 0.8, s * 3.4, s > 0 ? 0 : 1.6])), m = add(lerp3(kn, e, 0.5), [0, 0, 1.2]);
    const l = add(e, add(mul(Q.fly, 0.5), [0, s * 1.4, -2.4]));
    g.strip(gag, 'tail' + s, [kn, m, e, l].map((p) => [p[0], p[1], Math.max(0.9, p[2])] as V3), [2.4, 3.2, 3.2, 2.6], [0.2, 0.75, 0.6], 0.55, 1.8);
  }
  // ITS LEGS: the fore ones two posts wide apart with great paws; the hind a haunch, a hock, a long foot
  Q.feet.forEach((f0, i) => {
    const s = i % 2 === 0 ? 1 : -1;
    const paw = (m: number, piece: string, f: V3, w: V3): void => {
      const up = f[2] > 4 || Q.dead > 0.5;
      const fw = body.way([1, 0, 0]);
      const go = up ? norm(add(mul(w, 0.8), mul(fw, 0.6))) : norm([fw[0], fw[1], 0]);
      const sd = norm(cross([0, 0, 1], go), [0, 1, 0]);
      g.ellOn(m, piece, add(f, mul(go, 1.0)), mul(go, 3.3), mul(sd, 2.8), mul(cross(go, sd), 1.7), 0.6);
      for (const o of [-1.7, 0, 1.7]) g.cone(m, piece, add(f, add(mul(go, 2.2), mul(sd, o))), add(f, add(mul(go, 4.0), add(mul(sd, o * 1.15), [0, 0, up ? 0 : -0.4]))), 1.25, 0.95, 0.2);
    };
    if (i < 2) {
      const top = fore.to([10.6, s * 6.2, 17.6]);
      const f = reach(top, f0, 19.6), k = bend(top, f, 9.8, 10, [-0.8, s * 0.35, 0.1]);
      g.cone(coat, 'fl' + i, top, k, 4.4, 2.9, 1); g.cone(hide, 'fl' + i, k, f, 2.8, 2.1, 0.8);
      paw(under, 'fp' + i, f, norm(sub(f, k), [0, 0, -1]));
    } else {
      const top = body.to([-10.4, s * 5, 18.4]);
      const f = reach(top, f0, 21), hock = add(f, [-3.4, 0, 6.4]);
      const kn2 = bend(top, reach(top, hock, 17), 9, 8.6, [1, s * 0.4, 0.2]);
      g.cone(coat, 'hl' + i, top, kn2, 5.2, 3.2, 1); g.cone(coat, 'hl' + i, kn2, hock, 2.9, 1.9, 0.8); g.cone(hide, 'hl' + i, hock, f, 1.9, 1.7, 0.5);
      paw(under, 'hp' + i, f, norm(sub(f, hock), [0, 0, -1]));
    }
  });
  const root = body.to([-16, 0, 21.4]), t1 = add(root, add(mul(body.way([-1, 0, 0]), 3.4), mul(Q.tail, 0.3))), t2 = add(root, Q.tail);
  g.rod(coat, 'tail', [root, t1, t2].map((p) => [p[0], p[1], Math.max(1, p[2])] as V3), [2.3, 1.8, 0.8], 0.8);
  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: Q.dead < 0.5, size: HOUND_SIZE });
  const eyes: [number, number][] = [];
  for (const s of [1, -1]) {
    const nn = head.way(norm([0.8, s * 0.55, 0.3]));
    if (dot3(own, add(add(mul(g.F, nn[0]), mul(g.L, nn[1])), [0, 0, nn[2]])) < 0.04) continue;
    const p = g.W(head.to([27, s * 2.9, 28.2])), q = lit.at(p);
    if (Q.eyes > 0.3) { lay(lit, p, Q.eyes > 1.4 ? ['kkkk', 'kpwk', 'kppk'] : ['kkk', 'kpw'], { k: '#150a20', p: Q.dead > 0.5 ? '#5a4460' : '#ff4f8a', w: Q.dead > 0.5 ? '#8a7a88' : '#ffe2ea' }, 3); if (Q.dead < 0.5) eyes.push([q[0], q[1]]); } else lay(lit, p, ['kkk'], { k: '#150a20' }, 3);
  }
  if (Q.hush > 0.05) { const m = lit.at(g.W(head.to([32, 0, 24]))); hushOut(lit, m[0], m[1], m[2] + 5, Q.hush, Q.way, Q.flick, 3); }
  void clamp01;
  return { px: lit.px, lit, eyes };
}
