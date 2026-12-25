// THE CULT'S TWO PAINTED ANEW WITH THE TROLLS: the fire pot thrower and the Chanter (floors 6 to 10). Behind the game's SMALL_TROLLS_ANEW, off
// (godot/scripts/small_trolls.gd). They belong to the cult anew (art/cult_anew.ts): its bones, its cloth, its light (art/cult_light.ts).
//   THE FIRE POT THROWER: a man bowed under a carrying frame higher than he is, hung with clay pots; a scorched leather apron; one pot on a cord in
//     his fist, whirled round over his head and let go (godot/scripts/act1/firepot.gd: it leaves his sling at FROM).
//   THE CHANTER: a flat drum of skin on a ring of bone, beaten with the heel of his hand while he chants: the beats come faster, the skin begins to
//     burn, and at the last beat the lightning goes out of it (act1/chanter.gd CAST_FROM). No book: books are out of the game.
import { hash, seg, jointsOf, D, TAU, clamp01, dot3, keyed, lerp, lerp3, mix, mod, stride, easeIn, easeOut, linear, smooth, TILE3 } from './desert_kit';
import type { Canvas, Frame, Key, ManPose } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { begin, blaze, hangs, skirt } from './cult_anew';
import { lay, light } from './cult_light';
import type { Lamp, Stuff } from './cult_light';
import { FLAME, SOCKET } from './mkit';
import type { Px } from '../engine/px';

export type Kin = 'firepot' | 'chanter';
export const KIN: readonly Kin[] = ['firepot', 'chanter'];
/** Seven tones a stuff, dark to light; the bake lays other lists over `robe` and `coat`. */
export const KT: Record<string, readonly string[]> = {
  violet: ['#120e2a', '#221a42', '#362a5a', '#514278', '#735f98', '#a08cba', '#d2c4dc'],
  dusk: ['#141228', '#24223e', '#383858', '#555676', '#7a7c98', '#a8aabc', '#d8d8da'],
  /** (the cult's own robe and stole: art/cult_anew.ts VIOLET, STOLE; and two more of its violets) */
  cult: ['#0c0826', '#190f3e', '#2b185e', '#452686', '#673caa', '#9463cc', '#cda6ee'],
  cultp: ['#0e0724', '#1e0e3c', '#361654', '#532476', '#773a98', '#a464ba', '#dba8de'],
  cultd: ['#0b0828', '#171042', '#271c64', '#3d2f8c', '#5c4bb0', '#8874d0', '#c4b4f0'],
  pink: ['#2a0830', '#540c46', '#8c1456', '#cc2466', '#f04a7c', '#ff859c', '#ffcabc'],
  plum: ['#180e28', '#2c1a3a', '#442a4c', '#633f62', '#87597c', '#b0849e', '#dcbcc6'],
  deep: ['#06040f', '#0a0618', '#120a26', '#1e1038', '#34184c', '#5a2850', '#8a4050'],
  stole: ['#2a0a2c', '#4c1440', '#7a204e', '#a8385c', '#cc6072', '#e69a92', '#f8d2c0'],
  leather: ['#1a1020', '#2e1e2a', '#4a3434', '#6c4e42', '#92705a', '#ba9674', '#e2caa2'],
  clay: ['#1e1028', '#361e2e', '#543234', '#76483c', '#986650', '#bc8c6c', '#e2bc98'],
  skin: ['#1c1034', '#3c2448', '#665060', '#927670', '#b89c8a', '#dac2aa', '#f6e6d0'],
  hide: ['#2a1c36', '#4a3646', '#745a54', '#a0846a', '#c8ae88', '#e6d4ae', '#fbf2d8'],
  bone: ['#20163c', '#443460', '#756a86', '#a69c9e', '#d2c8ba', '#efe6d0', '#fffbee'],
  wood: ['#160e20', '#2a1e30', '#46343c', '#685046', '#8e7058', '#b69670', '#dec49a'],
  rope: ['#1e1432', '#3a2c40', '#605048', '#8c745a', '#b49a74', '#d8c298', '#f8eac8'],
  iron: ['#0c0a1e', '#1f1e38', '#383a58', '#5c6080', '#9096ac', '#c8ccda', '#fbfbff'],
};
export const KIN_COLOURS: Record<Kin, readonly Record<string, string>[]> = {
  firepot: [{ violet: 'violet' }, { violet: 'dusk' }, { violet: 'plum' }],
  chanter: [{ cult: 'cult' }, { cult: 'cultd' }, { cult: 'cultp' }],
};
export const KIN_CANVAS: Canvas = { w: 260, h: 240, ax: 130, ay: 160 };

export interface KinPose extends ManPose {
  trail: V3; whip: number; lift: number; tip: V3; eyes: number; dead: number; over: number; by: V3; turn: number;
  /** The pot on its cord: which way it hangs from his fist; how long the cord is; 0: it is gone. Its fuse lit. */
  pot: number; cord: V3; long: number; lit: number; flick: number;
  /** How many pots are left on his frame. */
  rack: number;
  /** The drum: its middle, off from his left fist; which way its skin looks; how much it burns (0 to 1); let go of. */
  face: V3; burn: number; loose: V3 | null;
  /** The right hand flat (a drummer's), or a fist. */
  flat: number;
}
const MAN: Frame = { hipU: 25, hipOut: 3.4, thigh: 13, shin: 12.2, waist: [0, 0, 28], shoulder: [0, 7.4, 40.5], neck: [1, 0, 43], armUp: 11.4, armFore: 11.4 };
const BASE: KinPose = {
  hip: [0, 0, -1], hips: [4, 0, 0], chest: [14, 0, 0], head: [-12, 0, 0], handR: [9, -13, 26], handL: [8, 8, 30], footR: [-2, -4, 2.2], footL: [2.5, 4, 2.2],
  trail: [-1, 0, 0], whip: 0, lift: 0, tip: [0, 0, 0], eyes: 1, dead: 0, over: 0, by: [0, 0, 0], turn: 0, pot: 1, cord: [0, 0, -1], long: 9, lit: 0, flick: 0, rack: 5, face: norm([0.8, -0.3, 0.5]), burn: 0, loose: null, flat: 0,
};
export const KIN_REST: Record<Kin, KinPose> = {
  firepot: { ...BASE, hip: [-1, 0, -4], hips: [14, 0, 0], chest: [30, 0, -6], head: [-34, 0, 4], handR: [15, -15, 25], handL: [9, 8, 36], elbowL: [-0.3, 1, -0.8], elbowR: [-0.5, -0.8, -0.7], footR: [-5, -5, 2.2], footL: [5, 4.6, 2.2] },
  chanter: { ...BASE, hip: [0, 0, 0], chest: [6, 0, 4], head: [-8, 0, 0], handL: [12, 10, 35], handR: [17, -8, 40], elbowL: [-0.4, 0.9, -0.8], elbowR: [-0.3, -1, -0.4], flat: 1 },
};
export interface KinDrawn { px: Px; eyes: [number, number][]; glow: [number, number] | null }

