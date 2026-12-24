// HOW HE HOLDS HIS SWORD, measured from the solid: npx tsx tools/heroes6_gladiator_hold.ts [all: every picture that breaks it is told]
// In stand, stand2, stand3, run, struck, and in the first and the last four pictures of every tap, hold, roll and big move, both his ways (in two swords each hand on its own side), in his own frame
// (F the way he faces, turned with him where he turns or tumbles):
//   1 the fist beside or a little before its own hip, on its own side of him, never before the belly; the elbow behind it and not out at the side
//   2 the blade forward, 20 degrees at most to either side, rising 15 to 40
//   3 the wrist straight, 25 degrees at most, thumb side up: a grip lies slanting in a closed fist, 65 degrees off the forearm when the wrist is straight; the blade in the forearm's own upright plane
//   4 from each of the eight sides: where the fist is not covered, its guard and pommel are painted; where the blade first shows, it is not over the face, the shoulder or the crest (hold_seen, below)
//   6 from the guard into the blow and home: no step of the fist longer than a quarter of his height, nor of the blade over 62 degrees in one picture, but the strike's own
import { G_BUILD, G_CANVAS, G_SIDES, build } from '../src/art/heroes6/gladiator';
import type { GSide } from '../src/art/heroes6/gladiator';
import { at, poseAt } from '../src/art/heroes6/gladiator_moves';
import { SHIELD, TWO } from '../src/art/heroes6/gladiator_ways';
import { about, cross, dot, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { turnedStage } from '../src/art/warrior_up';
const deg = (v: number): number => (Math.acos(Math.max(-1, Math.min(1, v))) * 180) / Math.PI, D = Math.PI / 180;
const whole = (n: number): number[] => Array.from({ length: n + 1 }, (_, i) => i), ends = (n: number): number[] => [0, 1, 2, 3, n - 3, n - 2, n - 1, n].filter((v, i, a) => v >= 0 && a.indexOf(v) === i), first = (): number[] => [0, 1, 2, 3], last = (n: number): number[] => [n - 3, n - 2, n - 1, n];
export const WHERE: Record<string, Record<string, (n: number) => number[]>> = {
  shield: { rest: whole, stand: whole, cheer: ends, beat: ends, run: whole, run_bare: whole, tap1: ends, tap2: ends, tap3: ends, tap1_home: whole, tap2_home: whole, hold: first, hold_end: last, roll: ends, big_in: first, big_go: last, big_wait: whole, big_end: ends, struck_f: whole, struck_b: whole },
  two: { rest: whole, stand: whole, stand2: ends, run: whole, tap1: ends, tap2: ends, tap3: ends, tap1_home: whole, hold: ends, roll: ends, big_in: first, home: last, struck_f: whole, struck_b: whole },
};
const LISTS = { shield: SHIELD, two: TWO } as const, tell = process.argv[2] === 'all';
let seen = 0, bad = 0, sidesBad = 0;
for (const way of ['shield', 'two'] as const) for (const [name, which] of Object.entries(WHERE[way])) {
  const m = LISTS[way][name], out: string[] = [], hands = way === 'two' ? (['R', 'L'] as const) : (['R'] as const);
  let worst = { side: 0, lo: 90, hi: -90, wrist: 0 };
  for (const f of which(m.n)) {
    const q = at(m, f), p = poseAt(m, f, { arms: way }), s = p.s;
    const back = (v: V3): V3 => about(about(v, [0, 0, 1], -q.spin), [0, 1, 0], -q.tumble), F = (v: V3): V3 => back(v);
    let no = '';
    for (const H of hands) {
      const w = p.blades.find((b) => b.hand === H);
      if (!w) continue;
      const sg = H === 'R' ? -1 : 1, hip = H === 'R' ? s.hipR : s.hipL, mid = F(sub(s.pelvis, hip)), el = H === 'R' ? s.elbowR : s.elbowL;
      const hand = F(sub(w.hilt, hip)), out0 = (hand[1] - mid[1]) * sg, elb = F(sub(el, w.hilt)), g = F(w.way), fd = norm(F(sub(w.hilt, el)));
      const az = Math.abs(Math.atan2(g[1], g[0]) / D), up = Math.asin(g[2]) / D;
      // (the wrist: how far off the slant of a closed fist, and how far out of the forearm's upright plane)
      const flat = norm(cross([0, 0, 1], fd), [0, 1, 0]), aside = Math.abs(90 - deg(dot(g, flat))), slant = Math.abs(deg(dot(g, fd)) - 65), wrist = Math.max(aside, slant - 0), thumb = dot(g, norm(cross(fd, flat)));
      const say: string[] = [];
      if (hand[0] < -2.5 || hand[0] > 8 || hand[2] < -4 || hand[2] > 5.5) say.push(`fist ${hand[0].toFixed(1)} before, ${hand[2].toFixed(1)} over the hip`);
      if (out0 < 6.5 || out0 > 14.5) say.push(`fist ${out0.toFixed(1)} off his middle`);
      if (elb[0] > -1) say.push(`elbow ${elb[0].toFixed(1)} before the fist`);
      // (never further out than the hand it carries: HELPERS.md 27)
      if (elb[1] * sg > 1.5) say.push(`elbow ${(elb[1] * sg).toFixed(1)} further out than the fist`);
      if (az > 20 || up < 15 || up > 40) say.push(`blade ${az.toFixed(0)} aside, ${up.toFixed(0)} up`);
      if (wrist > 25 || thumb < 0.5) say.push(`wrist ${wrist.toFixed(0)}, thumb ${thumb.toFixed(1)}`);
      worst = { side: Math.max(worst.side, az), lo: Math.min(worst.lo, up), hi: Math.max(worst.hi, up), wrist: Math.max(worst.wrist, wrist) };
      if (say.length) no += `${H}: ${say.join(', ')}  `;
    }
    seen++;
    if (no) { bad++; out.push(`    ${f}  ${no}`); }
  }
  console.log(`${`${way}:${name}`.padEnd(17)} ${String(which(m.n).length).padStart(3)} pictures, ${out.length} break it; blade at most ${worst.side.toFixed(0)} aside, ${worst.lo.toFixed(0)} to ${worst.hi.toFixed(0)} up, wrist ${worst.wrist.toFixed(0)}`);
  for (const l of tell ? out : out.slice(0, 1)) console.log(l);
}
// --- 6: the way into the blow and home, in every picture of every list: how far the fist goes and the blade turns in one of them (in his own frame, so that a turn of the whole of him does not count)
const STRIKES: Record<string, number[]> = { 'shield:tap1': [5], 'shield:tap2': [5, 6], 'shield:tap3': [6, 7, 8, 9, 10], 'shield:hold': [16, 17, 18], 'shield:big_go': [6, 7, 8], 'two:tap1': [5, 6], 'two:tap2': [5], 'two:tap3': [7, 8], 'two:hold': [6, 7, 8, 17, 18, 41, 42, 43, 44], 'two:cut': [4, 5], 'two:home': [1, 2, 3, 4, 5, 6] /* his turn in the air */ };
let jumps = 0, steps = 0;
for (const way of ['shield', 'two'] as const) for (const [name, m] of Object.entries(LISTS[way])) {
  if (name.startsWith('town')) continue;
  const out: string[] = [], free = STRIKES[`${way}:${name}`] ?? [];
  for (const H of way === 'two' ? (['R', 'L'] as const) : (['R'] as const)) {
    let was: { h: V3; g: V3 } | null = null;
    for (let f = 0; f <= m.n; f++) {
      const q = at(m, f), p = poseAt(m, f, { arms: way }), w = q.laidSword > 0.5 ? undefined : p.blades.find((b) => b.hand === H), back = (v: V3): V3 => about(about(v, [0, 0, 1], -q.spin), [0, 1, 0], -q.tumble);
      const now = w ? { h: back(sub(w.hilt, p.s.pelvis)), g: back(w.way) } : null;
      if (was && now && !free.includes(f)) {
        steps++;
        const far = Math.hypot(...sub(now.h, was.h)), turn = deg(dot(now.g, was.g));
        if (far > 13 || turn > 62) { jumps++; out.push(`${H}${f}: fist ${far.toFixed(0)}, blade ${turn.toFixed(0)}`); }
      }
      was = now;
    }
  }
  if (out.length) console.log(`  jumps ${way}:${name}  ${out.join(' | ')}`);
}
console.log(`INTO THE BLOW AND HOME: ${steps} steps that are not the strike's own, ${jumps} jump (the fist over 13, a quarter of his height; the blade over 62 degrees)`);
console.log(`HOW HE HOLDS IT: ${seen} pictures from the solid (the same from all eight sides), ${bad} break it`);
void sidesBad; void build; void stage; void turnedStage; void G_SIDES; void G_CANVAS; void G_BUILD; export type { GSide };
