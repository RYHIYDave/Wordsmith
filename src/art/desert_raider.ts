// THE RAIDERS AND THE RAIDER ARCHERS OF THE OPEN DUNES (medium): one people, masked and wrapped from head to foot in wind-torn cloth, a
// strip for the eyes and nothing else of them seen. KNOWN APART BY OUTLINE ALONE:
//   THE RAIDER: broad and low. A great wound turban with two long torn tails blown out behind it, a short torn cape, baggy breeches, his
//   legs apart, a curved sword as long as his leg, widening to its end. Ink blue, a blood-red sash.
//   THE ARCHER: tall and narrow. A high soft hood, its long peak folded over and hanging down behind, one long straight robe to the
//   ankles, wide hanging sleeves, a quiver standing up over the shoulder, and a bow taller than he is. Dark madder red banded in ochre,
//   the raiders' ink blue at his face. (NEVER WHITE, AND NEVER A HOOD STANDING UP IN A STIFF POINT: drawn so first, it was plainly
//   taken for something ugly out of real life.)
// (The cult's robes are purple, bare-handed with a flame, their hoods round: neither is one of them.)
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { D, Fig, TAU, clamp01, dot3, easeIn, easeOut, hash, jointsOf, keyed, lerp3, linear, mod, offRod, planted, seg, shadeOf, smooth, stride } from './desert_kit';
import type { Canvas, Clip, Frame, Joints, ManPose, Seg } from './desert_kit';

export const RD_CANVAS: Canvas = { w: 300, h: 260, ax: 150, ay: 180 };
const INKBLUE: Ramp = ['#090a1c', '#141a3c', '#243062', '#3c4c8e', '#7488c6'];
/** The archer's madder red, and the ochre woven into it. */
const ROBE: Ramp = ['#1c0814', '#3a1020', '#64202c', '#94383a', '#c2604c'];
const OCHRE: Ramp = ['#4a2a1c', '#86542a', '#c08a3c', '#eebe62', '#ffe49a'];
const RED: Ramp = ['#2c0612', '#5a0f1e', '#96202a', '#cc3e36', '#ee7a58'];
const HIDE: Ramp = ['#160e12', '#2c1c1e', '#4c3230', '#744e42', '#a0765e'];
const SKIN: Ramp = ['#1e1018', '#321c22', '#4e2e2e', '#6e443c', '#8c5e4e'];
const STEEL: Ramp = ['#24223c', '#545a7c', '#96a0bc', '#dce4ee', '#ffffff'];
const BRASS: Ramp = ['#3a200e', '#6e4414', '#b07c24', '#e8bc4a', '#fff0a0'];

const FRAME: Frame = { hipU: 27, hipOut: 3.9, thigh: 14, shin: 13.2, waist: [0, 0, 31], shoulder: [0, 8.4, 44], neck: [0.6, 0, 46.5], armUp: 12, armFore: 12 };

export interface RdPose extends ManPose {
  /** The sword's way from his fist, and the way its cutting edge faces. */
  sword: V3;
  edge: V3;
  /** Where what hangs off him blows to (added to its fall, by how loose it is). */
  wind: V3;
  /** Its blade's path drawn behind it, how far round (degrees; none as a rule). */
  swept: number;
  /** His loose cloth's ripple (turns). */
  flap: number;
  /** All of him toppled: forward, onto his left side (degrees); his eyes out. */
  fall: readonly [number, number];
  /** Where he topples from, so that the foot he goes over stays where it was. */
  from?: readonly [number, number];
  dead: number;
}
/** A RAIDER WAITING: his weight low between his feet, side-on and sly, his sword held down and out by his knee. */
export const RD_STAND: RdPose = {
  hip: [0, 0, -3.4], hips: [6, 0, -18], chest: [14, 0, -10], head: [-12, 0, 26],
  handR: [7, -19, 26], handL: [13, 9, 34], footR: [-8, -9, 2.6], footL: [9, 6, 2.6], outR: -46, outL: 8,
  elbowR: [-0.8, -0.8, 0.1], elbowL: [-0.2, 1, -0.6],
  sword: norm([0.3, -0.86, -0.3]), edge: norm([0.25, -0.1, -0.95]), wind: [-0.75, 0.1, 0.25], swept: 0, flap: 0, fall: [0, 0], dead: 0,
};
/** THE CUT AT FULL REACH: a lunge as long as his legs go, his hips and shoulders driven round after the blade, all of him one line. */
export const RD_CUT: RdPose = {
  hip: [9, 0, -10], hips: [16, 0, 34], chest: [30, 4, 40], head: [-30, 0, -78],
  handR: [45, 2, 35], handL: [-19, 17, 44], footR: [-16, -8, 3.2], footL: [27, 5, 2.6], toeR: 44, outR: -30, outL: 6,
  elbowR: [-0.1, -0.9, 0.5], elbowL: [-0.3, 0.6, 0.8],
  sword: norm([0.95, 0.1, -0.2]), edge: norm([-0.2, 0.25, -0.95]), wind: [-1.25, -0.3, 0.35], swept: 104, flap: 0, fall: [0, 0], dead: 0,
};

