// HIS TWO BLOWS, their points for the force card, from his own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/golem_right_force.ts && node tools/force_card.mjs --body docs/art/attacks/golem_right/*/force.json
import fs from 'node:fs';
import { SIZE, moved, took } from '../src/art/golem_right';
import { POSES } from '../src/art/golem_right_poses';
import { mix3, mul, shot } from '../src/art/mountain_solid';
import type { Pose, V3 } from '../src/art/mountain_solid';
const r2 = (v: number): number => Math.round(v * 100) / 100, pt = (p: V3): [number, number] => { const q = shot(mul(p, SIZE), 0); return [r2(q[0] / 2), r2(q[1] / 2)]; };
// (his fists where they strike; the middle of his breast; both where they are when he stands: REST)
const fists = (q: Pose): V3 => { const at = moved(q); if ((q.gr ?? 0) > 0.5) return mix3(took(at('gripL'), [0, 0, 0]), took(at('gripR'), [0, 0, 0]), 0.5); if ((q.fi ?? 0) > 0.25) return mix3(took(at('fistL'), [2, 0, 8]), took(at('fistR'), [2, 0, 8]), 0.5); return mix3(took(at('handL'), [30, 34, 8]), took(at('handR'), [27, -36, 8]), 0.5); }, breast = (q: Pose): V3 => took(moved(q)('chest'), [5, 0, 52]);
const old = JSON.parse(fs.readFileSync('docs/art/attacks/mountain_two/golem_hammer/force.json', 'utf8')) as Record<string, unknown>;
console.log('the old card holds', Object.keys(old).join(' '));
for (const [name, what, hit, from, to, ends, pose] of [['hammer', 'both fists; its weapon the fists together', 29, 0, 40, 'buried', POSES.slam], ['boulder', 'the boulder bowled; its weapon the hands that throw it', 48, 20, 60, 'through', POSES.roll]] as const) {
  const o = JSON.parse(fs.readFileSync(`docs/art/attacks/mountain_two/golem_${name}/force.json`, 'utf8')) as Record<string, unknown>, F = Array.from({ length: to - from + 1 }, (_, i) => pose(from + i)), dir = `docs/art/attacks/golem_right/${name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ ...o, move: `the quarry golem done right: ${what}`, points: 'from his joints: tools/golem_right_force.ts', H: r2((86 * SIZE) / 2), gameHitFrame: hit - from, ends, weapon: F.map((q) => pt(fists(q))), chest: F.map((q) => pt(breast(q))) }) + '\n');
}
