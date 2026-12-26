// THE BLOWS OF THE BROKEN TUSK'S FOUR, their points for the force card, from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   npx esbuild tools/troll_way_force.ts --bundle --platform=node --format=esm --outfile=<tmp>/f.mjs && node <tmp>/f.mjs ; node tools/force_card.mjs --body docs/art/attacks/broken_tusk/*/force.json
// (no card for what strikes with no part of the body: what is thrown, the net in the air, her shell as it spins)
import fs from 'node:fs';
import { ZPX } from '../src/art/solid/world';
import { STRIKES, dots } from '../src/art/troll_way_clips';
const r2 = (v: number): number => Math.round(v * 100) / 100;
for (const [name, b] of Object.entries(STRIKES)) {
  const F = Array.from({ length: b.to - b.from + 1 }, (_, i) => b.from + i), at = (f: (n: number) => [number, number, number]) => F.map((n) => dots(f(n), 0).map((v) => r2(v / 2)) as [number, number]), weapon = at(b.weapon), hit = b.hit - b.from, dir = `docs/art/attacks/broken_tusk/${name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the Broken Tusk: ${b.what}`, class: 'MONSTER', made: 'new', view: 'facing you, turned right (its side 0)', points: 'from the sculpt: tools/troll_way_force.ts', H: r2((b.H * ZPX) / 2), struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: F.length - 1 }, endsOn: b.ends, weapon, chest: at(b.chest), target: weapon[hit] }));
}
