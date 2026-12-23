// THE CAMEL RAIDER OF THE OASIS TOWN (big: with his beast nearly three times the hero's height): one of the dunes' raiders, the same ink
// blue cloth and blood-red sash, wrapped to the eyes, on a WAR CAMEL: huge, shabby, spiteful. Its winter coat comes off it in rags; a net
// of red cord hung with bells and tassels lies over its neck and its rump, lames of brass on its breast, a crimson saddle cloth to its
// belly; its head carried high and looked down along, a jaw that never stops, long yellow teeth. He reaches out of the saddle with a
// hooked pole as long as the beast. BY OUTLINE: the hump and the man on it, the swan's neck, the four stilts, the hook.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Px } from '../engine/px';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, bend, dot3, easeIn, easeOut, hash, jointsOf, keyed, lerp3, linear, mod, reach, seg, shadeOf, smooth, stride } from './desert_kit';
import type { Canvas, Clip, ManPose, Seg } from './desert_kit';
import { BRASSY, IRON, OXBLOOD, WOOD, grain, grit, sized, thicken, wayOf } from './town_kit';
import type { Tongue } from './town_kit';
import { MAN, RIDER_POLE, riderInto } from './town_rider';

export const CM_CANVAS: Canvas = { w: 600, h: 520, ax: 300, ay: 340 };
const COAT: Ramp = ['#43262f', '#80543f', '#b98a5c', '#e0ba82', '#fbe6b8'];
const RAGS: Ramp = ['#2e1a22', '#58382e', '#8c5e40', '#b88858', '#dcb47c'];
const LIP: Ramp = ['#341a24', '#5c343a', '#8a5a54', '#b28474', '#d4ac94'];
const TEETH: Ramp = ['#7c5a28', '#b48c3c', '#e4c460', '#f8e48c', '#fff6c0'];
const INKBLUE: Ramp = ['#090a1c', '#161d44', '#2a3a74', '#465aa4', '#8498d8'];
const HIDE: Ramp = ['#160e12', '#2c1c1e', '#4c3230', '#744e42', '#a0765e'];

export interface CmPose {
  /** The beast's trunk moved, pitched nose down (+), leant to its left (degrees). */
  at: V3;
  pitch: number;
  roll: number;
  /** Its neck's four lengths, each its angle over level (degrees), and turned to its left; its head's own (nose up +); its jaw. */
  neck: readonly [number, number, number, number];
  turn: number;
  nose: number;
  gape: number;
  chew: number;
  /** Its feet: fore left, fore right, hind left, hind right. */
  feet: readonly [V3, V3, V3, V3];
  tail: number;
  /** What hangs on them both blows to. */
  wind: V3;
  /** The rider on it, his hands and feet told from the middle of the saddle; the pole's way from his right fist, how much is behind it. */
  man: ManPose | null;
  pole: V3;
  butt: number;
  /** What hangs on it swings (a beat behind the body): added to its fall. Its cheeks full (0 to 1); its lips blown out; dead. */
  sw: V3;
  cheek: number;
  dead: number;
  /** What its feet tear up (0 to 1). */
  dust: number;
}
const SEAT: V3 = [-2, 0, 116];
/** STANDING OVER HIM: its weight on three legs, its neck up in its S, its nose in the air, chewing; the rider at his ease, the pole up. */
export const CM_STAND: CmPose = {
  at: [0, 0, 0], pitch: 0, roll: 0, neck: [-22, 34, 72, 82], turn: 10, nose: 4, gape: 0.3, chew: 1,
  feet: [[30, 9, 0], [22, -10, 0], [-24, 10, 0], [-34, -10, 0]], tail: 0, wind: [-0.25, 0.05, 0],
  man: { hip: [0, 0, 0], hips: [4, 0, 0], chest: [10, 0, -8], head: [6, 0, 10], handR: [11, -21, 13], handL: [19, 4, 11], footR: [18, -17, -14], footL: [18, 17, -14], outR: -8, outL: 8, kneeR: [0.8, -0.8, 0.6], kneeL: [0.8, 0.8, 0.6], elbowR: [-0.6, -0.8, -0.2], elbowL: [-0.6, 0.8, -0.3] },
  pole: norm([0.1, -0.24, 1]), butt: 38, dust: 0, sw: [0, 0, 0], cheek: 0, dead: 0,
};
/** RUNNING HIM DOWN, at its longest: forelegs flung out before it, hind legs gone from under it, its neck shot out level, its mouth wide;
 *  the rider hung out of the saddle on its right side with the pole driven ahead of the beast's own nose, the hook at a man's height. */
export const CM_CHARGE: CmPose = {
  at: [8, 0, 0], pitch: -10, roll: -4, neck: [4, 20, 26, 12], turn: 0, nose: 6, gape: 1, chew: 0,
  feet: [[84, 8, 30], [36, -10, 34], [-62, 9, 3], [-80, -9, 15]], tail: 60, wind: [-1.3, 0.05, 0.4],
  man: { hip: [3, -5, 1], hips: [26, -24, 10], chest: [34, -30, 14], head: [-92, 36, -14], handR: [37, -35, -4], handL: [24, 5, 17], footR: [-4, -20, -14], footL: [12, 16, -10], toeR: 20, outR: -20, outL: 6, kneeR: [0.9, -0.7, 0.3], kneeL: [0.8, 0.8, 0.6], elbowR: [0, -0.8, 0.6], elbowL: [-0.6, 0.6, 0.5] },
  pole: norm([1, -0.62, -0.55]), butt: 24, dust: 1, sw: [-1, 0.1, 0.4], cheek: 0, dead: 0,
};
const LEN = [17, 20, 21, 15] as const;
const POLE = RIDER_POLE;
/** It was built a size smaller than it stands. */
const BIG = 1.1;
function trunk(Q: CmPose): { T: Seg; neck: V3[]; H: Seg } {
  const T = seg([0, 0, 84], Q.pitch, Q.roll, 0, Q.at);
  const neck: V3[] = [T.to([29, 0, 85])];
  Q.neck.forEach((a, i) => {
    const y = Q.turn * D * ((i + 1) / 4);
    neck.push(add(neck[i], mul(T.way([Math.cos(a * D) * Math.cos(y), Math.cos(a * D) * Math.sin(y), Math.sin(a * D)]), LEN[i])));
  });
  // (its head's own lengths: `f` along its muzzle from where the neck takes it)
  return { T, neck, H: seg([0, 0, 0], -Q.nose, 0, Q.turn, neck[4], STILLSEG) };
}
const STILLSEG: Seg = { to: (q) => q, way: (v) => v, back: (p) => p };
const manOf = (Q: CmPose): ReturnType<typeof jointsOf> => {
  const { T } = trunk(Q);
  const S = T.to(SEAT);
  const M = Q.man ?? CM_STAND.man!;
  const w = (v: V3): V3 => add(S, v);
  return jointsOf(MAN, { ...M, hip: add(M.hip, [S[0], S[1], S[2] - MAN.hipU + 3]), handR: w(M.handR), handL: w(M.handL), footR: w(M.footR), footL: w(M.footL) });
};
/** The hook of his pole, the beast's breast, its feet. */
export const cmHook = (Q: CmPose): V3 => mul(add(manOf(Q).arm.R.fist, mul(norm(Q.pole), POLE - Q.butt)), BIG);
export const cmChest = (Q: CmPose): V3 => mul(trunk(Q).T.to([26, 0, 84]), BIG);

