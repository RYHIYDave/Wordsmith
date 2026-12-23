// THE WARRIOR MOVES ANEW: the force cards' points, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4), as tools/force_points.ts took the measures':
// the blade's point and the middle of his chest through the game's own view of him facing due east, game px, (0, 0) the floor under him at the first
// frame. The step the game gives every tap alike is left out (WM_BARE), as it was for the measures.
//   npx tsx tools/warrior_moves_force.ts     -> docs/art/attacks/warrior/<move>/force.json and live_force.json; then node tools/force_card.mjs --body <force.json>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { wuPosed } from '../src/art/warrior_up_art';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import { WU_REAR3, WU_SLASH3, WU_STRIKE3, WU_WHIRL3 } from '../src/art/warrior_up_moves';
import { WM_BARE, WM_WHIRL1 } from '../src/art/warrior_moves_anew';
import { GREAT_BLADE } from '../src/art/moves3';
import type { Move3 } from '../src/art/moves3';
import { stage } from '../src/art/skin';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const st = turnedStage(stage('front', WU_SPIN.side.ax), WU_SPIN.side.spin), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2((x - WU_SPIN.side.ax) / 2), r2((y - 132) / 2)]; };
const s0 = wuPosed(WU_REAR3, 0).s, top = at([s0.head[0], s0.head[1], s0.head[2] + WU_STRIKE3.build.headR[2]]);
const H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - top[1]);
const TILE = 32 / Math.SQRT2;
function points(m: Move3, name: string, cls: string, made: string, contact: number, tiles: number, endsOn: string, more: object = {}): object {
  const n = Math.round(m.motion.keys[m.motion.keys.length - 1].at * 30) + 1, weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < n; i++) {
    const { s } = wuPosed(m, i === n - 1 && m.motion.loop !== undefined ? i / 30 - 1e-4 : i / 30);
    weapon.push(at(add(s.handR, mul(s.point, 1.3 + GREAT_BLADE))));
    chest.push(at(mul(add(s.ribs, s.neck), 0.5)));
  }
  return { move: name, class: cls, made, view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/warrior_moves_force.ts', H, struckH: 35, gameHitFrame: contact, beats: { start: 0, contact, end: n - 1 }, endsOn, weapon, chest, target: [r2(tiles * TILE), r2(Math.max(-35, Math.min(0, weapon[contact][1])))], ...more };
}
const numbers = (f: string): Record<string, unknown> => { const t = execFileSync('node', ['tools/force_card.mjs', '--numbers', f], { encoding: 'utf8' }); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); };
for (const [id, m, name, cls, live, was, hit, tiles, ends, wasEnds] of [
  ['cut1', WM_BARE.one, "the Warrior's Strike, cut one", 'QUICK', WU_STRIKE3, "today's first swing", 10, 1.7, 'through', 'through'],
  ['cut2', WM_BARE.two, "the Warrior's Strike, cut two", 'QUICK', WU_SLASH3, "today's second swing", 10, 1.7, 'through', 'through'],
  ['cut3', WM_BARE.three, "the Warrior's Strike, cut three", 'QUICK', WU_SLASH3, "today's second swing", 10, 1.7, 'buried', 'through'],
  ['whirl', WM_WHIRL1, "the Warrior's Whirl", 'HEAVY', WU_WHIRL3, "today's Whirl", 6, 2, 'through', 'through'],
] as const) {
  const dir = `docs/art/attacks/warrior/${id}`;
  fs.mkdirSync(dir, { recursive: true });
  const lf = `${dir}/live_force.json`, f = `${dir}/force.json`;
  fs.writeFileSync(lf, JSON.stringify(points(live, was, cls, 'new', hit, tiles, wasEnds)));
  fs.writeFileSync(f, JSON.stringify(points(m, name, cls, 'redrawn', hit, tiles, ends, { replaces: numbers(lf), ...(id === 'whirl' ? { exceptions: { windupToStrike: "the game's blow stays at 0.2 s, so four pictures of wind-up and two of strike; given by the main chat, 23 Dec 2026, on the poses" } } : {}) })));
}