/** A man's legs in wound cloth: baggy to the knee, bound below it, soft boots. */
function legs(g: Fig, J: Joints, breeches: number, bound: number, boot: number, baggy: number): void {
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle, toe, out } = J.leg[s];
    const p = 'leg' + s;
    const low = lerp3(knee, ankle, 0.18);
    g.cone(breeches, p, hip, lerp3(hip, knee, 0.55), 4.4, baggy, 1.6, 'cloth');
    g.cone(breeches, p, lerp3(hip, knee, 0.55), low, baggy, baggy * 0.86, 1.6, 'cloth');
    g.cone(bound, p + 'b', low, ankle, 3.0, 2.1, 0.8, 'bound');
    const a = out * D;
    const t = toe * D;
    const fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    const heel = add(ankle, add(mul(fx, -1.4), [0, 0, -0.6]));
    g.cone(boot, p + 'f', ankle, heel, 2.3, 2.1, 0.6);
    g.cone(boot, p + 'f', heel, add(heel, mul(fx, 7)), 2.1, 1.5, 0.8);
    // (its toe turned up)
    g.cone(boot, p + 'f', add(heel, mul(fx, 7)), add(add(heel, mul(fx, 8.8)), [0, 0, 1.6]), 1.4, 0.5, 0.5);
  }
}
/** All of him as he goes over. */
const toppled = (Q: { fall: readonly [number, number]; from?: readonly [number, number] }): Seg => seg([0, 0, 0], Q.fall[0], Q.fall[1], 0, [Q.from?.[0] ?? 0, Q.from?.[1] ?? 0, Math.max(Math.abs(Math.sin(Q.fall[0] * D)), Math.abs(Math.sin(Q.fall[1] * D))) * 6]);
/** A SKIRT OF TORN PANELS from his waist, each falling, blown, and kept off his legs. */
function skirt(g: Fig, J: Joints, m: number, o: { from: number; r: number; hem: number; long: number; n: number; wind: V3; torn: number; piece: string; gap?: number }): void {
  const c0 = J.hips.to([0, 0, o.from]);
  for (let i = 0; i < o.n; i++) {
    const a = ((i + 0.5) / o.n) * TAU;
    if (o.gap && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < o.gap) continue;
    const w = J.hips.way([Math.cos(a), Math.sin(a), 0]);
    const out = norm([w[0], w[1], 0]);
    const across: V3 = [-out[1], out[0], 0];
    const long = o.long * (0.86 + hash(i, 1, 7) * 0.28);
    const pts: V3[] = [];
    const wide: number[] = [];
    const M = 5;
    for (let j = 0; j < M; j++) {
      const k = j / (M - 1);
      let p = add(add(c0, mul(out, o.r + (o.hem - o.r) * k)), add([0, 0, -long * k], mul(o.wind, k * k * long * 0.5)));
      for (let n = 0; n < 3; n++) for (const s of ['R', 'L'] as const) {
        const q = J.leg[s];
        for (const [A, B, r] of [[q.hip, q.knee, 6.2], [q.knee, q.ankle, 5]] as const) {
          const f = offRod(p, A, B);
          if (f.d < r) p = add(p, mul(norm(add(f.out, mul(out, 0.8))), r - f.d));
        }
      }
      if (p[2] < 1.2) p = [p[0], p[1], 1.2];
      pts.push(p);
      wide.push(((o.r + (o.hem - o.r) * k) * TAU / o.n) * 1.22);
    }
    g.strip(m, o.piece + (i % 2), pts, wide, across, 0.6, o.torn * (0.5 + hash(i, 2, 7)), 'skirt');
  }
}
/** (how far the ripple in all his loose cloth has run, turns: set as he is drawn) */
const FLAP = { at: 0 };
/** A loose end of cloth from `root`, blown along `way`, rippling. */
function loose(g: Fig, m: number, piece: string, root: V3, way: V3, long: number, wide: number, across: V3, wave: number, torn: number, ph = 0): void {
  const pts: V3[] = [];
  const w: number[] = [];
  const up = norm(cross(way, across), [0, 0, 1]);
  for (let j = 0; j < 7; j++) {
    const k = j / 6;
    pts.push(add(add(root, mul(way, long * k)), add(mul(up, Math.sin(k * 6 + ph - FLAP.at * TAU) * wave * k), [0, 0, -k * k * long * 0.16])));
    w.push(wide * (0.65 + 0.5 * k));
  }
  g.strip(m, piece, pts, w, across, 0.5, torn, 'loose');
}
function face(g: Fig, H: Seg, skin: number, eye: number): void {
  g.ell(skin, 'face', [4.5, 0, 52.4], [2.4, 4.1, 1.9], 0.2, 'skin', H);
  for (const s of [1, -1]) g.ell(eye, 'eye' + s, [6.2, s * 1.9, 52.5], [1.1, 1.15, 0.75], 0.05, undefined, H);
}
/** The curved sword: narrow at the hilt, sweeping back and widening, cut off slantwise at its end. */
export function scimitarAt(fist: V3, dir: V3, edge: V3, t: number): { p: V3; w: number } {
  const e = norm(sub(edge, mul(dir, dot3(edge, dir))));
  const n = t * 35;
  // (its curve: its spine bends away from its edge)
  return { p: add(add(fist, mul(dir, 2.6 + n)), mul(e, 3.4 * Math.sin(t * 2.5) - 8.5 * t * t)), w: 1.5 + 2.7 * Math.sin(Math.min(1, t * 1.08) * 1.75) };
}
function scimitar(g: Fig, fist: V3, dir: V3, edge: V3, steel: number, brass: number, hide: number): void {
  const d = norm(dir);
  const e = norm(sub(edge, mul(d, dot3(edge, d))));
  const side = cross(d, e);
  g.cone(hide, 'grip', add(fist, mul(d, -4.2)), add(fist, mul(d, 2.4)), 0.95, 0.95, 0.1);
  g.ellOn(brass, 'hilt', add(fist, mul(d, -5)), mul(d, 1.3), mul(e, 1.5), mul(side, 1.3), 0.2);
  g.boxOn(brass, 'hilt', add(fist, mul(d, 2.7)), mul(d, 0.8), mul(e, 4), mul(side, 1.1), 0.5, 0.2);
  const N = 10;
  for (let i = 0; i < N; i++) {
    const a = scimitarAt(fist, d, e, i / N);
    const b = scimitarAt(fist, d, e, (i + 1) / N);
    const A = add(a.p, mul(e, a.w));
    const B = add(b.p, mul(e, i === N - 1 ? b.w * 0.9 : b.w));
    const a0 = add(a.p, mul(e, -a.w));
    const b0 = i === N - 1 ? add(add(b.p, mul(e, -b.w * 1.1)), mul(d, 3.6)) : add(b.p, mul(e, -b.w));
    g.tri(steel, 'blade', a0, A, B, 0.55, 0.2, 'blade');
    g.tri(steel, 'blade', a0, B, b0, 0.55, 0.2, 'blade');
  }
}

export function raider(yaw: number, pose: Partial<RdPose> = {}, C: Canvas = RD_CANVAS): Drawn {
  const Q = { ...RD_STAND, ...pose };
  const g = new Fig(yaw);
  g.whole = toppled(Q);
  FLAP.at = Q.flap;
  const J = jointsOf(FRAME, Q);
  const cloth = g.sc.mat({
    ramp: INKBLUE,
    paint: (h) => {
      const q = J.chest.back(g.own(h));
      // (wound across his chest, one way and then the other)
      if (h.prim.tag === 'chest') return mod(q[2] * 0.9 + q[1] * 0.75, 4.2) < 0.9 ? shadeOf(INKBLUE, h.tone - 1) : null;
      if (h.prim.tag === 'cloth') return mod(h.p[2] * 1.1 + h.p[0] * 0.35 - h.p[1] * 0.35, 5) < 0.8 ? shadeOf(INKBLUE, h.tone - 1) : null;
      return null;
    },
  });
  const turban = g.sc.mat({
    ramp: INKBLUE,
    paint: (h) => {
      const q = J.head.back(g.own(h));
      const k = mod(q[2] * 1.0 + q[1] * 0.55 + q[0] * 0.2, 3.1);
      return k < 0.75 ? shadeOf(INKBLUE, h.tone - 1.4) : k > 2.3 ? shadeOf(INKBLUE, h.tone + 0.8) : null;
    },
  });
  const wrap = (r: Ramp): number => g.sc.mat({ ramp: r, paint: (h) => (mod(h.p[2] * 1.4 + (h.p[0] + h.p[1]) * 0.5, 2.6) < 0.8 ? shadeOf(r, h.tone - 1.2) : null) });
  const bound = wrap(HIDE);
  const red = g.sc.mat({ ramp: RED });
  const cape = g.sc.mat({ ramp: INKBLUE, shade: 0.05 });
  const hide = g.sc.mat({ ramp: HIDE });
  const skin = g.sc.mat({ ramp: SKIN });
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => (Q.dead > 0.5 ? SKIN[1] : shadeOf(FLAME, h.tone >= 2 ? 4 : 3)) });
  const steel = g.sc.mat({ ramp: STEEL, crease: 0 });
  const brass = g.sc.mat({ ramp: BRASS });

  legs(g, J, cloth, bound, hide, 5.0);
  // HIS TRUNK: narrow in the waist, broad with cloth over the shoulders
  g.ell(cloth, 'body', [0, 0, 27.5], [5.2, 6.4, 4.8], 1.6, 'cloth', J.hips);
  g.cone(cloth, 'body', [0, 0, 30], [0, 0, 36], 5.0, 5.8, 1.6, 'chest', J.waist);
  g.ell(cloth, 'body', [0, 0, 40], [5.8, 7.8, 6.2], 2, 'chest', J.chest);
  for (const s of [1, -1]) g.ell(cloth, 'body', [0, s * 7.4, 43.6], [4.2, 3.8, 3.6], 1.6, 'chest', J.chest);
  skirt(g, J, cloth, { from: 28, r: 5.8, hem: 8.6, long: 13, n: 8, wind: Q.wind, torn: 4, piece: 'sk' });
  // HIS SASH, its ends hanging
  g.ell(red, 'sash', [0, 0, 29.6], [6.0, 7.2, 2.3], 0.4, undefined, J.hips);
  const knot = J.hips.to([4.6, 5.0, 29]);
  loose(g, red, 'sash1', knot, norm(add([0.25, 0.2, -1], mul(Q.wind, 0.55))), 13, 2.6, [0.3, 0.9, 0.1], 1, 3);
  // HIS TORN CAPE from the shoulders, blown behind him
  const cw = norm(add([-0.25, 0, -1], mul(Q.wind, 1.0)));
  for (const [y, long, w] of [[-5.2, 19, 6.2], [0, 25, 6.8], [5.2, 21, 6.2]] as const) {
    const lat = J.chest.way([0, 1, 0]);
    loose(g, cape, 'cape' + (y ? 1 : 0), J.chest.to([-5.2, y, 45.4]), norm(add(cw, mul(lat, y * 0.02))), long, w, lat, 2.2, 6, y);
  }
  // HIS ARMS: sleeves bound at the forearm
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const wrist = add(fist, mul(norm(sub(elbow, fist)), 2.8));
    g.cone(cloth, 'arm' + s, top, elbow, 3.8, 3.2, 1.4, 'cloth');
    g.cone(cloth, 'arm' + s, elbow, lerp3(elbow, wrist, 0.3), 3.2, 3.0, 1.0, 'cloth');
    g.cone(bound, 'fore' + s, lerp3(elbow, wrist, 0.25), wrist, 2.5, 1.9, 0.6);
    if (s === 'R') g.hand(hide, 'hand' + s, wrist, fist, Q.sword, 0.95);
    else {
      const fa = norm(sub(fist, wrist));
      g.hand(hide, 'hand' + s, wrist, fist, norm(cross(fa, [0.2, 1, 0.1])), 0.9, 0.2);
    }
  }
  scimitar(g, J.arm.R.fist, Q.sword, Q.edge, steel, brass, hide);
  // HIS HEAD: masked, a strip of eyes, the great turban wound over it, its tails flying
  const H = J.head;
  g.cone(cloth, 'neck', [0, 0, 45], [0.8, 0, 49], 4.8, 4.4, 1.2, 'chest', H);
  g.ell(turban, 'mask', [1.0, 0, 51.8], [4.9, 4.7, 5.2], 1, undefined, H);
  g.ell(turban, 'mask', [3.4, 0, 49.4], [3.0, 3.4, 3], 1.2, undefined, H);
  face(g, H, skin, eye);
  g.ell(turban, 'turban', [-0.6, 0, 57.2], [7.2, 7.4, 3.6], 0.8, undefined, H);
  g.ell(turban, 'turban', [-1.2, 0, 59.8], [5.4, 5.4, 3.4], 1.4, undefined, H);
  g.ell(brass, 'pin', [6.4, 0, 58], [0.9, 1.4, 1.5], 0.1, undefined, H);
  const tw = norm(add(Q.wind, [0, 0, -0.12]));
  const ta = norm(cross(tw, J.chest.way([0, 1, 0])), [0, 0, 1]);
  loose(g, turban, 'tail1', H.to([-6, 2.4, 56]), tw, 27, 3.4, norm(add(ta, [0, 0.35, 0])), 3.2, 6, 0.4);
  loose(g, red, 'tail2', H.to([-6, -2.4, 55]), norm(add(tw, [0, -0.25, -0.3])), 21, 2.8, norm(add(ta, [0, -0.35, 0])), 2.6, 5, 2.2);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead >= 1 ? null : ENEMY_RIM);
  if (Q.swept > 2) sweep(d, g, J.chest.to([2, 0, 45]), scimitarAt(J.arm.R.fist, norm(Q.sword), Q.edge, 0.55).p, scimitarAt(J.arm.R.fist, norm(Q.sword), Q.edge, 1).p, Q.swept);
  return d;
}
/** THE BLADE'S PATH, a crescent behind its edge (Movement 9): from over his shoulder down to where it is, thickest at the blade, broken
 *  into streaks as it goes back; under him, never over him. `by` degrees of it. */
