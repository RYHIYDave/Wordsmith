// THE RANGER'S BLOWS, MEASURED for tools/force_card.mjs from his own joints, facing the right of the screen. A bow's blow is the string let go: the point is the hand
// that lets it go (ATTACK_STANDARD.md 4.4: "the casting hand"), and the contact the picture in which the arrow leaves. `was_`: today's own, the same way.
//   node --import tsx tools/ranger_moves_force.ts <dir>     -> <dir>/<move>.json; then node tools/force_card.mjs --body <dir>/*.json
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { RM_HIT, RM_MOVES, RM_VOLLEY_HIT, longOf } from '../src/art/ranger_moves_anew';
import { ruPosed } from '../src/art/ranger_up_art';
import { RU_MOVES } from '../src/art/ranger_up_moves';
import { add, lerp3, project } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
import { WU_SPIN, spun } from '../src/art/warrior_up';
declare const process: { argv: string[] };
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const at = (p: V3): [number, number] => { const [x, y] = project(spun(p, WU_SPIN.side.spin), 'front'); return [Math.round(x * 100) / 100, Math.round(y * 100) / 100]; };
const stand = ruPosed(RU_MOVES.rtown, 0).s, H = at([0, 0, 0])[1] - at(add(stand.head, [0, 0, 4.8]))[1];
const all = (n: string, from = 0, to = longOf(n) - 1): Skeleton[] => Array.from({ length: to - from + 1 }, (_, i) => ruPosed(RM_MOVES[n], (from + i) / 30).s);
const was = (n: string): Skeleton[] => Array.from({ length: Math.round(RU_MOVES[n].motion.keys[RU_MOVES[n].motion.keys.length - 1].at * 30) + 1 }, (_, i) => ruPosed(RU_MOVES[n], i / 30).s);
const one = (id: string, name: string, s: Skeleton[], hit: number, made: string): void => {
  const weapon = s.map((k) => at(k.handR)), chest = s.map((k) => at(lerp3(k.ribs, k.neck, 0.5)));
  writeFileSync(`${dir}/${id}.json`, JSON.stringify({ move: name, class: 'NEW', kind: 'shot', whose: 'hero', made, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/ranger_moves_force.ts (the hand that lets the string go)', H, struckH: 62, gameHitFrame: hit, beats: { start: 0, contact: hit, end: s.length - 1 }, endsOn: 'through', weapon, chest, target: [weapon[hit][0] + 150, weapon[hit][1]] }));
};
one('tap1', 'The Ranger, shot one', all('tap1'), RM_HIT, 'new'); one('tap2', 'The Ranger, shot two', all('tap2'), RM_HIT, 'new'); one('tap3', 'The Ranger, shot three', all('tap3'), RM_HIT, 'new');
one('hold', 'The Ranger, the Volley', all('hold'), RM_VOLLEY_HIT, 'new');
const draw = [...all('big_in'), ...all('big_3')];
one('big', 'The Ranger, the Power Draw let go', [...draw, ...all('big_go'), ...all('big_end', 1)], draw.length, 'new');
one('was_shot', "The Ranger's shot of today", was('shot'), 10, 'new'); one('was_volley', "The Ranger's Volley of today", was('volley'), 12, 'new');
