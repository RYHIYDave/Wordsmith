// THE DROWNED EYE'S ENTRANCE, ITS ART (floor 10; godot/scripts/boss_cines/eye.gd plays it, tools/bake_eye_entrance.ts bakes it):
// IT IS LOOKING FOR YOU. He is the boss of his fight, no bigger: his eye where he lurks, his jaws under the water behind it and his two
// tentacles are painted by his fight's own painter (eye_colossus.ts), from his fight's own poses (eye_moves.ts), at his fight's size:
//   HIS EYE, twice as fine as the fight's pictures have it (the camera is twice as close): its lids shut to wide, its iris turned to one side
//     and the other, its pupil closing from wide to the slit his fight has. As he lies at his lurk's first frame, which his fight goes on from.
//   HIS JAWS under the water, still. HIS TWO TENTACLES coming up out of the water, slowly, higher than they stand, hung over the
//     stone's middle; then back into their stand's first frame.
// The light in the deep, the light in the stone's cracks and the water running off him are the game's (eye.gd).
import { EYE_ANEW } from './eye_anew';
import { paintColossus, rollOf } from './eye_colossus';
import type { ArmPose, ColossusPose } from './eye_colossus';
import { ARM_REST, EYE_FPS, armLayer, armStand, eyeFrame } from './eye_moves';

const SEEN = 2 / Math.sqrt(3);
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (a: number, b: number, v: number): number => {
  const u = clamp01((v - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** A picture: RGBA, its corner from his middle at the water, its own pixels. */
export interface Pic { w: number; h: number; ox: number; oy: number; d: Uint8Array }

const WATER = [0x0e, 0x16, 0x12] as const;
const RIM = [0xff, 0x3d, 0x8b] as const;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
type Box = readonly [number, number, number, number];

/** A pose of his painted and laid in the water as his fight's pictures are (tools/bake_colossus.ts layFrame, one layer): `sunk` 1 as he
 *  lurks, 0 as his tentacles; `clear`: how much less of the water is over it than his fight has (1: as his fight). */
export function laid(pose: ColossusPose, drop: number, back: number, sunk: number, pulse: number, clear: number, box: Box): Pic {
  // (painted again, art/eye_anew.ts: at the game's own dots, as his fight's new pictures are)
  const Z = EYE_ANEW.on ? 0.5 : 1;
  const [x0, y0, x1, y1] = box.map((v) => Math.floor(v * Z));
  const W = x1 - x0;
  const H = y1 - y0;
  const dj = Math.round((drop - back / Math.sqrt(3)) * Z);
  const c = paintColossus(pose, { w: W, h: H, ax: -x0, ay: -y0 + dj, raw: true, zoom: Z });
  const n = W * H;
  const d = new Uint8Array(n * 4);
  const z = new Float32Array(n);
  const him = new Uint8Array(n);
  const keep = (15 + 37 * sunk) * clear;
  const seen = (70 + 95 * sunk) * clear;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const q = j * W + i;
    const kd = c.kind[q];
    if (kd !== 1 && kd !== 4) continue;
    him[q] = kd;
    z[q] = (c.zh as Float32Array)[q] - drop;
    const o = q * 4;
    if (z[q] >= -0.5) {
      d.set([c.px.d[o], c.px.d[o + 1], c.px.d[o + 2], 255], o);
      continue;
    }
    const deep = -z[q];
    const fire = (c.fire as Uint8Array)[q] === 1;
    const kp = fire ? Math.exp(-deep / (220 * clear)) : Math.exp(-deep / keep);
    const vis = fire ? Math.min(1, Math.exp(-deep / 280) * 1.5) * pulse : Math.max(0, 1 - deep / seen);
    const qd = Math.max(0, Math.min(4, Math.floor(vis * 4 + BAYER[((j + y0) & 3) * 4 + ((i + x0) & 3)] + 0.5)));
    if (!qd) continue;
    for (let m = 0; m < 3; m++) d[o + m] = Math.round(WATER[m] + (c.px.d[o + m] - WATER[m]) * kp);
    d[o + 3] = [0, 80, 140, 200, 240][qd];
  }
  // (the enemy's pink edge, where he is out of the water)
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const q = j * W + i;
    if (him[q] && z[q] >= -0.5) continue;
    if ([q + 1, q - 1, q + W, q - W].some((p) => him[p] === 1 && z[p] >= 0 && (c.seam as Uint8Array)[p])) d.set([...RIM, 150], q * 4);
  }
  return { w: W, h: H, ox: x0, oy: y0, d };
}

/** Half as fine, as his fight's pictures are. */
export function halved(c: Pic): Pic {
  if (EYE_ANEW.on) return c;
  const w = c.w >> 1;
  const h = c.h >> 1;
  const d = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const s = [0, 0, 0, 0];
    for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const o = ((j * 2 + dj) * c.w + i * 2 + di) * 4;
      for (let m = 0; m < 3; m++) s[m] += c.d[o + m] * c.d[o + 3];
      s[3] += c.d[o + 3];
    }
    const o = (j * w + i) * 4;
    if (s[3]) d.set([s[0] / s[3], s[1] / s[3], s[2] / s[3], s[3] / 4].map(Math.round), o);
  }
  return { w, h, ox: c.ox / 2, oy: c.oy / 2, d };
}

