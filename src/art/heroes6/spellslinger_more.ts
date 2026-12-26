// THE GUNSLINGER'S OTHER MOVES, on December's body and in his way of moving: the Fan, the roll and being struck (parked in his December file, brought in as they were but for what the game
// carries itself); struck from behind, THE WHIRL and his fall, new. And what flies from him: flashes, bullets, what is left hanging in the air.
import { FR, SS_B, SS_HUNCH, T, bolt, ease, inChest, rise, rnd, slerp, spark } from './spellslinger';
import type { Ctx, Hand, Moment } from './spellslinger';
import type { Light } from './spellslinger_anew_lights';
import { ARM_L, D2R, FIGHT, IDLE_LONG, ahead3, aim3, curl, flatAt, footAt, homeAt, restH, tipOf } from './spellslinger_moves';
import { add, cross, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Posed, V3 } from '../skeleton';

/** A hand and a wand at rest at his hip, as his shots begin and end. */
const readyH = (side: 1 | -1): V3 => restH(side);
const readyAim = (side: 1 | -1) => (c: Ctx): V3 => aim3('ready', side, c);

/**
 * HOLD: FANNING THE HAMMER (his pick: "fan the hammer, a burst at everything in front"). The near wand held low at his hip,
 * its muzzle on what is before him, braced; the far hand fans across the top of it, out and back, six times quick, each pass
 * throwing a bullet, each a little further across (from his left to his right, a fan of them over all before him); the near
 * wand bucks with each; then he lets the far hand fall away and blows the last of it off. He leans into it, low, braced on
 * both feet (the dance stilled for it).
 */
export const FAN = { brace: 0.22, n: 6, each: 0.11, after: 0.36 };

const FAN_LONG = FAN.brace + FAN.n * FAN.each + FAN.after;

/** Each fanned bullet's way: across what is before him, from his left (+) to his right (-), degrees. */
const FAN_DEG = [6, 3.5, 1, -1.5, -4, -6.5];

/** The near fist at his hip, out a little before him; the far one over it, fanning. */
const HIP_R: V3 = [ARM_L * 0.5, -1.2 * T, -ARM_L * 0.42];

/** From his left shoulder to his right one, standing (figure axes). */
const SHOULDERS_GAP: V3 = (() => {
  const st = solve(SS_B, { ...standing(SS_B), ...FIGHT } as Posed);
  return sub(st.shoulderR, st.shoulderL);
})();

export function fanAt(t: number, beats: number = FAN.n): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  const brace = rise(t, 0, FAN.brace);
  const done = rise(t, FAN.brace + beats * FAN.each, FAN_LONG - 0.06 + (beats - FAN.n) * FAN.each);
  const lean = brace * (1 - 0.6 * done);
  pose.pz = (FIGHT.pz as number) - 1.4 * T * lean;
  pose.pitch = 4 + 9 * lean;
  pose.bend = 2;
  pose.yaw = -8 - 6 * lean;
  pose.twist = 6 * lean;
  pose.faceTurn = -2 - 4 * lean;
  pose.lk = 14 + 8 * lean;
  pose.rk = -12 - 6 * lean;
  pose.lhIn = 1;
  pose.rhIn = 1;
  // which pass of the fan, and how far through it (0 out over the hammer, 0.5 swept off it, 1 back)
  const k = (t - FAN.brace) / FAN.each;
  const i = Math.floor(k);
  const fanning = t >= FAN.brace && i < beats;
  const u = fanning ? k - i : 0;
  // the near wand bucks as each is fired (at a pass's middle), down again by its end
  const buck = fanning ? Math.max(0, Math.sin(Math.PI * Math.min(1, (u - 0.45) / 0.55))) * (u > 0.45 ? 1 : 0) : 0;
  // (and the whole of him takes it: rocked back a little by every one)
  pose.bend = 2 - 5 * buck;
  pose.px = (FIGHT.px as number) - 0.9 * T * buck;
  pose.faceUp = 4 + 5 * buck;
  const R = lerp3(readyH(-1), HIP_R, brace);
  const rh = add(R, [-1.6 * T * buck, 0, 2.2 * T * buck]);
  [pose.rhx, pose.rhy, pose.rhz] = lerp3(rh, readyH(-1), done);
  pose.re = 24;
  // the far hand: from his hip over to above the near fist (its heel to the hammer), fanning back and across it, then away
  // (measured from his left shoulder: the near fist's place is from his right one, so across the gap between them)
  const over: V3 = add(add(HIP_R, SHOULDERS_GAP), [2.6 * T, 0.6 * T, 6.2 * T]);
  const sweep = fanning ? Math.sin(Math.PI * u) : 0;
  const lh0 = lerp3(readyH(1), over, brace);
  const lh = add(lh0, [(5.5 - 11 * u) * T * (fanning ? 1 : 0) * 0.9, 2.4 * T * sweep, (3.4 * (1 - sweep) + 0.4) * T * (fanning ? 1 : 0)]);
  [pose.lhx, pose.lhy, pose.lhz] = lerp3(lh, readyH(1), done);
  pose.le = 40;
  const fanAim = (deg: number) => (): V3 => norm([Math.cos(deg * D2R), Math.sin(deg * D2R), 0.02]);
  // the near muzzle turned with the fan across what is before him, bucking up with each
  const cur = fanning ? FAN_DEG[i % 6] : FAN_DEG[0];
  const nxt = fanning ? FAN_DEG[(i + 1) % 6] : FAN_DEG[0];
  const deg = cur + (nxt - cur) * ease(Math.max(0, (u - 0.6) / 0.4));
  const aimR = (c: Ctx): V3 => slerp(readyAim(-1)(c), norm(add(fanAim(t >= FAN.brace ? deg : FAN_DEG[0])(), [0, 0, 0.6 * buck])), brace * (1 - done));
  // (the far wand held in the fanning hand, over the near one and along it, its muzzle ahead too)
  const aimL = (c: Ctx): V3 => slerp(readyAim(1)(c), ahead3(16)(), brace * (1 - done));
  const sw: V3 = [-1.8 * T - 1.2 * T * lean - 0.8 * T * buck, 0.8 * T * sweep, 0.8 * T];
  return {
    pose, aimL, aimR, sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62, capL: 78, pistol: 1,
    glow: (at) => {
      const out: Light[] = [], aft = t - (FAN.brace + beats * FAN.each);
      // (the heel of his hand on the hammer: a crack of light off it, the same for its two pictures)
      for (let j = 0; j < beats; j++) { const age = t - (FAN.brace + (j + 0.45) * FAN.each); if (age > -1e-6 && age < 2 * FR - 1e-6) { const heel = add(at.s.handL, [0.6, 0, 0.8]); out.push({ k: 'bolt', a: heel, b: add(heel, [rnd(j % 6, 1) * 2.5, rnd(j % 6, 2) * 3.5, 4.6]), seed: (j % 6) * 11, n: 3, jag: 0.9, w: age < FR ? 2.2 : 1.5 }); } }
      if (aft > 0.04 && aft < 0.5) out.push({ k: 'smoke', at: curl(at.tipR, Math.max(0, aft - 0.2), Math.min(0.3, aft), 20), w: 2.6, u: aft / 0.5 });
      return out;
    },
    fx: (c, at) => {
      for (let j = 0; j < beats; j++) {
        const age = t - (FAN.brace + (j + 0.45) * FAN.each);
        if (age < -1e-6 || age > 2 * FR - 1e-6) continue;
        // the far hand's heel striking the hammer: a crack of cyan off it
        const heel = add(at.hl.c, mul(at.hl.o, 0.8));
        bolt(c, heel, add(heel, [rnd(j % 6, 1) * 2.5, rnd(j % 6, 2) * 2.5, 2.5]), (j % 6) * 11 + Math.round((age / (2 * FR)) * 3), 3, 0.6);
      }
      // THE SMOKE blown off the near muzzle as he lets the far hand fall away
      const aft = t - (FAN.brace + beats * FAN.each);
      if (aft > 0.04) {
        const f = Math.round(t / FR);
        for (let b = 0; b < 5; b++) {
          const age = aft - b * 0.05;
          if (age < 0 || age > 0.3) continue;
          const kk = age / 0.3;
          spark(c, add(at.tipR, [rnd(f - b, 3) * 1.2 * kk, rnd(f - b, 4) * 1.2 * kk, 0.8 + 6 * kk]), 0.55 - 0.3 * kk, b === 0 ? 2 : 0, 0.25);
        }
      }
    },
  };
}

