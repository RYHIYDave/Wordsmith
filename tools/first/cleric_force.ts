// THE CLERIC'S FORCE CARDS (docs/art/ATTACK_STANDARD.md 4.3, 4.4): the middle of the flail's head (of the shield in blow two) and the middle of her chest from the sculpt, seen as the game sees
// her facing due east, game px. Beside each new blow today's own, measured the same way (`replaces`).     npx tsx tools/first/cleric_force.ts    then node tools/force_card.mjs --body <file>
// @ts-ignore
import fs from 'node:fs';
// @ts-ignore
import { execFileSync } from 'node:child_process';
import { B, FR, HIT, MOVES, poseOf } from '../../src/art/first/cleric_moves';
import * as OLD from '../../src/art/heroes6/cleric_moves';
import { CLERIC as OLDB, paneAt } from '../../src/art/heroes6/cleric_anew';
import { CF_REST as REST } from '../../src/art/first/cleric_bones';
import { add, mul, solve } from '../../src/art/skeleton';
import type { Build, Posed, Skeleton, V3 } from '../../src/art/skeleton';
import { stage } from '../../src/art/skin';
import { WU_SPIN, turnedStage } from '../../src/art/warrior_up';
const st = turnedStage(stage('front', 0, 0, { w: 8, h: 8 }), WU_SPIN.side.spin), r2 = (v: number): number => Math.round(v * 100) / 100, at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const tall = (s: Skeleton, b: Build): number => r2(Math.max(...[s.heelL, s.heelR, s.toeL, s.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s.head[0], s.head[1], s.head[2] + b.headR[2]])[1]);
const chest = (s: Skeleton): V3 => mul(add(s.ribs, s.neck), 0.5), pick = (n: string): boolean => n !== 'tap2';
const NAMES: Record<string, string> = { tap1: 'the flail torn round her', tap2: 'her weight behind the shield', tap3: 'over and down, off her feet' };
for (const n of ['tap1', 'tap2', 'tap3']) {
  const dir = `docs/art/attacks/cleric_first/${n}`; fs.mkdirSync(dir, { recursive: true });
  const make = (file: string, H: number, frames: number, pt: (i: number) => { w: V3; c: V3 }, more: object): void => {
    const P = Array.from({ length: frames }, (_, i) => pt(i)), weapon = P.map((p) => at(p.w)), ch = P.map((p) => at(p.c));
    fs.writeFileSync(`${dir}/${file}`, JSON.stringify({ move: `the Cleric's ${NAMES[n]} (${n})`, class: pick(n) ? 'QUICK' : 'NEW', ...(pick(n) ? {} : { kind: 'thrust', whose: 'hero' }), view: 'facing the right of the screen, due east (her side `side`)', points: 'from the sculpt: tools/first/cleric_force.ts', H, struckH: 35, gameHitFrame: HIT, beats: { start: 0, contact: HIT, end: frames - 1 }, endsOn: 'through', weapon, chest: ch, target: weapon[HIT], ...more }));
  };
  const s0 = OLD.poseOf(OLD.MOVES.stand, 0).s, o = OLD.MOVES[n];
  make('live_force.json', tall(s0, OLDB), o.frames, (i) => { const p = OLD.poseOf(o, i * FR); return { w: pick(n) ? p.iron : paneAt(p).m, c: chest(p.s) }; }, { made: 'new' });
  const num = JSON.parse((execFileSync('node', ['tools/force_card.mjs', '--numbers', `${dir}/live_force.json`]) as { toString(): string }).toString().replace(/^[^{]*/, '')) as Record<string, number>;
  const m = MOVES[n];
  make('force.json', tall(solve(B, REST as Posed), B), m.frames, (i) => { const p = poseOf(m, i * FR); return { w: pick(n) ? p.iron : add(p.s.handL, [5, 0, 0]), c: chest(p.s) }; }, { made: 'redrawn', replaces: { strikePath: num.strikePath, strikePeak: num.strikePeak, bodyRange: num.bodyRange, windupPath: num.windupPath } });
}
