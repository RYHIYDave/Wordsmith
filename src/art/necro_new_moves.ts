// THE NEW NECROMANCER'S LISTS (art/necro_new_b.ts paints her): what she does, thirty pictures a second.
// WHO SHE IS IN MOTION: a cold queen who glides. The upper body is still, the chin up, the eyes half shut; the wildness is in the blade, the cloak and the backbone. THE BACKBONE IS HER TEMPER:
// still when she is still, arched when she strikes, lashing when she is hit. The scythe is heavy: hips and shoulders turn first, the haft follows, the blade comes last and drags the cloak after it.
// HOW A LIST IS MADE: a line of keys (`K`), each a few numbers of her body, her scythe and her cloak at a picture; what a key does not name goes on as it was. Between keys every number runs in
// one smooth line through them, or by the key's own `e`. Then her cloak is let swing from it (art/necro_new_cloth.ts), a quarter of a picture at a time.
import { HAFT, HEM_U, NB_BODY, bodyOf, cloakRest, restPose, scytheOf } from './necro_new_b';
import type { Hand, Pose } from './necro_new_b';
import type { Arm } from './necro_new_arms';
import { HUB, PIECES, between, flung, locked, ringOf } from './necro_new_wheel';
import type { BoneAt } from './necro_new_wheel';
import { COLS, MID, NC, NR, ROWS, lengthsOf, netAt, swing } from './necro_new_cloth';
import type { Hanger, Net, RestAt } from './necro_new_cloth';
import { D, clamp, mixn, sm } from './necro_new_kit';
import { easeOf } from './clip';
import type { Ease } from './clip';
import { add, cross, dot, heading, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Posed, Skeleton, V3 } from './skeleton';

export interface MoveList {
  n: number;
  /** The picture it goes round from. */
  loop?: number;
  /** The picture its blow lands on, and when the next blow may begin (seconds). */
  hit?: number;
  next?: number;
  /** The sheet it is taken in with (one a side). */
  pack: string;
  town?: boolean;
  card?: boolean;
  /** Seen from this side only (its number: tools/necro_new_b_bake.ts SIDES). */
  only?: number;
  /** Which picture is shown for picture `i` (where the eye does not miss it one is shown twice). */
  shown?: (i: number) => number;
  /** Her pose in picture `i`; `look`: where her head is turned as she stands, by the side she is seen from. */
  pose: (i: number, look: number) => Pose;
  /** Her light is taken from this picture of the list (while she stands, no tone jumps). */
  still?: number;
}

// --- HER NUMBERS ------------------------------------------------------------------------------------------------------------------------------------------
/** All that is told of a picture of her. Lengths are picture dots, turns degrees; x the way she faces, y to her left, z up. */
export interface Nums {
  /** The pelvis from where it stands; its turn; the chest over it. */
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; side: number;
  /** Her face: turned, up, tilted; `look`: how much of the way she looks as she stands is in it (1). */
  turn: number; up: number; tilt: number; look: number;
  /** Her feet from where they stand: forward, to the left, up, toes down, turned. */
  lfx: number; lfy: number; lfz: number; lfp: number; lft: number; rfx: number; rfy: number; rfz: number; rfp: number; rft: number;
  /** The scythe: a place of its haft (`gk` of it from its foot) is at gx, gy (from her pelvis) and gz (over the floor); the haft runs az, el from there to its head; its blade is rolled ro round it (at 0 it stands off to the left of the way the haft points). */
  gx: number; gy: number; gz: number; gk: number; az: number; el: number; ro: number;
  /** Where on the haft her hands are; under a half of `lon`, `ron` they are not on it; the elbows' swing. */
  L: number; R: number; lon: number; ron: number; le: number; re: number;
  /** Her free hands: where (from her place on the floor), which way the fingers point, which way the palm looks. `rat`: from a half on the right one is at that place and not at the cloak's edge. */
  lx: number; ly: number; lz: number; lda: number; lde: number; lpa: number; lpe: number; rat: number; rx: number; ry: number; rz: number; rda: number; rde: number; rpa: number; rpe: number;
  /** The cloak: its right half thrown back (1), as she stands (0), across her (-1); how much of her chest it follows all the way down (thrown or lying: 1). */
  open: number; rigid: number;
  /** The skull on her head, the lights in it, her lids, her fur. */
  sy: number; sp: number; sr: number; su: number; fr: number; fl: number; lids: number; fluff: number; shoes: number;
  /** Her arms so much longer (a shoulder goes up with them); from a half on the scythe is not there. */
  arms: number; gone: number;
}
export const STAND: Nums = {
  px: 0, py: 0, pz: 0, yaw: 0, pitch: 0, roll: 0, twist: -6, bend: -2, side: 0, turn: 0, up: 2, tilt: 0, look: 1,
  lfx: 0, lfy: 0, lfz: 0, lfp: 0, lft: 8, rfx: 0, rfy: 0, rfz: 0, rfp: 0, rft: -8,
  gx: 21, gy: 7, gz: 0, gk: 0, az: 0, el: 90, ro: -90, L: 40.5 / HAFT, R: 0.62, lon: 1, ron: 0, le: 26, re: 8,
  lx: 12, ly: 9, lz: 40, lda: 0, lde: 0, lpa: 0, lpe: -90, rat: 0, rx: 6, ry: -11, rz: 34, rda: 0, rde: -60, rpa: 90, rpe: 0,
  open: 0, rigid: 0, sy: 0, sp: 0, sr: 0, su: 0, fr: 1, fl: 1, lids: 0, fluff: 0, shoes: 0, arms: 1, gone: 0,
};
/** The scythe upright as she stands with it, told from the way it goes on to (`az`). */
export const UP = (az: number): Partial<Nums> => ({ az, el: 90, ro: -90 - az });
/** `e`: how the way to it runs; `as`: the same pose told in other numbers, for the way on from it to be measured from (a haft that points back and down is also one raised 200 degrees). */
export type Key = Partial<Nums> & { f: number; e?: Ease; as?: Partial<Nums> };
const FIELDS = Object.keys(STAND) as (keyof Nums)[];

