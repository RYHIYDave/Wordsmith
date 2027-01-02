// THE CULT ANEW, HOW THEY MOVE: every list the game plays, at its own length and with its blow on its own frame, as today
// (godot/scripts/monster_moves.gd). Each move is told by the BODY only; the cloth, the cowl's point and the cord come after it by a sum of
// their own (`cloth`), so that nothing of them is ever still while he is not.
import { D, TAU, TILE3, clamp01, easeIn, easeOut, jointsOf, keyed, lerp, linear, mod, planted, smooth } from './desert_kit';
import type { Clip, Key } from './desert_kit';
import { norm } from './skeleton';
import type { V3 } from './skeleton';
import { REST_OF, SIZE, manOf } from './cult_anew';
import type { CuPose, Who } from './cult_anew';

type K = Key<CuPose>;
export interface CultClip extends Clip<CuPose> { fps: number; step: number }
const C0 = REST_OF.cultist, K0 = REST_OF.dagger, P0 = REST_OF.priest;

/** HIS CLOTH AFTER HIM: springs that chase where he goes, worked out once for a whole list (a round of steps: after two rounds of it). */
function cloth(who: Who, look: number, c: Clip<CuPose>, dt: number): (f: number) => CuPose {
  const n = c.frames;
  const pose = (f: number): CuPose => c.pose(c.loop ? mod(f, n) : Math.max(0, Math.min(n - 1, f)));
  const go = (f: number): readonly [number, number] => (c.carry ? c.carry(f) : [0, 0]);
  const B = manOf(look);
  const top = (f: number): V3 => { const p = pose(f); const q = jointsOf(B, p).head.to([-2, 0, 56]); const g = go(f); return [q[0] + g[0] + p.by[0], q[1] + g[1], q[2] + p.by[2]]; };
  const mid = (f: number): V3 => { const p = pose(f); const g = go(f); return [p.hip[0] + g[0] + p.by[0], p.hip[1] + g[1] + p.by[1], p.hip[2] + p.by[2]]; };
  // (the great key on its chain, chasing his left fist)
  const fist = (f: number): V3 => { const p = pose(f); const g = go(f); const q = jointsOf(B, p).arm.L.fist; return [q[0] + g[0] + p.by[0], q[1] + g[1], q[2] + p.by[2]]; };
  let kx: V3 = [0, 0, 0], kv: V3 = [0, 0, 0];
  const turn = (f: number): number => { const p = pose(f); return p.hips[2] + p.chest[2] * 0.6; };
  const out: CuPose[] = [];
  const x = [0, 0, 0, 0, 0, 0, 0], v = [0, 0, 0, 0, 0, 0, 0];
  const cap = [13, 8, 60, 9, 6, 6, 5];
  const from = c.loop ? -2 * n : 0;
  const k = dt * 30;
  for (let f = from; f < n; f++) {
    const a = mid(f), b = mid(f - 1), s = top(f), t = top(f - 1);
    const still = !c.loop && f === 0;
    const m = still ? [0, 0, 0] : [a[0] - b[0], a[1] - b[1], a[2] - b[2]].map((q) => q / k);
    const h = still ? [0, 0, 0] : [s[0] - t[0], s[1] - t[1], s[2] - t[2]].map((q) => q / k);
    const w = still ? 0 : (turn(f) - turn(f - 1)) / k;
    const want = [-m[0] * 3.0, -m[1] * 3.0, -w * 4.2, Math.max(0, -m[2]) * 2.6, -h[0] * 1.5, -h[1] * 1.5, -h[2] * 0.9];
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 3; j++) { v[i] += ((want[i] - x[i]) * 0.3 - v[i] * 0.62) * (k / 3); x[i] += v[i] * (k / 3) * 1.6; }
      x[i] = Math.max(-cap[i], Math.min(cap[i], x[i]));
    }
    if (who === 'keyblade') {
      const u = fist(f), t0 = fist(f - 1);
      const w0: V3 = still ? [0, 0, 0] : [-(u[0] - t0[0]) * 1.5, -(u[1] - t0[1]) * 1.5, -(u[2] - t0[2]) * 0.8];
      for (let j = 0; j < 3; j++) { kv = [0, 1, 2].map((i) => kv[i] + (w0[i] - kx[i]) * 0.22 - kv[i] * 0.36) as unknown as V3; kx = [0, 1, 2].map((i) => Math.max(-16, Math.min(16, kx[i] + kv[i] * 0.6))) as unknown as V3; }
    }
    if (f >= 0) {
      const p0 = pose(f);
      let p = p0;
      if (who === 'keyblade' && p0.key) {
        const q = norm([p0.key[0] + kx[0], p0.key[1] + kx[1], p0.key[2] + kx[2]], [0, 0, -1]);
        const l = Math.hypot(...p0.key);
        // (its end never in the floor)
        const high = jointsOf(B, p0).arm.L.fist[2] + p0.by[2];
        const dz = Math.max(q[2], -(high - 2) / (l + 20));
        const flat = Math.hypot(q[0], q[1]) || 1, side = Math.sqrt(Math.max(0, 1 - dz * dz));
        p = { ...p0, key: flat < 0.05 ? [dz < q[2] ? 0 : side * l, 0, dz * l] : [(q[0] / flat) * side * l, (q[1] / flat) * side * l, dz * l] };
      }
      out.push({ ...p, trail: [p.trail[0] + x[0], p.trail[1] + x[1], 0], whip: p.whip + x[2], lift: p.lift + Math.max(0, x[3]), tip: [x[4], x[5], x[6]], swing: who === 'priest' ? [p.swing[0] + x[4] * 0.13, p.swing[1] + x[5] * 0.13, 0] : p.swing });
    }
  }
  return (f) => out[Math.max(0, Math.min(n - 1, Math.round(c.loop ? mod(f, n) : f)))];
}
const clip = (frames: number, fps: number, step: number, pose: (f: number) => CuPose, more: Partial<CultClip> = {}): CultClip => ({ frames, fps, step, pose, ...more });

// ------------------------------------------------------------------------------------------------ THE CULTIST
const cIdle = clip(24, 20, 2, (f) => { const a = (f / 24) * TAU; return { ...C0, flick: f / 24, hip: [Math.sin(a) * 0.6, Math.cos(a) * 0.9, -0.5 - 0.4 * Math.sin(a * 2)], chest: [17 + 2 * Math.sin(a), 2.5 * Math.cos(a), 0], head: [-14 + 3 * Math.sin(a + 1), 0, 6 * Math.sin(a)], handL: [8 + 0.8 * Math.sin(a), 19, 33 + 0.9 * Math.cos(a)], fire: 1 + 0.12 * Math.sin(a * 2) }; }, { loop: true });
/** He glides: small quick steps, four to a round, the head low and nearly still, the robe dragging. */
const C_GO = (16 / 28) * 2.6 * TILE3;
/** A foot on the floor for half of its round, going back under him at just his pace, then through to the front. */
function steps(q: number, go: number, high: number): V3 { const k = mod(q, 1), h = go / 4; return k < 0.5 ? [h - k * go, 0, 2.2] : [-h + (k - 0.5) * 4 * h, 0, 2.2 + high * Math.sin((k - 0.5) * TAU)]; }
const cWalk = clip(16, 28, 1, (f) => {
  const p = f / 16, a = p * TAU * 2;
  const st = (q: number): V3 => steps(q, C_GO / 2, 3);
  const R = st(p * 2), L = st(p * 2 + 0.5);
  return { ...C0, flick: p, hip: [2, Math.sin(a) * 1.4, -1.6 - 0.8 * Math.cos(a * 2)], hips: [9, Math.sin(a) * 3, Math.cos(a) * 9], chest: [22, -Math.sin(a) * 3, -Math.cos(a) * 12], head: [-20, 0, Math.cos(a) * 4],
    footR: [R[0], -3.6, R[2]], footL: [L[0], 3.6, L[2]], handL: [9 + Math.cos(a), 18.5, 33 + Math.sin(a * 2)], handR: [4 + 6 * Math.cos(a), -10, 25], stream: [-0.75, -1], trail: [-2 + Math.cos(p * TAU), Math.sin(p * TAU) * 1.5, 0] };
}, { loop: true, carry: (f) => [(f / 16) * C_GO, 0] });
/** THE FIRE DRAGGED UP, 60 frames, his blow on frame 36 (the ground bursts then): he drops on one knee and drives the flame into the floor under both palms; it is gone
 *  down there. Then he drags it up again out of the ground, a hand's breadth at a time, all of him hauling on it, his back bent, shaking, his hands claws; it comes loose:
 *  he is torn upright, thrown back on his hind leg, both arms flung high and wide, and what he held goes out over him. He sways, and has himself again. */
