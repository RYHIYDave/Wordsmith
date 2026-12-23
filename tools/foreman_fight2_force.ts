// THE FOREMAN'S BLOWS AS HE FIGHTS, their points for the force card, out of the very poses the game plays (src/art/foreman_moves2.ts), thirty to the second, as foreman.gd
// puts them one after another; and NOTHING THROUGH HIM: his blade in every picture against his own body.
//   npx esbuild tools/foreman_fight2_force.ts --bundle --platform=node --format=esm --outfile=$T/ff.mjs && node $T/ff.mjs && for f in docs/art/attacks/foreman_fight/*/force.json; do node tools/force_card.mjs --body $f; done
import fs from 'node:fs';
import { ARC, K, at2, foremanBody } from '../src/art/foreman_body2';
import { MOVES, at, blade } from '../src/art/foreman_moves2';
import type { Pose2 } from '../src/art/foreman_moves2';
import { Solid7 } from '../src/art/anew_solid';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { pierced } from './camp_through';
const r2 = (v: number): number => Math.round(v * 100) / 100, Q = Math.PI / 4;
/** One frame: his pose, how far he is turned round (degrees to his left), how far he has been carried. */
type F = [Pose2, number, V3?];
const run = (m: string, from: number, to: number, turn: (i: number) => number = () => 0, by?: (i: number) => V3): F[] => Array.from({ length: to - from }, (_, i): F => [at(m, MOVES[m].loop ? (from + i) % MOVES[m].long : Math.min(MOVES[m].long, from + i)), turn(i), by?.(i)]);
/** He goes with it: a tile out, and back (foreman.gd LUNGE). */
const fwd = (k: number): V3 => { const d = 45.25 * Math.max(0, Math.min(1, k)); return [Math.cos(Q) * d, Math.sin(Q) * d, 0]; };
const HOW: Record<string, { move: string; frames: F[]; hit: number; ends: string; level?: boolean }> = {
  swing: { move: 'THE SWING: wound till the blade bends the wrong way, then once right round him', frames: [...run('wind', 0, 40), ...run('swing', 0, 6), ...run('round', 0, 26, (i) => (360 * i) / 26), ...run('after', 0, 36, () => 360)], hit: 43, ends: 'through' },
  whip: { move: 'THE WHIP: both grips drawn together, one let go: a line', frames: [...run('hoop', 0, 40), ...run('lash', 0, 22)], hit: 45, ends: 'buried' },
  push: { move: 'PUSH: the blade out along the floor', frames: [...run('flat', 0, 30), ...run('out', 0, 20, undefined, (i) => fwd(i / 4))], hit: 34, ends: 'buried' },
  draw: { move: 'AND DRAW: home, the way that hurts', frames: [...run('flat', 0, 30), ...run('out', 0, 20, undefined, (i) => fwd(i / 4)), ...run('home', 0, 17, undefined, (i) => fwd(1 - i / 3)), ...run('unflat', 0, 4)], hit: 53, ends: 'buried' },
};
const out = process.argv[2] ?? 'docs/art/attacks/foreman_fight';
for (const [n, h] of Object.entries(HOW)) {
  const weapon: [number, number][] = [], chest: [number, number][] = [];
  for (const [q, turn, by] of h.frames) {
    foremanBody(q, 1); const a = Q - (turn * Math.PI) / 180, see = (p: V3): [number, number] => { const s = mul(p, K), X = Math.cos(a) * s[0] + Math.sin(a) * s[1] + (by?.[0] ?? 0), Y = Math.sin(a) * s[0] - Math.cos(a) * s[1] + (by?.[1] ?? 0); return [r2(X), r2(Y * 0.5 - s[2] * 0.866)]; };
    const L = blade(q, at2.grip); weapon.push(see(L[L.length - 1].p)); chest.push(see(at2.chest));
  }
  fs.mkdirSync(`${out}/${n}`, { recursive: true });
  fs.writeFileSync(`${out}/${n}/force.json`, JSON.stringify({ move: h.move, class: 'BOSS', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the poses the game plays: tools/foreman_fight2_force.ts', H: r2(67.5 * K * 0.866), struckH: 58, gameHitFrame: h.hit, beats: { start: 0, contact: h.hit, end: h.frames.length - 1 }, endsOn: h.ends, weapon, chest, target: weapon[h.hit] }));
}
// ---- through him: the blade laid as the game lays it, a flat plate, in every picture of every move
let bad = 0, pics = 0; const where = new Map<string, number>(), longs: number[] = [];
for (const [m, v] of Object.entries(MOVES)) for (const f of v.pics) {
  const q = at(m, f), b: Solid7 = foremanBody(q, 1); pics++; if (q.held < 0.5) continue;
  const L = blade(q, at2.grip, 48), s = b.stuff({ ramp: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]] }); let n = 0; for (let i = 0; i < 48; i++) n += Math.hypot(...[0, 1, 2].map((j) => L[i + 1].p[j] - L[i].p[j])); longs.push(n);
  for (let i = 2; i < 48; i++) b.quad('saw', s, add(L[i].p, mul(L[i].up, -5)), add(L[i + 1].p, mul(L[i + 1].up, -5)), add(L[i + 1].p, mul(L[i + 1].up, 8)), add(L[i].p, mul(L[i].up, 8)));
  const p = pierced(b, /^saw$/); if (p.bad) { bad += p.bad; where.set(m, (where.get(m) ?? 0) + p.bad); console.log('through', m, f, p.where); } if (p.sole > 1.5) console.log('sole', m, f, p.sole.toFixed(1));
}
console.log(`THE FOREMAN FIGHTS, THROUGH: ${pics} poses, places of his saw inside his own body ${bad} ${[...where].map(([k, v]) => `${k} ${v}`).join(', ')}; the blade ${Math.min(...longs).toFixed(1)} to ${Math.max(...longs).toFixed(1)} of ${ARC}`);