/** The numbers at picture `f`: every one a smooth line through its keys that never runs past them; `e` of a key: the way to it. */
export function numsAt(K: readonly Key[], f: number, base: Nums = STAND): Nums {
  const out = { ...base } as Nums;
  let i = 0;
  while (i < K.length - 2 && f >= K[i + 1].f) i++;
  if (K.length === 1 || f <= K[0].f) { for (const q of FIELDS) out[q] = valueAt(K, 0, q, base); return out; }
  if (f >= K[K.length - 1].f) { for (const q of FIELDS) out[q] = valueAt(K, K.length - 1, q, base); return out; }
  const a = K[i], b = K[i + 1], h = b.f - a.f, u = clamp((f - a.f) / h);
  for (const q of FIELDS) {
    const y0 = fromAt(K, i, q, base), y1 = valueAt(K, i + 1, q, base), told = K[i].as?.[q] !== undefined;
    if (y0 === y1) { out[q] = y0; continue; }
    if (b.e) { out[q] = mixn(y0, y1, easeOf(b.e, u)); continue; }
    const s = (y1 - y0) / h, sl = i > 0 && !told ? (y0 - fromAt(K, i - 1, q, base)) / (a.f - K[i - 1].f) : 0, sr = i < K.length - 2 && b.as?.[q] === undefined ? (valueAt(K, i + 2, q, base) - y1) / (K[i + 2].f - b.f) : 0;
    const m = (p: number, r: number): number => (p * r <= 0 ? 0 : (2 * p * r) / (p + r)), m0 = a.e && i > 0 ? s : m(sl, s), m1 = m(s, sr), u2 = u * u, u3 = u2 * u;
    out[q] = (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * m1;
  }
  return out;
}
const valueAt = (K: readonly Key[], i: number, q: keyof Nums, base: Nums): number => { for (let j = i; j >= 0; j--) { if (j < i && K[j].as?.[q] !== undefined) return K[j].as![q] as number; if (K[j][q] !== undefined) return K[j][q] as number; } return base[q]; };
const fromAt = (K: readonly Key[], i: number, q: keyof Nums, base: Nums): number => K[i].as?.[q] ?? valueAt(K, i, q, base);

/** Her pose from her numbers. */
export function poseOf(n: Nums, look = 0): Pose {
  const lk = look * n.look, back = (Math.max(0, Math.abs(lk) - 40) / 40) * Math.sign(lk), far = Math.abs(back) * clamp(n.el / 90) ** 4;
  const u = heading(n.az, n.el), T: V3 = [-Math.sin(n.az * D), Math.cos(n.az * D), 0], c = Math.cos(n.ro * D), s = Math.sin(n.ro * D), b = add(mul(T, c), mul(cross(u, T), s));
  const scythe = { at: [n.px + n.gx + 1.6 * far, n.py + n.gy - far, n.gz] as V3, k: n.gk, u, b }, sc = scytheOf(scythe), L = n.lon >= 0.5 ? n.L : null, R = n.ron >= 0.5 ? n.R : null, hl = L !== null ? sc.haft(L) : ([n.lx, n.ly, n.lz] as V3), free = n.rat >= 0.5, hr = R !== null ? sc.haft(R) : free ? ([n.rx, n.ry, n.rz] as V3) : null;
  const q = {
    ...standing(NB_BODY), px: n.px, py: n.py, pz: n.pz, yaw: n.yaw, pitch: n.pitch, roll: n.roll, twist: n.twist + back * 16, bend: n.bend, side: n.side, faceTurn: n.turn + lk, faceUp: n.up, faceTilt: n.tilt,
    lhIn: 2, lhx: hl[0], lhy: hl[1], lhz: hl[2], le: n.le, re: n.re, ...(hr ? { rhIn: 2, rhx: hr[0], rhy: hr[1], rhz: hr[2] } : { rhIn: 0, rhx: 4, rhy: -1, rhz: -22 }),
    lfx: n.lfx, lfy: n.lfy, lfz: n.lfz, lfp: n.lfp, lft: n.lft, rfx: n.rfx, rfy: n.rfy, rfz: n.rfz, rfp: n.rfp, rft: n.rft,
  } as Posed;
  const hand = (da: number, de: number, pa: number, pe: number, at: V3): Hand => ({ at, dir: heading(da, de), palm: heading(pa, pe) });
  return {
    q, scythe, L, R, lFree: L === null ? hand(n.lda, n.lde, n.lpa, n.lpe, hl) : null, rFree: R === null && free ? hand(n.rda, n.rde, n.rpa, n.rpe, hr as V3) : null,
    open: Math.abs(n.open) < 0.004 ? 0 : Math.round(n.open * 200) / 200, fire: [n.fr, n.fl], lids: n.lids, fluff: n.fluff, shoes: n.shoes >= 0.5, ...(n.arms !== 1 ? { arms: n.arms } : {}), ...(n.gone >= 0.5 ? { gone: true } : {}),
    ...(n.sy || n.sp || n.sr || n.su ? { skull: { yaw: n.sy, pitch: n.sp, roll: n.sr, up: n.su } } : {}),
  };
}

// --- HER CLOAK ON HER -------------------------------------------------------------------------------------------------------------------------------------
const S0: Skeleton = solve(NB_BODY, restPose().q), C0 = lerp3(S0.shoulderL, S0.shoulderR, 0.5), M0 = lerp3(S0.ankleL, S0.ankleR, 0.5);
const into = (r: readonly [V3, V3, V3], v: V3): V3 => [dot(v, r[0]), dot(v, r[1]), dot(v, r[2])], out = (r: readonly [V3, V3, V3], v: V3): V3 => add(add(mul(r[0], v[0]), mul(r[1], v[1])), mul(r[2], v[2]));
/** The cloak's place in the drawing with her body as it is: its top goes with her shoulders, its hem with her hips and her feet. */
function hung(s: Skeleton, open: number, rigid: number): RestAt {
  const rest = cloakRest(open), c = lerp3(s.shoulderL, s.shoulderR, 0.5), m = lerp3(s.ankleL, s.ankleR, 0.5), f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), l: V3 = [-f[1], f[0], 0], dz = s.pelvis[2] - S0.pelvis[2];
  return (t, u) => {
    const p = rest(t, u), top = add(c, out(s.chest, into(S0.chest, sub(p, C0))));
    if (rigid >= 1 || t <= 0.02) return top;
    const o = lerp3(s.pelvis, m, sm(t)), o0 = lerp3(S0.pelvis, M0, sm(t)), x = p[0] - o0[0], y = p[1] - o0[1], low: V3 = [o[0] + f[0] * x + l[0] * y, o[1] + f[1] * x + l[1] * y, p[2] + dz * clamp(p[2] / 40)];
    return lerp3(top, low, sm((t - 0.06) / 0.4) * (1 - rigid));
  };
}
/** What pulls at the cloak besides her body, at picture `f`: the air's way past her; a force at a point (dots a second a second), in her own ways (forward, left, up). */
export interface Air {
  wind?: V3; home?: number; heavy?: number; pull?: (t: number, u: number, f: number) => V3;
  /** A shape of its own the cloak is drawn into (`k`: how far): the way it runs on from the shoulder (in her own ways), by how far down it and how far round (-1 its right edge, 0 the backbone, 1 its left); so it keeps its lengths. */
  shape?: (t: number, u: number) => V3; k?: number;
  /** (that shape as it is told, not spread any wider) */
  plain?: boolean;
  /** How high over the flags the net is held (its folds hang lower than its points). */
  floor?: number;
}
const FLAT: Air = {}, MIDU = COLS[MID], LEN = lengthsOf(cloakRest(0));
function hangerAt(n: Nums, f: number, air: Air): Hanger {
  const p = poseOf({ ...n, look: 0 }), s = solve(bodyOf(p), p.q), fw = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), lf: V3 = [-fw[1], fw[0], 0], w = (v: V3): V3 => add(add(mul(fw, v[0]), mul(lf, v[1])), [0, 0, v[2]]), pull = air.pull, as = hung(s, p.open ?? 0, n.rigid), shape = air.shape, k = air.k ?? 0;
  let rest = as;
  if (shape && k > 0) {
    // (from the way it hangs to the way it is wanted it goes out and round, never through itself; and it keeps its lengths)
    const part = (d: V3): [V3, number] => { const h: V3 = [d[0], d[1], 0], l = len(h); return [l > 0.08 ? mul(h, 1 / l) : [0, 0, 0], Math.asin(clamp(d[2], -1, 1))]; };
    const cols = COLS.map((u, c) => {
      const v = u < MIDU ? u / MIDU - 1 : (u - MIDU) / (1 - MIDU), q: V3[] = [as(ROWS[0], u), as(ROWS[1], u)], off = w([-Math.cos(v * 80 * D), Math.sin(v * 80 * D), 0]);
      for (let r = 2; r < NR; r++) {
        const d0 = norm(sub(as(ROWS[r], u), as(ROWS[r - 1], u))), d1 = norm(w(shape((ROWS[r] + ROWS[r - 1]) / 2, v))), [h0, e0] = part(d0), [h1, e1] = part(d1), h = norm(add(add(mul(len(h0) ? h0 : off, 1 - k), mul(len(h1) ? h1 : off, k)), mul(off, 0.35)), off), e = mixn(e0, e1, k), flat = air.plain ? norm(add(mul(d0, 1 - k), mul(d1, k)), d1) : add(mul(h, Math.cos(e)), [0, 0, Math.sin(e)]);
        q.push(add(q[r - 1], mul(k < 0.12 ? norm(lerp3(d0, flat, k / 0.12)) : flat, LEN.down[r - 1][c])));
      }
      return q;
    });
    rest = (t, u) => cols[COLS.indexOf(u as 0)][ROWS.indexOf(t as 0)];
  }
  return {
    rest, wind: air.wind ? w(air.wind) : undefined, home: air.home, heavy: air.heavy, ...(air.floor ? { floor: air.floor } : {}),
    round: [[s.pelvis, s.neck, 5.4], [s.hipL, lerp3(s.kneeL, s.ankleL, 0.9), 4.6], [s.hipR, lerp3(s.kneeR, s.ankleR, 0.9), 4.6], [s.pelvis, lerp3(s.ankleL, s.ankleR, 0.5), 7.2]],
    pull: pull ? (r, c) => w(pull(ROWS[r], (c - MID) / (NC - 1 - MID), f)) : undefined,
  };
}
/** The nets of a list, one a picture. `from`: the net it begins with (none: at rest in its first picture); `round`: it goes round (let swing till it is the same each time). */
export function nets(num: (f: number) => Nums, n: number, air: (f: number) => Air = () => FLAT, o: { from?: Net; round?: boolean; step?: number; lay?: (f: number, was: Net) => Net } = {}): Net[] {
  const step = o.step ?? 0.25, H = (f: number): Hanger => hangerAt(num(o.round ? ((f % n) + n) % n : f), o.round ? ((f % n) + n) % n : f, air(o.round ? ((f % n) + n) % n : f));
  let net: Net = o.from ?? netAt(H(0).rest), h = H(0), res: Net[] = [];
  if (o.lay) net = o.lay(0, net);
  for (let turn = 0; turn < (o.round ? Math.max(3, Math.ceil(150 / n)) : 1); turn++) {
    res = [];
    for (let i = 0; i < n; i++) {
      res.push({ p: net.p.map((r) => r.slice()), v: net.v.map((r) => r.slice()) });
      for (let k = 0; k < 1 / step; k++) { const g = H(i + (k + 1) * step); net = swing(net, LEN, h, g, step / 30); h = g; if (o.lay) net = o.lay(i + (k + 1) * step, net); }
    }
  }
  return res;
}
void NR; void HEM_U; void len;

/** A list out of its keys. */
interface Made { K: readonly Key[]; n: number; air?: (f: number) => Air; from?: () => Net; round?: boolean; base?: Nums; /** The net laid by hand (the ball). */ lay?: (f: number, was: Net) => Net; /** A jolt from picture to picture, added to her numbers. */ jolt?: (i: number) => Partial<Nums>; /** What else is told of her in a picture (bones on her blade, the ball). */ more?: (f: number, p: Pose) => Partial<Pose> }
const made = new Map<string, { nums: Nums[]; nets: Net[] }>();
export function framesOf(name: string, m: Made): { nums: Nums[]; nets: Net[] } {
  let r = made.get(name);
  if (!r) { const num = (f: number): Nums => numsAt(m.K, f, m.base); made.set(name, (r = { nums: Array.from({ length: m.n }, (_, i) => { const q = num(i), j = m.jolt?.(i); if (j) for (const k of Object.keys(j) as (keyof Nums)[]) q[k] += j[k] as number; return q; }), nets: nets(num, m.n, m.air, { from: m.from?.(), round: m.round, lay: m.lay }) })); }
  return r;
}
const LISTS_: Record<string, Made> = {};
const list = (name: string, m: Made, more: Omit<MoveList, 'n' | 'pose'>): MoveList => { LISTS_[name] = m; return { n: m.n, ...more, pose: (i, look) => { const r = framesOf(name, m); const p: Pose = { ...poseOf(r.nums[i], look), net: r.nets[i] }; return m.more ? { ...p, ...m.more(i, p) } : p; } }; };
/** A list's own numbers in a picture (for the checks). */
export const numsOf = (name: string, i: number): Nums => framesOf(name, LISTS_[name]).nums[i];
export const hangerOf = (name: string, f: number): Hanger => { const m = LISTS_[name]; return hangerAt(numsAt(m.K, f, m.base), f, (m.air ?? (() => FLAT))(f)); };
export const netOf = (name: string, i: number): Net => framesOf(name, LISTS_[name]).nets[i];
/** Her scythe between two pictures (for what its edge sweeps). */
export const scytheAt = (name: string, f: number): Pose['scythe'] => poseOf(numsAt(LISTS_[name].K, f, LISTS_[name].base)).scythe;

/** Her pose in a picture with a scythe she has found in her hands: the ends of its cloth lag behind the way its neck has gone. */
export function armed(l: MoveList, i: number, look: number, arm: Arm): Pose {
  const p = l.pose(i, look);
  if (!arm) return p;
  const at = (j: number): V3 => scytheOf(l.pose(j >= 0 ? j : l.loop !== undefined ? ((j % l.n) + l.n) % l.n : 0, look).scythe).haft(0.84), q = [0, 1, 2, 3].map((j) => at(i - j));
  return { ...p, arm, drag: add(add(mul(sub(q[0], q[1]), 0.5), mul(sub(q[1], q[2]), 0.3)), mul(sub(q[2], q[3]), 0.2)) };
}