export function camelRaider(yaw: number, pose: Partial<CmPose> = {}, C: Canvas = CM_CANVAS): Drawn {
  const Q = { ...CM_STAND, ...pose };
  const g = new Fig(yaw);
  g.whole = sized(BIG);
  const { T, neck, H } = trunk(Q);
  const J = manOf(Q);
  const W = Q.wind;
  const down = (k = 1): V3 => norm(add([0, 0, -1], mul(W, k)));
  const coat = g.sc.mat({ ramp: COAT, crease: 0.34, paint: (h: Hit) => {
    const p = g.own(h);
    const t = h.prim.tag ?? '';
    if (t === 'trunk') {
      const q = T.back(p);
      // (THE NET over its rump and its shoulder: red cord in lozenges, a gold bell at each knot)
      if ((q[0] < -13 && q[2] > 78) || (q[0] > 14 && q[2] > 86)) {
        const a = Math.atan2(q[1], q[2] - 84) * 15;
        const u = mod((q[0] + a) / 10, 1);
        const v = mod((q[0] - a) / 10, 1);
        if (u < 0.3 && v < 0.3) return BRASSY[h.tone > 1 ? 4 : 3];
        if (u < 0.21 || v < 0.21) return shadeOf(OXBLOOD, h.tone - (u < 0.07 || v < 0.07 ? 1 : 0));
      }
    }
    // (the coat: shabby, bare in patches, matted in others)
    const n = grain(p[0] * 0.22 + 30, (p[2] + p[1] * 0.6) * 0.2 + 30, 3);
    const s = mod(p[2] * 0.62 + p[0] * 0.3 + Math.sin(p[0] * 0.5) * 1.3, 3.4);
    if (n > 0.7) return shadeOf(RAGS, h.tone + 0.4);
    return s < 0.62 && n > 0.34 ? shadeOf(COAT, h.tone - 1) : null;
  } });
  const rag = g.sc.mat({ ramp: RAGS, crease: 0.3 });
  const lip = g.sc.mat({ ramp: LIP });
  const teeth = g.sc.mat({ ramp: TEETH, crease: 0 });
  const maw = g.sc.mat({ ramp: ['#2a0614', '#48101e', '#74202c', '#a03c40', '#c05c54'] });
  const brass = g.sc.mat({ ramp: BRASSY });
  const iron = g.sc.mat({ ramp: IRON, crease: 0.2 });
  const cord = g.sc.mat({ ramp: OXBLOOD });
  const dark = g.sc.mat({ ramp: HIDE });
  const wood = g.sc.mat({ ramp: WOOD, crease: 0 });
  const rug = g.sc.mat({ ramp: OXBLOOD, crease: 0.2, paint: (h: Hit) => {
    const q = T.back(g.own(h));
    const e = Math.min(q[0] + 21, 16 - q[0]);
    if (h.prim.tag === 'hem' || e < 2.4) return shadeOf(BRASSY, h.tone);
    // (woven stars down it, gold and ink)
    const a = mod(q[0] + 2.5, 11) - 5.5;
    const b = mod(q[2] + 3, 11) - 5.5;
    const r = Math.abs(a) + Math.abs(b);
    return r < 1.6 ? INKBLUE[2] : r < 3.7 ? shadeOf(BRASSY, h.tone - 0.4) : r > 5 && r < 5.9 ? OXBLOOD[1] : null;
  } });
  const tuft = (a: V3, way: V3, r: number, piece = 'tuft', m = rag): void => g.cone(m, piece, a, add(a, way), r, 0.35, 0.5);
  /** A tassel under a gold bell. */
  const tassel = (p: V3, long: number, n: number): void => {
    const w = norm(add(down(0.6), mul(Q.sw, 0.8 + (n % 3) * 0.22)));
    const b = add(p, mul(w, 2));
    g.cone(brass, 'bell' + (n % 4), p, b, 0.9, 1.7, 0.2);
    g.cone(cord, 'tass' + (n % 4), b, add(b, mul(w, long)), 1.1, 1.5, 0.3);
  };

  // ITS TRUNK: a deep chest, a belly drawn up, the hump, bones of hips
  g.ell(coat, 'body', [0, 0, 85], [32, 15.5, 18], 3, 'trunk', T);
  g.ell(coat, 'body', [20, 0, 82], [16.5, 15, 21], 4, 'trunk', T);
  g.ell(coat, 'body', [-25, 0, 87], [14.5, 13.8, 16], 4, 'trunk', T);
  g.cone(coat, 'body', [-2, 0, 98], [-6, 0, 114], 15.5, 8.5, 5, 'trunk', T);
  // ITS NECK, a swan's, heavy where it leaves the breast; a beard of rags all down under it, a mane of them behind
  g.rod(coat, 'neck', neck, [14, 11.6, 9.2, 7.6, 6.6], 3, 'neck');
  for (let i = 0; i < 22; i++) {
    const k = i / 22;
    const n = Math.min(3, Math.floor(k * 4));
    const p = lerp3(neck[n], neck[n + 1], k * 4 - n);
    const w = norm(sub(neck[n + 1], neck[n]));
    const under = norm(cross(cross(w, [0, 0, 1]), w));
    const r = 13 - k * 6.6;
    const s = (hash(i, 1, 5) - 0.5) * 6;
    tuft(add(p, add(mul(under, -r * 0.82), [0, s, 0])), mul(norm(add(add(down(0.9), mul(under, -0.35)), [0, s * 0.05, 0])), 7 + hash(i, 2, 5) * 6), 2.5);
    if (i > 6) tuft(add(p, mul(under, r * 0.7)), add(mul(under, 3.4), add(mul(w, -4.5), mul(W, 2))), 1.9, 'mane');
  }
  // (rags of winter coat: on the hump, at the elbows, under the breast, at the thighs)
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; tuft(T.to([-13 + 5 * Math.cos(a), 7 * Math.sin(a), 113 + hash(i, 3, 5) * 3]), add(mul(W, 4), [-5, Math.sin(a) * 4, 5 - i % 3]), 2.4); }
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1; tuft(T.to([(i < 8 ? 13 : i < 16 ? -34 : -12) + (i % 8) * 2.4, s * (i < 16 ? 11.5 : 9), 70 + hash(i, 4, 5) * 6 + (i < 8 || i > 15 ? -2 : 4)]), mul(norm(add(down(0.8), [0, s * 0.2, 0])), 9 + hash(i, 5, 5) * 7), 3.1); }
  for (const [i, p] of Q.feet.entries()) { const a = T.to(i < 2 ? [22, i % 2 ? -14 : 14, 66] : [-27, i % 2 ? -15 : 15, 72]); void p; for (const k of [-1, 0, 1]) tuft(add(a, [k * 4, 0, Math.abs(k) * 2]), mul(down(0.7), 10 - Math.abs(k) * 2), 3); }
  // ITS LEGS: stilts, a knob of a knee with its callus, two great flat toes
  Q.feet.forEach((ft0, i) => {
    const s = i % 2 ? -1 : 1;
    const fore = i < 2;
    const p = 'leg' + i;
    const root = T.to(fore ? [21, s * 8.4, 76] : [-25, s * 7.6, 82]);
    const ank = reach(root, add(ft0, [0, 0, 5]), fore ? 74 : 82);
    if (fore) {
      const kn = bend(root, ank, 38, 37, [1, 0, 0.1]);
      g.cone(coat, p, root, kn, 9.4, 4.7, 3, 'leg');
      g.ell(rag, p + 'k', add(kn, [1.2, 0, 0]), [4.6, 4.9, 5.4], 1);
      g.cone(coat, p, kn, ank, 4.3, 3.4, 1.4, 'leg');
      g.cone(dark, p + 'b', lerp3(kn, ank, 0.5), lerp3(kn, ank, 0.78), 4.6, 4.4, 0.3);
    } else {
      const st = bend(root, ank, 33, 52, [1, s * 0.12, 0.3]);
      const hk = add(lerp3(st, ank, 0.5), mul(norm(add(cross(norm(sub(ank, st)), [0, 1, 0]), [0, 0, 0.2])), dot3(cross(norm(sub(ank, st)), [0, 1, 0]), [1, 0, 0]) > 0 ? -7 : 7));
      g.cone(coat, p, root, st, 12.5, 7.4, 3, 'leg');
      g.cone(coat, p, st, hk, 7, 4.3, 2, 'leg');
      g.cone(coat, p, hk, ank, 4.2, 3.4, 1.4, 'leg');
    }
    const lift = ft0[2] > 4;
    const f: V3 = lift ? norm([1, 0, fore ? -0.35 : -1.3]) : [1, 0, 0];
    const u: V3 = lift ? norm(cross(f, [0, 1, 0])) : [0, 0, 1];
    const up = u[2] < 0 ? mul(u, -1) : u;
    for (const k of [1, -1]) {
      g.ellOn(coat, p + 't' + k, add(ank, add(mul(f, 3), add(mul(up, -3.2), [0, k * 2.3, 0]))), mul(f, 7), [0, 3.7, 0], mul(up, 2.7), 0.4, 'leg');
      g.cone(dark, p + 'n' + k, add(ank, add(mul(f, 8), add(mul(up, -3), [0, k * 2.6, 0]))), add(ank, add(mul(f, 10.4), add(mul(up, -4.2), [0, k * 2.8, 0]))), 1.4, 0.8, 0.2);
    }
  });
  // ITS TAIL
  { const r = T.to([-37, 0, 90]); const a = (-80 + Q.tail) * D; const w: V3 = [-Math.cos(a), 0, Math.sin(a)]; const e = add(r, mul(w, 21)); g.rod(coat, 'tail', [r, add(r, mul(w, 11)), e], [2.4, 1.6, 1.2], 0.6, 'leg'); for (const k of [-1, 0, 1]) tuft(e, add(mul(w, 9), add([0, k * 2.4, 0], mul(W, 3))), 1.8, 'tailend'); }
  // THE SADDLE CLOTH over the hump and down both flanks, gold at its hem, tassels along it
  for (const s of [1, -1]) {
    const row = (f: number): V3[] => [[f, s * 2, 118], [f, s * 11.8, 110], [f, s * 17.0, 98], [f, s * 18.4, 86], [f, s * 18.6, 72]].map((v, j) => add(T.to(v as unknown as V3), mul([Q.sw[0], s * Math.abs(Q.sw[1]) + s * Math.max(0, Q.sw[2]) * 0.8, Math.max(0, Q.sw[2]) * 0.7], Math.max(0, j - 1) ** 1.5 * 1.7)));
    for (let i = 0; i < 6; i++) {
      const a = row(-22 + i * 6.4);
      const b = row(-22 + (i + 1) * 6.4);
      for (let j = 0; j < 4; j++) { g.tri(rug, 'rug' + s, a[j], b[j], b[j + 1], 0.9, 0.4); g.tri(rug, 'rug' + s, a[j], b[j + 1], a[j + 1], 0.9, 0.4); }
      g.cone(rug, 'rughem' + s, a[4], b[4], 1.3, 1.3, 0.2, 'hem');
      tassel(add(lerp3(a[4], b[4], 0.5), [0, s * 0.6, -1]), 6, i);
    }
    // (the net's hem, on the rump and on the shoulder)
    for (let i = 0; i < 4; i++) tassel(T.to([-37 + i * 4, s * (9.5 + i * 1.8), 79 - i * 0.6]), 5.5, i + 1);
    for (let i = 0; i < 3; i++) tassel(T.to([13 + i * 7.5, s * (18 - i * 2.2), 69.5 - i * 1.5]), 5.5, i + 2);
  }
  // (the saddle: a wooden frame, a horn before and behind, a fleece)
  g.ell(rag, 'fleece', [-3, 0, 118.5], [13, 8.5, 3.6], 0.8, undefined, T);
  for (const [f, l] of [[10, 3], [-17, -4]] as const) { g.cone(wood, 'horn' + f, T.to([f, 0, 113]), T.to([f + l, 0, 129]), 2.2, 1.6, 0.4); g.ell(brass, 'knob' + f, [f + l, 0, 130], [2.3, 2.3, 2.3], 0.2, undefined, T); }
  // (his pots, slung behind the saddle on cords: they swing, and they clatter)
  const pot = g.sc.mat({ ramp: ['#3a120e', '#7a2e1a', '#bc5a2c', '#ee9450', '#ffd89a'] });
  for (const s of [1, -1]) for (const k of [0, 1]) {
    const p = T.to([-19 - k * 6, s * (12 - k), 109 - k * 3]);
    const w = norm(add([0, s * 0.35, -1], mul(Q.sw, 1.0 + k * 0.3)));
    const c = add(p, mul(w, 13 + k * 4));
    g.cone(cord, 'pcord' + s + k, p, c, 0.7, 0.7, 0.1);
    g.ell(k ? brass : pot, 'pot' + s + k, c, k ? [3.4, 3.4, 3.8] : [4.6, 4.6, 4.2], 0.2);
    g.cone(k ? brass : pot, 'pot' + s + k, add(c, mul(w, -3.4)), add(c, mul(w, -5.6)), 2.0, 2.9, 0.3);
  }
  // ITS BREAST: a collar of brass scales round the root of its neck and down over the breast, red at its edge, a row of spikes on it
  {
    const a0 = lerp3(neck[0], neck[1], 0.35);
    const a1 = lerp3(neck[1], neck[2], 0.3);
    const w = norm(sub(a1, a0));
    const y = norm(cross([0, 0, 1], w));
    const z = cross(w, y);
    const long = Math.sqrt(dot3(sub(a1, a0), sub(a1, a0)));
    const lames = g.sc.mat({ ramp: BRASSY, crease: 0.3, paint: (h: Hit) => {
      const v = sub(g.own(h), a0);
      const u = dot3(v, w);
      const a = Math.atan2(dot3(v, y), dot3(v, z)) * 14;
      if (u > long + 4.5 || u < -7) return shadeOf(OXBLOOD, h.tone);
      const row = Math.floor(u / 5.4);
      const k = u / 5.4 - row;
      const c = mod(a / 5.6 + (row % 2) * 0.5, 1) - 0.5;
      if (k > 0.8 - c * c * 1.3) return shadeOf(BRASSY, h.tone - 2.2);
      return Math.hypot(c * 5.6, (k - 0.35) * 5.4) < 0.9 ? IRON[3] : hash(Math.floor(a / 5.6 + (row % 2) * 0.5), row, 4) > 0.78 ? shadeOf(BRASSY, h.tone - 1) : null;
    } });
    g.cone(lames, 'collar', a0, a1, 16.6, 13.6, 0.3);
    for (let m = 0; m < 9; m++) {
      const a = ((m - 4) / 9) * TAU * 0.8 + Math.PI;
      const n = add(mul(y, Math.sin(a)), mul(z, Math.cos(a)));
      const c = add(lerp3(a0, a1, 0.75), mul(n, 13.6));
      g.cone(iron, 'spk' + m, c, add(c, add(mul(n, 6.5), mul(w, 2))), 1.6, 0.3, 0.1);
    }
  }
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) {
    // (and three round plates down each shoulder, each hung from the last)
    const c = T.to([13 + i * 7.5, s * (18.4 - i * 1.9), 76 - i * 1.5]);
    const n = norm(T.way([0.25 + i * 0.22, s, 0.1]));
    const x = norm(cross([0, 0, 1], n));
    g.ellOn(brass, 'pl' + s + i, c, mul(x, 5.6), mul(cross(n, x), 7.4), mul(n, 1.9), 0.2);
    g.ellOn(iron, 'pb' + s + i, add(c, mul(n, 1.6)), mul(x, 2), mul(cross(n, x), 2), mul(n, 1.8), 0.1);
  }
  // ITS HEAD: long, flat, the brow heavy over a half-shut eye, a split lip hung over the yellow teeth
  g.ell(coat, 'head', [2, 0, 2.5], [9, 7.2, 7.4], 1.6, 'head', H);
  g.cone(coat, 'head', [6, 0, 2.6], [22, 0, -1], 6.2, 4.8, 1.8, 'head', H);
  if (Q.cheek > 0.05) for (const s of [1, -1]) g.ell(coat, 'head', [11, s * 4.2, -0.6], [5 * Q.cheek, 4.4 * Q.cheek, 4.2 * Q.cheek], 1.6, 'head', H);
  g.ell(coat, 'head', [4.6, 0, 7.2], [4.6, 5.8, 2.2], 1.2, 'head', H);
  const jw = seg([5, 0, -2.6], 4 + Q.gape * 33, 0, 0, [0, Q.chew * 2.2, 0], H);
  g.cone(coat, 'jaw', [4, 0, -4], [21, 0, -3.8], 4, 3.1, 1, 'head', jw);
  if (Q.gape > 0.15) g.cone(maw, 'maw', [7, 0, -2.6], [18, 0, -2.6 - Q.gape * 2], 2.6 + Q.gape * 1.2, 2.2, 0.3, undefined, H);
  for (const s of [1, -1]) {
    g.ell(lip, 'lip' + s, [22.6, s * 2.2, -1.6 + Q.gape * 1.2], [3.5, 2.5, 3.3], 0.6, undefined, H);
    g.cone(dark, 'nos' + s, H.to([23.2, s * 3.0, 1.4]), H.to([21, s * 3.7, 1.9]), 0.6, 0.45, 0.1);
    for (const [f, l] of [[20.4, 3.4], [17.6, 2.4], [15.0, 2.0]] as const) g.cone(teeth, 'tu' + s, H.to([f, s * 2.3, -2.6]), H.to([f + 0.5, s * 2.3, -2.8 - l]), 1.15, 0.85, 0.1);
    for (const [f, l] of [[20.2, 4.2], [17.8, 3.4], [15.4, 2.4]] as const) g.cone(teeth, 'tl' + s, jw.to([f, s * 1.7, -2.6]), jw.to([f + 1.3, s * 1.9, -2.6 + l]), 1.15, 0.95, 0.1);
    // (the eye: dark, long-lashed, a glint of the enemy's gold; a lid half down over it)
    const eye = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h: Hit) => (Q.dead >= 1 ? RAGS[0] : h.tone > 2 ? FLAME[4] : FLAME[3]) });
    g.ell(eye, 'eye' + s, [6.8, s * 6.6, 3.4], [2.5, 1.5, 1.7], 0.05, undefined, H);
    g.cone(rag, 'lid' + s, H.to([4, s * 6.2, 7.2]), H.to([10.4, s * 6.2, 5.4]), 1.3, 1.1, 0.3);
    g.cone(coat, 'ear' + s, H.to([-3, s * 4.4, 7]), H.to([-7, s * 7.6, 10.5]), 2.0, 0.6, 0.3, 'head');
  }
  g.ell(lip, 'chin', [21.4, 0, -4], [2.7, 2.6, 2.2], 0.6, undefined, jw);
  for (let i = 0; i < 5; i++) tuft(H.to([-2 + i * 0.6, (i - 2) * 2, 8]), [-3 + W[0] * 3, (i - 2) * 1.4, 4.6], 1.9, 'crown');
  // (its head-stall: red bands, a brass plate on its brow, tassels at its cheeks, a plume)
  const band = (f: number, r: number, c: number): void => { for (let i = 0; i < 14; i++) { const q = (k: number): V3 => H.to([f, Math.cos((k / 14) * TAU) * r, c + Math.sin((k / 14) * TAU) * r * 0.98]); g.cone(cord, 'band' + f, q(i), q(i + 1), 0.95, 0.95, 0.1); } };
  band(14.5, 5.8, 0.6);
  band(0.2, 7.9, 2.3);
  g.boxOn(brass, 'brow', H.to([10, 0, 7.6]), H.way([5, 0, -1.3]), H.way([0, 2.6, 0]), H.way([0.2, 0, 0.8]), 0.5, 0.2);
  for (const s of [1, -1]) tassel(H.to([1, s * 8, -1]), 7, s + 2);
  { const p = H.to([3, 0, 9.4]); g.cone(brass, 'socket', p, add(p, H.way([0, 0, 3])), 1.5, 1.1, 0.1); for (const k of [-1, 0, 1]) g.cone(cord, 'plume', add(p, H.way([0, 0, 2.6])), add(p, add(H.way([0, k * 2.6, 10]), mul(W, 6))), 1.3, 1.9, 0.6); }
  // THE REINS
  if (!Q.man) { const a = H.to([14, 4.8, -1.4]); const w = norm(add([-0.3, 0.1, -1], Q.sw)); g.rod(dark, 'rein', [a, add(a, mul(w, 12)), add(add(a, mul(w, 24)), mul(Q.sw, 5))], [0.75, 0.75, 0.75], 0.2); }
  const L = J.arm.L.fist;
  if (Q.man) { const a = H.to([14, 4.8, -1.4]); const m = add(lerp3(a, L, 0.5), [0, 5, -7]); g.rod(dark, 'rein', [a, lerp3(lerp3(a, m, 0.5), m, 0.3), m, L], [0.75, 0.75, 0.75, 0.75], 0.2); }

  // THE RIDER: one of the dunes' raiders (town_rider.ts)
  if (Q.man) riderInto(g, J, { wind: W, pole: Q.pole, butt: Q.butt, rein: H.to([14, 4.8, -1.4]) });
  thicken(g, BIG);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead >= 1 ? null : ENEMY_RIM);
  if (Q.dust > 0) {
    // (the town's own dust, torn up behind each hind foot and under the fore one that comes down)
    const all: Tongue[] = [];
    for (let i = 0; i < 9; i++) {
      const f = Q.feet[i < 7 ? 2 + (i % 2) : 1];
      const p: V3 = [f[0] - 2 - hash(i, 1, 6) * 16, f[1] + (hash(i, 2, 6) - 0.5) * 16, 1];
      all.push({ at: p, way: wayOf(d, g, p, mul([-24 - hash(i, 3, 6) * 16, (hash(i, 4, 6) - 0.5) * 18, 5 + hash(i, 5, 6) * 13], Q.dust)), w: 3.6 + hash(i, 6, 6) * 2.6, seed: i + 3 });
    }
    grit(d, g, all, ['#6a5a80', '#8c7894', '#a48ca0', '#c8aca8'], Q.dust);
  }
  return d;
}

