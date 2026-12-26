// THE GUNSLINGER'S MOVES, DECEMBER'S, UNCHANGED (docs/mockups/heroes6_idles/spellslinger_idle.ts at 49fc64c6c): standing, the glide, running, the shots, the reload. A gunslinger's
// dance: smooth, balanced, gliding; he goes on the balls of his feet, his hips pivoting over them, both wands always with him and always ready, the duster a beat behind.
import { SS_B, SS_HUNCH, T, FR, ease, fromChest, inChest, rise, rnd, slerp, spark, bolt, wristCap } from './spellslinger';
import type { Ctx, Dir, Held, Moment } from './spellslinger';
import type { Light } from './spellslinger_anew_lights';
import { add, cross, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Posed, V3 } from '../skeleton';
import { RUN_CARRY } from '../../dev/brawler_moves';

// ---------------------------------------------------------------------------------------------
// STANDING: THE DANCER COILED AT REST (25-05's crossed arms, wands up past his shoulders), 2.6 s round

export const IDLE_LONG = 2.6;

/**
 * His stance: low on soft knees, his left foot before him, his right behind; arms crossed. (Its weight is not set here: it
 * flows from the one foot to the other and back over the round, in idleAt.)
 */
export const STAND: Partial<Bones> = {
  yaw: -16, twist: 4, faceTurn: -22, faceUp: 6 + SS_HUNCH * 0.4, hunch: SS_HUNCH,
  px: -0.5 * T, py: -1.2 * T, pz: -1.0 * T, roll: -4, side: 4,
  lfx: 3.8 * T, lfy: 3.6 * T, lft: 20, lk: 18, rfx: -2.6 * T, rfy: -3.0 * T, rft: -16, rk: -10,
  // (the near forearm laid over the far one, a forearm's thickness before it: they cross, they do not pass through)
  lhIn: 0, lhx: 6.2 * T, lhy: -10.6 * T, lhz: -4.2 * T, le: 14,
  rhIn: 0, rhx: 12.8 * T, rhy: 6.2 * T, rhz: -2.6 * T, re: 14,
};

/**
 * The wands as 25-05 holds them, crossed: the near muzzle up past his far shoulder, beside his hat; the far one up and back
 * past his near shoulder (laid back, not toward whoever looks at him, so that it is seen its whole length and not end-on:
 * both wands read, his mark).
 */
const CROSS_L: Dir = [-0.4, -0.45, 1];

const CROSS_R: Dir = [0.15, 0.8, 1];

/**
 * THE WAND WHIRLED (his habit, half gunslinger and half mage): the near wand is drawn out of the cross to his side and
 * whirled twice round in a ring, as a gunslinger spins his pistol, then snapped up by his hat, muzzle to the sky; he tips
 * his head to it as a gunslinger blows the smoke off his barrel, and the smoke off it is the spell's cyan, curling up; then
 * it is laid back in the cross. HIS FIST NEVER LETS GO OF IT (Movement 10): the ring is made by his arm
 * stirring a circle (shoulder and elbow) and his wrist circling with it, the wand never more than 45 degrees off the line of
 * his forearm; the lightning-quick part is the whirl itself, its muzzle smeared in an arc of light behind it.
 */
const SPIN_AXIS: Dir = [0.69, -0.69, -0.21];

const SPIN = { a: 0.86, b: 1.06, c: 1.54, d: 1.64, e: 1.92, f: 2.24 };

const SPIN_TURNS = 2;

function spinFrame(): { A: V3; e1: V3; e2: V3 } {
  const A = norm(SPIN_AXIS as unknown as V3);
  const e1 = norm(sub([0, 0, 1], mul(A, A[2])));
  const e2 = norm(cross(e1, A));
  return { A, e1, e2 };
}

/** The near hand's place (from its shoulder, in the chest's frame) and the wand's way, at a turn `phi` of the whirl. */
function spinAt(phi: number): { h: V3; aim: V3; re: number } {
  const { A, e1, e2 } = spinFrame();
  const U = SS_B.upperArm;
  const F = SS_B.foreArm;
  const round = (k: number): V3 => add(mul(A, Math.cos((k * Math.PI) / 180)), mul(add(mul(e1, Math.cos(phi)), mul(e2, Math.sin(phi))), Math.sin((k * Math.PI) / 180)));
  // the elbow down at his side, a little forward and out; the forearm stirring a small cone round the axis, the wrist
  // circling 45 degrees further: the hand draws a small ring, the wand a wide one
  const elbow = mul(norm([0.3, -0.36, -0.88]), U);
  const fore = round(26);
  return { h: add(elbow, mul(fore, F * 0.98)), aim: round(71), re: 8 };
}

/** The wand snapped up by his hat: his fist at his jaw's height, out past the brim, the muzzle to the sky. */
const POINT_H: V3 = [6.0 * T, -6.5 * T, 7.0 * T];

const POINT_AIM: Dir = [0.22, -0.2, 1];

const POINT_RE = 75;

/** Where the near elbow is (from its shoulder, in the chest's frame) for a pose. */
function elbowOf(q: Partial<Bones>): V3 {
  const s = solve(SS_B, { ...standing(SS_B), ...q } as Posed);
  const fr = { f: s.chest[0], l: s.chest[1], u: s.chest[2] };
  return fromChest(fr, sub(s.elbowR, s.shoulderR));
}

/** The swing of the near elbow (`re`) that puts it nearest `want`, for a pose whose hand is where it is. */
function elbowToward(q: Partial<Bones>, want: V3): number {
  let best = 0;
  let bd = Infinity;
  for (let re = -90; re <= 180; re += 3) {
    const e = elbowOf({ ...q, re });
    const d = Math.hypot(...sub(e, want));
    if (d < bd) [bd, best] = [d, re];
  }
  return best;
}

const ELBOW_UP = elbowOf({ ...STAND, rhx: POINT_H[0], rhy: POINT_H[1], rhz: POINT_H[2], re: POINT_RE });

const ELBOW_CROSS = elbowOf(STAND);

export const D2R = Math.PI / 180;

/**
 * A FOOT SET WHERE IT GRIPS: the ankle's place (as the bones take it: lfx, lfy, lfz) for a foot whose toe (or heel) is at
 * `at` on the floor, tipped `p` degrees (toes down +) and turned `tn` degrees. A foot that pivots or peels does it round the
 * point that stays on the floor, and that point does not slide (Movement 8).
 */
export function footAt(side: 1 | -1, on: 'toe' | 'heel', at: V3, p: number, tn: number): { x: number; y: number; z: number } {
  const v: V3 = on === 'toe' ? [SS_B.ball, 0, -SS_B.ankle] : [-SS_B.heel, 0, -SS_B.ankle];
  const ca = Math.cos(p * D2R);
  const sa = Math.sin(p * D2R);
  const vy: V3 = [v[0] * ca + v[2] * sa, 0, -v[0] * sa + v[2] * ca];
  const ank = sub(at, [vy[0] * Math.cos(tn * D2R), vy[0] * Math.sin(tn * D2R), vy[2]]);
  return { x: ank[0], y: ank[1] - side * SS_B.stance, z: ank[2] - SS_B.ankle };
}

/** Where a flat foot's toe (or heel) is, for an ankle set at x, y (as the bones take them) and turned `tn`. */
export function flatAt(side: 1 | -1, on: 'toe' | 'heel', x: number, y: number, tn: number): V3 {
  const d = on === 'toe' ? SS_B.ball : -SS_B.heel;
  return [x + d * Math.cos(tn * D2R), side * SS_B.stance + y + d * Math.sin(tn * D2R), 0];
}

/** The breath: in (1) and out (-1), twice a round. */
/** A CURL OF SMOKE off a wand's end: where what left it between `a` and `b` seconds ago is by now, from its foot up; it climbs `up` lengths a second and winds. */
export const curl = (from: V3, a: number, b: number, up: number): V3[] => Array.from({ length: 7 }, (_, i) => { const q = a + ((b - a) * i) / 6; return add(from, [Math.sin(q * 13) * 4.2 * q ** 0.7, Math.cos(q * 11) * 3.2 * q ** 0.7 - 1.2 * q, 0.8 + up * q]); });
const breath = (t: number): number => Math.sin((2 * Math.PI * 2 * t) / IDLE_LONG);