const cPull = clip(60, 30, 2, (() => {
  const ft = planted([-2, -3.6, 2.2], [[1, 5, [-13, -6, 2.6], 4], [34, 37, [-15, -7, 2.2], 2], [48, 57, [-2, -3.6, 2.2], 3]]);
  const fl = planted([2.5, 3.6, 2.2], [[2, 6, [12, 6, 2.2], 5], [47, 55, [2.5, 3.6, 2.2], 4]]);
  const k = keyed<CuPose>({ ...C0, palmR: 0.4 }, [
    [0, {}] as K,
    // (up on it, the flame between his hands; and down)
    [3, { hip: [-1, 0, 1], hips: [-6, 0, 0], chest: [-8, 0, 0], head: [-10, 0, 0], handR: [6, -6, 50], handL: [7, 6, 50], palmR: 1, palmL: 1, fire: 1.7, elbowR: [0.2, -1, 0.2], elbowL: [0.2, 1, 0.2] }],
    [6, { hip: [2, 0, -15], hips: [26, 0, 0], chest: [46, 0, 0], head: [-38, 0, 0], handR: [27, -8, 3], handL: [28, 8, 3], palmR: 0.2, palmL: 0.2, fire: 1.2, elbowR: [-0.4, -1, 0.3], elbowL: [-0.4, 1, 0.3] }, easeIn],
    [8, { hip: [3, 0, -16.5], chest: [51, 0, 0], head: [-30, 0, 0], fire: 0 }, easeOut],
    // (it will not come: his weight goes back, his arms stay down there)
    [14, { hip: [-3, 0, -14], hips: [22, 0, 5], chest: [44, 0, 6], head: [-24, 0, -6], handR: [25, -9, 6], handL: [26, 9, 5], palmR: 0.6, palmL: 0.6, fire: 0.25 }],
    [20, { hip: [-6, 0, -12.5], hips: [16, 0, -6], chest: [38, 0, -8], head: [-20, 0, 8], handR: [22, -9, 12], handL: [23, 8, 10], fire: 0.5 }],
    [26, { hip: [-9, 0, -11], hips: [9, 0, 5], chest: [31, 0, 7], head: [-14, 0, -6], handR: [19, -8, 17], handL: [20, 8, 19], fire: 0.8 }],
    [32, { hip: [-12, 0, -11], hips: [2, 0, -3], chest: [25, 0, -4], head: [-8, 0, 0], handR: [16, -7, 24], handL: [17, 7, 23], fire: 1.2 }],
    [34, { hip: [-12.5, 0, -12], chest: [29, 0, 0], handR: [16, -6, 22], handL: [17, 6, 22], fire: 1.3 }, linear],
    // (loose)
    [35, { hip: [-8, 0, -5], hips: [-8, 0, 0], chest: [-6, 0, 0], head: [-14, 0, 0], handR: [10, -12, 48], handL: [11, 12, 48], palmR: 0.9, palmL: 0.9, fire: 1.5, elbowR: [0.2, -1, 0], elbowL: [0.2, 1, 0] }, linear],
    [36, { hip: [-5, 0, 1.5], hips: [-16, 0, 0], chest: [-34, 0, 0], head: [-22, 0, 0], handR: [-3, -13, 80], handL: [-2, 13, 80], palmR: 1, palmL: 1, fire: 1.1 }, linear],
    [40, { hip: [-6, 0, 0.5], chest: [-38, 0, 0], handR: [-9, -17, 76], handL: [-8, 17, 76], fire: 0 }, easeOut],
    [45, { hip: [-5, 0, -2], hips: [-9, 0, 4], chest: [-20, 0, 5], head: [-6, 0, 4], handR: [2, -21, 52], handL: [3, 21, 54] }],
    [53, { hip: [0, 0, -4], hips: [8, 0, 0], chest: [27, 0, 0], head: [-10, 0, 0], handR: [6, -11, 26], handL: [10, 16, 30], palmL: 1, palmR: 0, elbowR: C0.elbowR, elbowL: C0.elbowL }],
    [59, { ...C0 }],
  ]);
  return (f) => {
    const p = k(f), own = clamp01(f / 3), back = clamp01((f - 50) / 9), pull = f > 8 && f < 35;
    // (the strain in him: small, quick, worse to the end)
    const s = pull ? 0.35 + 0.85 * ((f - 8) / 26) : 0, q = Math.sin(f * 2.9) * s, r = Math.cos(f * 3.7) * s;
    const mid: V3 = [(p.handR[0] + p.handL[0]) / 2 + 0.6, (p.handR[1] + p.handL[1]) / 2, (p.handR[2] + p.handL[2]) / 2 + (f < 6 ? 2.4 : f < 35 ? -3 : f < 36 ? 1 : -8)];
    const fireAt: V3 | null = f === 0 || f >= 50 ? null : [lerp(C0.handL[0] + 1.2, mid[0], own), lerp(C0.handL[1], mid[1], own), lerp(C0.handL[2] + 1.6, mid[2], own)];
    return { ...p, chest: [p.chest[0] + q * 1.6, p.chest[1] + r * 1.4, p.chest[2]], handR: [p.handR[0] + r * 0.6, p.handR[1], p.handR[2] + q * 0.7], handL: [p.handL[0] - r * 0.6, p.handL[1], p.handL[2] - q * 0.7],
      footR: ft(f), footL: fl(f), toeR: f > 4 && f < 36 ? 55 : f >= 36 && f < 48 ? 18 : 0, fireAt, stream: pull ? [0, 0.9] : f > 34 && f < 40 ? [0, -1.7] : [0, -1], fire: f > 40 ? back : p.fire, flick: mod(f / 15, 1) };
  };
})(), { hit: 36 });

// ------------------------------------------------------------------------------------------------ STRUCK, all three
const guttered = (who: Who, p: Partial<CuPose>, k: number): Partial<CuPose> => (who === 'dagger' || who === 'keyblade' ? p : { ...p, fire: k });
/** Thrown half round, his cowl off his head, the flame guttering. */
const reel = (who: Who): CultClip => {
  const R = REST_OF[who];
  const st = who === 'priest';
  const fr = planted(R.footR, [[1, 5, [-10, -7, 2.2], 4], [11, 16, R.footR, 3]]);
  const fl = planted(R.footL, [[0, 3, [-1, 8, 2.2], 2], [12, 17, R.footL, 3]]);
  const k = keyed<CuPose>(R, [
    [0, guttered(who, { hip: [-3, 0, -2], hips: [-8, -6, -20], chest: [-16, -10, -30], head: [-16, -14, -34], cowl: 0 }, 0.7)] as K,
    [3, guttered(who, { hip: [-7, -1, -5], hips: [-12, -8, -30], chest: [-26, -14, -46], head: [-22, -18, -44], cowl: 1, handL: [-3, 15, 62], handR: st ? [-6, -20, 33] : [-20, -15, 24], palmL: 1, palmR: 1, blade: norm([-0.7, -0.6, 0.5]), elbowL: [0, 1, 0.4], elbowR: [-0.6, -1, 0.2], eyes: 0, ...(st ? { staff: norm([-0.4, -0.35, 1]) } : {}) }, 0.3), easeOut],
    [8, guttered(who, { hip: [-8, -1, -6], hips: [2, -4, -18], chest: [16, -8, -30], head: [18, -8, -14], handL: [14, 3, 49], handR: st ? [-2, -19, 33] : [-11, -12, 23] }, 0.35)],
    [13, guttered(who, { hip: [-3, 0, -3], hips: [6, 0, -4], chest: [24, 0, -6], head: [6, 0, 4], cowl: 1, handL: [12, 10, 44], handR: st ? [0, -17, 33] : [8, -9, 43], ...(st ? { staff: norm([-0.1, -0.1, 1]) } : {}) }, 0.7)],
    [17, { ...R }],
  ]);
  return clip(18, 30, 2, (f) => { const p = k(f); return { ...p, cowl: f >= 2 && f < 14 ? 1 : 0, eyes: f < 2 || f >= 14 ? 1 : 0, footR: fr(f), footL: fl(f), flick: mod(f / 9, 1), stream: [-0.5, -0.9] }; });
};
/** A great blow: down on one knee, a hand on the floor, his head hanging; and up again. */
const knee = (who: Who): CultClip => {
  const R = REST_OF[who];
  const st = who === 'priest';
  const fr = planted(R.footR, [[1, 6, [-15, -6, 2.6], 3], [22, 28, R.footR, 3]]);
  const fl = planted(R.footL, [[0, 4, [6, 6, 2.2], 4], [23, 29, R.footL, 3]]);
  const k = keyed<CuPose>(R, [
    [0, guttered(who, { hip: [-4, 0, -4], hips: [-6, -4, -14], chest: [-20, -8, -24], head: [-18, -8, -20], handL: [2, 14, 58], palmL: 1, handR: st ? [2, -18, 34] : [-16, -15, 26], blade: norm([-0.7, -0.6, 0.5]) }, 0.5)] as K,
    [6, guttered(who, { hip: [-5, 0, -15], hips: [10, 0, -6], chest: [40, 0, -10], head: [30, 0, 0], handL: [12, 11, 14], palmL: 0.2, handR: st ? [9, -14, 36] : [15, -11, 3], palmR: 0.4, blade: norm([0.8, 0.6, 0.06]), ...(st ? { staff: norm([0.1, -0.04, 1]) } : {}) }, 0.2), easeIn],
    [9, { hip: [-5, 0, -16], chest: [48, 0, -10], head: [34, 0, 0] }, easeOut], [19, { chest: [42, 0, -6], head: [10, 0, 0], hip: [-5, 0, -15] }],
    [29, { ...R }],
  ]);
  return clip(30, 30, 2, (f) => ({ ...k(f), cowl: f >= 2 && f < 22 ? 1 : 0, eyes: f < 2 || f >= 22 ? 1 : 0, footR: fr(f), footL: fl(f), toeR: f > 3 && f < 25 ? 60 : 0, flick: mod(f / 10, 1) }));
};