/** The rider's own chest: his is the body behind the hook. */
export const cmMan = (Q: CmPose): V3 => mul(manOf(Q).chest.to([0, 0, 40]), BIG);
/** Its feet as they are drawn. */
export const cmFeet = (Q: CmPose): V3[] => { const { T } = trunk(Q); return Q.feet.map((f, i) => { const root = T.to(i < 2 ? [21, (i % 2 ? -1 : 1) * 8.4, 76] : [-25, (i % 2 ? -1 : 1) * 7.6, 82]); return mul(sub(reach(root, add(f, [0, 0, 5]), i < 2 ? 74 : 82), [0, 0, 5]), BIG); }); };
export const camelFrame = (yaw: number, Q: CmPose): Px => camelRaider(yaw, Q).px;
// ------------------------------------------------------------------------------------------------ ITS MOVES
type Man = NonNullable<CmPose['man']>;
const REST = CM_STAND;
const EASY = REST.man as Man;
const FEET0 = REST.feet;
/** STANDING, 60 frames: its jaw going round and round, its eye on him; a foot shifted, the tail switched, a bell. */
const stands = (f: number): CmPose => {
  const a = (f / 60) * TAU;
  return { ...REST, at: [0, Math.sin(a) * 1.2, Math.sin(a * 2) * 0.5], roll: Math.sin(a) * 1.6, neck: [-22, 34 + Math.sin(a) * 3, 72 + Math.sin(a) * 4, 82 + Math.sin(a + 1) * 5], turn: 10 + Math.sin(a) * 12, nose: 4 + Math.sin(a) * 4, gape: 0.18 + 0.16 * Math.sin(a * 5), chew: Math.cos(a * 5), tail: Math.max(0, Math.sin(a * 2 + 1)) ** 3 * 50, sw: [Math.sin(a * 2) * 0.1, Math.sin(a - 0.6) * 0.22, 0], man: { ...EASY, chest: [10 + Math.sin(a) * 2, -Math.sin(a) * 3, -8] } };
};
/** ITS WALK, 40 frames: as camels go, both feet of one side and then of the other, the whole of it rolling like a boat, the head sawing. */
export const CM_PACE = 1.7 * 39.19 / 30;
const walks = (f: number): CmPose => {
  const p = f / 40;
  const go = (CM_PACE * 40) / BIG;
  const foot = (i: number, ph: number): V3 => { const [d, u] = stride(p + ph, 0.58, go, 11, 0); return [(i < 2 ? 27 : -28) + d, FEET0[i][1], u]; };
  const a = p * TAU;
  return { ...REST, at: [0, Math.sin(a) * 2.6, Math.sin(a * 2) * 1.6], roll: Math.sin(a) * 5, pitch: Math.sin(a * 2 + 1) * 1.6, neck: [-20 + Math.sin(a * 2) * 5, 34 + Math.sin(a * 2 + 0.6) * 7, 66 + Math.sin(a * 2 + 1) * 6, 74], turn: 0, nose: 2 - Math.sin(a * 2) * 5, gape: 0.2, chew: Math.sin(a * 3), feet: [foot(0, 0), foot(1, 0.5), foot(2, 0.08), foot(3, 0.58)], tail: 10, sw: [-0.2 - Math.sin(a * 2 - 0.9) * 0.3, Math.sin(a - 1) * 0.5, 0], man: { ...EASY, chest: [12, -Math.sin(a) * 6, -8] } };
};
/** ITS GALLOP, 16 frames a bound: all four feet gathered under it, then flung out its whole length; the neck pumps, long as it stretches, high as
 *  it gathers; and everything it carries is thrown up after it as it comes down. */
