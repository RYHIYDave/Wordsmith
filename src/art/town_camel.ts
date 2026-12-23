// THE CAMEL RAIDER OF THE OASIS TOWN (big: with his beast nearly three times the hero's height): one of the dunes' raiders, the same ink
// blue cloth and blood-red sash, wrapped to the eyes, on a WAR CAMEL: huge, shabby, spiteful. Its winter coat comes off it in rags; a net
// of red cord hung with bells and tassels lies over its neck and its rump, lames of brass on its breast, a crimson saddle cloth to its
// belly; its head carried high and looked down along, a jaw that never stops, long yellow teeth. He reaches out of the saddle with a
// hooked pole as long as the beast. BY OUTLINE: the hump and the man on it, the swan's neck, the four stilts, the hook.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, bend, dot3, hash, jointsOf, lerp3, mod, reach, seg, shadeOf } from './desert_kit';
import type { Canvas, Frame, ManPose, Seg } from './desert_kit';
import { BRASSY, IRON, OXBLOOD, WOOD, grain, loose, sized, smoke, thicken, wayOf } from './town_kit';
import type { Tongue } from './town_kit';

export const CM_CANVAS: Canvas = { w: 520, h: 440, ax: 250, ay: 300 };
const COAT: Ramp = ['#43262f', '#80543f', '#b98a5c', '#e0ba82', '#fbe6b8'];
const RAGS: Ramp = ['#2e1a22', '#58382e', '#8c5e40', '#b88858', '#dcb47c'];
const LIP: Ramp = ['#341a24', '#5c343a', '#8a5a54', '#b28474', '#d4ac94'];
const TEETH: Ramp = ['#7c5a28', '#b48c3c', '#e4c460', '#f8e48c', '#fff6c0'];
const INKBLUE: Ramp = ['#090a1c', '#161d44', '#2a3a74', '#465aa4', '#8498d8'];
const HIDE: Ramp = ['#160e12', '#2c1c1e', '#4c3230', '#744e42', '#a0765e'];
const SKIN: Ramp = ['#1e1018', '#321c22', '#4e2e2e', '#6e443c', '#8c5e4e'];
const MAN: Frame = { hipU: 27, hipOut: 3.9, thigh: 15, shin: 13.2, waist: [0, 0, 31], shoulder: [0, 8.4, 44], neck: [0.6, 0, 46.5], armUp: 12.5, armFore: 12.5 };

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
  man: ManPose;
  pole: V3;
  butt: number;
  /** What its feet tear up (0 to 1). */
  dust: number;
}
const SEAT: V3 = [-2, 0, 116];
/** STANDING OVER HIM: its weight on three legs, its neck up in its S, its nose in the air, chewing; the rider at his ease, the pole up. */
export const CM_STAND: CmPose = {
  at: [0, 0, 0], pitch: 0, roll: 0, neck: [-22, 34, 72, 82], turn: 10, nose: 4, gape: 0.3, chew: 1,
  feet: [[30, 9, 0], [22, -10, 0], [-24, 10, 0], [-34, -10, 0]], tail: 0, wind: [-0.25, 0.05, 0],
  man: { hip: [0, 0, 0], hips: [4, 0, 0], chest: [10, 0, -8], head: [6, 0, 10], handR: [11, -21, 13], handL: [19, 4, 11], footR: [18, -17, -14], footL: [18, 17, -14], outR: -8, outL: 8, kneeR: [0.8, -0.8, 0.6], kneeL: [0.8, 0.8, 0.6], elbowR: [-0.6, -0.8, -0.2], elbowL: [-0.6, 0.8, -0.3] },
  pole: norm([0.1, -0.24, 1]), butt: 38, dust: 0,
};
/** RUNNING HIM DOWN, at its longest: forelegs flung out before it, hind legs gone from under it, its neck shot out level, its mouth wide;
 *  the rider hung out of the saddle on its right side with the pole driven ahead of the beast's own nose, the hook at a man's height. */