export function idleAt(t: number): Moment {
  const b = breath(t);
  const pose: Partial<Bones> = { ...STAND };
  // HE BREATHES: his chest lifts and his shoulders rise on the breath in, sink on the breath out; his arms go with his chest
  pose.bend = -1.4 * b;
  pose.shrug = 0.05 + 0.05 * b;
  pose.pz = (STAND.pz as number) + 0.22 * T * b;
  pose.faceUp = (STAND.faceUp as number) + 0.9 * b;
  // HIS EYES on whoever faces him: a slow look along the street and back, before the whirl
  pose.faceTurn = -22 + 10 * (rise(t, 0.12, 0.42) - rise(t, 0.58, 0.86));
  pose.faceTilt = 3 * (rise(t, 0.12, 0.42) - rise(t, 0.58, 0.86));
  // ... and tipped to the muzzle held up by his hat, as a gunslinger blows the smoke off his barrel
  const blow = rise(t, SPIN.c + 0.04, SPIN.d + 0.1) - rise(t, SPIN.e - 0.06, SPIN.f - 0.04);
  pose.faceTurn -= 12 * blow;
  pose.faceTilt += 7 * blow;
  pose.faceUp = (pose.faceUp as number) + 4 * blow;
  // HIS WEIGHT FLOWS FROM FOOT TO FOOT, a dancer's at rest: over his front foot at the round's start, rolled back over his
  // rear one as he draws and whirls (coiled there), and forward again as the wand goes home; passing between, he sinks a
  // little on his knees. Its hips and shoulders go with it: the hip over the foot that bears him, the chest turned to it.
  const W = (2 * Math.PI * t) / IDLE_LONG;
  const fw = 0.5 + 0.5 * Math.cos(W);
  const draw = rise(t, SPIN.a - 0.1, SPIN.b) - rise(t, SPIN.e, SPIN.f + 0.2);
  pose.twist = (STAND.twist as number) - 7 * draw;
  pose.px = -1.5 * T + 2.3 * T * fw;
  pose.py = -2.3 * T + 2.6 * T * fw;
  pose.pz = (pose.pz as number) - 0.35 * T * Math.sin(W) ** 2;
  pose.roll = -6.5 + 5 * fw;
  pose.yaw = -19 + 5 * fw;
  pose.side = 6.5 - 4 * fw;
  // HIS FEET ARE LIGHT: as his weight goes back, his front foot comes up on its ball and pivots on it, its heel turned out;
  // as it comes forward, the heel of his back foot lifts. Each turns round its ball, which stays where it is on the floor.
  const front = footAt(1, 'toe', flatAt(1, 'toe', STAND.lfx as number, STAND.lfy as number, STAND.lft as number), 24 * (1 - fw) ** 1.4, (STAND.lft as number) + 12 * (1 - fw) ** 1.4);
  pose.lfx = front.x;
  pose.lfy = front.y;
  pose.lfz = front.z;
  pose.lfp = 24 * (1 - fw) ** 1.4;
  pose.lft = (STAND.lft as number) + 12 * (1 - fw) ** 1.4;
  const rear = footAt(-1, 'toe', flatAt(-1, 'toe', STAND.rfx as number, STAND.rfy as number, STAND.rft as number), 14 * fw ** 2, STAND.rft as number);
  pose.rfx = rear.x;
  pose.rfy = rear.y;
  pose.rfz = rear.z;
  pose.rfp = 14 * fw ** 2;
  // THE NEAR HAND (his right): out of the cross, the whirl, the point, back into the cross
  const crossH: V3 = [STAND.rhx as number, STAND.rhy as number, STAND.rhz as number];
  let h: V3 = crossH;
  let re = STAND.re as number;
  let aimR: (c: Ctx, d: V3) => V3 = (c) => inChest(c, CROSS_R);
  const s0 = spinAt(0);
  let spinPhi: number | null = null;
  let capR = 62;
  if (t >= SPIN.a && t < SPIN.b) {
    // out of the cross to his side: the hand goes forward round the far forearm, not through it
    const u = ease((t - SPIN.a) / (SPIN.b - SPIN.a));
    const bump = Math.sqrt(Math.max(0, Math.sin(Math.PI * u)));
    h = add(lerp3(crossH, s0.h, u), [3.6 * T * bump, 0, 1.2 * T * bump]);
    re = re + (s0.re - re) * u;
    const ac = (c: Ctx): V3 => slerp(inChest(c, CROSS_R), inChest(c, s0.aim as unknown as Dir), u);
    aimR = ac;
  } else if (t >= SPIN.b && t < SPIN.c) {
    // THE WHIRL: quick from the first frame (a flick), quickest in the middle, caught at the end
    const u = (t - SPIN.b) / (SPIN.c - SPIN.b);
    const k = 0.5 * u + 0.5 * ease(u);
    spinPhi = -2 * Math.PI * SPIN_TURNS * k;
    const sp = spinAt(spinPhi);
    h = sp.h;
    re = sp.re;
    aimR = (c) => inChest(c, sp.aim as unknown as Dir);
    capR = 45;
  } else if (t >= SPIN.c && t < SPIN.e) {
    // snapped up by his hat, and held: the spell's smoke curling up off the muzzle
    const u = ease((t - SPIN.c) / (SPIN.d - SPIN.c));
    h = lerp3(s0.h, POINT_H, u);
    re = s0.re + (POINT_RE - s0.re) * u;
    // (it is stopped hard: the muzzle carries a little past, out, and settles)
    const kick = Math.max(0, Math.sin(Math.PI * Math.min(1, (t - SPIN.d) / 0.16))) * (t > SPIN.d ? 1 : 0);
    aimR = (c) => slerp(inChest(c, s0.aim as unknown as Dir), add(inChest(c, POINT_AIM), mul(c.l, -0.25 * kick)), u);
  } else if (t >= SPIN.e && t < SPIN.f) {
    // and laid back in the cross, round the far forearm
    const u = ease((t - SPIN.e) / (SPIN.f - SPIN.e));
    // (it comes in to lie on the far forearm from in front, as a forearm is laid on another)
    // (a curve: down and out before him first, then in across the front of the far forearm onto it)
    const ctl: V3 = [17 * T, -3 * T, 1 * T];
    h = add(add(mul(POINT_H, (1 - u) * (1 - u)), mul(ctl, 2 * u * (1 - u))), mul(crossH, u * u));
    // (the elbow kept on his own side all the way, going straight from where it was to where it lies in the cross: it is
    // never swung in across his chest under the far forearm)
    re = elbowToward({ ...pose, rhx: h[0], rhy: h[1], rhz: h[2] }, lerp3(ELBOW_UP, ELBOW_CROSS, u));
    aimR = (c) => slerp(add(inChest(c, POINT_AIM), [0, 0, 0]), inChest(c, CROSS_R), u);
  }
  pose.rhx = h[0];
  pose.rhy = h[1];
  pose.rhz = h[2];
  pose.re = re;
  // THE FAR HAND keeps its wand up in the cross; as the near one whirls, its fingers crackle with cyan
  const aimL = (c: Ctx): V3 => inChest(c, CROSS_L);
  // HIS COAT'S TAIL LIFTS: a breath of the spell's wind off the whirl, under the back of the duster, settling as it ends
  const gust = rise(t, SPIN.b, SPIN.c + 0.06) * (1 - rise(t, SPIN.e - 0.06, IDLE_LONG - 0.08));
  const flut = Math.sin(t * 2 * Math.PI * 3.1) * 0.6 * gust;
  // (and the duster swings after his hips as his weight flows, a beat behind them)
  const sway: V3 = [(-4.2 - flut) * gust * T - 0.5 * T * Math.sin(W - 0.9), (2.6 + flut) * gust * T + 1.5 * T * Math.sin(W - 0.9), (6.4 + 1.4 * flut) * gust * T];
  // the runes round each muzzle wheel steadily, a fifth of a turn a breath; faster as he whirls
  const orbit = ((2 * Math.PI) / 5) * 2 * (t / IDLE_LONG) + 2 * Math.PI * 1 * rise(t, SPIN.b, SPIN.c);
  // THE NEAR FIST ROLLED ROUND ITS WAND, 15 degrees from the draw through the whirl, then 55 the other way as the wand is
  // snapped up by his hat (muzzle to the sky, the grip turned round the barrel), until it is laid back in the cross: seen
  // from behind, the bone barrel no longer lies across the fist's middle (it cut the fist into two or three patches, ruling
  // B, 18 Dec), and in the hold the fist and its thumb are no longer seen lengthways, 8 pixels long (ruling A: none over 7);
  // the wand's own way is not changed
  const holdRoll = 15 * (rise(t, SPIN.a, SPIN.b) - rise(t, SPIN.e, SPIN.f)) - 70 * (rise(t, SPIN.c, SPIN.d) - rise(t, SPIN.e, SPIN.f));
  return {
    pose, aimL, aimR, sway, orbit, capR, rollR: holdRoll,
    glow: (at) => {
      const out: Light[] = [], f = Math.round(t / FR);
      if (spinPhi !== null) out.push({ k: 'trail', at: Array.from({ length: 9 }, (_, j) => at.tips(idleAt(Math.max(SPIN.b, t - j * FR * 0.2)))[1]), w: 4.6, hot: 0.6, seed: f });
      if (t >= SPIN.c + FR && t < SPIN.d + 2 * FR) { const k = (t - SPIN.c - FR) / (SPIN.d - SPIN.c); out.push({ k: 'bloom', at: at.tipR, r: 6.4 - 2.6 * k }, { k: 'bolt', a: add(at.tipR, [0, 0, 1]), b: add(at.tipR, [1.4 * rnd(5, 1), 1.4 * rnd(6, 1), 7]), seed: 61, n: 4, jag: 1.3 }); }
      // (the smoke: born at the muzzle as long as it is held up, one curl of it; then it leaves it and thins)
      const born = t - (SPIN.d - FR), old = Math.max(0, t - SPIN.e);
      if (born > FR && old < 0.4) out.push({ k: 'smoke', at: curl(at.tipR, old, Math.min(0.42, born), 21), w: 2.6, u: old / 0.4 });
      // (his other hand's knuckles crackle, each bolt held for three pictures)
      const crack = rise(t, SPIN.b - 0.04, SPIN.b + 0.1) * (1 - rise(t, SPIN.e, SPIN.e + 0.16)), n = Math.floor(f / 3);
      if (crack > 0.05 && n % 3 !== 2) { const d = norm(sub(at.s.handL, at.s.elbowL)), kn = add(at.s.handL, mul(d, 2.6)); out.push({ k: 'bolt', a: kn, b: add(kn, add(mul(d, 3.0 + 2 * Math.abs(rnd(n, 1))), [1.6 * rnd(n, 5), 1.6 * rnd(n, 6), 2.6 + 2 * Math.abs(rnd(n, 7))])), seed: n * 7, n: 4, jag: 0.9, w: 1.5 }); }
      return out;
    },
    fx: (c, at) => {
      // the arc of light behind the whirling muzzle: where its tip was over the last frame and a half
      if (spinPhi !== null) {
        for (let j = 1; j <= 12; j++) {
          const tt = t - j * FR * 0.1;
          if (tt < SPIN.b) break;
          const u = Math.min(1, (tt - SPIN.b) / (SPIN.c - SPIN.b));
          const ph = -2 * Math.PI * SPIN_TURNS * (0.5 * u + 0.5 * ease(u));
          const sp = spinAt(ph);
          const sh = solve(c.B, { ...standing(c.B), ...pose, rhx: sp.h[0], rhy: sp.h[1], rhz: sp.h[2], re: sp.re } as Posed);
          const fr = { f: sh.chest[0], l: sh.chest[1], u: sh.chest[2] };
          const d = norm(sub(sh.handR, sh.elbowR));
          const aim = wristCap(d, inChest(fr, sp.aim as unknown as Dir), 45);
          const tip = add(add(sh.handR, mul(d, 0.9 * 1.35)), mul(aim, 11.3));
          spark(c, tip, Math.max(0.34, 0.8 - j * 0.04), j % 3 === 1 ? 2.6 : 0, 0.32);
        }
      }
      // THE CATCH: a flash at the muzzle as it is stopped by his hat, a crackle jumping up off it
      if (t >= SPIN.c + FR && t < SPIN.d + 2 * FR) {
        const k = (t - SPIN.c - FR) / (SPIN.d + FR - SPIN.c - FR);
        spark(c, add(at.tipR, [0, 0, 0.8]), 1.0 - 0.4 * k, 7, 0.6);
        bolt(c, add(at.tipR, [0, 0, 1]), add(at.tipR, [1.4 * rnd(5, Math.round(k * 4)), 1.4 * rnd(6, Math.round(k * 4)), 6]), 61 + Math.round(k * 5), 4, 0.9);
      }
      // THE SPELL'S SMOKE OFF THE MUZZLE: wisps of cyan born at its tip while it is held up, each curling up and thinning
      // out over half a second; they stay where they were left as the wand goes back to the cross
      if (t >= SPIN.d - FR && t < SPIN.f + 0.3) {
        const up = solve(c.B, { ...standing(c.B), ...pose, rhx: POINT_H[0], rhy: POINT_H[1], rhz: POINT_H[2], re: POINT_RE } as Posed);
        const fr = { f: up.chest[0], l: up.chest[1], u: up.chest[2] };
        const d = norm(sub(up.handR, up.elbowR));
        const aim = wristCap(d, inChest(fr, POINT_AIM), 62);
        const tip0 = add(add(up.handR, mul(d, 0.9 * 1.35)), mul(aim, 12.0));
        const f = Math.round(t / FR);
        for (let b = Math.round((SPIN.d - FR) / FR); b <= Math.min(f, Math.round(SPIN.e / FR)); b++) {
          const age = (f - b) * FR;
          const life = 0.5;
          if (age > life * 0.82) continue;
          const k = age / life;
          for (let i = 0; i < 2; i++) {
            if (rnd(b, 300 + i) < -0.3) continue;
            const sw = rnd(b, 310 + i) * 2.4;
            const p = add(tip0, [sw * k + Math.sin(age * 9 + b) * 0.9 * k, sw * 0.6 * k + Math.cos(age * 7 + b) * 0.9 * k, 0.6 + 9 * k - 2.5 * k * k]);
            spark(c, p, 0.62 - 0.36 * k, i === 0 && k < 0.5 ? 2.2 : 0, 0.28);
          }
        }
      }
      // THE FAR HAND'S FINGERS CRACKLE: little bolts jumping off the knuckles, sparks spat up off them, as the near wand whirls
      const crack = rise(t, SPIN.b - 0.04, SPIN.b + 0.1) * (1 - rise(t, SPIN.e, SPIN.e + 0.16));
      if (crack > 0.05) {
        const f = Math.round(t / FR);
        const kn = add(at.hl.c, add(mul(at.hl.d, 1.2), mul(at.hl.o, 0.6)));
        for (let i = 0; i < 2; i++) {
          if (rnd(f, i + 40) < -0.2) continue;
          const to = add(kn, add(mul(at.hl.d, 1.6 + 1.6 * Math.abs(rnd(f, i))), add(mul(at.hl.o, 1.4 * rnd(f, i + 5)), mul(c.u, 1.0 + 2.2 * Math.abs(rnd(f, i + 7))))));
          bolt(c, kn, to, f * 7 + i, 4, 0.7);
        }
        // sparks spat up off the fingers, each living four frames
        for (let j = 0; j < 4; j++) {
          const born = f - j;
          if (rnd(born, 90) < -0.1) continue;
          const age = j / 4;
          const v: V3 = [rnd(born, 91) * 1.5, rnd(born, 92) * 1.5, 2.6 + rnd(born, 93)];
          spark(c, add(kn, add(mul(v, 0.4 + 1.6 * age), [0, 0, -1.0 * age * age])), 0.42 - 0.08 * j, j === 0 ? 2.2 : 0, 0.3);
        }
      }
    },
  };
}