/**
 * SWIPE: THE QUICK-DRAW ROLL (his pick: "a quick-draw roll"). A gunslinger's dive: he drops and pitches forward over his near
 * shoulder, tucked, the wands held in to his chest; rolls once round, low along the floor; comes up out of it on his right knee
 * with his left foot planted before him and BOTH wands thrown out, a shot from each as they clear; then rises to his stance,
 * ROLL_GO further on than he began. Moving as he does everywhere: smooth, no stop in it.
 */
const ROLL = { dive: 0.14, over: 0.5, kneel: 0.62, shot: 0.68, rise: 0.92 };

export const ROLL_LONG = 1.12;

const ROLL_GO = 26;

/** (the roll laid across the middle of the picture: begun half its way back, ended half its way on) */
const ROLL_FROM = -ROLL_GO / 2;

export const PELVIS_Z = solve(SS_B, { ...standing(SS_B), ...FIGHT } as Posed).pelvis[2] - (FIGHT.pz as number);

/** The tuck: each ankle, from the pelvis, in the body's own forward and up (it is turned with him). */
const TUCK: V3 = [4.5 * T, 0, -5.5 * T];

/** A foot going from `a` to `b` over k (0 to 1): lifted before it goes and set down from above, so that it never slides. */
function stepFoot(a: V3, b: V3, k: number, lift: number): V3 {
  const go = ease((k - 0.18) / 0.64);
  const p = lerp3(a, b, go);
  return [p[0], p[1], p[2] + lift * Math.sin(Math.PI * Math.max(0, Math.min(1, k)))];
}

