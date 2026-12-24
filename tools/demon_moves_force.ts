// THE DEMON'S FORCE CARDS (docs/art/ATTACK_STANDARD.md 4.3, 4.4): the points out of his own sculpture, seen facing due east, in game px (two of the picture's dots).
//   npx tsx tools/demon_moves_force.ts      -> docs/audit/2026-12-24/heroes6/demon/force/<move>.json, and live_<move>.json of today's; then node tools/force_card.mjs --body <it>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { DEMON_MOVES_ANEW } from '../src/art/demon_moves_anew';
import { MORE_TURN } from '../src/art/sides_more';
import { stage } from '../src/art/skin';
import { add, mul, solve } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { DEMON_UP, WOLF_B } from '../src/dev/demon_new';
import { shadowMoves } from '../src/dev/shadow_moves';
import type { ShadowMove } from '../src/dev/shadow_moves';
import { tipsAt } from './demon_moves_check';
const dir = 'docs/audit/2026-12-24/heroes6/demon/force';
fs.mkdirSync(dir, { recursive: true });
const A = (MORE_TURN.side * Math.PI) / 180, st = stage('front', 0, 0), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at([p[0] * Math.cos(A) - p[1] * Math.sin(A), p[0] * Math.sin(A) + p[1] * Math.cos(A), p[2]]); return [r2(x / 2), r2(y / 2)]; };
const s0 = solve(WOLF_B, DEMON_UP as never), H = r2(-at([0, 0, s0.head[2] + 13])[1]);
const middle = (ps: readonly V3[]): V3 => mul(ps.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / ps.length);
// (his rake reaches 3.5 tiles: godot/scripts/heroes/demon.gd `dmrake`)
const TILES = 32 / Math.sqrt(2 / 3), old = shadowMoves();
const made: [string, ShadowMove, number, number, 'L' | 'R' | 'both', number, string, string, number][] = [
  // id, the move, pictures, the blow's, the claw, where the struck one stands (his own measure), class, ends, READY
  ['live_tap1', old[2], 32, 14, 'L', TILES * 3.5, 'QUICK', 'through', 0], ['live_tap2', old[3], 32, 14, 'R', TILES * 3.5, 'QUICK', 'through', 0], ['live_hold', old[21], 49, 24, 'R', 60, 'HEAVY', 'through', 0],
  ['tap1', DEMON_MOVES_ANEW.tap1, 32, 14, 'L', TILES * 3.5, 'QUICK', 'through', 0], ['tap2', DEMON_MOVES_ANEW.tap2, 32, 14, 'R', TILES * 3.5, 'QUICK', 'through', 0], ['tap3', DEMON_MOVES_ANEW.tap3, 32, 14, 'L', TILES * 3.5, 'QUICK', 'through', 0],
  ['hold', DEMON_MOVES_ANEW.hold, 48, 24, 'R', 60, 'HEAVY', 'through', 0],
];
for (const [id, m, n, hit, claw, far, cls, ends, start] of made) {
  const weapon: number[][] = [], chest: number[][] = [];
  for (let f = 0; f < n; f++) { const p = tipsAt(m, f / 30); weapon.push(at(middle(claw === 'both' ? [...p.L, ...p.R] : p[claw]))); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  // (the one he strikes stands dead ahead where the claw is at the blow, or as near it as the middle line of a man 35 tall comes)
  const foot = at([far, 0, 0]), w = weapon[hit], target = [foot[0], r2(Math.max(foot[1] - 35, Math.min(foot[1], w[1])))];
  const live = id.startsWith('live'), of = live ? {} : JSON.parse(execFileSync('node', ['tools/force_card.mjs', '--numbers', `${dir}/live_${id === 'hold' ? 'hold' : id === 'tap2' ? 'tap2' : 'tap1'}.json`]).toString().replace(/^[^{]*/, '').replace(/[^}]*$/, '')) as Record<string, number>;
  const got = (of as { numbers?: Record<string, number> }).numbers ?? of;
  fs.writeFileSync(`${dir}/${id}.json`, JSON.stringify({ move: `the Demon's ${id}`, class: cls, made: live ? 'new' : 'redrawn', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/demon_moves_force.ts (the middle of the claw\'s four talon points; his chest)', H, struckH: 35, gameHitFrame: hit, beats: { start, contact: hit, end: n - 1 }, endsOn: ends, weapon, chest, target,
    ...(live ? {} : { replaces: Object.fromEntries(['strikePath', 'strikePeak', 'bodyRange', 'windupPath'].map((k) => [k, got[k]])) }), ...(id === 'hold' ? { exceptions: { contactReach: 'it strikes a ring and no single one, so the weapon cannot be asked to be on a target; the main chat\'s ruling, 24 Dec 2026' } } : {}), notes: { reach: 'the rakes: a man 35 tall dead ahead at 3.5 tiles; Damning strikes everyone in his ring, not what his claw touches: the row `on the target` says nothing of it, today or anew' } }));
}
for (const [id] of made) { const j = JSON.parse(fs.readFileSync(`${dir}/${id}.json`, 'utf8')) as { weapon: number[][] }; if (process.argv[2]) console.log(id, j.weapon.map((w, i) => (i ? (Math.hypot(w[0] - j.weapon[i - 1][0], w[1] - j.weapon[i - 1][1]) / H).toFixed(2) : '')).join(' ')); }
console.log(`H ${H}; ${made.length} cards`);