// ---------------------------------------------------------------------------------------------
// WALKING: THE GUNSLINGER'S GLIDE, 1.0 s a round (two steps)

export const WALK_ROUND = 1.0;

/** A step (figure units): a dancer's, not long; he glides, he does not stride. */
const STEP = 20;

/** How far forward he goes a second, his own measure: the floor under a planted foot goes back as fast (Movement 8). */
export const WALK_CARRY = (2 * STEP) / WALK_ROUND;

/** A foot is on the floor this share of the round. */
const ON = 0.6;

/** A foot's toe at `q0` of its round from touching down (forward, across, up) and how the foot is tipped and turned. */
interface Step {
  at: V3;
  p: number;
  tn: number;
  down: boolean;
}

/**
 * A GLIDING FOOT: it is set down toe first, pointed, and lowered onto its heel; it bears him flat; it peels up onto its ball
 * and pivots on it (the heel turned out) as the other takes him; then it is carried through low, the toe pointed and skimming
 * the floor, out round the other ankle, and reached ahead to be set down again. All the while it is down, its toe stays where
 * it is on the floor as he goes over it.
 */
function glideFoot(q0: number, side: 1 | -1): Step {
  const q = ((q0 % 1) + 1) % 1;
  const S = 2 * STEP;
  const A = (S * ON) / 2;
  const y = side * 1.3;
  const tn0 = side * 6;
  if (q < ON) {
    const x = A - S * q;
    let p = 0;
    let tn = tn0;
    if (q < 0.16) p = 16 * (1 - ease(q / 0.16));
    else if (q > ON - 0.24) {
      const k = ease((q - (ON - 0.24)) / 0.24);
      p = 34 * k;
      tn = tn0 + side * 10 * k;
    }
    return { at: [x, y, 0], p, tn, down: true };
  }
  const v = (q - ON) / (1 - ON);
  // (it is lifted before it goes, and comes down onto its toe from above, not skimmed in along the floor: no slide)
  const go = ease((v - 0.08) / 0.8);
  const x = A + S * go - S * q;
  const lift = 1.5 * T * Math.sin(Math.PI * v);
  const p = v < 0.25 ? 34 + 8 * (v / 0.25) : 42 - 26 * ease((v - 0.25) / 0.75);
  const tn = tn0 + side * 10 * (1 - ease(v / 0.5));
  return { at: [x, y + side * 1.6 * Math.sin(Math.PI * v), lift], p, tn, down: false };
}

/** The bones for a foot set as `f` says. */
export function footBones(side: 1 | -1, f: Step): Partial<Bones> {
  const a = footAt(side, 'toe', f.at, f.p, f.tn);
  return side === 1 ? { lfx: a.x, lfy: a.y, lfz: a.z, lfp: f.p, lft: f.tn } : { rfx: a.x, rfy: a.y, rfz: a.z, rfp: f.p, rft: f.tn };
}

/** Where a wand's tip is for a pose and the way it is asked to point (as duelist draws it: wandIn, its fist and its reach). */
export function tipOf(pose: Partial<Bones>, right: boolean, aim: (c: Ctx, d: V3) => V3): V3 {
  const sh = solve(SS_B, { ...standing(SS_B), ...pose } as Posed);
  const fr = { f: sh.chest[0], l: sh.chest[1], u: sh.chest[2], w: { s: sh } } as unknown as Ctx;
  const hand = right ? sh.handR : sh.handL;
  const d = norm(sub(hand, right ? sh.elbowR : sh.elbowL));
  const a = wristCap(d, aim(fr, d), 62);
  return add(add(hand, mul(d, 0.9 * 1.35)), mul(a, 11.3));
}

export function walkAt(t: number): Moment {
  const ph = t / WALK_ROUND;
  const W = 2 * Math.PI * ph;
  // (his left foot down from 0 to ON, bearing him most at ON/2; his right half a round after)
  const mid = ON / 2;
  const bear = Math.cos(W - 2 * Math.PI * mid);
  const U = SS_B.upperArm;
  const F = SS_B.foreArm;
  const hang = (U + F) * 0.86;
  const pose: Partial<Bones> = {
    // LOW AND LEVEL: his knees soft, his head carried along as if on a wire; only a breath of a rise over each foot
    px: 0.6 * T, py: 0.9 * T * bear, pz: -2.4 * T + 0.32 * T * Math.cos(2 * W - 4 * Math.PI * mid),
    // HIS HIPS PIVOT with his legs, the forward leg's hip turned forward; his chest turns against them, the wands held on
    // what is before him
    yaw: -14 * Math.cos(W), pitch: 5, roll: 4 * bear,
    twist: 19 * Math.cos(W), bend: 3, side: -2 * bear, hunch: SS_HUNCH, shrug: 0.04,
    faceTurn: -4 * Math.cos(W), faceUp: 5, faceTilt: 1.2 * bear,
    lk: 10, rk: -10,
    ...footBones(1, glideFoot(ph, 1)),
    ...footBones(-1, glideFoot(ph + 0.5, -1)),
  };
  // BOTH WANDS LOW AT HIS HIPS, each arm on its own side, the elbow bent, the muzzle on what is before him; a small swing with his steps, the one out as the other comes in
  const sweep = Math.sin(W - 0.5);
  pose.lhIn = 1;
  pose.lhx = 4.6 * T + 1.3 * T * sweep;
  pose.lhy = 4.0 * T;
  pose.lhz = -hang * 0.8 + 0.4 * T * Math.cos(2 * W);
  pose.le = 30;
  pose.rhIn = 1;
  pose.rhx = 4.6 * T - 1.3 * T * sweep;
  pose.rhy = -4.0 * T;
  pose.rhz = -hang * 0.8 + 0.4 * T * Math.cos(2 * W + 1);
  pose.re = 30;
  // HIS COAT FLOWS ROUND HIM: back off him as he goes, swung after his hips a beat behind, kicked out by his legs (legPush)
  const sw: V3 = [-1.8 * T - 0.6 * T * Math.cos(2 * W - 4 * Math.PI * mid - 1.2), -2.4 * T * Math.cos(W - 2 * Math.PI * mid - 1.2), 0.8 * T + 0.4 * T * Math.cos(2 * W - 4 * Math.PI * mid - 1.2)];
  return {
    pose, aimL: ahead3(-5 + 3 * sweep), aimR: ahead3(-5 - 3 * sweep), sway: sw, orbit: ((2 * Math.PI) / 5) * ph, pistol: 1,
    // (two chips off the rowel as a heel is lowered)
    glow: ({ s }) => (['L', 'R'] as const).flatMap((side): Light[] => {
      const q = (((ph + (side === 'L' ? 0 : 0.5)) % 1) + 1) % 1 - 0.08, age = q / 0.16;
      if (q < 0 || q > 0.16) return [];
      const heel = side === 'L' ? s.heelL : s.heelR, bk = norm(sub(heel, side === 'L' ? s.toeL : s.toeR)), ac = norm(cross(bk, [0, 0, 1]));
      return [1, -1].map((e): Light => { const v = add(mul(bk, 3.0), add(mul(ac, 1.8 * e), [0, 0, 3.0 + 0.8 * e])); return { k: 'chip', at: add(add(heel, mul(bk, 1.9)), add(mul(v, 0.2 + 1.3 * age), [0, 0, 1.2 - 2.4 * age * age])), dir: v, long: 4.6 - 2 * age, wide: 2.2, t: age < 0.6 ? 4 : 3 }; });
    }),
    fx: (c) => {
      // HIS SPURS STRIKE CYAN SPARKS as each heel is lowered onto the floor, kicked up and back off the rowel
      const { s } = c.w;
      for (const [side, q0] of [['L', ph], ['R', ph + 0.5]] as const) {
        const q = ((q0 % 1) + 1) % 1 - 0.08;
        if (q < 0 || q > 0.16) continue;
        const heel = side === 'L' ? s.heelL : s.heelR;
        const toe = side === 'L' ? s.toeL : s.toeR;
        const bk = norm(sub(heel, toe));
        const at = add(heel, add(mul(bk, 1.9), [0, 0, 1.3]));
        const age = q / 0.16;
        for (let i = 0; i < 5; i++) {
          const across = norm(cross(bk, [0, 0, 1]));
          const v = add(mul(bk, 2.2 + rnd(i, side === 'L' ? 1 : 2)), add(mul(across, 2.4 * rnd(i, 3)), [0, 0, 2.4 + 1.2 * rnd(i, 4)]));
          spark(c, add(at, add(mul(v, 0.25 + 1.4 * age), [0, 0, -2.6 * age * age])), 0.42 - 0.18 * age, i === 0 && age < 0.5 ? 2.6 : 0, 0.35);
        }
      }
    },
  };
}