// --- THE FIRST SWATH: knee-high from her right to her left, her whole body turning over the hips ------------------------------------------------------------
const TAP1: Key[] = [
  { f: 0, ...UP(-186) },
  { f: 3, px: -2, pz: -1.5, yaw: -14, twist: -34, side: 3, turn: 4, look: 0.3, gx: 5, gy: -13, gz: 46, gk: 0.42, az: -184, el: 36, ro: 4, L: 0.26, R: 0.42, ron: 1, le: 40, re: 34, open: 0.7, lfx: 4, lfy: 1, rfx: -4 },
  { f: 6, px: -6, py: -2, pz: -4, yaw: -34, twist: -62, bend: 2, side: 6, turn: 8, look: 0, gx: -7, gy: -15, gz: 44, gk: 0.38, az: -196, el: 1, ro: -2, L: 0.2, R: 0.38, le: 30, re: 40, open: 1, lfx: 7, lfy: 2, rfx: -8, rfy: -1, rft: -26 },
  { f: 7, e: 'lin', px: 6, py: 0, pz: -5, yaw: -4, twist: -26, bend: 5, turn: 4, gx: 13, gy: -11, gz: 39, az: -83, el: -13, ro: 0, lfx: 16, lfy: 3 },
  { f: 8, e: 'lin', px: 14, py: 1, pz: -5, yaw: 20, twist: 12, bend: 6, side: 0, turn: 2, gx: 23, gy: -4, gz: 38, az: -28, el: -14, ro: 0, lfx: 21, lfy: 3 },
  { f: 9, e: 'lin', px: 16, py: 2, yaw: 30, twist: 34, side: -3, gx: 24, gy: 6, gz: 39, az: 18, el: -11, ro: 0, rfp: 20 },
  { f: 10.5, px: 16, py: 3, yaw: 40, twist: 48, side: -5, turn: 0, gx: 16, gy: 14, gz: 41, az: 62, el: -7, ro: 0, rft: -10, rfp: 30 },
  { f: 13, px: 14, py: 3, pz: -4, yaw: 46, twist: 56, bend: 2, gx: 9, gy: 18, gz: 43, az: 100, el: -2, ro: 2 },
  { f: 18, px: 11, py: 2, pz: -2.5, yaw: 40, twist: 48, bend: 0, turn: 0, gx: 7, gy: 17, gz: 45, az: 112, el: 6, ro: 0, rfp: 16, lfx: 19, rfx: -5, L: 0.2, R: 0.38 },
  { f: 24, px: 3, py: 0.5, pz: -1, yaw: 16, twist: 14, look: 0.6, gx: 15, gy: 10, gz: 43, gk: 0.42, az: 104, el: 56, ro: -130, L: 0.42, R: 0.58, ron: 0, open: 0.4, lfx: 6, rfx: -1, rfy: 0, rfp: 0, rft: -8, rat: 1, rx: 10, ry: -7, rz: 38, rda: 40, rde: -20, rpa: 60, rpe: -50 },
  { f: 29, px: 0, py: 0, pz: 0, yaw: 0, twist: -6, bend: -2, side: 0, look: 1, gx: 21, gy: 7, gz: 0, gk: 0, az: 104, el: 90, ro: -194, L: 40.5 / HAFT, open: 0, lfx: 0, lfy: 0, rfx: 0, rat: 0 },
];

// --- THE ROUND: she does not stop the blade, she goes with it: once round on her left heel, and it comes again from her other side, at the height of a chest --------
const AFTER1: Partial<Nums> = (({ look, ...q }) => ({ ...q, look: 0 }))(numsAt(TAP1, 18));
const TAP2: Key[] = [
  { f: 0, ...AFTER1 },
  { f: 2, px: 14, py: 1, pz: -2, yaw: 108, twist: 8, bend: -2, side: 4, turn: 70, gx: -16, gy: 12, gz: 46, az: 120, el: 8, lft: 80, rfx: 13.5, rfy: -5, rfp: 0, rft: 80 },
  { f: 4, px: 19, py: 3, pz: -1, yaw: 198, twist: -22, side: 6, turn: 160, gx: -17, gy: -2, gz: 47, az: 136, el: 10, lft: 170, rfx: 27, rfy: 4, rft: 170 },
  { f: 6, px: 18, py: 7, pz: -2.5, yaw: 288, twist: -46, side: 6, turn: 300, gx: -11, gy: -11.5, gz: 48, az: 156, el: 8, lft: 250, rfx: 22, rfy: 18, rft: 260 },
  { f: 7, px: 13, py: 7, pz: -4, yaw: 314, twist: -54, bend: 2, turn: 352, gx: -7, gy: -15, gz: 49, az: 166, el: 6, lft: 290, rfx: 12, rfy: 17, rft: 300 },
  { f: 8, e: 'lin', px: 18, py: 4, pz: -5, yaw: 352, twist: -24, bend: 5, turn: 360, gx: 13, gy: -11, gz: 48, az: 277, el: 0, lft: 340, rfx: 1, rfy: 9, rft: 330 },
  { f: 9, e: 'lin', px: 25, py: 2, pz: -5, yaw: 380, twist: 13, bend: 6, side: 0, gx: 23, gy: -4, gz: 47, az: 331, el: 0, lfx: 30, lfy: 3, lft: 368, rfx: 1, rfy: 0, rfp: 16, rft: 336 },
  { f: 10, e: 'lin', px: 27, py: 2, yaw: 390, twist: 36, side: -3, gx: 24, gy: 6, gz: 47, az: 377, el: 2 },
  { f: 11.5, px: 27, py: 3, yaw: 400, twist: 50, side: -5, gx: 16, gy: 14, gz: 48, az: 420, el: 5, rfp: 30 },
  { f: 14, px: 24, py: 3, pz: -3.5, yaw: 405, twist: 56, bend: 2, gx: 9, gy: 18, gz: 49, az: 458, el: 9, ro: 0 },
  { f: 19, px: 19, py: 2, pz: -2, yaw: 398, twist: 48, bend: 0, gx: 7, gy: 17, gz: 49, az: 470, el: 13, ro: 0, L: 0.2, R: 0.38, rfp: 16, lfx: 28, rfx: 5 },
  { f: 25.5, px: 6, py: 0.5, pz: -1, yaw: 376, twist: 14, look: 0.6, gx: 15, gy: 10, gz: 44, gk: 0.42, az: 464, el: 58, ro: -130, L: 0.42, R: 0.58, ron: 0, open: 0.4, lfx: 9, lfy: 0, rfx: 0, rfp: 0, rft: 352, rat: 1, rx: 13, ry: -7, rz: 38, rda: 40, rde: -20, rpa: 60, rpe: -50 },
  { f: 31, px: 0, py: 0, pz: 0, yaw: 360, twist: -6, bend: -2, side: 0, look: 1, gx: 21, gy: 7, gz: 0, gk: 0, az: 464, el: 90, ro: -194, L: 40.5 / HAFT, open: 0, lfx: 0, rfx: 0, rat: 0 },
];

// --- THE GATHERING: up and back behind her, over and down beyond them; then she hauls it home and up over her head in one great moon, and what hangs on it comes along ----------
const AFTER2: Partial<Nums> = (({ look, yaw, az, turn, lft, rft, ...q }) => ({ ...q, look: 0, yaw: yaw - 360, az: az - 360, turn: turn - 360, lft: lft - 360, rft: rft - 360 }))(numsAt(TAP2, 19));
const TAP3: Key[] = [
  { f: 0, ...AFTER2 },
  { f: 4, px: 8, py: 0, pz: -3, yaw: 24, twist: 18, pitch: -2, bend: -8, side: 2, gx: -4, gy: 16, gz: 57, az: 152, el: 6, ro: 40, le: 50, re: 60, lfx: 20, rfx: 0, rfp: 0 },
  { f: 7, px: 0, py: 0, pz: -5, yaw: 0, twist: -10, pitch: -5, bend: -14, side: 2, up: 8, gx: -7, gy: 1, gz: 65, az: 180, el: -14, ro: 90, L: 0.24, R: 0.38, le: 70, re: 70, lfx: 14, lfz: 3, as: { az: 0, el: 194, ro: -90 } },
  { f: 8, e: 'lin', px: 13, pz: -4, yaw: 2, twist: -2, pitch: 2, bend: 2, up: 3, gx: 14, gy: 1, gz: 66, el: 80, lfx: 24, lfz: 2, le: 50, re: 50 },
  { f: 9, e: 'lin', px: 22, pz: -6, yaw: 4, twist: 6, pitch: 7, bend: 12, up: 0, gx: 23, gy: 5, gz: 50, el: 26, lfx: 30, lfz: 0, le: 40, re: 40, rfp: 24 },
  { f: 10, e: 'lin', px: 23, pz: -8, twist: 14, pitch: 8, bend: 14, gx: 20, gy: 8, gz: 42, el: 14, rfp: 28 },
  { f: 12, px: 17, pz: -9, twist: 22, pitch: 3, bend: 4, gx: 13, gy: 11, gz: 38, el: 7, rfp: 14 },
  { f: 14.5, px: 7, pz: -8, twist: 20, pitch: -4, bend: -8, up: 4, gx: 13, gy: 10, gz: 42, el: 26, rfp: 0, rft: -24 },
  { f: 17, px: 1, pz: -4, twist: 8, pitch: -6, bend: -14, up: 8, gx: 14, gy: 4, gz: 58, el: 78, le: 55, re: 55 },
  { f: 19.5, px: -2, pz: -1, twist: 0, pitch: -6, bend: -17, up: 11, gx: 4, gy: 1, gz: 71, el: 126, le: 75, re: 75, lfx: 26 },
  { f: 22.5, px: -3, pz: -1, pitch: -6, bend: -17, up: 11, gx: 0, gz: 72, el: 142, le: 78, re: 78, rfp: 0, ron: 1 },
  { f: 27, px: 0, pz: -1, pitch: -1, bend: -5, up: 4, yaw: 0, twist: -4, look: 0.5, gx: 15, gy: 6, gz: 52, el: 96, gk: 0.46, L: 0.46, R: 0.56, ron: 0, le: 40, re: 30, lfx: 8, open: 0.5, rat: 1, rx: 8, ry: -11, rz: 44, rda: 20, rde: 0, rpa: 90, rpe: -30 },
  { f: 31, px: 0, py: 0, pz: 0, pitch: 0, twist: -6, bend: -2, side: 0, up: 2, look: 1, gx: 21, gy: 7, gz: 0, gk: 0, el: 90, L: 40.5 / HAFT, open: 0, le: 26, re: 8, lfx: 0, lfy: 0, rfx: 0, rfy: 0, rft: -8, rat: 0 },
];
/** (the haul throws the cloak up behind her: it stands there like a wing, leaning back out of the way of her horns; thrown over so, its black side with the backbone up the middle of it looks at the enemy) */
const WINGED = (t: number, u: number): V3 => { const a = u * (62 + 28 * t) * D; return [-0.36 - 0.1 * t, Math.sin(a), Math.cos(a) * (1 - 0.2 * t * t) + 0.1]; };
const WING = (f: number): Air => { const k = sm((f - 11) / 7) * (1 - sm((f - 21.5) / 4)), late = f > 22 ? 1.7 : 1; return k <= 0 ? { home: late, heavy: f > 22 ? 1.6 : 1 } : { heavy: 1 - k, home: late, shape: WINGED, k }; };

