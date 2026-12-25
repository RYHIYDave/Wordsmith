// THE CANNONEER'S HOLD, MEASURED from the solid, for every picture of the lists in which he carries his gun at the hip: which way its mouth points on the floor against the way he
// faces, how far each hand is outside its own hip, how near each palm is to what it holds, and how deep any of the gun is in his trunk, legs, arms, head, kegs.
//   npx tsx tools/heroes6_cannoneer_hold.ts [list[:from-to] ...]      SAY=1 every picture, not only what breaks it. A third of a dot is let pass.
import { CN_BUILD as B, GUN, buildCannoneer, gunAt, trunkSecs } from '../src/art/heroes6/cannoneer';
import type { Gun } from '../src/art/heroes6/cannoneer';
import { poseCannoneer } from '../src/art/heroes6/cannoneer_rig';
import type { CnPosed } from '../src/art/heroes6/cannoneer_rig';
import { CN_MOVES, CN_REST } from '../src/art/heroes6/cannoneer_moves';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
/** Points of the gun's skin and how thick it is round each: the iron itself, its two pins, the rammer lashed under it. */
export function gunBalls(g: Gun, rod = true): [V3, number, string][] {
  const o: [V3, number, string][] = [];
  for (let u = 4; u <= 34; u += 1) o.push([gunAt(g, u), u < 5 ? 3 : u < 7 ? 5.4 : u < 11 ? 7 : u < 20 ? 6.0 : u < 22.3 ? 6.2 : u < 29 ? 5.1 : u < 31.6 ? 5.8 : 7.6, 'iron']);
  for (const y of [6, 8, 9]) o.push([gunAt(g, GUN.trunnion, y), 2.2, 'pin']);
  o.push([gunAt(g, GUN.trunnion, -6), 2, 'pin']);
  if (rod) for (let u = 1.6; u <= 34.6; u += 1.5) o.push([gunAt(g, u, -4.6, -5.6), u < 6 ? 2.7 : 1.1, 'rammer']);
  return o;
}
const near = (p: V3, a: V3, b: V3): number => { const v = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), v) / Math.max(1e-6, dot(v, v)))); return len(sub(p, add(a, mul(v, t)))); };
/** How far a point is outside his trunk's skin (less than nothing: in it); 99 where the trunk is not beside it. */
export function offTrunk(secs: ReturnType<typeof trunkSecs>, p: V3): number {
  let least = 99;
  for (let i = 0; i + 1 < secs.length; i++) for (const k of [0, 0.25, 0.5, 0.75, 1]) {
    const a = secs[i], z = secs[i + 1], c = lerp3(a.c, z.c, k), f = norm(lerp3(a.f, z.f, k)), l = norm(lerp3(a.l, z.l, k)), h = cross(f, l), d = sub(p, c), up = dot(d, h);
    if (Math.abs(up) > 1.6) continue;
    const mix = (q: 'fr' | 'bk' | 'w'): number => a[q] + (z[q] - a[q]) * k, x = dot(d, f), y = dot(d, l), e = Math.pow(Math.pow(Math.abs(x) / (x > 0 ? mix('fr') : mix('bk')), 2.5) + Math.pow(Math.abs(y) / mix('w'), 2.5), 0.4), far = Math.hypot(x, y);
    least = Math.min(least, far - far / Math.max(e, 1e-6));
  }
  return least;
}
/** How much air there is between the gun and each part of him. */
export function air(p: { s: Skeleton; gun: Gun }): Record<string, number> {
  const { s, gun } = p, secs = trunkSecs(s), o: Record<string, number> = {}, [lH, lK, lA] = B.legR, kegs: V3 = add(s.neck, add(mul(s.chest[2], -1.8), mul(s.chest[0], -(secs[2].bk + 5.3))));
  for (const [c, r, what] of gunBalls(gun)) {
    const less = (k: string, v: number): void => { if (v < (o[k] ?? 99)) o[k] = v; };
    void what;
    less('trunk', offTrunk(secs, c) - r);
    less('head', near(c, s.head, add(s.head, mul(s.face[2], -2))) - r - 5.2);
    for (const y of [-9.4, 0, 9.4]) { const m = add(kegs, add(mul(s.chest[1], y), mul(s.chest[2], y ? 0 : 3.4))); less('kegs', near(c, add(m, mul(s.chest[2], -5)), add(m, mul(s.chest[2], 5))) - r - 4.6); }
    for (const [k, a, b, q] of [['thighL', s.hipL, s.kneeL, lH + 1], ['thighR', s.hipR, s.kneeR, lH + 1], ['shinL', s.kneeL, s.ankleL, lK + 1.3], ['shinR', s.kneeR, s.ankleR, lK + 1.3], ['footL', s.heelL, s.toeL, 3.6], ['footR', s.heelR, s.toeR, 3.6], ['armL', s.shoulderL, s.elbowL, 4.6], ['armR', s.shoulderR, s.elbowR, 4.6], ['foreL', s.elbowL, lerp3(s.elbowL, s.handL, 0.62), 4.2], ['foreR', s.elbowR, lerp3(s.elbowR, s.handR, 0.62), 4.2]] as const) less(k, near(c, a, b) - r - q);
  }
  void lA;
  return o;
}
export interface Held { way: number; dip: number; outL: number; outR: number; fistR: number; palmL: number; air: Record<string, number> }
/** His hip's own outside: the seat of his trousers is so broad. */
const HIP = 12.2;
/** (`over`: he is rolling, head down: then how far the mouth goes to either side of his way) */
export function held(p: CnPosed & { over?: boolean }): Held {
  const { s, gun } = p, off = (h: V3): [number, number] => { const d = sub(h, gun.p), u = dot(d, gun.u); return [u, len(sub(d, mul(gun.u, u)))]; }, [, l] = off(s.handL), mid = lerp3(s.hipL, s.hipR, 0.5);
  return { way: ((p.over ? Math.asin(gun.u[1]) : Math.atan2(gun.u[1], gun.u[0])) * 180) / Math.PI, dip: (Math.asin(gun.u[2]) * 180) / Math.PI, outL: s.handL[1] - mid[1] - HIP, outR: -(s.handR[1] - mid[1]) - HIP, fistR: off(s.handR)[1], palmL: l, air: air(p) };
}
declare const process: { argv: string[]; env: Record<string, string | undefined>; exitCode?: number };
/** The lists where the gun is held at the hip, and in which pictures (of thirty a second). */
export const AT_HIP: Record<string, [number, number][]> = { stand: [[0, 59]], run: [[0, 15]], town_stand: [[0, 59]], town_walk: [[0, 15]], struck_f: [[0, 12]], struck_b: [[0, 12]], roll: [[0, 13]],
  tap1: [[0, 1], [18, 22]], tap2: [[18, 22]], tap3: [[18, 22]], stand_hitch: [[0, 36]], stand_wipe: [[0, 2], [51, 56]], hold: [[0, 0], [22, 25]], big_in: [[0, 1]], big_end: [[14, 20]], fall: [[0, 3]], ready: [[0, 8], [15, 34]] };