// ---------------------------------------------------------------------------------------------
// RUNNING: SKIMMING LOW OVER THE FLOOR, 14/30 s a round (two steps), at a hero's speed in the game

export const RUN_LONG = 14 / 30;

/** A foot is on the floor this share of the round. */
const RUN_ON = 0.3;

/**
 * A RUNNING FOOT: set down on its ball and lowered flat, gripping the floor as the game carries him over it (a hero's speed,
 * 4.6 tiles a second: RUN_CARRY), peeled up onto its ball and driven off it; then flicked up behind, low (he skims, he does
 * not bound), and swung through pointed to be set down again ahead.
 */
function runFoot(q0: number, side: 1 | -1): Step {
  const q = ((q0 % 1) + 1) % 1;
  const S = RUN_CARRY * RUN_LONG;
  const A = (S * RUN_ON) / 2;
  const C = 1.5 * T;
  const y = side * 1.1;
  const tn0 = side * 4;
  if (q < RUN_ON) {
    const x = C + A - S * q;
    let p = 0;
    if (q < 0.08) p = 12 * (1 - ease(q / 0.08));
    else if (q > RUN_ON - 0.12) p = 36 * ease((q - (RUN_ON - 0.12)) / 0.12);
    return { at: [x, y, 0], p, tn: tn0, down: true };
  }
  const v = (q - RUN_ON) / (1 - RUN_ON);
  const D = 0.06;
  const u = Math.max(0, Math.min(1, (v - D) / (1 - 2 * D)));
  const go = ease(u);
  const x = C + A + S * go - S * q;
  const z = 6 * T * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.62)), 0.75);
  const p = v < 0.3 ? 36 + 34 * (v / 0.3) : v < 0.85 ? 70 - 58 * ((v - 0.3) / 0.55) : 12;
  return { at: [x, y + side * 1.4 * Math.sin(Math.PI * v), z], p, tn: tn0, down: false };
}

export function runAt(t: number): Moment {
  const ph = t / RUN_LONG;
  const W = 2 * Math.PI * ph;
  const turn = Math.cos(W);
  const mid = RUN_ON / 2;
  const U = SS_B.upperArm;
  const F = SS_B.foreArm;
  const pose: Partial<Bones> = {
    // LOW: his knees deep, leaning into it, his head level; a smooth rise and fall twice a round, lowest as each foot bears him
    px: 0.5 * T, py: 0.5 * T * Math.cos(W - 2 * Math.PI * mid),
    pz: -3.6 * T - 0.7 * T * Math.cos(2 * W - 4 * Math.PI * mid),
    yaw: -11 * turn, pitch: 13, roll: 2.5 * Math.cos(W - 2 * Math.PI * mid),
    twist: 17 * turn, bend: 4 + 1.0 * Math.cos(2 * W), side: 0, hunch: SS_HUNCH * 0.7, shrug: 0.03,
    faceTurn: -3 * turn, faceUp: 10, faceTilt: 0,
    lk: 6, rk: -6,
    ...footBones(1, runFoot(ph, 1)),
    ...footBones(-1, runFoot(ph + 0.5, -1)),
  };
  // BOTH WANDS LOW AND FORWARD AT HIS HIPS, each arm on its own side, the elbow bent; a small swing with his stride, each going forward with the other leg; the wrists keep the muzzles ahead
  const L = U + F;
  const arm = (k: number): [number, number] => [L * (0.12 + 0.32 * ease(k)), -L * (0.74 - 0.14 * ease(k))];
  const la = arm((1 - turn) / 2);
  const ra = arm((1 + turn) / 2);
  pose.lhIn = 1;
  pose.lhx = la[0];
  pose.lhy = 4.0 * T;
  pose.lhz = la[1];
  pose.le = 30;
  pose.rhIn = 1;
  pose.rhx = ra[0];
  pose.rhy = -4.0 * T;
  pose.rhz = ra[1];
  pose.re = 30;
  // HIS COAT STREAMS OUT BEHIND HIM, lifted on the wind he makes, swung after his hips and fluttering
  const fl = Math.sin(W * 2 + 0.7);
  const sw: V3 = [-7.6 * T - 0.8 * T * fl, -1.8 * T * Math.cos(W - 1.3), 3.0 * T + 0.6 * T * fl];
  const aimL = ahead3(-4 - 3 * turn);
  const aimR = ahead3(-4 + 3 * turn);
  return {
    pose, aimL, aimR, sway: sw, orbit: ((2 * Math.PI) / 5) * 2 * ph, pistol: 1,
    // (the light of each wand blown back over its barrel by his own wind, as a torch's is, licking up and down with his steps)
    glow: (at) => [at.tipL, at.tipR].map((q, n): Light => { const lick = Math.sin(W * 2 + n * 2.1), long = 1 + 0.16 * Math.sin(W * 3 + n); return { k: 'trail', at: [0, 1, 2, 3, 4].map((i) => add(q, [-i * 1.9 * long, 0, i * (0.95 + 0.22 * lick) - i * i * 0.05]) as V3), w: 4.4, hot: 0, seed: n, run: Math.round(ph * 28) % 7, behind: 0 }; }),
    fx: (c) => {
      // THE MUZZLES STREAM CYAN: where each tip was a moment ago, hanging in the air he has left behind (the floor's way
      // back, as fast as he goes), thinning out
      for (let j = 1; j <= 7; j++) {
        const dt = j * FR * 0.5;
        const past = runAt(t - dt).pose;
        for (const right of [false, true]) {
          const tip = tipOf(past, right, right ? aimR : aimL);
          const p = add(tip, [-RUN_CARRY * dt, 0, 0.25 * j]);
          spark(c, p, Math.max(0.36, 0.78 - j * 0.06), j % 2 === 1 ? 3.0 : 0, 0.38);
        }
      }
    },
  };
}

// ---------------------------------------------------------------------------------------------
// HIS FIGHTING (his pick: "Six spell-shots, then reload (Recommended)"; TAP a quick spell-bullet from alternating wands, six
// shots, then a flashy reload that sparks a nova; HOLD fan the hammer, a burst at everything in front; SWIPE a quick-draw roll).
// Moved as a gunslinger's dance: his weight goes to the side that fires, his hips turn with each shot, his feet stay planted
// and grip the floor between the shots (Movement 8).

/** The shooting stance: square to what is before him, low on soft knees, his left foot a little ahead. */
export const FIGHT: Partial<Bones> = {
  yaw: -8, twist: 0, bend: 2, side: 0, hunch: SS_HUNCH, shrug: 0.05,
  faceTurn: -2, faceUp: 4, faceTilt: 0,
  px: 0.4 * T, py: 0, pz: -1.8 * T, roll: 0, pitch: 4,
  lfx: 3.2 * T, lfy: 1.6 * T, lft: 10, lk: 14, rfx: -2.8 * T, rfy: -1.4 * T, rft: -12, rk: -12,
};

export const ARM_L = SS_B.upperArm + SS_B.foreArm;

/**
 * THE TAP, REMADE THE RULEBOOK'S WAY (How art is made and approved 11). One tap is one spell-shot; the film is two taps, his
 * left wand and then his right.
 *   THE REAL ACTION: a gunslinger's snap shot thrown like a boxer's cross. The wand is cocked up by his ear, his chest turned
 *   away and his weight sunk on his back foot; then the whole of him is thrown at the mark at once, hips, chest and arm, the
 *   arm straight out at the end like a punch, his weight onto his front foot, and the shot leaves as the arm locks; the
 *   recoil kicks the muzzle up and rocks him back, and he rolls the wand down to his hip as the other hand cocks.
 *   THE REAL TARGET: a straw man on a post before him (TARGET: his chest), the muzzle aimed at it at the strike, the
 *   spell-bullet flying to it and bursting on it, the straw man rocked back by it.
 *   THE KEY POSES, each made on its own first: READY (both wands at his hips, low on soft knees), WIND-UP (cocked by the ear,
 *   turned away, sunk back), STRIKE (one frame: thrown out, smeared), IMPACT (the arm locked, the flash, the bullet away),
 *   FOLLOW-THROUGH (the muzzle kicked up, rocked back), RECOVER (the wand rolled down to the hip).
 *   HARD LIMITS: his feet do not move (they are the stance's own, in the floor's frame); his bones are measured every frame
 *   (limitsOf); the wand is fixed in the fist and turns only as the wrist does, within its cap.
 */
/** The straw man's chest: before him on his line of aim, at his chest's height (figure units, from the floor under him). */
export const TARGET: V3 = [66 * T, 0, 44 * T];

/**
 * THE TAP, MADE AGAIN AS A REVOLVER'S SHOT (the dispatcher, 18 Dec, 10:57: "the wands are FIRED, levelled like revolvers,
 * never thrown"). One tap, one shot; the film is two, left then right, rolling into each other without a dead stop: that
 * rolling rhythm is the gunslinger's dance.
 *   READY: the wands low at his hips, loose, thumbs on the hammers.
 *   WIND-UP, THE DRAW (0.333 s): his weight sinks and his chest turns side-on behind the wand first, the coat swinging the
 *   other way; then the firing hand snaps up from the hip to the level, at the straw man's chest; the thumb hauls the hammer
 *   back and cyan gathers at the tip (the tell).
 *   STRIKE (one frame): the flash at the tip, the spell-bullet away at the straw man's chest.
 *   FOLLOW-THROUGH, THE RECOIL (0.32 s): the wand kicks up and back hard, the forearm thrown up from the elbow, the shoulder
 *   rocked back, his heel driven down, the coat and the hat's brim jolted, cyan smoke curling off the tip; the straw man rocks.
 *   RECOVER: the wand rolls down to the hip as the other hand is already drawing.
 */