// --- STANDING: she breathes, her fur lifts with it; once in the while a ripple runs down the backbone from nape to train, as in an animal asleep; the light in the sockets comes and goes ------
const TURN = (f: number, n: number, at = 0): number => Math.sin(((f - at) / n) * 2 * Math.PI);
/** Keys of a slow breath: `n` pictures, so many breaths. */
const breath = (n: number, times: number, base: (f: number) => Partial<Nums> = () => ({})): Key[] => Array.from({ length: times * 4 + 1 }, (_, i) => { const f = (i * n) / (times * 4), up = [0, 1, 0, -1][i % 4]; return { f, bend: -2 - 1.1 * up, fluff: 1 + up, pz: 0.35 * up, up: 2 + 0.6 * up, fr: 0.8 + 0.25 * up, fl: 0.8 + 0.25 * up, ...base(f) }; });
/** A wave running down the backbone: at picture `f` it is `at` of the way down; it lifts it (`up`) and throws it aside (`side`), dots a second a second. */
const wave = (at: number, up: number, side: number, broad = 0.13, wide = 0.55) => (t: number, u: number): V3 => { const k = Math.exp(-(((t - at) / broad) ** 2)) * Math.exp(-((u / wide) ** 2)); return [-0.35 * up * k, side * k, up * k]; };
const RIPPLE = (f0: number, long: number, up: number, side: number) => (f: number): Air => { const k = (f - f0) / long; return k <= -0.1 || k >= 1.25 ? FLAT : { pull: (t, u) => { const a = wave(k, up, side)(t, u), b = wave(k - 0.22, -0.4 * up, -side)(t, u); return add(a, b); } }; };

// --- SHE LOOKS ALONG HER BLADE: its point turned a hand's breadth on the scythe's own foot, her eyes after it --------------------------------------------------
const TO = (deg: number): Partial<Nums> => ({ ro: -90 + deg });
const STAND2: Key[] = [
  { f: 0 }, { f: 8, bend: -2.6, ...TO(-3) }, { f: 20, ...TO(38), twist: 4, turn: 22, up: -1, tilt: 3, look: 0.25, bend: -1 }, { f: 26, ...TO(35), turn: 25 }, { f: 38, ...TO(35), turn: 25, up: -2, tilt: 5, lids: 0.3, bend: -2 }, { f: 41, lids: 0 }, { f: 44, ...TO(37) },
  { f: 54, ...TO(-2), twist: -7, turn: 0, up: 2.5, tilt: 0, look: 1, bend: -2.4 }, { f: 59, ...TO(0), twist: -6, bend: -2, up: 2 },
];
// --- SHE DRAWS HER CLOAK CLOSED, and lets it fall open ----------------------------------------------------------------------------------------------------------
const STAND3: Key[] = [
  { f: 0 }, { f: 6, open: 0.22, twist: -9, bend: -3 }, { f: 19, open: -0.95, twist: 2, bend: 1.5, up: -3, look: 0.6, lids: 0, pz: -0.8 }, { f: 24, open: -0.9 }, { f: 34, open: -0.9, up: -3.5, bend: 1.8 }, { f: 39, open: -0.98, bend: 1, up: 0, twist: 3 },
  { f: 45, open: 0.42, twist: -11, bend: -4.5, up: 5, look: 1, pz: 0.3 }, { f: 52, open: 0.1, twist: -7, bend: -2.5, up: 3 }, { f: 59, open: 0, twist: -6, bend: -2, up: 2, pz: 0 },
];

// --- THE GLIDE: leaning a little, the scythe low before her in both hands, its blade ahead like the prow of a ship; under the hem two feet are felt, no more; behind her the train swims in one long S -----
const RUN: Key[] = Array.from({ length: 9 }, (_, i) => {
  const f = (i * 20) / 8, a = (i / 8) * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a);
  return { f, px: 0, py: 0.7 * s, pz: -2.2 + 0.35 * Math.cos(2 * a), yaw: -7 + 3 * s, pitch: 7, bend: 5, twist: -13 - 4 * s, roll: 0.8 * s, side: 1 + 0.8 * s, up: 9, turn: 12, look: 0.75, open: 0.75, le: 34, re: 44,
    lfx: 1 + 7.5 * c, lfz: Math.max(0, -s) * 1.2, lfp: c < -0.3 ? 14 : 0, rfx: 1 - 7.5 * c, rfz: Math.max(0, s) * 1.2, rfp: c > 0.3 ? 14 : 0, lft: 4, rft: -4,
    gx: 13, gy: -8.5 + 0.6 * s, gz: 37 + 0.5 * Math.cos(a - 0.6), gk: 0.38, az: -11 + 1.4 * Math.sin(a - 0.7), el: 21 + 1.2 * Math.sin(a - 0.7), ro: -104, L: 0.46, R: 0.26, ron: 1 };
});
/** (the air she goes through; and what swims down the train: from side to side, each joint after the one before it) */
const GLIDE = (n: number, wind: number, side: number, lift: number, o: { heavy?: number; long?: number } = {}) => (f: number): Air => ({ wind: [-wind, 0, 0], heavy: o.heavy ?? 0.55, pull: (t, u) => { const k = sm((t - 0.18) / 0.5), a = (f / n) * 2 * Math.PI - t * (o.long ?? 4.6); return [0, side * k * Math.sin(a) * (1 - 0.35 * Math.abs(u)), lift * k * (0.55 + 0.45 * Math.sin(a * 2 + 0.6)) * (1 - 0.5 * Math.abs(u))]; } });

// --- IN TOWN: the scythe upright as a staff, both hands laid on it one over the other; she walks as if everybody will step aside --------------------------------------------
const EASE: Partial<Nums> = { gx: 15.5, gy: 1.5, twist: 2, side: -1.5, roll: 1.2, le: 34, re: 30, L: 0.44, R: 0.5, ron: 1, open: 0.12, pz: -0.4 };
const TOWN_STAND: Key[] = breath(60, 1, () => EASE).map((k) => ({ ...k, ...(k.f === 30 ? { side: -1, roll: 0.8 } : {}) }));
const TOWN_WALK: Key[] = Array.from({ length: 9 }, (_, i) => {
  const a = (i / 8) * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a), st = Math.sin(a - 0.4);
  return { f: i * 3, py: 1.1 * s, pz: -1.6 + 0.6 * Math.cos(2 * a), yaw: 4 * c, twist: -5 - 6 * c, roll: 1.6 * s, side: -1.4 * s, pitch: 1.5, bend: -4, up: 6, turn: 0, look: 0.6, open: 0.5, le: 30, re: 8,
    lfx: 9 * c, lfz: Math.max(0, -s) * 2.4, lfp: c < -0.4 ? 20 : c > 0.7 ? -8 : 0, rfx: -9 * c, rfz: Math.max(0, s) * 2.4, rfp: c > 0.4 ? 20 : c < -0.7 ? -8 : 0,
    // (the staff goes forward with her right foot, is set down, and she walks up to it)
    gx: 21 - 5 * c, gy: 7.5, gz: Math.max(0, st) * 5, gk: 0, az: 0, el: 90 - 6 * c, ro: -90, L: 40.5 / HAFT, lon: 1, ron: 0 };
});
/** (every second picture is shown twice where nothing hurries) */
const HALF = (i: number): number => i - (i % 2);

// --- BONE BURST: one arm stretched out along the haft, the point of the blade is her finger: THERE. No shout, not even a look ---------------------------------------------------------
const HOLD: Key[] = [
  { f: 0 }, { f: 2.5, px: -3, pz: -1, yaw: 6, twist: 4, bend: -4, up: 4, gx: 16, gy: 9, gz: 47, gk: 0.46, el: 102, L: 0.46, R: 0.12, ron: -0.6, le: 30, re: 40, open: 0.5, lfx: 3, look: 0.7 },
  { f: 5, e: 'lin', px: 4, pz: -3, yaw: -10, twist: -20, bend: 0, up: 5, turn: 8, look: 0.5, gx: 27, gy: 5.5, gz: 51, el: 30, ro: -90, ron: 1, lfx: 12, lfz: 1, le: 14, re: 60 },
  { f: 6, e: 'lin', px: 7, pz: -4, yaw: -16, twist: -30, bend: 1, up: 6, turn: 6, gx: 28.4, gy: 4.5, gz: 51, el: 12, le: 6, re: 70, open: 0.9, lfx: 16, lfz: 0, rfp: 10, rft: -30 },
  { f: 8, px: 8, pz: -4.2, yaw: -18, twist: -33, up: 7, turn: -2, look: 0.35, gz: 50.5, el: 7 }, { f: 13, px: 7.5, yaw: -17, twist: -32, turn: -4, el: 9, gz: 51 },
  { f: 16, px: 6, pz: -3, yaw: -10, twist: -22, turn: 4, look: 0.6, el: 26, gx: 27, ron: 0, lfx: 13, rft: -20 },
  { f: 21, px: 0, pz: 0, yaw: 0, twist: -6, bend: -2, up: 2, turn: 0, look: 1, gx: 21, gy: 7, gz: 40.5, gk: 40.5 / HAFT, el: 90, L: 40.5 / HAFT, le: 26, re: 8, open: 0, lfx: 0, rfp: 0, rft: -8 },
];