// ------------------------------------------------------------------------------------------------ DEATH, two kinds
/** THROWN BACK: off his feet, down on his back, his arms after him, the cloth settling over him. */
const flung = (who: Who, frames: number): CultClip => {
  const R = REST_OF[who];
  const st = who === 'priest';
  const e = frames - 1;
  const k = keyed<CuPose>(R, [
    [0, { hip: [-3, 0, -1], hips: [-14, 0, -14], chest: [-24, -6, -20], head: [-20, -8, -16], handL: [8, 13, 58], handR: [6, -16, 30], palmL: 1, palmR: 1, fire: 0, eyes: 0, blade: norm([-0.4, -0.7, 0.6]), ...(st ? { staff: norm([-0.3, -0.5, 1]) } : {}) }] as K,
    [5, { hip: [-14, 0, 0], hips: [-46, 0, -10], chest: [-20, 0, -14], head: [10, 0, 0], footR: [5, -6, 12], footL: [9, 6, 17], handL: [6, 13, 52], handR: [8, -14, 40], cowl: 1 }, easeOut],
    [10, { hip: [-20, 0, -20.5], hips: [-82, 0, -8], chest: [-6, 0, -6], head: [4, 0, 14], footR: [4, -9, 9], footL: [7, 8, 14], handL: [-34, 24, 12], handR: [-32, -24, 12], kneeR: [0.4, -0.2, 1], kneeL: [0.4, 0.2, 1] }, easeIn],
    [14, { hip: [-21, 0, -19], hips: [-84, 0, -8], chest: [-4, 0, -4], head: [-8, 0, 22], footR: [2, -10, 3], footL: [4, 7, 6], handL: [-40, 22, 6], handR: [-36, -22, 5] }, easeOut],
    [19, { hip: [-21, 0, -21], hips: [-87, 0, -8], chest: [-3, 0, -4], head: [-6, 0, 30], footR: [4, -10, 2], footL: [5, 8, 2.4], handL: [-40, 20, 2.4], handR: [-34, -21, 2.2], blade: norm([0.2, -0.95, 0.03]), palmL: 0.4, palmR: 0.4 }, easeIn],
    [e, {}],
  ]);
  return clip(frames, 30, 2, (f) => ({ ...k(f), cowl: f >= 2 ? 1 : 0, dead: 1, heap: 1, flick: 0, outR: -40, outL: 40, staff: st && f < 8 ? k(f).staff : null }));
};
/** ON HIS FACE: his knees go under him, he hangs there a moment, and pitches forward flat, one arm under him, one thrown ahead. */
const pitched = (who: Who, frames: number): CultClip => {
  const R = REST_OF[who];
  const st = who === 'priest';
  const k = keyed<CuPose>(R, [
    [0, { hip: [-2, 0, -2], hips: [4, 0, 8], chest: [30, 0, 14], head: [20, 0, 6], handL: [9, 6, 32], handR: [8, -8, 30], palmL: 1, palmR: 1, fire: 0, eyes: 0, blade: norm([0.5, -0.6, -0.4]) }] as K,
    [5, { hip: [0, 0, -13], hips: [8, 0, 4], chest: [26, 0, 8], head: [30, 0, 4], footR: [-12, -5, 2.4], footL: [-10, 5, 2.4], handL: [9, 9, 18], handR: [6, -12, 16], cowl: 0 }, easeIn],
    [9, { hip: [3, 0, -15], hips: [20, 0, 2], chest: [30, 0, 4], head: [24, 0, 10], handL: [17, 10, 18], handR: [8, -14, 12] }, linear],
    [14, { hip: [12, 0, -21], hips: [84, 0, 4], chest: [6, 0, 4], head: [-4, 0, 24], footR: [-14, -7, 3], footL: [-13, 6, 2.4], handL: [44, 15, 5], handR: [24, -19, 4], elbowL: [0, 1, 0.3], elbowR: [-0.3, -1, 0.3], kneeR: [0, -0.4, -1], kneeL: [0, 0.4, -1] }, easeIn],
    [17, { hip: [12, 0, -20], hips: [80, 0, 4], chest: [4, 0, 4], handL: [45, 15, 7] }, easeOut],
    [21, { hip: [12, 0, -21.5], hips: [86, 0, 4], chest: [3, 0, 4], head: [-16, 0, 38], handL: [46, 16, 2.4], handR: [22, -20, 2.4], palmL: 0.4, palmR: 0.4, blade: norm([0.5, -0.85, 0.02]) }, easeIn],
    [frames - 1, {}],
  ]);
  return clip(frames, 30, 2, (f) => ({ ...k(f), cowl: f >= 14 ? 1 : 0, dead: 1, heap: 1, flick: 0, toeR: f > 2 ? 60 : 0, toeL: f > 2 ? 60 : 0, staff: st && f < 4 ? R.staff : null }));
};
/** ON HIS SIDE: the blow spins him half round, his legs cross, and he comes down on his left shoulder and lies with his knees drawn up. */
const spun = (who: Who, frames: number): CultClip => {
  const R = REST_OF[who];
  const st = who === 'priest';
  const k = keyed<CuPose>(R, [
    [0, { hip: [-2, 1, -1], hips: [-4, 4, 20], chest: [-6, 8, 34], head: [-10, 10, 24], handL: [-2, 18, 44], handR: [14, -6, 46], palmL: 1, palmR: 1, fire: 0, eyes: 0, blade: norm([0.7, 0.4, 0.5]) }] as K,
    [5, { hip: [-2, 5, -5], hips: [0, 24, 46], chest: [4, 16, 30], head: [6, 16, 10], footR: [6, -4, 4], footL: [-6, 4, 2.4], handL: [-6, 24, 30], handR: [10, 10, 50], cowl: 1 }, easeOut],
    [11, { hip: [0, 12, -20], hips: [4, 76, 16], chest: [10, 8, 10], head: [10, 6, 0], footR: [14, -8, 8], footL: [8, -7, 3], handL: [6, 40, 6], handR: [18, 26, 16], kneeR: [1, 0, 0.2], kneeL: [1, 0, 0] }, easeIn],
    [14, { hip: [0, 13, -19], hips: [4, 78, 10], head: [14, 0, 0], footR: [14, -8, 6], handR: [20, 26, 12] }, easeOut],
    [19, { hip: [0, 13, -21], hips: [4, 86, 8], chest: [14, 4, 10], head: [16, 4, 0], footR: [14, -9, 4], footL: [8, -8, 2.4], handL: [14, 42, 2.4], handR: [22, 22, 3], palmL: 0.4, palmR: 0.4, blade: norm([0.9, 0.4, 0.02]) }, easeIn],
    [frames - 1, {}],
  ]);
  return clip(frames, 30, 2, (f) => ({ ...k(f), cowl: f >= 2 ? 1 : 0, dead: 1, heap: 1, flick: 0, staff: st && f < 6 ? R.staff : null }));
};
/** HIS OWN FLAME TAKES HIM: it runs up his sleeve and over him; he beats at it, turns, his knees go, and there is nobody in the robe when it
 *  comes down. */