export const CM_FAST = 6.6 * 39.19 / 30;
const LOWRIDE: Man = { ...EASY, hip: [3, 0, 3], hips: [22, 0, 0], chest: [32, 0, 0], head: [-34, 0, 6], handR: [14, -19, 16], handL: [24, 5, 13] };
const gallop = (f: number, man: Man | null): CmPose => {
  const p = mod(f / 16, 1);
  const a = p * TAU;
  const go = (CM_FAST * 16) / BIG;
  const foot = (i: number, ph: number, x: number): V3 => { const [d, u] = stride(p + ph, 0.2, go, 26, 22); return [x + d, FEET0[i][1] * 0.95, u]; };
  const out = Math.sin(a - 0.9);
  const land = Math.max(0, Math.cos((p - 0.62) * TAU)) ** 6;
  return {
    ...REST, at: [out * 3, 0, 2 + Math.cos(a * 1 - 0.4) * 6 - land * 4], pitch: -2 - out * 11, roll: -2, neck: [-6 + out * 14, 26 - out * 10, 46 - out * 24, 40 - out * 26], turn: 0, nose: 2 + out * 6, gape: 0.55 + out * 0.4, chew: 0,
    feet: [foot(0, 0.5, 30), foot(1, 0.38, 26), foot(2, 0.98, -24), foot(3, 0.86, -28)], tail: 58 + out * 22, wind: [-1.15, 0.04, 0.3 + out * 0.15], sw: [-0.9 - Math.sin(a - 2.1) * 0.55, Math.sin(a - 1.6) * 0.3, 0.55 - Math.sin(a - 2.0) * 0.8], dust: 0.4 + land * 0.8,
    man: man && { ...man, hip: [man.hip[0], man.hip[1], man.hip[2] + 1.5 - Math.sin(a - 1.4) * 3], chest: [man.chest[0] + Math.sin(a - 1.4) * 4, man.chest[1], man.chest[2]] },
  };
};
/** THE HOOK, 40 frames, at the gallop: stood in his stirrups with the pole held right up and back over his head where all can see it (to 16); then
 *  down off that height, out and round before him, with all of him hung out of the saddle after it: 18; on past behind, and up again.
 *  Up the screen and to the left (`side` 3) it goes down over the OTHER flank: over this one the beast itself would hide it. */