export function rollAt(t: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  // HOW FAR ROUND (pitch, degrees: forward), WHERE HIS PELVIS IS (forward, up) and how low
  const dive = rise(t, 0, ROLL.dive);
  const turn = t < ROLL.dive ? 40 * dive : t < ROLL.over ? 40 + 320 * ease((t - ROLL.dive) / (ROLL.over - ROLL.dive)) : 360;
  // (still on his knee from the roll's end till he rises: his feet are planted and his legs reach no further)
  const goK = t < ROLL.over ? 0.85 * ease(t / ROLL.over) : 0.85 + 0.15 * rise(t, ROLL.rise, ROLL_LONG - 0.04);
  const x = ROLL_FROM + (FIGHT.px as number) + ROLL_GO * goK;
  // (low through the roll: the pelvis a tuck's height off the floor; up on the knee; up to his stance)
  const kneelZ = -0.32 * PELVIS_Z;
  const lowZ = 7.5 * T - PELVIS_Z;
  let z: number;
  if (t < ROLL.dive) z = (FIGHT.pz as number) + (lowZ * 0.6 - (FIGHT.pz as number)) * dive;
  else if (t < ROLL.over) {
    const u = (t - ROLL.dive) / (ROLL.over - ROLL.dive);
    z = lowZ * 0.6 + (lowZ - lowZ * 0.6) * Math.sin(Math.PI * Math.min(1, u * 1.2)) + (kneelZ - lowZ * 0.6) * ease((u - 0.7) / 0.3);
  } else z = kneelZ + ((FIGHT.pz as number) - kneelZ) * rise(t, ROLL.rise - 0.06, ROLL_LONG);
  pose.px = x;
  pose.pz = z;
  pose.pitch = (turn % 360) + (t >= ROLL.over ? 4 + 6 * (1 - rise(t, ROLL.rise - 0.06, ROLL_LONG)) : 0);
  pose.yaw = -8;
  pose.roll = t < ROLL.over ? 10 * Math.sin(Math.PI * Math.min(1, t / ROLL.over)) : 0;
  pose.twist = 0;
  pose.bend = t < ROLL.over ? 18 * Math.sin(Math.PI * Math.min(1, t / ROLL.over)) : 2;
  pose.faceUp = t < ROLL.over ? -10 : 4;
  // THE FEET: tucked with him as he rolls (from his pelvis, turned with him, never below the floor); planted as he comes up
  // (left before him, flat; right behind, its knee down on the floor, the toes tucked under), where they then stay; stepped
  // back under him as he rises. Every move of a foot that is on the floor lifts it first (stepFoot): none slides.
  const pr = (pose.pitch as number) * D2R;
  const rot = (v: V3): V3 => [v[0] * Math.cos(pr) + v[2] * Math.sin(pr), v[1], -v[0] * Math.sin(pr) + v[2] * Math.cos(pr)];
  const pel: V3 = [x, 0, PELVIS_Z + z];
  const tuck = add(pel, rot(TUCK));
  const ank = SS_B.ankle;
  const S0L: V3 = [ROLL_FROM + (FIGHT.lfx as number), FIGHT.lfy as number, 0];
  const S0R: V3 = [ROLL_FROM + (FIGHT.rfx as number), FIGHT.rfy as number, 0];
  const L1: V3 = [S0L[0] + ROLL_GO, S0L[1], 0];
  const R1: V3 = [S0R[0] + ROLL_GO, S0R[1], 0];
  const plantL: V3 = [ROLL_FROM + ROLL_GO * 0.85 + (FIGHT.px as number) + 7 * T, 1.8 * T, 0];
  // (the back foot kneeling, its toes tucked under: tipped KNEEL_P, its toe on the floor, so its ankle is up off it: footAt)
  const rk0 = footAt(-1, 'toe', flatAt(-1, 'toe', ROLL_FROM + ROLL_GO * 0.85 + (FIGHT.px as number) - 9 * T, -1.6 * T, 0), 40, 0);
  const plantR: V3 = [rk0.x, rk0.y, rk0.z];
  const set = (side: 1 | -1, p: V3, pitchF: number, k: number) => {
    if (side > 0) [pose.lfx, pose.lfy, pose.lfz, pose.lfp, pose.lk] = [p[0], p[1], p[2], pitchF, k];
    else [pose.rfx, pose.rfy, pose.rfz, pose.rfp, pose.rk] = [p[0], p[1], p[2], pitchF, k];
  };
  const tuckOf = (side: 1 | -1): V3 => {
    const q = add(tuck, [0, side * 2.2 * T - side * SS_B.stance, -ank]);
    return [q[0], q[1], Math.max(1.2 * T, q[2])];
  };
  if (t < ROLL.dive * 0.6) {
    // (pushing off: both feet still where they stood)
    set(1, S0L, 0, 14);
    set(-1, S0R, 0, -12);
  } else if (t < ROLL.over + 0.12) {
    const k = rise(t, ROLL.dive * 0.6, ROLL.dive + 0.08);
    // (off the floor into the tuck: lifted first)
    const l = stepFoot(S0L, tuckOf(1), k, 2 * T);
    const r = stepFoot(S0R, tuckOf(-1), k, 2 * T);
    // (coming out of it: each foot taken over to where it is planted, then set down on it from above)
    const out = rise(t, ROLL.over - 0.1, ROLL.over + 0.12);
    const land = (from: V3, to: V3): V3 => {
      const xy = ease(Math.min(1, out * 1.6));
      const zz = from[2] * (1 - ease(Math.max(0, (out - 0.55) / 0.45)));
      return [from[0] + (to[0] - from[0]) * xy, from[1] + (to[1] - from[1]) * xy, zz];
    };
    // (each foot turned with him only once it is off the floor: k, its lift)
    const off = ease(Math.min(1, k / 0.35));
    set(1, land(l, plantL), -(pose.pitch as number) * (1 - out) * off, (60 * (1 - out) + 30 * out) * off + 14 * (1 - off));
    set(-1, land(r, plantR), ((-(pose.pitch as number) + 40) * (1 - out) + 40 * out) * off, (-60 * (1 - out) - 40 * out) * off - 12 * (1 - off));
  } else if (t < ROLL.rise) {
    set(1, plantL, 0, 30);
    set(-1, plantR, 40, -40);
  } else {
    // (up: the back foot stepped up under him first, then the front one set where his stance has it)
    const kR = rise(t, ROLL.rise, ROLL.rise + 0.12);
    const kL = rise(t, ROLL.rise + 0.08, ROLL_LONG - 0.02);
    set(1, stepFoot(plantL, L1, kL, 1.8 * T), 0, 30 + (14 - 30) * kL);
    // (its toe kept where it is till the foot is lifted off it)
    set(-1, stepFoot(plantR, R1, kR, 2.2 * T), 40 * (1 - ease((kR - 0.18) / 0.64)), -40 + (-12 + 40) * kR);
  }
  // THE WANDS: held in to his chest through the roll; thrown out before him as he comes up, a shot from each; home to his hips
  const inH = (side: 1 | -1): V3 => [3.6 * T, side * 1.4 * T, -1.2 * T];
  const k1 = 0;
  const k2 = rise(t, ROLL.rise, ROLL_LONG);
  const tuckK = rise(t, 0, ROLL.dive);
  const hand = (side: 1 | -1): V3 => {
    const a = lerp3(readyH(side), inH(side), tuckK);
    return lerp3(a, readyH(side), k2);
  };
  pose.lhIn = t < ROLL.kneel - 0.1 ? 0 : 1;
  pose.rhIn = pose.lhIn;
  [pose.lhx, pose.lhy, pose.lhz] = hand(1);
  [pose.rhx, pose.rhy, pose.rhz] = hand(-1);
  pose.le = 30 - 20 * k1 * (1 - k2);
  pose.re = pose.le;
  // (held in, the muzzles down and out along his thighs: clear of his head and his hat's brim as he goes over)
  const held = (side: 1 | -1) => (c: Ctx): V3 => norm(add(mul(c.f, 0.45), add(mul(c.l, side * 0.45), mul(c.u, -1))));
  const aimOf = (side: 1 | -1) => (c: Ctx): V3 => {
    const tucked = slerp(readyAim(side)(c), held(side)(c), tuckK);
    return slerp(tucked, readyAim(side)(c), k2);
  };
  const sw: V3 = [-3.0 * T * (1 - k1) - 1.2 * T, 0, 2.0 * T + 3 * T * Math.sin(Math.PI * Math.min(1, t / ROLL.over))];
  return {
    pose, aimL: aimOf(1), aimR: aimOf(-1), sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62,
    fx: (c, at) => {
      // A TRAIL OF CYAN where the muzzles went round with him, thinning
      if (t > ROLL.dive && t < ROLL.over + 0.1) {
        for (let j = 1; j <= 8; j++) {
          const tt = t - j * FR * 0.25;
          if (tt < ROLL.dive) break;
          const q = rollAt(tt);
          for (const side of [1, -1] as const) {
            const tip = tipOf(q.pose, side < 0, side > 0 ? q.aimL : q.aimR);
            spark(c, tip, Math.max(0.34, 0.7 - j * 0.05), j % 3 === 1 ? 2.4 : 0, 0.3);
          }
        }
      }
      // DUST of cyan sparks off the floor where his shoulder meets it, and where his knee comes down
      const { s } = c.w;
      for (const [t0, at0] of [[ROLL.dive + 0.06, s.shoulderR], [ROLL.kneel - 0.02, s.kneeR]] as const) {
        const a = t - t0;
        if (a < 0 || a > 0.25) continue;
        const kk = a / 0.25;
        for (let i = 0; i < 6; i++) {
          const v: V3 = [rnd(i, 51) * 3, rnd(i, 52) * 3, 2 + 2 * Math.abs(rnd(i, 53))];
          spark(c, add([at0[0], at0[1], 0.4], add(mul(v, 0.3 + kk), [0, 0, -2 * kk * kk])), 0.4 - 0.15 * kk, i === 0 && kk < 0.5 ? 2.2 : 0, 0.3);
        }
      }
    },
  };
}