export const CM_CHARGE: CmPose = {
  at: [8, 0, 0], pitch: -10, roll: -4, neck: [4, 20, 26, 12], turn: 0, nose: 6, gape: 1, chew: 0,
  feet: [[84, 8, 30], [36, -10, 34], [-62, 9, 3], [-80, -9, 15]], tail: 60, wind: [-1.3, 0.05, 0.4],
  man: { hip: [3, -5, 1], hips: [26, -24, 10], chest: [34, -30, 14], head: [-92, 36, -14], handR: [37, -35, -4], handL: [24, 5, 17], footR: [-4, -20, -14], footL: [12, 16, -10], toeR: 20, outR: -20, outL: 6, kneeR: [0.9, -0.7, 0.3], kneeL: [0.8, 0.8, 0.6], elbowR: [0, -0.8, 0.6], elbowL: [-0.6, 0.6, 0.5] },
  pole: norm([1, -0.62, -0.55]), butt: 24, dust: 1,
};
const LEN = [17, 20, 21, 15] as const;
const POLE = 112;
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
  const M = Q.man;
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
    const w = down(0.9 + (n % 3) * 0.15);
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
    const row = (f: number): V3[] => [[f, s * 2, 118], [f, s * 11.8, 110], [f, s * 17.0, 98], [f, s * 18.4, 86], [f, s * 18.6, 72]].map((v) => T.to(v as unknown as V3));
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
    const eye = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h: Hit) => (h.tone > 2 ? FLAME[4] : FLAME[3]) });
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
  const L = J.arm.L.fist;
  { const a = H.to([14, 4.8, -1.4]); const m = add(lerp3(a, L, 0.5), [0, 5, -7]); g.rod(dark, 'rein', [a, lerp3(lerp3(a, m, 0.5), m, 0.3), m, L], [0.75, 0.75, 0.75, 0.75], 0.2); }

  // THE RIDER: one of the dunes' raiders
  const cloth = g.sc.mat({ ramp: INKBLUE, paint: (h: Hit) => { const q = J.chest.back(g.own(h)); return mod(q[2] * 0.9 + q[1] * 0.75, 4.2) < 0.9 ? shadeOf(INKBLUE, h.tone - 1) : null; } });
  const turban = g.sc.mat({ ramp: INKBLUE, paint: (h: Hit) => { const q = J.head.back(g.own(h)); const k = mod(q[2] + q[1] * 0.55 + q[0] * 0.2, 3.1); return k < 0.75 ? shadeOf(INKBLUE, h.tone - 1.4) : k > 2.3 ? shadeOf(INKBLUE, h.tone + 0.8) : null; } });
  const skin = g.sc.mat({ ramp: SKIN });
  const eyeM = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h: Hit) => FLAME[h.tone >= 2 ? 4 : 3] });
  for (const s of ['R', 'L'] as const) {
    const q = J.leg[s];
    const mid = lerp3(q.hip, q.knee, 0.55);
    g.cone(cloth, 'mleg' + s, q.hip, mid, 4.6, 5.2, 1.6);
    g.cone(cloth, 'mleg' + s, mid, lerp3(q.knee, q.ankle, 0.2), 5.2, 4.4, 1.6);
    g.cone(dark, 'mshin' + s, lerp3(q.knee, q.ankle, 0.2), q.ankle, 3.0, 2.2, 0.8);
    const a = q.out * D;
    const t = q.toe * D;
    const fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    g.cone(dark, 'mfoot' + s, add(q.ankle, mul(fx, -1.4)), add(q.ankle, mul(fx, 6.5)), 2.3, 1.5, 0.7);
    g.cone(dark, 'mfoot' + s, add(q.ankle, mul(fx, 6.5)), add(add(q.ankle, mul(fx, 8.4)), [0, 0, 1.8]), 1.4, 0.5, 0.5);
  }
  g.ell(cloth, 'man', [0, 0, 27.5], [5.6, 6.8, 4.8], 1.6, undefined, J.hips);
  g.cone(cloth, 'man', [0, 0, 30], [0, 0, 36], 5.2, 6, 1.6, undefined, J.waist);
  g.ell(cloth, 'man', [0, 0, 40], [6, 8, 6.4], 2, undefined, J.chest);
  for (const s of [1, -1]) g.ell(cloth, 'man', [0, s * 7.6, 43.6], [4.4, 4, 3.8], 1.6, undefined, J.chest);
  g.ell(cord, 'sash', [0, 0, 29.6], [6.4, 7.6, 2.4], 0.4, undefined, J.hips);
  // (a belt across him, a brass buckle; his torn cape)
  for (let i = 0; i < 5; i++) { const q = (k: number): V3 => J.chest.to([6.0 - Math.abs(k - 2.5) * 0.5, -7 + k * 2.7, 45 - k * 2.5]); g.cone(dark, 'belt', q(i), q(i + 1), 1.1, 1.1, 0.1); }
  const lat = J.chest.way([0, 1, 0]);
  const cw = norm(add([-0.35, 0, -1], mul(W, 1.0)));
  for (const [y, long, wd] of [[-5.2, 22, 6.6], [0, 29, 7.4], [5.2, 24, 6.6]] as const) loose(g, cloth, 'cape' + (y ? 1 : 0), J.chest.to([-5.4, y, 45.4]), cw, long, wd, lat, 2.4, 6, y);
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const wrist = add(fist, mul(norm(sub(elbow, fist)), 2.8));
    g.cone(cloth, 'marm' + s, top, elbow, 4.0, 3.4, 1.4);
    g.cone(cloth, 'marm' + s, elbow, lerp3(elbow, wrist, 0.35), 3.4, 3.1, 1);
    g.cone(dark, 'mfore' + s, lerp3(elbow, wrist, 0.3), wrist, 2.6, 2.0, 0.6);
    g.hand(dark, 'mhand' + s, wrist, fist, s === 'R' ? Q.pole : norm(sub(H.to([14, 4.8, -1.4]), fist)), 1, s === 'R' ? 1.2 : 0.6);
  }
  const M = J.head;
  g.cone(cloth, 'mneck', [0, 0, 45], [0.8, 0, 49], 5, 4.6, 1.2, undefined, M);
  g.ell(turban, 'mask', [1.0, 0, 51.8], [5.1, 4.9, 5.4], 1, undefined, M);
  g.ell(turban, 'mask', [3.4, 0, 49.4], [3.2, 3.6, 3.2], 1.2, undefined, M);
  g.ell(skin, 'face', [4.7, 0, 52.4], [2.4, 4.3, 1.9], 0.2, undefined, M);
  for (const s of [1, -1]) g.ell(eyeM, 'meye' + s, [6.4, s * 1.9, 52.5], [1.1, 1.2, 0.8], 0.05, undefined, M);
  g.ell(turban, 'turban', [-0.6, 0, 57.4], [7.6, 7.8, 3.8], 0.8, undefined, M);
  g.ell(turban, 'turban', [-1.2, 0, 60.2], [5.8, 5.8, 3.6], 1.4, undefined, M);
  g.ell(brass, 'pin', [6.8, 0, 58], [0.9, 1.5, 1.6], 0.1, undefined, M);
  const tw = norm(add(W, [-0.2, 0, -0.35]));
  const ta = norm(cross(tw, lat), [0, 0, 1]);
  loose(g, turban, 'mtail1', M.to([-6, 2.4, 56]), tw, 28, 3.6, norm(add(ta, [0, 0.35, 0])), 3.2, 6, 0.4);
  loose(g, cord, 'mtail2', M.to([-6, -2.4, 55]), norm(add(tw, [0, -0.25, -0.3])), 22, 3, norm(add(ta, [0, -0.35, 0])), 2.6, 5, 2.2);
  // THE POLE AND ITS HOOK: a sickle of iron as big as a man's head, a barb behind it, rags of red at its neck
  {
    const d = norm(Q.pole);
    const at = (n: number): V3 => add(J.arm.R.fist, mul(d, n - Q.butt));
    g.cone(wood, 'pole', at(0), at(POLE - 6), 1.35, 1.1, 0.1);
    for (const n of [22, 60, 84]) g.cone(brass, 'ring' + n, at(n), at(n + 2.4), 1.9, 1.9, 0.1);
    g.cone(iron, 'sock', at(POLE - 12), at(POLE - 3), 2.0, 1.6, 0.2);
    // (the way it hooks: across the pole, back toward him at the end; down when the pole lies level)
    const o = norm(sub(Math.abs(d[2]) > 0.7 ? [1, 0, 0] : [0, 0.2, -1], mul(d, dot3(Math.abs(d[2]) > 0.7 ? [1, 0, 0] : [0, 0.2, -1], d))));
    const R = 12.5;
    const c = add(at(POLE - 4), mul(o, R));
    const q = (a: number, r: number): V3 => add(c, add(mul(o, -Math.cos(a) * r), mul(d, Math.sin(a) * r)));
    const N = 12;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 3.9;
      const b = ((i + 1) / N) * 3.9;
      const w0 = 2.3 * (1 - i / N) + 0.4;
      const w1 = 2.3 * (1 - (i + 1) / N) + 0.4;
      g.tri(iron, 'hook', q(a, R - w0), q(a, R + w0), q(b, R + w1), 0.95, 0.2);
      g.tri(iron, 'hook', q(a, R - w0), q(b, R + w1), q(b, R - w1), 0.95, 0.2);
    }
    g.cone(iron, 'barb', at(POLE - 6), add(at(POLE - 9), mul(o, -7)), 1.4, 0.3, 0.2);
    for (const k of [0, 1, 2]) g.cone(cord, 'prag', at(POLE - 14 - k * 1.5), add(at(POLE - 15 - k * 1.5), mul(norm(add(down(1), [0, (k - 1) * 0.3, 0])), 10 - k * 2)), 1.5, 0.7, 0.4);
  }
  thicken(g, BIG);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
  if (Q.dust > 0) {
    // (the town's own dust, torn up behind each hind foot and under the fore one that comes down)
    const all: Tongue[] = [];
    for (let i = 0; i < 9; i++) {
      const f = Q.feet[i < 7 ? 2 + (i % 2) : 1];
      const p: V3 = [f[0] - 2 - hash(i, 1, 6) * 16, f[1] + (hash(i, 2, 6) - 0.5) * 16, 1];
      all.push({ at: p, way: wayOf(d, g, p, mul([-24 - hash(i, 3, 6) * 16, (hash(i, 4, 6) - 0.5) * 18, 5 + hash(i, 5, 6) * 13], Q.dust)), w: 3.6 + hash(i, 6, 6) * 2.6, seed: i + 3 });
    }
    smoke(d, g, all, 0.3, ['#6a5a80', '#a48ca0', '#c8aca8'], 0);
  }
  return d;
}
