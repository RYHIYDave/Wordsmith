// THE GIANT AMALGAMATION'S FORCE POINTS, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4):  npx tsx tools/amalgam_giant_force.ts <dir>
// writes force_<move>.json; then node tools/force_card.mjs [--body] <dir>/force_<move>.json. The view: facing you, turned right (its side `front`).
import { mkdirSync, writeFileSync } from 'node:fs';
import { SIZE } from '../src/art/amalgam_giant';
import type { AgPose } from '../src/art/amalgam_giant';
import { agAt, idleAt } from '../src/art/amalgam_giant_moves';
import { stage } from '../src/art/skin';
import { add, cross, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
const DIR = process.argv[2];
mkdirSync(DIR, { recursive: true });
const st = stage('front', 0, 0, { w: 2, h: 2 });
const pt = (p: V3): [number, number] => { const q = st.at(mul(p, SIZE)); return [+q[0].toFixed(2), +q[1].toFixed(2)]; };
/** Its breast: the ring its great arms grow from. */
const chest = (P: AgPose): V3 => P.trunk[3].p;
const palm = (P: AgPose, n: string): V3 => { const a = P.arms[n], d = norm(a.d); return [a.hand[0] + d[0] * 26, a.hand[1] + d[1] * 26, Math.max(3, a.hand[2] + d[2] * 26)]; };
/** The middle of its upper jaw's teeth. */
const jaw = (P: AgPose): V3 => { const n = norm(P.mouth.d), l = norm(sub([0, 1, 0], mul(n, n[1]))), u = cross(n, l); return add(P.mouth.p, add(mul(u, 13 + 22 * P.mouth.open - 20), mul(n, 5))); };
/** The two great palms strike as one: the middle between them. */
const palms = (P: AgPose): V3 => mul(add(palm(P, 'frontL'), palm(P, 'frontR')), 0.5);
/** The fingers of the arm shot straight ahead (its fourth), as the painter lays it. */
const shot = (P: AgPose): V3 => { const [d, r, z] = P.shot?.[3] ?? [-8, 56, 0], a = (d * Math.PI) / 180, e = r - 22; return [Math.cos(a) * e, Math.sin(a) * e, 8 + z * 1.12]; };
const I = idleAt(0), H = +(pt([I.trunk[3].p[0], 0, 0])[1] - pt([I.trunk[3].p[0], 0, I.trunk[3].p[2] + I.trunk[3].r])[1]).toFixed(1);
const HERO = 31 * 2 * 0.8;
const list = (m: string, n: number, f: (P: AgPose) => V3): [number, number][] => Array.from({ length: n }, (_, i) => pt(f(agAt(m, i))));
const at = (w: [number, number], tiles: number): [number, number] => { const foot = pt([(tiles * 39.19) / SIZE, 0, 0]); return [foot[0], Math.max(foot[1] - HERO, Math.min(foot[1], w[1]))]; };
// (THE SHOW AND THE GAME'S ANSWER: godot/scripts/amalgam_giant.gd LANDS, TRAIL and the pictures on the floor; a tile is 45 dots along the screen)
const base = { class: 'BOSS', made: 'new', view: 'facing you, turned right (its side `front`)', points: 'from the sculpt: tools/amalgam_giant_force.ts', H, struckH: HERO };
const put = (name: string, m: string, n: number, hit: number, w: [number, number][], tiles: number, note: string, burst: number): void => {
  const step = Math.max(...[1, 2].map((k) => Math.hypot(w[hit][0] - w[hit - k][0], w[hit][1] - w[hit - k][1])));
  writeFileSync(`${DIR}/force_${name}.json`, JSON.stringify({ move: `The giant Amalgamation: ${name}`, ...base, gameHitFrame: hit, beats: { start: 0, contact: hit, end: n - 1 }, endsOn: 'buried', weapon: w, chest: list(m, n, chest), target: at(w[hit], tiles),
    notes: { weapon: note }, fx: { smear: Math.round(step), burst, hold: 0.1, kick: 7, thrown: 20, flash: true } }));
};
put('fan', 'attack', 79, 32, list('attack', 79, shot), 4.4, 'the fingers of the arms shot out dead ahead', Math.round(2 * 4.2 * 45));
put('slam', 'rain', 89, 44, list('rain', 89, palms), 2.7, 'its two great palms, that strike as one: the middle between them', Math.round(2 * 3.2 * 45));
put('slam_arms', 'floorArms', 85, 40, list('floorArms', 85, palms), 2.7, 'its two great palms, that strike as one: the middle between them', Math.round(2 * 2.8 * 45));
put('devour', 'devour', 97, 66, list('devour', 97, jaw), 2.4, 'the teeth of its upper jaw', Math.round(2 * 2 * 45));
console.log(`H ${H}`);
