// THE POSES: a row a move, its key poses from the front left and the strongest from behind, bare of effects, three dots to a dot; beside each its force card's last line.
//   npx tsx tools/first/gladiator_poses.ts <dir>     then tools/first/gladiator_poses.py lays the pages
import fs from 'node:fs';
import { GF_CANVAS } from '../../src/art/first/gladiator_bones';
import { MOVES } from '../../src/art/first/gladiator_moves';
import { him } from './gladiator_him';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
type Row = readonly [title: string, card: string, poses: string, behind: string];
const PAGES: Record<string, readonly Row[]> = {
  shield_1: [['THRUST one: the stab', 'tap1', 'tap1:0,4,5,7,13', 'tap1:5'], ['two: the slash', 'tap2', 'tap2:4,6,7,8,9,18', 'tap2:8'], ['three: the shield in the face', 'tap3', 'tap3:2,4,5,7,16', 'tap3:5'], ['four: the long lunge', 'tap4', 'tap4:3,7,8,18', 'tap4:8']],
  shield_2: [['SHOWSTOPPER', 'hold', 'hold:4,5,7,9,12,21', 'hold:5'], ['DISCUS', 'swipe', 'big_1:0 big_3:0 big_go:5,7 stand_bare:0', 'big_3:0'], ['and the catch, without looking', '', 'big_end:3,4,6,11,15', 'big_end:4']],
  two_1: [['TWO SWORDS, THRUST one: the stab', 'two_tap1', 'two_tap1:0,4,5,13', 'two_tap1:5'], ['two: the left one', 'two_tap2', 'two_tap2:3,6,7,8,10', 'two_tap2:8'], ['three: round, and both', 'two_tap3', 'two_tap3:2,6,7,8,10', 'two_tap3:8'], ['four: both driven in', 'two_tap4', 'two_tap4:4,7,8,18', 'two_tap4:8']],
  two_2: [['SHOWSTOPPER with two', 'two_hold', 'two_hold:10,16,23,33,35,46', 'two_hold:12'], ['ENCORE: the marks, gone, a cut', '', 'two_big_3:0 two_big_go:4 two_cut_a:3,5', 'two_cut_a:3'], ['the other cut, both at once, and the pose', '', 'two_cut_b:3 two_cut_c:3,5 two_big_end:3,17', 'two_big_end:17']],
};
const dir = process.argv[2], out: Record<string, unknown> = {};
fs.mkdirSync(dir, { recursive: true });
const list = (s: string): [string, number][] => s.split(' ').flatMap((q) => { const [m, f] = q.split(':'); return f.split(',').map((i): [string, number] => [m, Number(i)]); });
for (const [page, rows] of Object.entries(PAGES)) out[page] = rows.map(([title, card, poses, behind], r) => {
  const cells = [...list(poses).map((p) => [p, 'frontL'] as const), ...list(behind).map((p) => [p, 'away'] as const)].map(([[m, f], side], c) => { const file = `${page}_${r}_${c}.png`; fs.writeFileSync(`${dir}/${file}`, encodePng(GF_CANVAS.w, GF_CANVAS.h, Buffer.from(him(MOVES[m], f, side).px.d))); return file; });
  const said = card ? (fs.readFileSync(`docs/art/attacks/gladiator_first/${card}/CARD.txt`, 'utf8').split('\n').find((l) => l.startsWith('FORCE CARD, THE BODY ALONE: the')) ?? '').replace(/^.*?large, \w+: /, 'force card, the body alone: ') : '';
  return { title, said, cells };
});
fs.writeFileSync(`${dir}/pages.json`, JSON.stringify(out));