// --- THE ROLL: over the shoulder inside the cloak: one black ball, a line of bone round it, the scythe flat beside it in her left hand; and she stands again, the skull straight -------------------
const ROLL0 = 1.6, ROLL1 = 9.4;
const ballAt = (f: number): { c: V3; r: number; a: number; skull: number } => { const k = clamp((f - ROLL0) / (ROLL1 - ROLL0)); return { c: [0, 0, 17.6 + 2.6 * Math.sin(k * Math.PI)], r: 17.4, a: 112 - 372 * k, skull: f <= 2 ? 0.8 : f >= 9 ? 0.6 : 0 }; };
const ballNet = (f: number): Net => {
  const g = (q: number): V3[][] => { const o = ballAt(q); return ROWS.map((t) => COLS.map((u) => { const v = u < MIDU ? u / MIDU - 1 : (u - MIDU) / (1 - MIDU), a = (o.a - 14 + (306 - 128 * sm((q - 6.4) / 2.6)) * t) * D, l = v * (30 + 54 * sm(t / 0.32)) * D, r = o.r + 0.9; return [o.c[0] + r * Math.cos(l) * Math.cos(a), o.c[1] - r * Math.sin(-l), o.c[2] + r * Math.cos(l) * Math.sin(a)] as V3; })); };
  const p = g(f), was = g(f - 0.25);
  return { p, v: p.map((r, i) => r.map((q, c) => mul(sub(q, was[i][c]), 120))) };
};
const ROLL: Key[] = [
  { f: 0, pz: -5, pitch: 14, bend: 12, twist: 6, up: -6, look: 0.6, gx: 22, gy: 9, gz: 38, gk: 40.5 / HAFT, el: 62, ro: -80, open: 0.3, lfx: 5, le: 20 },
  { f: 1, pz: -15, pitch: 34, bend: 30, twist: 14, up: -26, look: 0, gx: 21, gy: 14, gz: 26, el: 24, ro: -40, lfx: 6, rfx: -6, rfp: 24 },
  { f: 2, pz: -19, pitch: 40, bend: 34, gx: 0, gy: 18.6, gz: 18, el: 3, ro: -13, gk: 0.4, L: 0.4 }, { f: 9, gz: 18 },
  { f: 10, pz: -17, pitch: 18, bend: 30, twist: 8, up: -14, gx: 17, gy: 11, gz: 25, el: 34, ro: -50, le: 26, lfx: 5, rfx: -7, rfp: 26 },
  { f: 11, pz: -8, pitch: 7, bend: 12, twist: 0, up: -2, look: 0.6, gx: 20, gy: 8, gz: 35, el: 68, ro: -80, gk: 40.5 / HAFT, L: 40.5 / HAFT, lfx: 3, rfx: -4, rfp: 12 },
  { f: 12, pz: -2.5, pitch: 1, bend: 0, twist: -5, up: 2, look: 1, gx: 21, gy: 7, gz: 40, el: 86, ro: -90, open: 0.1, lfx: 0, rfx: 0, rfp: 0 },
];
const lerpNet = (a: Net, b: Net, k: number): Net => (k <= 0 ? a : k >= 1 ? b : { p: a.p.map((r, i) => r.map((q, c) => lerp3(q, b.p[i][c], k))), v: a.v.map((r, i) => r.map((q, c) => lerp3(q, b.v[i][c], k))) });
const LAY_ROLL = (f: number, was: Net): Net => lerpNet(was, ballNet(f), sm((f - 0.3) / 1.5) * (f > 9.3 ? 0 : 1));

// --- STRUCK: the skull is knocked askew, the backbone lashes; with her free hand she sets it straight -----------------------------------------------------------------------------------
const STRUCK_F: Key[] = [
  { f: 0, px: -2, pitch: -5, bend: -8, twist: -14, up: 8, turn: 6, look: 0.5, sy: 14, sr: -10, sp: 10, su: 1.5, lids: 1, gx: 20, el: 95, open: 0.4, rfx: -3 },
  { f: 1.5, px: -6, pz: -1.5, pitch: -8, bend: -13, twist: -20, up: 13, turn: 10, sy: 30, sr: -22, sp: 20, su: 3, el: 100, fluff: 2.5, open: 0.8, rfx: -9, rfp: 8 },
  { f: 4, px: -6, pz: -2, pitch: -5, bend: -8, twist: -12, up: 6, turn: 4, sy: 27, sr: -20, sp: 14, su: 2, lids: 0, el: 97, rat: 1, rx: -1, ry: -18, rz: 72, rda: 100, rde: 60, rpa: 100, rpe: 0, re: 80, arms: 1.25 },
  { f: 5, bend: -4, up: 3, sy: 25, sr: -17, sp: 10, rx: -2, ry: -16.5, rz: 78, rda: 100, rde: 50 }, { f: 7.5, px: -3, pz: -1, pitch: -1, bend: -2, twist: -4, up: 1, turn: 0, sy: 0, sr: 0, sp: 0, su: 0, fluff: 0, rx: -8, ry: -13, rz: 79, el: 92, rfx: -4, rfp: 0, look: 0.8 },
  { f: 10, px: 0, pz: 0, pitch: 0, twist: -6, up: 2, look: 1, rat: 0, rx: 2, ry: -14, rz: 50, el: 90, gx: 21, open: 0, rfx: 0, re: 8, arms: 1 },
];
const STRUCK_B: Key[] = [
  { f: 0, px: 2, pitch: 6, bend: 6, twist: -2, up: -8, turn: -4, look: 0.5, sy: -12, sr: 8, sp: -12, su: 1, lids: 1, gx: 21, el: 87, open: 0.3, lfx: 3 },
  { f: 1.5, px: 7, pz: -2, pitch: 9, bend: 10, twist: 4, up: -14, turn: -8, sy: -26, sr: 18, sp: -24, su: 2, el: 83, fluff: 2.5, open: 0.6, lfx: 10, rfp: 14 },
  { f: 4, px: 6, pz: -2, pitch: 5, bend: 4, twist: -2, up: -6, turn: -3, sy: -22, sr: 14, sp: -20, su: 1.5, lids: 0, el: 86, rat: 1, rx: -6, ry: -17, rz: 70, rda: 100, rde: 60, rpa: 100, rpe: 0, re: 80, arms: 1.25 },
  { f: 5, bend: 1, up: -2, sy: -19, sr: 12, sp: -16, rx: -8, ry: -14, rz: 77, rde: 50 }, { f: 7.5, px: 3, pz: -1, pitch: 1, bend: -2, twist: -5, up: 3, turn: 0, sy: 0, sr: 0, sp: 0, su: 0, fluff: 0, rx: -8, ry: -13, rz: 79, el: 89, lfx: 5, rfp: 0, look: 0.8 },
  { f: 10, px: 0, pz: 0, pitch: 0, twist: -6, up: 2, look: 1, rat: 0, rx: 2, ry: -14, rz: 50, el: 90, open: 0, lfx: 0, re: 8, arms: 1 },
];
/** (the lash: two waves down the backbone, one after the other, to either side) */
const LASH = (side: number) => (f: number): Air => { const k = (f + 1.2) / 4.2, a = wave(k, 4200, 7600 * side, 0.22), b = wave(k - 0.42, 2400, -7600 * side, 0.22), o = 1 - sm((f - 5) / 2); return { home: 1 + 0.7 * sm((f - 5) / 2.5), pull: o > 0 ? (t, u) => mul(add(a(t, u), b(t, u)), o) : undefined }; };

// --- SHE FALLS: no sinking to her knees. Stiff and straight as a felled statue, over backward, the train first; the cloak spreads under her; the skull slides over her face, and its two
// lights go out one after the other. The hand stays on the scythe ------------------------------------------------------------------------------------------------------------------------
const TIPPED = (f: number, th: number, more: Partial<Nums> = {}): Key => { const s = Math.sin(th * D), c = Math.cos(th * D), px = -33 * s; return { f, px, pz: 33 * (c - 1) + 1.6 * s, pitch: -th, lfp: -0.9 * th, rfp: -0.9 * th, gx: 21 * c - 38 * s - px, gy: 7, gz: 2.5 + 38 * c + 21 * s, gk: 40.5 / HAFT, el: 90 + th, ...more }; };
/** (as its sound tells it: down at 0.92 s, the skull slides at 1.32, its lights go out at 1.58 and 1.80) */
const FALL: Key[] = [
  TIPPED(0, 0, { bend: -5, twist: -10, up: 7, sy: 10, sr: -8, sp: 6, lids: 0, fluff: 1.5 }), TIPPED(4, 0, { bend: 0, twist: 0, up: 0, look: 0.6, sy: 4, sr: -3, sp: 0, lids: 1, open: 0.3 }), TIPPED(11, 1.5, { up: 0, look: 0.3 }), TIPPED(16, 6, { open: 0.7, look: 0 }), TIPPED(19.6, 15), TIPPED(22.8, 33, { rigid: 0.6, open: 1 }), TIPPED(25.5, 60, { rigid: 1 }),
  TIPPED(27.6, 88, { shoes: 1, fluff: 2.5 }), TIPPED(29.1, 85.5), TIPPED(31, 88, { fluff: 1, lfp: -50, rfp: -46 }),
  TIPPED(35, 88, { sp: -8, su: -0.5, lfp: -38, rfp: -44, lft: 22, rft: -20 }), TIPPED(40.4, 88, { lfp: -38, rfp: -44, gx: -5 + 0.4, gy: 16, gz: 12, el: 180, ro: -40, sp: -30, su: -2.5, sr: 6, L: 40.5 / HAFT }), TIPPED(43.5, 88, { lfp: -38, rfp: -44, gx: -4, gy: 18, gz: 2.6, el: 180, ro: -13, sp: -34, su: -3, sr: 8 }), TIPPED(59, 88, { lfp: -38, rfp: -44, gx: -4, gy: 18, gz: 2.6, el: 180, ro: -13 }),
];
const FALLING = (f: number): Air => (f < 18 ? { home: 0.9 } : { home: 0.7, heavy: 0.6 });
/** (the cloak under her on the floor, from her shoulders to beyond her feet; it comes down after her, billows once, and lies: a great black fan with the wine at its edges) */
const LAY_FALL = (f: number, was: Net): Net => {
  const k = sm((f - 21) / 6); if (k <= 0) return was;
  const out = 0.3 + 0.7 * sm((f - 23) / 11), n = numsAt(FALL, f), s = solve(NB_BODY, poseOf({ ...n, look: 0 }).q), c = lerp3(s.shoulderL, s.shoulderR, 0.5), l = s.chest[1];
  const p = COLS.map((u, i) => {
    const v = u < MIDU ? u / MIDU - 1 : (u - MIDU) / (1 - MIDU), q: V3[] = [add(c, add(mul(l, v * 6), [2, 0, 0]))];
    for (let r = 1; r < NR; r++) { const t = (ROWS[r] + ROWS[r - 1]) / 2, a = v * (30 + 52 * t) * out * D, air = 9 * Math.sin(t * Math.PI) * Math.abs(v) * (1 - sm((f - 28) / 9)); q.push([q[r - 1][0] + LEN.down[r - 1][i] * Math.cos(a) * 0.96, q[r - 1][1] + LEN.down[r - 1][i] * Math.sin(a) * 0.96, Math.max(0.5 + 0.5 * Math.abs(v), mixn(c[2] - 4, 0.5, Math.min(1, t * 3)) + air)]); }
    return q;
  }), P = ROWS.map((_, r) => COLS.map((_u, i) => p[i][r]));
  return lerpNet(was, { p: P, v: P.map((r) => r.map(() => [0, 0, 0] as V3)) }, k);
};
const LIGHTS = (f: number): Partial<Pose> => ({ fire: [f < 44 ? 1 : f < 46 ? 1.5 : clamp((48 - f) / 2), f < 50 ? 1 : f < 52 ? 1.5 : clamp((54 - f) / 2)] });

