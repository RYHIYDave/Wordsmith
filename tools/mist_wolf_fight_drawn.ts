// THE MIST WOLF'S FIGHT THOUGHT ANEW, DRAWN: the figures in it (tools/mist_wolf_fight_drawn.py lays them out over its clearing). Nothing of this is in the game.
//   npx tsx tools/mist_wolf_fight_drawn.ts <out dir> [names]     one picture an actor, and <name>.json: where its floor point is in it
import { mkdirSync, writeFileSync } from 'node:fs';
import { WA_CANVAS, WA_STAND, paintBreath, paintWa } from '../src/art/mist_wolf_anew';
import type { WaPose } from '../src/art/mist_wolf_anew';
import { poseOf } from '../src/art/mist_wolf_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';

type Side = keyof typeof EIGHT_VIEW;
const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const S = WA_STAND, P = (o: Partial<WaPose>): WaPose => ({ ...S, ...o });
/** At a walk, low: its nose along the ground, its shoulders higher than its head. */
const NOSE = P({ root: [0, 0, -9], pitch: 7, neckUp: -40, headUp: -8, jaw: 0, snarl: 0.1, ears: 0.15, bristle: 0.1, gather: 0.95, claws: 0.1, eyes: 1.1, pawFL: [34, 15, 0], pawFR: [18, -15, 7], pawHL: [-34, 14, 0], pawHR: [-12, -14, 3], tailUp: -10, wind: [-9, 0, 1] });
/** Out of the fog: head and forequarters thrown at you, both paws reaching, and behind the ribs nothing. */
const SNAP = P({ ...poseOf('attack', 0.615, 'side'), jaw: 1, snarl: 1, claws: 1, gather: 0, stretch: 0.9, pitch: -12, neckUp: 16, headUp: 6, root: [4, 0, 6], pawFL: [54, 19, 40], pawFR: [62, -19, 28], eyes: 1.7, bristle: 0.9 });
const SHUT = P({ ...SNAP, jaw: 0.05, pitch: 8, neckUp: -14, headUp: -4, root: [4, 0, -8], pawFL: [52, 19, 6], pawFR: [58, -19, 0] });
/** Struck on the nose: over on its side, whole and solid, all four legs in the air. */
const TUMBLE = P({ root: [0, 0, -34], roll: 112, pitch: 6, bend: 20, neckUp: 10, headUp: 14, headTurn: -20, headTilt: 10, jaw: 0.7, snarl: 0.6, ears: 1, gather: 1, bristle: 0.4, eyes: 0.8, claws: 0.8, pawFL: [34, -34, 58], pawFR: [46, -40, 34], pawHL: [-22, -38, 50], pawHR: [-34, -42, 28], tailUp: 20 });
const DAZED = P({ root: [0, 0, -34], pitch: 4, roll: 14, bend: 14, neckUp: -30, headUp: 0, headTurn: 18, headTilt: 24, jaw: 0.35, snarl: 0.1, ears: 1, gather: 1, bristle: 0, eyes: 0.5, claws: 0.2, pawFL: [40, 20, 0], pawFR: [30, -26, 0], pawHL: [-14, 24, 0], pawHR: [-6, -24, 0], tailUp: -10 });
const HOWL = P({ ...poseOf('howl', 1.6, 'front'), root: [-6, 0, 0], pitch: -26, neckUp: 40, headUp: 46, jaw: 0.75, turn: 0, headTurn: 0, gather: 1, pawFL: [22, 13, 0], pawFR: [26, -13, 0], pawHL: [-20, 14, 0], pawHR: [-14, -14, 0], claws: 0.2, tailUp: -14, snarl: 0.3 });
/** It has you by the cloak and goes backwards: head low, jaws shut, haunches down, all four paws set against it. */
const HAUL = P({ root: [-14, 0, -20], pitch: 10, neckUp: -30, headUp: 2, jaw: 0.22, snarl: 1, ears: 1, bristle: 0.9, gather: 0.95, claws: 1, eyes: 1.6, pawFL: [30, 20, 0], pawFR: [40, -20, 0], pawHL: [-36, 18, 0], pawHR: [-20, -18, 5], tailUp: 6, wind: [14, 0, 2] });
const YELP = P({ ...poseOf('reel', 0.08, 'side'), gather: 0.9, pitch: -18, neckUp: 24, headUp: 22, headTurn: 20, jaw: 0.9, root: [-14, 0, -4], pawFL: [20, 20, 14], pawFR: [14, -18, 22] });
const RUSH = (t: number): WaPose => P({ ...poseOf('lunge', t, 'front'), root: [0, 0, -4], pawFL: [48, 17, 26], pawFR: [58, -17, 8], pawHL: [-46, 12, 14], pawHR: [-34, -12, 4], turn: 0, headTurn: 0, bend: 0, neckUp: 4, jaw: 0.8, ghost: 0.5, gather: 0.5, eyes: 0, rimless: true });
const FIN = P({ root: [0, 0, 0], pitch: 2, neckUp: 2, headUp: -6, jaw: 0, ears: 0, bristle: 1, gather: 0.95, eyes: 1.9, tailUp: 26 });
/** The last of it: standing in the open, looking at him. */
const LAST = P({ gather: 0.9, neckUp: 8, headUp: -8, headTurn: 0, jaw: 0, snarl: 0, ears: 0, bristle: 0, eyes: 1, claws: 0, tailUp: -12, pawFL: [26, 14, 0], pawFR: [28, -14, 0], pawHL: [-24, 13, 0], pawHR: [-20, -13, 0] });
const RUN = (t: number): WaPose => poseOf('breath', t, 'front');

