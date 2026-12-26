// WHAT HER DEAD DO (art/necro_new_dead.ts paints them), thirty pictures a second. Three kinds and the giant, each a somebody by how he moves:
//   rib     the eager one: low, always on the balls of his feet, his free hand clawing the air; he throws himself after his sword.
//   wall    the stubborn one: his bone first, himself behind it; then the claw comes over its rim.
//   lance   the proud one: straight as his spear; he charges with it levelled and strikes with it from over his head, the claw first.
//   giant   heavy: he goes on three limbs, and what his great hand comes down on stays down.
// THE LISTS: stand (and with his skull turned to his left, to his right: to her), stoop (she lifts her hand: a dog before a throw), run, strike (lands on its 8th picture), leap (into the crowd, the
// fire in him swelling), burst, crumble (his time is over, or he climbs her blade), rise (a hand of bone between the stones, the weapon as a prop, then he).
// A list is a line of keys (`K`): a few numbers of him at a picture; what a key does not name goes on as it was; between keys every number runs in one smooth line, or by the key's own `e`.
import { BODY, deadRest, round_ } from './necro_new_dead';
import type { DeadKind, DeadPose, Loose, Part } from './necro_new_dead';
import { D, clamp, mixn, sm } from './necro_new_kit';
import { easeOf } from './clip';
import type { Ease } from './clip';
import { add, heading, mul, norm, solve } from './skeleton';
import type { Posed, V3 } from './skeleton';

export interface DeadList { n: number; loop?: number; hit?: number; pack: string; shown?: (i: number) => number; pose: (i: number) => DeadPose; still?: DeadPose }

/** All that is told of a picture of one of them: lengths in dots, turns in degrees, x the way he faces, y to his left, z up; hands and weapon from the place he stands on. */
interface N {
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; side: number; turn: number; up: number; tilt: number;
  lfx: number; lfy: number; lfz: number; lfp: number; lft: number; rfx: number; rfy: number; rfz: number; rfp: number; rft: number;
  lx: number; ly: number; lz: number; le: number; rx: number; ry: number; rz: number; re: number;
  /** What he holds: the way it points (`az`, `el`), its roll, where along the spear his right hand is. The giant: the way his great hand points. */
  az: number; el: number; ro: number; gz: number;
  /** The shield bearer's claw. How far a claw is turned into the blow. His free fingers, or the giant's: closed (1). The way his free hand reaches. The spear in both hands: where the left one is (0: it is not). */
  caz: number; cel: number; into: number; grip: number; raz: number; rel: number; both: number;
  fire: number; blow: number; sink: number; eo: number; es: number; ef: number; bk: number; bl: number; bz: number; arms: number;
}
type Key = Partial<N> & { f: number; e?: Ease };

/** As he stands (necro_new_dead.ts), in these numbers. */
function restOf(kind: DeadKind): N {
  const r = deadRest(kind), s = solve(BODY[kind], r.q), q = r.q as unknown as Record<string, number>;
  return {
    px: q.px, py: q.py, pz: q.pz, yaw: q.yaw, pitch: q.pitch, roll: q.roll, twist: q.twist, bend: q.bend, side: q.side, turn: 0, up: q.faceUp, tilt: q.faceTilt,
    lfx: q.lfx, lfy: q.lfy, lfz: q.lfz, lfp: q.lfp, lft: q.lft, rfx: q.rfx, rfy: q.rfy, rfz: q.rfz, rfp: q.rfp, rft: q.rft,
    lx: s.handL[0], ly: s.handL[1], lz: s.handL[2], le: q.le, rx: s.handR[0], ry: s.handR[1], rz: s.handR[2], re: q.re, az: r.w.az, el: r.w.el, ro: r.w.roll, gz: 41,
    caz: 0, cel: 90, into: 0, grip: 0, raz: 28, rel: -38, both: 0, fire: 1, blow: 0, sink: 0, eo: 0, es: 0, ef: -1, bk: -1, bl: 0, bz: 0, arms: 1,
  };
}
const REST = Object.fromEntries((['rib', 'wall', 'lance', 'giant'] as const).map((k) => [k, restOf(k)])) as Record<DeadKind, N>;
const FIELDS = Object.keys(REST.rib) as (keyof N)[];