// --- THE HARVEST: feet set, the scythe up over her head in both hands, flat, like a roof; her dead climb it, and at each step she sinks a finger deeper and does not change her face ----------
const ROOF: Partial<Nums> = { px: 0, py: 0, pz: -1.5, yaw: 0, pitch: 0, roll: 0, twist: 0, bend: -3, side: 0, turn: 0, up: 3, tilt: 0, look: 0.5, lfx: 5, lfy: 4, lft: 14, rfx: -5, rfy: -4, rft: -14, gx: 0, gy: 0, gz: 88, gk: HUB, az: -90, el: 0, ro: -13, L: 0.29, R: 0.47, lon: 1, ron: 1, le: 80, re: 80, arms: 1.46, open: 0.6 };
const BIG_IN: Key[] = [
  { f: 0, ...UP(-90) }, { f: 5, pz: -4, yaw: 6, twist: 8, bend: 4, up: -2, look: 0.4, gx: 20, gy: 2, gz: 40, gk: HUB, el: 72, L: 0.34, R: 0.5, ron: 0, le: 40, re: 40, open: 0.4, lfx: 3, lfy: 2, rfx: -3, rfy: -2 },
  { f: 8, pz: -5.5, gx: 21, gy: 0, gz: 45, el: 40, L: 0.29, R: 0.47, ron: 1, bend: 6 }, { f: 13, pz: -1, yaw: 0, twist: 2, bend: 0, up: -10, gx: 21, gy: 0, gz: 70, el: 14, ro: -8, le: 60, re: 60, arms: 1.24 }, { f: 16, gx: 13, gz: 86, el: 3, arms: 1.46, up: -8 },
  { f: 19, ...ROOF, pz: 1.5, gz: 92, bend: -5 }, { f: 23, ...ROOF },
];
/** (how deep she is at each step, and how the great thing over her turns a little, never at rest) */
const DEEP = [0, 2.6, 5.4, 8.6];
const BIG = (st: 1 | 2 | 3): Key[] => {
  const d0 = DEEP[st - 1], d = DEEP[st], at = (deep: number, a: number): Partial<Nums> => ({ ...ROOF, pz: -1.5 - deep, gz: 88 - deep * 1.3, az: -90 + 3 * Math.sin(a) * (0.5 + st / 6), el: 1.3 * Math.cos(a), ro: -13 + 1.6 * Math.sin(a), bend: -3 - deep * 0.25, lfx: 5 + deep * 0.5, lfy: 4 + deep * 0.3, rfx: -5 - deep * 0.5, rfy: -4 - deep * 0.3, open: 0.6 + st * 0.1 });
  return [{ f: 0, ...at(d0, 0) }, { f: 3.4, ...at(d0 - 0.6, 0.6) }, { f: 4.8, ...at(d + 2.6, 0.9) }, ...Array.from({ length: 9 }, (_, i) => ({ f: 6 + i * 2, ...at(d + (i === 0 ? 0.8 : 0), (i / 8) * 2 * Math.PI) }))];
};
/** The bones on her blade in the step `st`; the new ones climb her cloak in its first six pictures. */
const CLIMB = (st: 1 | 2 | 3) => (f: number, p: Pose): Partial<Pose> => {
  const r = ringOf(scytheOf(p.scythe)), P = PIECES.map((q, i) => ({ q, i })).filter(({ q }) => q.step <= st), fresh = P.filter(({ q }) => q.step === st);
  return { bones: P.flatMap(({ q, i }) => {
    const to = locked(r, i); if (q.step < st || f >= 5) return [to];
    const n = fresh.findIndex((v) => v.i === i), k = clamp((f + 1.2 - n * 0.42) / (5.2 - n * 0.42)); if (k <= 0.02) return [];
    const side = n % 2 ? 1 : -1, from = { i, c: [-24 - 3 * n, side * (6 + 3 * n), 3] as V3, x: [0.3, 0, 0.95] as V3, y: [-0.95, side * 0.2, 0.3] as V3, s: 0.8 };
    return [between(from, to, k * k * (1.6 - 0.6 * k), [-34, side * 22, 62])];
  }) };
};
/** IT IS OUT THERE: she stands with an open hand and does not look after it */
const AWAITING: Partial<Nums> = { px: 1, py: 0, pz: -0.6, yaw: 0, pitch: 0, twist: 8, bend: -3, side: 0, turn: -30, up: 5, tilt: 0, look: 0.55, gone: 1, lon: 0, ron: 0, arms: 1, gx: 26, gy: 12, gz: 45, gk: 40.5 / HAFT, az: -90, el: 0, ro: -13, lx: 24, ly: 13, lz: 46, lda: 14, lde: 8, lpa: 0, lpe: 86, rat: 0, le: 30, re: 8, open: 0.3, lfx: 4, lfy: 1, lfz: 0, lft: 10, rfx: -2, rfy: -1, rft: -10, rfp: 0 };
/** SHE LETS IT GO, flat, across the hall: the whole body turns under it */
const BIG_GO = (st: 1 | 2 | 3): Key[] => {
  const d = DEEP[st];
  return [
    { f: 0, ...ROOF, pz: -1.5 - d, gz: 88 - d * 1.3, lfx: 5 + d * 0.5, lfy: 4 + d * 0.3, rfx: -5 - d * 0.5, rfy: -4 - d * 0.3, open: 0.8 },
    // (six pictures of winding up under all that weight, two of letting go)
    { f: 3, px: -5, py: -1, pz: -6 - d * 0.6, yaw: -30, twist: -26, pitch: -3, bend: -6, side: 3, look: 0, turn: 24, gx: -3, gy: -5, gz: 83 - d * 0.7, az: -140, ro: -15, rft: -40, open: 1 },
    { f: 6, px: -10, py: -3, pz: -10 - d * 0.35, yaw: -48, twist: -42, pitch: -7, bend: -10, side: 5, turn: 40, gx: -6, gy: -8, gz: 79 - d * 0.4, az: -184, ro: -17, arms: 1.6, lfx: 9, lfz: 4, rft: -52 },
    { f: 7, e: 'lin', px: 4, py: 0, pz: -6, yaw: -2, twist: -8, pitch: 2, bend: 2, side: 0, turn: 14, gx: 8, gy: -4, gz: 82, az: -96, ro: -13, arms: 1.46, lfx: 24, lfz: 1, rfp: 14 },
    { f: 8, e: 'lin', px: 15, pz: -6, yaw: 44, twist: 30, pitch: 10, bend: 12, side: -3, turn: 0, gx: 20, gy: 2, gz: 78, az: -8, gone: 1, lon: 0, ron: 0, arms: 1.1, lx: 40, ly: 11, lz: 66, lda: 8, lde: 10, lpa: 0, lpe: -80, rat: 1, rx: 39, ry: 0, rz: 64, rda: 5, rde: 6, rpa: 0, rpe: -84, rft: -10, rfp: 26, le: 6, re: 6 },
    { f: 10, px: 18, pz: -7, yaw: 58, twist: 40, pitch: 9, bend: 10, lx: 36, ly: 22, lz: 50, lda: 24, lde: -6, rx: 38, ry: 9, rz: 46, rda: 14, rde: -8, rfp: 32 },
    { f: 13, px: 13, pz: -4.5, yaw: 42, twist: 26, pitch: 2, bend: 0, turn: -6, look: 0.3, arms: 1, lx: 29, ly: 23, lz: 47, lda: 24, lde: 4, lpa: 20, lpe: -30, rat: 1, rx: 25, ry: 0, rz: 41, rda: 10, rde: -10, rpa: 60, rpe: -40, lfx: 19, rfp: 14 },
    { f: 17, ...AWAITING },
  ];
};
const BIG_WAIT: Key[] = Array.from({ length: 5 }, (_, i) => ({ f: i * 4, ...AWAITING, lz: 46 + [0, 0.8, 0, -0.8, 0][i], bend: -3 - [0, 0.7, 0, -0.7, 0][i], fluff: 1 + [0, 0.8, 0, -0.8, 0][i] }));
/** IT COMES BACK and smacks into that hand: the bones fly off it, she is pushed one step, the cloak goes over her head like a wave and settles */
const BIG_END: Key[] = [
  { f: 0, ...AWAITING, lx: 27, lz: 48, twist: 0 },
  { f: 1, e: 'lin', gone: 0, lon: 1, L: 40.5 / HAFT, px: -2, twist: 8, yaw: 3, bend: -6, turn: -24, gx: 23, gy: 13, gz: 47, az: -98, el: 3, ro: -13 },
  { f: 3, px: -10, pz: -4, yaw: 14, twist: 20, bend: -11, up: 8, turn: -20, look: 0.4, gx: 18, gy: 16, gz: 48, az: -58, el: 15, ro: -18, rfx: -14, rfy: -3, rft: -24, lfx: 0, lfp: -8, open: 0.9, fluff: 3 },
  { f: 6, px: -12, pz: -4.5, yaw: 11, twist: 14, bend: -6, up: 5, gx: 20, gy: 13, gz: 48, az: -72, el: 44, ro: -14, lfp: 0, fluff: 1 },
  { f: 11, px: -7, pz: -2, yaw: 4, twist: 0, bend: -3, up: 3, turn: 0, look: 0.8, gx: 22, gy: 8, gz: 46, az: -87, el: 80, ro: -3, open: 0.5, rfx: -8, rft: -12, lfx: 0, fluff: 0 },
  { f: 19, px: 0, py: 0, pz: 0, yaw: 0, twist: -6, bend: -2, up: 2, look: 1, gx: 21, gy: 7, gz: 40.5, gk: 40.5 / HAFT, az: -90, el: 90, ro: 0, le: 26, open: 0, lfx: 0, lfy: 0, lft: 8, rfx: 0, rfy: 0, rft: -8 },
];
const OVER = (t: number, u: number): V3 => { const a = u * (50 + 26 * t) * D; return [mixn(-0.75, 0.95, sm((t - 0.1) / 0.8)), Math.sin(a), Math.cos(a) * mixn(1.1, 0.35, t) + 0.1]; };
const WAVE_OVER = (f: number): Air => { const k = sm((f - 1) / 4.5) * (1 - sm((f - 8) / 4)); return k <= 0 ? { home: f > 9 ? 1.5 : 1, heavy: f > 9 ? 1.4 : 1 } : { heavy: 1 - k, home: f > 9 ? 1.5 : 1.1, shape: OVER, k }; };
/** (the bones let go of it, each its own way, and are gone when they lie) */
const OFF = (f: number, p: Pose): Partial<Pose> => {
  if (f < 1 || f > 9) return {};
  const t = f - 1, r = ringOf(scytheOf(poseOf(numsAt(BIG_END, 1)).scythe));
  void p;
  return { bones: PIECES.flatMap((q, i) => {
    // (few and large: five ribs)
    if (q.kind === 'spoke' || q.a > 260) return [];
    const b = locked(r, i), a = q.a * D, o = add(mul(r.u, Math.cos(a)), mul(r.e, Math.sin(a))), far = 20 * (1 - 0.8 ** t), up = 5.2 + 1.6 * Math.sin(i * 2.4), z = b.c[2] + up * t - 1.25 * t * t, down = z < 4, s = 0.92 * (down ? clamp((z + 15) / 17) : 1);
    return s < 0.25 ? [] : [{ ...flung(b, [o[0] * far, o[1] * far, Math.max(z, 4 * s) - b.c[2]], [Math.sin(i * 1.7), Math.cos(i * 1.7), 0.6], (24 + 8 * (i % 3)) * t * (i % 2 ? 1 : -1)), s }];
  }) };
};