const burnt = (who: Who, frames: number): CultClip => {
  const R = REST_OF[who];
  const s = frames / 30;
  const k = keyed<CuPose>(R, [
    [0, { hip: [-2, 0, -2], hips: [-6, 0, -16], chest: [-14, 0, -20], head: [-20, 0, 10], handL: [9, 20, 46], handR: [4, -18, 40], palmL: 1, palmR: 1, fire: 1.4, eyes: 1 }] as K,
    [7 * s, { hip: [-4, 0, -4], hips: [-6, 0, 24], chest: [-18, 8, 40], head: [-30, 0, 20], handL: [-4, 22, 58], handR: [2, -18, 60], fire: 0 }],
    [14 * s, { hip: [0, 0, -12], hips: [2, 0, -10], chest: [20, -6, -14], head: [10, 0, -10], handL: [15, 10, 38], handR: [14, -10, 34], eyes: 0.5, footR: [-12, -6, 2.4], footL: [4, 6, 2.2] }],
    [20 * s, { hip: [1, 0, -20], hips: [10, 0, 0], chest: [46, 0, 0], head: [26, 0, 0], handL: [20, 12, 6], handR: [19, -11, 5], eyes: 0 }, easeIn],
    [frames - 1, { hip: [0, 0, -24], hips: [20, 0, 0], chest: [66, 0, 0], head: [20, 0, 0], handL: [16, 9, -5], handR: [15, -8, -5] }, easeOut],
  ]);
  return clip(frames, 30, 2, (f) => ({ ...k(f), burn: clamp01((f + 3) / (20 * s)) * 1.1, dead: f > 14 * s ? 1 : 0, flick: mod(f / 12, 1), staff: null, stream: [-0.3, -1] }));
};

// ------------------------------------------------------------------------------------------------ THE KNIFE MAN
const kIdle = clip(24, 20, 2, (f) => { const a = (f / 24) * TAU; return { ...K0, hip: [-1 + Math.sin(a), Math.cos(a) * 1.4, -4 - Math.sin(a * 2) * 0.9], chest: [26 + 3 * Math.sin(a * 2), 0, -10 + 5 * Math.cos(a)], head: [-22, 4 * Math.sin(a), 8 + 8 * Math.sin(a)], handR: [11 + Math.sin(a), -17, 25 + 1.4 * Math.cos(a)], handL: [17, 9 + Math.sin(a), 24 + Math.sin(a * 2)], blade: norm([0.55, 0.14 * Math.sin(a), 0.83]) }; }, { loop: true });
export const K_GO = (16 / 26) * 2.6 * TILE3;
/** He runs bent double, his chest over his knees, the blade trailing behind him. */
const kRun = clip(16, 26, 1, (f) => {
  const p = f / 16, a = p * TAU;
  const st = (q: number): { p: V3; t: number } => {
    const k = mod(q, 1);
    if (k < 0.3) return { p: [12 - (k / 0.3) * K_GO * 0.3, 0, 2.2], t: k > 0.2 ? (k - 0.2) * 400 : 0 };
    const u = (k - 0.3) / 0.7;
    return { p: [12 - K_GO * 0.3 + K_GO * 0.3 * smooth(u) - Math.sin(u * Math.PI) * 5, 0, 2.2 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * 11], t: 45 * (1 - u) };
  };
  const R = st(p), L = st(p + 0.5);
  return { ...K0, hip: [0, 0, -5 + 2.6 * Math.abs(Math.sin(a - 0.5))], hips: [26, 0, Math.cos(a) * 16], chest: [34, Math.sin(a) * 4, -Math.cos(a) * 24], head: [-46, 0, Math.cos(a) * 10], footR: [R.p[0], -4, R.p[2]], toeR: R.t, footL: [L.p[0], 4, L.p[2]], toeL: L.t,
    handR: [-9 - 5 * Math.cos(a), -16, 28 + 3 * Math.sin(a)], blade: norm([-0.86, -0.32, 0.3 + 0.12 * Math.sin(a)]), elbowR: [-0.5, -0.8, 0.5], handL: [19 - 9 * Math.cos(a), 8, 27 - 4 * Math.cos(a)], elbowL: [-0.4, 0.7, -0.6], trail: [-3, 0, 0] };
}, { loop: true, carry: (f) => [(f / 16) * K_GO, 0] });
/** How far the game has carried him by a frame of it (0.3 of a tile with each of its four blows: art/cultists.ts frenzyTravel). */
const came = (f: number): number => { let t = 0; for (const s of [15, 22, 29, 36]) if (f >= s) t += 0.3 * TILE3; return t; };
/** THE KNIFE, 82 frames, its four blows on frames 15, 22, 29 and 36, as today: a rip up across, a cut back, a thrust with all his length, and
 *  the leap: both hands on the dagger, down with his whole weight. A miss leaves him sprawling, and he scrambles up. */