export function paintKin(who: Kin, turn: number, Q: KinPose): KinDrawn {
  const { fig: g, stuff, of } = begin(45 + turn + Q.turn), pots = who === 'firepot', C = KIN_CANVAS;
  if (Q.over || Q.by[0] || Q.by[2]) g.whole = seg([0, 0, 28], Q.over, 0, 0, Q.by);
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  // (his face a little to the eye, as the cult's are)
  const P: KinPose = Q.dead < 0.5 && dot3(g.F, own) > 0 ? { ...Q, head: [Q.head[0], Q.head[1], Q.head[2] + (dot3(g.L, own) > 0 ? 20 : -20)] } : Q;
  const J = jointsOf(MAN, P), seed = pots ? 5 : 9, yoke = J.chest;
  const s0 = (tones: string, o: Partial<Stuff> = {}): number => of({ tones: KT[tones], hollow: 0.2, ...o });
  const grain = (p: V3): { d: number } | null => (hash(Math.floor(p[0] * 0.9), Math.floor(p[2] * 0.9 + p[1]), 8) < 0.13 ? { d: -1 } : null);
  const robe = s0(pots ? 'violet' : 'cult'), inside = s0('deep', { hollow: 0.1 }), stole = s0(pots ? 'stole' : 'pink', { least: 0.5 }), skin = s0('skin', { hollow: 0.16 }), rope = s0('rope'), bone = s0('bone', { shine: 0.2, least: 0.46, at: grain }), wood = s0('wood', { shine: 0.1 });
  const leather = s0('leather', { at: (p) => (p[2] < 13 + 5 * hash(Math.floor(p[1] / 2.5), 1, 4) ? { d: -1.3 } : null) }), clay = s0('clay', { hollow: 0.12 }), soot = s0('iron', { hollow: 0.1 }), iron = s0('iron', { shine: 0.3 }), ember = of({ tones: FLAME, own: true });
  void iron;
  const hx = J.hips.way([1, 0, 0]), hy = J.hips.way([0, 1, 0]), feet = lerp3(J.leg.R.ankle, J.leg.L.ankle, 0.5);
  // ------------------------------------------------------------------ THE LEGS
  for (const s of ['R', 'L'] as const) {
    const l = J.leg[s], o = l.out * D, toe: V3 = [Math.cos(o), Math.sin(o), 0], up = l.toe * D;
    const heel = add(l.ankle, [-toe[0] * 1.4 * Math.cos(up), -toe[1] * 1.4 * Math.cos(up), -1 + Math.sin(up) * 0.6]), ball = add(l.ankle, [toe[0] * 4 * Math.cos(up), toe[1] * 4 * Math.cos(up), -1.1 - Math.sin(up) * 3.4]);
    const m = pots ? leather : skin;
    if (pots) g.cone(robe, `hose${s}`, l.hip, l.knee, 3.5, 2.9, 1);
    g.cone(pots ? robe : skin, `leg${s}`, l.knee, l.ankle, 2.6, 1.9, 0.8);
    if (pots) g.cone(leather, `boot${s}`, lerp3(l.knee, l.ankle, 0.5), l.ankle, 2.9, 2.3, 0.4);
    g.cone(m, `foot${s}`, l.ankle, heel, 1.7, 1.5, 0.8); g.cone(m, `foot${s}`, heel, ball, 1.5, 1.9, 0.8); g.cone(m, `foot${s}`, ball, add(ball, [toe[0] * 1.6, toe[1] * 1.6, -0.1]), 1.8, 1.2, 0.5);
  }
  // ------------------------------------------------------------------ THE ROBE: the Chanter's to the floor and long behind him; the thrower's to his knees
  const b0 = J.hips.to([0, 0, 29]), belt: V3 = [b0[0], b0[1], Math.max(4, b0[2])], knees = [{ p: J.leg.R.knee, r: 4.4 }, { p: J.leg.L.knee, r: 4.4 }, ...(pots ? [] : [{ p: add(J.leg.R.ankle, [1.4, 0, 0]), r: 4 }, { p: add(J.leg.L.ankle, [1.4, 0, 0]), r: 4 }])];
  const long = pots ? 13 : 29.5, drop = Math.max(1, belt[2]), spare = Math.sqrt(Math.max(0, long * long - Math.min(long, drop) ** 2)), ld = sub(feet, belt), lying = clamp01((Math.hypot(ld[0], ld[1]) - 10) / 12) * clamp01((18 - drop) / 8);
  const hang: V3 = pots ? add(lerp3(J.leg.R.knee, J.leg.L.knee, 0.5), [Q.trail[0] - 0.5, Q.trail[1], 0]) : add(lerp3(feet, belt, 0.3 * (1 - lying)), [Q.trail[0], Q.trail[1], 0]);
  const foot: V3 = [hang[0], hang[1], pots ? Math.max(0.6, belt[2] - long + Q.lift + spare * 0.2) : Math.max(0.6, lerp(belt[2] - long, feet[2] - 1.6, lying) + Q.lift)], fl = (pots ? 8.4 : 12.2) * (1 - 0.42 * clamp01(Math.abs(Q.over) / 80)) + spare * 0.34 + Q.lift * 0.35 * (1 - lying);
  skirt(g, robe, 'robe', { top: belt, tx: mul(hx, 5), ty: mul(hy, 6), foot, rx: fl, ry: fl, long, n: pots ? 8 : 10, push: knees, fwd: hx, whip: Q.whip, ragged: pots ? 4 : 2.4, seed, front: pots ? 0 : 4, flat: clamp01((spare - 14) / 10), back: pots ? 0.6 : 4 + Math.max(0, -Q.trail[0]) * 0.25, thick: 0.7 });
  g.ell(robe, 'body', [0, 0, 29], [5.4, 6.2, 3.6], 1.4, 'trunk', J.hips);
  g.cone(robe, 'body', [-0.4, 0, 30], [-0.4, 0, 36], 5.5, 5.9, 1.6, 'trunk', J.waist);
  g.ell(robe, 'body', [-1.2, 0, 38], [5.9, 7.6, 5.6], 2, 'trunk', J.chest);
  g.ell(rope, 'belt', [0, 0, 29.4], [6, 6.6, 1.3], 0.3, undefined, J.hips);
  if (pots) {
    // THE APRON: scorched leather, from his breast to his shins, stiff
    const kn = lerp3(J.leg.R.knee, J.leg.L.knee, 0.5), a = yoke.to([6, 0, 41]), c = J.waist.to([7.2, 0, 33]), e = J.hips.to([7.4, 0, 27]), f = add(kn, [Math.max(4.6, 4.6 + Math.abs(J.leg.R.knee[0] - J.leg.L.knee[0]) * 0.5), 0, 0]), h: V3 = [f[0] + 0.6 + Q.trail[0] * 0.3, f[1] + Q.trail[1] * 0.3, Math.max(1.4, f[2] - 5.5)];
    g.strip(leather, 'apron', [a, c, e, f, h], [6.4, 9, 9.6, 9.4, 8.6], J.hips.way([0, 1, 0]), 0.6, 3.4);
    for (const s of [1, -1]) g.rod(rope, `strap${s}`, [yoke.to([5.6, s * 4.4, 36]), yoke.to([4.8, s * 5, 43]), yoke.to([-1, s * 5.2, 46]), yoke.to([-6, s * 4.8, 43])], [1.0, 1.1, 1.1, 1.0], 0.3);
  } else {
    // THE STOLE, one broad band down before him; and a mantle of torn strips, long and short, all round his shoulders
    const a = yoke.to([5, 0, 42]), c = J.waist.to([7, 0, 34]), e = J.hips.to([7.4, 0, 27]), kn = lerp3(J.leg.R.knee, J.leg.L.knee, 0.5);
    g.strip(stole, 'stole', [a, c, e, add(kn, [5.4 + Math.abs(J.leg.R.knee[0] - J.leg.L.knee[0]) * 0.5, 0, 0]), [Math.max(feet[0], kn[0]) + 7.6 + Q.trail[0] * 0.2, kn[1], Math.max(2, kn[2] - 9)]], [4.6, 5.2, 5.6, 6.4, 7], J.hips.way([0, 1, 0]), 0.5, 2.6);
  }
  {
    const n = pots ? 8 : 11, c0 = yoke.to([-0.6, 0, 44]), L = pots ? 7 : 16;
    skirt(g, robe, 'cape', { top: c0, tx: mul(yoke.way([1, 0, 0]), 3.8), ty: mul(yoke.way([0, 1, 0]), 5), foot: add(yoke.to([-1.2, 0, 44 - L]), [Q.trail[0] * 0.3, Q.trail[1] * 0.3, Q.lift * 0.2]), rx: pots ? 7.2 : 8.6, ry: pots ? 10 : 12.4, long: L, n, push: [], fwd: yoke.way([1, 0, 0]), whip: Q.whip * 0.4, ragged: pots ? 1.6 : 7, seed: seed + 3, thick: 0.6, bulge: 1.2, skip: pots ? undefined : (a) => Math.cos(a) > 0.62 });
  }
  // ------------------------------------------------------------------ THE ARMS
  const DR = 9.8, fn = norm(Q.face), dc = Q.loose ?? add(J.arm.L.fist, mul(fn, 2.4));
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s], fa = norm(sub(fist, elbow)), wrist = add(fist, mul(fa, -2.4)), c = lerp3(elbow, wrist, pots ? 0.1 : 0.4), open = pots ? 2.9 : 4.2;
    g.cone(robe, `arm${s}`, top, elbow, 3.6, 3.1, 1.2); g.cone(robe, `arm${s}`, elbow, c, 3, open, 1);
    if (!pots) { const dn = norm(sub([0, 0, -1], mul(fa, -fa[2])), [0, 0, -1]), sd = norm(cross(dn, fa), [0, 1, 0]), e = add(add(c, mul(dn, 9)), add(mul(fa, -1.5), mul(Q.trail, 0.3))); for (const q of [1, -1]) g.tri(robe, `arm${s}`, add(add(elbow, mul(dn, 1.5)), mul(sd, q)), add(add(c, mul(fa, 0.4)), mul(sd, q * 2.3)), e, 0.7, 0.8); }
    g.cone(skin, `fore${s}`, elbow, wrist, 2.1, 1.6, 0.6);
    if (pots) g.cone(leather, `wrap${s}`, lerp3(elbow, wrist, 0.35), wrist, 2.5, 2.1, 0.2);
    if (s === 'R' && Q.flat > 0.5) {
      const upN = norm(mul(fn, 1)), out = norm(sub(fa, mul(upN, dot3(fa, upN))), [0, 0.6, 0.6]), sd = norm(cross(upN, out));
      g.cone(skin, 'handR', wrist, fist, 1.5, 1.7, 0.6); g.ellOn(skin, 'handR', add(fist, mul(out, 0.9)), mul(out, 2.6), mul(sd, 2.2), mul(upN, 1.1), 0.5);
      for (let i = 0; i < 4; i++) { const a = add(fist, add(mul(out, 2.2), mul(sd, (i - 1.5) * 1.2))); g.cone(skin, 'handR', a, add(a, add(mul(out, 2.8), mul(sd, (i - 1.5) * 0.5))), 0.8, 0.6, 0.25); }
    } else g.hand(skin, `hand${s}`, wrist, fist, s === 'R' ? (pots ? [0.3, 0, 1] : norm([0.2, 1, 0])) : pots ? norm([0.4, 0.2, 1]) : norm(cross(fn, [0.2, 0.9, 0.1])), 0.92, 0.9);
  }
  // ------------------------------------------------------------------ THE HEAD: the cult's cowl, its point hanging; two fires in the dark of it
  const H = J.head, E = (m: number, n: string, c: V3, r: V3, b = 1, carve = false): void => g.ell(m, n, c, r, b, undefined, H, carve);
  g.cone(skin, 'neck', J.chest.to([0, 0, 41]), H.to([0.4, 0, 46]), 2.3, 2.2, 0.6);
  E(robe, 'cowl', [-0.9, 0, 48.6], [6, 5.8, 6.4], 1.4); g.cone(robe, 'cowl', [-1.6, 0, 43.2], [-0.8, 0, 47], 5.8, 5.4, 1.6, undefined, H);
  { const [t0, t1, t2] = hangs(H, H.to([-3.4, 0, 51.4]), H.to([-0.9, 0, 48.6]), 7.2, pots ? 4 : 7.5, Q.tip); g.cone(robe, 'cowl', t0, t1, 2.7, 2, 1.8); g.cone(robe, 'cowl', t1, t2, 2, 0.9, 1); }
  E(robe, 'cowl', [6, 0, 47.6], [5.3, 4.6, 5.5], 0, true);
  for (let i = 0; i < 12; i++) { const lip = (a: number): V3 => [3 + 0.9 * Math.abs(Math.sin(a)), Math.cos(a) * 4.8, 47.6 + Math.sin(a) * 5.5]; g.cone(robe, 'lip', lip((i / 12) * TAU), lip(((i + 1) / 12) * TAU), 1, 1, 0.5, undefined, H); }
  E(inside, 'dark', [-0.4, 0, 47.5], [3.6, 4.4, 5.4], 0);
  if (pots) {
    // (a wet cloth bound over nose and mouth against the smoke)
    E(rope, 'gag', [2.2, 0, 44.4], [3.4, 4.4, 2.7], 0.4);
  } else {
    // (a band of teeth and finger bones on a cord round the cowl)
    for (let i = 0; i < 9; i++) { const a = (62 + i * 29.5) * D, c = H.to([-0.9 + Math.cos(a) * 6.2, Math.sin(a) * 6.0, 52.2]); g.cone(bone, `band${i}`, c, add(c, H.way([Math.cos(a) * 0.5, Math.sin(a) * 0.5, -2.8])), 0.95, 0.4, 0); }
  }
  // ------------------------------------------------------------------ WHAT HE CARRIES
  const pot = (c: V3, r: number, up: V3, n: string, lit: number): V3 => {
    const x = norm(sub([1, 0, 0], mul(up, up[0])), [0, 1, 0]), y = cross(up, x);
    // (turned on a wheel: a hard shoulder, a narrow foot black with soot, a band of rope, a neck with a lip)
    g.cone(clay, n, add(c, mul(up, r * 0.12)), add(c, mul(up, r * 0.62)), r * 0.98, r * 0.62, 0.1); g.cone(clay, n, add(c, mul(up, r * 0.1)), add(c, mul(up, -r * 0.5)), r * 0.96, r * 0.6, 0.1);
    g.cone(soot, `${n}s`, add(c, mul(up, -r * 0.45)), add(c, mul(up, -r * 0.72)), r * 0.68, r * 0.5, 0); g.cone(clay, `${n}n`, add(c, mul(up, r * 0.8)), add(c, mul(up, r * 1.2)), r * 0.46, r * 0.62, 0.1);
    g.cone(rope, `${n}b`, add(c, mul(up, r * 0.76)), add(c, mul(up, r * 0.84)), r * 0.68, r * 0.68, 0);
    const w = add(c, mul(up, r * 1.35));
    if (lit > 0) g.ellOn(ember, `${n}w`, w, [0.9, 0, 0], [0, 0.9, 0], [0, 0, 1], 0);
    return w;
  };
  let fuse: V3 | null = null, glow: V3 | null = null;
  const lamps: Lamp[] = [];
  if (pots) {
    // THE FRAME: two poles from his loins to over his head, three rungs, pots hung on both sides of it, one on top
    const R = (f: number, l: number, u: number): V3 => yoke.to([f, l, u]);
    for (const s of [1, -1]) g.rod(wood, `pole${s}`, [R(-8.6, s * 5.4, 24), R(-9.4, s * 6, 44), R(-8.2, s * 6.8, 64)], [1.1, 1.15, 1.0], 0.3);
    for (const [u, w] of [[28, 6.4], [43, 11.4], [59, 12.4]] as const) g.rod(wood, `rung${u}`, [R(-9.4, -w, u), R(-9.8, 0, u + 0.4), R(-9.4, w, u)], [0.95, 1.05, 0.95], 0.2);
    const sway = mul(Q.trail, 0.35), at: readonly V3[] = [[-10.4, -9.8, 50], [-10.4, 9.8, 50.5], [-10.4, -9.4, 34], [-10.4, 9.4, 34.5], [-9.6, 0, 65]];
    at.slice(0, Math.max(0, Math.round(Q.rack))).forEach(([f, l, u], i) => {
      const c = add(R(f, l, u), i < 4 ? sway : [0, 0, 0]);
      if (i < 4) g.rod(rope, `cord${i}`, [R(f, l, u + 9), add(c, [0, 0, 4])], [0.55, 0.55], 0);
      pot(c, i < 4 ? 4.6 : 4.8, i < 4 ? norm(add([0, 0, 1], mul(sway, -0.1))) : yoke.way([0, 0, 1]), `pot${i}`, 0);
    });
    if (Q.pot > 0.5) {
      const d = norm(Q.cord), c = add(J.arm.R.fist, mul(d, Q.long + 4)), up = mul(d, -1);
      g.rod(rope, 'sling', [add(J.arm.R.fist, mul(d, -2)), add(J.arm.R.fist, mul(d, Q.long))], [0.6, 0.55], 0);
      fuse = pot(c, 4.4, up, 'thrown', Q.lit);
      if (Q.lit > 0.1) { lamps.push({ p: g.W(add(fuse, [0, 0, 2])), k: 0.9 * Q.lit, r: 14 }); glow = fuse; }
    }
  } else {
    const x = norm(cross(fn, Math.abs(fn[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), y = cross(fn, x), hot = Q.burn;
    const hide = s0('hide', { hollow: 0.05, least: 0.42, at: (p) => { const v = sub(p, g.W(dc)), a = Math.hypot(...v); return a < 3 ? { d: -1.6 } : a < 4.6 && hash(Math.floor(p[0]), Math.floor(p[2] + p[1]), 5) < 0.5 ? { d: -1 } : a > 8 ? { d: -0.8 } : null; } });
    // (the skin: as it burns, the light in it comes from its middle outward, in cracks)
    const burning = of({ tones: FLAME, own: true, at: (p) => ({ d: 1.6 - Math.hypot(...sub(p, g.W(dc))) * 0.34 + 1.8 * hot + (hash(Math.floor(p[0] * 0.8), Math.floor((p[2] + p[1]) * 0.8), 6) - 0.5) * 2 }) });
    g.ellOn(hide, 'skin', dc, mul(x, DR), mul(y, DR), mul(fn, 0.7), 0);
    if (hot > 0.12) { const r = DR * Math.min(0.92, 0.3 + 0.7 * hot); g.ellOn(burning, 'fire', add(dc, mul(fn, 0.3)), mul(x, r), mul(y, r), mul(fn, 0.75), 0); lamps.push({ p: g.W(add(dc, mul(fn, 6))), k: 1.3 * hot, r: 15 }); glow = dc; }
    const at = (a: number, r: number, o = 0): V3 => add(dc, add(add(mul(x, Math.cos(a) * r), mul(y, Math.sin(a) * r)), mul(fn, o)));
    for (let i = 0; i < 14; i++) g.cone(bone, 'rim', at((i / 14) * TAU, DR, -0.5), at(((i + 1) / 14) * TAU, DR, -0.5), 1.35 + 0.25 * (i % 2), 1.35 + 0.25 * ((i + 1) % 2), 0.3);
    // (what rattles on it: teeth on cords from its lower edge)
    for (let i = 0; i < 5; i++) { let c = at(((i / 5) * 0.8 + 0.1) * Math.PI + Math.PI, DR + 1); if (y[2] < 0) c = at(((i / 5) * 0.8 + 0.1) * Math.PI, DR + 1); const e = add(c, add([0, 0, -4 - 1.4 * (i % 2)], mul(Q.trail, 0.3))); g.cone(rope, `th${i}`, c, e, 0.45, 0.45, 0); g.cone(bone, `tt${i}`, e, add(e, [0, 0, -2.2]), 0.95, 0.4, 0); }
  }
  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, lamps, { rim: Q.dead < 0.5, size: 1 }), eyes: [number, number][] = [];
  const hw = H.way([1, 0, 0]), face = dot3(g.F, own) * hw[0] + dot3(g.L, own) * hw[1] + own[2] * hw[2], eye = (l: number): V3 => H.to([3.6, l, 48.6]);
  if (Q.eyes > 0.2 && face > 0.1) for (const s of [1, -1]) {
    const p = g.W(eye(s * 2.05)), q = lit.at(p), left = lit.at(g.W(eye(s)))[0] < lit.at(g.W(eye(0)))[0];
    lay(lit, p, left ? ['h..', 'pwh', '.pp'] : ['..h', 'hwp', 'pp.'], { p: '#c0206a', h: SOCKET, w: '#ffd0a0' }, 2.6);
    eyes.push([q[0], q[1]]);
  }
  if (fuse && Q.lit > 0.1) { const q = lit.at(g.W(fuse)), w = Q.cord; blaze(lit, q[0], q[1], q[2] + 3, 0.5 + 0.5 * Q.lit, [-w[1] * 0.4 - w[0] * 0.4, -1], Q.flick, seed); }
  if (!pots && Q.burn > 0.55) for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.4, q = lit.at(g.W(add(dc, mul(norm([Math.cos(a), Math.sin(a), 0.4]), 6)))); blaze(lit, q[0], q[1], q[2] + 4, 0.45 * Q.burn, [Math.cos(a) * 0.5, -1], Q.flick + i * 0.2, seed + i); }
  const gq = glow ? lit.at(g.W(glow)) : null;
  return { px: lit.px, eyes, glow: gq ? [gq[0], gq[1]] : null };
}

