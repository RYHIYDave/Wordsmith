// THE ASSASSIN'S NEW BLOWS ON THE FORCE CARD (docs/art/ATTACK_STANDARD.md 4.3), the points out of the sculpt as tools/heroes6_assassin_force.ts takes today's; and what
// a blade may not do: go under the floor, or turn further off the forearm than a wrist lets it that holds it point down.
//   npx tsx tools/first/assassin_force.ts <dir of today's force.json> -> docs/audit/2026-12-26/heroes-first/assassin/force/<move>.json; then node tools/force_card.mjs --body <it>
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { AF_BODY, AF_DAGGER, AF_REST } from '../../src/art/first/assassin_bones';
import { seer } from '../../src/art/first/assassin_bare';
import { MOVES, posed } from '../../src/art/first/assassin_moves';
import { add, dot, heading, mul, norm, solve, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const live = process.argv[2], see = seer('side', 0, 0), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = see(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = solve(AF_BODY, AF_REST), H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s0.head[0], s0.head[1], s0.head[2] + AF_BODY.headR[2]])[1]);
const TALL = r2(AF_BODY.tall / 2), dir = 'docs/audit/2027-01-01/assassin/force', TILE = 32 / Math.SQRT2;
mkdirSync(dir, { recursive: true });
console.log(`height as he stands ${H}, straight ${TALL} (game px); the card counts in the larger`);
for (const [id, name, hand, tiles, was] of [['tap1', 'Stab, one, right', 'r', 1.9, 'tap1'], ['tap2', 'Stab, two, left', 'l', 1.9, 'tap2'], ['tap3', 'Stab, three, right', 'r', 1.9, ''], ['tap4', 'Stab, four, both', 'r', 2.1, 'tap3'], ['hold_end', 'Deathblow', 'r', 1.5, 'hold_end']] as const) {
  const m = MOVES[id], weapon: number[][] = [], chest: number[][] = [], low: string[] = [], bent: string[] = [];
  // (the second, the third and the fourth are wound up out of the blow before: their wind-up begins in its last pictures, from where its point has come to rest; the same pictures the game shows)
  const LED: Partial<Record<string, [string, number, number]>> = { tap2: ['tap1', 8, 11], tap3: ['tap2', 5, 9], tap4: ['tap3', 5, 11] }, led = LED[id], lead = led ? led[2] - led[1] : 0;
  for (let j = 0; j < m.frames + lead; j++) {
    const i = j - lead, { s, q } = j < lead ? posed(MOVES[(led as [string, number, number])[0]], ((led as [string, number, number])[1] + j) / 30) : posed(m, i / 30), deep = Math.min(62, j < lead ? 0 : m.sink?.[i] ?? 0), up = (p: V3): V3 => [p[0], p[1], p[2] - deep];
    for (const S of ['r', 'l'] as const) {
      const h = S === 'r' ? s.handR : s.handL, e = S === 'r' ? s.elbowR : s.elbowL, w = S === 'r' ? heading(q.wAz, q.wEl) : heading(q.pAz, q.pEl), tip = add(h, mul(w, AF_DAGGER.tip)), a = (Math.acos(dot(w, norm(sub(h, e)))) * 180) / Math.PI;
      if (tip[2] < 0.5 || h[2] < 2.5) low.push(`${i}${S} ${tip[2].toFixed(0)}/${h[2].toFixed(0)}`);
      if (a < 49) bent.push(`${i}${S} ${a.toFixed(0)}`);
      if (S === hand) weapon.push(at(up(tip)));
    }
    for (const [n, k, r] of [['kneeL', s.kneeL, AF_BODY.legR[1]], ['kneeR', s.kneeR, AF_BODY.legR[1]]] as const) if (k[2] < r * 0.8) low.push(`${i}${n} ${k[2].toFixed(0)}`);
    chest.push(at(up(mul(add(s.ribs, s.neck), 0.5))));
  }
  const hit = (m.hit as number) + lead, t = [r2(tiles * TILE), r2(Math.max(-33, Math.min(-2, weapon[hit][1])))];
  let replaces = {};
  if (live && was) { const n = JSON.parse(execFileSync('node', ['tools/force_card.mjs', '--numbers', `${live}/${was}.json`]).toString()) as Record<string, number>; replaces = { strikePath: n.strikePath, strikePeak: n.strikePeak, bodyRange: n.bodyRange, windupPath: n.windupPath }; }
  writeFileSync(`${dir}/${id}.json`, JSON.stringify({ move: `the Assassin's ${name}`, class: 'NEW', kind: 'thrust', whose: 'hero', made: was ? 'redrawn' : 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/first/assassin_force.ts', H: Math.max(H, TALL), struckH: 35, gameHitFrame: hit, beats: { start: 0, contact: hit, end: m.frames - 1 + lead }, endsOn: 'through', weapon, chest, target: t, replaces }));
  console.log(`${id}: steps of the point, of his height: ${weapon.slice(1, hit + 5).map((p, i) => (Math.hypot(p[0] - weapon[i][0], p[1] - weapon[i][1]) / Math.max(H, TALL)).toFixed(2)).join(' ')}; at the hit ${weapon[hit]}, the foe at ${t}`);
  console.log(`${id}: under the floor: ${low.join(', ') || 'nothing'}; a wrist too far: ${bent.join(', ') || 'none'}`);
}
