// THE SNOW'S FIVE OTHERS, their blows' points for the force card from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/snowfolk_force.ts && node tools/force_card.mjs --body docs/art/attacks/snow/{half,xbow,wall,high,engine_throw,engine_sweep}/force.json
import fs from 'node:fs';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { DROP_HIT, FOLK, SLAM_HIT, SWEEP_HIT, THROW_HIT } from '../src/art/snowfolk_moves';
import type { Folk } from '../src/art/snowfolk_moves';
import { POINTS } from '../src/art/snow_light';
POINTS.only = true;
const r2 = (v: number): number => Math.round(v * 100) / 100;
/** (kind, its list, the frame the game's blow falls on, buried or through; how high it stands, game pixels, its weapon not counted, as the men
 *  are measured: the wall to its shields' tops, the horse to its poll, the engine to its axle; what comes after it, and whose way the body's is) */
const JOBS = [
  ['half', 'half', 'shove', 24, 'through', 40, 'slide', 'chest'], ['wall', 'wall', 'slam', SLAM_HIT, 'buried', 36, '', 'chest'], ['high', 'high', 'drop', DROP_HIT, 'buried', 72, '', 'chest'],
  ['engine_throw', 'engine', 'throw', THROW_HIT, 'through', 76, '', 'chest'], ['engine_sweep', 'engine', 'sweep', SWEEP_HIT, 'through', 76, '', 'butt'],
] as const;
const only = process.argv[2];
for (const [name, k, list, hit, ends, H, then, body] of JOBS) {
  if (only && !name.startsWith(only)) continue;
  const F = FOLK[k] as unknown as Folk<{ turn?: number }>, m = F.moves[list], after = then ? F.moves[then] : null;
  const weapon: number[][] = [], chest: number[][] = [], n = m.frames + (after ? 14 : 0);
  let foot = [0, 0];
  for (let f = 0; f < n; f++) {
    const s = F.draw(45, f < m.frames ? m.pose(f) : after!.pose(f - m.frames)), on = (p: V3): number[] => { const q = project(s.g.W(p), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
    weapon.push(on(s.tip)); chest.push(on(s[body] as V3));
    if (f === hit) foot = on([s.tip[0], s.tip[1], 0]);
  }
  const dir = `docs/art/attacks/snow/${name}`, w = weapon[hit];
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the snow's ${name}: ${list}`, class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/snowfolk_force.ts', H, struckH: 31, gameHitFrame: hit,
    beats: { start: 0, contact: hit, end: n - 1 }, endsOn: ends, weapon, chest, // (the catapult's own arm strikes nobody: its mark is where it lets its shot go)
    target: name === 'engine_throw' ? w : [foot[0], r2(Math.max(foot[1] - 31, Math.min(foot[1], w[1])))] }));
}