export const TK3 = { draw: 1 / 3, follow: 1 / 3 + 0.32, home: 1 / 3 + 0.32 + 0.3 };

/** The second shot's draw starts as the first's recoil is spent. */
export const TAP3_AT = 0.5;

export const TAP3_LONG = TAP3_AT + TK3.home + 0.12;

/** The wand levelled at the straw man, from its own shoulder: the arm all but straight, at his shoulder's height. */
export const levelH = (side: 1 | -1): V3 => [ARM_L * 0.93, side * 0.4 * T, 0.6 * T];

/** Kicked: up and back off the level, a little out, the elbow giving (never up before his face). */
const kickH = (side: 1 | -1): V3 => add(levelH(side), [-4.2 * T, side * 1.6 * T, 2.8 * T]);

type Aim3 = 'ready' | 'level' | 'kick';

function part3(u: number): { part: 'pre' | 'draw' | 'follow' | 'home' | 'done'; k: number } {
  if (u < 0) return { part: 'pre', k: 0 };
  if (u < TK3.draw) return { part: 'draw', k: u / TK3.draw };
  if (u < TK3.follow) return { part: 'follow', k: (u - TK3.draw) / (TK3.follow - TK3.draw) };
  if (u < TK3.home) return { part: 'home', k: (u - TK3.follow) / (TK3.home - TK3.follow) };
  return { part: 'done', k: 1 };
}

/** THE WAY A WAND POINTS, HELD LIKE A PISTOL: along where he looks, `up` degrees above level; never aside. */
export const ahead3 = (up: number) => (): V3 => [Math.cos(up * D2R), 0, Math.sin(up * D2R)];

/** A HAND WAITING AT ITS OWN HIP between shots: from its shoulder, the elbow bent, the fist low and a little before him, out from the coat on its own side. */
export const restH = (side: 1 | -1): V3 => [ARM_L * 0.42, side * 3.8 * T, -ARM_L * 0.7];

function arm3(side: 1 | -1, u: number): { h: V3; e: number; from: Aim3; to: Aim3; mix: number } {
  const { part, k } = part3(u);
  if (part === 'pre' || part === 'done') return { h: restH(side), e: 30, from: 'ready', to: 'ready', mix: 0 };
  if (part === 'draw') {
    // the body goes first; the hand stays at the hip, then SNAPS up to the level in the last frames
    const a = Math.pow(Math.max(0, Math.min(1, (k - 0.4) / 0.6)), 1.6);
    const sn = a * a * (3 - 2 * a);
    // (the wrist begins to turn the muzzle toward the straw man from the draw's first frame, as the thumb hauls the hammer)
    return { h: lerp3(restH(side), levelH(side), sn), e: 30 - 18 * sn, from: 'ready', to: 'level', mix: Math.max(sn, 0.6 * ease(k / 0.4)) };
  }
  if (part === 'follow') {
    // the recoil: up and back at once (the first two frames), then held a moment and easing
    const a = Math.min(1, k / 0.22);
    const kick = (1 - Math.pow(1 - a, 3)) * (1 - 0.35 * ease((k - 0.3) / 0.7));
    return { h: lerp3(levelH(side), kickH(side), kick), e: 12 + 22 * kick, from: 'level', to: 'kick', mix: kick };
  }
  // home: rolled down to the hip
  const a = ease(k);
  const from = lerp3(levelH(side), kickH(side), 0.65);
  const mid = add(lerp3(from, restH(side), 0.5), [1.5 * T, side * 2.5 * T, -1.0 * T]);
  return { h: lerp3(lerp3(from, mid, a), lerp3(mid, restH(side), a), a), e: 26 + 4 * a, from: 'kick', to: 'ready', mix: a };
}

export function aim3(name: Aim3, side: 1 | -1, c: Ctx): V3 {
  void side; void c;
  // (at his hip a little low; on the mark level, straight out from its own shoulder; kicked, straight up off it)
  return ahead3(name === 'ready' ? -6 : name === 'level' ? 0 : 42)();
}

/** The body through one shot: side-on (0 to 1), sunk, leaning in (+) or rocked back (-), the kick's jolt. */
function body3(u: number): { side: number; sink: number; lean: number; jolt: number } {
  const { part, k } = part3(u);
  if (part === 'pre' || part === 'done') return { side: 0, sink: 0, lean: 0, jolt: 0 };
  if (part === 'draw') {
    const a = ease(Math.min(1, k / 0.75));
    return { side: a, sink: a, lean: 0.6 * a, jolt: 0 };
  }
  if (part === 'follow') {
    const j = Math.min(1, k / 0.15) * (1 - ease((k - 0.15) / 0.85));
    return { side: 1 - 0.15 * ease(k), sink: 1 + 0.35 * j, lean: 0.6 - 1.6 * j - 0.3 * ease(k), jolt: j };
  }
  const a = ease(k);
  return { side: 0.85 * (1 - a), sink: (1 - a), lean: 0.3 * (1 - a) - 0.3 * (1 - a), jolt: 0 };
}

/** Whether he is painted for the game: what leaves him (the bullets, their bursts, the nova on the floor) is left out, laid by the game where it is. */
export const GAME = { on: false };
export const tap3At = (t: number): Moment => shotsAt(t, 1, -1, TAP3_AT);
/** ONE SHOT AND THE NEXT: the wand of side `s1` (1 his left, -1 his right), and `gap` seconds after it has begun to draw the other's, `s2` (0: none). December's film is his left, then his right, half a second on. */
export function shotsAt(t: number, s1: 1 | -1, s2: 1 | -1 | 0, gap: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  const u1 = t;
  const u2 = s2 ? t - gap : -9;
  const uL = s1 > 0 ? u1 : u2;
  const uR = s1 > 0 ? u2 : u1;
  const bL = body3(u1);
  const bR = body3(u2);
  // (the body passes from the first shot to the second as the second draw begins: no dead stop between them)
  const hand = u2 > 0 ? ease(Math.min(1, u2 / 0.14)) : 0;
  const mix = (x: number, y: number): number => x * (1 - hand) + y * hand;
  // side-on: for the left wand, his left shoulder to the straw man (twist -); for the right, his right (twist +)
  const turn = mix(-s1 * bL.side, s1 * bR.side);
  const sink = mix(bL.sink, bR.sink);
  const lean = mix(bL.lean, bR.lean);
  const jolt = Math.max(bL.jolt, bR.jolt);
  const sideW = mix(s1, -s1);
  pose.twist = 44 * turn;
  pose.yaw = (FIGHT.yaw as number) + 10 * turn;
  pose.side = 3 * turn;
  pose.roll = -2.5 * turn;
  pose.pitch = (FIGHT.pitch as number) + 7 * lean;
  pose.px = (FIGHT.px as number) + 1.4 * T * lean;
  pose.py = 1.1 * T * sideW * Math.abs(turn);
  pose.pz = (FIGHT.pz as number) - 2.6 * T * sink;
  // his eyes on the straw man over the wand; the hat's brim jolted up by the kick
  pose.faceTurn = -2 - 30 * turn;
  pose.faceUp = 4 + 9 * jolt;
  const L = arm3(1, uL);
  const R = arm3(-1, uR);
  pose.lhIn = 1;
  [pose.lhx, pose.lhy, pose.lhz] = L.h;
  pose.le = L.e;
  pose.rhIn = 1;
  [pose.rhx, pose.rhy, pose.rhz] = R.h;
  pose.re = R.e;
  const aimOf = (side: 1 | -1, a: ReturnType<typeof arm3>) => (c: Ctx): V3 => slerp(aim3(a.from, side, c), aim3(a.to, side, c), a.mix);
  // (the coat swung the other way as he turns, thrown back and jolted by each kick, settling)
  const sw: V3 = [-1.2 * T - 2.2 * T * jolt + 0.8 * T * lean, -2.0 * T * turn, 0.6 * T + 1.4 * T * jolt];
  return {
    pose, aimL: aimOf(1, L), aimR: aimOf(-1, R), sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62, pistol: 1,
    glow: (at) => ([[1, uL], [-1, uR]] as [1 | -1, number][]).flatMap(([side, u0]): Light[] => {
      const tip = side > 0 ? at.tipL : at.tipR, { part, k } = part3(u0), out: Light[] = [], age = u0 - TK3.draw;
      if (part === 'draw' && k > 0.45) out.push({ k: 'bloom', at: tip, r: 2.6 + (3.2 * (k - 0.45)) / 0.55 });
      if (age < -1e-6 || age > 0.62) return out;
      // (the shot went off where the wand's end was then, the way it lay; there its fire stays as the wand is thrown up out of it)
      if (age < 3 * FR - 1e-6) { const q = side > 0 ? 0 : 1, then = shotsAt(t - age, s1, s2, gap), end = at.tips(then)[q]; out.push({ k: 'flare', at: end, dir: norm(add(mul(at.ways(then)[q], 0.8), mul(norm(sub(TARGET, end)), 0.2))), i: Math.min(2, Math.floor(age / FR + 1e-6)), seed: side > 0 ? 3 : 6 }); }
      if (age > FR && age < 0.6) out.push({ k: 'smoke', at: curl(tip, Math.max(0, age - 0.24), age, 24), w: 2.7, u: age / 0.6 });
      return out;
    }),
    fx: (c, at) => {
      for (const [side, u0] of [[1, uL], [-1, uR]] as [1 | -1, number][]) {
        const tip = side > 0 ? at.tipL : at.tipR;
        const { part, k } = part3(u0);
        // THE TELL: cyan drawn in to the tip as the hammer comes back, a point growing there
        if (part === 'draw' && k > 0.45) {
          const g = (k - 0.45) / 0.55;
          spark(c, tip, 0.35 + 0.65 * g, 2 + 3 * g, 0.5);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * 2 * Math.PI + 4 * g + side;
            const r = 6 * (1 - g) + 0.8;
            spark(c, add(tip, [0, Math.cos(a) * r, Math.sin(a) * r]), 0.32, 0, 0.25);
          }
        }
        const age = u0 - TK3.draw;
        if (age < -1e-6 || age > 0.62) continue;
        const pf = shotsAt(t - age, s1, s2, gap).pose;
        const sh = solve(SS_B, { ...standing(SS_B), ...pf } as Posed);
        const handF = side > 0 ? sh.handL : sh.handR;
        const dir0 = norm(sub(TARGET, handF));
        const tip0 = add(handF, mul(dir0, 12));
        const far = Math.hypot(...sub(TARGET, tip0));
        const dir = norm(sub(TARGET, tip0));
        // THE FLASH, the strike's frame and two after: a white-hot point, a ring of runes blown out of the muzzle
        if (age < 3 * FR - 1e-6) {
          const q = age / (3 * FR);
          spark(c, add(tip, mul(dir, 1.4)), 2.2 - 1.1 * q, 11 - 5 * q, 0.85);
          const s2 = norm(cross(dir, [0, 0, 1]));
          const u2 = norm(cross(s2, dir));
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * 2 * Math.PI + side;
            const r = 2.2 + 3.6 * q;
            spark(c, add(add(tip, mul(dir, 1.8 + 1.6 * q)), add(mul(s2, Math.cos(a) * r), mul(u2, Math.sin(a) * r))), 0.45, 0, 0.3);
          }
        }
        // THE SMOKE: cyan curling up off the tip after the kick, drifting and thinning
        if (age > FR && age < 0.6) {
          for (let i = 0; i < 5; i++) {
            const a2 = age - i * 0.05;
            if (a2 < 0) continue;
            const p = add(tip, [Math.sin(a2 * 14 + i) * 1.6, Math.cos(a2 * 11 + i) * 1.2, 2 + a2 * 22]);
            spark(c, p, Math.max(0.25, 0.6 - a2 * 0.8), 0, 0.2);
          }
        }
        // (in the game what flies is a thing of its own: `bullet`, `burst`)
        if (GAME.on) continue;
        // THE BULLET: a streak to the straw man's chest in two frames, then its burst there
        const d = Math.min(far, 4 + far * (age / (2 * FR)));
        if (d < far - 0.5) {
          const s3 = norm(cross(dir, [0, 0, 1]));
          for (let j = 0; j < 18; j++) {
            const dd = d - j * 1.1;
            if (dd < 2) continue;
            spark(c, add(tip0, mul(dir, dd)), Math.max(0.3, 1.05 - j * 0.045), j === 0 ? 5 : 0, 0.6);
            if (j > 3 && j % 4 === 0) for (const sd of [1, -1]) spark(c, add(add(tip0, mul(dir, dd - 1)), mul(s3, sd * 2.2)), 0.3, 0, 0.2);
          }
        } else {
          const kk = Math.max(0, age - 2 * FR) / (5 * FR);
          if (kk < 1) {
            spark(c, sub(TARGET, mul(dir, 1.5)), 0.8 * (1 - kk) + 0.3, 5 * (1 - kk), 0.7);
            for (let i = 0; i < 9; i++) {
              const a = rnd(i, side) * Math.PI;
              const out = norm(add(mul(dir, -0.6 - 0.4 * Math.abs(rnd(i, 7))), [0, Math.cos(a) * 0.9, Math.sin(a) * 0.9 + 0.3]));
              for (let j = 0; j < 4; j++) {
                const r = 2 + 11 * kk - j * (1.2 + 2 * kk);
                if (r < 1.5) continue;
                spark(c, add(sub(TARGET, mul(dir, 1.5)), add(mul(out, r), [0, 0, -6 * kk * kk])), Math.max(0.25, 0.55 * (1 - kk) - j * 0.08), 0, 0.3);
              }
            }
          }
        }
      }
    },
  };
}

