// THE TROLL CHIEFTAIN PAINTED ANEW, HIS ARRIVAL (godot/scripts/boss_cines/warchief.gd; the beats, their times and the way he turns as in
// art/side_arrivals_acts.ts): he sits at his meat, his back to us; stops; lays the haunch down; and gets up, all at once, round, the tree over his head.
import { Solid7, along, ramp7 } from './anew_solid';
import { STAND, paintCa, paintSolid } from './chief_anew';
import type { Hang, Pose, Shown } from './chief_anew';
import { beats, frameOf, CA_MOVES, onHisFeet } from './chief_anew_moves';
import { CHIEFT, chiefTurn, mirrored } from './side_arrivals_acts';
import { mul, norm } from './skeleton';
import type { V3 } from './skeleton';

export const SCENE_CANVAS = { w: 660, h: 660, ax: 330, ay: 500 };
const SITS: Pose = { ...STAND, hip: [-4, 0, -27], lean: 24, twist: 6, hu: 0, ht: 8, jaw: 0.3, footL: [27, 22, 5], footR: [27, -22, 5], fistR: [18, -46, 41], dir: norm([0.62, -0.77, 0.1]), fistL: [35, 20, 75], elL: [-0.2, 1, -0.7] };
const idle0 = frameOf(CA_MOVES.idle, 0);
const act = beats(CHIEFT.long, [
  [CHIEFT.act, SITS], [0.6, { hu: 18, jaw: 0, lean: 14 }], [0.78, { ht: -10 }],
  [CHIEFT.drop, { fistL: [26, 50, 34], lean: 32, twist: 14, hu: 2, ht: 20 }], [1.14, { fistL: [36, 32, 32], twist: 0, ht: 0 }],
  [CHIEFT.heave, { hip: [6, 0, -27], lean: 50, hu: -8, footL: [13, 24, 5], footR: [-5, -24, 5], fistR: [26, -44, 36], dir: norm([0.6, -0.78, -0.05]), fistL: [44, 30, 32], jaw: 0.1 }],
  // (up: hips, back, and the tree last, torn round over his head)
  [1.4, { hip: [4, 0, -8], lean: 28, twist: 22, hu: 0, fistR: [20, -50, 66], dir: norm([0.1, -0.98, 0.15]), fistL: [32, 44, 46], jaw: 0.5 }, 'in'],
  [CHIEFT.up, { hip: [0, 0, 4], lean: -14, twist: -10, hu: 34, hf: 1, fistR: [6, -48, 112], dir: norm([-0.35, -0.42, 0.84]), fistL: [22, 58, 74], open: 1, elL: [-0.5, 0.6, -1], jaw: 1.05, footL: [16, 25, 5], footR: [-12, -24, 5] }, 'lin'],
  [1.64, { hip: [5, 0, -7], lean: 6, hu: 26 }], [1.95, { hip: [3, 0, -4], lean: 0, hu: 34 }], [2.45, { hip: [3, 0, -5], lean: 4, hu: 28, jaw: 0.95 }],
  [CHIEFT.down, { hip: [5, 0, -9], lean: 24, twist: 0, hu: 4, jaw: 0.4, open: 0, fistR: [22, -50, 58], dir: norm([0.1, -0.42, 0.9]), fistL: [38, 28, 50], elL: STAND.elL }, 'in'],
  [3.3, idle0.p],
], undefined, SITS, idle0.p);

/** `t` seconds of his scene; `mirror`: played the other way round (painted so); `sits`: before it, chewing (`chew` 0 to 1). */
export function chiefAnewShot(t: number, mirror: boolean, sits = false, chew = 0): Shown {
  let p = sits ? SITS : act(t);
  const lag = (q: number): Pose => act(Math.max(CHIEFT.act, q));
  if (sits) {
    // (a pull at the meat with his whole back, and chewing)
    const a = chew * 2 * Math.PI, pull = Math.max(0, Math.sin(a));
    p = { ...p, breath: 0.5 + 0.5 * Math.sin(a), lean: 24 - 6 * pull, hu: 10 * pull, jaw: 0.3 + 0.3 * Math.sin(a * 2), fistL: [35 - 1.5 * Math.sin(a), 20, 75 - 6 * pull] };
  }
  if (t > 1.6 && t < 2.45) { const k = Math.round(t * 30) % 2 ? 0.7 : -0.7; p = { ...p, hip: [p.hip[0], p.hip[1], p.hip[2] + k], jaw: p.jaw - (Math.round(t * 15) % 2 ? 0.12 : 0) }; }
  const turn = chiefTurn(sits ? 0 : t);
  p = { ...onHisFeet(p), turn: mirror ? mirrored(turn) : turn };
  // (what hangs comes a tenth of a second after him)
  const b = lag(t - 0.1), d = sits ? 0 : 1, dz = (b.hip[2] - p.hip[2]) * 0.5 * d, dl = (b.lean - p.lean) * 0.12 * d, spin = sits ? 0 : (chiefTurn(t) - chiefTurn(t - 0.07)) / 0.07 / 600, cl = (v: number, m: number): number => Math.max(-m, Math.min(m, v));
  const last = t >= CHIEFT.long - 0.3, hang: Hang = last ? idle0.hang : { belly: [cl(dl, 3), 0, cl(dz, 5)], cheek: [0, 0, cl(dz * 0.4, 2.6)], hide: [cl(-dl * 2, 8), 0, cl(dz * 1.6, 12)], kilt: [0, 0, cl(dz, 8)], fling: cl(spin, 1) };
  return paintCa({ p, hang, t, meat: sits || t < CHIEFT.drop, spit: t > CHIEFT.up && t < 2.4 ? (t - CHIEFT.up) % 0.6 : undefined }, 'front', SCENE_CANVAS);
}
/** The haunch by itself, turning over as it is thrown. */
export function haunchAnew(deg: number): Shown {
  const b = new Solid7(), a = (deg * Math.PI) / 180, m = b.stuff({ ramp: ramp7('#280c1c', '#4a1424', '#702430', '#98403a', '#bc664c', '#dc986c', '#f6d0a0'), gain: 1.5, lift: 0.02 }), w = b.stuff({ ramp: ramp7('#2c2440', '#51465c', '#827678', '#b0a698', '#d6ceb8', '#f0ead6', '#fffff4'), gain: 1.5, lift: 0.08 });
  const X = norm([Math.cos(a) * 0.7, -Math.cos(a) * 0.7, Math.sin(a)]), at = (d: number): V3 => { const q = mul(X, (d - 15) * 1.5); return [q[0], q[1], q[2] + 14]; };
  b.loft('bone', w, along([{ p: at(0), x: 2.4, y: 2.4 }, { p: at(3), x: 1.8, y: 1.8 }, { p: at(16), x: 1.9, y: 1.9 }], [0.3, 0.8, 0.4], 6), { cap: [true, true] });
  b.loft('haunch', m, along([{ p: at(11), x: 3, y: 3 }, { p: at(14), x: 8, y: 7.5 }, { p: at(21), x: 12, y: 10.5 }, { p: at(27), x: 9, y: 8 }, { p: at(30), x: 3, y: 3 }], [0.3, 0.8, 0.4], 8, 0, (i, d) => 1 + 0.14 * Math.sin((d * Math.PI) / 90 + i * 2)), { cap: [true, true] });
  return paintSolid(b, 'front', { w: 180, h: 180, ax: 90, ay: 104 }, false);
}