export const CM_HIT = 18;
interface Reach { man: Man; pole: V3; butt: number }
const reaching = (side: number): ((f: number) => Reach) => {
  const y = side === 3 ? -1 : 1;
  const v = (p: V3): V3 => [p[0], p[1] * y, p[2]];
  const HIGH: Man = { ...LOWRIDE, hip: [-5, 0, 10], hips: [-4, 4 * y, -14 * y], chest: [-14, 12 * y, -34 * y], head: [4, -8 * y, 40 * y], handR: [-7, y > 0 ? -13 : 3, 42], elbowR: [-0.6, -0.8, 0.5], handL: [22, 5, 18] };
  const base: Reach = { man: LOWRIDE, pole: norm([0.3, -0.3, 1]), butt: 38 };
  return keyed<Reach>(base, [
    [0, {}], [9, { man: HIGH, pole: norm(v([-0.55, -0.3, 0.9])), butt: 34 }], [16, { man: { ...HIGH, hip: [-13, 0, 11], chest: [-28, 14 * y, -40 * y] }, pole: norm(v([-0.8, -0.35, 0.72])) }],
    [17, { man: { ...LOWRIDE, hip: [1, -3 * y, 6], hips: [14, -14 * y, -4 * y], chest: [16, -20 * y, -4 * y], head: [-22, 14 * y, 0], handR: v([12, -28, 26]) }, pole: norm(v([0.25, -1, 0.42])), butt: 26 }, linear],
    [18, { man: { ...(CM_CHARGE.man as Man), hips: [26, -24 * y, 10 * y], chest: [34, -30 * y, 14 * y], head: [-92, 36 * y, -14 * y], hip: [16, -7 * y, -1], handR: v([y > 0 ? 44 : 36, side === 0 ? -29 : -33, -2]) }, pole: norm(v([1, side === 0 ? -0.14 : -0.62, -0.55])), butt: 22 }, linear],
    [23, { man: { ...LOWRIDE, hip: [6, -6 * y, 1], hips: [24, -22 * y, 2 * y], chest: [30, -36 * y, -4 * y], head: [-60, 34 * y, 4 * y], handR: v([22, -38, -1]) }, pole: norm(v([0.5, -1, -0.5])) }, easeOut],
    [31, { pole: norm(v([-0.75, -0.8, -0.1])), man: { ...LOWRIDE, hips: [16, -10 * y, -10 * y], chest: [20, -20 * y, -20 * y], handR: v([-8, -27, 16]) } }], [40, { ...base }],
  ]);
};
const HOOKS = [0, 1, 2, 3].map(reaching);
const hooks = (f: number, side = 0): CmPose => { const h = HOOKS[side](f); const g = gallop(f, h.man); const lean = f > 14 && f < 28 ? -5 * (side === 3 ? -1 : 1) : 0; return { ...g, roll: g.roll + lean, pole: h.pole, butt: h.butt }; };
/** THE SPIT, 46 frames: it stops chewing. The neck goes up and back like a drawn bow, the cheeks fill, the eye does not leave him (to 20); then the
 *  whole neck is thrown out level with half the beast behind it, both forefeet stamped down: 23. And it goes on chewing. */
