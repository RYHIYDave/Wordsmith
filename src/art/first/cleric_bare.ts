// THE CLERIC AS A BARE JOINTED FIGURE: her bones with a little flesh on them, a cone for the habit, the flail, the shield's edge. For posing her blows before she is painted, and for the
// flat black shape (`flat`): what of her one knows at a glance. Nothing of it goes into the game.
import { Form, at3, camera, mean, paint, ring, sq, tones } from './cleric_paint';
import type { Painted, Stuff } from './cleric_paint';
import { CF_BODY, CF_FLAIL, CF_SHIELD, chainOf, haftOf, shieldAt } from './cleric_bones';
import type { ShieldAt } from './cleric_bones';
import { add, lerp3, mul, norm, sub } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';

/** The eight sides, by the game's names: how far she is turned to her left before the one camera looks at her. */
export const CF_SPIN = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 } as const;
export type CfSide = keyof typeof CF_SPIN;
export const CF_SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
export const CF_CANVAS = { w: 420, h: 330, ax: 210, ay: 230 };

const plain = (...t: string[]): Stuff => ({ tones: tones(...t), shade: (d) => 0.4 + 3.4 * d.nl * (0.4 + 0.6 * d.sun) });
const BONE = plain('#2a2448', '#5c5878', '#9c98ac', '#dcd8d4', '#fffcf0'), BLUE = plain('#14183c', '#223060', '#3a5090', '#6a88c0', '#a8c4e8'), DARK = plain('#140e2c', '#241c48', '#3a3066', '#584c8c', '#8078b0');
const IRON = plain('#17153a', '#34385c', '#6c7694', '#b4c0d0', '#fffef6'), LEFT = plain('#3a1c30', '#7a3a40', '#b86a50', '#e8a470', '#ffdca8'), LIGHT: Stuff = { tones: tones('#22d0e0', '#a8fff8'), shade: () => 1, glows: true, bold: 1.6 };