// --- HIS EYE ---

/** Half his pupil's width as it searches the dark, and as his fight has it (a slit). */
export const PUPIL = { wide: 13, slit: 4.4 } as const;
/** How far his iris turns to either side (radians). */
export const FAR = 0.62;
export interface EyeAt { lids: number; look: number; pupil: number }
/** His lids from shut to wide; his iris from the one side to the other; his pupil closing, a hair too far, and as his fight has it. */
export const LIDS: readonly number[] = [0, 0.07, 0.16, 0.28, 0.42, 0.58, 0.78, 1];
export const LOOKS: readonly number[] = Array.from({ length: 15 }, (_, i) => ((i - 7) / 7) * FAR);
export const PUPILS: readonly number[] = [13, 10.5, 8, 6, 4.4, 3.2, 2.4];
export const EYE_AT: readonly EyeAt[] = [
  ...LIDS.map((lids) => ({ lids, look: 0, pupil: PUPIL.wide })),
  ...LOOKS.map((look) => ({ lids: 1, look, pupil: PUPIL.wide })),
  ...PUPILS.map((pupil) => ({ lids: 1, look: 0, pupil })),
];
/** Its box, his eye's own pixels (two to a game pixel). */
export const EYE_BOX: Box = [-112, -20, 64, 84];
/** How much clearer the water is over his eye here than in his fight, where it is seen from twice as far. */
export const CLEAR = 2.2;
export function eyePic(e: EyeAt): Pic {
  const F = eyeFrame('lurk', 0);
  const T = F.tongue as NonNullable<typeof F.tongue>;
  const an = T.pose.anim as NonNullable<ColossusPose['anim']>;
  return laid({ ...T.pose, anim: { ...an, lids: e.lids, look: [e.look, 0], pupil: e.pupil } }, T.drop, T.back, 1, 1, CLEAR, EYE_BOX);
}
export function jawsPic(): Pic {
  const { jaws } = eyeFrame('lurk', 0);
  return laid(jaws.pose, jaws.drop, jaws.back, 1, 1, 1, [-300, -170, 300, 60]);
}

// --- HIS TWO TENTACLES ---

/** Their rise, frames at 30 a second: up out of the water till `up`; hung over the stone till `hang`; back into their stand by `long`. */
export const RISE = { up: 36, hang: 47, long: 73 } as const;
/** Hung over the stone's middle, no two alike (his lengths): the left one arched right over whoever stands there, its tip hanging down;
 *  the right one reared straight up, highest, only its tip bent to look down at them. (Both arched in, their tips together, they were a heart.) */
export const LOOM: readonly (readonly (readonly number[])[])[] = [
  [[-111, 256, -30], [-134, 262, 66], [-154, 268, 146], [-156, 276, 230], [-132, 290, 304], [-86, 308, 348], [-32, 326, 348], [10, 340, 314], [24, 348, 268], [14, 352, 238], [0, 354, 226]],
  [[111, 256, -30], [128, 260, 52], [140, 266, 134], [134, 276, 212], [120, 290, 284], [122, 306, 346], [118, 320, 388], [94, 332, 402], [74, 342, 382], [72, 348, 354], [84, 350, 344]],
];
/** A path as it is bent: each length of it, how far it leans across the screen (radians, on from the one before it), and toward the camera. So
 *  one pose goes into another by bending, never by shrinking through itself. */
