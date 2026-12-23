// THE DRUMMER'S BLOWS, their points for the force card from the sculpt's own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/drummer_force.ts && for f in docs/art/attacks/drummer/*/force.json; do node tools/force_card.mjs --body $f; done
import fs from 'node:fs';
import { BEAST_CANVAS, beast } from '../src/art/drummer_beast';
import { MOVES, posed } from '../src/art/drummer_moves';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
// (granted: what falls there is his body, not the foot)
const STAMP = { strikePath: 'what falls here is his body, not the foot: 0.72 of his height against a bar of 0.24; agreed by the main chat, 2026-12-23' };
const r2 = (v: number): number => Math.round(v * 100) / 100;
const HERO = 31, K = 2.05 / 2;
// (the blow; what strikes; how it ends)
// (the lift is a throw, a kind with no measure yet, as the standard's 2.3 has it: there is nobody the trunk itself lands on)
const BLOWS: readonly (readonly [string, 'club' | 'feet' | 'hold', 'buried' | 'through', string])[] = [['beat', 'club', 'buried', 'onto his own drum'], ['sweep', 'club', 'through', 'along the ground, across him'], ['slam', 'club', 'buried', 'straight down, stuck in the ice'], ['lift', 'hold', 'through', 'whom he holds, flung'], ['stamp', 'feet', 'buried', 'both forefeet'], ['smash', 'club', 'through', 'through his own drum'], ['pound', 'club', 'buried', 'both forefeet and the club on the ground']];
for (const [name, by, ends, what] of BLOWS) {
  const m = MOVES[name], hit = m.hit as number, weapon: number[][] = [], chest: number[][] = [];
  let target = [0, 0];
  for (let f = 0; f < m.frames; f++) {
    const b = beast(45, K, posed(name, f, name === 'pound' ? 3 : 2), BEAST_CANVAS, true), on = (p: V3): number[] => { const q = project(b.g.W(p), 'front'); return [r2(q[0]), r2(q[1])]; };
    const feet = m.pose(f).feet, mid: V3 = [(feet[0][0] + feet[1][0]) / 2, 0, (feet[0][2] + feet[1][2]) / 2];
    weapon.push(on(by === 'club' ? b.club : by === 'hold' ? b.hold : mid)); chest.push(on(b.chest));
    // (on the drum it is the skin it lands on; else the hero, dead ahead at its own reach, the nearest of his height)
    if (f === hit) { if (name === 'beat' || name === 'smash') target = on(b.drum); else { const w = by === 'club' ? b.club : by === 'hold' ? b.hold : mid, g = on([w[0], 0, 0]); target = [g[0], r2(Math.max(g[1] - HERO, Math.min(g[1], weapon[f][1])))]; } }
  }
  const dir = `docs/art/attacks/drummer/${name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the Drummer, ${name}: ${what}`, ...(name === 'lift' ? { class: 'NEW', kind: 'shot', whose: 'enemy' } : { class: 'BOSS' }), made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/drummer_force.ts', H: r2(114 * K), struckH: HERO, gameHitFrame: hit, beats: { start: 0, contact: hit, end: m.frames - 1 }, endsOn: ends, weapon, chest, target, ...(name === 'stamp' ? { exceptions: STAMP } : {}) }));
}
