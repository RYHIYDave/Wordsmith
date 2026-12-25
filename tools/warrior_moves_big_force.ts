// THE WARRIOR'S NEW BLOWS WITH AXE AND HAMMER AND HIS BIG MOVES: the force cards' points, from the sculpt, as tools/warrior_moves_force.ts takes the sword's.
//   npx tsx tools/warrior_moves_big_force.ts     -> docs/art/attacks/warrior/<move>/force.json; then node tools/force_card.mjs --body <force.json ...>
import fs from 'node:fs';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import { stage } from '../src/art/skin';
import { BIG } from '../src/art/warrior_moves_anew_big';
import { BODY, GREAT_BLADE, add, mul, posed } from '../src/art/warrior_moves_anew_kit';
import type { BigMove } from '../src/art/warrior_moves_anew_kit';
import { onTake } from '../src/art/warrior_up_weapons';
import { wuPosed } from '../src/art/warrior_up_art';
import { WU_REAR3, WU_STRIKE3 } from '../src/art/warrior_up_moves';
import type { V3 } from '../src/art/skeleton';
import { execFileSync } from 'node:child_process';
import { AXE_CHOP, AXE_CLEAVE, AXE_CLEAVE2, AXE_THROW, axePosed } from '../src/art/warrior_up_axe_moves';
import type { AxeMove } from '../src/art/warrior_up_axe_moves';
import { HAMMER_QUAKE, HAMMER_SMASH, HAMMER_SMASH2 } from '../src/art/warrior_up_hammer_moves';
import { WU_THRUST3 } from '../src/art/warrior_up_moves';
const numbers = (f: string): unknown => { const t = execFileSync('node', ['tools/force_card.mjs', '--numbers', f], { encoding: 'utf8' }); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); };
/** today's move in its place, and how many pictures of it, and when it lands */
const LIVE: Record<string, [AxeMove | null, number, number]> = { axe1: [AXE_CLEAVE, 36, 10], axe2: [AXE_CLEAVE2, 27, 10], axe3: [AXE_CLEAVE2, 27, 10], hammer1: [HAMMER_SMASH, 38, 13], hammer2: [HAMMER_SMASH2, 38, 13], hammer3: [HAMMER_SMASH, 38, 13], quake: [HAMMER_QUAKE, 49, 19], chop: [AXE_CHOP, 42, 20], throw: [AXE_THROW, 20, 11], lunge: [null, 30, 3] };
void BODY;
const st = turnedStage(stage('front', WU_SPIN.side.ax), WU_SPIN.side.spin), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2((x - WU_SPIN.side.ax) / 2), r2((y - 132) / 2)]; };
const s0 = wuPosed(WU_REAR3, 0).s, top = at([s0.head[0], s0.head[1], s0.head[2] + WU_STRIKE3.build.headR[2]]);
const H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - top[1]), TILE = 32 / Math.SQRT2;
const A = BIG.axe, K = BIG.hammer, S = BIG.sword;
const seq = (...l: [BigMove, number, number][]): [BigMove, number][] => l.flatMap(([m, a, z]) => Array.from({ length: z - a + 1 }, (_, i): [BigMove, number] => [m, a + i]));
for (const [id, name, cls, frames, hit, tiles, ends, more] of [
  ['axe1', 'the Axe: Cleave one', 'QUICK', seq([A.tap1, 0, 42]), 10, 1.7, 'through', {}], ['axe2', 'the Axe: Cleave two', 'QUICK', seq([A.tap2, 0, 42]), 10, 1.7, 'through', {}], ['axe3', 'the Axe: Cleave three', 'QUICK', seq([A.tap3, 0, 32]), 10, 1.7, 'through', {}],
  ['hammer1', 'the Hammer: Smash one, up', 'HEAVY', seq([K.tap1, 0, 42]), 13, 1.6, 'through', {}], ['hammer2', 'the Hammer: Smash two, across', 'HEAVY', seq([K.tap2, 0, 42]), 13, 1.6, 'through', {}], ['hammer3', 'the Hammer: Smash three, down', 'HEAVY', seq([K.tap3, 0, 38]), 13, 1.6, 'buried', {}],
  ['quake', 'the Hammer: Earthquake', 'HEAVY', seq([K.hold, 0, 49]), 19, 1.6, 'buried', {}],
  ['chop', 'the Axe: Leaping Chop, full', 'HEAVY', seq([A.big_in, 0, 7], [A.big_go, 0, 12], [A.big_end, 1, 30]), 20, 1.6, 'buried', {}],
  ['throw', 'the Axe: the throw', 'NEW', seq([A.hold, 0, 20]), 11, 1.6, 'through', { kind: 'throw (its axe leaves the hand: up to then)', whose: 'hero' }],
  ['lunge', 'the Sword: Lunge, full', 'NEW', seq([S.big_in, 0, 9], [S.big_go, 0, 8], [S.big_end, 1, 26]), 11, 0, 'through', { kind: 'lunge (the game carries him five tiles besides)', whose: 'hero' }],
] as [string, string, string, [BigMove, number][], number, number, string, object][]) {
  const weapon: number[][] = [], chest: number[][] = [];
  let gone0 = 0;
  for (const [i, [m, f]] of frames.entries()) {
    // (the lunge IS his going: what the game carries him is told; and the thrown axe flies on, 6 tiles in half a second)
    if (id === 'lunge' && m === S.big_end && f === 1) gone0 = S.big_go.carried!(8);
    const go = id === 'lunge' ? gone0 + (m.carried?.(f) ?? 0) : 0, fly = id === 'throw' && i > hit ? (i - hit) * 15.7 : 0;
    const p = posed(m, f, true), up = m.lift?.(f) ?? 0, tip = p.placed ? onTake(p.placed, [28, 0, 0]) : add(p.s.handR, mul(p.s.point, 1.3 + GREAT_BLADE)), c = mul(add(p.s.ribs, p.s.neck), 0.5);
    const rel = id === 'throw' && i > hit ? onTake(posed(m, hit, true).placed!, [28, 0, 0]) : tip;
    weapon.push(at([rel[0] + go + fly, rel[1], rel[2] + up])); chest.push(at([c[0] + go, c[1], c[2] + up]));
  }
  const dir = `docs/art/attacks/warrior/${id}`; fs.mkdirSync(dir, { recursive: true });
  const [lm, ln, lh] = LIVE[id], lw: number[][] = [], lc: number[][] = [];
  for (let i = 0; i <= ln; i++) {
    const p = lm ? axePosed(lm, i / 30) : null, s = p ? p.s : wuPosed(WU_THRUST3, i / 30).s, up = lm?.arc && i / 30 > lm.arc.from && i / 30 < lm.arc.until ? lm.arc.high * 2 * (1 - (2 * (i / 30 - lm.arc.from) / (lm.arc.until - lm.arc.from) - 1) ** 2) : 0;
    const tip = p ? onTake(p.placed, [28, 0, 0]) : add(s.handR, mul(s.point, 1.3 + GREAT_BLADE)), c = mul(add(s.ribs, s.neck), 0.5);
    const go = id === 'lunge' ? (6 * 39.19 * Math.min(15, i)) / 15 : 0, rel = id === 'throw' && i > lh ? onTake(axePosed(lm!, lh / 30).placed, [28, 0, 0]) : tip, fly = id === 'throw' && i > lh ? (i - lh) * 15.7 : 0;
    lw.push(at([rel[0] + go + fly, rel[1], rel[2] + up])); lc.push(at([c[0] + go, c[1], c[2] + up]));
  }
  const base = { class: cls, view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/warrior_moves_big_force.ts', H, struckH: 35, endsOn: ends };
  fs.writeFileSync(`${dir}/live_force.json`, JSON.stringify({ move: `today's, in the place of ${name}`, ...base, made: 'new', gameHitFrame: lh, beats: { start: 0, contact: lh, end: ln }, weapon: lw, chest: lc, target: [r2(tiles * TILE), r2(Math.max(-35, Math.min(0, lw[lh][1])))], ...more }));
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ replaces: numbers(`${dir}/live_force.json`), move: name, class: cls, made: 'redrawn', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/warrior_moves_big_force.ts', H, struckH: 35, gameHitFrame: hit, beats: { start: 0, contact: hit, end: frames.length - 1 }, endsOn: ends, weapon, chest, target: [tiles ? r2(tiles * TILE) : weapon[hit][0], r2(Math.max(-35, Math.min(0, weapon[hit][1])))], ...more }));
}
