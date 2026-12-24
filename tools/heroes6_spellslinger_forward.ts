// THE FORWARD RULE, measured on the Gunslinger in his own frame (he faces along x, y to his left): node --import tsx tools/heroes6_spellslinger_forward.ts
//   hands: before the chest's plane, or beside the hip; at most half a shoulder's breadth outside their shoulders; elbows at most two dots outside hand and shoulder, but where the hand is thrown up after a shot;
//   the wand within 30 degrees of the way he faces, on the floor (one that stands nearly upright, over 60 degrees, is only told).
import { SL } from '../src/art/heroes6/spellslinger';
import { SL_MOVES, TAP_HIT, stateAt } from '../src/art/heroes6/spellslinger_moves';
const F = 1 / 30, all = (n: string): number[] => Array.from({ length: Math.round(SL_MOVES[n].long * 30) + 1 }, (_, i) => i);
const ends = (n: string): number[] => [0, Math.round(SL_MOVES[n].long * 30)];
const AT: Record<string, number[]> = { stand: all('stand'), stand_hat: ends('stand_hat'), stand_spin: ends('stand_spin'), run: all('run'), tap1: [0, TAP_HIT[0], 5, 7, 11, 15, 22], tap2: [0, TAP_HIT[1], 6, 8, 12, 16, 23], tap3: [0, TAP_HIT[2], 8, 10, 15, 22],
  reload: all('reload'), hold: ends('hold'), hold_on: all('hold_on'), hold_end: all('hold_end'), roll: [0, 9, 10, 12], big_in: [0], big_end: [3, 5, 10, 16, 20, 24] };
let bad = 0, seen = 0;
for (const [n, pics] of Object.entries(AT)) {
  const out: string[] = [];
  let worst = 0;
  for (const i of pics) {
    const { q, s } = stateAt(SL_MOVES[n], i * F), rib = s.ribs, [cf] = s.upper;
    for (const S of ['L', 'R'] as const) {
      const sg = S === 'L' ? 1 : -1, hand = S === 'L' ? s.handL : s.handR, sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR;
      const before = (hand[0] - rib[0]) * cf[0] + (hand[1] - rib[1]) * cf[1], wide = (hand[1] - sh[1]) * sg, elbow = (el[1] - hand[1]) * sg - Math.max(0, (sh[1] - hand[1]) * sg);
      const az = ((((S === 'L' ? q.pAz : q.wAz) + 180) % 360) + 360) % 360 - 180, ev = S === 'L' ? q.pEl : q.wEl, hip = hand[2] < rib[2] && hand[0] - s.pelvis[0] > -3, up = ev > 60 && ev < 120;
      seen++;
      const w: string[] = [];
      if (before < 0 && !hip) w.push(`behind ${before.toFixed(0)}`);
      if (wide > SL.shoulderHalf) w.push(`out ${wide.toFixed(0)}`);
      if (elbow > 2 && hand[2] < sh[2] + 4) w.push(`elbow out ${elbow.toFixed(0)}`);
      if (Math.abs(az) > 30 && !up) w.push(`wand ${az.toFixed(0)}`);
      if (ev > 120) w.push(`wand back over ${ev.toFixed(0)}`);
      if (!up) worst = Math.max(worst, Math.abs(az));
      if (w.length) { bad++; out.push(`${i}${S} ${w.join(', ')}`); }
    }
  }
  console.log(`${n.padEnd(10)} ${out.length ? 'NOT YET' : 'forward'}  widest wand ${worst.toFixed(0)}  ${out.slice(0, 8).join('; ')}`);
}
console.log(`FORWARD DONE: ${seen} hands looked at, ${bad} not forward`);
