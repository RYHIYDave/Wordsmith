// HOW THE CRANE MOVES (floor 13: art/crane.ts). Each list is her pose for every moment of it, in seconds; the rules strike by the times said here
// (godot/scripts/act2/pair/crane.gd). CALM, THEN QUICK AS A WHIP: her head stands still in the air while the rest of her goes on; the blow is the whole neck, two pictures.
import { add, len, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { CR_FEET, CR_Z, NECK_LONG, NECK_ROOT, TO_TIP } from './crane';
import type { CrPose } from './crane';
import type { Move } from './lobster_moves';
import { KN, KV, at3, clamp, mixn, ownOf, ownWay, shake, sm, worldOf } from './pair_kit';

const TAU = Math.PI * 2;
/** How long a round of her standing is (seconds). */
const STAND = 5;
/** Her head as she stands: where the back of her skull is, over the floor; which way her beak looks. */
const HEAD0: V3 = [24, 0, CR_Z + 57], LOOK0: V3 = [1, 0, -0.32];
const base = (): CrPose => ({
  x: 0, y: 0, z: CR_Z, yaw: 0, pitch: 0, roll: 0, head: [24, 0, 57], out: [1, 0, 0.12], in: [0.12, 0, 1], beak: LOOK0, tilt: 0, gape: 0,
  open: 0, lift: 0, bend: 0, sweep: 0, twist: 0, flex: 0, feet: [[CR_FEET[0][0], CR_FEET[0][1], 0], [CR_FEET[1][0], CR_FEET[1][1], 0]], loose: false, grip: [0, 0], tail: 0, crown: 0.15, eye: 1, glint: 0, alive: true,
});
/** Her head put where it is over the floor, looking along `look` (over the floor too), whatever her body does; `s`: how much the neck stands up into it (1) or lies along the beak (0). */
function headAt(P: CrPose, head: V3, look: V3, s = 1, out?: V3): void {
  P.head = ownOf(P, head); P.beak = ownWay(P, norm(look));
  P.in = norm(add(ownWay(P, [0.12 * s, 0, s]), ownWay(P, at3([0, 0, 0], norm(look), 1.2 * (1 - s)))));
  P.out = out ?? norm(add([1, 0, 0.12], ownWay(P, [0, 0, 0.35 * s])));
}
/** THE SPEAR: the point of her beak at `tip` over the floor, neck and beak one line as far as they reach; `bow`: how far off straight (0 to 1). Her body stands as it is said. */
function spear(P: CrPose, tip: V3, bow = 0.12, steep = 0): void {
  const root = worldOf(P, NECK_ROOT), way = norm(sub(tip, root)), look = norm(add(way, [0, 0, -steep])), head = at3(tip, look, -TO_TIP), far = len(sub(head, root));
  P.head = ownOf(P, head); P.beak = ownWay(P, look);
  const up: V3 = [-way[2], 0, way[0]];
  P.out = ownWay(P, norm(at3(way, up, bow * 2.2 * (far > NECK_LONG ? 0.2 : 1)))); P.in = ownWay(P, norm(at3(look, up, -bow)));
}
const foot = (i: 0 | 1, dx: number, z = 0, dy = 0): V3 => [CR_FEET[i][0] + dx, CR_FEET[i][1] + dy, z];
/** Her wings at one place of a beat (`a`, a round: up at 0, down at half): `far`: how far up and down; `fwd`: beaten forward at somebody (their undersides shown) or down. */
const beat = (P: CrPose, a: number, far: number, mid: number, fwd: number, open = 1): void => {
  const c = Math.cos(a), v = -Math.sin(a);
  P.open = open * (0.94 + 0.06 * c); P.lift = mid + far * c; P.bend = -6 + 26 * v * -1 * (far / 50) - 8 * c; P.flex = -26 * v * (far / 50);
  P.sweep = mixn(4, 34, fwd) * (0.5 - 0.5 * c) - 8 * (0.5 + 0.5 * c); P.twist = mixn(8, 52, fwd) + 14 * v;
};

// ================================================================ SHE STANDS, SHE WALKS ================================================================
/** Still, tall; she lays her head over and looks down at him out of one eye; then, slowly, a stretch: both wings half open, held, and shut again. */
export function crStand(t: number): CrPose {
  const u = ((t % STAND) + STAND) % STAND, a = (TAU * 2 * u) / STAND, s = Math.sin(a), P = base(), k = KN(u, [[0, 0], [0.36, 1, 'out'], [1.4, 1], [1.8, 0, 'out'], [STAND, 0]]), w = KN(u, [[0, 0], [2.0, 0], [2.7, 1], [3.6, 1], [4.4, 0], [STAND, 0]]);
  P.z = CR_Z + 0.9 * s + 1.5 * w; P.pitch = -5 * w; P.x = -2 * w;
  // (her head stands where it is while she breathes; then it is somewhere else, at once)
  headAt(P, [HEAD0[0] - 3 * k - 5 * w, 4 * k, HEAD0[2] - 2 * k + 4 * w], [1, -0.55 * k, -0.32 - 0.14 * k + 0.12 * w]);
  P.tilt = 24 * k; P.tail = 3 * Math.sin(a + 1) + 8 * w; P.crown = 0.15 + 0.2 * k + 0.3 * w;
  P.open = 0.62 * w; P.lift = 30 * w + 3 * s * w; P.bend = -10 * w; P.twist = 22 * w; P.sweep = -6 * w; P.flex = 4 * Math.sin(a + 1) * w;
  return P;
}
/** Seconds a round of her two steps, and tiles a second. */
export const CWALK = { period: 1.0, pace: 2.0 } as const;
/** As if she did not want to get her feet wet: each foot is drawn up high, held, set down on purpose; her head stops in the air and goes on in two jerks a round. */
export function crWalk(t: number): CrPose {
  const ph = ((t / CWALK.period) % 1 + 1) % 1, half = (CWALK.pace * 39.19 * CWALK.period) / 4, P = base();
  P.feet = [0, 1].map((k): V3 => {
    const u = (ph + k * 0.5) % 1;
    if (u < 0.56) return [CR_FEET[k][0] + half * (1.12 - 4 * u * 0.56 / 0.56 * 0.56), CR_FEET[k][1], 0];
    const v = (u - 0.56) / 0.44;
    return [CR_FEET[k][0] + mixn(half * (1.12 - 4 * 0.56 * 0.56), half * 1.12, sm(clamp((v - 0.12) / 0.8))), CR_FEET[k][1] * 0.8, 30 * Math.sin(Math.PI * Math.min(1, v * 1.06)) ** 0.8];
  }) as [V3, V3];
  const a = TAU * ph, q = (ph * 2) % 1;
  P.z = CR_Z + 1.5 * Math.cos(2 * a); P.roll = 1.5 * Math.sin(a); P.pitch = 2;
  // (her head: still while the body comes on, then forward at once)
  const go = q < 0.62 ? 8 - 20 * (q / 0.62) : -12 + 20 * sm((q - 0.62) / 0.38);
  headAt(P, [HEAD0[0] + go, 0, HEAD0[2] - 1 + 1.2 * Math.sin(Math.PI * q)], [1, 0, -0.3]);
  P.tail = 3 * Math.sin(2 * a); P.crown = 0.2;
  return P;
}

// ================================================================ 4. THREE STABS ================================================================
/** Tap, tap, TAP: each a long step farther; the third goes so deep that it is stuck. The game carries her a step (STEP tiles) into each, from `go` to `hit`. */
export const STABS = { long: 1.84, back: [0.42, 0.94, 1.48], go: [0.5, 1.0, 1.63], hit: [0.567, 1.067, 1.7], out: [0.667, 1.167, 9] } as const;
/** From her floor point: where the point of her beak goes in; how deep the third time. */
export const STAB_AT = { x: 122, deep: 27 } as const;
function stabs(t: number): CrPose {
  const S = STABS, P = base(), i = t < S.out[0] + 0.02 ? 0 : t < S.out[1] + 0.02 ? 1 : 2, last = i === 2, from = i ? S.out[i - 1] : 0, big = last ? 1.18 : 1;
  const k = KN(t, [[from, i ? -0.62 : 0], [S.back[i], 1, i ? undefined : 'out'], [S.go[i], 1.06], [S.hit[i], -1, 'in'], [Math.min(S.out[i], S.hit[i] + 0.09), -0.62]]);   // (1: drawn back; -1: in the ground)
  const up = Math.max(0, k) * big, down = Math.max(0, -k), tr = last ? shake(t, S.back[2] - 0.1, S.go[2], 1.2, 1) : 0;
  P.pitch = -20 * up + (last ? 50 : 40) * down; P.z = CR_Z + 7 * up - (last ? 17 : 11) * down; P.x = -21 * up + 13 * down;
  // (a step goes with each: first one foot, then the other)
  const lead = i % 2 as 0 | 1, st = KN(t, [[from, 0], [S.back[i], -1], [S.go[i], -1], [S.hit[i], 1, 'in'], [S.hit[i] + 0.1, 1]]);
  P.feet[lead] = foot(lead, st > 0 ? 24 * st : 5 * -st, st < 0 ? 0 : 20 * Math.sin(Math.PI * clamp(st)));
  P.feet[1 - lead] = foot((1 - lead) as 0 | 1, st > 0 ? -16 * st : -4 * -st);
  if (k >= 0) {
    const q = up / big;
    headAt(P, [mixn(HEAD0[0], last ? -53 : -45, q) + tr, 0, mixn(HEAD0[2], last ? 155 : 148, q)], [1, 0, mixn(-0.32, -0.6, q)], 1 - 0.5 * q, [1, 0, mixn(0.12, 0.6, q)]);
  } else spear(P, [STAB_AT.x, 0, last ? -STAB_AT.deep : -3], 0.05);
  if (k < 0 && k > -0.999 && t < S.hit[i]) {
    // (on its way: the beak leads, the neck unrolls after it)
    const u = -k, tip: V3 = [mixn(86, STAB_AT.x, u), 0, mixn(70, last ? -STAB_AT.deep : -3, u)];
    spear(P, tip, 0.5 * (1 - u) + 0.05);
  } else if (k < 0 && t > S.hit[i] && !last) { const u = clamp((t - S.hit[i]) / (S.out[i] - S.hit[i])); spear(P, [STAB_AT.x - 12 * u, 0, -3 + 26 * u], 0.05 + 0.25 * u); }
// (both wings: wide open and high over her before each, their gold to him; beaten down with the blow; the last time up again at once, for she is stuck)
  const hi = Math.max(0, k), lo = Math.max(0, -k), end = clamp((t - S.hit[2]) / (S.long - S.hit[2]));
  P.open = KN(t, [[0, 0], [0.3, 1, 'out'], [S.long, 0.94]]); P.lift = mixn(4 + 50 * hi - 20 * lo, 50, end); P.bend = mixn(6 + 16 * hi - 14 * lo, 4, end); P.twist = 8 + 34 * hi; P.sweep = -10 * hi - 16 * lo * (1 - end); P.flex = -16 * lo * (1 - end);
  P.tail = 14 * up - 10 * down; P.crown = 0.4 + 0.6 * clamp(Math.abs(k)); P.eye = 1 + 0.4 * up; P.glint = last ? KN(t, [[S.back[2] - 0.16, 0], [S.back[2], 1], [S.hit[2], 1], [S.hit[2] + 0.1, 0]]) : 0;
  return P;
}
/** STUCK: the beak stays where it is; she pulls with all of herself, one foot braced against the stone before her, wings beating; twice a round. */
export const STUCK = { period: 0.9 } as const;
function stuckAt(t: number, tip: V3): CrPose {
  const P = base(), a = (TAU * t) / STUCK.period, k = 0.5 - 0.5 * Math.cos(a), j = Math.sin(a * 2);
  P.pitch = 44 - 22 * k; P.z = CR_Z - 14 - 4 * k + 1.5 * j; P.x = 10 - 17 * k; P.roll = 3 * Math.sin(a); P.yaw = 2.5 * Math.sin(a);
  P.feet = [foot(0, 52 + 1.5 * j, 6 + 3 * k, 5), foot(1, -26 - 4 * k, 0, -2)];
  spear(P, tip, 0.02 + 0.16 * (1 - k));
  beat(P, a * 2 + 0.5, 46, 26, 0.35, 0.94); P.tail = 20 * k; P.crown = 1; P.eye = 1.25; P.grip = [0.25, 0];
  return P;
}
const stuck = (t: number): CrPose => stuckAt(t, [STAB_AT.x, 0, -STAB_AT.deep]);
/** Out: she sits back on nothing, wings out, her head thrown up. */
export const POP = { long: 0.7 } as const;
function pop(t: number): CrPose {
  const P = base(), F = stuck(STUCK.period / 2), u = clamp(t / 0.16), e = 1 - (1 - u) ** 2, back = KN(t, [[0, 0], [0.18, 1, 'out'], [0.36, 0.85], [POP.long, 0]]);
  P.pitch = mixn(F.pitch, 0, e) - 26 * back; P.z = mixn(F.z, CR_Z, e) - 4 * back; P.x = mixn(F.x, 0, e) - 16 * back;
  P.feet = [foot(0, mixn(52, 0, e) - 10 * back, 14 * Math.sin(Math.PI * clamp(t / 0.3))), foot(1, mixn(-26, 0, sm(t / 0.5)) - 14 * back, 10 * Math.sin(Math.PI * clamp((t - 0.24) / 0.3)))];
  const H: V3 = [mixn(74, HEAD0[0], e) - 34 * back, 0, mixn(30, HEAD0[2], e) + 6 * back];
  headAt(P, H, [1, 0, mixn(-1, -0.3, e) + 0.9 * back], mixn(0.2, 1, e));
  P.open = KN(t, [[0, 0.94], [0.3, 1], [POP.long, 0.1]]); P.lift = KN(t, [[0, 30], [0.14, 56, 'out'], [0.4, 20], [POP.long, 0]]); P.bend = 12; P.twist = 30 * back; P.crown = 1 - 0.8 * sm(t / POP.long); P.gape = back * 0.8; P.eye = 1.3; P.tail = 16 * back;
  return P;
}

// ================================================================ 5. THE DIVE ================================================================
/** She gathers herself; one beat that blows the dust away; and she is gone up (the game lifts her from `off` on). */
export const RISE = { long: 0.62, off: 0.4 } as const;
function rise(t: number): CrPose {
  const R = RISE, P = base(), k = KN(t, [[0, 0], [0.3, 1, 'out'], [0.36, 1.04], [R.off + 0.06, -0.7, 'in'], [R.long, -1]]), c = Math.max(0, k), s = Math.max(0, -k);
  P.z = CR_Z - 19 * c + 22 * s; P.pitch = 14 * c - 30 * s; P.x = -5 * c + 4 * s;
  P.open = clamp(t / 0.2) * 0.98; P.lift = KN(t, [[0, 0], [0.3, 66, 'out'], [0.36, 68], [R.off + 0.08, -34, 'in'], [R.long, -40]]); P.bend = KN(t, [[0, 10], [0.3, 16], [R.off, 38], [R.off + 0.1, -12], [R.long, -16]]); P.flex = KN(t, [[0, 0], [0.34, 0], [R.off, 36], [R.long, 6]]);
  P.twist = 14 * s + 6; P.sweep = KN(t, [[0, 0], [0.3, -14], [R.off + 0.08, 22], [R.long, 26]]);
  headAt(P, [HEAD0[0] + 6 * c, 0, HEAD0[2] - 30 * c + 26 * s], [1, 0, -0.32 + 0.4 * c + 1.0 * s]);
  const off = clamp((t - R.off) / (R.long - R.off));
  if (off > 0) { P.loose = true; P.feet = [[-14 - 20 * off, 7, -66], [-22 - 22 * off, -7, -62]]; } else P.feet = [foot(0, 0), foot(1, 0)];
  P.crown = c; P.eye = 1.3; P.tail = 20 * c - 24 * s;
  return P;
}
/** Up through the air, steep, beating hard; and across the yard, low (the same beat, lying flatter). */
export const CLIMB = { period: 0.36 } as const;
const winging = (pitch: number, far: number) => (t: number): CrPose => {
  const P = base(), a = (TAU * t) / CLIMB.period, c = Math.cos(a);
  P.pitch = pitch; P.z = CR_Z - 4 * c;
  beat(P, a, far, 14, 0, 1); P.twist = 4;
  P.loose = true; P.feet = [[-52, 6, -44 + 2 * c], [-55, -6, -42 + 2 * c]];
  headAt(P, at3(worldOf(P, NECK_ROOT), pitch < -30 ? [0.5, 0, 0.86] : [0.94, 0, 0.32], NECK_LONG * 0.94), pitch < -30 ? [0.7, 0, 0.7] : [1, 0, -0.06], 0.3);
  P.tail = -12; P.crown = 0.5; P.eye = 1.2;
  return P;
};
/** She falls like a spear: wings shut, beak first. The point of her beak is over the place she strikes. */
export const DIVE = { period: 0.1 } as const;
const PLUMB: Partial<CrPose> = { pitch: 76, open: 0.2, lift: -40, bend: -10, sweep: -40, twist: 0 };
function dive(t: number): CrPose {
  const P = { ...base(), ...PLUMB }, a = (TAU * t) / DIVE.period;
  P.z = 172; P.x = -26; P.roll = 2 * Math.sin(a); P.loose = true; P.feet = [[-66, 5, -20 + 2 * Math.sin(a)], [-70, -5, -18 - 2 * Math.sin(a)]];
  spear(P, [0, 0, worldOf(P, NECK_ROOT)[2] - 122], 0.01); P.tail = -10; P.crown = 0; P.eye = 1.6; P.glint = 1; P.flex = 6 * Math.sin(a);
  return P;
}
/** How high the point of her beak is over her floor point in that picture (the game lets her fall by that much more). */
export const DIVE_TIP = 172 - 122;
/** IN THE PAVING, beak first: wings fly open; she comes down behind it, draws it out, stands (HERS tiles behind the place). */
export const STRIKE = { long: 1.3, down: 0.34, out: 0.72, behind: 2.5 } as const;
function strike(t: number): CrPose {
  const S = STRIKE, P = base(), u = sm(clamp(t / S.down)), B = -S.behind * 39.19, o = clamp((t - S.out) / 0.2), tip: V3 = [0, 0, -16];
  const first = clamp(t / 0.07);
  P.pitch = KN(t, [[0, 74], [0.07, 66, 'out'], [S.down, 42], [S.out - 0.12, 36], [S.out, 24], [S.long, 0]]); P.z = KN(t, [[0, 108], [0.07, 98, 'out'], [S.down, CR_Z - 14, 'in'], [S.out, CR_Z - 14], [S.long, CR_Z]]);
  P.x = KN(t, [[0, -34], [0.07, -40], [S.down, B + 14], [S.out, B - 4], [S.long, B]]);
  P.loose = t < S.down - 0.02;
  if (P.loose) P.feet = [[mixn(-62, -6, u), 6, mixn(-20, -58, u)], [mixn(-66, -14, u), -6, mixn(-18, -58, u)]];
  else P.feet = [[B + CR_FEET[0][0] + 14 * (1 - sm((t - S.out) / 0.4)), CR_FEET[0][1], 0], [B + CR_FEET[1][0] - 12 * (1 - sm((t - S.out - 0.1) / 0.4)), CR_FEET[1][1], 0]];
  if (o <= 0) spear(P, tip, 0.02 + 0.1 * u); else { const e = sm(clamp((t - S.out) / (S.long - S.out - 0.1))); headAt(P, KV(e, [[0, at3(tip, norm(sub(tip, worldOf(P, NECK_ROOT))), -TO_TIP)], [0.3, [B + 58, 0, 62], 'lin'], [1, [B + HEAD0[0], 0, HEAD0[2]], 'lin']]), [1, 0, mixn(-1.1, -0.32, e)], mixn(0.2, 1, e)); }
  P.open = KN(t, [[0, 0.2], [0.09, 1, 'out'], [S.out, 0.95], [S.long - 0.1, 0.05]]); P.lift = KN(t, [[0, -40], [0.1, 46, 'out'], [S.down, -8], [0.5, 34], [S.out, 6], [S.long, 0]]); P.bend = KN(t, [[0, -10], [0.1, 24, 'out'], [S.down, -14], [0.5, 12], [S.long, 0]]); P.twist = KN(t, [[0, 0], [0.12, 24], [S.long, 0]]); P.sweep = KN(t, [[0, -40], [0.1, 0], [S.long, 0]]); P.flex = KN(t, [[0, 0], [0.06, -30], [0.2, 14], [S.long, 0]]);
  P.eye = 1.3; P.glint = 1 - first; P.crown = 1 - 0.8 * sm(t / S.long); P.tail = 14 * Math.sin(Math.PI * u);
  return P;
}

// ================================================================ 6. THE WIND ================================================================
/** Both wings wide open, their gold side to him; slow back, and all at once forward: three of these. The blast goes at `hit` of each. */
export const WIND = { period: 0.95, hit: 0.62, beats: 3 } as const;
function wind(t: number): CrPose {
  const W = WIND, P = base(), u = ((t / W.period) % 1 + 1) % 1, k = KN(u * W.period, [[0, -1], [0.44, 1, 'out'], [0.5, 1.05], [W.hit, -0.9, 'in'], [0.74, -1.08], [W.period, -1]]);
  P.pitch = -14 - 12 * k; P.z = CR_Z + 2 + 5 * k; P.x = 4 - 9 * k; P.open = 1; P.lift = 20 + 26 * k; P.bend = 6 + 8 * k + KN(u * W.period, [[0.46, 0], [0.58, 22], [0.66, -10], [0.8, 0]]); P.sweep = 14 - 26 * k; P.twist = 58; P.flex = KN(u * W.period, [[0, 6], [0.3, 12], [0.48, 0], [0.58, -40], [0.68, 16], [W.period, 6]]);
  P.feet = [foot(0, 14), foot(1, -12)];
  headAt(P, [HEAD0[0] - 8 - 10 * k, 0, HEAD0[2] + 2 + 5 * k], [1, 0, -0.3 + 0.12 * k]); P.gape = 0.5 * clamp(-k); P.crown = 1; P.eye = 1.3; P.tail = 12 * k;
  return P;
}

// ================================================================ 7. SHE TAKES AIM ================================================================
/** How high his claw is with the hero in it: there she puts her beak. */
export const AIM_Z = 112;
/** Her body low behind it, her neck drawn back like a bow, the beak dead level, one eye on the hero; she treads the ground. */
export const AIM = { period: 0.7 } as const;
function aim(t: number): CrPose {
  const P = base(), a = (TAU * t) / AIM.period, k = Math.sin(a), tr = 0.5 * Math.sin(t * 90);
  P.pitch = -4; P.z = CR_Z - 7 + 1.2 * k; P.x = -10; P.feet = [foot(0, 16, 6 * Math.max(0, k)), foot(1, -26, 6 * Math.max(0, -k))];
  headAt(P, [-4 + tr, 0, AIM_Z], [1, 0, 0], 0.15, [0.96, 0, 0.5]); P.in = ownWay(P, norm([1, 0, 0.1])); P.out = [0.75, 0, 0.75];
  P.open = 0.34; P.lift = 24 + 5 * k; P.bend = 6; P.sweep = -30; P.twist = 6; P.crown = 1; P.eye = 1.7; P.glint = 0.75 + 0.25 * Math.sin(a * 2); P.tail = 8;
  return P;
}
/** She runs, the beak dead level before her, wings swept back. */
export const RUN = { period: 0.4, pace: 9.5 } as const;
function run(t: number): CrPose {
  const P = base(), ph = ((t / RUN.period) % 1 + 1) % 1, a = TAU * ph, half = 44;
  P.pitch = 12; P.z = CR_Z - 8 + 4 * Math.abs(Math.cos(a)); P.x = 0;
  P.feet = [0, 1].map((k): V3 => { const u = (ph + k * 0.5) % 1; return u < 0.4 ? [CR_FEET[k][0] + half * (1 - 5 * u), CR_FEET[k][1] * 0.7, 0] : [CR_FEET[k][0] + half * (-1 + 2 * sm((u - 0.4) / 0.6)), CR_FEET[k][1] * 0.7, 34 * Math.sin((Math.PI * (u - 0.4)) / 0.6)]; }) as [V3, V3];
  headAt(P, [66, 0, AIM_Z], [1, 0, 0], 0.05); P.in = ownWay(P, norm([1, 0, 0.16])); P.out = [0.9, 0, 0.75];
  P.open = 0.62; P.lift = 24 + 7 * Math.sin(a * 2); P.bend = 4; P.sweep = -46; P.twist = 4; P.crown = 0.2; P.eye = 1.6; P.glint = 1; P.tail = -6;
  return P;
}
/** IN HIS CLAW: her beak is held; she pulls one way, he the other. */
export const TUGS = { period: 0.9, x: 124 } as const;
function tugged(t: number): CrPose {
  const P = base(), a = (TAU * t) / TUGS.period + Math.PI, k = 0.5 - 0.5 * Math.cos(a), j = Math.sin(a * 2);
  P.pitch = 6 - 24 * k; P.z = CR_Z - 6 - 5 * k; P.x = 6 - 15 * k; P.roll = 3 * j; P.feet = [foot(0, 28, 0), foot(1, -26 - 5 * k)];
  const tip: V3 = [TUGS.x, 0, AIM_Z];
  headAt(P, [tip[0] - TO_TIP, 0, AIM_Z - 2 * k], [1, 0, 0.035 * k], 0.05); P.in = ownWay(P, norm([1, 0, 0.1])); P.out = [0.9, 0, 0.6 - 0.3 * k];
  beat(P, a * 2 + 0.4, 44, 26, 0.4, 0.96); P.crown = 1; P.eye = 1.3; P.tail = 18 * k;
  return P;
}

// ================================================================ 8. SHE CARRIES HIM ================================================================
/** Over his back, both feet closed on it, beating with all she has. (Her floor point is his; the game lifts them both.) `HAUL_FEET`: how high over it her feet are. */
export const HAUL = { period: 0.42, feet: 54 } as const;
function haul(t: number): CrPose {
  const P = base(), a = (TAU * t) / HAUL.period, c = Math.cos(a);
  P.pitch = -16; P.x = -6; P.z = HAUL.feet + 60 - 5 * c; beat(P, a, 58, 16, 0.12, 1);
  P.feet = [[CR_FEET[0][0] + 6, 8, HAUL.feet], [CR_FEET[1][0] + 2, -8, HAUL.feet]]; P.grip = [1, 1];
  headAt(P, [HEAD0[0] + 2, 0, P.z + 50 + 3 * c], [1, 0, 0.05]); P.crown = 1; P.eye = 1.5; P.gape = 0.4 + 0.3 * c; P.tail = -14;
  return P;
}

// ================================================================ STRUCK; HE IS DEAD; SHE IS DEAD ================================================================
export const CREEL = { long: 0.5 } as const;
function creel(t: number): CrPose {
  const P = base(), a = Math.sin(Math.PI * clamp(t / CREEL.long) ** 0.7);
  P.pitch = -20 * a; P.x = -12 * a; P.z = CR_Z - 3 * a; P.feet = [foot(0, -4 * a, 12 * a), foot(1, -14 * a)];
  headAt(P, [HEAD0[0] - 26 * a, 6 * a, HEAD0[2] - 4 * a], [1, 0.3 * a, -0.3 + 0.8 * a]); P.open = 0.75 * a; P.lift = 40 * a; P.bend = 14 * a; P.twist = 24 * a; P.crown = a; P.eye = 1 + 0.6 * a; P.gape = 0.7 * a; P.tilt = -14 * a;
  return P;
}
/** He is dead: up to her full height, wings wide, their gold to the hero; her beak claps at the sky, three times. */
export const CWILD = { long: 1.5, claps: [0.5, 0.78, 1.06] } as const;
function cwild(t: number): CrPose {
  const P = base(), k = KN(t, [[0, 0], [0.34, 1, 'out'], [1.2, 1], [CWILD.long, 0]]), j = CWILD.claps.reduce((v, c) => Math.min(v, t < c ? clamp((c - t) / 0.16) : clamp((t - c) / 0.12)), 1), tr = shake(t, 0.3, 1.2, 0.8, 1);
  P.pitch = -30 * k; P.z = CR_Z + 5 * k; P.x = -6 * k; P.feet = [foot(0, 14 * k), foot(1, -12 * k)];
  headAt(P, [HEAD0[0] - 20 * k + tr, 0, HEAD0[2] + 8 * k], [1, 0, mixn(-0.32, 1.5, k)]); P.gape = 1.3 * j * k; P.open = k; P.lift = 34 * k + 6 * Math.sin(t * 13) * k; P.bend = 12 * k; P.twist = 58 * k; P.sweep = 4; P.flex = 8 * Math.sin(t * 13 + 1) * k; P.crown = k; P.eye = 1 + 0.7 * k; P.tail = 14 * k;
  return P;
}
/** HER END: her wings fly open, her neck sways like a reed, her legs go; she comes down on her right side and lies there: her neck in a soft curve over the stones, her beak on them, her left wing half
 * open, flat over the floor before her, the other under her, her legs together behind her. */
export const CDIE = { long: 3.4, down: 1.5 } as const;
function cdie(t: number): CrPose {
  const C = CDIE, P = base(), a = KN(t, [[0, 0], [0.3, 1, 'out'], [0.7, 0.8], [1.2, 0]]), f = sm((t - 0.55) / (C.down - 0.55)), lie = sm((t - 1.25) / 0.95), last = sm((t - 1.7) / 1.0);
  P.pitch = -22 * a - 4 * f; P.roll = 84 * f; P.z = mixn(CR_Z, 13, f * f) + 4 * Math.sin(Math.PI * clamp((t - C.down) / 0.22)); P.x = -8 * a - 12 * f; P.y = -6 * f;
  // (her feet: on the floor till she goes over; then they slide out behind her, one on the other)
  const g = sm((t - 0.7) / 0.85), FL: [V3, V3] = [[P.x - 62, P.y + 22, 4], [P.x - 59, P.y + 15, 3]];
  P.feet = [0, 1].map((k): V3 => { const h = foot(k as 0 | 1, (k ? -10 : 10) * a); return [mixn(h[0], FL[k][0], g), mixn(h[1], FL[k][1], g), mixn(h[2], FL[k][2], g) + 12 * Math.sin(Math.PI * g) * (1 - k)]; }) as [V3, V3];
  if (g > 0.45) { P.loose = true; P.feet = P.feet.map((q) => ownOf(P, q)) as [V3, V3]; }
  const H = KV(t, [[0, HEAD0], [0.3, [2, 0, HEAD0[2] + 4], 'out'], [0.62, [20, 20, HEAD0[2] - 10]], [0.95, [40, -14, 92]], [C.down, [50, -8, 14], 'in'], [1.7, [52, 0, 7]], [2.3, [51, 8, 6.5]], [C.long, [51, 8, 6.5]]]);
  P.head = ownOf(P, H); P.beak = ownWay(P, norm(KV(t, [[0, LOOK0], [0.3, [1, 0, 1], 'out'], [0.62, [1, 0.5, 0.1]], [0.95, [1, -0.2, -0.3]], [C.down, [1, 0.3, -0.1], 'in'], [2.3, [0.68, 0.74, -0.1]]])));
  P.out = ownWay(P, norm(KV(t, [[0, [1, 0, 0.35]], [0.95, [1, -0.2, 0.3]], [C.down, [0.9, -0.42, 0.12]], [2.3, [0.92, -0.38, 0.05]]]))); P.in = ownWay(P, norm(KV(t, [[0, [0.12, 0, 1]], [0.9, [0.4, 0.1, 0.8]], [C.down, [0.9, 0.3, -0.2]], [2.3, [0.5, 0.86, -0.08]]])));
  P.tilt = 78 * f; P.gape = 0.6 * a; P.crown = a * (1 - lie); P.eye = 1.4 * (1 - last); P.alive = false; P.tail = 10 * a;
  // (both fly open and go limp; the upper one falls over her breast to the floor and lies there; the lower one shuts as she comes down on it)
  P.open = KN(t, [[0, 0], [0.26, 1, 'out'], [1.2, 0.95], [2.2, 0.86]]); P.lift = KN(t, [[0, 0], [0.26, 52, 'out'], [0.8, 24], [C.down, -34], [2.0, -106], [C.long, -107]]); P.bend = KN(t, [[0, 0], [0.26, 20], [0.8, -10], [C.down, 14], [2.0, 15], [C.long, 15]]);
  P.twist = 30 * a; P.sweep = 24 * lie; P.flex = 10 * a * Math.sin(t * 20) + 12 * Math.sin(Math.PI * clamp((t - 1.3) / 0.7));
  P.other = { open: KN(t, [[0, 0], [0.26, 1, 'out'], [0.8, 0.9], [C.down - 0.1, 0]]), lift: KN(t, [[0, 0], [0.26, 52, 'out'], [0.8, 20], [C.down, 0]]), bend: P.bend * (1 - f), sweep: 0, twist: 30 * a, flex: 0 };
  return P;
}

const n30 = (long: number): number => Math.round(long * 30);
export const CR: Record<string, Move<CrPose>> = {
  idle: { n: STAND * 10, fps: 10, loop: true, pose: crStand, fine: [[0, 9]] },
  walk: { n: 20, fps: 20 / CWALK.period, loop: true, pose: crWalk, fine: [[0, 9]] },
  stabs: { n: n30(STABS.long), fps: 30, pose: stabs, fine: [[0.4, 0.66], [0.86, 1.1], [1.44, 1.7]] },
  stuck: { n: 28, fps: 28 / STUCK.period, loop: true, pose: stuck },
  pop: { n: n30(POP.long), fps: 30, pose: pop, fine: [[0, 0.24]] },
  rise: { n: n30(RISE.long), fps: 30, pose: rise, fine: [[0.3, 0.62]] },
  climb: { n: 10, fps: 10 / CLIMB.period, loop: true, pose: winging(-52, 58), fine: [[0, 9]] },
  glide: { n: 10, fps: 10 / CLIMB.period, loop: true, pose: winging(4, 46), fine: [[0, 9]] },
  dive: { n: 3, fps: 30, loop: true, pose: dive, fine: [[0, 9]] },
  strike: { n: n30(STRIKE.long), fps: 30, pose: strike, fine: [[0, 0.36]] },
  wind: { n: 28, fps: 28 / WIND.period, loop: true, pose: wind, fine: [[0.46, 0.7]] },
  aim: { n: 14, fps: 20, loop: true, pose: aim },
  run: { n: 12, fps: 30, loop: true, pose: run, fine: [[0, 9]] },
  tugged: { n: 28, fps: 28 / TUGS.period, loop: true, pose: tugged },
  haul: { n: 12, fps: 12 / HAUL.period, loop: true, pose: haul, fine: [[0, 9]] },
  creel: { n: n30(CREEL.long), fps: 30, pose: creel },
  cwild: { n: n30(CWILD.long), fps: 30, pose: cwild },
  die: { n: n30(CDIE.long), fps: 30, pose: cdie },
};