/**
 * BEING HIT: struck from before him, his head snaps back and his chest with it; he rocks back onto his rear foot, his arms
 * thrown out, the wands flung up; then he comes back down into his stance. His feet do not move. 0.43 s.
 */
export const HIT_LONG = 13 / 30;

export function hitAt(t: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  // (the blow at once; back over two frames; home over the rest)
  const k = t < 2 * FR ? ease(t / (2 * FR)) : 1 - ease((t - 2 * FR) / (HIT_LONG - 3 * FR));
  pose.bend = 2 - 16 * k;
  pose.pitch = 4 - 6 * k;
  pose.px = (FIGHT.px as number) - 2.2 * T * k;
  pose.pz = (FIGHT.pz as number) - 0.6 * T * k;
  pose.twist = 6 * k;
  pose.faceUp = 4 + 22 * k;
  pose.faceTurn = -2 + 10 * k;
  pose.faceTilt = -8 * k;
  pose.lk = 14 + 6 * k;
  pose.rk = -12 - 10 * k;
  pose.lhIn = 1;
  pose.rhIn = 1;
  const flung = (side: 1 | -1): V3 => [ARM_L * 0.34, side * 6.4 * T, -ARM_L * 0.3];
  [pose.lhx, pose.lhy, pose.lhz] = lerp3(readyH(1), flung(1), k);
  [pose.rhx, pose.rhy, pose.rhz] = lerp3(readyH(-1), flung(-1), k);
  pose.le = 30 + 25 * k;
  pose.re = pose.le;
  const up = (side: 1 | -1) => (c: Ctx): V3 => slerp(readyAim(side)(c), norm([0.72, side * 0.12, 0.7]), k);
  const sw: V3 = [2.4 * T * k - 1.2 * T, 0, 1.0 * T + 1.5 * T * k];
  return {
    pose, aimL: up(1), aimR: up(-1), sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62, pistol: 1,
    // (light shaken off both wands: one scrap of flame each, thrown up and back, gone before it is small)
    glow: (at) => (t < 5.5 * FR ? [at.tipL, at.tipR].map((tip, n): Light => { const kk = t / (5.5 * FR), v: V3 = [rnd(n, 61) * 1.4 - 0.6, (n ? -1 : 1) * 1.5, 3.4]; return { k: 'chip', at: add(tip, add(mul(v, 0.3 + 1.7 * kk), [0, 0, -1.6 * kk * kk])), dir: v, long: 9 - 2.6 * kk, wide: 4 - 0.8 * kk, t: kk < 0.6 ? 4 : 3 }; }) : []),
    fx: (c, at) => {
      // the runes round his muzzles shaken loose: a few of his own cyan sparks off each wand as he is struck
      if (t < 6 * FR) {
        const kk = t / (6 * FR);
        for (const tip of [at.tipL, at.tipR]) {
          for (let i = 0; i < 3; i++) {
            const v: V3 = [rnd(i, 61) * 3, rnd(i, 62) * 3, 1.5 + Math.abs(rnd(i, 63)) * 2];
            spark(c, add(tip, add(mul(v, 0.3 + 1.2 * kk), [0, 0, -1.5 * kk * kk])), 0.42 - 0.2 * kk, i === 0 && kk < 0.4 ? 2 : 0, 0.3);
          }
        }
      }
    },
  };
}

/**
 * THE ROLL AS THE GAME HOLDS IT (it carries him on itself, so he stays over the picture's own point): his chin on his chest and his back round, both wands crossed before it from the moment he goes
 * down till he is up, his coat round him. He goes over his shoulders ON the floor: never through it.
 */