interface Bent { len: number[]; lean: number[]; fore: number[] }
function bentOf(path: readonly (readonly number[])[]): Bent {
  const B: Bent = { len: [], lean: [], fore: [] };
  for (let j = 1; j < path.length; j++) {
    const [x, y, z] = [0, 1, 2].map((m) => path[j][m] - path[j - 1][m]);
    const l = Math.hypot(x, y, z);
    const was = j > 1 ? B.lean[j - 2] : 0;
    const a = Math.atan2(x, z);
    B.len.push(l);
    B.lean.push(was + Math.atan2(Math.sin(a - was), Math.cos(a - was)));
    B.fore.push(Math.asin(y / l));
  }
  return B;
}
function unbent(root: readonly number[], B: Bent): number[][] {
  const out = [[...root]];
  B.len.forEach((l, j) => {
    const q = out[j];
    out.push([q[0] + l * Math.cos(B.fore[j]) * Math.sin(B.lean[j]), q[1] + l * Math.sin(B.fore[j]), q[2] + l * Math.cos(B.fore[j]) * Math.cos(B.lean[j])]);
  });
  return out;
}
const mixed = (A: Bent, B: Bent, k: (u: number) => number): Bent => {
  const n = A.len.length - 1;
  const m = (a: number[], b: number[]): number[] => a.map((v, j) => lerp(v, b[j], k(j / n)));
  return { len: m(A.len, B.len), lean: m(A.lean, B.lean), fore: m(A.fore, B.fore) };
};
/** The way their undersides face as they hang: in toward the one who stands there, and a little to the camera. */
const HUNG: readonly (readonly [number, number])[] = [[0.55, 0], [Math.PI - 0.55, 0]];
const REST_ROLL = [0, 1].map((i) => rollOf(armStand(3 + i, 0)));
/** Tentacle `i` (0 the left, 1 the right) at frame `k` of the rise. */
export function armRise(i: number, k: number): ArmPose {
  const w = 3 + i;
  const rest = armStand(w, 0);
  // (the right one a little after the left)
  const kk = Math.max(0, k - i * 3 * (1 - sm(RISE.up, RISE.hang, k)));
  const x = clamp01(kk / RISE.up);
  const e = lerp(sm(0, 1, x), 1 - (1 - x) ** 2, 0.12);
  const loom = bentOf(LOOM[i]);
  // (as they come: nearly straight, their tips bent the one way, so that they never touch)
  const low: Bent = { len: loom.len, fore: loom.fore.map((v) => v * 0.5), lean: loom.lean.map((v, j) => v * (i ? 0.1 : 0.03) + (i ? 0.14 : 0.08) * Math.max(0, j - 5)) };
  // (back into their stand the right one a little before the left: so that they never meet)
  const gone = (k - RISE.hang) / (RISE.long - 1 - RISE.hang);
  const back = (): number => sm(0, 1, clamp01(gone * 1.3 - (i ? 0 : 0.3)));
  const swayed = (B: Bent, much: number): Bent => ({ ...B, lean: B.lean.map((v, j) => v + much * 0.05 * (j / 9) * Math.sin(kk * 0.13 + i * 2 - j * 0.35)) });
  const up = swayed(mixed(low, loom, (u) => (i ? sm(0.3 + 0.55 * u, 1, e) : sm(0.42 - 0.1 * u, 1, e))), 1 - back());
  // (drawn down a little as they bend the other way, or straight they would stand out over the picture's top)
  const dip = 130 * Math.sin(Math.PI * sm(RISE.hang, RISE.long - 1, k)) ** 1.5;
  // (at first all of it is under the water)
  const deep = loom.len.reduce((a, l) => a + l, 0) - 24;
  const path = unbent(rest.path[0], mixed(up, bentOf(rest.path), back)).map((q) => [q[0], q[1], q[2] - deep * (1 - e) - dip]);
  const to = REST_ROLL[i];
  const near = HUNG[i][0] + Math.atan2(Math.sin(to[0] - HUNG[i][0]), Math.cos(to[0] - HUNG[i][0]));
  const b = sm(RISE.hang, RISE.long - 1, k);
  return { ...ARM_REST[w], path, roll: [lerp(HUNG[i][0], near, b), lerp(HUNG[i][1], to[1], b)] };
}
/** How wet it is painted, its light harder: till it goes back into its stand, painted there as his fight has it. */
export const wetAt = (k: number): number => 1 - sm(RISE.hang + 4, RISE.long - 2, k);
/** Its box: its spine's, on the picture. */
export function armPic(i: number, k: number): Pic {
  const a = armRise(i, k);
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  const R = (a.r + 8) * SEEN;
  for (const q of a.path) {
    const x = q[0] * SEEN;
    const y = (q[1] * 0.5 - q[2] * (Math.sqrt(3) / 2)) * SEEN;
    [x0, y0, x1, y1] = [Math.min(x0, x - R), Math.min(y0, y - R), Math.max(x1, x + R), Math.max(y1, y + R)];
  }
  // (nothing of it is seen deeper than the water lets through)
  y1 = Math.min(y1, 256 * 0.5 * SEEN + 60);
  y0 = Math.min(y0, y1 - 8);
  const two = (v: number): number => Math.round(v / 2) * 2;
  const L = armLayer(a, k / EYE_FPS);
  const wet = wetAt(k);
  const pose = wet > 0 ? { ...L, anim: { ...(L.anim as NonNullable<ColossusPose['anim']>), wet, ...(i ? { caster: armRise(0, k) } : {}) } } : L;
  return halved(laid(pose, 0, 0, 0, 1, 1, [two(x0), two(y0), two(x1), two(y1)]));
}
/** Where its spine is, game pixels from his middle at the water: [x, y, how high over the water] (the game runs the water off it). */
export const armSpine = (i: number, k: number): number[][] =>
  armRise(i, k).path.map((q) => [(q[0] * SEEN) / 2, ((q[1] * 0.5 - q[2] * (Math.sqrt(3) / 2)) * SEEN) / 2, (q[2] * SEEN * (Math.sqrt(3) / 2)) / 2].map((v) => Math.round(v * 10) / 10));
