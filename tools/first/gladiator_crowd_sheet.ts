// THE ONE SHEET, in three leaves: the crowd's three weapons eight times enlarged; the catch, the net, the trident, the chain with sword and shield and with two swords, six pictures each; both his combos as they flow.
//   npx tsx tools/first/gladiator_crowd_sheet.ts <dir>     then tools/first/gladiator_crowd_sheet.py lays it
import fs from 'node:fs';
import { paintGladiator } from '../../src/art/first/gladiator';
import { groupOf } from '../../src/art/first/gladiator';
import { things } from '../../src/art/first/gladiator_arena';
import type { Thing } from '../../src/art/first/gladiator_arena';
import { Form, camera, norm, paint } from '../../src/art/first/gladiator_paint';
import type { V3 } from '../../src/art/first/gladiator_paint';
import { REST, gfRest } from './gladiator_him';
import { crowdHim } from './gladiator_him';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const dir = process.argv[2], C = { w: 620, h: 420, ax: 330, ay: 270 }; fs.mkdirSync(dir, { recursive: true });
type Group = readonly [title: string, card: string, pics: string];
const LEAVES: readonly { times: number; top?: number; rows: readonly (readonly Group[])[] }[] = [
  { times: 2, rows: [[['THE CATCH, sword and shield: the trident', '', 'catch_trident:5,8,11,13,15,20']], [['THE CATCH, two swords: the net; the chain', '', 'two_catch_net:5,8,13,18 two_catch_chain:8,11,14']], [['THE NET, sword and shield', '', 'hold_net:7,10,13,17,19,22']], [['THE NET, two swords', '', 'two_hold_net:5,9,12,15,18,20']]] },
  { times: 2, top: 140, rows: [[['THE TRIDENT, sword and shield', 'hold_trident', 'hold_trident:4,8,12,14,17,30']], [['THE TRIDENT, two swords', 'two_hold_trident', 'two_hold_trident:6,10,13,14,22,27']], [['THE CHAIN, sword and shield', 'hold_chain', 'hold_chain:5,10,13,15,19,28']], [['THE CHAIN, two swords', 'two_hold_chain', 'two_hold_chain:7,13,15,17,26,36']]] },
  { times: 3, rows: [[['HIS COMBO, sword and shield: the stab, the slash', 'tap1 tap2', 'chain:4,8!,15,23,31,37,38!']], [['the shield in the face, the lunge', 'tap3 tap4', 'chain:46,58,68!,77,88,98!']], [['HIS COMBO, two swords: the right, the left', 'two_tap1 two_tap2', 'two_chain:4,8!,14,20,23,24!']], [['both through, both driven in', 'two_tap3 two_tap4', 'two_chain:29,35,39,40!,48,56!']]] },
];
const save = (file: string, w: number, h: number, d: Uint8ClampedArray): string => { fs.writeFileSync(`${dir}/${file}`, encodePng(w, h, Buffer.from(d))); return file; };
const out = LEAVES.map((leaf, v) => ({ ...leaf, rows: leaf.rows.map((row, r) => row.map(([title, card, pics], g) => ({ title,
  said: card.split(' ').filter(Boolean).map((c) => { const l = fs.readFileSync(`docs/art/attacks/gladiator_crowd/${c}/CARD.txt`, 'utf8').split('\n').find((q) => q.startsWith('FORCE CARD, THE BODY ALONE: the')) ?? ''; return l.replace(/^.*arms him, [a-z_0-9]+: /, '').replace(/; at the line.*$/, ''); }),
  cells: pics.split(' ').flatMap((q) => { const [m, f] = q.split(':'); return f.split(',').map((i, n) => ({ file: save(`${v}_${r}_${g}_${m}_${n}.png`, C.w, C.h, crowdHim(m, parseInt(i), 'frontL', undefined, C).px.d), hit: i.endsWith('!') })); }) }))) }));
// --- the weapons by themselves, and his sword beside them
const alone = (name: string, all: Thing[], spin = -90): string => { const f = new Form(), cam = camera(spin, 150, 130, 300, 200); things(f, all, cam.eye); return save(`${name}.png`, 300, 200, paint(f, cam, { rim: '#123f58', group: groupOf }).px.d); };
const weapons = {
  trident: alone('w_trident', [{ what: 'trident', at: [0, 0, 40], way: norm([0.62, -0.78, 0.12]), flat: norm([0.3, 0.2, 0.9]) }]),
  chain: alone('w_chain', [{ what: 'chain', line: Array.from({ length: 60 }, (_, i): V3 => { const u = i / 59; return [u * 46 - 23, -(u * 30 - 15), 44 - 9 * Math.sin(u * Math.PI)]; }) }]),
  net: alone('w_net', [{ what: 'net', cords: 8, of: (r, a): V3 => [Math.cos(a) * r * 29, Math.sin(a) * r * 29, 34 - 10 * r * r + 1.6 * Math.sin(a * 5) * r * r] }]),
  sword: save('w_sword.png', C.w, C.h, paintGladiator(gfRest(REST), 'frontL', { no: ['body', 'shield'], canvas: C }).drawn.px.d),
};
fs.writeFileSync(`${dir}/sheet.json`, JSON.stringify({ leaves: out, weapons, floor: C.ay }));