const kFrenzy = clip(82, 30, 2, (() => {
  const g = 0.3 * TILE3;
  const fl = planted([6, 4.6, 2.2], [[9, 14, [19, 6, 2.2], 4], [24, 28, [40, 6, 2.2], 5]]);
  const fr = planted([-6, -5, 2.2], [[2, 7, [-10, -7, 2.2], 2], [16, 21, [22, -6, 2.2], 4]]);
  const k = keyed<CuPose>(K0, [
    [0, {}] as K,
    [6, { hip: [-5, 0, -8], hips: [20, 0, -26], chest: [30, 0, -42], head: [-30, 0, 46], handR: [-15, -17, 15], blade: norm([-0.8, -0.4, -0.25]), handL: [16, 6, 30], elbowR: [-0.6, -0.6, 0.6] }, easeOut],
    [13, { hip: [-6, 0, -9.5], chest: [34, 0, -50], handR: [-18, -14, 14] }],
    [15, { hip: [6, 0, -4], hips: [14, 0, 26], chest: [8, 0, 44], head: [-14, 0, -30], handR: [22, 6, 46], blade: norm([0.7, 0.5, 0.75]), handL: [-8, 20, 28], elbowR: [-0.2, -1, -0.3] }, linear],
    [19, { hip: [5, 0, -4], chest: [2, 0, 62], handR: [4, 20, 54], blade: norm([-0.35, 0.6, 0.8]), elbowR: [0.6, -0.5, 0.3] }, easeOut],
    [20.5, { hip: [2, 0, -6], hips: [16, 0, 30] }],
    [22, { hip: [6, 0, -7], hips: [20, 0, -20], chest: [26, 0, -34], head: [-22, 0, 30], handR: [17, -22, 26], blade: norm([0.55, -0.85, -0.1]), handL: [10, 16, 36], elbowR: [-0.5, -0.6, -0.6] }, linear],
    [25, { hip: [0, 0, -9], hips: [24, 0, -30], chest: [30, 0, -46], head: [-30, 0, 40], handR: [-13, -16, 26], blade: norm([0.95, 0.2, 0.12]), handL: [20, 6, 30] }, easeOut],
    [27, {}],
    [29, { hip: [11, 0, -10], hips: [34, 0, 24], chest: [38, 0, 34], head: [-50, 0, -20], handR: [37, -2, 29], blade: norm([1, 0.04, -0.05]), handL: [-9, 17, 34], elbowR: [-0.2, -1, -0.4] }, linear],
    [31.4, { hip: [5, 0, -9], hips: [22, 0, 0], chest: [22, 0, 0], head: [-30, 0, 0], handR: [19, -4, 47], blade: norm([0.55, 0, 0.8]), both: 1, elbowR: [0, -1, 0.2], elbowL: [0, 1, 0.2] }, easeOut],
    [34, { hip: [3, 0, 15], hips: [-10, 0, 0], chest: [-24, 0, 0], head: [-8, 0, 0], handR: [-5, -2, 71], blade: norm([-0.62, 0, 0.72]), both: 1, elbowR: [0.6, -1, 0.1], elbowL: [0.6, 1, 0.1] }, easeOut],
    [35, { hip: [6, 0, 9], hips: [10, 0, 0], chest: [-4, 0, 0], handR: [0, -2, 72], blade: norm([-0.3, 0, 0.95]) }, linear],
    [36, { hip: [6, 0, -13], hips: [36, 0, 0], chest: [46, 0, 0], head: [-46, 0, 0], handR: [30, -2, 19], blade: norm([0.55, 0, -0.85]), elbowR: [-0.4, -1, 0.3], elbowL: [-0.4, 1, 0.3] }, linear],
    [40, { hip: [5, 0, -17], hips: [50, 0, 0], chest: [44, 0, 0], head: [-34, 0, 0], handR: [33, -2, 16] }, easeOut],
    [47, { hip: [3, 0, -21], hips: [80, 0, 0], chest: [12, 0, -6], head: [-20, 0, 14], handR: [38, -11, 3.4], blade: norm([0.9, -0.45, 0.02]), both: 0, handL: [30, 17, 2.4] }],
    [56, { chest: [8, 0, -6], head: [-4, 0, 24] }],
    [62, { hip: [4, 0, -15], hips: [56, 0, 0], chest: [22, 0, 8], head: [-44, 0, 0], handR: [32, -12, 5], handL: [30, 11, 2.4], blade: norm([0.8, -0.6, 0.15]) }],
    [70, { hip: [2, 0, -9], hips: [34, 0, 10], chest: [34, 0, -8], head: [-40, 0, 6], handR: [20, -17, 14], handL: [22, 10, 8] }],
    [81, { ...K0 }],
  ]);
  return (f) => {
    const p = k(f), t = came(f);
    let R = fr(f), L = fl(f);
    let tr = 0, tl = 0;
    // (the leap: off both feet; down on his knees; then flat; then the feet gathered under him)
    const land = f - 36;
    const at = (a: V3, b: V3, q: number): V3 => [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)];
    if (f <= 31) { R = [R[0] - t, R[1], R[2]]; L = [L[0] - t, L[1], L[2]]; if (f > 24 && f < 32) tr = 35; }
    else {
      const from = 31;
      const R0: V3 = [22 - came(from), -6, 2.2], L0: V3 = [40 - came(from), 6, 2.2];
      if (f < 36) { const q = smooth((f - 31) / 2.4); R = at(R0, [-11, -5, 21], q); L = at(L0, [-6, 5, 24], q); tr = 60 * q; tl = 60 * q; }
      else {
        const q = clamp01(land / 9);
        R = at([-12, -5, 3], [-22, -6, 2.6], q); L = at([-9, 6, 3], [-19, 7, 2.6], q); tr = tl = 80;
        if (f > 54) { const u = smooth((f - 54) / 9); L = at([-19, 7, 2.6], [12, 7, 2.2], u); L = [L[0], L[1], L[2] + 5 * Math.sin(u * Math.PI)]; tl = 80 * (1 - u); }
        if (f > 62) { const u = smooth((f - 62) / 10); R = at([-22, -6, 2.6], [-6, -5, 2.2], u); R = [R[0], R[1], R[2] + 3 * Math.sin(u * Math.PI)]; tr = 80 * (1 - u); }
        if (f > 72) { const u = smooth((f - 72) / 8); L = at([12, 7, 2.2], [6, 4.6, 2.2], u); }
      }
    }
    return { ...p, footR: R, footL: L, toeR: tr, toeL: tl };
  };
  void g;
})(), { hit: 36, carry: (f) => [came(f), 0] });

// ------------------------------------------------------------------------------------------------ THE PRIEST
const pIdle = clip(24, 20, 2, (f) => { const a = (f / 24) * TAU; return { ...P0, flick: f / 24, hip: [Math.sin(a) * 0.5, Math.cos(a) * 0.7, 0.5 - 0.4 * Math.sin(a * 2)], chest: [10 + 1.6 * Math.sin(a), 2 * Math.cos(a), 0], head: [-16 + 2 * Math.sin(a + 1), 0, 8 * Math.sin(a)], handL: [8, 19, 34 + Math.cos(a)], swing: [0.16 * Math.sin(a), 0.1 * Math.cos(a), 0], fire: 1 + 0.12 * Math.sin(a * 2) }; }, { loop: true });
const P_GO = (24 / 27) * 1.7 * TILE3;
/** He strides, the staff set down before him, leant on, swung on. */
const pWalk = clip(24, 27, 2, (f) => {
  const p = f / 24, a = p * TAU;
  const R = steps(p * 2, P_GO / 2, 4), L = steps(p * 2 + 0.5, P_GO / 2, 4), b = a * 2;
  const s = mod(p + 0.45, 1);
  const base = s < 0.6 ? 15 - s * P_GO : 15 - 0.6 * P_GO + ((s - 0.6) / 0.4) * 0.6 * P_GO;
  const up = s < 0.6 ? 0 : 6 * Math.sin(((s - 0.6) / 0.4) * Math.PI);
  const hand: V3 = [5 + 4 * Math.sin(a - 0.4), -17, 34 + up * 0.6];
  const d: V3 = [hand[0] - base, 1, hand[2] - up];
  return { ...P0, flick: p, hip: [1, Math.sin(b) * 1.8, -0.8 - 1.1 * Math.cos(b * 2)], hips: [5, Math.sin(b) * 4, Math.cos(b) * 10], chest: [13, -Math.sin(b) * 4, -Math.cos(b) * 11], head: [-20, 0, Math.cos(b) * 3], footR: [R[0], -3.6, R[2]], footL: [L[0], 3.6, L[2]], toeR: 0,
    handR: hand, staff: norm(d), under: Math.hypot(...d), handL: [9, 18.5 + Math.sin(a), 34], stream: [-0.5, -1], swing: [0.2 * Math.cos(a * 2), 0.1 * Math.sin(a), 0] };
}, { loop: true, carry: (f) => [(f / 24) * P_GO, 0] });
/** HIS FIRE, 33 frames, let go on frame 22 (the game's own bolt leaves then): it is drawn up out of his palm to a ball behind his head, his
 *  staff thrust forward, all of him wound back; and flung overarm, a long step under it. */
const pBolt = clip(33, 30, 2, (() => {
  const fl = planted(P0.footL, [[11, 20, [17, 5, 2.2], 7], [26, 32, P0.footL, 3]]);
  const fr = planted(P0.footR, [[1, 6, [-9, -6, 2.2], 3], [26, 32, P0.footR, 3]]);
  const k = keyed<CuPose>(P0, [
    [0, {}] as K,
    [6, { hip: [-3, 0, -3], hips: [-4, 0, 22], chest: [4, 0, 30], head: [-14, 0, -40], handL: [-2, 22, 40], handR: [12, -16, 38], staff: norm([0.2, -0.05, 1]), under: 36, fire: 1.7, elbowL: [-0.6, 1, 0.1] }],
    [14, { hip: [-8, 0, -5], hips: [-14, 0, 34], chest: [-24, 0, 44], head: [-12, 0, -60], handL: [-17, 16, 55], handR: [17, -12, 46], staff: norm([0.42, 0, 1]), under: 38, fire: 2.9, elbowL: [-0.2, 1, 0.6] }, easeOut],
    [18, { hip: [-5, 0, -6], chest: [-28, 0, 48], fire: 3.1 }],
    [20, { hip: [5, 0, -5], hips: [8, 0, 6], chest: [-14, 0, 22], head: [-14, 0, -20], handL: [-14, 14, 58], fire: 3, elbowL: [0.2, 1, 0.4] }, easeIn],
    [21, { hip: [8, 0, -7], hips: [14, 0, -14], chest: [10, 0, -10], head: [-22, 0, 10], handL: [7, 9, 66], elbowL: [0.5, 1, 0.2] }, linear],
    [22, { hip: [10, 0, -8], hips: [18, 0, -26], chest: [30, 0, -38], head: [-34, 0, 34], handL: [40, -4, 22], handR: [-8, -18, 34], staff: norm([-0.45, -0.3, 1]), under: 34, palmL: 1, fire: 2.4 }, linear],
    [27, { hip: [11, 0, -10], hips: [20, 0, -30], chest: [36, 0, -44], handL: [20, -10, 13], palmL: 0.2, fire: 0 }, easeOut],
    [32, { ...P0, fire: 0.8 }],
  ]);
  return (f) => ({ ...k(f), fire: f <= 22 ? k(f).fire : f < 28 ? 0 : ((f - 27) / 5) * 0.9, footR: fr(f), footL: fl(f), toeR: f > 19 && f < 28 ? 45 : 0, flick: mod(f / 15, 1), stream: f > 19 ? [-0.9, -0.7] : [0, -1] });
})(), { hit: 22 });
/** THE CENSER, 43 frames, its smoke let out on frame 24: the staff taken in both hands, swung back past him, once round over his head, and
 *  brought down before him, the skull on its chain cracking on the floor. */
