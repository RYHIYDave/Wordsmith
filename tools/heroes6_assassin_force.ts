// THE ASSASSIN'S BLOWS ON THE FORCE CARD (docs/art/ATTACK_STANDARD.md 4.3), as tools/warrior_moves_force.ts takes the Warrior's: the point of the striking
// blade and the middle of his chest, seen facing due east, game px, (0, 0) the floor under him. A stab is a kind with no bar yet (`NEW`).
//   npx tsx tools/heroes6_assassin_force.ts      -> docs/audit/2026-12-24/heroes6/assassin/force/<move>.json; then node tools/force_card.mjs --body <it>
import { mkdirSync, writeFileSync } from 'node:fs';
import { AS_BODY, AS_CANVAS, AS_SPIN } from '../src/art/heroes6/assassin';
import { MOVES, STAND, posed } from '../src/art/heroes6/assassin_moves';
import { stage } from '../src/art/skin';
import { add, heading, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { turnedStage } from '../src/art/warrior_up';
const st = turnedStage(stage('front', AS_CANVAS.ax, AS_CANVAS.ay, AS_CANVAS), AS_SPIN.side), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2((x - AS_CANVAS.ax) / 2), r2((y - AS_CANVAS.ay) / 2)]; };
const s0 = posed(STAND, 0).s, H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s0.head[0], s0.head[1], s0.head[2] + AS_BODY.headR[2] * 1.3])[1]);
const dir = 'docs/audit/2026-12-24/heroes6/assassin/force', TILE = 32 / Math.SQRT2;
mkdirSync(dir, { recursive: true });
for (const [id, name, hand, tiles] of [['tap1', 'stab one, from above', 'r', 1.35], ['tap2', 'stab two, across', 'l', 1.3], ['tap3', 'stab three, both', 'r', 1.5], ['hold_end', 'the last one', 'r', 0.95]] as const) {
  const m = MOVES[id], weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < m.frames; i++) {
    const { s, q } = posed(m, i / 30);
    weapon.push(at(hand === 'r' ? add(s.handR, mul(heading(q.wAz, q.wEl), 20.5)) : add(s.handL, mul(heading(q.pAz, q.pEl), 20.5))));
    chest.push(at(mul(add(s.ribs, s.neck), 0.5)));
  }
  const hit = m.hit as number, t = [r2(tiles * TILE), r2(-H * 0.45)];
  writeFileSync(`${dir}/${id}.json`, JSON.stringify({ move: `the Assassin's ${name}`, class: 'NEW', kind: 'thrust', whose: 'hero', made: 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/heroes6_assassin_force.ts', H, struckH: 35, gameHitFrame: hit, beats: { start: 0, contact: hit, end: m.frames - 1 }, endsOn: 'through', target: t, weapon, chest }));
}