/** The numbers at picture `f`: each a smooth line through its keys that never runs past them; `e` of a key: the way to it. */
function at(K: readonly Key[], f: number, base: N): N {
  const out = { ...base }, val = (i: number, q: keyof N): number => { for (let j = i; j >= 0; j--) if (K[j][q] !== undefined) return K[j][q] as number; return base[q]; }, last = K.length - 1;
  let i = 0;
  while (i < last - 1 && f >= K[i + 1].f) i++;
  if (!last || f <= K[0].f || f >= K[last].f) { for (const q of FIELDS) out[q] = val(!last || f <= K[0].f ? 0 : last, q); return out; }
  const a = K[i], b = K[i + 1], h = b.f - a.f, u = clamp((f - a.f) / h), m = (p: number, r: number): number => (p * r <= 0 ? 0 : (2 * p * r) / (p + r));
  for (const q of FIELDS) {
    const y0 = val(i, q), y1 = val(i + 1, q);
    if (y0 === y1) { out[q] = y0; continue; }
    if (b.e) { out[q] = mixn(y0, y1, easeOf(b.e, u)); continue; }
    const s = (y1 - y0) / h, sl = i > 0 ? (y0 - val(i - 1, q)) / (a.f - K[i - 1].f) : 0, sr = i < last - 1 ? (val(i + 2, q) - y1) / (K[i + 2].f - b.f) : 0, m0 = a.e && i > 0 ? s : m(sl, s), m1 = m(s, sr), u2 = u * u, u3 = u2 * u;
    out[q] = (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * m1;
  }
  return out;
}

/** His pose from his numbers. What he holds goes with the hand that holds it, where that hand really gets to; his other hand takes the spear where it can reach it, or not at all. */
function poseOf(kind: DeadKind, n: N): DeadPose {
  const r = deadRest(kind), B0 = BODY[kind], B = n.arms === 1 ? B0 : { ...B0, upperArm: B0.upperArm * n.arms, foreArm: B0.foreArm * n.arms }, T = heading(n.az, n.el);
  const q = { ...r.q, px: n.px, py: n.py, pz: n.pz, yaw: n.yaw, pitch: n.pitch, roll: n.roll, twist: n.twist, bend: n.bend, side: n.side, faceTurn: n.turn, faceUp: n.up, faceTilt: n.tilt, lhIn: 2, lhx: n.lx, lhy: n.ly, lhz: n.lz, le: n.le, rhIn: 2, rhx: n.rx, rhy: n.ry, rhz: n.rz, re: n.re,
    lfx: n.lfx, lfy: n.lfy, lfz: n.lfz, lfp: n.lfp, lft: n.lft, rfx: n.rfx, rfy: n.rfy, rfz: n.rfz, rfp: n.rfp, rft: n.rft } as Posed;
  const s = solve(B, q), moved = (got: V3, x: number, y: number, z: number): boolean => Math.hypot(got[0] - x, got[1] - y, got[2] - z) > 0.02, hr: V3 = moved(s.handR, n.rx, n.ry, n.rz) ? s.handR : [n.rx, n.ry, n.rz], hl: V3 = moved(s.handL, n.lx, n.ly, n.lz) ? s.handL : [n.lx, n.ly, n.lz];
  const dw: V3 = kind === 'lance' ? [r.w.at[0] - (r.q as Posed).rhx, r.w.at[1] - (r.q as Posed).rhy, 0] : [0, 0, 0], hold: V3 = kind === 'wall' ? hl : add(hr, dw);
  let both = 0;
  if (kind === 'lance' && n.both > 0.5) {
    const L = (B.upperArm + B.foreArm) * 0.985, P = (z: number): V3 => add(hold, mul(T, z - n.gz));
    let least = 99;
    for (let z = 4; z <= 76; z++) { const p = P(z), d = Math.hypot(p[0] - s.shoulderL[0], p[1] - s.shoulderL[1], p[2] - s.shoulderL[2]); if (d <= L && Math.abs(z - n.gz) > 6 && Math.abs(z - n.both) < least) { least = Math.abs(z - n.both); both = z; } }
    if (both) { const p = P(both); q.lhx = p[0]; q.lhy = p[1]; q.lhz = p[2]; }
  }
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6;
  return {
    q, w: { at: hold, az: n.az, el: n.el, roll: n.ro, ...(near(n.gz, 41) ? {} : { gz: n.gz }) }, ...(near(n.caz, 0) && near(n.cel, 90) ? {} : { c: { az: n.caz, el: n.cel } }), ...(n.grip > 0.001 ? { grip: n.grip } : {}), ...(n.into > 0.001 ? { into: Math.min(1, n.into) } : {}),
    ...(near(n.raz, 28) && near(n.rel, -38) ? {} : { reach: heading(n.raz, n.rel) }), ...(both ? { both } : {}), fire: n.fire, ...(n.blow > 0.01 ? { blow: n.blow } : {}), ...(n.sink > 0.05 ? { sink: n.sink } : {}),
    ...(n.eo > 0.02 || n.es > 0.02 ? { earth: { open: n.eo, lift: n.es, ...(n.ef >= 0 && n.ef < 1 ? { fly: n.ef } : {}) } } : {}), ...(n.bk >= 0 && n.bk < 1 ? { blast: { k: n.bk, long: n.bl, z: n.bz } } : {}), ...(n.arms !== 1 ? { arms: n.arms } : {}),
  };
}
const keyed = (kind: DeadKind, K: readonly Key[], n: number, more: Omit<DeadList, 'n' | 'pose'>): DeadList => ({ n, ...more, pose: (i) => poseOf(kind, at(K, i, REST[kind])) });

// --- STANDING ----------------------------------------------------------------------------------------------------------------------------------------------
/** He breathes, though he has nothing to breathe with: it is her cold fire that goes up and down in him. Seen every second picture. */
function stand(kind: DeadKind, look: number): DeadList {
  const n = kind === 'giant' ? 40 : 30, base = { ...REST[kind], turn: look };
  const pose = (i: number): DeadPose => {
    const a = (i / n) * Math.PI * 2, s = Math.sin(a), c = 0.5 - 0.5 * Math.cos(a), b = { ...base };
    b.fire = 1 + 0.22 * s;
    if (kind === 'rib') { b.pz -= 1.4 * c; b.px += 0.7 * s; b.lz += 1.4 * s; b.lx += 1.6 * c; b.grip = 0.55 * c; b.rz -= 1.4 * c; b.el += 5 * c; b.pitch += 2 * c; }
    if (kind === 'wall') { b.pz -= 1.0 * c; b.lz -= 1.6 * c; b.el += 2 * s; b.rz += 1.2 * s; b.cel += 7 * s; b.twist += 2 * s; }
    if (kind === 'lance') { b.tilt += 1.5 * s; b.up += 1.4 * c; b.twist += 1.0 * s; }
    if (kind === 'giant') { b.pz -= 1.6 * c; b.bend += 2.4 * c; b.rz -= 2.2 * c; b.ry -= 1.2 * s; b.grip = 0.3 * c; b.el -= 5 * c; b.lz += 1.0 * s; b.side += 1.2 * s; }
    return poseOf(kind, b);
  };
  return { n, loop: 0, pack: 'stand', shown: (i) => i - (i % 2), pose, still: poseOf(kind, base) };
}

// --- RUNNING -----------------------------------------------------------------------------------------------------------------------------------------------
/** The two feet of a run at `k` (0 to 1 round): each strikes the floor before him, is dragged through under him and thrown up behind. `S`: how far before and behind, `up`: how high. */
function feet(b: N, k: number, S: number, up: number, mid: number, wide = 0): void {
  for (const [L, o] of [[true, 0], [false, 0.5]] as const) {
    const a = ((k + o) % 1 + 1) % 1, down = a < 0.42, u = down ? a / 0.42 : (a - 0.42) / 0.58, x = down ? mixn(S, -S, u) : mixn(-S, S, sm(u)), z = down ? 0 : up * Math.sin(Math.PI * Math.min(1, u * 1.12 + 0.02)) ** 0.8, p = down ? mixn(-8, 26, u) : mixn(60, -14, sm(u));
    if (L) { b.lfx = mid + x; b.lfz = Math.max(0, z); b.lfp = p; b.lft = 6; b.lfy = wide; } else { b.rfx = mid + x; b.rfz = Math.max(0, z); b.rfp = p; b.rft = -6; b.rfy = -wide; }
  }
}
function run(kind: DeadKind): DeadList {
  const n = kind === 'giant' ? 28 : 14;
  return { n, loop: 0, pack: 'go', pose: (i) => {
    const k = i / n, a = k * Math.PI * 2, b = { ...REST[kind] }, s = Math.sin(a), c = Math.cos(a), hop = Math.cos(2 * a + 0.5);
    if (kind !== 'giant') feet(b, k, 17, 13, 1);
    b.fire = 1.15;
    if (kind === 'rib') Object.assign(b, { px: 2, pz: -5.5 + 3.2 * hop, pitch: 34, bend: 12, twist: -14 + 14 * c, yaw: -5 * c, up: 6, rx: -9 + 3 * c, ry: -15, rz: 48 + 2 * hop, re: 40, az: -6, el: 146 + 5 * hop, lx: 27 - 7 * c, ly: 10, lz: 40 + 4 * s + 2 * hop, raz: 0, rel: 24, grip: 0.4 - 0.4 * c, blow: 0.85 });
    if (kind === 'wall') Object.assign(b, { px: 0, pz: -5.5 + 2.8 * hop, pitch: 24, bend: 10, twist: 12 + 7 * c, up: 4, lx: 21 + 1.5 * c, ly: 14, lz: 42 + 2 * hop, az: 0, el: 72, rx: -13 - 5 * c, ry: -17, rz: 42 + 2 * hop - 2 * c, re: 30, caz: 0, cel: 116, blow: 0.85 });
    if (kind === 'lance') Object.assign(b, { px: 0, pz: -4 + 3 * hop, pitch: 15, bend: 3, twist: -20 + 6 * c, yaw: -3 * c, up: 5, rx: -5 + 1.5 * c, ry: -9, rz: 43 + 2.2 * hop, re: 46, az: 3, el: 3 + 2 * hop, gz: 36, both: 55, into: 0.35, blow: 0.9 });
    if (kind === 'giant') {
      // (three-legged: the great hand is planted, he swings through past it; then the two feet)
      const g = (k + 0.08) % 1, on = g < 0.46, u = on ? g / 0.46 : (g - 0.46) / 0.54, hx = on ? mixn(34, -8, u) : mixn(-8, 34, sm(u)), hz = on ? 13 : 13 + 26 * Math.sin(Math.PI * u) ** 0.8;
      feet(b, k + 0.34, 13, 11, -2, 1);
      Object.assign(b, { px: 3, pz: -8 + 3.0 * Math.cos(a - 0.5), pitch: 30 + 5 * Math.cos(a - 0.6), bend: 16, twist: -4 + 20 * Math.cos(a + 0.2), side: -5 * s, yaw: 5 * c, up: 0, rx: hx, ry: -27, rz: hz, re: 16, az: -4, el: on ? mixn(-58, -84, u) : mixn(-84, -34, sm(u)), grip: on ? 0.5 : 0.12, lx: 12 - 14 * c, ly: 28, lz: 40 + 5 * s, le: 30, blow: 0.55 });
    }
    return poseOf(kind, b);
  } };
}

// --- THE BLOWS: wound up by the 6th picture, landing on the 8th, whatever he has -----------------------------------------------------------------------------------
const STRIKE: Record<DeadKind, readonly Key[]> = {
  // (over his shoulder and slantwise down through whoever stands there; it carries him round after it)
  rib: [
    { f: 0, pitch: 22, twist: -24, rx: -8, rz: 54, el: 112, lx: 24, lz: 44, blow: 0.7, lfx: 14, rfx: -12 },
    { f: 3, px: -2, pz: -6, pitch: 2, bend: -4, yaw: -24, twist: -42, up: 10, rx: -14, ry: -13, rz: 66, re: 60, az: -14, el: 138, lx: 23, ly: 9, lz: 50, lfx: 16, lfz: 7, lfp: -10, rfx: -12, rft: -46, blow: 0.35 },
    { f: 6, px: -4, pz: -4, pitch: -10, bend: -12, yaw: -32, twist: -52, up: 14, rx: -23, ry: -8, rz: 68, re: 66, az: -26, el: 178, lx: 21, ly: 12, lz: 54, lfx: 19, lfz: 9, lfp: -14, fire: 1.3, blow: 0.2 },
    { f: 8, px: 13, pz: -11, pitch: 26, bend: 20, yaw: 20, twist: 34, side: 6, up: 4, rx: 30, ry: -3, rz: 40, re: 10, az: 14, el: -8, ro: -20, lx: -6, ly: 19, lz: 36, raz: 160, rel: -20, lfx: 25, lfy: 2, lfz: 0, lfp: 0, rfx: -15, rfp: 30, blow: 0.5, e: 'in' },
    { f: 10, px: 15, pz: -13, pitch: 34, bend: 24, yaw: 28, twist: 50, rx: 21, ry: 19, rz: 21, az: 78, el: -22, ro: -10, lx: -9, ly: 21, lz: 40, blow: 0.9 },
    { f: 12, px: 14, pz: -12, yaw: 28, twist: 50, rx: 13, ry: 24, rz: 21, az: 104, el: -14, blow: 0.5 },
    { f: 17, px: 1, pz: -6, pitch: 12, bend: 9, yaw: 0, twist: -12, side: 0, up: 12, rx: -3, ry: -15, rz: 50, re: 66, az: 0, el: 80, ro: -46, lx: 17, ly: 18, lz: 38, le: 60, raz: 28, rel: -38, lfx: 12, rfx: -10, rfp: 0, rft: -30, lfy: 1.5, fire: 1, blow: 0.1 },
  ],
  // (the bone is thrust ahead of him; behind it the claw goes down and back, over his head in one great round, and home through whoever is left standing)
  wall: [
    { f: 0, pitch: 16, lx: 20, lz: 45, rx: -10, rz: 46, cel: 106, blow: 0.7, lfx: 12, rfx: -12 },
    { f: 3, px: -1, pz: -6, pitch: 8, bend: 2, yaw: -18, twist: -26, lx: 20, ly: 10, lz: 47, az: -8, el: 86, rx: -18, ry: -17, rz: 48, re: 40, cel: 150, lfx: 15, lfz: 6, lfp: -10, rfx: -12, blow: 0.4 },
    { f: 6, px: -5, pz: -4, pitch: -10, bend: -10, yaw: -34, twist: -50, up: 12, lx: 19, ly: 9, lz: 51, rx: -27, ry: -12, rz: 44, cel: 206, lfx: 18, lfz: 9, fire: 1.3, blow: 0.2 },
    { f: 7, px: 2, pz: -3, pitch: 2, bend: 2, yaw: -8, twist: -6, lx: 16, ly: 17, lz: 50, rx: -22, ry: -13, rz: 76, cel: 165, into: 0.7, lfx: 24, lfz: 7 },
    { f: 8, px: 21, pz: -13, pitch: 30, bend: 26, yaw: 24, twist: 48, up: 4, lx: 5, ly: 26, lz: 40, az: 66, el: 70, rx: 49, ry: -3, rz: 32, re: 8, caz: 4, cel: -18, into: 1, lfx: 32, lfz: 0, lfp: 0, rfx: -14, rfp: 32, blow: 0.5 },
    { f: 10, px: 19, pz: -15, pitch: 36, bend: 28, yaw: 30, twist: 54, lx: -1, ly: 26, lz: 40, az: 76, rx: 26, ry: 6, rz: 16, caz: 12, cel: -66, blow: 0.9 },
    { f: 12, px: 13, pz: -13, pitch: 34, twist: 52, rx: 6, ry: 8, rz: 18, caz: 14, cel: -112, blow: 0.5 },
    { f: 14, px: 8, pz: -10, pitch: 24, bend: 18, yaw: 14, twist: 34, rx: 0, ry: -10, rz: 24, caz: 8, cel: -96, into: 0.6 },
    { f: 17, px: 1, pz: -4.5, pitch: 8, bend: 7, yaw: 0, twist: 12, up: 12, lx: 15, ly: 17, lz: 46, az: 6, el: 80, rx: -3, ry: -20, rz: 36, re: 24, caz: 0, cel: 20, into: 0, lfx: 9, rfx: -9, rfp: 0, fire: 1, blow: 0.1 },
  ],
  // (from over his head, the shaft running through his hands, the claw first; and he drags it on round, and him it has caught)
  lance: [
    { f: 0, pitch: 10, twist: -16, rx: -3, ry: -13, rz: 42, el: 26, gz: 38, both: 56, into: 0.4, blow: 0.7, lfx: 10, rfx: -12 },
    { f: 3, px: -2, pz: -3, pitch: -4, bend: -6, yaw: -12, twist: -24, up: 12, rx: -5, ry: -11, rz: 63, re: 50, az: -4, el: 96, gz: 42, both: 18, into: 0.75, lfx: 13, lfz: 6, lfp: -10, blow: 0.4 },
    { f: 6, px: -7, pz: -1, pitch: -18, bend: -16, yaw: -16, twist: -30, up: 18, rx: -15, ry: -8, rz: 76, re: 56, az: -6, el: 164, gz: 38, both: 14, into: 1, lfx: 18, lfz: 10, fire: 1.3, blow: 0.1 },
    { f: 8, px: 14, pz: -10, pitch: 30, bend: 24, yaw: 8, twist: 18, up: 2, rx: 25, ry: -6, rz: 38, re: 14, az: 2, el: -9, gz: 56, both: 32, lfx: 26, lfz: 0, lfp: 0, rfx: -16, rfp: 28, blow: 0.6, e: 'in' },
    { f: 10, px: 15, pz: -13, pitch: 38, bend: 26, yaw: 16, twist: 34, rx: 21, ry: 2, rz: 26, az: 34, el: -16, blow: 0.9 },
    { f: 12, px: 13, pz: -12, pitch: 34, yaw: 22, twist: 44, rx: 13, ry: 8, rz: 27, az: 84, el: -10, blow: 0.6 },
    { f: 14, px: 8, pz: -7, pitch: 20, bend: 12, yaw: 10, twist: 18, rx: 6, ry: -4, rz: 36, az: 80, el: 22, gz: 48, both: 26, into: 0.7 },
    { f: 17, px: 1, pz: -1, pitch: 2, bend: -1, yaw: 0, twist: -4, up: 13, rx: 2, ry: -17, rz: 42, re: 34, az: 0, el: 78, gz: 43, both: 0, into: 0.1, lx: 6, ly: 9, lz: 42, lfx: 4, rfx: -4, rfp: 0, fire: 1, blow: 0.1 },
  ],
  // (up on his feet, the great hand over everybody and behind them; down with all of him after it, and dragged home through whatever is left)
  giant: [
    { f: 0, pitch: 14, twist: -10, rx: 2, ry: -34, rz: 46, el: -30 },
    { f: 3, px: -4, pz: -2, pitch: -6, bend: -6, yaw: -16, twist: -28, up: 12, rx: -12, ry: -32, rz: 84, re: 20, az: -8, el: 70, grip: 0, lx: 22, ly: 24, lz: 52, le: 30, lfx: 10, rfx: -8 },
    { f: 6, px: -9, pz: 1, pitch: -20, bend: -20, yaw: -22, twist: -40, side: 8, up: 18, rx: -36, ry: -24, rz: 95, re: 26, az: -6, el: 204, lx: 24, ly: 20, lz: 60, lfx: 17, lfz: 9, lfp: -10, fire: 1.5, blow: 0.1 },
    { f: 7, px: -3, pz: 1, pitch: -12, bend: -10, yaw: -16, twist: -30, side: 4, rx: -20, ry: -24, rz: 114, el: 148, lx: 18, ly: 24, lz: 58, lfx: 22, lfz: 8 },
    { f: 8, px: 17, pz: -13, pitch: 34, bend: 30, yaw: 12, twist: 26, side: -4, up: 0, rx: 52, ry: -10, rz: 23, re: 8, az: 4, el: -34, grip: 0.12, lx: -2, ly: 32, lz: 44, lfx: 27, lfz: 0, lfp: 0, rfx: -14, rfp: 26, blow: 0.6 },
    { f: 9, rx: 48, rz: 15, pz: -15, el: -36, blow: 0.8 },
    { f: 12, px: 15, pz: -16, pitch: 40, bend: 32, yaw: 20, twist: 42, rx: 28, ry: 4, rz: 13, az: 10, el: -66, grip: 0.6, blow: 0.4 },
    { f: 16, px: 11, pz: -15, pitch: 38, bend: 30, yaw: 18, twist: 38, rx: 8, ry: -6, rz: 14, el: -92, grip: 0.8, blow: 0.1 },
    { f: 27, px: 0, pz: -4, pitch: 9, bend: 10, yaw: 0, twist: 6, side: 0, up: 9, rx: 1, ry: -35, rz: 38, re: 14, az: -8, el: -56, grip: 0.1, lx: -6, ly: 30, lz: 41, le: 40, lfx: 7, rfx: -5, rfp: 0, fire: 1 },
  ],
};

// --- SHE LIFTS HER HAND: a dog before a throw ---------------------------------------------------------------------------------------------------------------------
const STOOP: Record<DeadKind, readonly Key[]> = {
  rib: [{ f: 0 }, { f: 5, px: -3, pz: -13, pitch: 34, bend: 16, twist: -22, up: 14, rx: -13, ry: -16, rz: 36, el: 128, lx: 17, ly: 9, lz: 16, raz: 0, rel: -30, lfx: 13, rfx: -13, fire: 1.5, e: 'out' }, { f: 7, px: -4, pz: -14 }],
  wall: [{ f: 0 }, { f: 5, px: -2, pz: -12, pitch: 24, bend: 14, twist: 14, up: 12, lx: 19, ly: 14, lz: 34, el: 74, rx: -14, ry: -19, rz: 30, cel: 112, lfx: 12, rfx: -13, fire: 1.5, e: 'out' }, { f: 7, px: -3, pz: -13 }],
  lance: [{ f: 0 }, { f: 5, px: -3, pz: -9, pitch: 16, bend: 6, twist: -20, up: 12, rx: -6, ry: -10, rz: 36, re: 46, el: 8, gz: 37, both: 54, into: 0.35, lfx: 11, rfx: -12, rft: -36, fire: 1.5, e: 'out' }, { f: 7, px: -4, pz: -10 }],
  giant: [{ f: 0 }, { f: 5, px: 0, pz: -11, pitch: 26, bend: 18, twist: 10, up: 8, rx: 16, ry: -32, rz: 16, el: -66, grip: 0.4, lx: 2, lz: 34, lfx: 8, rfx: -7, fire: 1.5, e: 'out' }, { f: 7, pz: -12 }],
};

// --- INTO THE CROWD: he leaps, and what burns in him gets out --------------------------------------------------------------------------------------------------------
/** The height of his leap at picture `f`. */
const high = (f: number): number => { const k = clamp((f - 1.5) / 9.5); return 4 * 21 * k * (1 - k); };
const LEAP: Record<'rib' | 'wall' | 'lance', readonly Key[]> = {
  rib: [
    { f: 0, px: 2, pz: -9, pitch: 36, bend: 14, twist: -10, up: 6, rx: -10, rz: 42, el: 140, lx: 20, lz: 34, lfx: 16, rfx: -14, rfp: 30, blow: 0.85, fire: 1.4 },
    { f: 3, px: 4, pz: 2, pitch: 14, bend: -4, twist: -34, up: 12, rx: -12, ry: -13, rz: 70, el: 126, lx: 24, ly: 10, lz: 58, raz: 0, rel: 40, lfx: 18, lfz: 9, rfx: -16, rfz: 3, rfp: 50, blow: 0.7, fire: 1.9 },
    { f: 7, px: 5, pz: 2, pitch: -4, bend: -14, twist: -40, rx: -12, ry: -11, rz: 76, el: 128, lx: 22, lz: 62, lfx: 14, lfz: 11, rfx: -9, rfz: 10, blow: 0.4, fire: 2.6 },
    { f: 11, px: 6, pz: -5, pitch: 24, bend: 22, twist: -10, up: 4, rx: 2, ry: -13, rz: 58, el: 96, lx: 14, ly: 13, lz: 48, lfx: 13, lfz: 0, rfx: -2, rfz: 2, rfp: 20, blow: 0.1, fire: 3.6 },
  ],
  wall: [
    { f: 0, px: 1, pz: -9, pitch: 28, bend: 12, up: 4, lx: 21, lz: 36, el: 70, rx: -14, rz: 38, cel: 118, lfx: 16, rfx: -14, rfp: 30, blow: 0.85, fire: 1.4 },
    { f: 3, px: 4, pz: 2, pitch: 10, bend: -2, lx: 22, ly: 13, lz: 55, el: 80, rx: -13, ry: -17, rz: 62, cel: 130, lfx: 17, lfz: 9, rfx: -15, rfz: 3, rfp: 50, blow: 0.7, fire: 1.9 },
    { f: 7, px: 5, pz: 2, pitch: -6, bend: -12, twist: -8, lx: 15, ly: 20, lz: 62, az: 20, el: 92, rx: -13, ry: -16, rz: 70, cel: 136, lfx: 13, lfz: 11, rfx: -9, rfz: 10, blow: 0.4, fire: 2.6 },
    { f: 11, px: 6, pz: -5, pitch: 22, bend: 22, twist: 6, lx: 17, ly: 15, lz: 45, az: 6, el: 82, rx: 0, ry: -17, rz: 52, cel: 104, lfx: 13, lfz: 0, rfx: -2, rfz: 2, rfp: 20, blow: 0.1, fire: 3.6 },
  ],
  lance: [
    { f: 0, px: 0, pz: -8, pitch: 20, bend: 6, twist: -20, up: 5, rx: -5, ry: -9, rz: 38, re: 46, el: 8, gz: 36, both: 55, into: 0.4, lfx: 16, rfx: -14, rfp: 30, blow: 0.9, fire: 1.4 },
    { f: 3, px: 3, pz: 3, pitch: 6, bend: -4, rx: -5, ry: -12, rz: 58, el: 62, gz: 42, both: 24, into: 0.8, lfx: 17, lfz: 9, rfx: -15, rfz: 3, rfp: 50, blow: 0.7, fire: 1.9 },
    { f: 7, px: 4, pz: 3, pitch: -8, bend: -12, up: 12, rx: -8, ry: -9, rz: 76, el: 112, gz: 50, both: 28, into: 1, lfx: 13, lfz: 11, rfx: -9, rfz: 10, blow: 0.4, fire: 2.6 },
    { f: 11, px: 6, pz: -4, pitch: 22, bend: 18, up: 4, rx: 10, ry: -9, rz: 62, el: 54, gz: 58, both: 36, lfx: 13, lfz: 0, rfx: -2, rfz: 2, rfp: 20, blow: 0.1, fire: 3.6 },
  ],
};
/** What rides up with him. */
const lifted = (n: N, h: number): N => ({ ...n, pz: n.pz + h, lfz: n.lfz + h, rfz: n.rfz + h, lz: n.lz + h, rz: n.rz + h });

// --- COMING APART --------------------------------------------------------------------------------------------------------------------------------------------------
type Flight = readonly [part: Part, az: number, far: number, up: number, spin: number];
/** Which way what one can name of him goes (degrees round him, dots, how steep), and how it turns; the rest of him is lost in the fire. */
const FLIES: Record<DeadKind, readonly Flight[]> = {
  rib: [['held', -58, 40, 26, 250], ['head', 30, 44, 62, -300], ['cage', 170, 30, 52, 150], ['foreL', 96, 62, 34, 420], ['foreR', -120, 58, 40, -400]],
  wall: [['heldL', 62, 44, 44, -200], ['held', -64, 58, 40, 380], ['head', -18, 44, 64, 300], ['cage', 172, 30, 52, -150], ['foreR', 118, 60, 34, -400]],
  lance: [['held', -48, 30, 34, 200], ['head', 34, 44, 62, -300], ['cage', -172, 30, 52, 150], ['foreL', 92, 62, 34, 420], ['foreR', -122, 58, 40, -400]],
  giant: [['foreR', -46, 52, 40, 220], ['head', 18, 46, 66, -260], ['A', 74, 64, 50, 320], ['B', -8, 66, 26, -300], ['cage', 170, 36, 52, 130], ['foreL', 112, 66, 38, 380]],
};
/** The dragon's own bones that were in him: thorns (degrees round him, how steep, how far, how long, a rib or a long bone). */
const THORNS = [[4, 16, 58, 42, 1], [48, 40, 50, 32, 0], [82, 10, 60, 38, 1], [132, 34, 52, 35, 1], [196, 18, 56, 36, 0], [236, 44, 48, 34, 1], [288, 12, 60, 43, 1], [326, 48, 44, 30, 0]] as const;
const PARTS: readonly Part[] = ['head', 'cage', 'hip', 'thighL', 'thighR', 'shinL', 'shinR', 'armL', 'armR', 'foreL', 'foreR', 'held', 'heldL', 'low', 'A', 'B'];
/** How high the middle of each part is as he stands, for where the floor is. */
const HIGH: Record<Part, number> = { head: 62, cage: 45, hip: 30, thighL: 24, thighR: 24, shinL: 10, shinR: 10, armL: 48, armR: 48, foreL: 40, foreR: 40, held: 52, heldL: 46, low: 46, A: 84, B: 46 };
function burst(kind: DeadKind): DeadList {
  const from = kind === 'giant' ? at([{ f: 0, pitch: 24, bend: 22, pz: -8, fire: 3.6, rx: 16, ry: -26, rz: 50, el: -20 }], 0, REST.giant) : at(LEAP[kind], 11, REST[kind]), n = 12, big = kind === 'giant' ? 1.3 : 1, mid: V3 = [3, 0, 34 * big];
  return { n, pack: 'end', pose: (i) => {
    // (its first picture: whole, blazing between his bones, the points of the thorns already out of him)
    const t = (i + 0.35) / n, out = 1 - (1 - t) ** 2.6, tumble = clamp((t - 0.3) / 0.7);
    const bones = THORNS.filter((_, k) => i <= 6 + ((k * 3) % 4)).map(([az, el, far, long, rib], k) => {
      const o = heading(az, 0), u0 = heading(az, el), z = Math.max(4, mid[2] + Math.sin(el * D) * far * big * 1.5 * out - 74 * big * tumble * tumble), lies = z <= 4.01, side = norm([-o[1], o[0], 0]), turned = (k % 2 ? -1 : 1) * 200 * (lies ? 0.8 : tumble) * (0.7 + 0.1 * k);
      const u = tumble > 0 ? round_(u0, side, turned) : u0;
      return { c: add([mid[0], mid[1], 0], add(mul(o, far * big * (0.1 + 0.9 * out)), [0, 0, z] as V3)), u: lies ? norm([u[0], u[1], u[2] * 0.2]) : u, b: tumble > 0 ? round_([0, 0, 1], side, turned) : ([0, 0, 1] as V3), long: long * big, rib: !!rib, tail: Math.max(0, 1 - t / 0.55) * 20 * big };
    });
    if (i === 0) return { ...poseOf(kind, { ...from, fire: kind === 'giant' ? 2.2 : 4.2, bk: 0.1, bl: 30 * big, bz: 38 * big }), bones };
    const loose: Partial<Record<Part, Loose>> = {};
    for (const p of PARTS) loose[p] = { d: [0, 0, 0], a: [0, 0, 1], deg: 0, no: true };
    FLIES[kind].forEach(([p, az, far, el, spin], k) => {
      if (i > 8 + (k % 3)) return;
      const h0 = HIGH[p], o = heading(az, 0), z = Math.max(p === 'cage' || p === 'low' ? 9 : 5, h0 + Math.sin(el * D) * far * big * 1.4 * out - 96 * big * tumble * tumble);
      loose[p] = { d: [o[0] * far * big * out, o[1] * far * big * out, z - h0], a: norm([-o[1], o[0], 0.25]), deg: spin * (z > 9 ? t : Math.min(t, 0.85)) };
    });
    return { ...poseOf(kind, { ...from, fire: 0, blow: 0, bk: 0.14 + i * 0.17, bl: 36 * big, bz: 39 * big }), loose, bones };
  } };
}
/** Her fire goes out of him, his knees give, and he falls in a heap, few and large, that sinks between the stones. */
function crumble(kind: DeadKind): DeadList {
  const n = 12, heavy = kind === 'giant' ? 1.3 : 1, K: readonly Key[] = [{ f: 0 }, { f: 3, pz: REST[kind].pz - 7, pitch: 20, bend: 20, up: -22, tilt: 14, fire: 0.1, rz: REST[kind].rz - 7, lz: REST[kind].lz - 9 }];
  // (part, how far aside, which way; when it lets go; how it turns on the way)
  const FALL: Partial<Record<Part, readonly [number, number, number, number, number]>> = { head: [13, 16, 0, -58, 78], cage: [2, 180, 1, 74, 90], hip: [3, 0, 2, 30, 10], thighL: [9, 70, 2, 80, 20], thighR: [10, -80, 2, -76, 160], shinL: [16, 60, 3, 82, 100], shinR: [17, -110, 3, 84, -30], armL: [13, 110, 1, -90, 0], armR: [14, -60, 1, 88, 60], foreL: [19, 40, 1, 96, 120], foreR: [18, -40, 1, -92, 20], held: [12, -30, 1, 84, 95], heldL: [13, 50, 1, 78, 85], low: [7, 150, 1, 70, 80], A: [22, 80, 0, -64, 60], B: [12, 10, 2, -50, 90] };
  return { n, pack: 'end', pose: (i) => {
    if (i < 3) return poseOf(kind, at(K, i, REST[kind]));
    const from = at(K, 3, REST[kind]), loose: Partial<Record<Part, Loose>> = {}, down = [0, 0, 0, 0, 0, 0, 0, 0, 0, 2.5, 6, 10][i] * heavy;
    for (const p of PARTS) {
      const q = FALL[p];
      if (!q) continue;
      const [far, az, when, deg, about] = q, t = clamp((i - 2 - when * 0.7) / 5), h0 = HIGH[p] - 7, z = h0 - (h0 - 5) * t * t, back = t > 0.98 && i < 9 ? 1.2 : 0, o = heading(az, 0), lies = (p === 'cage' || p === 'low' ? 8 : p === 'head' || p === 'A' || p === 'B' ? 6 : 3) * heavy;
      loose[p] = { d: [o[0] * far * heavy * t, o[1] * far * heavy * t, Math.max(lies, z) + back - h0], a: norm(heading(about, 8)), deg: deg * sm(t), no: down > lies - (i > 9 ? 3 : 0) };
    }
    return { ...poseOf(kind, { ...from, fire: 0, sink: down }), loose };
  } };
}

// --- OUT OF THE GROUND ------------------------------------------------------------------------------------------------------------------------------------------------
/** How each comes up. The eager one: a hand, spread; it takes hold of the rim; his sword stands with its point in the earth and he hauls himself up by it, then tears it out. The stubborn one: his
 * claw comes through the floor and hooks the rim; the bone is set on its edge and he behind it. The proud one: a hand, then his spear, straight, and he goes up along it. */
const RISE: Record<'rib' | 'wall' | 'lance', readonly Key[]> = {
  rib: [
    { f: 0, sink: 92, eo: 0.14, es: 0.12, ef: 0, pitch: 8, bend: 20, twist: 8, up: -30, px: 0, pz: 0, lfx: 3, rfx: -3, rx: 10, ry: -13, rz: 34, az: 0, el: -84, ro: -48, lx: 6, ly: 5, lz: 90, raz: 0, rel: 88, grip: 0.8, fire: 1.5, arms: 1.45 },
    { f: 3, sink: 66, eo: 0.5, es: 0.7, ef: 0.3, grip: 0, lz: 92 },
    { f: 5, sink: 63, eo: 0.7, es: 0.95, ef: 0.52, lx: 8, lz: 90, rel: 70 },
    { f: 8, sink: 44, eo: 0.95, es: 1, ef: 0.8, up: 20, lx: 20, ly: 10, lz: 47, rel: -40, grip: 0.6, rx: 15, ry: -13, rz: 58, re: 40, pitch: 18, arms: 1.1 },
    { f: 13, sink: 21, eo: 1, es: 0.92, ef: 1, px: 2, pitch: 28, bend: 18, up: 22, lx: 19, ly: 12, lz: 25, rx: 15, ry: -14, rz: 47, lfx: 12, lfz: 6, rfx: -6, arms: 1 },
    { f: 18, sink: 3, eo: 0.95, es: 0.5, pitch: 26, bend: 20, pz: -13, up: 10, lx: 16, ly: 10, lz: 24, rx: 15, ry: -14, rz: 34, el: -80, lfx: 11, lfz: 0, rfx: -9, blow: 0.15, fire: 1.6 },
    { f: 20, sink: 0, eo: 0.7, es: 0.24, pitch: 2, bend: -2, twist: -30, up: 16, pz: -4, lx: 19, ly: 18, lz: 42, rx: 6, ry: -20, rz: 54, el: 20, re: 60, raz: 28, rel: -38, grip: 0 },
    { f: 23, eo: 0.12, es: 0, pitch: 10, bend: 8, twist: -16, up: 12, pz: -5.5, px: -1, lx: 17, ly: 18, lz: 37, le: 60, rx: -4, ry: -15.5, rz: 52, re: 70, el: 74, lfx: 10, lfy: 1.5, rfx: -9.5, rfy: -2, blow: 0, fire: 1.2 },
  ],
  wall: [
    { f: 0, sink: 92, eo: 0.14, es: 0.12, ef: 0, pitch: 8, bend: 20, twist: -6, up: -30, px: 0, pz: 0, lfx: 3, rfx: -3, lx: 12, ly: 9, lz: 34, az: 2, el: 70, rx: 6, ry: -5, rz: 76, re: 10, cel: 88, fire: 1.5, arms: 1.45 },
    { f: 3, sink: 70, eo: 0.5, es: 0.7, ef: 0.3, rz: 80 },
    { f: 5, sink: 64, eo: 0.7, es: 0.95, ef: 0.52, rx: 14, rz: 72, cel: 60, into: 0.6 },
    { f: 8, sink: 46, eo: 0.95, es: 1, ef: 0.8, up: 20, rx: 17, ry: -10, rz: 52, cel: 4, into: 1, lx: 17, ly: 12, lz: 56, pitch: 16, arms: 1.12 },
    { f: 13, sink: 22, eo: 1, es: 0.92, ef: 1, px: 2, pitch: 24, bend: 16, up: 20, rx: 17, ry: -14, rz: 28, cel: -8, lx: 19, ly: 14, lz: 43, lfx: 12, lfz: 6, rfx: -6, arms: 1 },
    { f: 18, sink: 3, eo: 0.95, es: 0.5, pitch: 22, bend: 18, pz: -12, up: 10, rx: 6, ry: -18, rz: 28, cel: 50, into: 0.3, lx: 19, ly: 15, lz: 27, lfx: 11, lfz: 0, rfx: -9, blow: 0.15, fire: 1.6 },
    { f: 20, sink: 0, eo: 0.7, es: 0.24, pitch: 0, bend: -2, twist: 24, up: 16, pz: -2, lx: 17, ly: 17, lz: 51, el: 84, rx: -8, ry: -21, rz: 46, cel: 104, into: 0 },
    { f: 23, eo: 0.12, es: 0, pitch: 5, bend: 5, twist: 10, up: 13, px: -1, pz: -3.5, lx: 16, ly: 16.5, lz: 47.5, el: 80, rx: -5, ry: -20.5, rz: 39, re: 24, cel: 90, lfx: 6, lfy: 4, rfx: -8, rfy: -4.5, blow: 0, fire: 1.2 },
  ],
  lance: [
    { f: 0, sink: 98, eo: 0.14, es: 0.12, ef: 0, pitch: 8, bend: 20, twist: 8, up: -30, px: 0, pz: 0, lfx: 3, rfx: -3, rx: 8, ry: -12, rz: 44, az: 0, el: 86, gz: 100, lx: 6, ly: 5, lz: 96, raz: 0, rel: 88, grip: 0.8, fire: 1.5, arms: 1.45 },
    { f: 3, sink: 71, eo: 0.5, es: 0.7, ef: 0.3, grip: 0, lz: 98 },
    { f: 5, sink: 68, eo: 0.7, es: 0.95, ef: 0.52, lx: 8, lz: 96, rel: 70, rz: 60, gz: 86 },
    { f: 8, sink: 49, eo: 0.95, es: 1, ef: 0.8, up: 20, lx: 20, ly: 10, lz: 52, rel: -40, grip: 0.6, rx: 13, ry: -14, rz: 66, gz: 52, re: 40, pitch: 12, arms: 1.1 },
    { f: 13, sink: 24, eo: 1, es: 0.92, ef: 1, px: 2, pitch: 16, bend: 10, up: 20, lx: 19, ly: 12, lz: 28, rx: 12, ry: -15, rz: 62, gz: 46, lfx: 12, lfz: 6, rfx: -6, arms: 1 },
    { f: 18, sink: 2, eo: 0.95, es: 0.5, pitch: 10, bend: 8, pz: -7, up: 12, lx: 12, ly: 12, lz: 32, rx: 6, ry: -17, rz: 47, gz: 43, lfx: 8, lfz: 0, rfx: -7, blow: 0.15, fire: 1.6 },
    { f: 20, sink: 0, eo: 0.7, es: 0.24, pitch: -4, bend: -7, twist: 6, tilt: 7, up: 18, pz: 0, lx: 2, ly: 10, lz: 42 },
    { f: 23, eo: 0.12, es: 0, pitch: -1, bend: -4, twist: 0, tilt: 0, up: 13, px: 0, pz: 0, rx: 2.6, ry: -18, rz: 41, re: 34, el: 88, gz: 41, lx: -5.8, ly: 4.8, lz: 43.3, raz: 28, rel: -38, grip: 0, lfx: 0, rfx: 0, blow: 0, fire: 1.2 },
  ],
};
const rise = (kind: 'rib' | 'wall' | 'lance'): DeadList => keyed(kind, RISE[kind], 24, { pack: 'up' });
const GIANT_RISE: readonly Key[] = [
  // (the great hand first, open, as high as a man; it comes down on the floor, and he hauls himself up by it)
  { f: 0, sink: 134, eo: 0.2, es: 0.15, ef: 0, pitch: 12, bend: 26, twist: -10, up: -30, px: 0, pz: 0, rx: 8, ry: -6, rz: 126, re: 10, az: 0, el: 88, grip: 0.8, lx: 8, ly: 20, lz: 40, fire: 1.6, arms: 1.4 },
  { f: 4, sink: 100, eo: 0.6, es: 0.8, ef: 0.35, rz: 128, grip: 0, el: 84 },
  { f: 6, sink: 97, eo: 0.8, es: 1, ef: 0.6, rz: 126, el: 66 },
  { f: 9, sink: 86, eo: 0.95, ef: 0.85, rx: 32, ry: -14, rz: 106, el: -10, grip: 0.1, pitch: 16, arms: 1.25 },
  { f: 11, sink: 78, rx: 34, ry: -16, rz: 92, el: -48, grip: 0.5, ef: 1, arms: 1.15 },
  { f: 17, sink: 34, eo: 1, es: 0.95, px: 4, pitch: 34, bend: 20, twist: -14, up: 18, rx: 34, ry: -22, rz: 47, el: -60, lx: 24, ly: 26, lz: 40, lfx: 12, lfz: 6, arms: 1 },
  { f: 23, sink: 3, eo: 0.95, es: 0.55, px: 4, pz: -10, pitch: 34, bend: 22, twist: 4, up: 10, rx: 30, ry: -28, rz: 17, el: -66, lx: 8, ly: 30, lz: 40, lfx: 10, lfz: 0, rfx: -8, fire: 1.9 },
  { f: 26, sink: 0, eo: 0.6, es: 0.25, pz: -2, pitch: -2, bend: -4, twist: 8, up: 18, rx: 4, ry: -36, rz: 46, el: -30, grip: 0, lx: -6, lz: 46 },
  { f: 29, eo: 0.15, es: 0, px: -1, pz: -3, pitch: 7, bend: 9, twist: 6, up: 10, rx: -1, ry: -36, rz: 39, re: 14, az: -8, el: -56, lx: -7, ly: 30, lz: 41, lfx: 5, lfy: 2, rfx: -4, rfy: -2, fire: 1.2 },
];

/** How far from him he keeps whom he strikes (tiles, middle to middle): a little within the point of what he has. The game has it from the bake. */
export const KEEPS: Record<DeadKind, number> = { rib: 1.55, wall: 1.05, lance: 1.35, giant: 1.45 };

/** All the lists of one of them. */
export function deadLists(kind: DeadKind): Record<string, DeadList> {
  const p = kind === 'giant' ? 'giant_' : 'dead_';
  return {
    [`${p}stand`]: stand(kind, 0), [`${p}stand_l`]: stand(kind, kind === 'giant' ? 22 : 28), [`${p}stand_r`]: stand(kind, kind === 'giant' ? -22 : -28),
    [`${p}stoop`]: keyed(kind, STOOP[kind], 8, { pack: 'go', loop: 7 }), [`${p}run`]: run(kind), [`${p}strike`]: keyed(kind, STRIKE[kind], kind === 'giant' ? 28 : 18, { pack: 'strike', hit: 8 }),
    ...(kind === 'giant' ? { giant_rise: keyed('giant', GIANT_RISE, 30, { pack: 'up' }) } : { dead_leap: { n: 12, pack: 'go', pose: (i: number) => poseOf(kind, lifted(at(LEAP[kind], i, REST[kind]), high(i))) }, dead_rise: rise(kind) }),
    [`${p}burst`]: burst(kind), [`${p}crumble`]: crumble(kind),
  };
}
