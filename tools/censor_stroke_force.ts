// THE FORCE CARD'S POINTS OF THE CENSOR'S STROKE over his own name (src/art/censor_scene.ts HAUL to its end), from his sculpt's own joints:
//   npx tsx tools/censor_stroke_force.ts && node tools/force_card.mjs --body docs/audit/2026-12-23/censor2/force.json
// The weapon is his brush's point where it is, NOT as much bigger as it is drawn coming round toward us: that is the eye's, and does not count
// here. The letters stand before him; the blow is on them as the brush crosses their middle
// (it goes on at speed to the last of them: that is the stroke, and the card's line “nothing after the hit is fast” does not know it).
// Prints besides how far each hand is from its shoulder, at most, against the 41 his arm is long.
import { writeFileSync } from 'node:fs';
import { brushOf } from '../src/art/censor2_sculpt';
import * as M from '../src/art/censor_scene';
import type { V3 } from '../src/art/skeleton';

const at = (q: V3, yaw: number): [number, number] => M.seen(q, yaw).slice(0, 2).map((v) => Math.round(v * 10) / 10) as [number, number];
const n = Math.round((M.LONG - M.HAUL) * 30);
const contact = Math.round((M.STRIKE + M.OUT + M.ACROSS / 2 - M.HAUL) * 30);
const weapon: [number, number][] = [];
const chest: [number, number][] = [];
for (let i = 0; i <= n; i++) {
  const p = M.momentAt(M.HAUL + i / 30 + 1e-6).pose;
  weapon.push(at(brushOf(p).tip, p.turn));
  chest.push(at(M.onBody(p, [1, 0, 74]), p.turn));
}
writeFileSync('docs/audit/2026-12-23/censor2/force.json', JSON.stringify({
  move: 'THE CENSOR, his stroke over his own name', class: 'BOSS', made: 'new', view: 'facing you (as the scene has him)', points: 'from the sculpt: tools/censor_stroke_force.ts',
  H: 111, struckH: 62, gameHitFrame: contact, beats: { start: 0, contact, end: n }, endsOn: 'through', weapon, chest, target: weapon[contact],
}));
let far = 0;
let when = 0;
for (let s = -M.WORK; s < M.LONG; s += 1 / 30) {
  const p = M.momentAt(s).pose;
  const B = brushOf(p);
  const R: V3 = [p.handR[0] + p.hip[0], p.handR[1] + p.hip[1], p.handR[2] + p.hip[2]];
  const L: V3 = [R[0] + B.axis[0] * p.twoHand * 30, R[1] + B.axis[1] * p.twoHand * 30, R[2] + B.axis[2] * p.twoHand * 30];
  for (const [hand, side] of [[R, -1], [L, 1]] as const) {
    const a = M.onBody(p, [-0.5, side * 21.5, 85]);
    const d = Math.hypot(hand[0] - a[0], hand[1] - a[1], hand[2] - a[2]);
    if (process.argv[2]) console.log(s.toFixed(2), side, d.toFixed(1));
    if (d > far) [far, when] = [d, s];
  }
}
console.log(`the furthest a hand is from its shoulder: ${far.toFixed(1)} of 41, at ${when.toFixed(2)} s`);