/**
 * THE RELOAD, after the sixth shot (his pick: "Six spell-shots, then reload", a flashy reload that sparks a nova). The kit's
 * reload is 1.5 s (heroes/spellslinger_class.gd, c0e417b9e) and its nova goes off at its END, as the wands snap full, 2.2
 * tiles round him: so the snap is frame 46 (1.5 s), and the ring runs out along the floor to its true reach after it.
 *   0.00-0.20  TIPPED UP: both pistols brought in before his chest, muzzles to the sky, as a man opens a revolver;
 *   0.20-0.40  SHAKEN OUT: one hard jolt down; three spent charges drop from each, fall to the floor and die there;
 *   0.42-1.06  SPUN: twice round on each hand, the far one a quarter turn behind, the way he whirls the one when he stands (his
 *              arm stirs the ring, the wand never more than 45 degrees off his forearm: his fist never lets go, Movement 10);
 *   1.06-1.34  COCKED: both drawn back high beside his shoulders, muzzles up and back, his weight coiled back and up;
 *   1.34-1.50  SNAPPED: both thrown level at the straw man, his weight driven down through his legs; on the snap THE NOVA;
 *   1.50-1.83  the ring runs out and dies; the kick of it settles, and he is back in his stance (the tap's first frame).
 * It starts on the tap's last frame and ends on its first, pixel for pixel.
 */
export const RL2 = { up: 0.2, jolt: 0.27, shake: 0.4, spin0: 0.42, spin1: 1.06, cock: 1.34, snap: 1.5, settle: 1.83 };

export const RELOAD_LONG = 1.9;

/** The nova's reach: the kit's 2.2 tiles, a tile being 39.19 of his units on the floor (as the films lay floor 1). */
export const NOVA_R = 2.2 * 39.19;

/** The tap's last moment (where the reload starts) and its first (where it ends). */
const TAP_END = (Math.round(TAP3_LONG / FR) - 1) * FR;

/** The rest pose's chest axes, for hands placed in the chest's own way and then held along the figure's (`...In` 1). */
const REST_CHEST: { f: V3; l: V3; u: V3 } = (() => {
  const sk = solve(SS_B, { ...standing(SS_B), ...FIGHT } as Posed);
  const [f, l, u] = sk.upper as unknown as [V3, V3, V3];
  return { f, l, u };
})();

const chestToFig = (v: V3): V3 => add(mul(REST_CHEST.f, v[0]), add(mul(REST_CHEST.l, v[1]), mul(REST_CHEST.u, v[2])));

/** A hand before his chest, the pistol tipped up (from its shoulder, the figure's axes). */
const tipUpH = (side: 1 | -1): V3 => chestToFig([0.44 * ARM_L, side * 0.6 * T, -0.24 * ARM_L]);

/** Drawn back high beside his shoulder, cocked. */
const cockH = (side: 1 | -1): V3 => chestToFig([0.32 * ARM_L, side * 1.0 * T, -0.06 * ARM_L]);

/** The whirl's ring for either hand (the standing whirl's, `spinAt`, for his right; seen in a mirror for his left). */
const spinH = (side: 1 | -1, phi: number): { h: V3; aim: Dir; re: number } => {
  const q = spinAt(phi);
  const m = (v: V3): V3 => (side < 0 ? v : [v[0], -v[1], v[2]]);
  const a = m(q.aim);
  return { h: chestToFig(m(q.h)), aim: [a[0], a[1], a[2]], re: q.re };
};

/** (a quarter turn more than two: the ring ends with the muzzle up and away, never pointed at the eye as it slows) */
const SPIN_X = Math.PI / 2;

const ease3 = (u: number): number => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);