function sweep(d: Drawn, g: Fig, mid: V3, near: V3, tip: V3, by: number): void {
  const o = sub(tip, mid);
  const n = sub(near, mid);
  const N = 260;
  for (let i = 0; i < N; i++) {
    const k = i / N;
    const a = -k * by * D;
    const turn = (v: V3): V3 => add(mid, [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1] - k * 10, -v[0] * Math.sin(a) + v[2] * Math.cos(a)]);
    const w = (1 - k) ** 0.8;
    for (let j = 0; j <= 34; j++) {
      const r = j / 34;
      if (r < 1 - 0.75 * w) continue;
      if (hash(j, 3, 5) < 0.12 + k * 0.75 && r < 0.93) continue;
      const p = d.st.at(g.W(turn(lerp3(n, o, r))));
      const X = Math.round(p[0]);
      const Y = Math.round(p[1]);
      if (X < 0 || Y < 0 || X >= d.px.w || Y >= d.px.h) continue;
      const q = (Y * d.px.w + X) * 4;
      if (d.stuff[q / 4] >= 0 || (d.px.d[q + 3] && r < 0.9 && k < 0.02)) continue;
      // (steel-white at the blade, burning pink along its outer edge and as it dies away)
      const c = r > 0.955 || k > 0.62 ? FLAME[2] : r > 0.84 || k < 0.3 ? '#ffffff' : '#dce4ee';
      const v = parseInt(c.slice(1), 16);
      d.px.d.set([(v >> 16) & 255, (v >> 8) & 255, v & 255, Math.round(255 * (0.35 + 0.65 * (1 - k)))], q);
    }
  }
}

// ------------------------------------------------------------------------------------------------ THE ARCHER
const TALL: Frame = { hipU: 31, hipOut: 3.1, thigh: 15.6, shin: 15.2, waist: [0, 0, 35], shoulder: [0, 7.0, 49], neck: [0.4, 0, 51], armUp: 13, armFore: 13 };
export interface AhPose extends ManPose {
  /** The bow's way up from his left fist, how far it is drawn (0 to 1); an arrow on it. */
  bow: V3;
  drawn: number;
  arrow: boolean;
  wind: V3;
  flap: number;
  fall: readonly [number, number];
  /** Where he topples from, so that the foot he goes over stays where it was. */
  from?: readonly [number, number];
  dead: number;
}
/** AN ARCHER WAITING: straight as a post, his bow stood on its end beside him, his other hand at his sash. */
export const AH_STAND: AhPose = {
  hip: [0, 0, -0.8], hips: [0, 0, 0], chest: [4, 0, 6], head: [2, 0, -8],
  handL: [-3, 21, 41], handR: [7, -7, 35], footR: [-3, -5, 2.6], footL: [4, 4, 2.6], outR: -24, outL: 14,
  elbowL: [-0.3, 0.6, -0.8], elbowR: [-0.7, -0.8, -0.1],
  bow: norm([-0.06, 0.04, 1]), drawn: 0, arrow: false, wind: [-0.5, 0.1, 0.1], flap: 0, fall: [0, 0], dead: 0,
};
/** FULL DRAW: side-on to his mark, leant back over his rear foot, the string at his jaw, the bow bent like a hoop. (His chest is turned
 *  away to his right, so that his left arm lies along the shot.) */
export const AH_DRAW: AhPose = {
  hip: [-6, 0, -7], hips: [0, 0, -60], chest: [-9, -16, -26], head: [0, 12, 80],
  handL: [27, 1.5, 56], handR: [-3.2, -3.0, 55.4], footR: [-19, -5, 2.6], footL: [15, 3, 2.6], outR: -84, outL: -14,
  elbowL: [0, 0.3, -1], elbowR: [-1, -0.5, 0.45], kneeR: [-0.3, -1, 0], kneeL: [1, -0.5, 0],
  bow: norm([0.05, -0.16, 1]), drawn: 1, arrow: true, wind: [-0.95, 0.15, 0.3], flap: 0, fall: [0, 0], dead: 0,
};

