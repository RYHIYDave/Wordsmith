// THE GUARDIAN'S SWING: how far his club reaches over the floor, by the moment, beside how far the rules strike (godot/scripts/monster.gd _blow: 1.7 + (0.6875 - 0.32) + 0.45, a champion a quarter broader, and the hero's own 0.3).
//   node --import tsx tools/guardian_swing_reach.ts
import { GD_SWING, poseAt } from '../src/art/brute2_moves';
import { GUARD_K, TILE3, clubOf } from '../src/art/brute2_sculpt';
import { add, mul } from '../src/art/skeleton';

const T = GUARD_K / TILE3, STRUCK = 1.7 + (0.6875 - 0.32) + 0.45, HERO = 0.3;
const cells = new Set<string>(), N = 40;
let far = 0;
for (let i = 0; i <= 400; i++) {
  const t = 0.5334 + (0.6334 - 0.5334) * (i / 400), { end, dir } = clubOf(poseAt(GD_SWING, t));
  for (let j = 0; j <= 80; j++) {
    const p = add(end, mul(dir, 12 + (35 * j) / 80)), x = p[0] * T, y = p[1] * T;
    far = Math.max(far, Math.hypot(x, y));
    cells.add(`${Math.round(x * N)},${Math.round(y * N)}`);
  }
}
for (const f of [16, 17, 18, 19, 20]) { const { end, dir } = clubOf(poseAt(GD_SWING, f / 30 + 1e-6)), a = add(end, mul(dir, 12)), b = add(end, mul(dir, 47)); console.log(`picture ${f}: from ${(Math.hypot(a[0], a[1]) * T).toFixed(2)} to ${(Math.hypot(b[0], b[1]) * T).toFixed(2)} tiles, ${((Math.atan2(b[1], b[0]) * 180) / Math.PI).toFixed(0)} degrees round`); }
// (the ring a hero can stand in before him: beyond his own body, 0.69 and the hero's 0.3, touching; as far as he is struck; a quarter to either side of ahead)
for (const [name, half] of [['45 degrees to either side of ahead', 45], ['his whole right side round to 45 past ahead', 0]] as const) {
  let all = 0, got = 0;
  for (let u = -160; u <= 160; u++) for (let v = -160; v <= 160; v++) {
    const x = u / N, y = v / N, r = Math.hypot(x, y), a = (Math.atan2(y, x) * 180) / Math.PI;
    if (r < 0.99 || r > STRUCK + HERO || (half ? Math.abs(a) > half : a > 45)) continue;
    all++;
    if (cells.has(`${u},${v}`) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => cells.has(`${u + i},${v + j}`))) got++;
  }
  console.log(`${name}: ${((100 * got) / all).toFixed(0)} of 100 of the ground he strikes is swept`);
}
console.log(`the club's tip at its furthest ${far.toFixed(2)} tiles; the rules strike a hero whose middle is ${(STRUCK + HERO).toFixed(2)} off, his near side ${STRUCK.toFixed(2)}, his far side ${(STRUCK + 2 * HERO).toFixed(2)}`);
