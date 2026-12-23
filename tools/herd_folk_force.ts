// THE HERD'S FOLK, THEIR BLOWS' POINTS FOR THE FORCE CARD (docs/art/ATTACK_STANDARD.md 4.4), out of the poses themselves at the moments the game
// shows them (folk_herder.gd `f`), thirty to the second:
//   npx esbuild tools/herd_folk_force.ts --bundle --platform=node --format=esm --outfile=<x>.mjs && node <x>.mjs; node tools/force_card.mjs --body docs/art/attacks/herd/goad/force.json
import fs from 'node:fs';
import { GOAD, herderPose } from '../src/art/herd_folk_herder';
const LANDS = 22 / 30, GO = 2 / 30, HAULS = 0.98, STANDS = 1.5, r2 = (v: number): number => Math.round(v * 100) / 100;
const f = (t: number): number => t < 0.42 ? (t / 0.42) * 4 : t < LANDS - GO ? 4 : t < LANDS ? 4 + ((t - LANDS + GO) / GO) * 2 : t < LANDS + 0.12 ? 6 + (t - LANDS) * 9 : t < HAULS ? 7 + ((t - LANDS - 0.12) / (HAULS - LANDS - 0.12)) * 3 : 10 + ((t - HAULS) / (STANDS - HAULS)) * 3;
const N = Math.round(STANDS * 30), D = Math.PI / 180, SIDE = 1, a = SIDE * 45 * D;
// (game pixels, two picture dots each; he steps 0.42 of a tile as it goes out)
const at = (p: readonly number[], c: number): [number, number] => { const x = p[0] + c, X = Math.cos(a) * x + Math.sin(a) * p[1], Y = Math.sin(a) * x - Math.cos(a) * p[1]; return [r2(X / 2), r2((Y * 0.5 - p[2] * 0.866) / 2)]; };
const weapon: [number, number][] = [], chest: [number, number][] = [];
for (let i = 0; i < N; i++) {
  const t = i / 30, q = herderPose('goad', Math.min(13, f(t))), c = 6.4 * 45.255 * Math.min(GO, Math.max(0, t - LANDS + GO)), u = GOAD.on + 9 - q.slip;
  weapon.push(at([q.hand[0] + Math.cos(q.el * D) * Math.cos(q.az * D) * u, q.hand[1] + Math.cos(q.el * D) * Math.sin(q.az * D) * u, q.hand[2] + Math.sin(q.el * D) * u], c));
  chest.push(at([q.hip[0] + Math.sin(q.lean * D) * 19, q.hip[1], q.hip[2] + Math.cos(q.lean * D) * 19], c));
}
const hit = Math.round(LANDS * 30), dir = 'docs/art/attacks/herd/goad';
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: 'the herder, his goad thrown out at full stretch; its weapon the hook', class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the poses: tools/herd_folk_force.ts', H: 43, struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: N - 1 }, endsOn: 'buried', weapon, chest, target: weapon[hit] }));