export function rollHere(t: number): Moment {
  const m = rollAt(t), p = { ...m.pose } as Record<string, number>, go = ROLL_FROM + ROLL_GO * (t < ROLL.over ? 0.85 * ease(t / ROLL.over) : 0.85 + 0.15 * rise(t, ROLL.rise, ROLL_LONG - 0.04));
  for (const k of ['px', 'lfx', 'rfx']) p[k] -= go;
  const round = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 0.03) / 0.47)));
  p.bend += 24 * round; p.hunch = (p.hunch ?? 0) + 16 * round; p.faceUp -= 34 * round;
  // (his hands: at his hips, drawn in crossed over his chest, and home again as he comes up)
  const held = rise(t, 0.02, 0.13) * (1 - rise(t, 0.42, 0.54)), put = (lh: V3, rh: V3, how: 0 | 1): Record<string, number> => ({ ...p, lhIn: how, lhx: lh[0], lhy: lh[1], lhz: lh[2], rhIn: how, rhx: rh[0], rhy: rh[1], rhz: rh[2] });
  const from = (q: Record<string, number>): [V3, V3] => { const s = solve(SS_B, { ...standing(SS_B), ...q } as unknown as Posed); return [sub(s.handL, s.shoulderL), sub(s.handR, s.shoulderR)]; };
  const a = from(put(readyH(1), readyH(-1), 1)), b = from(put([5.0 * T, -5.0 * T, -7.4 * T], [8.4 * T, 5.4 * T, -3.6 * T], 0));
  const pose = put(lerp3(a[0], b[0], held), lerp3(a[1], b[1], held), 1);
  const aimOf = (side: 1 | -1) => (c: Ctx): V3 => slerp(readyAim(side)(c), inChest(c, [0.25, -side * 0.9, 0.42]), held);
  // (as low as he may be: the lowest of his hat, his head, his back, his arms and his wands lies on the floor)
  const s = solve(SS_B, { ...standing(SS_B), ...pose } as unknown as Posed), [hf, hl, hu] = s.face, tips = [tipOf(pose, false, aimOf(1)), tipOf(pose, true, aimOf(-1))];
  const low: [V3, number][] = [[add(s.head, mul(hu, 8.5)), 2.5], [add(s.head, mul(hf, 8.5)), 1], [add(s.head, mul(hf, -7)), 1], [add(s.head, mul(hl, 7.5)), 1], [add(s.head, mul(hl, -7.5)), 1], [s.neck, 3], [s.shoulderL, 3.4], [s.shoulderR, 3.4], [s.ribs, 6], [s.waist, 5.5], [s.pelvis, 5.5], [s.elbowL, 2.2], [s.elbowR, 2.2], [s.handL, 2.2], [s.handR, 2.2], [tips[0], 1.6], [tips[1], 1.6]];
  const up = Math.max(0, ...low.map(([q, r]) => r - q[2]));
  if (up > 0) for (const k of t > 0.12 && t < 0.47 ? ['pz', 'lfz', 'rfz'] : ['pz']) pose[k] += up;
  return {
    ...m, pose: pose as Partial<Bones>, aimL: aimOf(1), aimR: aimOf(-1), capL: 62, capR: 62, sway: mul(m.sway as V3, 1 - held), pistol: 1 - held, wrap: rise(t, 0.02, 0.13) * (1 - rise(t, 0.4, 0.96)), spun: t > 0.9 ? { k: 0.36 * (1 - rise(t, 0.94, 1.11)), lag: 0, apart: 14 } : undefined,
    glow: (at) => (t > ROLL.dive && t < ROLL.over ? [at.tipL, at.tipR].map((q, n): Light => ({ k: 'trail', at: [0, 1, 2, 3].map((i) => [q[0] - i * 2.6, q[1] + rnd(i, 61 + n) * 0.8, Math.max(1.2, q[2] + i * 0.8)] as V3), w: 3.2, hot: 0.2, seed: n })) : []),
    // (what light his wands leave behind them as they go over with him, never under the floor)
    fx: (c, at) => { if (t > ROLL.dive && t < ROLL.over) for (const [n, q] of [at.tipL, at.tipR].entries()) for (let i = 1; i < 4; i++) spark(c, [q[0] - i * 2.4, q[1] + rnd(i, 61 + n) * 1.2, Math.max(1.2, q[2] + i * 0.7)], 0.62 - 0.1 * i, i === 1 ? 2 : 0, 0.25); },
  };
}

/** STRUCK FROM BEHIND: his chest is thrown forward and his head back, both wands flung wide and low; he catches himself over his front knee and comes up again. His feet do not move. */
export function hitBackAt(t: number): Moment {
  const k = t < 2 * FR ? ease(t / (2 * FR)) : 1 - ease((t - 2 * FR) / (HIT_LONG - 3 * FR)), p: Partial<Bones> = { ...FIGHT };
  p.bend = 2 + 20 * k; p.pitch = 4 + 9 * k; p.px = (FIGHT.px as number) + 3.0 * T * k; p.pz = (FIGHT.pz as number) - 2.4 * T * k; p.twist = -7 * k;
  p.faceUp = 4 + 16 * k; p.faceTurn = -2 - 8 * k; p.faceTilt = 7 * k; p.lk = 14 + 10 * k; p.rk = -12 - 6 * k;
  const flung = (side: 1 | -1): V3 => [ARM_L * 0.3, side * 6.0 * T, -ARM_L * 0.66];
  p.lhIn = 1; p.rhIn = 1;
  [p.lhx, p.lhy, p.lhz] = lerp3(readyH(1), flung(1), k); [p.rhx, p.rhy, p.rhz] = lerp3(readyH(-1), flung(-1), k);
  p.le = p.re = 30 + 10 * k;
  const aim = (side: 1 | -1) => (c: Ctx): V3 => slerp(readyAim(side)(c), norm([1, side * 0.2, -0.3]), k);
  return { ...hitAt(t), pose: p, aimL: aim(1), aimR: aim(-1), sway: [-1.2 * T + 5 * T * k, 0, 1.0 * T + 2.0 * T * k] };
}

// ---------------------------------------------------------------------------------------------
// THE WHIRL: on the ball of one foot, the other drawn up behind it, both arms out at two heights, the coat a wheel of heavy cloth behind the turn, his hat held on by the tilt of his head.

