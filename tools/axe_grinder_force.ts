// THE AXE GRINDER'S HEW, its points for the force card, from the sculpt's own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   npx tsx tools/axe_grinder_force.ts ; node tools/force_card.mjs --body docs/art/attacks/axe_grinder/hew/force.json
// (Roll strikes with the stone that has left him, Sparks with what flies off it: no part of his body lands, so neither has a card)
import fs from 'node:fs';
import { AG_SIZE, edgeOut } from '../src/art/axe_grinder';
import type { AgPose } from '../src/art/axe_grinder';
import { MOVES } from '../src/art/axe_grinder_moves';
import { add, lerp3, mul, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const r2 = (v: number): number => Math.round(v * 100) / 100, at = (p: V3): [number, number] => { const q = project(mul(p, AG_SIZE), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
const m = MOVES.hew, hit = m.hit as number, qs = Array.from({ length: m.frames + 1 }, (_, f) => m.pose(f));
/** The middle of the axe's edge; the middle of his chest: half way from the bottom of his ribs to the root of his neck. */
const edge = (q: AgPose): V3 => add(q.axe.eye, mul(q.axe.out, edgeOut(0))), chest = (q: AgPose): V3 => lerp3(q.ribs, q.neck, 0.5);
const weapon = qs.map((q) => at(edge(q))), land = edge(qs[hit]);
// (the struck one, a hero 31 high, stands where the edge comes down: the place of his middle line nearest to it)
const foot = at([land[0], 0, 0]), target: [number, number] = [foot[0], Math.min(foot[1], Math.max(foot[1] - 31, weapon[hit][1]))];
fs.mkdirSync('docs/art/attacks/axe_grinder/hew', { recursive: true });
fs.writeFileSync('docs/art/attacks/axe_grinder/hew/force.json', `${JSON.stringify({ move: 'the Axe Grinder: Hew, the chop straight down; its weapon the middle of the axe\'s edge', class: 'MONSTER', made: 'new', view: 'facing you, turned right (his side `front`)', points: 'from the sculpt: tools/axe_grinder_force.ts', H: r2((137 * AG_SIZE) / 2), struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: m.frames }, endsOn: 'buried', weapon, chest: qs.map((q) => at(chest(q))), target }, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]')}\n`);