// ---------------------------------------------------------------------------------------------------------------------- HOW THEY MOVE
export interface KinClip { frames: number; fps: number; loop?: boolean; step: number; sharp?: readonly (readonly [number, number])[]; pose: (f: number) => KinPose }
const wave = (f: number, n: number, o = 0): number => Math.sin((f / n + o) * TAU);
const walkOf = (who: Kin, pace: number): KinClip => ({
  frames: 16, fps: 16, loop: true, step: 1,
  pose: (f) => {
    const B = KIN_REST[who], p = f / 16, go = pace * TILE3, R = stride(p, 0.58, go, 4.6), L = stride(p + 0.5, 0.58, go, 4.6), dip = -Math.abs(Math.cos(p * TAU)) * 1.4, r = Math.sin(p * TAU);
    const o = { ...B, footR: [R[0] - 1, -4, 2.2 + R[1]] as V3, footL: [L[0] - 1, 4, 2.2 + L[1]] as V3, toeR: R[2] ? 0 : 22, toeL: L[2] ? 0 : 22, hip: [B.hip[0] + 1, 0.8 * r, B.hip[2] + dip] as V3, chest: [B.chest[0] + 3, 2 * r, B.chest[2] + 4 * Math.cos(p * TAU)] as V3, trail: [-5, -1.2 * r, 0] as V3, tip: [-3, 0, 0] as V3 };
    return who === 'firepot' ? { ...o, handR: add(B.handR, [1.6 * Math.cos(p * TAU), 0, dip]), cord: norm([-0.16 - 0.14 * Math.cos(p * TAU), 0.1 * r, -1]) } : { ...o, handL: add(B.handL, [0, 0, dip]), handR: add(add(B.handL, mul(norm(B.face), 7 + 3.4 * Math.max(0, Math.cos(p * TAU * 2)))), [1, -6, 1 + dip]) };
  },
});
const clip = (B: KinPose, frames: number, fps: number, keys: readonly Key<KinPose>[], o: Partial<KinClip> = {}, more?: (f: number, q: KinPose) => KinPose): KinClip => {
  const k = keyed(B, [[0, {}], ...keys]);
  return { frames, fps, step: 2, ...o, pose: (f) => { const q = k(f); return more ? more(f, q) : q; } };
};
const beat = (q: KinPose, off: number): V3 => add(add(q.handL, mul(norm(q.face), 2.4 + 1.6 + off)), [0.4, -2.4, 0.6]);
/** (a blow of two pictures, the second far the longer) */
const snap = (k: number): number => clamp01(k) ** 3.4;
const F = KIN_REST.firepot, C0 = KIN_REST.chanter;
const SAT: Partial<KinPose> = { hip: [-4, 0, -17.5], footR: [14, -7, 2.2], footL: [15, 7, 2.2], kneeR: [0.4, -0.5, 1], kneeL: [0.4, 0.5, 1], eyes: 0, trail: [0, 0, 0] };
const FS: KinPose = { ...F, ...SAT, chest: [30, 6, 0], hips: [-6, 0, 0], head: [16, 6, 0], handR: [13, -11, 14], handL: [12, 8, 12], cord: [0.75, -0.25, -0.62], long: 5 };
const CS: KinPose = { ...C0, ...SAT, chest: [24, -4, 0], hips: [-4, 0, 0], head: [20, -6, 0], handL: [11, 5, 15], face: norm([0.45, -0.1, 0.9]), handR: [14, -5, 21] };
const down = (B: KinPose, over: number): Partial<KinPose> => ({ over, by: [over > 0 ? 8 : -8, 0, B === F ? -17.5 : -22.5], hip: [0, 0, 0], hips: [0, 0, 0], chest: [4, 0, 0], eyes: 0, trail: [0, 0, 0] });