const A: Record<string, [WaPose, Side, boolean?]> = {
  nose_side: [NOSE, 'side'], nose_sideL: [NOSE, 'sideL'], nose_frontL: [NOSE, 'frontL'],
  snap_side: [SNAP, 'side'], snap_front: [SNAP, 'front'], snap_frontL: [SNAP, 'frontL'], snap_sideL: [SNAP, 'sideL'], shut_front: [SHUT, 'front'], shut_side: [SHUT, 'side'],
  tumble_side: [TUMBLE, 'side'], tumble_front: [TUMBLE, 'front'], tumble_frontL: [TUMBLE, 'frontL'], tumble_sideL: [TUMBLE, 'sideL'], dazed_side: [DAZED, 'side'], dazed_frontL: [DAZED, 'frontL'],
  howl_front: [HOWL, 'front'], howl_side: [HOWL, 'side'], howl_sideL: [HOWL, 'sideL'], howl_frontL: [HOWL, 'frontL'],
  haul_side: [HAUL, 'side'], haul_front: [HAUL, 'front'], haul_sideL: [HAUL, 'sideL'], haul_frontL: [HAUL, 'frontL'], yelp_side: [YELP, 'side'], yelp_front: [YELP, 'front'], yelp_frontL: [YELP, 'frontL'],
  fin_side: [FIN, 'side'], fin_sideL: [FIN, 'sideL'], fin_front: [FIN, 'front'], fin_frontL: [FIN, 'frontL'],
  last_side: [LAST, 'side'], last_front: [LAST, 'front'], last_frontL: [LAST, 'frontL'], last_toward: [LAST, 'toward'],
  run1: [RUN(0.05), 'front', true], run2: [RUN(0.2), 'front', true], run3: [RUN(0.35), 'front', true], rush1: [RUSH(0.76), 'front'], rush2: [P({ ...RUSH(0.8), pawFL: [30, 17, 4], pawFR: [36, -17, 20], pawHL: [-14, 12, 4], pawHR: [-8, -12, 16], arch: 8 }), 'front'], run_a: [RUN(0.1), 'side', true], run_b: [RUN(0.25), 'side', true], run_c: [RUN(0.4), 'side', true], run1L: [RUN(0.1), 'frontL', true], run2L: [RUN(0.3), 'frontL', true], run1t: [RUN(0.1), 'toward', true], run2t: [RUN(0.3), 'toward', true],
};
for (const [n, [p, side, air]] of Object.entries(A)) {
  if (only && !only.some((o) => n.startsWith(o))) continue;
  const r = (air ? paintBreath : paintWa)(p, EIGHT_VIEW[side]), d = r.px.d, w = WA_CANVAS.w, h = WA_CANVAS.h;
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  const o = Buffer.alloc((x1 - x0) * (y1 - y0) * 4);
  for (let y = y0; y < y1; y++) for (let x = x0 * 4; x < x1 * 4; x++) o[(y - y0) * (x1 - x0) * 4 + x - x0 * 4] = d[y * w * 4 + x];
  writeFileSync(`${out}/${n}.png`, encodePng(x1 - x0, y1 - y0, o));
  writeFileSync(`${out}/${n}.json`, JSON.stringify({ ax: r.ax - x0, ay: r.ay - y0 }));
}