const pCenser = clip(43, 30, 2, (() => {
  const fl = planted(P0.footL, [[14, 22, [16, 6, 2.2], 7], [33, 41, P0.footL, 3]]);
  const fr = planted(P0.footR, [[2, 8, [-10, -7, 2.2], 3], [33, 41, P0.footR, 3]]);
  const k = keyed<CuPose>(P0, [
    [0, {}] as K,
    [7, { hip: [-6, 0, -6], hips: [2, 0, -34], chest: [8, 0, -46], head: [-20, 0, 50], handR: [-9, -20, 32], handL: [6, -8, 30], fire: 0.3, elbowR: [-0.6, -1, 0.2] }],
    [14, { hip: [-6, 0, 0], hips: [-10, 0, -10], chest: [-18, 0, -16], head: [-10, 0, 10], handR: [-6, -8, 58], handL: [0, 2, 56], fire: 0, elbowR: [0.4, -1, 0.2], elbowL: [0.4, 1, 0.2] }],
    [19, { hip: [-4, 0, 1], hips: [-10, 0, 8], chest: [-22, 0, 8], head: [-10, 0, -8], handR: [-7, -3, 61], handL: [-1, 4, 58] }],
    [22, { hip: [3, 0, 0], hips: [-4, 0, 6], chest: [-22, 0, 6], head: [-12, 0, 0], handR: [-9, -3, 59], handL: [-3, 4, 60] }],
    [23, { hip: [7, 0, -5], hips: [12, 0, 6], chest: [10, 0, 6], handR: [15, -3, 56], handL: [20, 4, 51] }, linear],
    [24, { hip: [10, 0, -12], hips: [22, 0, 4], chest: [40, 0, 4], head: [-46, 0, 0], handR: [23, -5, 21], handL: [28, 4, 16], elbowR: [-0.4, -1, 0.3], elbowL: [-0.4, 1, 0.3] }, linear],
    [31, { hip: [10, 0, -13], chest: [44, 0, 2], head: [-44, 0, 0] }, easeOut],
    [42, { ...P0, fire: 0.9 }],
  ]);
  return (f) => {
    const p = k(f);
    // (which way the staff goes: back and low, then once round over him, then over and down)
    const keys: [number, V3, number][] = [[0, P0.staff as V3, 33], [7, [-0.75, -0.75, 0.35], 26], [10, [-0.85, 0.2, 0.45], 24], [13, [0, 0.95, 0.42], 22], [16, [0.95, 0, 0.45], 20], [18.5, [0.1, -0.9, 0.5], 20], [20.5, [-0.7, -0.35, 0.65], 20], [22, [-0.85, -0.05, 0.6], 20], [23, [0.45, 0, 0.9], 20], [24, [0.94, 0.02, -0.3], 20], [32, [0.94, 0.02, -0.3], 20], [42, P0.staff as V3, 33]];
    let i = 1;
    while (i < keys.length - 1 && f > keys[i][0]) i++;
    const [a, A, ua] = keys[i - 1], [b, Bd, ub] = keys[i];
    const q = clamp01((f - a) / (b - a));
    const spin = f > 7 && f < 24;
    const fling = spin ? 1.5 : f < 32 && f >= 24 ? 0 : 0.1;
    const s0 = norm([lerp(A[0], Bd[0], q), lerp(A[1], Bd[1], q), lerp(A[2], Bd[2], q)]);
    return { ...p, staff: s0, under: lerp(ua, ub, q), swing: spin ? [s0[0] * fling, s0[1] * fling, 0.5] : [0, 0, 0], smoke: f > 5 && f < 32 ? 1 : 0, footR: fr(f), footL: fl(f), toeR: f > 21 && f < 34 ? 45 : 0, flick: mod(f / 14, 1), both: 0 };
  };
})(), { hit: 24 });

// ------------------------------------------------------------------------------------------------ THE KEYBEARER OF THE KNIFE
// (godot/scripts/keybearers.gd: his pictures carry him themselves in the stab, 0.372 of a tile with each, and in the leap, 0.759 before him)
const B0 = REST_OF.keyblade, F0 = REST_OF.keyflame;
const own = (tiles: number, w: Who): number => (tiles * TILE3) / SIZE[w];
const bIdle = clip(24, 20, 2, (f) => { const a = (f / 24) * TAU; const q = kIdle.pose(f); return { ...q, handR: [11 + Math.sin(a), -20, 26 + 1.4 * Math.cos(a)], handL: [9 + 1.5 * Math.sin(a), 21 + Math.cos(a), 37 + Math.sin(a * 2)], elbowL: B0.elbowL, key: B0.key }; }, { loop: true });
const B_GO = own((16 / 26) * 3.224, 'keyblade');
const bRun = clip(16, 26, 1, (f) => { const a = (f / 16) * TAU; const q = kRun.pose(f); return { ...q, handL: [3 - 4 * Math.cos(a), 14, 42 + 2 * Math.sin(a * 2)], elbowL: [-0.6, 0.8, -0.3], key: B0.key }; }, { loop: true, carry: (f) => [(f / 16) * B_GO, 0] });
const bStab = clip(82, 30, 2, (f) => ({ ...kFrenzy.pose(f), by: [own(0.372, 'keyblade') * [15, 22, 29, 36].filter((h) => f >= h).length, 0, 0], key: B0.key }), { hit: 36 });
/** THE KEY THROWN, 37 frames, let go on frame 19: whirled overhead on its chain, twice round, he turning under it; and cast with all of him.
 *  He holds the chain out till it has struck; and jerks it back with his whole back. */
const bThrow = clip(37, 30, 2, (() => {
  const fl = planted(B0.footL, [[9, 17, [15, 6, 2.2], 7], [29, 35, B0.footL, 3]]);
  const fr = planted(B0.footR, [[1, 6, [-11, -7, 2.2], 3], [29, 35, B0.footR, 3]]);
  const k = keyed<CuPose>(B0, [
    [0, {}] as K,
    [5, { hip: [-4, 0, -4], hips: [2, 0, 16], chest: [6, 0, 26], head: [-16, 0, -30], handL: [0, 13, 60], elbowL: [0.2, 1, 0.3], handR: [4, -21, 24], blade: norm([0.3, -0.7, -0.3]) }],
    [14, { hip: [-7, 0, -6], hips: [-10, 0, 30], chest: [-18, 0, 44], head: [-12, 0, -50], handL: [-12, 12, 60] }],
    [17, { hip: [2, 0, -6], hips: [6, 0, 14], chest: [-14, 0, 24], head: [-14, 0, -26], handL: [-13, 13, 57] }, easeIn],
    [18, { hip: [6, 0, -7], hips: [12, 0, -8], chest: [10, 0, -10], head: [-20, 0, 0], handL: [1, 10, 65], elbowL: [0.5, 1, 0.3] }, linear],
    [19, { hip: [11, 0, -9], hips: [20, 0, -24], chest: [30, 0, -34], head: [-36, 0, 34], handL: [41, -3, 27], handR: [-14, -19, 30], blade: norm([-0.8, -0.5, 0.2]) }, linear],
    [23, { hip: [11, 0, -10], chest: [36, 0, -42], handL: [32, -12, 18] }, easeOut],
    [26, { handL: [34, -8, 24] }],
    [33, { hip: [-5, 0, -7], hips: [-8, 0, 18], chest: [-16, 0, 36], head: [-10, 0, -40], handL: [-4, 17, 42], elbowL: [-0.8, 0.8, 0.1] }],
    [36, { ...B0 }],
  ]);
  return (f) => {
    const p = k(f);
    let key: V3 | null = B0.key;
    // (round and round: faster and faster)
    if (f > 2 && f < 19) { const u = (f - 2) / 16; const a = -TAU * 2.1 * u ** 1.35 + 0.5; const o = smooth((f - 2) / 4); key = [Math.cos(a) * 9 * o, Math.sin(a) * 9 * o, lerp(-9, 2.4, o)]; }
    if (f >= 19 && f < 33) key = null;
    return { ...p, footR: fr(f), footL: fl(f), toeR: f > 17 && f < 30 ? 45 : 0, key };
  };
})(), { hit: 19 });
/** THE LEAP, 46 frames: off the floor on 15, heels over head in the air, and down on 27 with both hands on his blade; then back to where the
 *  rules have him, a hop out of it. */
