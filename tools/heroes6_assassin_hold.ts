// THE ASSASSIN'S DAGGERS AT REST, MEASURED from the solid, for every picture in which he holds and does not strike: in his own frame (forward the way he faces) each point is no further
// out than its fist, each hand at most a hand's breadth outside its hip, each elbow at his ribs; the fist round the grip (the grip's middle IS the fist's: assassin.ts `dagger`). In the
// roll: no point further out than his own shoulder. (Blades in his body, wrists, the floor: tools/heroes6_assassin_check.ts.)
//   npx tsx tools/heroes6_assassin_hold.ts [list ...]
import { AS_BODY as B } from '../src/art/heroes6/assassin';
import { MOVES, posed } from '../src/art/heroes6/assassin_moves';
import { add, heading, lerp3, mul } from '../src/art/skeleton';
declare const process: { argv: string[]; exitCode?: number };
/** Which pictures of each list are rest: its beginning, its end, or all of it. */
const REST_IN: Record<string, [number, number][]> = {
  stand: [[0, 23]], stand_tilt: [[0, 23]], stand_look: [[0, 23]], stand_toss: [[0, 23]], run: [[0, 15]], struck_f: [[0, 9]], struck_b: [[0, 9]], roll: [[0, 12]],
  tap1: [[0, 0], [9, 14]], tap2: [[0, 0], [10, 14]], tap3: [[0, 0], [12, 17]], hold: [[0, 0]], hold_end: [[18, 21]], big_in: [[0, 1]], big_end: [[17, 23]], fall: [[0, 3]],
};
/** At least so many degrees back from straight down. */
const TILT: Record<string, number> = { stand: 19, stand_tilt: 19, stand_look: 19, run: 36 };
const HAND = 4.4, only = process.argv.slice(2);
let seen = 0, broke = 0;
for (const [k, spans] of Object.entries(REST_IN)) {
  if (only.length && !only.includes(k)) continue;
  const m = MOVES[k], worst = { point: -99, hand: -99, elbow: -99 }, bad: string[] = [];
  for (const [a, z] of spans) for (let i = a; i <= z; i++) {
    const { s, q } = posed(m, i / m.fps), mid = lerp3(s.hipL, s.hipR, 0.5)[1], why: string[] = [];
    seen++;
    for (const [side, sg, h, e, w] of [['left', 1, s.handL, s.elbowL, heading(q.pAz, q.pEl)], ['right', -1, s.handR, s.elbowR, heading(q.wAz, q.wEl)]] as const) {
      const tip = add(h, mul(w, 20.5)), rolled = k === 'roll' && i > 0 && i < 8, point = rolled ? Math.abs(tip[1] - mid) - B.shoulderHalf - 1.5 : (tip[1] - h[1]) * sg, hand = (h[1] - mid) * sg - B.pelvisHalf - 0.9, elbow = (e[1] - mid) * sg - B.ribHalf - 1;
      worst.point = Math.max(worst.point, point); worst.hand = Math.max(worst.hand, hand); worst.elbow = Math.max(worst.elbow, elbow);
      if (point > 1) why.push(`${side} point ${point.toFixed(1)} out`);
      if (hand > HAND) why.push(`${side} hand ${hand.toFixed(1)} out`);
      if (!rolled && w[2] > -0.6) why.push(`${side} blade not down`);
      // (down and BACK, along the forearm: never beside his shins like a stick)
      const back = (Math.atan2(-w[0], -w[2]) * 180) / Math.PI;
      if (!rolled && TILT[k] !== undefined && back < TILT[k]) why.push(`${side} blade only ${back.toFixed(0)} back`);
    }
    if (why.length) { broke++; bad.push(`   ${i}: ${why.join(', ')}`); }
  }
  console.log(`${k}: points at most ${worst.point.toFixed(1)} outside their fists${k === 'roll' ? ' (rolling: outside his shoulder)' : ''}, hands ${worst.hand.toFixed(1)} outside their hips, elbows ${worst.elbow.toFixed(1)} outside his ribs`);
  for (const b of bad) console.log(b);
}
console.log(`ASSASSIN HOLD: ${seen} pictures measured, ${broke} break it`);
process.exitCode = broke ? 1 : 0;
