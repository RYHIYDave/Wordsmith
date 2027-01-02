// HER FORCE CARDS (docs/art/ATTACK_STANDARD.md), from her own bones, due east: npx tsx tools/first/raven_force.ts; writes docs/art/attacks/necromancer/<move>/force.json and tells how far her joints go a picture.
import { mkdirSync, writeFileSync } from 'node:fs';
import { viewOf } from '../../src/art/skin';
import { dot, len, sub } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';
import { VIEW } from '../../src/art/first/raven';
import { MOVES, TILE, boneAt } from '../../src/art/first/raven_moves';
const R = viewOf(VIEW.side).rows, at = (p: V3): number[] => [dot(R[0], p), dot(R[1], p)].map((v) => Math.round(v * 10) / 10), H = 84;
/** dots a picture the scythe flies */
const FLIES = (14 * TILE) / 30;
const REACH = 86, TARGET = at([REACH, 0, 30]);
const card = (m: string, more: object): object => { const M = MOVES[m], all = Array.from({ length: M.frames }, (_, i) => boneAt(m, i)); return { move: `The Raven Queen, ${m}`, class: 'QUICK', made: 'new', view: 'due east (side)', points: 'from the sculpt: tools/first/raven_force.ts', H, struckH: 44, gameHitFrame: M.hit, beats: { start: 0, contact: M.hit, end: M.frames - 1 }, endsOn: 'through', weapon: all.map((s) => at(s.s.tip)), chest: all.map((s) => at(s.chest)), target: TARGET, fx: {}, ...more }; };
for (const m of ['tap1', 'tap2', 'tap3']) { mkdirSync(`docs/art/attacks/necromancer/${m}`, { recursive: true }); writeFileSync(`docs/art/attacks/necromancer/${m}/force.json`, JSON.stringify(card(m, {}))); }
// THE HARVEST'S THROW: a hold move, so held to the bar of a HEAVY blow up to the picture the scythe leaves her hands; (the one struck stands as far off as her blade reaches as it goes, 2.6 tiles); from there on it is where the game's own flies (out over the floor before her, heroes/necromancer.gd)
{ const c = card('big_go', { class: 'HEAVY', target: at([2.6 * TILE, 0, 30]) }) as { weapon: number[][] }, hit = MOVES.big_go.hit!, s = boneAt('big_go', hit).s.tip; for (let i = hit + 1; i < c.weapon.length; i++) c.weapon[i] = at([s[0] + FLIES * (i - hit), s[1], s[2]]); mkdirSync('docs/art/attacks/necromancer/harvest', { recursive: true }); writeFileSync('docs/art/attacks/necromancer/harvest/force.json', JSON.stringify(c)); }
// HOW FAR HER JOINTS GO FROM ONE PICTURE TO THE NEXT (a sixth of her height outside the blow: 14 dots), within each move and over each join
const J = (m: string, i: number): Record<string, V3> => { const s = boneAt(m, i); return { hip: s.hip, neck: s.neck, head: s.head, elbowL: s.L.el, elbowR: s.R.el, handL: s.L.w, handR: s.R.w, hem: s.hem }; };
const far = (a: Record<string, V3>, b: Record<string, V3>): [string, number] => Object.keys(a).map((k): [string, number] => [k, len(sub(a[k], b[k]))]).sort((x, y) => y[1] - x[1])[0];
for (const [m, M] of Object.entries(MOVES)) {
  const blow = /^in\d/.test(m) ? [M.frames - 2, 99] : M.hit === undefined ? [99, 99] : [M.hit - 2, M.hit + 2]; let worst: [string, number, number] = ['', 0, 0];
  for (let i = 1; i < M.frames + (M.loop ? 1 : 0); i++) { if (i > blow[0] && i <= blow[1]) continue; const [k, d] = far(J(m, i - 1), J(m, i % M.frames)); if (d > worst[1]) worst = [k, d, i]; }
  const miss = Math.max(...Array.from({ length: M.frames }, (_, i) => boneAt(m, i).miss)), low = Math.min(...Array.from({ length: M.frames }, (_, i) => { const s = boneAt(m, i); return M.thrown && i >= M.thrown[0] && i < M.thrown[1] ? 9 : Math.min(...s.s.blade.map((p) => p[2]), s.s.butt[2]); }));
  console.log(`${m.padEnd(10)} ${worst[1] > 14 ? 'FAR ' : 'ok  '} ${worst[0]} ${worst[1].toFixed(1)} at ${worst[2]}${miss > 0.5 ? `; a hand misses by ${miss.toFixed(1)}` : ''}${low < 0 ? `; the scythe goes ${(-low).toFixed(1)} under the floor` : ''}`);
}
for (const [a, i, b, j] of [['stand', 0, 'tap1', 0], ['tap1', 22, 'tap2', 0], ['tap1', 17, 'tap2', 0], ['tap2', 21, 'tap3', 0], ['tap2', 16, 'tap3', 0], ['tap1', 58, 'stand', 0], ['tap2', 57, 'stand', 0], ['tap3', 53, 'stand', 0], ['tap1', 20, 'tap2', 0], ['tap1', 21, 'tap2', 0], ['tap2', 20, 'tap3', 0], ['tap2', 18, 'tap3', 0], ['tap3', 26, 'in1', 0], ['tap3', 22, 'in1', 0], ['run', 0, 'tap1', 0], ['run', 8, 'tap1', 0], ['tap1', 22, 'raise1', 0], ['tap2', 22, 'raise2', 0], ['tap3', 25, 'raise3', 0], ['tap3', 30, 'in1', 0], ['big_in', 13, 'big_1', 0], ['big_3', 0, 'big_go', 0], ['big_go', 19, 'big_wait', 0], ['big_wait', 0, 'big_end', 0], ['roll', 13, 'run', 0], ['stand', 0, 'run', 0]] as const) { const [k, d] = far(J(a, i), J(b, j)); console.log(`join ${a} ${i} to ${b} ${j}: ${k} ${d.toFixed(1)}`); }