const bLeap = clip(46, 30, 2, (() => {
  const go = own(0.759, 'keyblade');
  const k = keyed<CuPose>(B0, [
    [0, {}] as K,
    [8, { hip: [-5, 0, -11], hips: [26, 0, 0], chest: [40, 0, 0], head: [-44, 0, 0], handR: [-10, -16, 14], handL: [-12, 15, 20], blade: norm([-0.8, -0.3, 0.2]), elbowR: [-0.6, -0.8, 0.5], elbowL: [-0.6, 0.8, 0.5] }],
    [12, { hip: [-6, 0, -12.5], chest: [44, 0, 0] }],
    [15, { hip: [3, 0, 2], hips: [6, 0, 0], chest: [4, 0, 0], head: [-20, 0, 0], handR: [16, -8, 60], handL: [15, 12, 58], blade: norm([0.5, 0, 0.8]), elbowR: [0, -1, 0], elbowL: [0, 1, 0] }, easeIn],
    [18, { hip: [0, 0, 2], hips: [34, 0, 0], chest: [46, 0, 0], head: [10, 0, 0], handR: [18, -7, 22], handL: [17, 7, 22], blade: norm([0.7, -0.5, 0.4]) }],
    [22, {}],
    [25, { hip: [2, 0, 4], hips: [-8, 0, 0], chest: [-20, 0, 0], head: [-10, 0, 0], handR: [-4, -2, 71], blade: norm([-0.62, 0, 0.72]), both: 1, elbowR: [0.6, -1, 0.1], elbowL: [0.6, 1, 0.1] }, easeOut],
    [26, { hip: [5, 0, 0], hips: [8, 0, 0], chest: [-4, 0, 0], handR: [0, -2, 72], blade: norm([-0.3, 0, 0.95]) }, linear],
    [27, { hip: [6, 0, -13], hips: [36, 0, 0], chest: [46, 0, 0], head: [-46, 0, 0], handR: [30, -2, 21], blade: norm([0.5, 0, -0.87]), elbowR: [-0.4, -1, 0.3], elbowL: [-0.4, 1, 0.3] }, linear],
    [33, { hip: [5, 0, -15], hips: [40, 0, 0], chest: [44, 0, 0] }, easeOut],
    [38, { hip: [-2, 0, -4], hips: [10, 0, 0], chest: [16, 0, 0], head: [-22, 0, 0], handR: [16, -14, 34], handL: [12, 14, 36], both: 0, blade: norm([0.6, -0.1, 0.6]) }],
    [45, { ...B0 }],
  ]);
  const at = (a: V3, b: V3, q: number): V3 => [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)];
  return (f) => {
    const p = k(f);
    const u = clamp01((f - 14) / 13);
    const back = smooth((f - 34) / 8);
    const high = f > 14 && f < 27 ? 25 * 4 * u * (1 - u) : f > 34 && f < 42 ? 5 * Math.sin(((f - 34) / 8) * Math.PI) : 0;
    const turn = 360 * smooth((f - 15.5) / 8);
    let R: V3 = [-6, -5, 2.2], L: V3 = [6, 4.6, 2.2], t = 0;
    if (f > 2 && f <= 14) { R = [-8, -5, 2.2]; L = [7, 5, 2.2]; t = f > 12 ? 40 * (f - 12) : 0; }
    else if (f > 14 && f < 27) { const q = clamp01((f - 14) / 3), e = clamp01((f - 23) / 3); R = at([-10, -5, 4], at([4, -5, 14], [-12, -5, 12], e), q); L = at([-6, 5, 4], at([8, 5, 16], [-7, 5, 15], e), q); t = 50; }
    else if (f >= 27 && f < 45) { const q = smooth((f - 33) / 7); R = at([-13, -6, 3], [-6, -5, 2.2], q); L = at([4, 7, 2.2], [6, 4.6, 2.2], q); t = 70 * (1 - q); }
    return { ...p, footR: R, footL: L, toeR: t, toeL: f >= 27 ? 0 : t, over: turn >= 360 ? 0 : turn, by: [go * u * (1 - back), 0, high], key: B0.key };
  };
})(), { hit: 27 });
const quick = (c: CultClip, n: number, more: Partial<CuPose>): CultClip => clip(n, 30, 1, (f) => ({ ...c.pose(f < n - 1 ? 2 + f * 1.25 : c.frames - 1), ...more }));

// ------------------------------------------------------------------------------------------------ THE KEYBEARER OF THE FLAME
const hand0 = F0.handL;
const fIdle = clip(24, 18, 2, (f) => { const a = (f / 24) * TAU; return { ...cIdle.pose(f), handL: [hand0[0] + 0.8 * Math.sin(a), hand0[1], hand0[2] + Math.cos(a)], fire: 1.25 + 0.15 * Math.sin(a * 2) }; }, { loop: true });
const F_GO = own(1.4, 'keyflame');
const fWalk = clip(24, 24, 2, (f) => {
  const p = f / 24, a = p * TAU * 2;
  const R = steps(p * 2, F_GO / 2, 3.4), L = steps(p * 2 + 0.5, F_GO / 2, 3.4);
  return { ...F0, flick: p, hip: [1, Math.sin(a) * 1.6, -0.9 - Math.cos(a * 2)], hips: [6, Math.sin(a) * 3, Math.cos(a) * 8], chest: [16, -Math.sin(a) * 3, -Math.cos(a) * 10], head: [-16, 0, Math.cos(a) * 3], footR: [R[0], -3.6, R[2]], footL: [L[0], 3.6, L[2]], handL: [10, 20 + Math.sin(a), 35], handR: [4 + 4 * Math.cos(a), -10, 25], fire: 1.25, stream: [-0.4, -1] };
}, { loop: true, carry: (f) => [(f / 24) * F_GO, 0] });
/** His great one: the cultist's own, his own fires leaping up as he winds and sinking as it leaves him. */
const swell = (f: number, up: number, hit: number, end: number): number => (f <= hit ? 1 + 0.6 * smooth((f - up) / (hit - up)) : lerp(0.35, 1, smooth((f - hit - 3) / (end - hit - 3))));
const fSigil = clip(60, 30, 2, (f) => { const q = cPull.pose(f); return { ...q, fire: q.fire * 1.12, crown: swell(f, 8, 36, 56), hem: swell(f, 8, 36, 56) }; }, { hit: 36 });
/** THE FAN, 43 frames, let go on frame 23: his burning hand taken back and round behind him, all of him wound after it, low; a long step across,
 *  and it is swept through from one side to the other, the robe standing out. */
const fFan = clip(43, 30, 2, (() => {
  const fr = planted(F0.footR, [[2, 9, [-10, -8, 2.2], 3], [14, 22, [12, -9, 2.2], 7], [32, 41, F0.footR, 3]]);
  const fl = planted(F0.footL, [[33, 42, F0.footL, 2]]);
  const k = keyed<CuPose>(F0, [
    [0, {}] as K,
    [8, { hip: [-4, 2, -5], hips: [4, 0, 30], chest: [10, 6, 44], head: [-14, 0, -50], handL: [-14, 22, 46], handR: [14, -6, 36], fire: 2, elbowL: [-0.6, 0.8, 0.2] }],
    [14, { hip: [-6, 3, -8], hips: [2, 0, 40], chest: [4, 10, 62], head: [-12, 0, -64], handL: [-20, 16, 49], fire: 2.8 }],
    [19, { hip: [-3, 2, -8.5], chest: [4, 10, 64], handL: [-18, 17, 51], fire: 3 }],
    [21, { hip: [5, 0, -8], hips: [12, 0, 6], chest: [14, 0, 26], head: [-20, 0, -20], handL: [-15, 19, 52], handR: [-2, -18, 34] }, easeIn],
    [22, { hip: [8, -1, -9], hips: [16, 0, -18], chest: [14, 2, 4], head: [-22, 0, 0], handL: [-9, 21, 59], elbowL: [0, 1, 0.1], fire: 2.8 }, linear],
    [23, { hip: [10, -2, -10], hips: [20, 0, -34], chest: [28, -8, -42], head: [-32, 0, 40], handL: [38, -14, 19], handR: [-16, -16, 40], fire: 2.2 }, linear],
    [30, { hip: [10, -3, -11], hips: [20, 0, -40], chest: [30, -10, -56], head: [-30, 0, 48], handL: [20, -24, 24], fire: 0 }],
    [33, {}],
    [42, { ...F0, fire: 1 }],
  ]);
  return (f) => ({ ...k(f), fire: f <= 23 ? Math.max(1, k(f).fire) : f < 33 ? 0 : (f - 32) / 9, footR: fr(f), footL: fl(f), toeL: f > 20 && f < 34 ? 50 : 0, flick: mod(f / 15, 1), stream: f > 20 ? [-0.9, -0.7] : [0, -1], crown: swell(f, 6, 23, 40), hem: swell(f, 6, 23, 40) });
})(), { hit: 23 });
/** THE RING, 64 frames, struck on frame 39: both hands raised, the fires at his hem and on his head roaring up with them; up on his toes, arched;
 *  and down, all his weight on both palms on the floor, his own fires gone out into the ring. */