export function archer(yaw: number, pose: Partial<AhPose> = {}, C: Canvas = RD_CANVAS): Drawn {
  const Q = { ...AH_STAND, ...pose };
  const g = new Fig(yaw);
  g.whole = toppled(Q);
  FLAP.at = Q.flap;
  const J = jointsOf(TALL, Q);
  const folds = (h: { p: V3; tone: number; prim: { tag?: string } }): string | null => {
    const q = J.hips.back(g.own(h as never));
    const a = Math.atan2(q[1], q[0]);
    // (ochre bands woven into its hem and round its breast)
    const u = g.own(h as never)[2];
    if (h.prim.tag === 'skirt' && ((u > 9 && u < 11.4) || (u > 13 && u < 14.2))) return shadeOf(OCHRE, h.tone);
    if (h.prim.tag === 'sleeve') return null;
    return h.prim.tag === 'skirt' && mod(a * 5.5, 2.4) < 0.62 ? shadeOf(ROBE, h.tone - 1) : null;
  };
  const robe = g.sc.mat({ ramp: ROBE, paint: folds as never });
  const hood = g.sc.mat({ ramp: ROBE, paint: (h) => {
    const q = J.head.back(g.own(h));
    return h.prim.tag === 'brim' ? shadeOf(OCHRE, h.tone) : h.prim.tag === 'mantle' && q[2] < 49.4 ? shadeOf(OCHRE, h.tone) : null;
  } });
  const blue = g.sc.mat({ ramp: INKBLUE, paint: (h) => (mod(h.p[2] * 1.2 + (h.p[0] - h.p[1]) * 0.3, 2.8) < 0.7 ? shadeOf(INKBLUE, h.tone - 1) : null) });
  const red = g.sc.mat({ ramp: RED });
  const hide = g.sc.mat({ ramp: HIDE });
  const skin = g.sc.mat({ ramp: SKIN });
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => (Q.dead > 0.5 ? SKIN[1] : shadeOf(FLAME, h.tone >= 2 ? 4 : 3)) });
  const wood = g.sc.mat({ ramp: HIDE, crease: 0 });
  const string = g.sc.mat({ ramp: ['#e8dcc8', '#e8dcc8', '#fffcf2', '#fffcf2', '#fffcf2'], crease: 0 });
  const steel = g.sc.mat({ ramp: STEEL });
  const brass = g.sc.mat({ ramp: BRASS });

  legs(g, J, blue, blue, hide, 3.6);
  // HIS ROBE: one long fall from the shoulders to the ankles, opening as he sets his feet
  g.ell(robe, 'body', [0, 0, 32], [5, 5.8, 5], 1.6, 'robe', J.hips);
  g.cone(robe, 'body', [0, 0, 33], [0, 0, 43], 4.8, 5.4, 1.8, 'chest', J.waist);
  g.ell(robe, 'body', [0, 0, 45], [5.2, 6.9, 5.6], 2, 'chest', J.chest);
  const apart = clamp01(len2(sub(J.leg.R.ankle, J.leg.L.ankle)) / 34);
  skirt(g, J, robe, { from: 32, r: 5.2, hem: 8.4 + apart * 2.5, long: 24, n: 9, wind: mul(Q.wind, 0.55), torn: 4.5, piece: 'robe', gap: apart * 0.6 });
  g.ell(red, 'sash', [0, 0, 34.2], [5.6, 6.4, 2.4], 0.4, undefined, J.hips);
  loose(g, red, 'sash1', J.hips.to([4.2, -4.6, 33.6]), norm(add([0.25, -0.2, -1], mul(Q.wind, 0.5))), 15, 2.6, [0.3, 0.9, 0.1], 1, 3);
  // HIS QUIVER, standing up over his right shoulder, its strap across him
  const qa = J.chest.to([-7.4, 3.4, 33]);
  const qb = J.chest.to([-8.4, -6.6, 54]);
  const qd = norm(sub(qb, qa));
  g.cone(hide, 'quiver', qa, qb, 2.8, 3.5, 0.3);
  g.cone(brass, 'qrim', add(qb, mul(qd, -1.0)), add(qb, mul(qd, 0.4)), 3.8, 3.8, 0.1);
  for (let i = 0; i < 5; i++) {
    const o: V3 = add(qb, J.chest.way([Math.cos(i * 1.26) * 1.9, Math.sin(i * 1.26) * 1.9, 0]));
    const e = add(o, mul(qd, 8 + hash(i, 1, 2) * 3));
    g.cone(wood, 'shaft' + i, o, e, 0.5, 0.5, 0.1);
    const ac = J.chest.way(i % 2 ? [1, 0, 0] : [0, 1, 0]);
    g.strip(red, 'fl' + i, [add(e, mul(qd, -4.5)), e], [2.2, 3.2], ac, 0.4);
  }
  g.strip(hide, 'strap', [J.chest.to([-4.4, -5.8, 50]), J.chest.to([3.6, -5, 49.6]), J.chest.to([6.0, 0, 44]), J.chest.to([5.4, 4.8, 38])], [2, 2, 2, 2], J.chest.way(norm([0, 0.7, 0.7])), 0.6);
  // HIS ARMS: wide sleeves hanging from the forearm
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const wrist = add(fist, mul(norm(sub(elbow, fist)), 2.8));
    g.cone(robe, 'arm' + s, top, elbow, 3.5, 3.0, 1.4);
    const fa = norm(sub(wrist, elbow));
    const end = lerp3(elbow, wrist, 0.72);
    const down = norm(sub([0, 0, -1], mul(fa, -fa[2])), [0, 0, -1]);
    const ac = norm(cross(fa, down));
    g.cone(robe, 'arm' + s, elbow, end, 3.0, 3.1, 1.2);
    g.cone(blue, 'fore' + s, lerp3(elbow, wrist, 0.5), wrist, 2.0, 1.7, 0.4);
    // (the sleeve's hanging mouth)
    const f = norm(add(down, mul(Q.wind, 0.35)));
    g.tri(robe, 'arm' + s, add(elbow, mul(f, 1)), end, add(lerp3(elbow, end, 0.75), mul(f, 9.5)), 1.5, 1.4);
    void ac;
    const haft = s === 'L' ? Q.bow : Q.drawn > 0 ? norm(cross(norm(sub(fist, wrist)), [0, 1, 0.1])) : norm(cross(fa, [0.2, 1, 0]));
    g.hand(hide, 'hand' + s, wrist, fist, haft, 0.9, s === 'L' ? 0.9 : 0.3);
  }
  // HIS HEAD: the high hood drawn up to a point, its peak falling back; ink-blue cloth over his face
  const H = J.head;
  g.ell(blue, 'mask', [1.0, 0, 56], [4.6, 4.3, 5], 0.8, undefined, H);
  g.ell(blue, 'mask', [3.2, 0, 53.4], [2.8, 3.2, 3], 1.0, undefined, H);
  const F2: Seg = { to: (q) => H.to([q[0], q[1], q[2] + 4.2]), way: H.way, back: H.back };
  face(g, F2, skin, eye);
  g.ell(hood, 'hood', [-1.8, 0, 57], [6.0, 6.6, 7.4], 1.2, undefined, H);
  g.ell(hood, 'hood', [-1.6, 0, 63], [5.6, 5.6, 5.0], 2, undefined, H);
  // (its peak, soft, folded over and hanging behind him to his shoulder blades, a brass bead at its end)
  const pk: V3[] = [[-2.6, 0, 66], [-6, 0.6, 71.5], [-11, 1.4, 68], [-13.2, 2.2, 59], [-12.8, 2.8, 50]];
  g.rod(hood, 'hood', pk.map((q, i) => add(H.to(q), mul(Q.wind, i * 1.3))), [4.4, 3.6, 2.9, 2.1, 1.2], 1.6);
  g.ellOn(brass, 'bead', add(H.to([-12.8, 2.8, 48.4]), mul(Q.wind, 5.6)), [1.4, 0, 0], [0, 1.4, 0], [0, 0, 1.4], 0.1);
  // (its brim, a roll of ochre cloth round his face)
  const brim: V3[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = ((i / 10) * 1.5 - 0.25) * Math.PI;
    brim.push(H.to([3.4 - Math.sin(a) * -1.0, Math.cos(a) * 5.6, 56.8 + Math.sin(a) * 5.4]));
  }
  g.rod(hood, 'brim', brim, brim.map(() => 1.15), 0.3, 'brim');
  g.ell(hood, 'mantle', [-1.4, 0, 50.4], [6.4, 9.0, 3.4], 1.4, 'mantle', H);
  // HIS BOW, taller than he is, its tips swept forward; bent as it is drawn
  const lf = J.arm.L.fist;
  const up = norm(Q.bow);
  const fwd0: V3 = Q.drawn > 0 ? norm(sub(lf, J.arm.R.fist)) : [1, -0.1, 0];
  const fw = norm(sub(fwd0, mul(up, dot3(fwd0, up))));
  const b = Q.drawn;
  const tips: V3[] = [];
  for (const s of [1, -1]) {
    const pts: V3[] = [];
    const r: number[] = [];
    for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      const y = 40 * k * (1 - b * 0.17 * k) * s;
      const x = -(8.5 + b * 8.5) * k ** 1.9 + (k > 0.72 ? (k - 0.72) * (11 - b * 3) : 0);
      pts.push(add(add(lf, mul(up, y)), mul(fw, x)));
      r.push(1.35 - 0.75 * k);
    }
    g.rod(wood, 'bow', pts, r, 0.4);
    g.cone(red, 'bind', pts[2], lerp3(pts[2], pts[3], 0.7), 1.5, 1.4, 0.1);
    g.cone(brass, 'tip', lerp3(pts[7], pts[8], 0.4), pts[8], 0.9, 0.6, 0.1);
    tips.push(pts[8]);
  }
  const nock = b > 0 ? add(J.arm.R.fist, mul(fw, 1.6)) : lerp3(tips[0], tips[1], 0.5);
  for (const t of tips) g.cone(string, 'string', t, nock, 0.32, 0.32, 0);
  if (Q.arrow) {
    const way = norm(sub(add(lf, mul(up, 1.8)), nock));
    const tip = add(lf, add(mul(up, 1.8), mul(way, 6)));
    g.cone(string, 'arrow', nock, tip, 0.5, 0.5, 0.1);
    g.cone(steel, 'head', tip, add(tip, mul(way, 5)), 1.6, 0.2, 0.1);
    g.strip(red, 'fletch', [add(nock, mul(way, 1.5)), add(nock, mul(way, 6))], [3.2, 2], up, 0.4);
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead >= 1 ? null : ENEMY_RIM);
}
function len2(v: V3): number {
  return Math.hypot(v[0], v[1]);
}