type Aim = (c: Ctx, d: V3) => V3;
interface Held { pose: Partial<Bones>; aimL: Aim; aimR: Aim }
/** Between two ways he holds himself (hands told from their shoulders, along him). */
function between(a: Held, b: Held, k: number): Held {
  const A = { ...standing(SS_B), ...a.pose } as Posed, B = { ...standing(SS_B), ...b.pose } as Posed, p: Record<string, number> = {};
  for (const n of Object.keys(A) as (keyof Posed)[]) if (typeof A[n] === 'number') p[n] = (A[n] as number) + (((B[n] as number) ?? 0) - (A[n] as number)) * k;
  const s = [solve(SS_B, A), solve(SS_B, B)], h = (q: (typeof s)[0], left: boolean): V3 => (left ? sub(q.handL, q.shoulderL) : sub(q.handR, q.shoulderR));
  const l = lerp3(h(s[0], true), h(s[1], true), k), r = lerp3(h(s[0], false), h(s[1], false), k);
  Object.assign(p, { lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2] });
  return { pose: p as Partial<Bones>, aimL: (c, d) => slerp(a.aimL(c, d), b.aimL(c, d), k), aimR: (c, d) => slerp(a.aimR(c, d), b.aimR(c, d), k) };
}
const REST: Held = { pose: { ...FIGHT, lhIn: 1, lhx: restH(1)[0], lhy: restH(1)[1], lhz: restH(1)[2], le: 30, rhIn: 1, rhx: restH(-1)[0], rhy: restH(-1)[1], rhz: restH(-1)[2], re: 30 }, aimL: readyAim(1), aimR: readyAim(-1) };
/** Whirling: low, his knees bent, his left boot planted flat and turning, the right one far out sweeping its wide arc close over the ground; his trunk laid into the turn; his right wand high, his left one low. */
const heelL = footAt(1, 'heel', [-2.2, 1.2, 0], 0, 14), sweepR = footAt(-1, 'heel', [-4.5, -17.5 * T, 0.9], -4, -30);
const WHEEL: Held = {
  pose: {
    yaw: 0, twist: 14, bend: 5, pitch: 9, roll: -7, side: -11, hunch: SS_HUNCH * 0.8, shrug: 0, px: -1.0, py: -4.6 * T, pz: -8.4 * T,
    faceTurn: 24, faceUp: -7, faceTilt: 6,
    lfx: heelL.x, lfy: heelL.y, lfz: heelL.z, lfp: 0, lft: 14, lk: 30, rfx: sweepR.x, rfy: sweepR.y, rfz: sweepR.z, rfp: -4, rft: -30, rk: -44,
    lhIn: 0, lhx: 1.2, lhy: ARM_L * 0.94, lhz: -ARM_L * 0.12, le: 0, rhIn: 0, rhx: 1.2, rhy: -ARM_L * 0.92, rhz: ARM_L * 0.2, re: 0,
  },
  aimL: (c) => norm(add(c.l, mul(c.u, -0.04))), aimR: (c) => norm(add(mul(c.l, -1), mul(c.u, 0.2))),
};
/** Wound up: his weight dropped between both boots, set wide apart, his shoulders turned away over them, both wands low at their own hips, his coat drawn round him. */
const COIL: Held = {
  pose: { ...FIGHT, yaw: 0, pz: -9.6 * T, px: 0, py: -1.0 * T, pitch: 10, bend: 8, twist: -30, side: 5, faceTurn: 34, faceUp: -4, lfx: 4.2 * T, lfy: 5.6 * T, lft: 22, rfx: -4.6 * T, rfy: -7.6 * T, rft: -30, lk: 34, rk: -38, lhIn: 1, lhx: ARM_L * 0.36, lhy: 4.2 * T, lhz: -ARM_L * 0.7, le: 34, rhIn: 1, rhx: ARM_L * 0.3, rhy: -4.4 * T, rhz: -ARM_L * 0.72, re: 34 },
  aimL: ahead3(-8), aimR: ahead3(-8),
};
/** Stopped dead: deep over his front knee, his left wand out before him, his right one straight up. */
const STOP: Held = {
  pose: { ...FIGHT, yaw: -14, pz: -8.4 * T, px: 1.2 * T, py: -1.2 * T, pitch: 5, bend: 0, twist: -22, side: 0, hunch: 4, faceTurn: 2, faceUp: 3, lfx: 8 * T, lfy: 5.5 * T, lft: 16, lk: 20, rfx: -7.5 * T, rfy: -8.5 * T, rft: -40, rk: -40, lhIn: 1, lhx: ARM_L * 0.95, lhy: -3.0, lhz: 1.0, le: 8, rhIn: 1, rhx: 2.6, rhy: -4.0, rhz: ARM_L * 0.9, re: 4 },
  aimL: () => norm([1, -0.02, 0.02]), aimR: () => norm([0.4, 0, 1]),
};
/** The light both tips draw behind them in the air: torn, thinning, `far` degrees back. */
function wake(c: Ctx, tips: readonly V3[], far: number): void {
  tips.forEach((tip, q) => {
    for (let j = 1; j * 2.7 < far; j++) {
      const u = (j * 2.7) / far, a = -j * 2.7 * D2R;
      if (j > 4 && rnd(j, 80 + q) > 0.75 - u * 1.1) continue;
      const out = 1 - 0.02 * u - (j % 3 === 2 ? 0.05 : 0);
      spark(c, [(tip[0] * Math.cos(a) - tip[1] * Math.sin(a)) * out, (tip[0] * Math.sin(a) + tip[1] * Math.cos(a)) * out, tip[2]], Math.max(0.3, 1.0 - 0.75 * u), j < 8 && j % 3 === 1 ? 3 : 0, 0.4 * (1 - u));
    }
  });
}
/** Thin wisps curling up off both wands' ends, `age` seconds after the last shot, `n` of them one after the other. */
function wisps(c: Ctx, tips: readonly V3[], age: number, n: number): void {
  tips.forEach((q, sd) => { for (let w = 0; w < n; w++) { const z = age - w * 0.07; if (z >= 0 && z <= 0.34) spark(c, add(q, [rnd(w, 71 + sd) * z * 3, rnd(w, 73 + sd) * z * 3, 0.6 + 16 * z]), 0.5 - 0.9 * z, w === 0 ? 1.8 : 0, 0.2 - 0.5 * z); } });
}
/** The same two, whole: one torn ribbon behind each wand's end, `far` degrees back; one curl off each. */
const wakes = (tips: readonly V3[], far: number, turned = 0): Light[] => tips.map((tip, q): Light => ({ k: 'trail', at: Array.from({ length: 15 }, (_, j) => { const a = -(j / 14) * far * D2R, out = 1 - 0.03 * (j / 14); return [(tip[0] * Math.cos(a) - tip[1] * Math.sin(a)) * out, (tip[0] * Math.sin(a) + tip[1] * Math.cos(a)) * out, tip[2] - 0.8 * (j / 14)] as V3; }), w: 6, hot: 0.8, seed: q, run: Math.round((-turned / far) * 28) }));
const curls = (tips: readonly V3[], age: number, n: number): Light[] => (age - n * 0.07 < 0.34 ? tips.map((q): Light => ({ k: 'smoke', at: curl(q, Math.max(0, age - n * 0.07), Math.min(0.34, age), 18), w: 2.6, u: Math.max(0, Math.min(1, (age - 0.12) / (n * 0.07 + 0.22))) })) : []);
const made = (h: Held, more: Partial<Moment>): Moment => ({ ...h, sway: [0, 0, 0], orbit: 0, ...more });
/** INTO IT, picture `i` of ten: he drops his weight and draws his coat round him the other way, and lets go. */
export function whirlInAt(i: number): Moment {
  const TURNS = [-5, -15, -27, -37, -44, -48, -48, -43, -32, -17], a = ease(Math.min(1, (i + 1) / 4.5)), b = ease(Math.max(0, (i - 4.5) / 4.5));
  const h = b > 0 ? between(COIL, WHEEL, b) : between(REST, COIL, a);
  return made(h, { turn: TURNS[i], pistol: 1 - b, hat: 5 * a, spun: { k: i < 5 ? 0.4 * a : 0.4 + 0.55 * b, lag: i < 5 ? -36 * a : -36 + 112 * ease(Math.max(0, (i - 5) / 4)), apart: i < 5 ? -24 * a : -24 + 44 * b, third: b }, orbit: i * 0.2, fx: i > 6 ? (c, at) => wake(c, [at.tipL, at.tipR], 20 * (i - 6)) : undefined, glow: i > 6 ? (at) => wakes([at.tipL, at.tipR], 20 * (i - 6)) : undefined });
}
/**
 * ROUND AND ROUND, picture `i` of the 24 of a turn. Three foes a turn: his face stays on one for five pictures while his shoulders go on, then snaps round to the next in three. The tails go their
 * own way, never twice alike in a turn: the right one comes apart in two, one and then the other turns its end over.
 */