export const CM_SPIT = 23;
const spits = (f: number): CmPose => {
  const q = keyed<CmPose>(REST, [[0, { turn: 0 }], [5, { gape: 0, chew: 0, nose: 12, cheek: 0.3 }], [15, { at: [-8, 0, 1], pitch: -7, neck: [2, 66, 116, 104], nose: 34, cheek: 1, sw: [0.3, 0, 0] }], [20, { at: [-11, 0, 0], pitch: -9, neck: [6, 74, 128, 112], nose: 44, cheek: 1.25 }], [22, { at: [3, 0, -2], pitch: 2, neck: [-14, 24, 60, 40], nose: -4, cheek: 1, gape: 0.2, sw: [-0.6, 0, 0] }, linear], [23, { at: [13, 0, -5], pitch: 8, neck: [-10, 6, 8, 2], nose: 10, gape: 1, cheek: 0, sw: [-1, 0, 0.5] }, linear], [26, { neck: [-12, 0, 0, -4], nose: 6, sw: [0.8, 0, 0.5] }, easeOut], [33, { at: [4, 0, -1], pitch: 2, neck: [-20, 26, 56, 64], nose: 10, gape: 0.1, sw: [0.3, 0, 0] }], [46, { ...REST, turn: 0 }]])(f);
  const lift = (n: number): number => (f > 17 && f < 23 ? Math.sin(((f - 17) / 6) * Math.PI) * (n ? 11 : 15) : 0);
  const chew = f > 32 || f < 4;
  const man: Man = { ...EASY, chest: [10 - (f > 8 && f < 22 ? 12 : 0) * smooth((f - 8) / 6) + (f >= 22 ? 16 * Math.max(0, 1 - (f - 22) / 10) : 0), 0, -8] };
  const st = f >= 20 && f < 36 ? 7 * Math.min(1, (f - 20) / 3) * Math.min(1, (36 - f) / 5) : 0;
  return { ...q, man, feet: [[30 + st, 9, lift(0) + (st > 0 && st < 7 && f > 30 ? 2 : 0)], [22 + st, -10, lift(1) + (st > 0 && st < 7 && f > 30 ? 2 : 0)], FEET0[2], FEET0[3]], gape: chew ? 0.2 + 0.16 * Math.sin(f * 0.52) : q.gape, chew: chew ? Math.cos(f * 0.52) : 0, dust: f >= 23 && f < 30 ? 0.5 * (1 - (f - 23) / 7) : 0 };
};
/** THE KICK, 40 frames: it does not look. The hind leg on his side is drawn up to the belly, the whole beast leaning off it, still chewing; then
 *  straight out sideways, at the height of a man's chest: 17. Then it sets the foot down as if nothing had been. */