export const KIN_LISTS: Record<Kin, Record<string, KinClip>> = {
  firepot: {
    idle: { frames: 20, fps: 10, loop: true, step: 2, pose: (f) => ({ ...F, hip: [-1, 0.5 * wave(f, 20), -4 + 0.5 * wave(f, 20)], chest: [30 - 1.6 * wave(f, 20), 0, -6], head: [-34 + 2 * wave(f, 20, 0.1), 0, 4 + 9 * wave(f, 20, 0.25)], handR: add(F.handR, [0, 0, 0.5 * wave(f, 20)]), cord: norm([0.12 * wave(f, 20), 0.12 * wave(f, 20, 0.25), -1]) }) },
    walk: walkOf('firepot', 1.1),
    // THE LOB: up out of his knees, the pot goes round over his head faster and faster, its fuse catches (12), and it is let go at 30 with all of him behind it
    attack: clip(F, 67, 30, [
      [5, { hip: [-3, 0, -7], chest: [38, 0, -16], handR: [8, -19, 24], head: [-30, 0, 14] }],
      [11, { hip: [-1, 0, 0], hips: [2, 0, -10], chest: [6, 0, -14], head: [-16, 0, 16], handR: [0, -11, 61], handL: [14, 12, 40], elbowR: [-0.4, -1, 0.1], footR: [-8, -5.4, 2.2] }, easeOut],
      [22, { hip: [-4, 0, -1], chest: [-6, 0, -26], hips: [-4, 0, -14], handR: [-5, -12, 60], head: [-8, 0, 26], handL: [20, 9, 46], footL: [9, 5, 2.2], toeR: 0 }],
      // (cocked: thrown back as far as he goes, the pot hanging behind him at the end of its cord)
      [26, { hip: [-7, 0, -4], chest: [-16, 0, -38], handR: [-14, -14, 53] }], [28, { hip: [-7.5, 0, -4.4], chest: [-18, 0, -40], handR: [-15, -14, 52] }],
      [30, { hip: [7, 0, -3], hips: [16, 0, 6], chest: [30, 0, 14], head: [-30, 0, -8], handR: [17, -12, 47], handL: [-3, 15, 26], footL: [13, 5, 2.2], toeR: 40, trail: [-8, 0, 0], elbowR: [-0.2, -1, 0.3] }, snap],
      [36, { hip: [10, 0, -7], hips: [24, 0, 12], chest: [50, 0, 26], head: [-46, 0, -14], handR: [24, 4, 20], handL: [-8, 14, 34], trail: [4, 0, 0], lift: 2 }, linear],
      [42, { hip: [8, 0, -8], chest: [46, 0, 20], handR: [16, 8, 16], trail: [1, 0, 0], lift: 0, toeR: 20 }],
      // (over his shoulder for the next)
      [51, { hip: [0, 0, -4], hips: [12, 0, 0], chest: [22, 0, -16], head: [-26, 0, 20], handR: [-5, -14, 49], elbowR: [-0.2, -1, 0.5], handL: F.handL, footR: [-5, -5, 2.2], footL: [5, 4.6, 2.2], toeR: 0 }],
      [58, { handR: [12, -17, 38], chest: [28, 0, -10] }],
      [66, F],
    ], { sharp: [[8, 34]] }, (f, q) => {
      const flick = (f % 8) / 8;
      if (f >= 30 && f < 52) return { ...q, pot: 0, cord: norm([0.75, 0, 0.6]), long: 9, rack: 5, flick };
      if (f >= 52) return { ...q, pot: 1, rack: f < 58 ? 5 : 5, cord: norm(lerp3([-0.5, 0.1, -0.6], [0, 0, -1], clamp01((f - 52) / 12))), long: lerp(5, 9, clamp01((f - 52) / 10)), lit: 0, flick };
      if (f < 7) return { ...q, cord: norm(lerp3([0, 0, -1], [-0.8, -0.3, -0.7], f / 7)), flick };
      // (round and round: twice and more, each quicker than the last; caught behind him; and over)
      const lit = clamp01((f - 11) / 4), back = norm([-0.95, -0.15, -0.28]);
      if (f >= 25) return { ...q, cord: f <= 28 ? back : norm([-0.75, 0, 0.7]), long: 9, lit, flick };
      const k = (f - 7) / 18, a = (200 - 740 * k ** 1.35) * D, tilt = lerp(0.1, 0.3, k), c: V3 = [Math.cos(a), Math.sin(a), tilt * Math.cos(a) + 0.1];
      return { ...q, cord: norm(f < 10 ? lerp3([-0.8, -0.3, -0.7], c, (f - 6) / 4) : f > 23 ? lerp3(c, back, 0.5) : c), long: 9, lit, flick };
    }),
    // STRUCK DOWN: his own load pulls him over on his back; the pots roll with him
    die: clip(F, 39, 20, [
      [3, { chest: [0, 0, 12], head: [-20, 0, 10], handR: [14, -20, 38], handL: [14, 16, 40], hip: [-3, 0, -2], eyes: 1, lift: 2 }, easeOut],
      [8, { hip: [-6, 0, -4], over: -14, handR: [12, -22, 44], handL: [12, 18, 46], footL: [8, 5, 6], pot: 0 }],
      [15, { ...down(F, -80), handR: [8, -18, 46], handL: [8, 17, 46], footL: [6, 5, 2.2], footR: [2, -5, 2.2], head: [10, 0, 14], pot: 0 }, easeIn],
      [18, { over: -72 }, easeOut], [21, { over: -82, head: [16, 0, 20], handL: [2, 18, 40] }, easeIn], [38, { over: -82, dead: 1 }, (k) => (k >= 1 ? 1 : 0)],
    ], { step: 1, sharp: [[0, 22]] }),
    fly: clip(F, 39, 20, [
      [2, { chest: [-14, 0, -20], hip: [-4, 0, 6], over: -34, by: [-4, 0, 4], handR: [18, -18, 48], handL: [18, 16, 46], footL: [12, 6, 16], footR: [9, -6, 11], pot: 0, lift: 4 }, easeOut],
      [7, { ...down(F, -96), turn: 40, by: [-8, 0, -14], handR: [10, -20, 44], handL: [8, 19, 46], footL: [8, 7, 6], footR: [7, -7, 3] }, linear],
      [10, { over: -84, by: [-8, 0, -17.5], turn: 58 }, easeOut], [13, { over: -88, turn: 62, lift: 0 }, easeIn], [38, { dead: 1 }, (k) => (k >= 1 ? 1 : 0)],
    ], { step: 1, sharp: [[0, 14]] }),
    reel: clip(F, 10, 30, [[2, { chest: [2, 6, 22], hip: [-5, 0, -4], head: [-20, 0, 18], handR: [14, -20, 32], handL: [13, 16, 34], footR: [-9, -5, 2.2], trail: [5, 0, 0], cord: [0.6, -0.3, -0.7] }, easeOut], [5, { chest: [36, 0, 8], hip: [-3, 0, -6], head: [-10, 0, 8], trail: [-3, 0, 0], cord: [-0.3, 0.1, -1] }], [9, F]], { step: 1 }),
    doze: { frames: 8, fps: 5, loop: true, step: 1, pose: (f) => ({ ...FS, chest: [30 - 2 * wave(f, 8), 6, 0], head: [16 - 3 * wave(f, 8), 6, 0] }) },
    wake: clip(FS, 13, 30, [[3, { eyes: 1, head: [-24, 0, 0], chest: [18, 0, 0] }], [8, { hip: [2, 0, -11], hips: [18, 0, 0], chest: [40, 0, 0], head: [-46, 0, 0], footR: [-4, -5, 2.2], footL: [8, 5, 2.2], kneeR: [1, -0.35, 0], kneeL: [1, 0.35, 0], handL: [12, 9, 26], handR: [16, -14, 20] }], [12, F]]),
  },
  chanter: {
    idle: { frames: 24, fps: 10, loop: true, step: 2, pose: (f) => {
      // (he beats it as he stands, softly, twice, and listens)
      const b = [4, 8].reduce((m, t) => Math.max(m, 1 - Math.min(1, Math.abs(f - t) / 2)), 0), q = { ...C0, hip: [0, 0.6 * wave(f, 24), 0.4 * wave(f, 24)] as V3, chest: [6 - 1.5 * wave(f, 24), 0, 4 + 3 * wave(f, 24)] as V3, head: [-8 + 5 * b, 0, 5 * wave(f, 24)] as V3 };
      return { ...q, handR: beat(q, 6 * (1 - b)), burn: 0.18 * b };
    } },
    walk: walkOf('chanter', 1.0),
    // THE CHANT: a beat (6), a beat as he takes his aim (12), quicker, 17, 21, the drum going up and the skin burning; it is heaved over his head and at 29
    // brought down before him against the heel of his hand, all of him behind it: the lightning goes out of it there
    attack: clip(C0, 55, 30, [
      [4, { chest: [-2, 0, 10], head: [-18, 0, 0], handL: [12, 9, 38] }],
      [6, { chest: [10, 0, 0], hip: [1, 0, -2] }, easeIn], [9, { chest: [-4, 0, 10], handL: [12, 8, 42], hip: [-1, 0, 0] }], [12, { chest: [14, 0, -2], hip: [2, 0, -3] }, easeIn],
      [15, { chest: [-6, 0, 10], handL: [11, 7, 46], hip: [-1, 0, 0] }], [17, { chest: [8, 0, 0] }, easeIn], [19, { chest: [-8, 0, 8], handL: [9, 5, 50] }], [21, { chest: [0, 0, 0] }, easeIn],
      [25, { hip: [-6, 0, 2.4], hips: [-8, 0, 0], chest: [-24, 0, 10], head: [-22, 0, 0], handL: [-7, 4, 64], face: norm([0.7, -0.1, 0.7]), elbowL: [-0.4, 1, 0.4], elbowR: [-0.3, -1, 0.4], footR: [-7, -4.4, 2.2], toeL: 14, trail: [3, 0, 0] }],
      [27, { hip: [-6.5, 0, 2.6], chest: [-26, 0, 10], handL: [-8, 4, 64] }],
      [29, { hip: [7, 0, -7], hips: [18, 0, 0], chest: [42, 0, 0], head: [-48, 0, 0], handL: [23, 2.4, 29], face: norm([0.9, -0.12, 0.42]), footL: [12, 4.4, 2.2], toeL: 0, toeR: 30, trail: [-9, 0, 0], elbowL: [-0.3, 1, -0.5], elbowR: [-0.2, -1, -0.2] }, snap],
      [33, { hip: [9, 0, -10], chest: [54, 0, 0], handL: [21, 3, 13], face: norm([0.75, -0.1, 0.65]), trail: [5, 0, 0], lift: 2 }, linear], [41, { hip: [5, 0, -6], chest: [36, 0, 0], head: [-24, 0, 0], handL: [18, 6, 27], trail: [0, 0, 0], lift: 0 }], [54, C0],
    ], { sharp: [[3, 34]] }, (f, q) => {
      const hits = [6, 12, 17, 21, 29], up = hits.reduce((m, t) => Math.min(m, Math.abs(f - t) / 3), 1), arm = f > 33 ? lerp(1, 7, clamp01((f - 33) / 14)) : 11 * smooth(up);
      return { ...q, handR: f > 21 && f < 29 ? add(beat(q, 13 * smooth(Math.min(1, (f - 21) / 4)) * (f > 27 ? (29 - f) / 2 : 1)), [0, -3, 4]) : beat(q, arm), burn: f < 6 ? 0 : f <= 29 ? clamp01(0.12 + 0.88 * ((f - 6) / 23) ** 1.2 + 0.1 * (1 - up)) : Math.max(0, 1 - (f - 30) / 12), flick: (f % 8) / 8 };
    }),
    // STRUCK DOWN: he goes over forward past his drum; it rolls out of his hand and lies
    die: clip(C0, 33, 20, [
      [3, { chest: [-14, 0, 14], head: [-24, 0, 8], hip: [-3, 0, -1], handR: [8, -18, 46], handL: [13, 15, 42], lift: 2 }, easeOut],
      [7, { chest: [22, 0, -8], hip: [3, 0, -4], over: 12, head: [10, 0, 0], handR: [14, -14, 26], loose: [18, 16, 22], face: norm([0.3, 0.6, 0.6]) }],
      [13, { ...down(C0, 84), by: [10, 0, -23], loose: [14, 25, 5], face: norm([0.2, 0.25, 0.95]), handR: [12, -12, 46], handL: [10, 14, 44], head: [-20, 0, 24] }, easeIn],
      [16, { over: 78 }, easeOut], [19, { over: 85, loose: [15, 27, 2], face: [0, 0.04, 1] }, easeIn], [32, { dead: 1 }, (k) => (k >= 1 ? 1 : 0)],
    ], { step: 1, sharp: [[0, 20]] }, (f, q) => (f < 4 ? { ...q, loose: null } : { ...q, flat: 1, loose: unfall(q, f <= 7 ? lerp3([18, 16, 40], [18, 16, 22], (f - 3) / 4) : f <= 13 ? lerp3([18, 16, 22], [16, 24, 5], (f - 7) / 6) : lerp3([16, 24, 5], [17, 26, 1.6], clamp01((f - 13) / 6))), face: unway(q, f <= 13 ? norm(lerp3([0.6, 0.3, 0.6], [0.2, 0.25, 0.95], (f - 3) / 10)) : norm(lerp3([0.2, 0.25, 0.95], [0, 0.02, 1], clamp01((f - 13) / 6)))) })),
    fly: clip(C0, 33, 20, [
      [2, { chest: [-16, 0, 20], hip: [-4, 0, 6], over: -34, by: [-4, 0, 4], handR: [18, -18, 48], handL: [18, 16, 46], footL: [12, 6, 16], footR: [9, -6, 11], lift: 6 }, easeOut],
      [7, { ...down(C0, -96), turn: -40, by: [-8, 0, -20], handR: [10, -20, 46], handL: [8, 19, 46], footL: [6, 6, 6], footR: [6, -6, 3], head: [6, 0, 10] }, linear],
      [10, { over: -86, by: [-8, 0, -23], turn: -58 }, easeOut], [13, { over: -90, turn: -62, lift: 0 }, easeIn], [32, { dead: 1 }, (k) => (k >= 1 ? 1 : 0)],
    ], { step: 1, sharp: [[0, 14]] }, (f, q) => (f < 2 ? q : { ...q, loose: unfall(q, f <= 12 ? [lerp(16, 24, (f - 2) / 10), lerp(14, 24, (f - 2) / 10), Math.max(1.6, 46 + 9 * (f - 2) - 1.36 * (f - 2) ** 2)] : [24, 24, 1.6]), face: unway(q, f <= 12 ? norm([Math.sin(f * 0.9), 0.3, Math.cos(f * 0.9) + 0.2]) : [0, 0, 1]) })),
    reel: clip(C0, 10, 30, [[2, { chest: [-14, 6, 20], hip: [-5, 0, -2], head: [-18, 0, 16], handR: [10, -18, 36], handL: [13, 13, 40], footR: [-8, -4, 2.2], trail: [5, 0, 0] }, easeOut], [5, { chest: [18, 0, 8], hip: [-3, 0, -4], trail: [-3, 0, 0] }], [9, C0]], { step: 1 }),
    doze: { frames: 8, fps: 5, loop: true, step: 1, pose: (f) => ({ ...CS, chest: [24 - 2 * wave(f, 8), -4, 0], head: [20 - 3 * wave(f, 8), -6, 0] }) },
    wake: clip(CS, 13, 30, [[3, { eyes: 1, head: [-20, 0, 0], chest: [12, 0, 0] }], [8, { hip: [2, 0, -11], hips: [14, 0, 0], chest: [28, 0, 0], head: [-34, 0, 0], footR: [-3, -4, 2.2], footL: [7, 4, 2.2], kneeR: [1, -0.35, 0], kneeL: [1, 0.35, 0], handL: [14, 9, 27], handR: [16, -9, 30] }], [12, C0]]),
  },
};
/** A point and a way on the floor's own ground, told to one who has gone over (he is turned as a whole). */
function unfall(q: KinPose, p: V3): V3 { return seg([0, 0, 28], q.over, 0, 0, q.by).back(turnBack(p, q.turn)); }
function unway(q: KinPose, v: V3): V3 { const s = seg([0, 0, 28], q.over, 0, 0, q.by), a = s.back(turnBack(v, q.turn)), o = s.back([0, 0, 0]); return sub(a, o); }
function turnBack(p: V3, deg: number): V3 { const c = Math.cos(-deg * D), s = Math.sin(-deg * D); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }
void mix;

