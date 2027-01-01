// THE MAGE'S CASTS: the force cards' points, from her bones (docs/art/ATTACK_STANDARD.md 4.3, 4.4): where the middle of her staff's crystal (Nova: its butt, which is what strikes) and of her chest is,
// seen facing due east, picture dots, (0, 0) the floor under her at the first picture. `replaces`: the card's own numbers of today's (tools/mage_moves_force.ts <dir>).
//   npx tsx tools/first/mage_force.ts <out dir> [<dir of today's cards>]      writes <out>/<move>.json and CARD_BODY.txt, prints each card's last line and what fails
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { MAGE_BUILD, STAND, jointsAt } from '../../src/art/first/mage_bones';
import { BEAM_ON, CASTS as MOVES, NEXT, mageAt } from '../../src/art/first/mage_moves';
import { SPIN, see } from '../../src/art/first/mage_bare';
import { add, lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const [out, was] = process.argv.slice(2), r2 = (v: number): number => Math.round(v * 100) / 100, at = (p: V3): [number, number] => { const [x, y] = see(p, SPIN.side); return [r2(x), r2(y)]; };
const s0 = jointsAt(STAND, 0), H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at(add(s0.head, [0, 0, MAGE_BUILD.headR[2]]))[1]);
mkdirSync(out, { recursive: true });
/** move, its class, its last picture, what it takes the place of. */
const CARDS: [string, string, number, string, object?][] = [['tap1', 'CAST', NEXT, 'wave1'], ['tap2', 'CAST', NEXT, 'wave2'], ['tap3', 'CAST', NEXT, 'wave3'], ['nova', 'HEAVY', 20, 'nova'], ['orb', 'CAST', 20, 'orb'], ['ball', 'CAST', NEXT, 'ball'], ['spear', 'CAST', 15, 'spear']];
const card = (a: string[]): string => { try { return execFileSync('node', ['tools/force_card.mjs', ...a], { encoding: 'utf8' }); } catch (e) { return `${(e as { stdout: string }).stdout}`; } };
let all = '';
for (const [name, cls, end, live, more] of CARDS) {
  const m = MOVES[name], hit = m.hit as number, weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i <= end; i++) { const { s, staff } = mageAt(m, i / 30); weapon.push(at(name === 'nova' ? staff.foot : staff.crystal)); chest.push(at(lerp3(s.ribs, s.neck, 0.5))); }
  const lf = was && live ? `${was}/${live}.json` : '', o = lf && existsSync(lf) ? card(['--numbers', lf]) : '';
  // (as godot/scripts/first/mage.gd how_met has it: her times stay, so nothing holds but at Nova, and only the third sweep and Nova push the picture; Nova's trail read off the film)
  const fx = { ...(name === 'nova' ? { smear: 120 } : {}), burst: name === 'nova' ? 240 : 172, hold: name === 'nova' ? 0.1 : 0, kick: name === 'nova' ? 3.6 : name === 'tap3' ? 3 : 0, rocked: 8, flash: true }, f = `${out}/${name}.json`;
  writeFileSync(f, JSON.stringify({ move: `the Mage's ${name}, drawn anew`, class: cls, made: o ? 'redrawn' : 'new', view: 'facing the right of the screen, due east', points: 'from the sculpt: tools/first/mage_force.ts', H, struckH: 70, gameHitFrame: hit, beats: { start: 0, contact: hit, end }, endsOn: name === 'nova' ? 'buried' : 'through', weapon, chest, target: weapon[hit], fx, ...(o ? { replaces: JSON.parse(o.slice(o.indexOf('{'), o.lastIndexOf('}') + 1)) } : {}), ...more }));
  const said = card(['--body', f]); all += `${said}\n`;
  console.log(said.split('\n').filter((l) => /^FORCE CARD, |FAIL|UNDER|SMALLER/.test(l)).join('\n'));
}
writeFileSync(`${out}/CARD_BODY.txt`, all);
void BEAM_ON;
// WHERE A LIMB IS ASKED FOR MORE THAN IT IS LONG (a foot that hangs off the floor, a hand that is not where it was put): each picture where it is out by more than a dot and a half
for (const [n0, m] of Object.entries(MOVES)) for (let i = 0; i <= Math.round(m.long * 30); i++) {
  const { q, s, n } = mageAt(m, i / 30), B = MAGE_BUILD, off: string[] = [];
  const foot = (a: V3, x: number, y: number, z: number, t: string): void => { const d = Math.hypot(a[0] - x, a[1] - y, a[2] - B.ankle - z); if (d > 2.5) off.push(`${t} ${r2(d)}`); };
  foot(s.ankleL, q.lfx, B.stance + q.lfy, q.lfz, 'left foot'); foot(s.ankleR, q.rfx, -B.stance + q.rfy, q.rfz, 'right foot');
  const hand = (h: V3, sh: V3, to: V3, t: string): void => { const d = Math.hypot(...[0, 1, 2].map((k) => sh[k] + to[k] - h[k])); if (d > 2.5) off.push(`${t} ${r2(d)}`); };
  hand(s.handR, s.shoulderR, [n.hx, n.hy, n.hz], 'right hand');
  if (n.held > 0.95) { const w = s.point, g = [0, 1, 2].map((k) => s.handR[k] + w[k] * n.grip); const d = Math.hypot(...[0, 1, 2].map((k) => g[k] - s.handL[k])); if (d > 1.5) off.push(`left hand off the staff ${r2(d)}`); }
  for (const [t, p] of [['left toe', s.toeL], ['right toe', s.toeR], ['left heel', s.heelL], ['right heel', s.heelR]] as [string, V3][]) if (p[2] < -0.8) off.push(`${t} under the floor ${r2(p[2])}`);
  const { staff } = mageAt(m, i / 30); if (Math.min(staff.foot[2], staff.tip[2]) < -1) off.push(`staff under the floor ${r2(Math.min(staff.foot[2], staff.tip[2]))}`);
  if (off.length) console.log(n0, i, off.join(', '));
}