export const CM_KICK = 17;
const kicks = (f: number): CmPose => {
  const q = keyed<{ foot: V3; roll: number; at: V3; tail: number; sw: V3; nose: number }>({ foot: FEET0[3], roll: 0, at: [0, 0, 0], tail: 0, sw: [0, 0, 0], nose: 4 }, [[0, {}], [10, { foot: [-12, -9, 36], roll: 12, at: [3, 6, 0], tail: 30, sw: [0, 0.4, 0], nose: 9 }], [14, { foot: [-9, -7, 40], roll: 15, at: [4, 8, -1] }], [16, { foot: [-24, -52, 44], roll: 5, at: [0, 2, 0], tail: 70 }, linear], [17, { foot: [-32, -78, 46], roll: 19, at: [1, 7, -2], sw: [0, 1, 0.6] }, linear], [21, { foot: [-32, -74, 42], sw: [0, -0.8, 0.4] }], [30, { foot: [-34, -22, 14], roll: 2, at: [0, 1, 0], tail: 10, sw: [0, 0.3, 0] }], [35, { foot: FEET0[3], roll: 0, at: [0, 0, -1.5], sw: [0, 0, 0], nose: 14 }], [40, { at: [0, 0, 0], nose: 4 }]])(f);
  return { ...REST, turn: 0, at: q.at, roll: q.roll, tail: q.tail, sw: q.sw, nose: q.nose, feet: [FEET0[0], FEET0[1], FEET0[2], q.foot], gape: 0.18 + 0.16 * Math.sin(f * 0.62), chew: Math.cos(f * 0.62), man: { ...EASY, chest: [10, -q.roll * 0.8, -8] } };
};
const hurts = keyed<CmPose>({ ...REST, turn: 0 }, [[0, {}], [3, { at: [-7, 0, 1], pitch: -9, neck: [10, 62, 100, 96], nose: 30, gape: 1, chew: 0, roll: 7, sw: [0.8, 0.5, 0.5] }, linear], [8, { at: [-3, 0, -3], pitch: 3, neck: [-18, 24, 56, 60], nose: -4, sw: [-0.5, -0.4, 0] }], [16, { ...REST, turn: 0 }]]);
/** WITHOUT HIM: it runs through the lot of them by itself, and lets fly with both hind feet at whoever is behind it, friend or foe: 9 of 22. */
export const CM_WILD = 9;
const bucks = (f: number): CmPose => {
  const q = keyed<CmPose>({ ...REST, man: null, turn: 0 }, [[0, {}], [4, { at: [0, 0, -7], pitch: -8, neck: [4, 50, 80, 74], nose: 14, sw: [0, 0, -0.2] }], [7, { at: [9, 0, 3], pitch: 26, neck: [-40, -14, 10, 18], nose: -20, gape: 0.7, sw: [0.3, 0, 0.8] }, linear], [9, { at: [13, 0, 4], pitch: 35, neck: [-52, -26, 0, 10], nose: -24, gape: 1, sw: [0.4, 0, 1.4], tail: 120 }, linear], [12, { pitch: 32 }], [17, { at: [3, 0, -4], pitch: 3, neck: [-20, 34, 64, 60], nose: 6, sw: [0, 0, 0.9], tail: 40 }], [22, { ...REST, man: null, turn: 0 }]])(f);
  const h = keyed<{ a: V3; b: V3 }>({ a: FEET0[2], b: FEET0[3] }, [[0, {}], [4, {}], [7, { a: [-26, 9, 52], b: [-30, -9, 48] }, linear], [9, { a: [-92, 11, 88], b: [-88, -12, 80] }, linear], [12, { a: [-91, 10, 85], b: [-86, -11, 77] }], [17, { a: FEET0[2], b: FEET0[3] }, easeIn], [22, {}]])(f);
  return { ...q, chew: 0, feet: [FEET0[0], FEET0[1], h.a, h.b], dust: f > 16 ? 0.7 : 0.2 };
};
/** ITS DEATH, 66 frames, as camels lie down: the forelegs go at the knee and its breast drops on them (12); the hind legs fold and the rest of it
 *  comes down behind (26), its kit all thrown up and down again; the neck sways up once more, looks for him, and is laid along the stones. */
