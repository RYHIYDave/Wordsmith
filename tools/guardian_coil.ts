// THE RED TROLL'S WIND-UP, MEASURED (the dispatcher's rule for a held pose, 18 Dec 2026: a held weapon shows its length in all
// four sides): over his swing's held wind-up (from the end of the lift to frame 17), from each of his four sides,
//   share: the club's drawn length from his fist to the far end of its head, over its longest drawn length anywhere in that
//          side's swing (at least 0.6);
//   trunk: whether the club's head is drawn over his trunk or his head (it must not be);
//   plate: the drawn gap between the club's head and the spiked plate on his left shoulder, in game pixels (2 or more);
//   fist: the drawn gap between his right fist and the outline of his head (or, where it is lower, between its top and his chin), EVERY frame of the swing from 2 to 29 (1, and 30 to 35
//         as he settles back into it, are his standing carry, the fist beside his head at his shoulder, kept as it is; printed, not judged), in game pixels (3 or more: forearm or wrist
//         between them, so the eye reads head, arm, fist, club; the dispatcher's look of 18 Dec, toward you facing left).
//   npx esbuild tools/guardian_coil.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs && node <tmp>.mjs
import { BR_SIDES } from '../src/art/brute2_art';
import { CLUB, clubOf, jointsOf, sculptBrute, segsOf, shoulderOf } from '../src/art/brute2_sculpt';
import { GD_CLIPS, poseAt } from '../src/art/brute2_moves';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const c = GD_CLIPS.swing;
// (his skull's round and his fist's, in his lengths, as drawn: sized so that his standing carry, passed by eye (the fist beside his
// head at his shoulder, forearm and bracer showing), reads clear)
const HEAD_R = 10;
const FIST_R = 5.5;
const FROM = Number(process.env.FROM ?? 5);
const TO = 16;
const at2 = (d: { at: (p: V3) => [number, number] }, p: V3): [number, number] => d.at(p);
const dist = (a: [number, number], b: [number, number]): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
let ok = true;
const out: string[] = [];
for (let v = 0; v < 4; v++) {
  const yaw = 45 + BR_SIDES[v].turn;
  let longest = 0;
  const rows: { i: number; len: number; over: number; plate: number }[] = [];
  let fistGap = Infinity;
  const gaps: string[] = [];
  for (let i = 0; i < c.frames; i++) {
    const q = poseAt(c, i / c.fps);
    const d = sculptBrute('front', q, yaw);
    const { tip, dir } = clubOf(q);
    const fist = jointsOf(q).arm[-1].fist;
    // (the far end of the head: its tip, and its round past it)
    const far = add(tip, mul(dir, 2));
    const len = dist(at2(d, fist), at2(d, far));
    longest = Math.max(longest, len);
    if (i >= 0 && i <= c.frames - 1) {
      // (his head as a round about the middle of his skull: his eyes' middle, set back into it; his fist as a round)
      const eyes = d.eyes;
      if (eyes.length) {
        const eye: V3 = mul(eyes.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / eyes.length);
        const t0 = segsOf(q).chest([0, 0, 0]);
        const t1 = segsOf(q).chest([1, 0, 0]);
        const skull = add(eye, [-(t1[0] - t0[0]) * 5, -(t1[1] - t0[1]) * 5, -2]);
        const o2 = segsOf(q).hips([0, 0, 30]);
        const u = dist(at2(d, o2), at2(d, add(o2, [0, 0, 10]))) / 10;
        // (clear of his head: off its outline, or wholly below his chin on the picture, the hand's top under the jaw's bottom)
        const off = (dist(at2(d, fist), at2(d, skull)) / u - (HEAD_R + FIST_R)) * u;
        const chin = at2(d, add(eye, [0, 0, -10]));
        const under = at2(d, fist)[1] - FIST_R * u - chin[1];
        const g = Math.max(off, under);
        // (from frame 30 he settles into his standing carry, the fist beside his head at his shoulder: shown, not judged)
        if (i >= 1 && i <= (process.env.ALL ? 34 : 28)) fistGap = Math.min(fistGap, g);
        gaps.push(`${i + 1}:${g.toFixed(1)}`);
      }
    }
    if (i < FROM || i > TO) continue;
    // (a game pixel of his on the picture: how far a length of him across the picture goes)
    const o = segsOf(q).hips([0, 0, 30]);
    const unit = dist(at2(d, o), at2(d, add(o, [0, 0, 10]))) / 10;
    const head = at2(d, add(tip, mul(dir, -6.5)));
    // (his trunk and head as rounds along his middle: drawn over them if the head's round meets theirs)
    let over = Infinity;
    for (let z = 22; z <= 64; z += 2) {
      const r = z > 56 ? 9 : 14;
      const p = at2(d, segsOf(q).chest([z > 56 ? 6 : 0, 0, z]));
      over = Math.min(over, dist(head, p) / unit - (r + 6.5));
    }
    const pl = at2(d, shoulderOf(q, 1));
    const plate = (dist(head, pl) / unit - (9 + 6.5)) * unit;
    rows.push({ i, len, over, plate });
  }
  const shares = rows.map((r) => r.len / longest);
  const worst = Math.min(...shares);
  const overT = Math.min(...rows.map((r) => r.over));
  const plateG = Math.min(...rows.map((r) => r.plate));
  if (worst < 0.6 || overT < 0 || plateG < 2 || fistGap < 3) ok = false;
  out.push(`side ${v} (${['toward R', 'away R', 'toward L', 'away L'][v]}): share at least ${worst.toFixed(2)} (frames ${FROM + 1}-${TO + 1}: ${shares.map((s) => s.toFixed(2)).join(' ')}); head off his trunk and head by at least ${overT.toFixed(1)} lengths; off the plate by at least ${plateG.toFixed(1)} px; fist off his head by at least ${fistGap.toFixed(1)} px over frames 2-29 (every frame: ${gaps.join(' ')})`);
}
console.log(out.join('\n'));
console.log(ok ? 'COIL: every side shows the club, clear of him and the plate' : 'COIL: NOT YET');
void CLUB;