export function reload2At(t: number): Moment {
  // (the ends ARE the tap's own frames: the last it shows, and its first; nothing of the reload's lights on them)
  if (t <= 1e-6) return { ...tap3At(TAP_END), fx: undefined };
  if (t >= RL2.settle - 1e-6) return { ...tap3At(0), fx: undefined };
  const pose: Partial<Bones> = { ...FIGHT };
  // THE BODY: coiled back and up as he cocks, driven down and in on the snap, the kick of the nova, home
  const jolt1 = rise(t, RL2.up, RL2.jolt) * (1 - rise(t, RL2.jolt, RL2.shake));
  const coil = rise(t, RL2.spin1 - 0.04, RL2.cock) * (1 - rise(t, RL2.cock, RL2.snap - 0.03));
  const drive = rise(t, RL2.cock + 0.04, RL2.snap) * (1 - rise(t, RL2.snap + 0.06, RL2.settle));
  const kick = t >= RL2.snap ? Math.exp(-(t - RL2.snap) * 14) * Math.min(1, (t - RL2.snap) / FR + 0.5) : 0;
  const spinU = Math.max(0, Math.min(1, (t - RL2.spin0) / (RL2.spin1 - RL2.spin0)));
  const dance = Math.sin(spinU * Math.PI * 4) * Math.sin(spinU * Math.PI) * (t > RL2.spin0 && t < RL2.spin1 ? 1 : 0);
  const sink = 0.55 * jolt1 + 1.1 * drive + 0.35 * kick - 0.25 * coil;
  const lean = -0.6 * coil + 0.9 * drive - 0.5 * kick;
  pose.twist = 9 * dance;
  pose.yaw = (FIGHT.yaw as number) + 4 * dance;
  pose.pitch = (FIGHT.pitch as number) + 7 * lean;
  pose.px = (FIGHT.px as number) + 1.4 * T * lean;
  pose.py = 0.6 * T * dance;
  pose.pz = (FIGHT.pz as number) - 2.6 * T * sink;
  // his eyes stay on the straw man; the hat's brim comes late: jolted by the snap a beat after it, settling
  const late = t - 2 * FR >= RL2.snap ? Math.exp(-(t - 2 * FR - RL2.snap) * 9) : 0;
  pose.faceTurn = -2 - 4 * dance;
  pose.faceUp = 4 - 4 * coil + 8 * late - 3 * jolt1;
  // THE HANDS
  const hand = (side: 1 | -1): { h: V3; e: number; aim: (c: Ctx) => V3 } => {
    const rest = restH(side);
    const restAim = (c: Ctx): V3 => aim3('ready', side, c);
    const upAim = ahead3(64);
    const lag = side > 0 ? Math.PI / 2 : 0;
    if (t < RL2.up) {
      const u = ease(t / RL2.up);
      return { h: lerp3(rest, tipUpH(side), u), e: 30 - 6 * u, aim: (c) => slerp(restAim(c), upAim(), u) };
    }
    if (t < RL2.spin0) {
      // (the jolt: two frames down, hard; then up again)
      const dn = jolt1;
      return { h: add(tipUpH(side), [0, 0, -2.6 * T * dn]), e: 24, aim: (c) => slerp(upAim(), ahead3(80)(), 0.4 * dn) };
    }
    const start = spinH(side, 0);
    if (t < RL2.spin0 + 0.08) {
      const u = ease((t - RL2.spin0) / 0.08);
      return { h: lerp3(tipUpH(side), start.h, u), e: 24 + (start.re - 24) * u, aim: (c) => slerp(upAim(), inChest(c, start.aim), u) };
    }
    if (t < RL2.spin1) {
      const u = (t - RL2.spin0 - 0.08) / (RL2.spin1 - RL2.spin0 - 0.08);
      const k = 0.5 * u + 0.5 * ease(u);
      // (the far wand a quarter turn behind the near one, caught up by the end)
      const phi = -(4 * Math.PI + SPIN_X) * k - lag * Math.sin(Math.PI * u);
      const q = spinH(side, phi);
      return { h: q.h, e: q.re, aim: (c) => inChest(c, q.aim) };
    }
    const end = spinH(side, -(4 * Math.PI + SPIN_X));
    const cockAim = (c: Ctx): V3 => inChest(c, [-0.3, side * 0.18, 1]);
    const levelAim = (c: Ctx): V3 => aim3('level', side, c);
    if (t < RL2.cock) {
      const u = ease((t - RL2.spin1) / (RL2.cock - RL2.spin1));
      // (out of the ring the muzzle is swung up first, then back: never across the line to the eye)
      const mid = (c: Ctx): V3 => inChest(c, [0.1, side * 0.35, 1]);
      return { h: lerp3(end.h, cockH(side), u), e: end.re + (40 - end.re) * u, aim: (c) => (u < 0.5 ? slerp(inChest(c, end.aim), mid(c), u * 2) : slerp(mid(c), cockAim(c), u * 2 - 1)) };
    }
    if (t < RL2.snap) {
      // THE SNAP: slow out of the cock, then thrown, quickest at the end, stopped dead on the level
      const u = Math.pow((t - RL2.cock) / (RL2.snap - RL2.cock), 2.2);
      return { h: lerp3(cockH(side), levelH(side), u), e: 40 - 28 * u, aim: (c) => slerp(cockAim(c), levelAim(c), u) };
    }
    // the nova's kick: the fists bounced up a little and back down; then rolled down home
    const home = rise(t, RL2.snap + 0.16, RL2.settle);
    const up: V3 = [-0.8 * T * kick, 0, 1.6 * T * kick];
    return { h: add(lerp3(levelH(side), rest, home), up), e: 12 + 18 * home, aim: (c) => slerp(levelAim(c), restAim(c), home) };
  };
  const L = hand(1);
  const R = hand(-1);
  pose.lhIn = 1;
  [pose.lhx, pose.lhy, pose.lhz] = L.h;
  pose.le = L.e;
  pose.rhIn = 1;
  [pose.rhx, pose.rhy, pose.rhz] = R.h;
  pose.re = R.e;
  const whirling = t >= RL2.spin0 + 0.08 && t < RL2.spin1;
  // THE COAT AND SMOCK come late: swung round by the spin, flung back by the coil, thrown forward a beat after the snap
  const gust = rise(t, RL2.spin0, RL2.spin1) * (1 - rise(t, RL2.spin1, RL2.cock + 0.1));
  const flut = Math.sin(t * 2 * Math.PI * 3.1) * 0.6 * gust;
  const fling = t - 3 * FR >= RL2.snap ? Math.exp(-(t - 3 * FR - RL2.snap) * 7) : 0;
  const sw: V3 = [-1.2 * T - (2.2 + flut) * gust * T - 1.2 * T * coil + 1.8 * T * fling, (1.4 + flut) * gust * T * Math.sign(dance || 1), 0.6 * T + 2.4 * T * gust + 2.6 * T * fling];
  // THE RUNES round each muzzle: on from where the tap left them, spun hard with the wands, round whole turns to where it starts
  const o0 = tap3At(TAP_END).orbit;
  const o1 = 2 * Math.PI * Math.ceil((o0 + 4 * Math.PI) / (2 * Math.PI));
  const orbit = o0 + (o1 - o0) * rise(t, 0, RL2.settle);
  return {
    pose, aimL: (c) => L.aim(c), aimR: (c) => R.aim(c), sway: sw, orbit, capR: whirling ? 45 : 62, pistol: 1 - rise(t, RL2.up, RL2.shake) + rise(t, RL2.cock + 0.06, RL2.snap),
    // (the left fist rolled 50 degrees on its wand as the spin ends and it is drawn back: seen from its narrow side it was only
    // 4 by 4, ruling A)
    rollL: -50 * rise(t, RL2.spin1 - 0.16, RL2.spin1 - 0.04) * (1 - rise(t, RL2.cock - 0.1, RL2.cock + 0.04)),
    fx: (c, at) => reloadLights(c, at, t, reload2At, 0),
    glow: (at) => reloadGlow(at, t, reload2At, 0),
  };
}
/** The reload's lights, whole: a torn arc behind each spinning muzzle; the six spent charges, a chip of light each, that fall and die on the floor; the snap. */
function reloadGlow(at: Held, t: number, self: (t: number) => Moment, drift: number): Light[] {
  const out: Light[] = [], from = RL2.spin0 + 0.08, flung = RL2.jolt + FR;
  if (t >= from && t < RL2.spin1) { const was = Array.from({ length: 9 }, (_, j) => at.tips(self(Math.max(from, t - j * FR * 0.2)))); for (const q of [0, 1] as const) out.push({ k: 'trail', at: was.map((w) => w[q]), w: 4.6, hot: 0.6, seed: q + Math.round(t / FR) }); }
  if (t >= flung) {
    const sk = solve(SS_B, { ...standing(SS_B), ...self(flung).pose } as Posed), g = 320 * T;
    for (const side of [1, -1] as const) for (let i = 0; i < 3; i++) {
      const dt = t - flung - i * 0.025, p0: V3 = add(side > 0 ? sk.handL : sk.handR, [0.6 * rnd(i, side), side * (0.8 + 0.5 * i), 2.5]), v: V3 = [4 + 6 * rnd(i, side + 5), side * (16 + 6 * Math.abs(rnd(i, side + 9))), 8];
      if (dt < 0) continue;
      const land = (v[2] + Math.sqrt(v[2] * v[2] + 2 * g * (p0[2] - 0.4))) / g, td = Math.min(dt, land), die = (dt - land) / 0.25, p: V3 = [p0[0] + v[0] * td - drift * dt, p0[1] + v[1] * td, Math.max(0.5, p0[2] + v[2] * td - 0.5 * g * td * td)];
      if (die < 1) out.push({ k: 'chip', at: p, dir: die < 0 ? [v[0], v[1], v[2] - g * td] : [v[0], v[1], 0], long: die < 0 ? 5.2 : 4.2 - 1.6 * die, wide: 2.8, t: die < 0 ? 5 : die < 0.4 ? 4 : 3 });
    }
  }
  if (t >= RL2.snap - 1e-6 && t < RL2.snap + 3 * FR) { const k = (t - RL2.snap) / (3 * FR); for (const q of [at.tipL, at.tipR]) out.push({ k: 'bloom', at: q, r: 7 - 3.6 * k }); }
  return out;
}
/** The reload's lights at `t`: the arcs, the spent charges, the snap's flare, the nova. `self`: the move they belong to; `drift`: how fast the floor goes back under him. */
function reloadLights(c: Ctx, at: { tipL: V3; tipR: V3 }, t: number, self: (t: number) => Moment, drift: number): void {
  const whirling = t >= RL2.spin0 + 0.08 && t < RL2.spin1;
  // THE ARCS OF LIGHT behind both spinning muzzles
  if (whirling) {
    for (let j = 1; j <= 8; j++) {
      const tt = t - j * FR * 0.12;
      if (tt < RL2.spin0 + 0.08) break;
      const q = self(tt);
      for (const side of [1, -1] as const) spark(c, tipOf(q.pose, side < 0, side > 0 ? q.aimL : q.aimR), Math.max(0.34, 0.75 - j * 0.05), j % 3 === 1 ? 2.4 : 0, 0.3);
    }
  }
  // THE SPENT CHARGES: three from each, dropped out of the cylinder at the jolt's bottom, falling, dying on the floor
  const out = RL2.jolt + FR;
  if (t >= out) {
    const q = self(out);
    const sk = solve(SS_B, { ...standing(SS_B), ...q.pose } as Posed);
    for (const side of [1, -1] as const) {
      const hnd = side > 0 ? sk.handL : sk.handR;
      for (let i = 0; i < 3; i++) {
        const dt = t - out - i * 0.025;
        if (dt < 0) continue;
        const p0: V3 = add(hnd, [0.6 * rnd(i, side), side * (0.8 + 0.5 * i), 2.5]);
        // (flicked out to his side by the shake, as spent brass is: so it falls clear of his coat and lands beside his feet)
        const v: V3 = [4 + 6 * rnd(i, side + 5), side * (16 + 6 * Math.abs(rnd(i, side + 9))), 8];
        const g = 320 * T;
        let z = p0[2] + v[2] * dt - 0.5 * g * dt * dt;
        const tLand = (v[2] + Math.sqrt(v[2] * v[2] + 2 * g * (p0[2] - 0.4))) / g;
        const td = Math.min(dt, tLand);
        const p: V3 = [p0[0] + v[0] * td - drift * dt, p0[1] + v[1] * td, 0];
        if (dt < tLand) { z = Math.max(0.4, z); spark(c, [p[0], p[1], z], 0.55, 1.8, 0.4); }
        else {
          const die = (dt - tLand) / 0.25;
          if (die < 1) spark(c, [p[0], p[1], 0.4], 0.55 * (1 - 0.6 * die), 1.8 * (1 - die), 0.4 * (1 - die));
        }
      }
    }
  }
  // THE SNAP: a short flare at each muzzle as it stops dead
  if (t >= RL2.snap - 1e-6 && t < RL2.snap + 2 * FR) {
    const k = (t - RL2.snap) / (2 * FR);
    for (const tip of [at.tipL, at.tipR]) spark(c, tip, 1.3 - 0.6 * k, 7 - 3 * k, 0.7);
  }
  // THE NOVA: a ring of cyan bursting out along the floor from his feet to the kit's reach, true round on the floor,
  // sparks thrown up off it, thinning as it goes, gone before he is home
  const age = t - RL2.snap;
  if (!GAME.on && age >= -1e-6 && age < 0.3) {
    const { s } = c.w;
    const ctr: V3 = [(s.ankleL[0] + s.ankleR[0]) / 2, (s.ankleL[1] + s.ankleR[1]) / 2, 0.3];
    const r = 3 + (NOVA_R - 3) * ease3(age / 0.2);
    const fade = Math.max(0, Math.min(1, (age - 0.2) / 0.1));
    const n = Math.max(24, Math.round((2 * Math.PI * r) / 1.6));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI;
      const p: V3 = [ctr[0] + Math.cos(a) * r, ctr[1] + Math.sin(a) * r, 0.3];
      spark(c, p, 0.8 * (1 - fade) + 0.25, i % 6 === 0 ? 3 * (1 - fade) : 0, 0.45 * (1 - fade));
      if (i % 9 === 0 && age < 0.2) spark(c, add(p, [0, 0, 2 + 10 * (age / 0.2)]), 0.4, 0, 0.3);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// WHAT ONLY THE GAME ASKS FOR, made of the same moves

/** HE RELOADS AS HE RUNS: his running legs and hips under the reload's own arms, wands and eyes. `quick`: how much quicker than drawn the game plays it, so that his feet still grip. */
export function reloadRunAt(t: number, quick: number): Moment {
  const r = reload2At(Math.min(t, RL2.settle - 1e-3)), g = runAt(t / quick), p: Partial<Bones> = { ...g.pose };
  for (const k of ['lhIn', 'lhx', 'lhy', 'lhz', 'le', 'rhIn', 'rhx', 'rhy', 'rhz', 're'] as const) (p as Record<string, number | undefined>)[k] = r.pose[k];
  p.twist = (g.pose.twist as number) * 0.45 + ((r.pose.twist as number) ?? 0);
  return { ...r, pose: p, sway: g.sway, fx: (c, at) => reloadLights(c, at, t, (q) => reloadRunAt(q, quick), RUN_CARRY / quick), glow: (at) => reloadGlow(at, t, (q) => reloadRunAt(q, quick), RUN_CARRY / quick) };
}
/** From one way a wand points to another, by way of straight up before him. */
const rolledUp = (a: V3, b: V3, k: number): V3 => { const top = norm([0.3, 0, 1]), q = slerp(a, top, Math.min(1, k * 1.7)); return slerp(q, b, ease(Math.max(0, (k - 0.35) / 0.65))); };
/** Between two moments of his, `k` of the way: his bones, his hands told from their own shoulders (`out`: carried forward round what lies between, so far at the middle), his wands' ways. */
function between2(A: Moment, B: Moment, k: number, how: { kl?: number; kr?: number; out?: number; rolled?: boolean; lift?: number } = {}): Moment {
  const a = { ...standing(SS_B), ...A.pose } as Posed, b = { ...standing(SS_B), ...B.pose } as Posed, p: Record<string, number> = {}, kl = how.kl ?? k, kr = how.kr ?? k;
  for (const n of Object.keys(b) as (keyof Posed)[]) p[n] = ((a[n] as number) ?? 0) + (((b[n] as number) ?? 0) - ((a[n] as number) ?? 0)) * k;
  const s = [solve(SS_B, a), solve(SS_B, b)], h = (q: 0 | 1, left: boolean): V3 => (left ? sub(s[q].handL, s[q].shoulderL) : sub(s[q].handR, s[q].shoulderR)), bulge = (v: number): V3 => [(how.out ?? 0) * Math.sin(Math.PI * v), 0, 0];
  const l = add(lerp3(h(0, true), h(1, true), kl), mul(bulge(kl), 0.6)), r = add(lerp3(h(0, false), h(1, false), kr), bulge(kr)), go = how.rolled ? rolledUp : slerp;
  Object.assign(p, { lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], le: (a.le as number) + ((b.le as number) - (a.le as number)) * kl, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], re: (a.re as number) + ((b.re as number) - (a.re as number)) * kr });
  // (each foot set by a small step, the one and then the other)
  const up = how.lift ?? 1.3;
  p.lfz += up * Math.sin(Math.PI * Math.min(1, k * 2)); p.rfz += up * Math.sin(Math.PI * Math.max(0, k * 2 - 1));
  return { pose: p as Partial<Bones>, orbit: A.orbit + (B.orbit - A.orbit) * k, sway: lerp3(A.sway, B.sway, k), pistol: (A.pistol ?? 0) * (1 - k) + (B.pistol ?? 0) * k, rollR: (A.rollR ?? 0) * (1 - k) + (B.rollR ?? 0) * k, aimL: (c, d) => go(A.aimL(c, d), B.aimL(c, d), kl), aimR: (c, d) => go(A.aimR(c, d), B.aimR(c, d), kr) };
}
/** HIS STANCE between shots, both hands waiting at their own hips. */
const WAITS: Moment = { pose: { ...FIGHT, lhIn: 1, lhx: restH(1)[0], lhy: restH(1)[1], lhz: restH(1)[2], le: 30, rhIn: 1, rhx: restH(-1)[0], rhy: restH(-1)[1], rhz: restH(-1)[2], re: 30 }, aimL: ahead3(-6), aimR: ahead3(-6), sway: [-1.2 * T, 0, 0.6 * T], orbit: 0, pistol: 1 };

