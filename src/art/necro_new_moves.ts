// THE NEW NECROMANCER'S LISTS (art/necro_new_b.ts paints her): what she does, thirty pictures a second.
// WHO SHE IS IN MOTION: a cold queen who glides. The upper body is still, the chin up, the eyes half shut; the wildness is in the blade, the cloak and the backbone. THE BACKBONE IS HER TEMPER:
// still when she is still, arched when she strikes, lashing when she is hit. The scythe is heavy: hips and shoulders turn first, the haft follows, the blade comes last and drags the cloak after it.
// HOW A LIST IS MADE: a line of keys (`K`), each a few numbers of her body, her scythe and her cloak at a picture; what a key does not name goes on as it was. Between keys every number runs in
// one smooth line through them, or by the key's own `e`. Then her cloak is let swing from it (art/necro_new_cloth.ts), a quarter of a picture at a time.
import { HAFT, HEM_U, NB_BODY, cloakRest, restPose, scytheOf } from './necro_new_b';
import type { Hand, Pose } from './necro_new_b';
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
}
export const STAND: Nums = {
  px: 0, py: 0, pz: 0, yaw: 0, pitch: 0, roll: 0, twist: -6, bend: -2, side: 0, turn: 0, up: 2, tilt: 0, look: 1,
  lfx: 0, lfy: 0, lfz: 0, lfp: 0, lft: 8, rfx: 0, rfy: 0, rfz: 0, rfp: 0, rft: -8,
  gx: 21, gy: 7, gz: 0, gk: 0, az: 0, el: 90, ro: -90, L: 40.5 / HAFT, R: 0.62, lon: 1, ron: 0, le: 26, re: 8,
  lx: 12, ly: 9, lz: 40, lda: 0, lde: 0, lpa: 0, lpe: -90, rat: 0, rx: 6, ry: -11, rz: 34, rda: 0, rde: -60, rpa: 90, rpe: 0,
  open: 0, rigid: 0, sy: 0, sp: 0, sr: 0, su: 0, fr: 1, fl: 1, lids: 0, fluff: 0, shoes: 0,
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
    open: Math.abs(n.open) < 0.004 ? 0 : Math.round(n.open * 200) / 200, fire: [n.fr, n.fl], lids: n.lids, fluff: n.fluff, shoes: n.shoes >= 0.5,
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
}
const FLAT: Air = {}, MIDU = COLS[MID], LEN = lengthsOf(cloakRest(0));
function hangerAt(n: Nums, f: number, air: Air): Hanger {
  const p = poseOf({ ...n, look: 0 }), s = solve(NB_BODY, p.q), fw = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), lf: V3 = [-fw[1], fw[0], 0], w = (v: V3): V3 => add(add(mul(fw, v[0]), mul(lf, v[1])), [0, 0, v[2]]), pull = air.pull, as = hung(s, p.open ?? 0, n.rigid), shape = air.shape, k = air.k ?? 0;
  let rest = as;
  if (shape && k > 0) {
    // (from the way it hangs to the way it is wanted it goes out and round, never through itself; and it keeps its lengths)
    const part = (d: V3): [V3, number] => { const h: V3 = [d[0], d[1], 0], l = len(h); return [l > 0.08 ? mul(h, 1 / l) : [0, 0, 0], Math.asin(clamp(d[2], -1, 1))]; };
    const cols = COLS.map((u, c) => {
      const v = u < MIDU ? u / MIDU - 1 : (u - MIDU) / (1 - MIDU), q: V3[] = [as(ROWS[0], u), as(ROWS[1], u)], off = w([-Math.cos(v * 80 * D), Math.sin(v * 80 * D), 0]);
      for (let r = 2; r < NR; r++) {
        const d0 = norm(sub(as(ROWS[r], u), as(ROWS[r - 1], u))), d1 = norm(w(shape((ROWS[r] + ROWS[r - 1]) / 2, v))), [h0, e0] = part(d0), [h1, e1] = part(d1), h = norm(add(add(mul(len(h0) ? h0 : off, 1 - k), mul(len(h1) ? h1 : off, k)), mul(off, 0.35)), off), e = mixn(e0, e1, k), flat = add(mul(h, Math.cos(e)), [0, 0, Math.sin(e)]);
        q.push(add(q[r - 1], mul(k < 0.12 ? norm(lerp3(d0, flat, k / 0.12)) : flat, LEN.down[r - 1][c])));
      }
      return q;
    });
    rest = (t, u) => cols[COLS.indexOf(u as 0)][ROWS.indexOf(t as 0)];
  }
  return {
    rest, wind: air.wind ? w(air.wind) : undefined, home: air.home, heavy: air.heavy,
    round: [[s.pelvis, s.neck, 5.4], [s.hipL, lerp3(s.kneeL, s.ankleL, 0.9), 4.6], [s.hipR, lerp3(s.kneeR, s.ankleR, 0.9), 4.6], [s.pelvis, lerp3(s.ankleL, s.ankleR, 0.5), 7.2]],
    pull: pull ? (r, c) => w(pull(ROWS[r], (c - MID) / (NC - 1 - MID), f)) : undefined,
  };
}
/** The nets of a list, one a picture. `from`: the net it begins with (none: at rest in its first picture); `round`: it goes round (let swing till it is the same each time). */
export function nets(num: (f: number) => Nums, n: number, air: (f: number) => Air = () => FLAT, o: { from?: Net; round?: boolean; step?: number } = {}): Net[] {
  const step = o.step ?? 0.25, H = (f: number): Hanger => hangerAt(num(o.round ? ((f % n) + n) % n : f), o.round ? ((f % n) + n) % n : f, air(o.round ? ((f % n) + n) % n : f));
  let net: Net = o.from ?? netAt(H(0).rest), h = H(0), res: Net[] = [];
  for (let turn = 0; turn < (o.round ? Math.max(3, Math.ceil(150 / n)) : 1); turn++) {
    res = [];
    for (let i = 0; i < n; i++) {
      res.push({ p: net.p.map((r) => r.slice()), v: net.v.map((r) => r.slice()) });
      for (let k = 0; k < 1 / step; k++) { const g = H(i + (k + 1) * step); net = swing(net, LEN, h, g, step / 30); h = g; }
    }
  }
  return res;
}
void NR; void HEM_U; void len;

