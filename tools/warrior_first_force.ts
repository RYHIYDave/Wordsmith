// THE WARRIOR DRAWN LARGE: the force cards' points, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4), as tools/warrior_moves_force.ts took those of
// the three cuts he has now: the blade's point and the middle of his chest, seen facing due east, game px (half a dot), (0, 0) the floor under him at the
// first picture. The step the rules give every tap alike is left out (WF_BARE). What each replaces is that cut's own card, by the same tool.
//   npx tsx tools/warrior_first_force.ts     -> docs/art/attacks/warrior-first/<move>/force.json and live_force.json; then node tools/force_card.mjs --body <force.json>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { WF_BODY, sideCam, swordOf } from '../src/art/warrior_first';
import { WF_BARE, WF_MOVES, WF_REACH, HIT, skeletonAt } from '../src/art/warrior_first_moves';
import { add, mul } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import { WM_BARE } from '../src/art/warrior_moves_anew';
import { WU_REAR3, WU_STRIKE3 } from '../src/art/warrior_up_moves';
import { wuPosed } from '../src/art/warrior_up_art';
import { GREAT_BLADE } from '../src/art/moves3';
import { stage } from '../src/art/skin';

const r2 = (v: number): number => Math.round(v * 100) / 100, TILE = 32 / Math.SQRT2;
// --- him, large
const cam = sideCam('side'), at = (p: V3): [number, number] => { const [x, y] = cam.at(p); return [r2((x - cam.ax) / 2), r2((y - cam.ay) / 2)]; };
const s0 = skeletonAt(WF_MOVES.stand, 0), top = at(add(s0.head, [0, 0, WF_BODY.headR[2]]));
const H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - top[1]);
const of = (n: number, get: (f: number) => Skeleton, tip: (s: Skeleton) => V3, see: (p: V3) => [number, number]): { weapon: number[][]; chest: number[][] } => {
  const weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < n; i++) { const s = get(i); weapon.push(see(tip(s))); chest.push(see(mul(add(s.ribs, s.neck), 0.5))); }
  return { weapon, chest };
};
const card = (p: { weapon: number[][]; chest: number[][] }, name: string, made: string, h: number, reach: number, ends: string, more: object = {}): object => ({
  move: name, class: 'QUICK', made, view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/warrior_first_force.ts', H: h, struckH: 35, gameHitFrame: HIT,
  beats: { start: 0, contact: HIT, end: p.weapon.length - 1 }, endsOn: ends, ...p, target: [r2(reach * TILE), r2(Math.max(-35, Math.min(0, p.weapon[HIT][1])))], ...more,
});
// --- him as he is now, the same way
const st = turnedStage(stage('front', WU_SPIN.side.ax), WU_SPIN.side.spin), was = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2((x - WU_SPIN.side.ax) / 2), r2((y - 132) / 2)]; };
const w0 = wuPosed(WU_REAR3, 0).s, wasH = r2(Math.max(...[w0.heelL, w0.heelR, w0.toeL, w0.toeR].map((p) => was([p[0], p[1], 0])[1])) - was([w0.head[0], w0.head[1], w0.head[2] + WU_STRIKE3.build.headR[2]])[1]);
const numbers = (f: string): Record<string, unknown> => { const t = execFileSync('node', ['tools/force_card.mjs', '--numbers', f], { encoding: 'utf8' }); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); };
for (const [id, name, keys, live, ends, liveEnds, reach] of [
  ['cut1', "the Warrior's Strike, blow one, the mow", WF_BARE.cut1, WM_BARE.one, 'through', 'through', WF_REACH[0]],
  ['cut2', "the Warrior's Strike, blow two, the backhand", WF_BARE.cut2, WM_BARE.two, 'through', 'through', WF_REACH[1]],
  ['cut3', "the Warrior's Strike, blow three, the cleaver", WF_BARE.cut3, WM_BARE.three, 'through', 'buried', WF_REACH[2]],
] as const) {
  const dir = `docs/art/attacks/warrior-first/${id}`, lf = `${dir}/live_force.json`, f = `${dir}/force.json`;
  fs.mkdirSync(dir, { recursive: true });
  const ln = Math.round(live.motion.keys[live.motion.keys.length - 1].at * 30) + 1, n = Math.round(keys[keys.length - 1].at * 30) + 1;
  fs.writeFileSync(lf, JSON.stringify(card(of(ln, (i) => wuPosed(live, i / 30).s, (s) => add(s.handR, mul(s.point, 1.3 + GREAT_BLADE)), was), `as it is now: ${name}`, 'new', wasH, 1.7, liveEnds)));
  fs.writeFileSync(f, JSON.stringify(card(of(n, (i) => skeletonAt({ keys }, i), (s) => swordOf(s).tip, at), name, 'redrawn', H, reach, ends, { replaces: numbers(lf), fx: { smear: 0, burst: 0, hold: 0.067, kick: 0, rocked: 4, flash: true } })));
}
console.log(`H ${H} (now ${wasH}) game px`);