const fRing = clip(64, 30, 2, (() => {
  const fl = planted(F0.footL, [[30, 37, [11, 6, 2.2], 6], [52, 61, F0.footL, 3]]);
  const fr = planted(F0.footR, [[31, 38, [-9, -5, 2.6], 5], [52, 61, F0.footR, 3]]);
  const k = keyed<CuPose>(F0, [
    [0, {}] as K,
    [9, { hip: [-2, 0, -7], hips: [10, 0, 0], chest: [38, 0, 0], head: [-6, 0, 0], handR: [15, -12, 14], handL: [15, 12, 14], palmR: 1, fire: 1.4, elbowR: [-0.3, -1, 0.2], elbowL: [-0.3, 1, 0.2] }],
    [24, { hip: [-3, 0, 1], hips: [-8, 0, 0], chest: [-16, 0, 0], head: [-22, 0, 0], handR: [2, -14, 60], handL: [3, 14, 60], fire: 2.6, elbowR: [0.3, -1, 0], elbowL: [0.3, 1, 0] }],
    [33, { hip: [-6, 0, 2.5], hips: [-12, 0, 0], chest: [-26, 0, 0], handR: [-8, -10, 60], handL: [-7, 10, 60], fire: 3.2 }],
    [37, { hip: [2, 0, 6], hips: [4, 0, 0], chest: [-14, 0, 0], head: [-14, 0, 0], handR: [-5, -8, 65], handL: [-4, 8, 65] }, easeIn],
    [38, { hip: [5, 0, -4], hips: [16, 0, 0], chest: [20, 0, 0], head: [-26, 0, 0], handR: [24, -8, 50], handL: [25, 8, 50], fire: 2.6 }, linear],
    [39, { hip: [4, 0, -15], hips: [26, 0, 0], chest: [46, 0, 0], head: [-44, 0, 0], handR: [28, -9, 2.6], handL: [29, 9, 2.6], palmR: 0.2, palmL: 0.2, fire: 0 }, linear],
    [44, { hip: [4, 0, -16], chest: [50, 0, 0], head: [-34, 0, 0] }, easeOut],
    [51, {}],
    [63, { ...F0 }],
  ]);
  return (f) => {
    const p = k(f);
    const b: V3 = [(p.handR[0] + p.handL[0]) / 2, (p.handR[1] + p.handL[1]) / 2, (p.handR[2] + p.handL[2]) / 2 + 3];
    const q = clamp01(f / 9);
    return { ...p, footR: fr(f), footL: fl(f), toeR: f > 36 && f < 55 ? 60 : f > 26 && f < 37 ? 35 : 0, toeL: f > 26 && f < 31 ? 35 : 0, flick: mod(f / 16, 1), stream: f > 36 ? [0, -1.3] : [0, -1],
      fire: f < 39 ? p.fire : f < 54 ? 0 : (f - 53) / 10, fireAt: f === 0 || f >= 39 ? null : [lerp(hand0[0] + 1.2, b[0], q), lerp(hand0[1], b[1], q), lerp(hand0[2] + 1.6, b[2], q)], crown: f < 39 ? 1 + 0.9 * smooth((f - 9) / 24) : lerp(0.15, 1, smooth((f - 44) / 18)), hem: f < 39 ? 1 + 0.9 * smooth((f - 9) / 24) : lerp(0, 1, smooth((f - 44) / 18)) };
  };
})(), { hit: 39 });
/** HIS END, 40 frames: the crown goes out first; he feels for it; the ring at his hem dies from the back; and he falls dark. */
const fDie = clip(40, 30, 2, (() => {
  const k = keyed<CuPose>(F0, [
    [0, { hip: [-3, 0, -2], hips: [-8, 0, -12], chest: [-20, -4, -16], head: [-22, 0, -10], handL: [4, 20, 50], handR: [0, -18, 46], palmR: 1, elbowL: [-0.4, 1, 0.2], elbowR: [-0.4, -1, 0.2] }] as K,
    [9, { hip: [-3, 0, -5], hips: [0, 0, 6], chest: [6, 0, 8], head: [12, 0, 0], handL: [6, 8, 57], handR: [6, -8, 57], elbowL: [0.2, 1, -0.1], elbowR: [0.2, -1, -0.1] }],
    [16, { hip: [0, 0, -10], hips: [6, 0, 8], chest: [14, 4, 10], head: [18, 6, 6], footR: [-12, -6, 2.4], footL: [2, 6, 2.2] }],
    [21, { hip: [2, 0, -15], hips: [10, 6, 10], chest: [20, 8, 14], handL: [16, 12, 30], handR: [10, -14, 28], footL: [-9, 7, 2.6] }, easeIn],
    [29, { hip: [9, 2, -21], hips: [82, 8, 14], chest: [8, 6, 8], head: [-10, 0, 40], handL: [42, 15, 2.6], handR: [28, -18, 2.4], palmL: 0.4, palmR: 0.4, footR: [-18, -6, 2.6], footL: [-16, 8, 2.6] }, easeIn],
    [31, { hip: [9, 2, -20], hips: [78, 8, 14] }, easeOut],
    [34, { hip: [9, 2, -21.4], hips: [84, 8, 14] }, easeIn],
    [39, {}],
  ]);
  return (f) => ({ ...k(f), fire: f < 4 ? 0.7 - f * 0.15 : 0, crown: clamp01(1 - f / 7) * 0.8, hem: clamp01(1 - (f - 5) / 15), eyes: f < 20 ? 1 : 0, dead: f < 8 ? 0 : 1, heap: 1, toeR: 60, toeL: f > 18 ? 60 : 0, flick: mod(f / 12, 1) });
})());

const LISTS: Record<Who, Record<string, CultClip>> = {
  cultist: { idle: cIdle, walk: cWalk, attack: cPull, die: flung('cultist', 30), die2: pitched('cultist', 30), die3: spun('cultist', 30), reel: reel('cultist'), knee: knee('cultist'), burnt: burnt('cultist', 36) },
  dagger: { idle: kIdle, walk: kRun, attack: kFrenzy, die: flung('dagger', 40), die2: pitched('dagger', 40), die3: spun('dagger', 40), reel: reel('dagger'), knee: knee('dagger'), burnt: burnt('dagger', 36) },
  priest: { idle: pIdle, walk: pWalk, attack: pBolt, die: flung('priest', 46), die2: pitched('priest', 46), die3: spun('priest', 46), censer: pCenser, reel: reel('priest'), knee: knee('priest'), burnt: burnt('priest', 42) },
  keyblade: { idle: bIdle, walk: bRun, attack: bStab, die: flung('keyblade', 40), reel: quick(reel('keyblade'), 10, { key: B0.key }), leap: bLeap, throw: bThrow },
  keyflame: { idle: fIdle, walk: fWalk, attack: fSigil, die: fDie, reel: quick(reel('keyflame'), 10, {}), fan: fFan, ring: fRing },
};
export const cultLists = (w: Who): Record<string, CultClip> => LISTS[w];
const done = new Map<string, (f: number) => CuPose>();
export function poseOf(w: Who, look: number, list: string, f: number): CuPose {
  const c = LISTS[w][list];
  const key = `${w}${look}${list}`;
  let q = done.get(key);
  if (!q) done.set(key, (q = cloth(w, look, c, 1 / c.fps)));
  return q(f);
}
void D;
