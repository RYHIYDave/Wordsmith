// THE FORCE OF HIS NEW FIGHT'S BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side; the game carries him as act3/prince_fight.gd does:
//   npx tsx tools/prince_fight_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/<blow>.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { BLADE, bonesAt } from '../src/art/prince_anew_moves';
import { PF_K, PF_MOVES } from '../src/art/prince_fight';
import { TILE3 } from '../src/art/new_mobs3';
import { add, mul, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const view = 'turn45', xy = (p: V3): number[] => { const q = project(p, view as never); return [q[0], q[1]].map((n) => +n.toFixed(2)); };
/** How far the game has carried him by `t`, his own lengths (a lunge of three tiles). */
const T = TILE3 / PF_K, part = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
const gone = (t: number): number => T * (1.1 * part(t, 0.2, 0.42) + 1.2 * part(t, 0.62, 0.98) + 3.0 * part(t, 1.5, 1.6) + 1.35 * (1 - (1 - part(t, 1.6, 1.85)) ** 2));
for (const [name, list, t0, hit, t1, move] of [['cut', 'three', 0, 0.4, 0.667, "the Prince's first step: the cut"], ['turn', 'three', 0.4333, 0.9667, 1.2667, "the Prince's second step: the turn"], ['lunge', 'three', 1.04, 1.6, 1.9, "the Prince's third: the lunge"]] as const) {
  const m = PF_MOVES[list], F = Math.round((t1 - t0) * 30), H = Math.round((hit - t0) * 30), at = Array.from({ length: F + 1 }, (_, i) => t0 + i / 30), x0 = list === 'three' ? gone(t0) : 0;
  const fr = at.map((t) => ({ s: bonesAt(m, t), x: list === 'three' ? gone(t) - x0 : 0 })), sh = (p: V3, x: number): V3 => [p[0] + x, p[1], p[2]];
  const weapon = fr.map(({ s, x }) => sh(add(s.handR, mul(s.point, 3 + BLADE)), x));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({ move, class: 'BOSS', made: 'new', replaces: {}, view, points: 'from the sculpt: tools/prince_fight_force.ts', H: +(fr[0].s.head[2] + 9).toFixed(2), struckH: 58, gameHitFrame: H, beats: { start: 0, contact: H, end: F }, endsOn: 'through', target: xy(weapon[H]), weapon: weapon.map(xy), chest: fr.map(({ s, x }) => xy(sh(s.neck, x))) }));
}
