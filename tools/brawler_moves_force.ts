// THE BRAWLER'S NEW BLOWS: the force cards' points, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3), as tools/warrior_moves_force.ts takes the Warrior's: the knuckles, the
// toe or the heel, and the middle of his chest, through the game's own view of him facing due east (his side `side`), game px; where the game carries him is left out.
//   npx tsx tools/brawler_moves_force.ts   -> docs/audit/2026-12-24/heroes6/brawler/force/<move>.json (and today's of the same name: _today); then node tools/force_card.mjs --body <those>
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { execFileSync } from 'node:child_process';
import { NEW_MOVES } from '../src/art/brawler_moves_anew';
import type { NewMotion } from '../src/art/brawler_moves_anew';
import { freeAt } from '../src/art/brawler_moves_anew_look';
import { tipped } from '../src/art/brawler_moves_anew_tip';
import { VET_STAND, motionById, spinAt } from '../src/dev/veteran_moves';
import { stage } from '../src/art/skin';
import { add, mul, norm, sub } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
const st = stage('front', 0, 0), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3, deg: number): [number, number] => { const a = (deg * Math.PI) / 180, [x, y] = st.at([p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]]); return [r2(x / 2), r2(y / 2)]; };
type Tip = 'handL' | 'handR' | 'toeL' | 'toeR' | 'heelR';
/** The point that strikes: a fist's knuckles stand past its wrist. */
const point = (s: Skeleton, j: Tip): V3 => (j === 'handL' || j === 'handR' ? add(s[j], mul(norm(sub(s[j], j === 'handL' ? s.elbowL : s.elbowR)), j === 'handL' ? 4 : 6)) : s[j]);
const s0 = freeAt(VET_STAND, 0).s, H = r2(at([s0.head[0], s0.head[1], 0], 45)[1] - at([s0.head[0], s0.head[1], s0.head[2] + 5], 45)[1]), dir = 'docs/audit/2026-12-24/heroes6/brawler/force';
mkdirSync(dir, { recursive: true });
function points(m: NewMotion, name: string, j: Tip, hit: number, ends: string, made: string): Record<string, unknown> {
  const weapon: number[][] = [], chest: number[][] = [];
  for (let f = 0; f <= m.long; f++) { const s = freeAt(m, f).s, t = m.tip?.(f), a = 45 + spinAt(m, f); weapon.push(at(tipped(t, point(s, j)), a)); chest.push(at(tipped(t, mul(add(s.ribs, s.neck), 0.5)), a)); }
  const w = weapon[hit];
  return { move: name, class: 'NEW', kind: 'thrust', whose: 'hero', made, view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/brawler_moves_force.ts', H, struckH: 35, gameHitFrame: hit, beats: { start: 0, contact: hit, end: m.long }, endsOn: ends, weapon, chest, target: [r2(w[0] + 4), r2(Math.max(-35, Math.min(0, w[1])))] };
}
for (const [id, tip, was, ends] of [['jab', 'handL', 'handL', 'through'], ['cross', 'handR', 'handR', 'through'], ['hook', 'handL', 'handL', 'through'], ['uppercut', 'handR', 'handR', 'through'], ['roundkick', 'toeL', 'toeL', 'through'], ['push', 'toeR', 'heelR', 'through'], ['spinkick', 'heelR', 'toeR', 'buried'], ['big_end', 'handR', null, 'through']] as const) {
  const m = NEW_MOVES[id], hit = id === 'big_end' ? 11 : m.strikes[0].at, f = `${dir}/${id}.json`;
  let extra: Record<string, unknown> = {};
  if (was) {
    const o = motionById(id), l = `${dir}/${id}_today.json`;
    writeFileSync(l, JSON.stringify(points(o, `today's ${id}`, was, hit, ends, 'new')));
    const t = execFileSync('node', ['tools/force_card.mjs', '--numbers', l], { encoding: 'utf8' }) as string;
    extra = { replaces: JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)) };
  }
  writeFileSync(f, JSON.stringify({ ...points(m, `the Brawler's new ${id}`, tip, hit, ends, was ? 'redrawn' : 'new'), ...extra }));
}
void readFileSync;
