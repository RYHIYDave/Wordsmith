// THE WARDEN'S WRISTS (art/warden_prison_poses.ts): in each great moment, how far each forearm is turned (a man: some 90 degrees either way), whether each
// fist reaches the beam.   npx tsx tools/warden_prison_measure.ts
import { MOST } from '../src/art/warden_anew_grips';
import { turnedOf } from '../src/art/warden_anew';
import { wardenJoints } from '../src/art/warden2_sculpt';
import { PRISON_POSES } from '../src/art/warden_prison_poses';
let bad = 0, most = 0;
for (const [n, p] of Object.entries(PRISON_POSES)) {
  if (p.noHammer) continue;
  const J = wardenJoints(p), two = p.two > 0.5, off = ([1, -1] as const).map((s) => Math.hypot(...J.arm[s].fist.map((v, i) => v - J.arm[s].want[i]))), t = [two ? turnedOf(p, 1) : 0, turnedOf(p, -1)];
  const wrong = Math.max(...t.map(Math.abs)) > MOST || off[1] > 1 || (two && off[0] > 1.5);
  if (wrong) bad++;
  most = Math.max(most, ...t.map(Math.abs));
  console.log(`${n}: right turned ${t[1].toFixed(0)}, left ${two ? t[0].toFixed(0) : '(not on the beam)'}; off the beam R ${off[1].toFixed(1)}${two ? ` L ${off[0].toFixed(1)}` : ''}${wrong ? '  WRONG' : ''}`);
}
console.log(bad ? `WARDEN PRISON GRIPS: ${bad} WRONG` : `WARDEN PRISON GRIPS: OK, a forearm turned at most ${most.toFixed(0)}`);
