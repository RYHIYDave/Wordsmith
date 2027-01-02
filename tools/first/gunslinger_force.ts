// THE GUNSLINGER'S SHOTS ON THE FORCE CARD (docs/art/ATTACK_STANDARD.md 4.3, 4.4), from the sculpt: the mouth of the wand that shoots and the middle of his chest, facing due east.
// A shot is a NEW kind: what is judged is its timing; its sizes set the bar.        npx tsx tools/first/gunslinger_force.ts      writes docs/art/attacks/gunslinger_first/
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { gfCam } from '../../src/art/first/gunslinger';
import { GF_BODY as B, GF_CANVAS as C, wandsOf } from '../../src/art/first/gunslinger_bones';
import { STANCE, aimed } from '../../src/art/first/gunslinger_arms';
import { GF_MOVES } from '../../src/art/first/gunslinger_moves';
import type { GfMove } from '../../src/art/first/gunslinger_moves';
import { lerp3, solve } from '../../src/art/skeleton';
import type { Posed, V3 } from '../../src/art/skeleton';
const cam = gfCam('side'), r2 = (v: number): number => Math.round(v * 100) / 100, at = (p: V3): [number, number] => { const [x, y] = cam.at(p); return [r2(x - C.ax), r2(y - C.ay)]; };
const s0 = solve(B, aimed(STANCE) as Posed), H = r2(-at([s0.head[0], s0.head[1], s0.head[2] + B.headR[2]])[1] + Math.max(...[s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1]))), dir = 'docs/art/attacks/gunslinger_first', said: string[] = [];
fs.mkdirSync(dir, { recursive: true });
const TILE = 64 / Math.SQRT2;
for (const id of ['tap1', 'tap2', 'tap3', 'tap4', 'tap5', 'tap6'] as const) {
  const m: GfMove = GF_MOVES[id], hand = m.shots![0].hand === 'l' ? 'l' : 'r', weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < m.n; i++) { const q = m.pose(i / 30), s = solve(B, q as Posed); weapon.push(at(wandsOf(s, q)[hand].mouth)); chest.push(at(lerp3(s.ribs, s.neck, 0.5))); }
  const f = `${dir}/${id}.json`, c = m.hit!;
  fs.writeFileSync(f, JSON.stringify({ move: `Quickdraw, shot ${id.slice(3)}`, class: 'NEW', kind: 'shot', whose: 'hero', made: 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/first/gunslinger_force.ts', H, struckH: 70, gameHitFrame: c, beats: { start: 0, contact: c, end: m.n - 1 }, endsOn: 'through', weapon, chest, target: [r2(6 * TILE), weapon[c][1]] }));
  let t = ''; try { t = execFileSync('node', ['tools/force_card.mjs', '--body', f], { encoding: 'utf8' }); } catch (e) { t = `${(e as { stdout: string }).stdout}`; }
  said.push(t); const L = t.trim().split('\n'); console.log(id, '|', L.filter((l) => /FAIL/.test(l)).join(' / ') || 'no row fails', '|', L[L.length - 1]);
}
fs.writeFileSync(`${dir}/CARD_BODY.txt`, said.join('\n'));