export function whirlAt(i: number): Moment {
  const n = ((i % 8) + 8) % 8, face = n < 5 ? 48 - n * 15 : -12 + (60 * (n - 4)) / 4, a = (i / 24) * 2 * Math.PI, w = Math.sin(a), up = (at: number, wide: number) => Math.max(0, Math.cos(a - (at / 24) * 2 * Math.PI) - 1 + wide) / wide;
  return made({ ...WHEEL, pose: { ...WHEEL.pose, faceTurn: face, pz: (WHEEL.pose.pz as number) + 0.4 * Math.sin(2 * a) } }, {
    turn: i * 15, hat: 5, spun: { k: 0.95 + 0.05 * Math.sin(2 * a + 1), lag: 82 + 9 * w, apart: 20, third: Math.min(1, 1.6 * up(6, 0.8)), flip: [150 * up(17, 0.7), -150 * up(4, 0.7)] }, orbit: a * 2, fx: (c, at) => wake(c, [at.tipL, at.tipR], 74), glow: (at) => wakes([at.tipL, at.tipR], 74, i * 15),
  });
}
/** THE STOP, picture `i`: three pictures on round, both boots slammed down apart, and dead; the tails swing on past him, wrap once round his legs and fall; then he lowers both wands (20 to 25). */
export const STOPS = 26;
export function whirlOutAt(i: number): Moment {
  const TURNS = [-58, -26, -4], into = i < 3 ? [0.35, 0.75, 1][i] : 1, down = rise(i, 19, STOPS - 1);
  const h = down > 0 ? between(STOP, REST, down) : into < 1 ? between(WHEEL, STOP, into) : STOP, u = Math.max(0, i - 2);
  const at = (v: readonly number[]) => v[Math.min(i, v.length - 1)];
  const k = at([1, 0.98, 0.93, 0.87, 0.82, 0.76, 0.7, 0.64, 0.58, 0.54, 0.5, 0.47, 0.44, 0.42, 0.4, 0.38, 0.37, 0.36, 0.36, 0.36, 0.3, 0.23, 0.16, 0.09, 0.04, 0]), lag = at([78, 32, -30, -62, -74, -106, -132, -150, -160, -164, -160, -148, -128, -100, -70, -40, -15, 0]);
  // (stopped so short that he rocks once in it)
  const rock = i >= 3 && i < 9 ? Math.exp(-(i - 3) * 0.7) * 1.6 : 0;
  // (home: the front foot drawn back by a step, then the other)
  if (down > 0) {
    const q = h.pose as Record<string, number>, A = STOP.pose as Record<string, number>, B = REST.pose as Record<string, number>;
    for (const [n, k1] of [['l', rise(i, 19, 22.5)], ['r', rise(i, 21.8, STOPS - 1)]] as const) { for (const v of ['fx', 'fy', 'fz', 'fp', 'ft']) q[n + v] = (A[n + v] ?? 0) + ((B[n + v] ?? 0) - (A[n + v] ?? 0)) * k1; q[n + 'fz'] += 2.4 * Math.sin(Math.PI * k1); }
  }
  return made({ ...h, pose: { ...h.pose, px: (h.pose.px as number) + rock, pz: (h.pose.pz as number) - rock * 0.5 } }, { turn: TURNS[i] ?? 0, pistol: rise(i, 0, 3), hat: 5 * (1 - down), spun: { k, lag, apart: at([20, 20, 24, 44, 62, 70, 58, 46, 38, 32, 28, 24, 20, 18, 16, 16]), third: Math.max(0, 0.8 - 0.2 * i), flip: [0, at([0, 0, -40, -90, -120, -110, -80, -45, -20, 0])] }, sway: [-1.2 * T * down, 0, 0.6 * T * down], orbit: 0.5 * (1 - down), fx: i < 4 ? (c, at) => wake(c, [at.tipL, at.tipR], [60, 44, 26, 12][i]) : i > 5 ? (c, at) => wisps(c, [at.tipL, at.tipR], (i - 5) * FR, 6) : undefined, glow: i < 4 ? (at) => wakes([at.tipL, at.tipR], [60, 44, 26, 12][i]) : i > 5 ? (at) => curls([at.tipL, at.tipR], (i - 5) * FR, 6) : undefined });
}
void homeAt;

// ---------------------------------------------------------------------------------------------
// HIS FALL: he will not go down on his knees nor on his face. He is struck; he lets himself down with a straight back, his legs crossed under him, tips his hat over his eyes with the end of
// his wand, lays the hand down, and is still.

