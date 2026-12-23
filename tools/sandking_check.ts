// HIS MOVES, CHECKED FRAME BY FRAME (src/art/sandking_moves.ts): limbs through limbs, legs that would have to stretch, feet that slide
// or go under, joints that jump, a move that does not begin and end as he stands; and each blow's force.json, from his own joints.
//   npx tsx tools/sandking_check.ts <force dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { CRUSH_AT, SPEAR_AT, sandkingParts, skClaw, skLimbs, skStage, skSting, skTail, skWorld } from '../src/art/sandking';
import type { Bone, SkPose } from '../src/art/sandking';
import { SK_FIGHT, SK_MOVES } from '../src/art/sandking_moves';
import type { V3 } from '../src/art/skeleton';

const dir = process.argv[2];
const only = process.argv.slice(3);
const st = skStage('front', { w: 8, h: 8, ax: 0, ay: 0 });
const kin = (p: string): string => p.replace(/^(crusher|spear).*/, '$1').replace(/^sting/, 'tail');
const far = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function through(P: SkPose): Map<string, number> {
  const B: Bone[] = [], bad = new Map<string, number>();
  sandkingParts(P, st, () => undefined, B, []);
  const g = P.ground ?? (() => 0), buried = (b: Bone): boolean => b.a[2] < g(b.a[0], b.a[1]) - 4 && b.b[2] < g(b.b[0], b.b[1]) - 4;
  const root = B.findIndex((b) => b.part === 'tail');
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    if (buried(B[i]) || buried(B[j])) continue;
    const a = B[i], b = B[j], ka = kin(a.part), kb = kin(b.part);
    if (ka === kb || (ka === 'body' && (kb !== 'tail' || j === root)) || (ka.startsWith('took') && kb.startsWith('took'))) continue;
    let d = 1e9;
    for (let u = 0; u <= 10; u++) for (let v = 0; v <= 10; v++) d = Math.min(d, Math.hypot(...[0, 1, 2].map((q) => a.a[q] + (a.b[q] - a.a[q]) * (u / 10) - b.a[q] - (b.b[q] - b.a[q]) * (v / 10))) - a.r - b.r);
    if (d < -1.5) bad.set(`${ka}/${kb}`, Math.min(bad.get(`${ka}/${kb}`) ?? 0, d));
  }
  return bad;
}
let faults = 0;
for (const m of Object.values(SK_MOVES)) {
  if (only.length && !only.includes(m.name)) continue;
  const out: string[] = [], worst = new Map<string, [number, number, number]>();
  let short = 1, shortF = 0, slide = 0, slideF = 0, low = 0, jump = 0, jumpF = 0;
  let was: SkPose | null = null, step0 = 0;
  for (let f = 0; f < m.frames; f++) {
    if (m.who && m.who(f) === 'took') { was = null; continue; }
    const P = m.pose(f), g = P.ground ?? (() => 0);
    for (const [k, d] of through(P)) { const w = worst.get(k); worst.set(k, !w ? [d, f, 1] : [Math.min(w[0], d), d < w[0] ? f : w[1], w[2] + 1]); }
    const L = skLimbs(P);
    if (L.short > short) { short = L.short; shortF = f; }
    if (was) {
      for (let i = 0; i < 8; i++) if (Math.abs(P.feet[i][2]) < 0.4 && Math.abs(was.feet[i][2]) < 0.4 && m.name !== 'death' && m.name !== 'walk') { const d = far(P.feet[i], was.feet[i]); if (d > slide) { slide = d; slideF = f; } }
      const step = far(skWorld(P, [0, 0, 0]), skWorld(was, [0, 0, 0]));
      if (step > 12 && step > 2.6 * step0 && step0 > 0.5 && m.hit === undefined) { jump = step; jumpF = f; }
      step0 = step;
    }
    // (his tail in the ground where nothing struck it)
    if (!P.ground) for (const q of skTail(P).pts.slice(1)) low = Math.min(low, q[2] - 14 - g(q[0], q[1]));
    was = P;
  }
  if (short > 1.02) out.push(`legs short by ${((short - 1) * 100).toFixed(0)}% (f${shortF})`);
  if (slide > 1.2) out.push(`a foot down slides ${slide.toFixed(1)} (f${slideF})`);
  if (low < -4) out.push(`tail ${(-low).toFixed(0)} in the sand`);
  if (jump) out.push(`body jumps ${jump.toFixed(0)} (f${jumpF})`);
  for (const [k, [d, f, n]] of worst) out.push(`${k} ${d.toFixed(1)} (f${f}, ${n} frames)`);
  faults += out.length;
  console.log(`${m.name} ${m.frames} frames: ${out.join('; ') || 'clean'}`);
}
// the force cards: his `front` side, H his back's height standing (floor to the top of his head-plate)
const H = 80, struckH = 62;
mkdirSync(dir, { recursive: true });
const at = (p: V3): number[] => st.at(p).map((v) => Math.round(v * 100) / 100);
const WEAPON: Record<string, [string, (P: SkPose) => V3]> = {
  tail: ['the tail strike', (P) => skSting(P).tip], snap: ["the crusher's snap", (P) => skClaw(P, 'crusher', CRUSH_AT)],
  thrust: ["the spear claw's thrust", (P) => skClaw(P, 'spear', SPEAR_AT)], sweep: ['the tail swept round', (P) => skSting(P).tip],
};
for (const [k, [name, tip]] of Object.entries(WEAPON)) {
  if (only.length && !only.includes(k)) continue;
  const m = SK_MOVES[k as keyof typeof SK_MOVES], fr = Array.from({ length: m.frames }, (_, f) => m.pose(f));
  const weapon = fr.map((P) => at(tip(P))), hit = m.hit as number;
  // (the hero, standing dead ahead at `at`: the point of his upright middle line nearest the weapon as it lands)
  if (k === 'sweep') console.log('sweep lands at', skSting(fr[hit]).tip.map(Math.round).join(','));
  const [hx, hy] = at([m.at as number, 0, 0]);
  const target = [hx, Math.max(hy - struckH, Math.min(hy, weapon[hit][1]))];
  // (PART 2, what the game adds, from act4/sandking.gd and sandking_fx.gd, picture pixels as his own lengths are: the trail along his
  // point's way (Smear; the sweep's is its wall of sand), the sand thrown where it lands (its widest picture), FORCE's hold and kick, and
  // its throw of 2.2 tiles; the hero flashes as any blow makes him. The crusher holds first and throws as it lets go.)
  const top = k === 'sweep' ? 27 : (SK_FIGHT[k as 'tail']).top, run = weapon.slice(top, hit + 1);
  const smear = Math.round(Math.max(...run.map((p) => Math.hypot(p[0] - run[run.length - 1][0], p[1] - run[run.length - 1][1]))));
  const fx = { smear, burst: { tail: 732, snap: 316, thrust: 284, sweep: 218 }[k], hold: 0.12, kick: 6, thrown: 79, flash: true };
  const card = { move: `the king of the open dunes: ${name}`, class: 'BOSS', made: 'new', view: 'facing you, turned right (his side `front`)', points: 'from the sculpt: tools/sandking_check.ts', H, struckH, gameHitFrame: hit, beats: { start: 0, contact: hit, end: m.frames - 1 }, endsOn: m.endsOn, weapon, chest: fr.map((P) => at(skWorld(P, [30, 0, 10]))), target, fx, notes: { hit: 'the frame his fight lands it on (act4/sandking.gd acts)', at: `the hero ${m.at} ahead of his floor point` } };
  writeFileSync(`${dir}/${k}.json`, JSON.stringify(card));
  // (a thrust is of no kind measured yet: judged as a new kind too)
  if (k === 'thrust') writeFileSync(`${dir}/thrust-new.json`, JSON.stringify({ ...card, class: 'NEW', kind: 'thrust', whose: 'enemy' }));
}
console.log(`${faults} faults`);