/** A list out of its keys. */
interface Made { K: readonly Key[]; n: number; air?: (f: number) => Air; from?: () => Net; round?: boolean; base?: Nums }
const made = new Map<string, { nums: Nums[]; nets: Net[] }>();
export function framesOf(name: string, m: Made): { nums: Nums[]; nets: Net[] } {
  let r = made.get(name);
  if (!r) { const num = (f: number): Nums => numsAt(m.K, f, m.base); made.set(name, (r = { nums: Array.from({ length: m.n }, (_, i) => num(i)), nets: nets(num, m.n, m.air, { from: m.from?.(), round: m.round }) })); }
  return r;
}
const LISTS_: Record<string, Made> = {};
const list = (name: string, m: Made, more: Omit<MoveList, 'n' | 'pose'>): MoveList => { LISTS_[name] = m; return { n: m.n, ...more, pose: (i, look) => { const r = framesOf(name, m); return { ...poseOf(r.nums[i], look), net: r.nets[i] }; } }; };
/** A list's own numbers in a picture (for the checks). */
export const numsOf = (name: string, i: number): Nums => framesOf(name, LISTS_[name]).nums[i];
export const hangerOf = (name: string, f: number): Hanger => { const m = LISTS_[name]; return hangerAt(numsAt(m.K, f, m.base), f, (m.air ?? (() => FLAT))(f)); };
export const netOf = (name: string, i: number): Net => framesOf(name, LISTS_[name]).nets[i];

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

const still = (n: number, pack: string, more: Partial<MoveList> = {}): MoveList => ({ n, loop: 0, pack, pose: (_i, look) => restPose(look), still: 0, shown: () => 0, ...more });
export const QUEEN: Record<string, MoveList> = {
  stand: still(60, 'go'), run: still(20, 'go'), town_stand: still(60, 'town', { town: true }), town_walk: still(24, 'town', { town: true }),
  tap1: list('tap1', { K: TAP1, n: 30 }, { hit: 8, next: 0.6, pack: 'reap' }),
  tap2: list('tap2', { K: TAP2, n: 32, from: () => netOf('tap1', 18) }, { hit: 9, next: 0.633, pack: 'reap' }),
  tap3: list('tap3', { K: TAP3, n: 32, from: () => netOf('tap2', 19), air: WING }, { hit: 9, next: 0.633, pack: 'reap' }),
};