if (process.argv[1]?.includes('heroes6_cannoneer_hold')) {
  const want = process.argv.slice(2), jobs = want.length ? want.map((w) => { const [k, r] = w.split(':'); return [k, r ? [r.split('-').map(Number) as [number, number]] : AT_HIP[k] ?? [[0, CN_MOVES[k].n]]] as const; }) : Object.entries(AT_HIP);
  let seen = 0, broke = 0;
  for (const [k, spans] of jobs) {
    const worst = { way: 0, outL: -99, outR: -99, fistR: 0 }, least: Record<string, number> = {}, bad: string[] = [];
    for (const [a, z] of spans) for (let f = a; f <= z; f++) {
      const p = poseCannoneer(CN_MOVES[k], CN_REST, f), h = held({ ...p, over: k === 'roll' }), why: string[] = [];
      seen++;
      if (Math.abs(h.way) > 15) why.push(`mouth ${h.way.toFixed(0)} off`);
      if (h.outL > 7) why.push(`left hand ${h.outL.toFixed(1)} out`);
      if (h.outR > 7) why.push(`right hand ${h.outR.toFixed(1)} out`);
      if (h.fistR > 0.6) why.push(`right fist ${h.fistR.toFixed(1)} off the grip`);
      if (p.miss > 0.9) why.push(`a hand misses by ${p.miss.toFixed(1)}`);
      for (const [q, v] of Object.entries(h.air)) { least[q] = Math.min(least[q] ?? 99, v); if (v < -0.3) why.push(`gun in ${q} ${(-v).toFixed(1)}`); }
      if (why.length) { broke++; bad.push(`${f}: ${why.join(', ')}`); }
      if (process.env.SAY) console.log(k, f, `way ${h.way.toFixed(1)} dip ${h.dip.toFixed(1)} outL ${h.outL.toFixed(1)} outR ${h.outR.toFixed(1)} palmL ${h.palmL.toFixed(1)}`);
      worst.way = Math.max(worst.way, Math.abs(h.way)); worst.outL = Math.max(worst.outL, h.outL); worst.outR = Math.max(worst.outR, h.outR); worst.fistR = Math.max(worst.fistR, h.fistR);
    }
    console.log(`${k}: mouth at most ${worst.way.toFixed(1)} degrees off; hands outside their hips at most left ${worst.outL.toFixed(1)}, right ${worst.outR.toFixed(1)}; fist off the grip ${worst.fistR.toFixed(2)}; least air: ${Object.entries(least).sort((a, b) => a[1] - b[1]).slice(0, 5).map(([q, v]) => `${q} ${v.toFixed(1)}`).join(', ')}`);
    for (const b of bad) console.log(`   ${b}`);
  }
  console.log(`CANNONEER HOLD: ${seen} pictures measured, ${broke} break it`);
  process.exitCode = broke ? 1 : 0;
}
void buildCannoneer;
