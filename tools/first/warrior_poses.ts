// THE POSES: a page a weapon, a row a move, five or six key poses from the front left and its strongest from behind; bare body and weapon, three dots to a dot; beside each its force card's last line.
//   npx tsx tools/first/warrior_poses.ts <out dir> <sword|axe|hammer>     then tools/first/warrior_poses.py lays the page
import fs from 'node:fs';
import { WF_CANVAS } from '../../src/art/warrior_first';
import { MAUL_OF_HIS, WAR_AXE } from '../../src/art/first/warrior_arms';
import { moreOf, morePicture } from '../../src/art/first/warrior_more';
import type { ArmKind } from '../../src/art/first/warrior_more';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

type Row = readonly [title: string, card: string | null, poses: readonly (readonly [string, number])[], behind: readonly [string, number]];
const ROWS: Record<string, readonly Row[]> = {
  sword: [
    ['WHIRLWIND (hold)', null, [['hold_in', 2], ['hold_on', 0], ['hold_on', 4], ['hold_on', 8], ['hold_end', 6], ['hold_end', 13]], ['hold_on', 11]],
    ['LUNGE (swipe and hold)', 'sword_swipe', [['big_in', 5], ['big_1', 0], ['big_3', 8], ['big_go', 2], ['big_end', 12]], ['big_go', 2]],
  ],
  hammer: [
    ['TAP ONE', 'hammer_tap1', [['tap1', 4], ['tap1', 8], ['tap1', 11], ['tap1', 12], ['tap1', 13], ['tap1', 17]], ['tap1', 11]], ['TAP TWO', 'hammer_tap2', [['tap2', 4], ['tap2', 7], ['tap2', 11], ['tap2', 12], ['tap2', 13], ['tap2', 21]], ['tap2', 15]],
    ['TAP THREE', 'hammer_tap3', [['tap3', 4], ['tap3', 8], ['tap3', 11], ['tap3', 12], ['tap3', 13]], ['tap3', 11]], ['EARTHQUAKE (hold)', 'hammer_hold', [['hold', 3], ['hold', 9], ['hold', 15], ['hold', 17], ['hold', 19], ['hold', 37]], ['hold', 9]],
    ['BULL RUSH (swipe and hold)', null, [['big_in', 5], ['big_on', 2], ['big_on', 6], ['big_on_l', 10], ['big_end', 4], ['big_end', 12]], ['big_on', 2]],
  ],
  axe: [
    ['TAP ONE', 'axe_tap1', [['tap1', 3], ['tap1', 6], ['tap1', 8], ['tap1', 9], ['tap1', 10], ['tap1', 12]], ['tap1', 9]], ['TAP TWO', 'axe_tap2', [['tap2', 5], ['tap2', 8], ['tap2', 9], ['tap2', 10], ['tap2', 12], ['tap2', 16]], ['tap2', 9]],
    ['TAP THREE, thrown and caught', 'axe_tap3', [['tap3', 3], ['tap3', 8], ['tap3', 9], ['tap3', 10], ['tap3', 12], ['tap3', 21]], ['tap3', 9]], ['AXE THROW (hold)', 'axe_hold', [['hold', 6], ['hold', 9], ['hold', 11], ['hold', 13], ['hold_on', 0], ['hold_end', 1]], ['hold', 11]],
    ['AXE CYCLONE (swipe and hold)', 'axe_swipe', [['big_in', 6], ['big_3', 4], ['big_go', 2], ['big_go', 4], ['big_go', 7], ['big_end', 4]], ['big_go', 4]],
  ],
};
const [out, kind] = process.argv.slice(2), arm = kind === 'axe' ? WAR_AXE : kind === 'hammer' ? MAUL_OF_HIS : null, { w, h } = WF_CANVAS, page: unknown[] = [];
fs.mkdirSync(out, { recursive: true });
ROWS[kind].forEach(([title, card, poses, behind], r) => {
  const cells = [...poses.map((p) => [p, 'front'] as const), [behind, 'away'] as const].map(([[name, f], side], c) => {
    const file = `${kind}_${r}_${c}.png`;
    fs.writeFileSync(`${out}/${file}`, encodePng(w, h, Buffer.from(morePicture(moreOf(kind as ArmKind, name), side, f, arm, { over: false }).d)));
    return file;
  });
  const said = card ? (fs.readFileSync(`docs/art/attacks/warrior_first/${card}/CARD.txt`, 'utf8').split('\n').find((l) => l.startsWith('FORCE CARD, THE BODY ALONE: the')) ?? '').replace(/^.*?large, \w+: /, 'force card, the body alone: ') : kind === 'sword' ? 'no card: a spin has no one strike; its blade goes half his height a picture' : 'no card: a run';
  page.push({ title, said, cells });
});
fs.writeFileSync(`${out}/${kind}.json`, JSON.stringify({ rows: page, ay: WF_CANVAS.ay }));