// ------------------------------------------------------------------------------------------------ THEIR MOVES
/** The point of his sword; the middle of his chest; his feet. */
export const rdPoint = (Q: RdPose): V3 => { const J = jointsOf(FRAME, Q); const d = norm(Q.sword); return scimitarAt(J.arm.R.fist, d, Q.edge, 1).p; };
export const rdChest = (Q: RdPose): V3 => jointsOf(FRAME, Q).chest.to([0, 0, 40]);
/** The top of each one's skull (no turban, no hood), for the card. */
export const rdSkull = (Q: RdPose): number => jointsOf(FRAME, Q).head.to([0.5, 0, 57])[2];
export const ahSkull = (Q: AhPose): number => jointsOf(TALL, Q).head.to([0.5, 0, 61.2])[2];
export const rdFeet = (Q: RdPose): V3[] => { const J = jointsOf(FRAME, Q); const W = toppled(Q); return [W.to(J.leg.R.ankle), W.to(J.leg.L.ankle)]; };
export const ahChest = (Q: AhPose): V3 => jointsOf(TALL, Q).chest.to([0, 0, 45]);
export const ahFeet = (Q: AhPose): V3[] => { const J = jointsOf(TALL, Q); const W = toppled(Q); return [W.to(J.leg.R.ankle), W.to(J.leg.L.ankle)]; };
/** The arrow's nock on the string: at his drawing hand, or where the string hangs straight. */
export const ahNock = (Q: AhPose): V3 => {
  const J = jointsOf(TALL, Q);
  const lf = J.arm.L.fist;
  const up = norm(Q.bow);
  const to: V3 = Q.drawn > 0 ? sub(lf, J.arm.R.fist) : [1, -0.1, 0];
  const fw = norm(sub(to, mul(up, dot3(to, up))));
  return Q.drawn > 0 ? add(J.arm.R.fist, mul(fw, 1.6)) : add(lf, mul(fw, -5.4));
};

/** His knees going: each foot dragged back under him in one short step, and still; then he topples over his right foot, which stays where it
 *  is, his left coming up off the sand behind him and down beside it. */
function buckle<P extends ManPose & { fall: readonly [number, number]; from?: readonly [number, number] }>(at: ManPose, r: V3, l: V3, feet: (p: P) => V3[], pose: (f: number) => P): (f: number) => P {
  const R = planted(at.footR, [[2, 8, r, 5]]);
  const L = planted(at.footL, [[4, 11, l, 5]]);
  const down = (f: number): P => (f <= 18 ? { ...pose(f), footR: R(f), footL: L(f) } : pose(f));
  const pin = feet(down(18))[0];
  return (f) => {
    const q = down(f);
    if (f <= 18) return q;
    const now = feet(q)[0];
    return { ...q, from: [pin[0] - now[0], pin[1] - now[1]] };
  };
}
const breathe = (f: number, n: number): number => Math.sin((f / n) * TAU);
const RSTAND: Clip<RdPose> = {
  frames: 60, loop: true,
  pose: (f) => {
    const b = breathe(f, 60);
    return { ...RD_STAND, hip: [b * 0.8, breathe(f + 15, 60) * 0.7, -3.4 + b * 0.7], chest: [14 - b * 1.5, 0, -10 + b * 2], head: [-12, 0, 26 + breathe(f, 30) * 3], handR: [7, -19 - b, 26 + b * 1.6], sword: norm([0.3 + b * 0.05, -0.86, -0.3 + b * 0.07]), flap: f / 30, wind: [-0.75, 0.1 + b * 0.1, 0.25 + breathe(f, 30) * 0.08] };
  },
};
/** HE CIRCLES, to his left, 24 frames a round: never turning his face from you, one foot crossing before the other, his knees deep, his
 *  shoulders level, the sword out behind the way he goes and his cloth streaming after him. */
export const RD_PACE = 1.4 * 39.19 / 30;
const CIRCLE: Clip<RdPose> = {
  frames: 24, loop: true,
  carry: (f) => [0, f * RD_PACE],
  pose: (f) => {
    const p = f / 24;
    const [r, ru, rd] = stride(p, 0.6, RD_PACE * 24, 4.5);
    const [l, lu, ld] = stride(p + 0.5, 0.6, RD_PACE * 24, 4.5);
    const low = Math.sin(p * TAU * 2);
    return {
      ...RD_STAND, hip: [0, Math.sin(p * TAU) * 1.2, -6 - low * 0.8], hips: [8, 3, -6 + Math.sin(p * TAU) * 10], chest: [15, 2, -8 - Math.sin(p * TAU) * 7], head: [-14, -4, 16],
      footR: [6, -4 + r, 2.6 + ru], footL: [-4, 4 + l, 2.6 + lu], toeR: rd ? 0 : 20, toeL: ld ? 0 : 20, outR: 12, outL: 34, kneeR: [1, -0.1, 0], kneeL: [1, 0.5, 0],
      handR: [4, -20, 27 + low], handL: [15, 9 - Math.sin(p * TAU) * 2, 36], sword: norm([0.16, -0.95, -0.12 + low * 0.03]), wind: [-0.4, -0.95, 0.2 + low * 0.1], flap: p * 2,
    };
  },
};
/** THE CUT, 48 frames: he sinks and winds back over his rear foot till his back is to you and the sword hangs behind him; holds it;
 *  drives off that foot, hips, then shoulders, then the arm, the blade last and all the way over, at full stretch at frame 24; it carries on
 *  down and round past him and drags his shoulders after it; he gathers himself and steps back. */
