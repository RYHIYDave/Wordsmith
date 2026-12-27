// THE MAGE'S THREE CASTS: the force cards' points, from her bones (docs/art/ATTACK_STANDARD.md 4.3, 4.4): where the middle of her staff's crystal and of her chest is, seen
// facing due east, picture dots, (0, 0) the floor under her at the first picture. `replaces`: the card's own numbers of today's three waves (tools/mage_moves_force.ts).
//   npx tsx tools/first/mage_force.ts <out dir> [<dir of today's cards>]; then node tools/force_card.mjs --body <out>/tap1.json ...
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { MAGE_BUILD, STAND, jointsAt } from '../../src/art/first/mage_bones';
import { HIT, NEXT, TAPS, mageAt } from '../../src/art/first/mage_moves';
import { SPIN, see } from '../../src/art/first/mage_bare';
import { add, lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const [out, was] = process.argv.slice(2), r2 = (v: number): number => Math.round(v * 100) / 100, at = (p: V3): [number, number] => { const [x, y] = see(p, SPIN.side); return [r2(x), r2(y)]; };
const s0 = jointsAt(STAND, 0), H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at(add(s0.head, [0, 0, MAGE_BUILD.headR[2]]))[1]);
mkdirSync(out, { recursive: true });
TAPS.forEach((m, k) => {
  const weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i <= NEXT; i++) { const { s, staff } = mageAt(m, i / 30); weapon.push(at(staff.crystal)); chest.push(at(lerp3(s.ribs, s.neck, 0.5))); }
  const live = was ? `${was}/wave${k + 1}.json` : '', o = live && existsSync(live) ? execFileSync('node', ['tools/force_card.mjs', '--numbers', live], { encoding: 'utf8' }) : '';
  const fx = { burst: 172, hold: 0.066, kick: k === 2 ? 2.4 : 2.2, rocked: 8, flash: true };
  writeFileSync(`${out}/tap${k + 1}.json`, JSON.stringify({ move: `the Mage's cast ${k + 1} of three, drawn anew`, class: 'CAST', made: o ? 'redrawn' : 'new', view: 'facing the right of the screen, due east', points: 'from the sculpt: tools/first/mage_force.ts', H, struckH: 70, gameHitFrame: HIT, beats: { start: 0, contact: HIT, end: NEXT }, endsOn: 'through', weapon, chest, target: weapon[HIT], fx, ...(o ? { replaces: JSON.parse(o.slice(o.indexOf('{'), o.lastIndexOf('}') + 1)) } : {}) }));
});
console.log('H', H);
// WHERE A LIMB IS ASKED FOR MORE THAN IT IS LONG (a foot that hangs off the floor, a hand that is not where it was put): each picture where it is out by more than a dot
for (const m of TAPS) for (let i = 0; i <= Math.round(m.long * 30); i++) {
  const { q, s } = mageAt(m, i / 30), B = MAGE_BUILD, off: string[] = [];
  const foot = (a: V3, x: number, y: number, z: number, n: string): void => { const d = Math.hypot(a[0] - x, a[1] - y, a[2] - B.ankle - z); if (d > 1) off.push(`${n} ${r2(d)}`); };
  foot(s.ankleL, q.lfx, B.stance + q.lfy, q.lfz, 'left foot'); foot(s.ankleR, q.rfx, -B.stance + q.rfy, q.rfz, 'right foot');
  for (const [n, p] of [['left toe', s.toeL], ['right toe', s.toeR], ['left heel', s.heelL], ['right heel', s.heelR]] as [string, V3][]) if (p[2] < -0.8) off.push(`${n} under the floor ${r2(p[2])}`);
  if (off.length) console.log(m.name, i, off.join(', '));
}