/**
 * AT REST, four seconds round: ready and at his ease. His boots a little apart, his weight on his right leg, that hip out; both arms hang at their own sides, the elbows a little bent and clear of
 * the coat, a wand low at each hip, muzzles ahead and a little down; the coat falls open. He breathes, twice a round; once the brim dips; once the fingers of his right hand settle on the grip anew.
 */
export const REST_LONG = 4;
export function restAt(t: number): Moment {
  const W = (2 * Math.PI * t) / REST_LONG, b = Math.sin(2 * W), dip = rise(t, 1.0, 1.35) - rise(t, 1.6, 2.1), lean = Math.sin(W), grip = rise(t, 2.45, 2.65) - rise(t, 2.8, 3.1), flick = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 2.5) / 0.5)));
  const pose: Partial<Bones> = {
    yaw: -10, pitch: 1, roll: 6 + 0.8 * lean, side: -7.5 - 0.8 * lean, twist: 8, bend: 1 - 1.3 * b, hunch: SS_HUNCH * 0.7, shrug: 0.02 + 0.05 * b,
    px: 0, py: -1.7 * T - 0.35 * T * lean, pz: -1.6 * T + 0.18 * T * b, faceTurn: -3 + 5 * lean, faceUp: 3 + 0.8 * b - 15 * dip, faceTilt: 2.5,
    lfx: 4.2 * T, lfy: 3.8 * T, lft: 24, lk: 24, rfx: -1.4 * T, rfy: -1.2 * T, rft: -22, rk: -16,
    lhIn: 1, lhx: ARM_L * 0.27, lhy: 5.0 * T, lhz: -ARM_L * 0.845 + 0.25 * T * b, le: 30, rhIn: 1, rhx: ARM_L * 0.27 + 0.5 * T * grip, rhy: -5.0 * T, rhz: -ARM_L * 0.845 + 0.25 * T * b + 1.1 * T * grip, re: 30,
  };
  return { pose, aimL: ahead3(-13 + 1.5 * b), aimR: ahead3(-13 + 1.5 * b + 13 * flick), sway: [-0.5 * T - 0.3 * T * b, 0.7 * T * Math.sin(W - 0.8), 0.3 * T], orbit: ((2 * Math.PI) / 5) * 2 * (t / REST_LONG), pistol: 1 };
}
/** HOME: out of his shooting stance to his ease, `u` 0 to 1. */
export const homeAt = (u: number): Moment => between2(WAITS, restAt(0), ease(u));
/** NOW AND THEN, nobody near: the arms crossed, one wand whirled and blown off (December's stand), gone into and out of again: `CROSSES` pictures each. */
export const CROSSES = 14;
export function crossedAt(i: number): Moment {
  const n = Math.round(IDLE_LONG / FR), go = (u: number, back: boolean): Moment => { const k = ease(u); return between2(restAt(0), idleAt(0), k, { kl: ease(Math.min(1, u / 0.8)), kr: ease(Math.max(0, (u - 0.18) / 0.82)), out: 5 * T, rolled: true, lift: back ? 1.0 : 1.3 }); };
  return i < CROSSES ? go((i + 1) / (CROSSES + 1), false) : i < CROSSES + n ? idleAt((i - CROSSES) * FR) : go(1 - (i - CROSSES - n + 1) / (CROSSES + 1), true);
}
/** THE BULLET, alone: a streak along `dir`, its head at the canvas's own point; `i` one of three pictures of it. */
export function bullet(c: Ctx, dir: V3, i: number): void {
  const s3 = norm(cross(dir, [0, 0, 1]));
  for (let j = 0; j < 18; j++) {
    spark(c, mul(dir, -j * 1.1), Math.max(0.3, 1.05 - j * 0.045), j === 0 ? 5 : 0, 0.6);
    if (j > 3 && (j + i) % 4 === 0) for (const sd of [1, -1]) spark(c, add(mul(dir, -j * 1.1 - 1), mul(s3, sd * 2.2)), 0.3, 0, 0.2);
  }
}
/** ITS BURST where it strikes, flying along `dir`; `kk` 0 to 1. */
export function burst(c: Ctx, dir: V3, kk: number, side: number): void {
  const s = norm(cross([0, 0, 1], dir));
  spark(c, mul(dir, -1.5), 0.8 * (1 - kk) + 0.3, 5 * (1 - kk), 0.7);
  for (let i = 0; i < 9; i++) {
    const a = rnd(i, side) * Math.PI, out = norm(add(mul(dir, -0.6 - 0.4 * Math.abs(rnd(i, 7))), add(mul(s, Math.cos(a) * 0.9), [0, 0, Math.sin(a) * 0.9 + 0.3])));
    for (let j = 0; j < 4; j++) {
      const r = 2 + 11 * kk - j * (1.2 + 2 * kk);
      if (r >= 1.5) spark(c, add(mul(dir, -1.5), add(mul(out, r), [0, 0, -6 * kk * kk])), Math.max(0.25, 0.55 * (1 - kk) - j * 0.08), 0, 0.3);
    }
  }
}
/** THE NOVA on the floor, `age` seconds after the snap, `reach` units at its widest. */
export function nova(c: Ctx, age: number, reach = NOVA_R): void {
  const r = 3 + (reach - 3) * ease3(age / 0.2), fade = Math.max(0, Math.min(1, (age - 0.2) / 0.1)), n = Math.max(24, Math.round((2 * Math.PI * r) / 1.6));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, p: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0.3];
    spark(c, p, 0.8 * (1 - fade) + 0.25, i % 6 === 0 ? 3 * (1 - fade) : 0, 0.45 * (1 - fade));
    if (i % 9 === 0 && age < 0.2) spark(c, add(p, [0, 0, 2 + 10 * (age / 0.2)]), 0.4, 0, 0.3);
  }
}