export const RD_HIT = 24;
const CUT: Clip<RdPose> = {
  frames: 48, hit: RD_HIT,
  pose: (() => {
    const b = keyed<RdPose>(RD_STAND, [
      [0, {}],
      [7, { hip: [-5, -1, -6], hips: [4, 0, -40], chest: [8, 0, -30], head: [-8, 0, 58], handR: [-9, -25, 40], sword: norm([-0.55, -0.82, -0.05]), edge: norm([0.7, -0.45, 0.4]), handL: [18, 6, 44], wind: [-0.4, 0.1, 0.1] }],
      [14, { hip: [-11, -1, -9], hips: [2, -4, -56], chest: [2, -8, -48], head: [-2, 0, 88], handR: [-24, -15, 58], sword: norm([-0.9, 0.12, -0.1]), edge: norm([-0.1, -0.1, 0.98]), handL: [16, 2, 52], wind: [-0.25, 0.1, 0] }],
      [22, { hip: [-12.5, -1, -10], chest: [0, -9, -52], handR: [-26, -13, 59], sword: norm([-0.92, 0.2, -0.16]) }],
      [23, { hip: [0, 0, -8], hips: [10, 0, -4], chest: [12, 0, -14], head: [-14, 0, 14], handR: [10, -16, 64], sword: norm([-0.1, -0.2, 0.97]), edge: norm([0.98, 0.1, 0.1]), handL: [2, 14, 48], swept: 30, wind: [-0.9, -0.2, 0.3] }, linear],
      [24, { ...RD_CUT }, linear],
      [25, { handR: [43, 9, 26], sword: norm([0.86, 0.34, -0.38]), edge: norm([-0.2, 0.2, -0.95]), swept: 80, chest: [36, 4, 48] }],
      [27, { handR: [34, 19, 20], sword: norm([0.42, 0.88, -0.2]), edge: norm([0, 0, -1]), elbowR: [-0.2, -0.6, 0.8], swept: 0, chest: [40, 4, 58], hip: [10, 0, -12], head: [-32, 0, -86] }],
      [31, { handR: [26, 24, 25], sword: norm([0.02, 0.98, -0.12]), edge: norm([0.1, 0, -1]), chest: [38, 2, 60], wind: [-0.4, -0.6, 0.1] }, easeOut],
      [34, {}],
      [36, { sword: norm([0.3, 0.93, -0.16]), handR: [27, 19, 26], edge: norm([0.1, 0, -1]) }],
      [41, { hip: [3, 0, -6], hips: [8, 0, 0], chest: [18, 0, 10], head: [-14, 0, 4], handR: [22, -6, 28], sword: norm([0.88, -0.25, -0.4]), edge: norm([0.3, -0.1, -0.95]), handL: [11, 12, 36] }],
      [48, { ...RD_STAND }],
    ]);
    const R = planted(RD_STAND.footR, [[3, 10, [-17, -8, 2.6], 4], [35, 43, RD_STAND.footR, 5]]);
    const L = planted(RD_STAND.footL, [[7, 13, [3, 6, 2.6], 4], [22, 24, [27, 5, 2.6], 4], [37, 45, RD_STAND.footL, 5]]);
    const toe = keyed<{ r: number }>({ r: 0 }, [[21, { r: 0 }], [24, { r: 44 }, linear], [33, { r: 40 }], [37, { r: 0 }]]);
    return (f) => ({ ...b(f), footR: R(f), footL: L(f), toeR: toe(f).r, toeL: f > 22 && f < 24 ? -20 : 0, flap: f / 24 });
  })(),
};
const RHURT: Clip<RdPose> = {
  frames: 14,
  pose: (() => {
    const b = keyed<RdPose>(RD_STAND, [[0, {}], [2, { hip: [-8, 1, -5], hips: [-8, 0, 0], chest: [-26, 8, 26], head: [-30, 10, 30], handR: [-4, -26, 40], handL: [14, 22, 50], sword: norm([-0.2, -0.9, 0.4]), wind: [0.7, 0, 0.3] }, easeOut], [6, { hip: [-6, 0, -9], chest: [26, 0, 6], head: [14, 0, 10], handR: [6, -20, 24], handL: [14, 5, 32], wind: [-0.4, 0, 0] }], [14, { ...RD_STAND }]]);
    const R = planted(RD_STAND.footR, [[0, 4, [-17, -10, 2.6], 4], [8, 13, RD_STAND.footR, 3]]);
    return (f) => ({ ...b(f), footR: R(f), flap: f / 20 });
  })(),
};
/** HIS DEATH, 44 frames: straightened by the blow, his knees go, he hangs there, then down on his side, his cloth settling over him. */
const RDIE: Clip<RdPose> = {
  frames: 44,
  pose: buckle<RdPose>(RD_STAND, [-15, -8, 3], [-9, 8, 3], rdFeet, keyed<RdPose>(RD_STAND, [
    [0, {}], [3, { hip: [-6, 0, -2], chest: [-24, 0, 14], head: [-34, 0, 10], handR: [-8, -24, 44], handL: [6, 24, 50], sword: norm([-0.5, -0.8, 0.3]), wind: [0.6, 0, 0.3] }, easeOut],
    [11, { hip: [-3, 0, -17], hips: [4, 0, 0], chest: [8, 6, 0], head: [30, 0, 0], handR: [4, -19, 12], handL: [8, 13, 14], sword: norm([0.4, -0.85, -0.1]), footR: [-15, -8, 3], footL: [-9, 8, 3], toeR: 60, toeL: 60, wind: [-0.2, 0, 0.2] }, easeIn],
    [17, { chest: [14, -6, 0] }], [25, { fall: [86, -12], hip: [0, 0, -4], hips: [0, 0, 0], chest: [2, 4, 0], head: [-6, 0, 50], footR: [-1, -7, 2.6], footL: [1, 6, 2.6], toeR: 50, toeL: 50, handR: [9, -24, 52], handL: [6, 15, 24], sword: norm([0.1, -0.55, 0.83]), edge: norm([0, 0.83, 0.55]), wind: [-0.3, 0.2, 0.4] }, easeIn], [27, { fall: [80, -12] }], [30, { fall: [87, -12] }], [44, { dead: 1, wind: [-0.5, 0, 0] }],
  ])),
};
/** HE COMES IN, 14 frames a round: low, quick, on the balls of his feet, the sword trailed out behind him. */
export const RD_RUN_PACE = 3.3 * 39.19 / 30;
const RRUN: Clip<RdPose> = {
  frames: 14, loop: true,
  carry: (f) => [f * RD_RUN_PACE, 0],
  pose: (f) => {
    const p = f / 14;
    const [r, ru, rd] = stride(p, 0.34, RD_RUN_PACE * 14, 9, 4);
    const [l, lu, ld] = stride(p + 0.5, 0.34, RD_RUN_PACE * 14, 9, 4);
    const s = Math.sin((p - 0.1) * TAU);
    return {
      ...RD_STAND, hip: [0, 0, -6.5 - Math.cos((p - 0.15) * TAU * 2) * 1.4], hips: [14, 0, s * 10], chest: [22, 0, -s * 16 - 8], head: [-26, 0, s * 6 + 6],
      footR: [r - 1, -4, 2.6 + ru], footL: [l - 1, 4, 2.6 + lu], toeR: rd ? 0 : 42, toeL: ld ? 0 : 42, outR: -6, outL: 6,
      handR: [-9 - s * 3, -20, 29 + s * 2], handL: [15 + s * 7, 9, 38], sword: norm([-0.78, -0.56, -0.14]), edge: norm([0.1, 0.1, -0.98]), wind: [-1.15, 0, 0.3], flap: p * 2,
    };
  },
};
/** AND STEPS BACK, 14 frames: one spring off both feet, back out of reach, his sword kept between you. */
const RBACK: Clip<RdPose> = {
  frames: 14,
  carry: (f) => [-52 * smooth((f - 3) / 7), 0],
  pose: (() => {
    // (from where his cut has left him, stretched out over his front foot: gathered, and off both feet at once)
    const Z = CUT.pose(34);
    const b = keyed<RdPose>(Z, [[0, {}], [3, { hip: [3, 0, -12], hips: [12, 0, -18], chest: [20, 0, -10] }], [6, { hip: [-3, 0, 5], hips: [2, 0, -18], chest: [4, 0, -10], handR: [16, -15, 36], sword: norm([0.86, -0.3, 0.1]), edge: norm([0.2, 0, -0.98]), handL: [8, 16, 44], wind: [0.9, 0, 0.35] }], [10, { hip: [-2, 0, -9], hips: [12, 0, -18], chest: [18, 0, -10] }], [14, { ...RD_STAND }]]);
    // (in the air both feet go with him: they leave the sand together and come down together)
    return (f) => { const up = f > 3 && f < 10 ? Math.sin(((f - 3) / 7) * Math.PI) * 9 : 0; const k = smooth((f - 3) / 7); return { ...b(f), footR: add(lerp3(Z.footR, RD_STAND.footR, k), [0, 0, up]), footL: add(lerp3(Z.footL, RD_STAND.footL, k), [0, 0, up]), toeR: up * 3, toeL: up * 3, flap: f / 16 }; };
  })(),
};
// ------------------------------------------------------------------------------------------------ HOW THEY WAIT (dunefolk/waiting.gd)
/** SITTING on the sand, his knees drawn up, an arm over one, his sword laid down beside him; his head nods, and comes up. */
const RD_SIT: RdPose = {
  ...RD_STAND, hip: [-6, 0, -21.4], hips: [-10, 0, 0], chest: [30, 0, 6], head: [-6, 0, -10],
  footR: [13, -7, 2.6], footL: [17, 7, 2.6], kneeR: [0.35, -0.25, 1], kneeL: [0.3, 0.3, 1], outR: -16, outL: 14,
  handR: [3, -17, 5.4], handL: [12, 9, 19], elbowR: [-0.7, -0.7, 0.2], elbowL: [-0.2, 0.9, 0.3], sword: norm([0.9, -0.42, -0.02]), edge: norm([-0.4, -0.9, 0]), wind: [-0.3, 0.1, 0.1],
};
const RSIT: Clip<RdPose> = {
  frames: 90, loop: true,
  pose: (f) => { const b = breathe(f, 45), n = smooth((f - 20) / 34) * (1 - smooth((f - 62) / 9)); return { ...RD_SIT, chest: [30 + b * 1.2 + n * 6, 0, 6], head: [-6 + n * 34, 0, -10 + n * 6], flap: f / 45 }; },
};
/** SHARPENING HIS BLADE: down on one knee, the sword laid over the other, a stone drawn along it, long strokes, his eyes on the edge. */
const RD_HONE: RdPose = {
  ...RD_STAND, hip: [-5, 0, -15.5], hips: [4, 0, -8], chest: [26, 0, 14], head: [16, 0, 8],
  footR: [-16, -8, 4], footL: [11, 7, 2.6], kneeR: [1, -0.2, -0.8], kneeL: [1, 0.25, 0.7], toeR: 66, outR: -6, outL: 14,
  handR: [10, -12, 20], handL: [16, 4, 23], elbowR: [-0.6, -0.8, -0.1], elbowL: [0, 1, 0.1], sword: norm([0.34, 0.93, 0.08]), edge: norm([0.9, -0.3, 0.3]), wind: [-0.3, 0.1, 0.1],
};
const RHONE: Clip<RdPose> = {
  frames: 36, loop: true,
  pose: (f) => {
    const k = f < 24 ? smooth(f / 24) : 1 - smooth((f - 24) / 12), up = f < 24 ? 0 : Math.sin(((f - 24) / 12) * Math.PI) * 4;
    const at = add(RD_HONE.handR, mul(RD_HONE.sword, 7 + 19 * k));
    return { ...RD_HONE, handL: [at[0] + 1.5, at[1], at[2] + 3 + up], chest: [26, 0, 12 + k * 7], head: [16, 0, 4 + k * 14], flap: f / 36 };
  },
};
/** LYING on his back, one knee up, the turban for a pillow, the sword under his hand. */
const RD_LIE: RdPose = {
  ...RD_STAND, fall: [-86, 0], hip: [0, 0, -2], hips: [0, 0, 0], chest: [-3, 0, 0], head: [14, 0, 24],
  footR: [1, -5, 2.6], footL: [3, 6, 15], kneeL: [1, 0.3, 0], kneeR: [1, -0.4, 0], outR: -34, outL: 10,
  handR: [2, -17, 30], handL: [6.5, 3, 37], elbowR: [-0.2, -1, 0], elbowL: [0.4, 1, 0], sword: norm([-0.02, -0.32, 0.95]), edge: norm([0, -0.95, -0.32]), wind: [0, 0, -0.4],
};
const RLIE: Clip<RdPose> = { frames: 60, loop: true, pose: (f) => { const b = breathe(f, 60); return { ...RD_LIE, chest: [-3 - b * 1.6, 0, 0], handL: [6.5 + b * 0.8, 3, 37], head: [14, 0, 24 + b * 3], flap: 0.2 }; } };
/** UP FROM EACH, his eyes on you before anything else of him moves. */
const RSITUP: Clip<RdPose> = {
  frames: 20,
  pose: keyed<RdPose>(RD_SIT, [
    [0, {}], [4, { head: [-22, 0, 0], chest: [22, 0, 0] }], [11, { hip: [-2, 0, -14], hips: [14, 0, -8], chest: [34, 0, -6], head: [-40, 0, 14], footR: [-6, -9, 2.6], kneeR: [1, -0.3, 0.4], handR: [8, -18, 14], handL: [17, 9, 24], sword: norm([0.7, -0.7, 0.05]) }],
    [20, { ...RD_STAND }],
  ]),
};
const RHONEUP: Clip<RdPose> = {
  frames: 16,
  pose: keyed<RdPose>(RHONE.pose(12), [
    [0, {}], [3, { head: [-16, 0, 6], chest: [20, 0, 8] }], [9, { hip: [-1, 0, -9], chest: [24, 0, -4], head: [-24, 0, 16], handR: [12, -18, 28], handL: [16, 9, 32], footR: [-10, -9, 3], toeR: 20, sword: norm([0.5, -0.4, 0.7]), edge: norm([0.8, 0.2, -0.5]) }],
    [16, { ...RD_STAND }],
  ]),
};
const RLIEUP: Clip<RdPose> = {
  frames: 26,
  pose: keyed<RdPose>(RD_LIE, [
    [0, {}], [3, { head: [34, 0, 0] }], [11, { fall: [-34, 0], hip: [-4, 0, -14], chest: [40, 0, 0], head: [-8, 0, 0], footR: [14, -7, 8], footL: [16, 7, 8], handR: [-8, -16, 18], handL: [14, 9, 26], sword: norm([0.6, -0.8, 0]), edge: norm([-0.6, -0.6, -0.5]) }],
    [18, { fall: [0, 0], hip: [-2, 0, -15], hips: [16, 0, -8], chest: [34, 0, -6], head: [-40, 0, 14], footR: [-7, -9, 2.6], footL: [10, 6, 2.6], outR: -40, handR: [8, -18, 14], handL: [16, 9, 26], sword: norm([0.7, -0.7, 0.05]) }],
    [26, { ...RD_STAND }],
  ]),
};
export const RD_MORE = { run: RRUN, back: RBACK, sit: RSIT, situp: RSITUP, hone: RHONE, honeup: RHONEUP, lie: RLIE, lieup: RLIEUP };
export const RD_CLIPS = { stand: RSTAND, walk: CIRCLE, attack: CUT, hurt: RHURT, die: RDIE };

