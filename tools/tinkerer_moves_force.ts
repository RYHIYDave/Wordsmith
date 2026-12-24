// THE TINKERER'S NEW BLOWS, MEASURED for tools/force_card.mjs: her left fist (what she throws from) or, where she points him on, the end of that arm; in SALVO the
// rack's middle, which the kick throws; and the middle of her chest: picture by picture, facing the right of the screen, from her own joints.
//   node --import tsx tools/tinkerer_moves_force.ts <dir>      -> <dir>/<move>.json; then: node tools/force_card.mjs --body <dir>/<move>.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { MORE_TURN } from '../src/art/sides_more';
import { add, lerp3, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { FR, MOVES, leftOf, podFrame, stateAt } from '../src/art/tinkerer_moves_anew';
import { spun } from '../src/art/warrior_up';
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const at = (p: V3): [number, number] => { const [x, y] = project(spun(p, MORE_TURN.side), 'front'); return [Math.round(x * 100) / 100, Math.round(y * 100) / 100]; };
const stand = stateAt(MOVES.tap1, 0).s, H = at([0, 0, 0])[1] - at(add(stand.head, [0, 0, 5]))[1];
for (const [name, hit] of [['tap1', 7], ['tap2', 7], ['tap3', 7], ['hold', 8]] as const) {
  const m = MOVES[name], weapon: [number, number][] = [], chest: [number, number][] = [];
  for (let i = 0; i < m.n; i++) { const { s } = stateAt(m, i * FR); weapon.push(at(leftOf(s))); chest.push(at(lerp3(s.ribs, s.neck, 0.5))); }
  const w = weapon[hit];
  writeFileSync(`${dir}/${name}.json`, JSON.stringify({ move: `The Tinkerer, ${name}`, class: 'NEW', kind: 'thrown thing', whose: 'hero', made: 'new', view: 'facing the right of the screen (her side `side`)', points: 'from the bones: tools/tinkerer_moves_force.ts', H, struckH: 62, gameHitFrame: hit, beats: { start: 0, contact: hit, end: m.n - 1 }, endsOn: 'through', weapon, chest, target: [w[0] + 120, w[1]], exceptions: { contactReach: 'a thrown thing is on its target when it bursts, not when the hand opens; agreed by the main chat, 24 Dec 2026' }, fx: { smear: 0, burst: 0, hold: 0, kick: 0, rocked: 0, flash: false } }));
}
// (the same four numbers of today's toss and whistle, to stand beside)
void podFrame;