const SAT_Z = 4.3 - (SS_B.ankle + SS_B.shank + SS_B.thigh);
const SEAT: Partial<Bones> = {
  ...FIGHT, yaw: -8, twist: 0, pitch: -3, bend: 3, roll: 0, side: 0, hunch: 4, shrug: 0, px: -5.5, py: 0, pz: SAT_Z, faceTurn: 0, faceUp: 0, faceTilt: 0,
  lfx: 5.0, lfy: -5.2, lfz: 3.0, lfp: 30, lft: 50, lk: 62, lkUp: 16, rfx: 9.0, rfy: 5.4, rfz: 2.4, rfp: 24, rft: -48, rk: -60, rkUp: 12,
};
const FALLS = { hit: 0.24, cross: 0.62, sat: 1.0, hand: 1.34, tip: 1.56, home: 1.98, still: 2.3 };
export const FALL_SECS = 2.5;
export function sitAt(t: number): Moment {
  const seat = solve(SS_B, { ...standing(SS_B), ...SEAT } as Posed), onKnee = (side: 1 | -1): V3 => sub(add(side > 0 ? seat.kneeL : seat.kneeR, [-3.2, -side * 0.6, 4.0]), side > 0 ? seat.shoulderL : seat.shoulderR);
  // (the near end of the wand under the brim: the hand before his right cheek)
  const brim = sub(add(seat.head, [6.6, -6.4, -3.4]), seat.shoulderR);
  const put = (r: V3): Partial<Bones> => { const l = onKnee(1); return { ...SEAT, lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], le: 20, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], re: 20 }; };
  const laid = (side: 1 | -1): Aim => () => norm([0.9, side * 0.42, -0.26]);
  const SAT: Held = { pose: put(onKnee(-1)), aimL: laid(1), aimR: laid(-1) };
  const HAT: Held = { pose: put(brim), aimL: laid(1), aimR: () => norm([-0.1, -0.05, 1]) };
  if (t < FALLS.hit) return { ...hitAt(Math.min(t, 3 * FR)), dim: 1 };
  const from = hitAt(3 * FR), down = ease((t - FALLS.hit) / (FALLS.sat - FALLS.hit)), up = rise(t, FALLS.sat + 0.02, FALLS.hand) - rise(t, FALLS.tip + 0.04, FALLS.home);
  const h = t < FALLS.sat ? between(from, SAT, down) : between(SAT, HAT, up), p = h.pose as Record<string, number>;
  // (each foot lifted across the other, first the left one and then the right; sinking straight between them)
  const a = rise(t, FALLS.hit, FALLS.cross), b = rise(t, FALLS.hit + 0.16, FALLS.sat - 0.1);
  if (t < FALLS.sat) {
    const F = from.pose as Record<string, number>, S = SEAT as Record<string, number>;
    for (const [q, k] of [['l', a], ['r', b]] as const) { for (const v of ['fx', 'fy', 'fz', 'fp', 'ft']) p[q + v] = (F[q + v] ?? 0) + ((S[q + v] ?? 0) - (F[q + v] ?? 0)) * k; p[q + 'fz'] += 3.4 * Math.sin(Math.PI * k); }
  }
  const thud = t >= FALLS.sat && t < FALLS.sat + 0.16 ? Math.sin(((t - FALLS.sat) / 0.16) * Math.PI) : 0, tip = rise(t, FALLS.hand + 0.04, FALLS.tip);
  p.pz += 0.7 * thud; p.faceUp = (p.faceUp ?? 0) - 4 * thud - 22 * tip;
  const age = t - FALLS.home, dim = 1 - 0.8 * rise(t, FALLS.home, FALLS.still);
  return {
    ...h, pose: p as Partial<Bones>, hat: 26 * tip, dim, lies: rise(t, FALLS.hit + 0.1, FALLS.sat), sway: [-1.2 * T * (1 - down), 0, 0.6 * T + 3 * T * Math.sin(Math.PI * down)],
    orbit: ((2 * Math.PI) / 5) * 4 * (Math.min(t, FALLS.home) + Math.max(0, age) * 0.3) / IDLE_LONG,
    // (a last wisp off each wand)
    fx: age > 0 ? (c, at) => wisps(c, [at.tipL, at.tipR], age, 4) : undefined, glow: age > 0 ? (at) => curls([at.tipL, at.tipR], age, 4) : undefined,
  };
}

// ---------------------------------------------------------------------------------------------
// WHAT FLIES, by the same hand: a hot core, a torn edge, two or three pictures and gone

/** A FLASH at a wand's end, thrown along `dir`: `i` 0 to 2. */
export function blast(c: Ctx, dir: V3, i: number, seed = 0): void {
  const s = norm(cross(dir, [0, 0, 1])), u = norm(cross(s, dir));
  const core: [number, number][] = i === 0 ? [[0.4, 2.0], [2.8, 2.3], [5.2, 1.6], [7.4, 1.0], [9.2, 0.6]] : i === 1 ? [[2.6, 1.3], [5.6, 1.5], [8.6, 0.9]] : [];
  core.forEach(([d, r], q) => spark(c, mul(dir, d), r, q === 1 ? [11, 8, 0][i] : 0, 0.8 - 0.25 * i));
  for (let q = 0; q < 8; q++) {
    const a = rnd(q, seed + 11) * Math.PI, wide = 0.35 + 0.55 * Math.abs(rnd(q, seed + 13)), out = norm(add(dir, mul(add(mul(s, Math.cos(a)), mul(u, Math.sin(a))), wide))), far = 5 + 5 * Math.abs(rnd(q, seed + 17));
    if (i === 2 && q % 3 === 0) continue;
    for (let j = 0; j < 4 - i; j++) spark(c, mul(out, far * (0.45 + 0.42 * i) + j * (1.1 + 0.3 * i)), Math.max(0.28, 0.85 - 0.2 * j - 0.22 * i), 0, 0.3);
  }
}
/** WHAT IS LEFT OF ONE, hanging where it was: `i` 0 to 4, breaking up and rising a little. */
export function spent(c: Ctx, dir: V3, i: number, seed = 0): void {
  const s = norm(cross(dir, [0, 0, 1]));
  for (let q = 0; q < 11 - i * 2; q++) {
    const d = 0.5 + q * 1.15, off = rnd(q, seed + 31) * (0.7 + 0.8 * i);
    spark(c, add(add(mul(dir, d), mul(s, off)), [0, 0, 0.5 * i + rnd(q, seed + 33) * 0.5 * i]), Math.max(0.28, 1.0 - 0.17 * i - 0.05 * q), q === 2 ? 5 - i : 0, 0.5 - 0.1 * i);
  }
}
/** TEN DOTS OR SO OF A BULLET'S LINE in the whirl, too quick to be seen as one: `v` 0 whole, 1 torn, 2 shreds. Laid one after the other from the wand to whom it strikes. */
export function dash(c: Ctx, dir: V3, v: number): void {
  const s = norm(cross(dir, [0, 0, 1]));
  for (let j = 0; j < 12; j++) {
    if (v === 1 && (j % 6 === 4 || j % 6 === 5)) continue;
    if (v === 2 && j % 4 !== 1) continue;
    const off = v ? rnd(j, 40 + v) * 0.7 * v : rnd(j, 47) * 0.45; // (a torn edge, not a rod's: the whole piece is uneven too, thick and thin, with splinters beside it)
    spark(c, add(mul(dir, j * 0.95), mul(s, off)), v ? [0, 0.55, 0.36][v] : j % 4 === 3 ? 0.5 : 0.95 + rnd(j, 53) * 0.3, v === 0 && j % 6 === 2 ? 3 : 0, 0.4);
    if (v === 0 && j % 5 === 1) spark(c, add(mul(dir, j * 0.95 - 0.9), mul(s, (j % 2 ? 1 : -1) * 1.9)), 0.34, 0);
  }
}