/** WHAT FLIES LOOSE OF HIS: the pot in the air, turning over (`k` 0 to 1 round), its fuse streaming behind it; or `lie`: what is left of it on the floor, how far it has burst
 *  (0 to 1): the foot, the neck with its rope, seven shards. On a canvas of 96 x 72, its floor point (or its middle, in the air) at 48, 44. */
export const LOOSE: Canvas = { w: 96, h: 72, ax: 48, ay: 44 };
export function paintLoose(k: number, lie = -1): Px {
  const { fig: g, stuff, of } = begin(45), clay = of({ tones: KT.clay, hollow: 0.12 }), rope = of({ tones: KT.rope }), soot = of({ tones: KT.iron }), ember = of({ tones: FLAME, own: true });
  if (lie < 0) {
    g.floor = false;
    const a = k * TAU, up: V3 = [Math.sin(a), 0.25, Math.cos(a)], u = norm(up), r = 4.6, c: V3 = [0, 0, 0], at = (h: number): V3 => add(c, mul(u, h * r));
    g.cone(clay, 'p', at(0.12), at(0.62), r * 0.98, r * 0.62, 0.1); g.cone(clay, 'p', at(0.1), at(-0.5), r * 0.96, r * 0.6, 0.1); g.cone(soot, 's', at(-0.45), at(-0.72), r * 0.68, r * 0.5, 0);
    g.cone(clay, 'n', at(0.8), at(1.2), r * 0.46, r * 0.62, 0.1); g.cone(rope, 'b', at(0.76), at(0.84), r * 0.68, r * 0.68, 0); g.ellOn(ember, 'w', at(1.4), [1.2, 0, 0], [0, 1.2, 0], [0, 0, 1.2], 0);
    const L = light(g.sc, stuff, LOOSE.ax, LOOSE.ay, LOOSE.w, LOOSE.h, { p: g.W(at(1.9)), k: 1.1, r: 9 }, { rim: true }), q = L.at(g.W(at(1.4)));
    blaze(L, q[0], q[1], q[2] + 6, 0.85, [-1.1, -0.75], k, 3);
    return L.px;
  }
  const go = 1 - (1 - lie) ** 2.2;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + hash(i, 1, 31), r = (3 + 17 * hash(i, 2, 31)) * go + 1.5, h = Math.max(0.5, 22 * hash(i, 3, 31) * 4 * lie * (1 - lie)), z = 1.7 + 1.9 * hash(i, 4, 31), c: V3 = [Math.cos(a) * r, Math.sin(a) * r, h], t = a * 3 + (1 - lie) * 7;
    const x: V3 = [Math.cos(t), Math.sin(t), 0.5 * (1 - lie) * Math.sin(i)], y: V3 = [-Math.sin(t), Math.cos(t), 0.12];
    if (i === 0) { g.cone(soot, 'foot', c, add(c, [0, 0, 1.1]), 2.9, 3.1, 0); continue; }
    if (i === 1) { g.cone(clay, 'neck', c, add(c, mul(x, 2.4)), 2.2, 2.7, 0); g.cone(rope, 'nr', add(c, mul(x, 0.2)), add(c, mul(x, 0.8)), 2.6, 2.6, 0); continue; }
    g.tri(i % 3 ? clay : soot, `sh${i}`, add(c, mul(x, z)), add(c, mul(y, z * 0.9)), add(c, add(mul(x, -z * 0.6), mul(y, -z * 0.7))), 0.55, 0);
  }
  return light(g.sc, stuff, LOOSE.ax, LOOSE.ay, LOOSE.w, LOOSE.h, null, { rim: false }).px;
}
export const manKin = MAN;

