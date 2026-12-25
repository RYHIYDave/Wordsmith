// THE CLERIC'S FORCE CARDS: the points of her blows from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4): the middle of the ball (of the shield in swing two) and the middle
// of her chest through the game's own view of her facing due east, game px, (0, 0) the floor under her at the first picture. The game gives her no step in a tap: none
// is in the pictures' anchor either.     npx tsx tools/heroes6_cleric_force.ts   -> docs/audit/2026-12-24/heroes6/cleric/nun/force/<move>/force.json; then node tools/force_card.mjs --body <file>
// @ts-ignore
import fs from 'node:fs';
import { FR, HIT, MOVES, poseOf } from '../src/art/heroes6/cleric_moves';
import type { Move } from '../src/art/heroes6/cleric_moves';
import { CLERIC, paneAt } from '../src/art/heroes6/cleric_anew';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
const st = turnedStage(stage('front', 0, 0, { w: 8, h: 8 }), WU_SPIN.side.spin), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = poseOf(MOVES.stand, 0).s, top = at([s0.head[0], s0.head[1], s0.head[2] + CLERIC.headR[2]]);
const H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - top[1]);
function card(id: string, m: Move, name: string, cls: string, contact: number, endsOn: string, start = 0, more: object = {}, lead: Move | null = null, point: (p: ReturnType<typeof poseOf>) => V3 = (p) => p.iron): void {
  const n = m.frames, weapon: number[][] = [], chest: number[][] = [];
  if (lead) for (let i = 0; i < lead.frames; i++) { const p = poseOf(lead, i * FR); weapon.push(at(point(p))); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  const d = lead ? lead.frames : 0;
  for (let i = 0; i < n; i++) { const p = poseOf(m, i * FR); weapon.push(at(point(p))); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  const w = weapon[d + contact], target = [w[0], w[1]];
  fs.mkdirSync(`docs/audit/2026-12-24/heroes6/cleric/nun/force/${id}`, { recursive: true });
  fs.writeFileSync(`docs/audit/2026-12-24/heroes6/cleric/nun/force/${id}/force.json`, JSON.stringify({ move: name, class: cls, made: 'new', view: 'facing the right of the screen, due east (her side `side`)', points: 'from the sculpt: tools/heroes6_cleric_force.ts', H, struckH: 35, gameHitFrame: d + contact, beats: { start, contact: d + contact, end: d + n - 1 }, endsOn, weapon, chest, target, ...more }));
}
card('tap1', MOVES.tap1, "the Cleric's flail, swing one", 'QUICK', HIT, 'through');
card('tap2', MOVES.tap2, "the Cleric's shield, shoved", 'NEW', HIT, 'through', 0, { kind: 'thrust', whose: 'hero' }, null, (p) => paneAt(p).m);
card('tap3', MOVES.tap3, "the Cleric's flail, swing three", 'QUICK', HIT, 'through');
card('judgement', MOVES.big_go, "the Cleric's Judgement, let go", 'HEAVY', MOVES.big_go.hit as number, 'buried', 0, {}, null);
