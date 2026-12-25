// THE FORCE OF HIS TWO GREAT BLOWS (docs/art/ATTACK_STANDARD.md), from the painter's own points, as the camera sees them (he has one side: he lies in
// the water and is always seen from the stone): the tip of a tentacle slapped down, and his eye. The limb is the body here: its middle is the `chest`.
//   npx tsx tools/eye_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { SLAM, armSlam } from '../src/art/eye_arms';
import { P3, slamAnim } from '../src/art/eye_phase3';
import { TILE } from '../src/art/eye_body';
import { STONE } from '../src/art/eye_colossus';

import { EYE_ANEW } from '../src/art/eye_anew';
EYE_ANEW.on = process.env.WS_EYE_ANEW !== '0';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const SEEN = 1 / Math.sqrt(3);
const xy = (p: readonly number[]): number[] => [p[0] * SEEN, (p[1] * 0.5 - p[2] * (Math.sqrt(3) / 2)) * SEEN].map((v) => +v.toFixed(2));
const write = (name: string, move: string, hit: number, n: number, tip: (k: number) => readonly number[], mid: (k: number) => readonly number[], H: number): void => {
  const f = Array.from({ length: n }, (_, k) => k);
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'from the stone, facing you (his only side)', points: 'from the painter: tools/eye_anew_force.ts',
    H: +H.toFixed(2), struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end: n - 1 }, endsOn: 'buried', target: xy(tip(hit)),
    weapon: f.map((k) => xy(tip(k))), chest: f.map((k) => xy(mid(k))),
  }));
};
const A = Array.from({ length: SLAM.frames }, (_, k) => armSlam(0, 0, k, 0).path);
const end = (p: ReadonlyArray<readonly number[]>): readonly number[] => p[p.length - 1];
const half = (p: ReadonlyArray<readonly number[]>): readonly number[] => p[p.length >> 1];
write('tentacle', 'his left tentacle slapped down across the stone', SLAM.hit, 44, (k) => end(A[k]), (k) => half(A[k]), Math.max(...A[0].map((p) => p[2])) * 0.5);
const at = [0, STONE.edge + 3 * TILE];
const E = Array.from({ length: 84 }, (_, f) => slamAnim(f, (f % 90) / 30, at));
write('eye', 'his eye thrown down onto the stone', 28, 44, (k) => E[k].eye, (k) => half(E[k].tongue as number[][]), 224 * 0.5 + P3.rise * 0.5);
