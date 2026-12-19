// THE TEMPLAR'S CENSER SWING (her tap, as it was filmed for the owner, eb99ae8d) MEASURED FOR THE FORCE CARD
// (docs/art/ATTACK_STANDARD.md, 4.3 and 4.4). Measuring only: nothing of her move is changed here.
//
//   npx tsx tools/heroes6_templar_force.ts [outDir]     writes <outDir>/force.json and <outDir>/frames/fNNN.png
//                                                      (default docs/art/calibration/templar_censer_swing)
//
// Every point is taken from her sculpt's own joints through the projection that paints her (the same `st.at(sc.at(p))`
// that lays her pixels), in game px: the pixels of her picture as it is painted at the game's size (MATRON_CANVAS).
// - The view: her painted side seen most nearly side-on with the straw man dead ahead, facing the right of the screen.
//   Her sides are turned in steps of 45 degrees; at turn 45 her facing goes to the right of the screen, 6 degrees below
//   level (turn 0 goes 38 degrees below level, turn 90 15 degrees above). So turn 45.
// - H: the first frame of her standing list, in that view: from the lowest pixel of her boots to the top of her skull
//   (the top of the head's own shape in the sculpt, under her hood and veil, which are left out as a hat is).
// - The weapon point: the middle of the censer's head (its ball), every frame.
// - The chest point: the middle of her ribcage (the skeleton's `ribs`), every frame.
// - The target: the point the censer lands on: the front of its ball at the frame it lands, on a struck figure 35 game px
//   tall standing dead ahead at the swing's reach (where the straw man stands in her films).
// - The beats from the motion: TOP is the frame before CONTACT in which the censer is furthest from the target; CONTACT
//   the frame it lands (the game's hit frame, TAP_HIT); the follow-through ends where the censer, carried on past the
//   target, is furthest from where it landed before it turns back; the end is her last frame.
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { paintMatronAt, tapHit, TAP_HIT, TAP_LONG } from '../src/dev/matron_moves';
import { MATRON_BODY } from '../src/dev/sculpt_matron3';
import type { V3 } from '../src/art/skeleton';

const OUT = process.argv[2] ?? 'docs/art/calibration/templar_censer_swing';
const TURN = 45;
const BALL_R = 2.7 * 1.4; // the censer ball's half-width, as in matron_moves.ts
fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });

type D = ReturnType<typeof paintMatronAt> & { fig: any; st: any; stuff: Uint8Array | number[] };
const r1 = (v: number): number => Math.round(v * 10) / 10;
const proj = (d: D, p: V3): [number, number] => {
  const [x, y] = d.st.at(d.fig.sc.at(p));
  return [r1(x), r1(y)];
};

// H, from her standing list's first frame
const idle = paintMatronAt('idle', 0, TURN) as D;
const s0 = idle.fig.s;
const [hf, hl, hu] = s0.face as V3[];
const skullTop: V3 = [0, 1, 2].map((i) => s0.head[i] + hu[i] * MATRON_BODY.headR[2]) as V3;
const top = proj(idle, skullTop)[1];
let low = -1;
const W = idle.px.w;
for (let k = 0; k < idle.stuff.length; k++) if (idle.stuff[k] === idle.fig.mats.boot && idle.px.d[k * 4 + 3] > 0) low = Math.max(low, Math.floor(k / W));
const H = r1(low + 1 - top);
void hf; void hl;

// the points of every frame, and the frames painted as he saw them (straw man, smear and sparks in)
const weapon: [number, number][] = [];
const chest: [number, number][] = [];
for (let f = 0; f < TAP_LONG; f++) {
  const d = paintMatronAt('tap', f, TURN) as D;
  const ball = (d.fig.sc.prims as any[]).find((p) => p.piece === 'censer' && p.tag === 'body');
  weapon.push(proj(d, ball.c));
  chest.push(proj(d, d.fig.s.ribs));
  fs.writeFileSync(path.join(OUT, 'frames', `f${String(f).padStart(3, '0')}.png`), encodePng(d.px.w, d.px.h, d.px.d));
}
const hit = tapHit();
const contactD = paintMatronAt('tap', TAP_HIT, TURN, false) as D;
const target = proj(contactD, [hit.at[0] + hit.dir[0] * BALL_R, hit.at[1] + hit.dir[1] * BALL_R, hit.at[2] + hit.dir[2] * BALL_R]);

const dist = (a: number[], b: number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const contact = TAP_HIT;
let topF = 0;
for (let f = 0; f < contact; f++) if (dist(weapon[f], target) > dist(weapon[topF], target)) topF = f;
let followEnd = contact;
for (let f = contact + 1; f < TAP_LONG; f++) {
  if (dist(weapon[f], weapon[contact]) + 0.05 < dist(weapon[followEnd], weapon[contact])) break;
  followEnd = f;
}

const card = {
  move: "the Templar's censer swing (her tap), as filmed for the owner at eb99ae8d",
  class: 'QUICK',
  made: 'new',
  view: `facing due east: her painted side at turn ${TURN} (her facing goes to the right of the screen)`,
  points: 'from the sculpt: tools/heroes6_templar_force.ts',
  H,
  struckH: 35,
  gameHitFrame: TAP_HIT,
  beats: { start: 0, top: topF, contact, followEnd, end: TAP_LONG - 1 },
  endsOn: 'through',
  weapon,
  chest,
  target,
};
fs.writeFileSync(path.join(OUT, 'force.json'), JSON.stringify(card, null, 1) + '\n');
console.log(`H ${H} (feet ${low + 1}, skull ${top}); beats ${JSON.stringify(card.beats)}; target ${target}`);
for (let f = 0; f < TAP_LONG; f++) console.log(f, weapon[f].join(','), chest[f].join(','), r1(dist(weapon[f], target)));