// --- HER WAY HOME (godot/scripts/portal.gd HOMES): thrown out of the wheel like everybody; but she does not come down on her face. Low and side on, leaning back against the throw, cloak and backbone
// streaming after her into the light; she drives the foot of the scythe into the flags behind her and is carried on, a furrow behind it; stands still on one knee, the staff before her; rises; and puts
// the skull straight with two fingers. Seen from one side only: she comes toward us, down to the left ------------------------------------------------------------------------------------------------
/** THE WAY SHE IS THROWN, in dots from the wheel's foot (45.25 a tile): out of it, to her left as she faces that way, up; by the picture. The same as portal.gd has it. */
export const TILE_DOTS = 45.25, HOME_AT = { flies: 8, slides: 26, stands: 46, n: 58 };
export function homeWay(f: number): V3 {
  const T = TILE_DOTS, a = clamp(f / HOME_AT.flies), b = clamp((f - HOME_AT.flies) / (HOME_AT.slides - HOME_AT.flies)), e = 1 - (1 - b) ** 2, up = f < HOME_AT.flies ? (30 * (1 - a) + 6 * Math.sin(a * Math.PI)) / 0.866 : 0;
  return [T * (f < HOME_AT.flies ? mixn(0.3, 1.55, a) : mixn(1.55, 2.9, e)), T * (f < HOME_AT.flies ? mixn(0, -0.05, a) : mixn(-0.05, -0.4, e)), up];
}
const HOME: Key[] = [
  { f: 0, px: -4, pz: -11, yaw: 82, pitch: -62, twist: -6, bend: 4, turn: 42, up: 20, look: 0, rfx: 27, rfz: 11, rfp: -10, rft: 30, lfx: 22, lfy: 1, lfz: 7, lfp: -10, lft: 34, gx: -20, gy: 13, gz: 20, gk: 0, az: 0, el: 54, ro: -176, L: 0.28, R: 0.42, lon: 1, ron: 1, le: 40, re: 40, open: 1, fluff: 3, fr: 1.3, fl: 1.3 },
  { f: 4, px: -5, pz: -14, pitch: -60, rfz: 8, lfx: 19, lfz: 5, gz: 18, el: 51 },
  { f: 7, px: -7, pz: -20, pitch: -54, bend: 8, rfx: 28, rfz: 1, rfp: -8, lfx: 9, lfz: 1, lfp: -4, gx: -23, gz: 15, el: 48 },
  { f: 9, e: 'lin', px: -8, pz: -25.5, pitch: -46, bend: 10, up: 12, rfx: 27, rfz: 0, rfp: 0, lfx: 0, lfz: 0, lfp: 0, gx: -25, gz: 1, el: 47, sy: 16, sr: -10, sp: 10, su: 1.5, fluff: 1, fr: 0.5, fl: 0.3 },
  { f: 12, px: -7, pz: -24, pitch: -40, up: 8, sy: 24, sr: -16, sp: 14, su: 1, gx: -26, fr: 1.2, fl: 1 },
  { f: 21, px: -8, py: 2, pz: -22, yaw: 74, pitch: -28, bend: 10, up: 6, rfx: 20, lfx: -9, gx: -25, gy: 12, el: 48, ro: -170, sy: 22, sr: -15 },
  { f: 25, px: -9.5, py: 5, pz: -19, yaw: 58, pitch: -12, bend: 6, twist: -2, turn: 34, up: 2, rfx: 12, rfy: 3, lfx: -19, lfy: 4, lfp: 26, gx: -22.5, gy: 10, gz: 1, el: 53, ro: -160, L: 0.36, R: 0.5 },
  { f: 28, px: -9.5, py: 6, pz: -17, yaw: 26, pitch: 2, bend: 4, twist: 0, turn: 22, up: -5, rfx: 6, rfy: 4, lfx: -24, lfy: 6, lfp: 48, lfz: 1.5, gx: 7, gy: 9, gz: 6, el: 74, ro: -118 },
  { f: 31, px: -9.5, py: 6, pz: -18.5, yaw: 6, pitch: 4, bend: 5, turn: 14, up: -9, rfx: 4, rft: -8, lfx: -26, lfp: 56, lfz: 2, lft: 8, gx: 25, gy: -4.5, gz: 0, el: 90, ro: -90, L: 0.44, R: 0.5, le: 24, re: 24 },
  { f: 35, px: -8.5, py: 5.4, pz: -17.4, yaw: 2, pitch: 3, bend: 3, turn: 10, up: -6, look: 0.3, gx: 24, gy: -3.9 },
  { f: 43, px: -0.5, py: 0.3, pz: -1.4, pitch: 0, bend: -3, side: -1.5, roll: 1.2, twist: 0, turn: 2, up: 3, look: 0.8, rfx: 0, rfy: 0, lfx: 0, lfy: 0, lfp: 0, lfz: 0, gx: 16, gy: 1.2, open: 0.3, lon: 1, lx: 15.5, ly: 5, lz: 41, lda: -70, lde: 10, lpa: 200, lpe: 0, le: 30, arms: 1 },
  { f: 43.6, lon: 0 },
  { f: 45, lx: 10, ly: 16, lz: 54, lda: 10, lde: 60, lpa: 190, lpe: 0, le: 40 },
  { f: 47, px: 0, py: 0, pz: -0.6, gx: 15.5, gy: 1.5, sy: 22, sr: -15, sp: 13, su: 1, lx: -7, ly: 9, lz: 66, lda: 205, lde: 22, lpa: -65, lpe: 0, le: 50, arms: 1.06 },
  { f: 47.6 },
  { f: 50, up: 4, sy: 0, sr: 0, sp: 0, su: 0, lx: -8.5, ly: 14.5, lz: 68 },
  { f: 51.6, sy: -2, sr: 1.5, lx: -5, ly: 17.5, lz: 68, lda: 190, lde: 48 },
  { f: 55.4, sy: 0, sr: 0, up: 2.5, look: 1, lx: 16, ly: 4.5, lz: 43, lda: -70, lde: 5, lpa: 200, le: 34, arms: 1, lon: 0 },
  { f: 56, lon: 1 },
  { f: 57, px: 0, py: 0, pz: -0.4, yaw: 0, twist: 2, bend: -2, side: -1.5, roll: 1.2, up: 2, look: 1, turn: 0, gx: 15.5, gy: 1.5, gz: 0, el: 90, ro: -90, L: 0.44, R: 0.5, le: 34, re: 30, open: 0.12, fluff: 1, fr: 0.8, fl: 0.8, rft: -8, lft: 8 },
];
/** (what streams after her, drawn out behind her into the light: from her back it turns over as it goes, so that the backbone comes to lie on top of it; a wave runs down it; as she is held it goes on past
 * her, cracks, and falls) */