const falls = (f: number): CmPose => {
  const q = keyed<CmPose>({ ...REST, man: null, turn: 0 }, [
    [0, {}], [4, { at: [-4, 0, 1], pitch: -8, neck: [10, 60, 96, 90], nose: 26, gape: 1, sw: [0.5, 0, 0.3] }, linear], [12, { at: [8, 0, -31], pitch: 33, neck: [-24, 30, 60, 66], nose: 6, sw: [0.3, 0, 1.1] }, easeIn], [14, { at: [8, 0, -29], sw: [0, 0, -0.3] }], [18, { at: [8, 0, -32], pitch: 35 }],
    [26, { at: [2, 0, -61], pitch: 0, neck: [-6, 44, 76, 70], nose: 14, sw: [0, 0.3, 1.3], roll: 0 }, easeIn], [28, { at: [2, 0, -58], sw: [0, 0, -0.2] }], [31, { at: [2, 0, -61] }], [40, { neck: [10, 60, 92, 84], turn: 26, nose: 10, gape: 0.4 }], [52, { neck: [-14, -10, -4, -2], turn: 34, nose: -2, gape: 0.55, roll: 7 }, easeIn], [54, { neck: [-13, -6, 0, 2], nose: 4 }], [57, { neck: [-14, -10, -4, -2], nose: -2, dead: 1 }], [66, {}]])(f);
  const k = smooth((f - 4) / 8);
  const m = smooth((f - 17) / 9);
  const fore = (y: number): V3 => [30 + k * -26 - m * 2, y * (1 + k * 0.25), 2 * Math.sin(k * Math.PI) * 4];
  const hind = (x: number, y: number): V3 => [x + m * (8 - x), y * (1 + m * 0.75), 3 * Math.sin(m * Math.PI)];
  return { ...q, chew: 0, feet: [fore(9), fore(-10), hind(-24, 10), hind(-34, -10)], tail: f > 40 ? 6 : 30, dust: (f > 11 && f < 19) || (f > 25 && f < 35) ? 1 : 0 };
};
const N = (f: (f: number, side: number) => CmPose): ((f: number, side?: number) => CmPose) => (n, side = 0) => f(n, side);
export const CM_CLIPS: Record<string, Clip<CmPose>> = {
  stand: { frames: 60, loop: true, pose: stands }, walk: { frames: 40, loop: true, carry: (f) => [f * CM_PACE, 0], pose: walks },
  attack: { frames: 41, hit: CM_HIT, carry: (f) => [f * CM_FAST, 0], pose: N(hooks) as Clip<CmPose>['pose'] }, hurt: { frames: 17, pose: hurts }, die: { frames: 67, pose: falls },
};
export const CM_MORE: Record<string, Clip<CmPose>> = {
  gallop: { frames: 16, loop: true, carry: (f) => [f * CM_FAST, 0], pose: (f) => gallop(f, LOWRIDE) },
  spit: { frames: 47, hit: CM_SPIT, pose: spits }, kick: { frames: 41, hit: CM_KICK, pose: kicks },
  wild: { frames: 16, loop: true, carry: (f) => [f * CM_FAST, 0], pose: (f) => gallop(f, null) }, buck: { frames: 23, hit: CM_WILD, pose: bucks },
};