/** WHERE HIS POT BURSTS: torn sheets of the cult's fire flung out from it over the floor (`burst`, 9 pictures), then the floor burning (`burn`, 8 round) and dying down (`low`, 8 round):
 *  low tongues, thickest along the edge of what burns (1.4 tiles: the rules' own reach), few in the middle, so that a hero in it is seen. Two halves: what lies behind one who
 *  stands in it, with the scorched floor, and what stands before him. */
export const FIRE: Canvas = { w: 160, h: 136, ax: 80, ay: 88 };
export const FIRE_ROW = [['burst', 9], ['burn', 8], ['low', 8]] as const;
export function paintFire(what: 'burst' | 'burn' | 'low', i: number, front: boolean): Px {
  const { fig: g, stuff } = begin(45), L = light(g.sc, stuff, FIRE.ax, FIRE.ay, FIRE.w, FIRE.h, null, { rim: false }), px = L.px, RX = 1.4 * 45.25, RY = RX / 2, k = what === 'burst' ? (i + 0.6) / 9 : 1, go = 1 - (1 - k) ** 2.4;
  const dot = (x: number, y: number, c: readonly [number, number, number]): void => { const X = Math.round(x), Y = Math.round(y); if (X >= 0 && Y >= 0 && X < px.w && Y < px.h) px.d.set([c[0], c[1], c[2], 255], (Y * px.w + X) * 4); };
  if (!front) for (let y = -RY - 3; y <= RY + 3; y++) for (let x = -RX - 5; x <= RX + 5; x++) {
    // (the scorched floor: broken at its edge, seams of ember in it; its dots stand apart, the floor seen between them)
    const a = Math.atan2(y / RY, x / RX), r = Math.hypot(x / RX, y / RY) / (Math.max(0.12, go) * (0.94 + 0.09 * Math.sin(a * 7 + 1) + 0.06 * Math.sin(a * 13))), n = hash(Math.floor((x + 2 * Math.sin(y * 1.7)) / 2), Math.floor(y / 2), 41);
    if (r > 1) continue;
    const X = Math.round(x) + FIRE.ax, Y = Math.round(y) + FIRE.ay;
    if (n > 0.95 - (what === 'low' ? 0 : 0.03)) dot(X, Y, hash(i, Math.floor(x / 3) + 9 * Math.floor(y / 2), 43) > 0.5 ? [232, 100, 66] : [150, 40, 70]);
    else if (r < 0.8 + 0.4 * n && (X + Y) % 2 === 0) dot(X, Y, n > 0.5 ? [46, 26, 50] : [30, 18, 42]);
  }
  const T: { x: number; y: number; s: number; w: readonly [number, number]; n: number }[] = [];
  if (what === 'burst') {
    for (let n = 0; n < 24; n++) { const a = (n / 24) * TAU + 0.25 * hash(n, 1, 51), r = go * (0.72 + 0.3 * hash(n, 2, 51)), s = (1.55 + 0.9 * hash(n, 3, 51)) * (1 - 0.68 * k); T.push({ x: Math.cos(a) * r * RX, y: Math.sin(a) * r * RY, s, w: [Math.cos(a) * 1.5 * (1 - k), -0.65 - 0.5 * k + 0.35 * Math.sin(a) * (1 - k)], n }); }
    if (i < 4) for (let n = 0; n < 5; n++) T.push({ x: (n - 2) * 9, y: 3 - 3 * (n % 2), s: [2.4, 3.1, 2.3, 1.2][i] * (1 - 0.14 * Math.abs(n - 2)), w: [(n - 2) * 0.34, -1.05], n: n + 40 });
  } else {
    const z = what === 'low' ? 0.42 : 1;
    for (let n = 0; n < 24; n++) { const a = (n / 24) * TAU + 0.3 * hash(n, 1, 53), r = 0.8 + 0.16 * hash(n, 2, 53); T.push({ x: Math.cos(a) * r * RX, y: Math.sin(a) * r * RY, s: (0.62 + 0.7 * hash(n, 3, 53)) * z, w: [0.25 * (hash(n, 4, 53) - 0.5), -1], n }); }
    for (let n = 0; n < 9; n++) { const a = hash(n, 1, 55) * TAU, r = 0.62 * Math.sqrt(hash(n, 2, 55)); T.push({ x: Math.cos(a) * r * RX, y: Math.sin(a) * r * RY, s: (0.3 + 0.25 * hash(n, 3, 55)) * z, w: [0, -1], n: n + 60 }); }
  }
  T.sort((a, b) => a.y - b.y);
  for (const t of T) if (t.y > 4 === front) blaze(L, FIRE.ax + t.x, FIRE.ay + t.y, 1, t.s, t.w, mod((what === 'burst' ? i / 6 : i / 8) + hash(t.n, 5, 57), 1), t.n);
  return px;
}
