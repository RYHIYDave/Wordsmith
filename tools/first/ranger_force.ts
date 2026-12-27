// THE RANGER DRAWN LARGE, HIS SHOTS MEASURED for tools/force_card.mjs, beside today's three, both from their own joints, facing the right of the screen (as tools/ranger_moves_force.ts: a
// bow's blow is the string let go; the point is the hand that lets it go, the contact the picture in which the arrow leaves).
//   npx tsx tools/first/ranger_force.ts <dir>     -> <dir>/now_tap1.json ..., new_tap1.json ...; and a line of each beside the other
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { RF_BODY } from '../../src/art/first/ranger_bones';
import { HIT, LONG, SHOTS, posedAt } from '../../src/art/first/ranger_moves';
import { RF_TOWN } from '../../src/art/first/ranger_stand';
import { RM_MOVES } from '../../src/art/ranger_moves_anew';
import { ruPosed } from '../../src/art/ranger_up_art';
import { RU_MOVES } from '../../src/art/ranger_up_moves';
import { add, lerp3, project, solve } from '../../src/art/skeleton';
import type { Posed, Skeleton, V3 } from '../../src/art/skeleton';
import { WU_SPIN, spun } from '../../src/art/warrior_up';
const dir = process.argv[2] ?? 'docs/audit/2026-12-26/heroes-first/ranger/blows/force';
mkdirSync(dir, { recursive: true });
const at = (p: V3): [number, number] => { const [x, y] = project(spun(p, WU_SPIN.side.spin), 'front'); return [Math.round(x * 100) / 100, Math.round(y * 100) / 100]; };
const tall = (s: Skeleton, up: number): number => at([0, 0, 0])[1] - at(add(s.head, [0, 0, up]))[1];
const HN = tall(solve(RF_BODY, RF_TOWN as Posed), RF_BODY.headR[2]), HO = tall(ruPosed(RU_MOVES.rtown, 0).s, 4.8);
const one = (id: string, name: string, s: Skeleton[], H: number): Record<string, number> => {
  const weapon = s.map((k) => at(k.handR)), chest = s.map((k) => at(lerp3(k.ribs, k.neck, 0.5))), f = `${dir}/${id}.json`;
  writeFileSync(f, JSON.stringify({ move: name, class: 'NEW', kind: 'shot', whose: 'hero', made: 'new', view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/first/ranger_force.ts (the hand that lets the string go)', H, struckH: 62, gameHitFrame: HIT, beats: { start: 0, contact: HIT, end: s.length - 1 }, endsOn: 'through', weapon, chest, target: weapon[HIT] }));
  const got = JSON.parse(execFileSync('node', ['tools/force_card.mjs', '--numbers', f]).toString()) as { numbers?: Record<string, number> } & Record<string, number>;
  return got.numbers ?? got;
};
for (const n of ['tap1', 'tap2', 'tap3']) {
  const was = one(`now_${n}`, `The Ranger's ${n} of today`, Array.from({ length: 29 }, (_, i) => ruPosed(RM_MOVES[n], i / 30).s), HO), is = one(`new_${n}`, `The Ranger drawn large, ${n}`, Array.from({ length: LONG + 1 }, (_, i) => solve(RF_BODY, posedAt(SHOTS[n], i))), HN);
  console.log(n, ['windupPath', 'strikePath', 'strikePeak', 'bodyRange'].map((k) => `${k} ${was[k]?.toFixed?.(2)} -> ${is[k]?.toFixed?.(2)}`).join('   '));
}
if (process.env.STEPS) for (const n of ['tap1', 'tap2', 'tap3']) { const w = Array.from({ length: LONG + 1 }, (_, i) => at(solve(RF_BODY, posedAt(SHOTS[n], i)).handR)); console.log(n, w.map((p, i) => (i ? (Math.hypot(p[0] - w[i - 1][0], p[1] - w[i - 1][1]) / HN).toFixed(2) : '')).slice(1, 24).join(' ')); }