export interface BareOpts { head?: V3; shield?: ShieldAt | null; /** the hem's middle, pushed from under her hips by the wind */ blow?: V3; veil?: V3; flat?: boolean; noCloth?: boolean }
export function bareForm(s: Skeleton, o: BareOpts = {}): Form {
  const f = new Form(), B = CF_BODY, { butt, tip } = haftOf(s), blow = o.blow ?? [-9, -7, 0], fly = o.veil ?? [-17, -9, -8];
  const tube = (name: string, m: Stuff, ps: readonly V3[], r: readonly number[], n = 9): void => { f.begin(name, m); f.tube(ps, r, [1, 0.1, 0.1], n); };
  for (const S of ['L', 'R'] as const) {
    const m = S === 'L' ? LEFT : BONE;
    tube(`leg${S}`, m, [s[`hip${S}`], s[`knee${S}`], s[`ankle${S}`]], [B.legR[0] * 1.3, B.legR[1] * 1.2, B.legR[2] * 1.2]);
    tube(`foot${S}`, m, [add(s[`heel${S}`], [0, 0, 2]), add(s[`toe${S}`], [0, 0, 1.6])], [3, 2.6]);
    tube(`arm${S}`, m, [s[`shoulder${S}`], s[`elbow${S}`], s[`hand${S}`]], [B.armR[0] * 1.5, B.armR[1] * 1.25, B.armR[2] * 1.2]);
    f.begin(`hand${S}`, m); f.ball(s[`hand${S}`], [3.4, 0, 0], [0, 3.4, 0], [0, 0, 3.4], 5, 8);
    f.begin(`pad${S}`, IRON); f.ball(add(s[`shoulder${S}`], mul(s.chest[2], 1)), mul(s.chest[0], 6.4), mul(s.chest[1], 6.4), mul(s.chest[2], 5.4), 6, 10);
  }
  const [cf, cl] = s.chest, [hf, hl] = s.hips;
  f.begin('trunk', BLUE);
  f.loft([ring(s.pelvis, hf, B.pelvisDeep * 1.3, hl, B.pelvisHalf * 1.2, 12), ring(s.waist, s.belly[0], B.waistDeep * 1.25, s.belly[1], B.waistHalf * 1.15, 12), ring(lerp3(s.ribs, s.neck, 0.4), cf, B.ribDeep * 1.6, cl, B.ribHalf * 1.35, 12), ring(s.neck, s.upper[0], 3.4, s.upper[1], 4.4, 12)], { cap: [true, true] });
  f.begin('head', BONE); f.ball(s.head, mul(s.face[0], B.headR[0]), mul(s.face[1], B.headR[1]), mul(s.face[2], B.headR[2]), 7, 12);
  if (!o.noCloth) {
    const hem = add(mean(s.ankleL, s.ankleR), add(blow, [0, 0, 3])), X = norm([hf[0], hf[1], 0]), Y: V3 = [-X[1], X[0], 0];
    f.begin('habit', BLUE);
    f.loft([[0, 1.18, 1.18], [0.45, 1.5, 1.6], [1, 2.0, 2.3]].map(([k, a, b]) => ring(lerp3(s.pelvis, hem, k), X, B.pelvisDeep * a, Y, B.pelvisHalf * b, 14).slice(1, 14)), { open: true });
    f.begin('veil', DARK);
    const [ff, fl, fu] = s.face, R = B.headR, back = add(s.head, mul(ff, -R[0] * 0.5));
    f.ball(add(s.head, add(mul(ff, -1.2), mul(fu, 0.8))), mul(ff, R[0] * 1.02), mul(fl, R[1] * 1.22), mul(fu, R[2] * 1.12), 7, 12);
    const row = (c: V3, w: number): V3[] => [1, 0.5, 0, -0.5, -1].map((k) => at3(c, fl, w * k, ff, Math.abs(k) * 1.4));
    f.loft([row(add(back, mul(fu, 4)), 5.5), row(add(back, add(mul(fly, 0.35), mul(fu, -2))), 8), row(add(back, add(mul(fly, 0.75), [0, 0, -7])), 9.5), row(add(back, add(fly, [0, 0, -13])), 9)], { open: true });
  }
  tube('haft', IRON, [butt, tip], [1.5, 1.7], 7);
  const head = o.head ?? add(tip, [0, 0, -(CF_FLAIL.chain + CF_FLAIL.neck)]), ch = chainOf(tip, head);
  tube('chain', IRON, ch.pts, ch.pts.map(() => 1.4), 6);
  f.begin('iron', IRON); f.ball(head, [CF_FLAIL.iron, 0, 0], [0, CF_FLAIL.iron, 0], [0, 0, CF_FLAIL.iron], 7, 12);
  const ux = sq([1, 0, 0], ch.up), uy = sq([0, 1, 0], ch.up);
  for (let k = 0; k < 8; k++) { const a = k * 0.785, o2 = norm(at3([0, 0, 0], ux, Math.cos(a), uy, Math.sin(a), ch.up, k % 2 ? 0.7 : -0.7)); f.begin(`spike${k}`, IRON); f.tube([add(head, mul(o2, 5)), add(head, mul(o2, CF_FLAIL.spikes))], [3, 0.3], [0.2, 0.3, 1], 5); }
  const p = o.shield === undefined ? shieldAt(s, 0) : o.shield;
  if (p) {
    const Q = (a: number, b: number): V3 => at3(p.c, p.l, a * CF_SHIELD.half, p.u, b), e = [Q(-1, CF_SHIELD.up * 0.8), Q(0, CF_SHIELD.up), Q(1, CF_SHIELD.up * 0.8), Q(0.94, -6), Q(0, -CF_SHIELD.down), Q(-0.94, -6)];
    f.begin('shield', LIGHT);
    if (o.flat) f.flat(e); else f.tube([...e, e[0]], e.map(() => 0.9).concat(0.9), p.n, 4);
  }
  void sub;
  return f;
}
export function paintBare(s: Skeleton, side: CfSide, o: BareOpts = {}): Painted {
  const { w, h, ax, ay } = CF_CANVAS;
  return paint(bareForm(s, o), camera(CF_SPIN[side], ax, ay, w, h), { rim: null });
}
