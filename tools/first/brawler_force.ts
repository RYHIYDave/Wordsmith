// THE FORCE CARDS' POINTS of the Brawler's new blows, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3), as tools/brawler_moves_force.ts took the live ones': the knuckles or
// the foot and the middle of the chest, he facing due east (his side `side`), game px, what the rules carry him left out. The live ones' cards lie beside them (live_*.json).
//   npx tsx tools/first/brawler_force.ts   -> docs/audit/2026-12-26/heroes-first/brawler/force/<blow>.json, then each card, short
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { BLOWS, at } from '../../src/art/first/brawler_moves';
import { fistOf } from '../../src/art/first/brawler_bones';
import { camera } from '../../src/art/first/brawler_paint';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const cam = camera(45, 0, 0, 10, 10), dir = 'docs/audit/2026-12-26/heroes-first/brawler/force', r2 = (v: number): number => Math.round(v * 100) / 100;
const p2 = (p: V3): [number, number] => { const [x, y] = cam.at(p); return [r2(x / 2), r2(y / 2)]; };
const run = (...a: string[]): string => { try { return execFileSync('node', ['tools/force_card.mjs', ...a], { encoding: 'utf8' }); } catch (e) { return String((e as { stdout?: string }).stdout); } };
const nums = (f: string): Record<string, number> => { const t = run('--numbers', f); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); };
const H = 36;
/** What it takes the place of today, where the same limb strikes the same way: then no number may be smaller. (An elbow in a fist's place is the owner's own new move.) */
const WAS: Record<string, string> = { punch1: 'live_punch1', kick1: 'live_kick1', kick2: 'live_kick2', kick3: 'live_kick3' };
for (const b of Object.values(BLOWS)) {
  if (b.tip || !b.hit || b.id === 'kicks' || b.id.startsWith('struck')) continue;
  const weapon: number[][] = [], chest: number[][] = [];
  for (let f = 0; f <= b.long; f++) {
    const { q, s } = at(b, f), L = b.limb.endsWith('L'), fist = (): V3 => { const t = fistOf(s, q, L); return add(t.c, mul(t.out, 5.2)); }, w = b.limb.startsWith('fist') ? fist() : b.limb.startsWith('elbow') ? (L ? s.elbowL : s.elbowR) : b.limb === 'kneeL' ? s.kneeL : L ? s.toeL : s.toeR;
    weapon.push(p2(w)); chest.push(p2(lerp3(s.ribs, s.neck, 0.5)));
  }
  const old = `${dir}/${WAS[b.id]}.json`, live = fs.existsSync(old) ? nums(old) : null, was = live ? Object.fromEntries(['strikePath', 'strikePeak', 'bodyRange', 'windupPath'].map((k) => [k, live[k]])) : null, w = weapon[b.hit], file = `${dir}/${b.id}.json`;
  fs.writeFileSync(file, JSON.stringify({ move: `the Brawler's ${b.id}`, class: 'NEW', kind: 'thrust', whose: 'hero', made: was ? 'redrawn' : 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/first/brawler_force.ts', H, struckH: 35, gameHitFrame: b.hit, beats: { start: 0, contact: b.hit, end: b.long }, endsOn: 'through', weapon, chest, target: w, ...(was ? { replaces: was } : {}) }));
  const card = run('--body', file), n = nums(file);
  console.log(`${b.id}: ${/FAIL/.test(card) ? 'FAIL' : 'PASS'}   ${['windupPath', 'strikePath', 'strikePeak', 'bodyRange'].map((k) => `${k} ${n[k].toFixed(2)}${was ? ` (live ${was[k].toFixed(2)})` : ''}`).join('  ')}`);
  for (const l of card.split('\n').filter((x) => /FAIL/.test(x)).slice(0, 6)) console.log('   ' + l.slice(0, 210));
}
