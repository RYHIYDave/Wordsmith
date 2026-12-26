// THE FORWARD RULE, measured on the Gunslinger in his own frame (he faces along x, y to his left): node --import tsx tools/heroes6_spellslinger_forward.ts
//   each hand before the chest's plane, or beside the hip; at most half a shoulder's breadth outside its shoulder; the elbow at most two dots further out than the hand and the shoulder; the wand
//   within 30 degrees of the way he faces, on the floor (one that stands nearly upright, over 55 degrees, is only told). What is a flourish or a turn (the wand spun as he stands or reloads,
//   the whirl), a blow taken and his fall are free: only their first and last pictures count.
import { SS_B, measureSl } from '../src/art/heroes6/spellslinger';
import { LISTS } from '../src/art/heroes6/spellslinger_lists';
const FREE: Record<string, number[]> = { reload: [0, 45, 50, 57], reload_run: [0, 45, 54], roll: [0, 11, 12], struck_f: [11], struck_b: [11], big_in: [0], big_on: [], big_end: [4, 12, 18, 25], fall: [0, 59] };
let bad = 0, seen = 0;
for (const l of LISTS) {
  const out: string[] = [], at = FREE[l.name] ?? Array.from({ length: l.n }, (_, i) => i);
  let worst = 0;
  for (const i of at) {
    const { s, aims } = measureSl(l.at(i)), cf = s.chest[0];
    for (const h of [0, 1]) {
      const sg = h ? -1 : 1, hand = h ? s.handR : s.handL, sh = h ? s.shoulderR : s.shoulderL, el = h ? s.elbowR : s.elbowL, a = aims[h], up = (Math.atan2(a[2], Math.hypot(a[0], a[1])) * 180) / Math.PI, az = (Math.atan2(a[1], a[0]) * 180) / Math.PI, w: string[] = [];
      const before = (hand[0] - s.ribs[0]) * cf[0] + (hand[1] - s.ribs[1]) * cf[1], hip = hand[2] < s.ribs[2] && hand[0] - s.pelvis[0] > -3, wide = (hand[1] - sh[1]) * sg, elbow = (el[1] - hand[1]) * sg - Math.max(0, (sh[1] - hand[1]) * sg);
      seen++;
      if (before < 0 && !hip) w.push(`behind ${before.toFixed(0)}`);
      if (wide > SS_B.shoulderHalf) w.push(`out ${wide.toFixed(0)}`);
      if (elbow > 2 && hand[2] < sh[2] + 4) w.push(`elbow out ${elbow.toFixed(0)}`);
      if (Math.abs(up) < 55) { worst = Math.max(worst, Math.abs(az)); if (Math.abs(az) > 30) w.push(`wand ${az.toFixed(0)}`); }
      if (w.length) { bad++; out.push(`${i}${'LR'[h]} ${w.join(', ')}`); }
    }
  }
  console.log(`${l.name.padEnd(10)} ${out.length ? `${out.length} of ${at.length * 2}` : 'forward'}  widest wand ${worst.toFixed(0)}  ${out.slice(0, 6).join('; ')}`);
}
console.log(`FORWARD DONE: ${seen} hands looked at, ${bad} not forward`);