const ASTAND: Clip<AhPose> = {
  frames: 60, loop: true,
  pose: (f) => {
    const b = breathe(f, 60);
    return { ...AH_STAND, hip: [0, b * 0.6, -0.8 + b * 0.4], chest: [4 - b, 0, 6], head: [2 + b, 0, -8 + breathe(f + 20, 60) * 16], flap: f / 30, wind: [-0.5, 0.1, 0.1 + breathe(f, 30) * 0.06] };
  },
};
/** HE RUNS TO A NEW PLACE, 16 frames a round, his bow levelled in his left hand, his robe flying. */
export const AH_PACE = 4.2 * 39.19 / 30;
const ARUN: Clip<AhPose> = {
  frames: 16, loop: true,
  carry: (f) => [f * AH_PACE, 0],
  pose: (f) => {
    const p = f / 16;
    const [r, ru, rd] = stride(p, 0.3, AH_PACE * 16, 11, 5);
    const [l, lu, ld] = stride(p + 0.5, 0.3, AH_PACE * 16, 11, 5);
    const s = Math.sin((p - 0.1) * TAU);
    return {
      ...AH_STAND, hip: [0, 0, -5.4 - Math.cos((p - 0.15) * TAU * 2) * 1.8], hips: [12, 0, s * 12], chest: [16, 0, -s * 22], head: [-14, 0, s * 8],
      footR: [r - 1, -3.4, 2.6 + ru], footL: [l - 1, 3.4, 2.6 + lu], toeR: rd ? (r < 0 ? -r * 2.6 : 0) : 46, toeL: ld ? (l < 0 ? -l * 2.6 : 0) : 46, outR: -4, outL: 4,
      handL: [11 - s * 4, 14, 37 + s], handR: [8 + s * 13, -9, 39 - s * 3], elbowR: [-1, -0.4, -0.4], bow: norm([0.72, 0.05, 0.66 + s * 0.06]), wind: [-1.15, 0, 0.35], flap: p * 2,
    };
  },
};
/** THE SHOT, 64 frames: he sets his feet, takes an arrow over his shoulder, lays it on the string and opens the bow WITH HIS BACK, his
 *  elbow going round behind him; holds, straining; looses (frame 36): the string is home in one, his hand flies back off it, the bow
 *  rolls over in his fist and the kick of it sends him back half a step. */
