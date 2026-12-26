// THE FORCE OF THE LOBSTER'S AND THE CRANE'S BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpts' own points, seen as the standard asks: facing us, turned right:
//   npx tsx tools/pair_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
// Where the game carries one of them on in its blow (act2/pair/duet.gd: his lunge, her step), that way is in the points.
import { mkdirSync, writeFileSync } from 'node:fs';
import { CR, CWALK, POP, STABS } from '../src/art/crane_moves';
import { headOf, pointOf } from '../src/art/crane';
import type { CrPose } from '../src/art/crane';
import { tipsOf } from '../src/art/lobster';
import type { LbPose } from '../src/art/lobster';
import { LB, SMASH, SNAP, gripAt } from '../src/art/lobster_moves';
import { at3, worldOf } from '../src/art/pair_kit';
import { stage } from '../src/art/skin';
import { lerp3 } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
void CWALK; void POP;
const out = process.argv[2], T3 = 39.19;
mkdirSync(out, { recursive: true });
const st = stage('front', 0, 0, { w: 8, h: 8 }), xy = (p: V3): number[] => st.at(p).map((v) => +v.toFixed(2));
const on = (p: V3, x: number): V3 => [p[0] + x, p[1], p[2]];
const claw = (k: number) => (P: LbPose): V3 => { const [a, b] = tipsOf(P, k); return worldOf(P, lerp3(a, b, 0.5)); };
const chest = (P: LbPose): V3 => worldOf(P, [14, 0, 4]), breast = (P: CrPose): V3 => worldOf(P, [13, 0, 7]);
/** How high he stands: the top of his eyes; she: of her skull (no crown, no feelers). */
const HLB = 26 + 30, HCR = worldOf(CR.idle.pose(0), at3(headOf(CR.idle.pose(0)).c, headOf(CR.idle.pose(0)).u, 6))[2];
/** (a blow `n` frames long, `hit` its frame; `carry(t)`: tiles the game has carried it on by then) */
function card(name: string, move: string, H: number, n: number, hit: number, weapon: (t: number) => V3, body: (t: number) => V3, carry: (t: number) => number, more: object = {}, from = 0): void {
  const w: number[][] = [], c: number[][] = [];
  for (let i = from; i < n; i++) { const t = i / 30, x = carry(t) * T3; w.push(xy(on(weapon(t), x))); c.push(xy(on(body(t), x))); }
  writeFileSync(`${out}/${name}.json`, JSON.stringify({ move, class: 'BOSS', made: 'new', view: 'facing us, turned right (its side `front`)', points: 'from the sculpt: tools/pair_force.ts', H: +H.toFixed(2), struckH: 58,
    gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: n - 1 - from }, endsOn: 'buried', target: w[hit - from], weapon: w, chest: c, ...more }));
}
const ramp = (a: number, b: number, far: number) => (t: number): number => far * Math.min(1, Math.max(0, (t - a) / (b - a)));
{
  const P = LB.snap.pose as (t: number) => LbPose, n = LB.snap.n, hit = Math.round(SNAP.hit * 30);
  card('snap', "the lobster's snap", HLB, n, hit, (t) => claw(0)(P(t)), (t) => chest(P(t)), ramp(SNAP.go, SNAP.hit, 2.5));
}
{
  const P = LB.smash.pose as (t: number) => LbPose, n = LB.smash.n, hit = Math.round(SMASH.hit * 30);
  card('smash', "the lobster's smash", HLB, n, hit, (t) => claw(1)(P(t)), (t) => chest(P(t)), () => 0);
}
{
  const P = LB.hurl.pose as (t: number) => LbPose;
  card('hurl', "the lobster's throw", HLB, LB.hurl.n, 12, (t) => gripAt(P(t)), (t) => chest(P(t)), () => 0, { endsOn: 'through' });
}
for (const i of [0, 1, 2]) {
  // (each stab by itself, from the end of the one before; the third with her pulling after it)
  const whole = CR.stabs.pose as (t: number) => CrPose, long = CR.stabs.n / 30, P = (t: number): CrPose => (t < long ? whole(t) : CR.stuck.pose(t - long) as CrPose), S = STABS;
  const hit = Math.round(S.hit[i] * 30), from = i ? Math.round(S.out[i - 1] * 30) : 0, n = i < 2 ? Math.round(S.go[i + 1] * 30) - 2 : CR.stabs.n + 24;
  card(`stab${i + 1}`, `the crane's ${['first', 'second', 'third'][i]} stab`, HCR, n, hit, (t) => pointOf(P(t)), (t) => breast(P(t)), ramp(S.go[i], S.hit[i], 1.5), i === 2 ? {} : { endsOn: 'through' }, from);
}
console.log(`the lobster stands ${HLB} high, the crane ${HCR.toFixed(0)}`);
