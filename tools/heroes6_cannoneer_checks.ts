// THE HARBOUR BRUTE'S STANCE AND WALK, MEASURED (heroes6, 11 Dec 2026; his rulebook's How art is made 11, “Hard limits,
// measured”): over every frame, how clear his arms and legs keep of the gun (below 0: through it), how far his left fist is
// from the loop it holds (his right is put on the spade grip), that each knee bends forward and each foot stays on or over the
// floor, and, walking, how far a foot on the floor slides on it (the floor going by under him at his pace); walking and running too.
//   npx tsx tools/heroes6_cannoneer_checks.ts
import { armsClearOfGun, loopOf } from '../src/dev/heroes6/sculpt_cannoneer';
import { IDLE_LONG, RUN, WALK, idleAt, legsClearOfGun, limitsOf, runAt, stepOf, walkAt } from '../src/dev/heroes6/cannoneer_moves';
import { add, len, mul, norm, sub } from '../src/art/skeleton';

for (const [name, n, at, step] of [['stance', IDLE_LONG, idleAt, 0], ['walk', WALK.long, walkAt, stepOf(WALK)], ['run', RUN.long, runAt, stepOf(RUN)]] as const) {
  const w = { armL: Infinity, armR: Infinity, legs: Infinity, grip: 0, knee: Infinity, floor: Infinity, slide: 0 };
  const on: Record<string, number[] | null> = { L: null, R: null };
  for (let f = 0; f < n; f++) {
    const h = at(f).hold;
    const L = limitsOf(h);
    const a = armsClearOfGun(h);
    w.armL = Math.min(w.armL, a.L);
    w.armR = Math.min(w.armR, a.R);
    w.legs = Math.min(w.legs, legsClearOfGun(L.s, L.gun));
    const s = L.s;
    const fistL = add(s.handL, mul(norm(sub(s.handL, s.elbowL)), 1.5 * 1.15));
    w.grip = Math.max(w.grip, len(sub(fistL, loopOf(L.gun).mid)));
    w.knee = Math.min(w.knee, L.kneeFwdL, L.kneeFwdR);
    w.floor = Math.min(w.floor, L.floor);
    if (step) {
      // (each heel and each ball on its own: down in this frame and the one before, how far it went on the floor)
      for (const side of ['L', 'R'] as const) {
        for (const [part, p] of [['heel', side === 'L' ? s.heelL : s.heelR], ['ball', side === 'L' ? s.toeL : s.toeR]] as const) {
          const key = side + part;
          const now = p[2] < 0.08 ? [p[0] + f * step, p[1]] : null;
          const was = on[key];
          if (now && was) w.slide = Math.max(w.slide, Math.hypot(now[0] - was[0], now[1] - was[1]));
          on[key] = now;
        }
      }
    }
  }
  console.log(`${name}: arms clear of the gun ${w.armL.toFixed(1)} / ${w.armR.toFixed(1)}, legs ${w.legs.toFixed(1)}; left fist off the loop at most ${w.grip.toFixed(2)} (0.15 by its hold); knees forward of the line by ${w.knee.toFixed(1)} at least; lowest point ${w.floor.toFixed(2)}${step ? `; a planted foot slides at most ${w.slide.toFixed(2)} a frame` : ''}`);
}
