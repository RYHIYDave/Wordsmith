// THE CANNONEER DRAWN ANEW: A BARE JOINTED FIGURE on his bones, as thick as he is, for posing (nothing of it is ever in the game).
import { Solid7, along, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7 } from '../anew_solid';
import { stage } from '../skin';
import { add, cross, lerp3, mul, norm, sub, trunkOf } from '../skeleton';
import type { V3 } from '../skeleton';
import { turnedStage } from '../warrior_up';
import { CF_BUILD, CF_IRON, barrelR, CF_BARREL, gunAt } from './cannoneer_bones';
import type { CfPosed } from './cannoneer_bones';

export const CF_CANVAS = { w: 300, h: 250, ax: 150, ay: 176 };
/** The eight sides: how far he is turned to his left before the one camera (as every hero's: art/warrior_up.ts). `frontL` faces down and to the left, `front` down and to the right. */
export const CF_SPIN = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 } as const;
export type CfSide = keyof typeof CF_SPIN;
export const CF_SIDES = Object.keys(CF_SPIN) as CfSide[];

export function buildDummy(o: CfPosed, kegs = 3): Solid7 {
  const b = new Solid7(), { s, gun } = o, B = CF_BUILD;
  b.deepSeams = true; b.sun = 0.55;
  const stuff = (...c: string[]): number => b.stuff({ ramp: ramp7(...c), gain: 1.3, seam: 0.8 });
  const wood = stuff('#2c2030', '#4a3440', '#75564e', '#a07c5e', '#c8a478', '#e6cc9c', '#fff2d0'), left = stuff('#10283a', '#1a4256', '#2c667a', '#4490a0', '#6cb8c0', '#a0dcdc', '#e0fcf8'), right = stuff('#301028', '#561a38', '#862c44', '#b84a50', '#de7864', '#f6ac8c', '#ffe0c8');
  const iron = stuff('#101428', '#1c2440', '#303c5c', '#4a5a7c', '#6e80a0', '#a0b0c8', '#e8f0f8'), oak = stuff('#241420', '#42242c', '#6c4034', '#986442', '#c08c54', '#deb878', '#fce8b0');
  const egg = (n: string, m: number, c: V3, r: readonly [V3, V3, V3], h: V3): void => b.ball(n, m, c, mul(r[0], h[0]), mul(r[1], h[1]), mul(r[2], h[2]), 6, 10);
  trunkOf(B, s).forEach((t, i) => egg(`trunk${i}`, wood, t.c, t.r, t.h));
  egg('head', wood, s.head, s.face, B.headR);
  b.loft('nose', wood, along([{ p: add(s.head, mul(s.face[0], B.headR[0] - 1)), x: 1.4, y: 1.4 }, { p: add(s.head, mul(s.face[0], B.headR[0] + 2.4)), x: 0.8, y: 0.8 }], [0, 0, 1], 6), { cap: [true, true] });
  b.loft('neck', wood, along([{ p: s.neck, x: 5.6, y: 6.4 }, { p: lerp3(s.neck, s.head, 0.7), x: 4.8, y: 5 }], s.chest[0], 8));
  const limb = (n: string, m: number, a: V3, c: V3, r0: number, r1: number): void => { b.loft(n, m, along([{ p: a, x: r0, y: r0 }, { p: lerp3(a, c, 0.35), x: r0 * 1.02, y: r0 * 1.02 }, { p: c, x: r1, y: r1 }], [0.2, 0.3, 1], 8), { cap: [true, true] }); b.ball(`${n}j`, m, c, [r1, 0, 0], [0, r1, 0], [0, 0, r1], 5, 8); };
  for (const [S, m] of [['L', left], ['R', right]] as const) {
    const j = <K extends string>(k: K): V3 => (s as unknown as Record<string, V3>)[k + S];
    limb(`thigh${S}`, m, j('hip'), j('knee'), B.legR[0], B.legR[1]); limb(`shin${S}`, m, j('knee'), j('ankle'), B.legR[1], B.legR[2]);
    const f = norm(sub(j('toe'), j('heel'))), up: V3 = [0, 0, 1], y = norm(cross(up, f)), mid = lerp3(j('heel'), j('toe'), 0.5);
    b.block(`foot${S}`, m, add(mid, [0, 0, 2.4]), mul(f, 9), mul(y, 4.4), [0, 0, 2.4]);
    b.ball(`sh${S}`, m, j('shoulder'), [B.armR[0], 0, 0], [0, B.armR[0], 0], [0, 0, B.armR[0]], 5, 8);
    limb(`up${S}`, m, j('shoulder'), j('elbow'), B.armR[0], B.armR[1]); limb(`fore${S}`, m, j('elbow'), j('hand'), B.armR[1] + 1, B.armR[2]);
    b.ball(`hand${S}`, m, j('hand'), [5, 0, 0], [0, 5, 0], [0, 0, 5], 4, 7);
  }
  const l = cross(gun.up, gun.u);
  b.loft('gun', iron, CF_IRON.map(([x, r]) => ring(gunAt(gun, x), mul(gun.up, r), mul(l, r), 12)), { cap: [true, true] });
  b.block('sight', iron, gunAt(gun, 40, 0, 8.6), mul(gun.u, 2), mul(l, 1.2), mul(gun.up, 1.6));
  const cask = (n: string, p: V3, u: V3, f: V3, half: number, R: (z: number) => number): void => { const x = norm(sub(f, mul(u, f[0] * u[0] + f[1] * u[1] + f[2] * u[2])), [1, 0, 0]), y = cross(u, x); b.loft(n, oak, [-1, -0.6, 0, 0.6, 1].map((k) => ring(add(p, mul(u, k * half)), mul(x, R(k * half)), mul(y, R(k * half)), 12)), { cap: [true, true] }); };
  if (o.keg) cask('keg', o.keg.p, o.keg.u, o.keg.f ?? [1, 0, 0], CF_BARREL.half, barrelR);
  cfBackKegs(o).slice(0, kegs).forEach((k, i) => cask(`back${i}`, k.p, k.u, s.chest[0], CF_KEG.half, kegR));
  return b;
}
/** A KEG ON HIS BACK: half as high, how thick at its ends and its belly. */
export const CF_KEG = { half: 9.4, end: 5.4, belly: 7.0 };
export const kegR = (z: number): number => CF_KEG.end + (CF_KEG.belly - CF_KEG.end) * Math.cos((Math.min(1, Math.abs(z) / CF_KEG.half) * Math.PI) / 2);
/** WHERE HIS THREE KEGS ARE: two low at his sides and tipped out, one high between them, its head above his shoulders. The third goes first, then the left, then the right. */
export function cfBackKegs(o: CfPosed): Keg3[] {
  const { s } = o, [cf, cl, cu] = s.upper, sw = o.swing ?? [0, 0, 0], back = -(CF_BUILD.ribDeep + 5.4), c = add(s.neck, add(mul(cu, -15), mul(cf, back)));
  return [[-13, -1.6, -9], [13, -1.6, 9], [0, 3.6, 0]].map(([y, z, tip], i) => {
    const a = (tip * Math.PI) / 180, k = [0.7, 0.7, 1][i];
    return { p: add(add(c, add(mul(cl, y), mul(cu, z))), mul(sw, k)), u: norm(add(add(mul(cu, Math.cos(a)), mul(cl, Math.sin(a))), mul([sw[0], sw[1], 0], 0.06))) };
  });
}
interface Keg3 { p: V3; u: V3 }
export function paintDummy(o: CfPosed, side: CfSide, kegs = 3): Drawn7 {
  const C = CF_CANVAS, st = turnedStage(stage('front', C.ax, C.ay, C), CF_SPIN[side]);
  return paint7(buildDummy(o, kegs), st, [], C.w, C.h, '#3fb6c8');
}