const STREAM = (f: number) => (t: number, u: number): V3 => {
  // (till she is past the beam before the wheel it is carried higher)
  const over = 1 - sm((f - 10) / 5);
  const place = (q: number): V3 => { const phi = (mixn(-90, mixn(42, 12, over), sm((q - 0.08) / 0.3)) + u * mixn(-110, mixn(62, 50, over), sm((q - 0.08) / 0.3))) * D, r = by3(q) * (1 - 0.34 * over), a = 2 * Math.PI * (q * 0.95 - f / 7.5); return [-60 * q, r * Math.sin(phi) + 3 * q * Math.sin(a + 1), r * Math.cos(phi) + 9 * q * Math.sin(a) + (9 + (31 + 24 * Math.max(0, u)) * over) * q]; };
  return norm(sub(place(t + 0.03), place(t - 0.03)));
};
const by3 = (q: number): number => mixn(mixn(6, 34, sm((q - 0.08) / 0.62)), 26, sm((q - 0.7) / 0.3));
const HOME_AIR = (f: number): Air => {
  const yaw = numsAt(HOME, f).yaw * D, own = (v: V3): V3 => [v[0] * Math.cos(yaw) + v[1] * Math.sin(yaw), -v[0] * Math.sin(yaw) + v[1] * Math.cos(yaw), v[2]], v = (homeWay(f + 0.5)[0] - homeWay(f - 0.5)[0]) * 30, k = 1 - sm((f - 21) / 8), go = STREAM(f);
  return { wind: own([-v * (f < 27 ? 1 : 0), 0, 0]), heavy: mixn(0.3, 1.25, sm((f - 20) / 10)), home: f < 24 ? 0.9 : 1.1, floor: 3.4 * sm((f - 12) / 8) * (1 - sm((f - 40) / 9)), k: 0.95 * k, plain: true, shape: (t, u) => own(go(t, u)) };
};
/** (the foot of the haft grinds and leaps in the joints of the flags: it is felt up to the skull) */
const HOME_JOLT = (i: number): Partial<Nums> => { const k = i < 9 || i > 24 ? 0 : (1 - (i - 9) / 18) * [1, -0.7, 0.3, -1, 0.8, -0.2][(i * 5) % 6]; return { el: 1.3 * k, gz: Math.max(0, 0.9 * k), pz: -0.6 * Math.abs(k), bend: 1.2 * k, sr: 3 * k, sy: -2.5 * k }; };
/** (her gown: close about her in the air, on the flags while she is down, over her knee while she kneels; and which fingers are out) */
const HOME_MORE = (f: number, p: Pose): Partial<Pose> => ({
  ...(f < 44 ? { skirt: { low: true, slim: 0.8 * (1 - sm((f - 5) / 5)), knee: sm((f - 24) / 5) * (1 - sm((f - 34) / 8)) } } : {}), ...(p.lFree ? { lFree: { ...p.lFree, two: true } } : {}),
  // (what is still in the light is not seen; and no fold is white till her cloak lies)
  ...(f < 12 ? { cut: { x: -homeWay(f)[0], face: 0.21 * TILE_DOTS, y: -homeWay(f)[1], z: 2.42 * TILE_DOTS - homeWay(f)[2], r: 1.47 * TILE_DOTS } } : {}), ...(f < 50 ? { aloft: true } : {}),
});

// --- ON THE CARD: the calmest thing in the row, until the backbone moves by itself; she takes no notice ------------------------------------------------------------------------------------
const STIRS = (f: number): Air => {
  const k = sm((f - 42) / 16) * (1 - sm((f - 92) / 16)); if (k <= 0) return FLAT;
  const a = ((f - 42) / 26) * 2 * Math.PI;
  return { heavy: 1 - 0.3 * k, pull: (t, u) => { const m = Math.exp(-((u / 0.6) ** 2)) * k, q = sm((t - 0.3) / 0.6), w = a - t * 4.2; return [-160 * m * q, 1500 * m * q * Math.sin(w), m * (900 * q * (0.6 + 0.6 * Math.sin(w + 1.3)) + 900 * Math.exp(-(((t - 0.98) / 0.16) ** 2)))]; } };
};

export const QUEEN: Record<string, MoveList> = {
  stand: list('stand', { K: breath(60, 1), n: 60, round: true, air: RIPPLE(8, 26, 1500, 1300) }, { loop: 0, pack: 'go', shown: HALF, still: 0 }),
  stand2: list('stand2', { K: STAND2, n: 60 }, { pack: 'go', shown: HALF }),
  stand3: list('stand3', { K: STAND3, n: 60 }, { pack: 'go', shown: HALF }),
  run: list('run', { K: RUN, n: 20, round: true, air: GLIDE(20, 215, 2300, 850, { heavy: 0.7, long: 5.4 }) }, { loop: 0, pack: 'go' }),
  town_stand: list('town_stand', { K: TOWN_STAND, n: 60, round: true, air: RIPPLE(30, 26, 900, 700) }, { loop: 0, pack: 'town', town: true, shown: HALF, still: 0 }),
  town_walk: list('town_walk', { K: TOWN_WALK, n: 24, round: true, air: GLIDE(24, 90, 900, 120, { heavy: 0.9, long: 4 }) }, { loop: 0, pack: 'town', town: true }),
  tap1: list('tap1', { K: TAP1, n: 30 }, { hit: 8, next: 0.6, pack: 'reap' }),
  tap2: list('tap2', { K: TAP2, n: 32, from: () => netOf('tap1', 18) }, { hit: 9, next: 0.633, pack: 'reap' }),
  tap3: list('tap3', { K: TAP3, n: 32, from: () => netOf('tap2', 19), air: WING }, { hit: 9, next: 0.633, pack: 'reap' }),
  hold: list('hold', { K: HOLD, n: 22 }, { hit: 6, pack: 'reap' }),
  roll: list('roll', { K: ROLL, n: 13, air: (f) => (f > 9 ? { home: 1.6, heavy: 1.5 } : FLAT), lay: LAY_ROLL, more: (f) => (f >= 2 && f <= 9 ? { ball: ballAt(f) } : {}) }, { pack: 'reap' }),
  big_in: list('big_in', { K: BIG_IN, n: 24 }, { pack: 'big' }),
  big_1: list('big_1', { K: BIG(1), n: 22, from: () => netOf('big_in', 23), more: CLIMB(1) }, { loop: 6, pack: 'big' }),
  big_2: list('big_2', { K: BIG(2), n: 22, from: () => netOf('big_1', 21), more: CLIMB(2) }, { loop: 6, pack: 'big' }),
  big_3: list('big_3', { K: BIG(3), n: 22, from: () => netOf('big_2', 21), more: CLIMB(3) }, { loop: 6, pack: 'big' }),
  big_go: list('big_go', { K: BIG_GO(3), n: 18, from: () => netOf('big_3', 21), more: (f, p) => (f < 8 ? { bones: CLIMB(3)(9, p).bones } : {}) }, { hit: 8, pack: 'throw' }),
  big_go_1: list('big_go_1', { K: BIG_GO(1), n: 18, from: () => netOf('big_1', 21), more: (f, p) => (f < 8 ? { bones: CLIMB(1)(9, p).bones } : {}) }, { hit: 8, pack: 'throw' }),
  big_go_2: list('big_go_2', { K: BIG_GO(2), n: 18, from: () => netOf('big_2', 21), more: (f, p) => (f < 8 ? { bones: CLIMB(2)(9, p).bones } : {}) }, { hit: 8, pack: 'throw' }),
  big_wait: list('big_wait', { K: BIG_WAIT, n: 16, round: true }, { loop: 0, pack: 'throw' }),
  big_end: list('big_end', { K: BIG_END, n: 20, from: () => netOf('big_wait', 0), air: WAVE_OVER, more: OFF }, { hit: 1, pack: 'throw' }),
  struck_f: list('struck_f', { K: STRUCK_F, n: 11, air: LASH(1) }, { pack: 'hurt' }),
  struck_b: list('struck_b', { K: STRUCK_B, n: 11, air: LASH(-1) }, { pack: 'hurt' }),
  fall: list('fall', { K: FALL, n: 60, air: FALLING, lay: LAY_FALL, more: LIGHTS }, { pack: 'hurt', shown: (i) => (i < 44 ? i : HALF(i)) }),
  home: list('home', { K: HOME, n: HOME_AT.n, air: HOME_AIR, jolt: HOME_JOLT, more: HOME_MORE, lay: (f, was) => lerpNet(was, netOf('town_stand', 0), sm((f - 44) / 12)) }, { pack: 'home', town: true, only: 3 }),
  card: list('card', { K: breath(120, 2), n: 120, round: true, air: STIRS }, { loop: 0, pack: 'card', card: true, shown: HALF, still: 0 }),
};

// --- WHAT LEAVES HER HAND: the scythe with her dead on it, turning flat over the ground, its point and every claw ahead; and the bones that climb to it ---------------------------------------
export interface Flying { n: number; loop?: number; pack: string; sc: (i: number) => Pose['scythe'] | null; bones: (i: number) => BoneAt[] }
const FLAT_AT = (az: number, z: number, x = 0): Pose['scythe'] => { const a = az * D, u: V3 = [Math.cos(a), Math.sin(a), 0], t: V3 = [-Math.sin(a), Math.cos(a), 0], r = -13 * D; return { at: [x, 0, z], k: HUB, u, b: add(mul(t, Math.cos(r)), [0, 0, Math.sin(r)]) }; };
const ON = (st: 1 | 2 | 3) => (q: Pose['scythe']): BoneAt[] => { const r = ringOf(scytheOf(q)); return PIECES.flatMap((p, i) => (p.step <= st ? [locked(r, i)] : [])); };
const FLIES = (st: 1 | 2 | 3): Flying => { const sc = (i: number): Pose['scythe'] => FLAT_AT(100 + i * 30, 37 + 1.2 * Math.sin((i / 6) * Math.PI)); return { n: 12, loop: 0, pack: 'all', sc, bones: (i) => ON(st)(sc(i)) }; };
/** (out of her hands over her head down to where it flies) */
const FROM = (st: 1 | 2 | 3): Flying => { const sc = (i: number): Pose['scythe'] => FLAT_AT(8 + i * 30, [72, 56, 44][i], [10, 4, 0][i]); return { n: 3, pack: 'all', sc, bones: (i) => ON(st)(sc(i)) }; };
/** (one bone on its way up to the blade, turning over) */
const RISES = (piece: number, s: number): Flying => ({ n: 12, loop: 0, pack: 'all', sc: () => null, bones: (i) => { const k = i / 11, a = i * 34 * D; return [{ i: piece, c: [-16 * (1 - k), 14 * Math.sin(k * 5), -34 + 58 * k * (1.5 - 0.5 * k)], x: [Math.cos(a) * 0.8, Math.sin(a * 0.7) * 0.5, Math.sin(a)], y: [-Math.sin(a), 0.2, Math.cos(a)], s: s * (k > 0.86 ? 0.6 : 1) }]; } });
export const WHEEL: Record<string, Flying> = { wheel_1: FLIES(1), wheel_2: FLIES(2), wheel_3: FLIES(3), wheel_from_1: FROM(1), wheel_from_2: FROM(2), wheel_from_3: FROM(3), bone_long: RISES(4, 0.62), bone_rib: RISES(0, 0.62), bone_splinter: RISES(2, 0.4) };