export const AH_HIT = 36;
const SHOT: Clip<AhPose> = {
  frames: 64, hit: AH_HIT,
  pose: (() => {
    const b = keyed<AhPose>(AH_STAND, [
      [0, {}],
      [8, { hip: [0, 0, -3], hips: [0, 0, -26], chest: [0, 0, -18], head: [0, 0, 40], handL: [20, 8, 42], bow: norm([0.3, 0.1, 0.95]), handR: [-3, -10, 62], elbowR: [0.6, -0.9, 0.6] }],
      [11, { handR: [-7, -9, 60] }],
      [17, { hip: [-1, 0, -4], hips: [0, 0, -50], chest: [6, -2, -18], head: [4, 2, 66], handL: [25, 2, 50], handR: [18.5, 1.5, 50], elbowR: [-0.5, -1, 0.2], bow: norm([0.12, -0.16, 1]) }],
      [19, { arrow: true, drawn: 0.01 }],
      [20, { drawn: 0.02 }],
      [31, { ...AH_DRAW }, (k) => smooth(k) ** 1.25],
      [35, { hip: [-7.5, 0, -7.6], chest: [-11, -18, -29], handR: [-7.2, -4.7, 55.1] }],
      [36, { drawn: 0, arrow: false, handR: [-13, -9, 57], chest: [-10, -10, -34], handL: [28, 1.5, 56] }, linear],
      [40, { hip: [-11, 0, -7], hips: [-4, 0, -56], chest: [-12, -8, -32], handR: [-19, -9, 48], handL: [18, 3, 52], bow: norm([0.62, -0.1, 0.78]), wind: [-0.2, 0.1, 0.3] }, easeOut],
      [46, { hip: [-9, 0, -4], chest: [2, -2, -14], handR: [-8, -10, 38], handL: [17, 5, 46], bow: norm([0.4, 0, 0.92]), wind: [-0.6, 0.1, 0.1] }],
      [64, { ...AH_STAND }],
    ]);
    const L = planted(AH_STAND.footL, [[2, 9, [15, 3, 2.6], 4], [43, 49, [6, 3, 2.6], 3], [56, 62, AH_STAND.footL, 2]]);
    const R = planted(AH_STAND.footR, [[8, 16, [-19, -5, 2.6], 4], [36, 41, [-29, -6, 2.6], 4], [49, 56, AH_STAND.footR, 4]]);
    return (f) => {
      const q = b(f);
      if (f < 19) q.drawn = 0;
      const strain = f > 30 && f < 36 ? Math.sin(f * 2.9) * 0.35 : 0;
      const side = smooth((f - 6) / 10) * (1 - smooth((f - 44) / 10));
      return { ...q, handR: [q.handR[0], q.handR[1], q.handR[2] + strain] as V3, footL: L(f), footR: R(f), outR: -24 - 60 * side, outL: 14 - 28 * side, toeR: 0, toeL: 0, flap: f / 26 };
    };
  })(),
};
const AHURT: Clip<AhPose> = {
  frames: 14,
  pose: (() => {
    const b = keyed<AhPose>(AH_STAND, [[0, {}], [2, { hip: [-8, 0, -4], hips: [-6, 0, 0], chest: [-24, 6, 20], head: [-26, 0, 24], handL: [6, 22, 44], bow: norm([-0.3, 0.3, 0.9]), handR: [12, -13, 52], wind: [0.7, 0, 0.2] }, easeOut], [6, { hip: [-7, 0, -8], chest: [28, 0, 0], head: [16, 0, 0], handR: [9, -4, 40], handL: [4, 20, 38], bow: norm([0.15, 0, 1]), wind: [-0.4, 0, 0] }], [14, { ...AH_STAND }]]);
    const R = planted(AH_STAND.footR, [[0, 4, [-15, -6, 2.6], 4], [8, 13, AH_STAND.footR, 3]]);
    return (f) => ({ ...b(f), footR: R(f), flap: f / 20 });
  })(),
};
const ADIE: Clip<AhPose> = {
  frames: 44,
  pose: buckle<AhPose>(AH_STAND, [-18, -6, 3], [-12, 6, 3], ahFeet, keyed<AhPose>(AH_STAND, [
    [0, {}], [3, { hip: [-6, 0, -2], chest: [-26, 0, -12], head: [-30, 0, -10], handL: [4, 24, 50], handR: [-2, -20, 52], bow: norm([-0.4, 0.4, 0.8]), wind: [0.6, 0, 0.3] }, easeOut],
    [12, { hip: [-4, 0, -20], hips: [2, 0, 0], chest: [6, -4, 0], head: [30, 0, 0], handL: [9, 17, 24], handR: [6, -13, 18], bow: norm([0.3, 0.7, 0.6]), footR: [-18, -6, 3], footL: [-12, 6, 3], toeR: 60, toeL: 60, wind: [-0.2, 0, 0.2] }, easeIn],
    [18, { chest: [12, -8, 0] }], [27, { fall: [86, 12], hip: [0, 0, -3], hips: [0, 0, 0], chest: [2, -4, 0], head: [-6, 0, -50], footR: [-1, -6, 2.6], footL: [1, 5, 2.6], toeR: 50, toeL: 50, handL: [8, 21, 58], handR: [6, -14, 30], bow: norm([0.05, 0.5, 0.86]), wind: [-0.3, -0.2, 0.4] }, easeIn], [29, { fall: [80, 12] }], [32, { fall: [87, 12] }], [44, { dead: 1, wind: [-0.5, 0, 0] }],
  ])),
};
/** AN ARCHER SITTING, one leg folded under him, his bow across his knees, running his fingers down its string; and up. */
const AH_SIT: AhPose = {
  ...AH_STAND, hip: [-5, 0, -25.6], hips: [-8, 0, 0], chest: [26, 0, 0], head: [10, 0, -6],
  footR: [13, 5, 3], footL: [18, 9, 2.6], kneeR: [0.6, -1, 0.35], kneeL: [0.4, 0.5, 1], outR: 60, outL: 16,
  handL: [15, 12, 16], handR: [14, -5, 17], elbowL: [-0.3, 0.9, 0.2], elbowR: [-0.4, -0.9, 0.2], bow: norm([0.18, 0.96, 0.2]), wind: [-0.25, 0.1, 0.1],
};
const ASIT: Clip<AhPose> = { frames: 60, loop: true, pose: (f) => { const b = breathe(f, 60); return { ...AH_SIT, handR: [14, -5 - b * 5, 17 - b], chest: [26 + b, 0, -b * 4], head: [10, 0, -6 - b * 8], flap: f / 60 }; } };
const ASITUP: Clip<AhPose> = {
  frames: 20,
  pose: keyed<AhPose>(AH_SIT, [
    [0, {}], [4, { head: [-16, 0, 0] }], [12, { hip: [-1, 0, -14], hips: [10, 0, 0], chest: [26, 0, 0], head: [-26, 0, 0], footR: [-6, -6, 2.6], outR: -20, kneeR: [1, -0.3, 0.3], handL: [8, 18, 30], bow: norm([0.3, 0.3, 0.9]), handR: [9, -8, 26] }],
    [20, { ...AH_STAND }],
  ]),
};
export const AH_MORE = { sit: ASIT, situp: ASITUP };
export const AH_CLIPS = { stand: ASTAND, walk: ARUN, attack: SHOT, hurt: AHURT, die: ADIE };
