// HOW THE KING PAINTED ANEW MOVES (art/gking_anew.ts paints him): his nine lists and the Hush's own, each as long and each blow on the very frame as today's
// (art/king_moves.ts, godot/scripts/act3/gking.gd), what strikes striking where it strikes today, the whole body thrown into it. Poses at moments
// (`Beat`), each reached by its own ease: what is held is held, trembling; a blow is two frames; the follow-through is long.
// HE FALLS FROM STEP TO STEP: each foot comes down with all of him on it. THE HUSH DRIVES HIM: before a blow it leans back and hauls his head up by
// the crown, in the blow it throws itself forward over him, and he goes where it goes.
// WHAT HANGS (`hangsOf`): the mantle a chain dragged over the stones, his beard and its fog on springs, the loose shoulder plate knocking; stepped 120
// times a second.
import { KA_BODY, SWORD, at3, clamp, crownOn, legAt, mixn, sm, sq, swordOf, turn } from './gking_anew';
import type { Extra, Hang, HushPose, KaFrame } from './gking_anew';
import { TILE3 } from './new_mobs3';
import { add, cross, dot, elbowFor, heading, len, lerp3, mul, norm, orient, reach, solve, standing, sub } from './skeleton';
import type { Bones, Posed, Rot, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const f = (n: number): number => n / 30;
export const ramp = (t: number, a: number, b: number): number => sm((t - a) / (b - a));

/** What a beat can say. The body, each foot and each hand as the bones have them (a hand from its own shoulder, on the floor's axes); `lo`, `lu`, `lb`
 * (and `r`): where that elbow points: out, up, back. `wa`, `we`, `wr`: the sword's way (az, el, going on over the top past 90) and its roll; `fl`: its point put on
 * the stones; `gr`: his left hand on its grip; `sunk`: how much of the blade is in the stones; `op`: his left hand open. `nx`, `ny`, `nz`: his head from the root of
 * his neck; `ft`, `fu`, `fr`: his face turned to his left, up, tipped to his right. The Hush: `hb`, `hs` leant forward and to its left, `hz`, `hf` its seat higher
 * and further forward; `hh`, `hu`, `hr` its head turned, up, tipped; `cL`, `cR` that hand on the crown, else at (`aLx` ..) from its chest; `claw`. */
export interface Pose {
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; side: number; hunch: number;
  nx: number; ny: number; nz: number; ft: number; fu: number; fr: number;
  lhx: number; lhy: number; lhz: number; lo: number; lu: number; lb: number; rhx: number; rhy: number; rhz: number; ro: number; ru: number; rb: number;
  lfx: number; lfy: number; lfz: number; lfp: number; lft: number; rfx: number; rfy: number; rfz: number; rfp: number; rft: number; lk: number; rk: number;
  wa: number; we: number; wr: number; fl: number; gr: number; sunk: number; op: number;
  /** His right hand on the grip of the sword where it lies. */
  og: number;
  hb: number; hs: number; hz: number; hf: number; hh: number; hu: number; hr: number; cL: number; cR: number;
  aLx: number; aLy: number; aLz: number; aRx: number; aRy: number; aRz: number; claw: number;
}
type Key = keyof Pose;
type Ease = 'io' | 'lin' | 'out' | 'in' | 'jerk';
export type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2.2, jerk: (u) => 1 - (1 - u) ** 5 };

/** HOW HE STANDS: bowed under what sits on him, his knees bent with it, his head hung before his breast, the sword's point on the stones behind him. */
export const REST: Pose = {
  px: -3, py: 0, pz: -8, yaw: -6, pitch: 12, roll: 0, twist: 3, bend: 25, side: 0, hunch: 16,
  nx: 18, ny: 0, nz: 3, ft: 2, fu: 2, fr: 0,
  lhx: 13, lhy: 9, lhz: -42, lo: 1, lu: -0.4, lb: 0.6, rhx: 0, rhy: -13, rhz: -38, ro: 1, ru: -0.2, rb: 0.7,
  lfx: 10, lfy: 5, lfz: 0, lfp: 0, lft: 14, rfx: -9, rfy: -6, rfz: 0, rfp: 0, rft: -20, lk: 14, rk: -18,
  wa: -156, we: -30, wr: 60, fl: 1, gr: 0, sunk: 0, op: 0, og: 0,
  hb: 16, hs: 0, hz: 0, hf: 0, hh: 0, hu: 6, hr: 0, cL: 1, cR: 1, aLx: 20, aLy: 14, aLz: -10, aRx: 20, aRy: -14, aRz: -10, claw: 0.4,
};
const KEYS = Object.keys(REST) as Key[];
const R = REST;

export function beats(long: number, list: readonly Beat[], more: Partial<Record<Key, (t: number) => number>> = {}, ends: { start?: Partial<Pose>; end?: Partial<Pose> } = {}): (t: number) => Pose {
  const all: Beat[] = [[0, { ...REST, ...ends.start }], ...list, [long, { ...REST, ...ends.end }]];
  const tr = KEYS.map((k) => {
    const pts: [number, number, Ease][] = [];
    let v = REST[k];
    for (const [t, p, e] of all) { if (p[k] !== undefined) v = p[k] as number; pts.push([t, v, e ?? 'io']); }
    return pts;
  });
  return (t) => {
    const out = {} as Record<Key, number>;
    KEYS.forEach((k, n) => {
      const pts = tr[n];
      let v = pts[pts.length - 1][1];
      if (t <= pts[0][0]) v = pts[0][1];
      else for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) {
        const [t0, v0] = pts[i - 1], [t1, v1, e] = pts[i], u = clamp((t - t0) / Math.max(1e-9, t1 - t0));
        v = v0 + (v1 - v0) * EASE[e](u);
        break;
      }
      out[k] = v + (more[k]?.(t) ?? 0);
    });
    // (a foot that goes somewhere is lifted to go there)
    for (const S of ['l', 'r'] as const) {
      const X = tr[KEYS.indexOf(`${S}fx`)], Y = tr[KEYS.indexOf(`${S}fy`)];
      for (let i = 1; i < X.length; i++) if (t > X[i - 1][0] && t < X[i][0]) {
        const far = Math.hypot(X[i][1] - X[i - 1][1], Y[i][1] - Y[i - 1][1]);
        if (far > 2.5) out[`${S}fz`] += Math.min(1, far / 14) * (X[i][2] === 'lin' ? 4 : 7) * Math.sin(EASE[X[i][2]]((t - X[i - 1][0]) / (X[i][0] - X[i - 1][0])) * Math.PI);
      }
    }
    return out as Pose;
  };
}
/** Held, trembling: 1 from `a` to `b`. */
export const held = (a: number, b: number) => (t: number): number => ramp(t, a, a + 2 / 30) * (1 - ramp(t, b - 1 / 30, b));
export const shiver = (t: number, a: number, k: number): number => a * (Math.sin(t * 61 + k) * 0.6 + Math.sin(t * 43 + 2 * k) * 0.4);

type Got = { s: Skeleton; x: Extra; head: KaFrame['head'] };
export interface KaMove {
  long: number; fps: number; n: number; loop?: boolean;
  /** How fast he goes over the floor, his own lengths a second. */
  go?: (t: number) => number;
  pose: (t: number) => Pose;
  /** What of him the pose does not say. */
  say?: (t: number, g: Got) => Partial<Extra>;
  /** What the Hush does over and above its seat on him. */
  hush?: (t: number, h: HushPose, s: Skeleton) => HushPose;
  /** Stretches in which fewer pictures will do (seconds). */
  slow?: Slow;
}
/** Stretches [from, to, of how many pictures one is painted (2)]. */
export type Slow = readonly (readonly [number, number, number?])[];

// --- STANDING -----------------------------------------------------------------------------------------------------------------------------------
/** A round: 3.6 s. Two heaving breaths; at the second the Hush hauls his head up by the crown to make him look, shakes it, and lets it fall. */
const IDLE = 3.6;
const idle: KaMove = {
  long: IDLE, fps: 10, n: 36, loop: true,
  pose: (t) => {
    const a = (t / IDLE) * Math.PI * 2, br = Math.sin(a * 2), look = ramp(t, 1.5, 1.9) * (1 - ramp(t, 2.7, 3.2)), shake = look * Math.sin(t * 9) * (1 - ramp(t, 2.1, 2.5));
    return {
      ...R, pz: R.pz + 1.1 * br, bend: R.bend - 3 * br - 6 * look, pitch: R.pitch - 0.6 * br, py: 1.8 * Math.sin(a), roll: 1.4 * Math.sin(a), side: -1.2 * Math.sin(a),
      nx: R.nx - 2 * look, nz: R.nz + 1 * br + 6 * look, fu: R.fu + 22 * look + 2 * br, ft: R.ft + 5 * Math.sin(a + 1) * (1 - look) + 5 * shake, fr: 3 * Math.sin(a) + 5 * shake,
      lhx: R.lhx + 0.8 * Math.sin(a), lhz: R.lhz + 0.9 * br, rhz: R.rhz + 0.8 * br,
      hb: R.hb + 3 * br - 15 * look, hs: 4 * Math.sin(a + 0.6), hh: 10 * Math.sin(a + 0.3) * (1 - look), hu: R.hu + 4 * look, hr: 10 * Math.sin(a + 0.8) * (1 - look) + 14 * look, claw: 0.4 + 0.3 * look,
    };
  },
};

// --- HIS WALK: from fall to fall ------------------------------------------------------------------------------------------------------------------------
export const PACE = 1.0 * TILE3;
const WALK = 1.8;
/** One foot, `u` of the round: on the stones going back under him for half of it, then heaved up and dropped. */
function tread(u0: number): { x: number; z: number; p: number } {
  const u = ((u0 % 1) + 1) % 1, far = PACE * WALK * 0.5;
  if (u < 0.5) { const p = u > 0.41 ? 24 * ((u - 0.41) / 0.09) : 0; return { x: far * (0.5 - u / 0.5), z: p * 0.13, p }; }
  const k = (u - 0.5) / 0.5, x = -0.5 + sm(k * 1.06);
  return { x: x * far, z: k < 0.62 ? mixn(3.2, 10, sm(k / 0.5)) : 10 * (1 - ((k - 0.62) / 0.38) ** 1.6), p: k < 0.4 ? 24 : 24 * (1 - sm((k - 0.4) / 0.4)) - 8 * Math.sin(clamp((k - 0.62) / 0.38) * Math.PI) };
}
const walk: KaMove = {
  long: WALK, fps: 10, n: 18, loop: true, go: () => PACE,
  pose: (t) => {
    const u = t / WALK, a = u * Math.PI * 2, r = tread(u), l = tread(u + 0.5);
    // (down on the foot as it lands, then slowly up over it)
    const w = (u * 2) % 1, dn = w < 0.16 ? sm(w / 0.16) : 1 - sm((w - 0.16) / 0.84);
    return {
      ...R, px: 2 * Math.sin(a * 2 + 0.6), py: -3.4 * Math.sin(a - 0.25), pz: -7 - 5.0 * dn, roll: 4.5 * Math.sin(a - 0.25), side: -2.5 * Math.sin(a - 0.25), yaw: -5 + 6 * Math.cos(a), twist: 2 - 9 * Math.cos(a), pitch: 14 + 3 * dn, bend: 25 + 5 * dn,
      nx: 17 + 1.5 * dn, nz: 3 - 2.5 * dn, fu: -8 - 6 * dn, fr: 4 * Math.sin(a), ft: 3 * Math.cos(a),
      rfx: r.x, rfz: r.z, rfp: r.p, lfx: l.x + 1, lfz: l.z, lfp: l.p, lft: 10, rft: -12, lk: 10, rk: -12,
      lhx: 13 - 9 * Math.cos(a), lhz: R.lhz - 1.5 * dn, rhx: -1 + 4 * Math.cos(a), rhz: R.rhz + 1 * dn, wa: -160 + 4 * Math.sin(a),
      hb: 20 + 10 * dn, hs: -5 * Math.sin(a - 0.25), hh: 5 * Math.cos(a), hu: -20 - 4 * dn, hr: -8 * Math.sin(a), claw: 0.5,
    };
  },
  say: () => ({ cut: 1 }),
};

// --- THE CHARGE ----------------------------------------------------------------------------------------------------------------------------------------------
export const CH = { set: f(9), go: f(23), hit: f(25), run: [0.8, 1.55], rip: [2.0, 2.15], long: f(81), pace: 12 * TILE3 } as const;
const carried = (t: number): number => CH.pace * (Math.max(CH.run[0], Math.min(CH.run[1], t)) - CH.run[0]);
interface Down { t0: number; t1: number; x: number; y: number; turn: number; lift?: number }
function footway(downs: readonly Down[]): (t: number) => { x: number; y: number; z: number; p: number; turn: number } {
  return (t) => {
    for (let i = 0; i < downs.length; i++) {
      const d = downs[i];
      if (t >= d.t0 && t <= d.t1) return { x: d.x - (carried(t) - carried(d.t0)), y: d.y, z: 0, p: 0, turn: d.turn };
      const n = downs[i + 1];
      if (n && t > d.t1 && t < n.t0) {
        const u = (t - d.t1) / (n.t0 - d.t1), g = u * u * (3 - 2 * u), x0 = d.x - (carried(d.t1) - carried(d.t0)), run = n.t0 - d.t1 > 0.12 && carried(n.t0) > carried(d.t1);
        const back = run ? -14 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u) : 0, H = n.lift ?? (run ? 26 : 9);
        return { x: x0 + (n.x - x0) * g + back, y: d.y + (n.y - d.y) * g, z: H * Math.sin(Math.PI * u) ** (run ? 0.7 : 1), p: run ? 60 * Math.sin(Math.PI * u) * (1 - 0.6 * u) : 10 * Math.sin(Math.PI * u), turn: d.turn + (n.turn - d.turn) * g };
      }
    }
    const l = downs[downs.length - 1];
    return { x: l.x - (carried(l.t1) - carried(l.t0)), y: l.y, z: 0, p: 0, turn: l.turn };
  };
}
const chL = footway([{ t0: 0, t1: 0.845, x: R.lfx + 6, y: 5, turn: 6 }, { t0: 1.22, t1: 1.3, x: 34, y: 0, turn: 2 }, { t0: 1.62, t1: 2.36, x: 42, y: 5, turn: 6, lift: 14 }, { t0: 2.58, t1: 9, x: R.lfx, y: R.lfy, turn: R.lft }]);
const chR = footway([{ t0: 0, t1: 0.08, x: R.rfx, y: R.rfy, turn: R.rft }, { t0: 0.28, t1: 0.79, x: -40, y: -9, turn: -24 }, { t0: 0.97, t1: 1.05, x: 34, y: -2, turn: -2 }, { t0: 1.47, t1: 2.14, x: 18, y: -8, turn: -20 }, { t0: 2.36, t1: 9, x: R.rfx, y: R.rfy, turn: R.rft }]);
/** Set: sunk back on his right leg, all of him behind it, the sword hauled out behind along the stones; the Hush leaning back on the crown as on reins. */
const SET: Partial<Pose> = {
  px: -20, pz: -24, yaw: -16, pitch: 26, bend: 22, twist: -18, hunch: 14, roll: 0, side: 0, nx: 13, nz: 9, ft: 10, fu: 16, fr: 0, lhx: 30, lhy: 4, lhz: -18, lo: 1, lu: 0, lb: 0, rhx: -26, rhy: -14, rhz: -22, ro: 1, ru: 0.4, rb: 0.4,
  wa: -190, we: -30, wr: 70, fl: 1, op: 0.3, hb: -26, hs: 0, hh: 0, hu: -6, hr: 0, cL: 1, cR: 1, claw: 0.8,
};
/** Running: laid along the floor, the Hush flat out over his head like a rider, one long arm flung at you. */
const RUN = (t: number): Partial<Pose> => {
  const a = ((t - 0.97) / 0.5) * Math.PI * 2, st = ((t - 1.01) / 0.25) * Math.PI * 2;
  return {
    px: 8, pz: -17 - 3.5 * Math.cos(st), yaw: 6 * Math.sin(a), twist: -12 * Math.sin(a) - 8, pitch: 40 + 2 * Math.cos(st), bend: 22, hunch: 10, roll: 3 * Math.sin(a), side: 0, nx: 15, nz: 6, ft: 0, fu: 8 + 3 * Math.cos(st), fr: 0,
    lhx: 20 + 16 * Math.cos(a), lhy: 8, lhz: -16 + 8 * Math.cos(a), lo: 1, lu: 0.1, lb: 0.3, rhx: -22, rhy: -13, rhz: -10, ro: 1, ru: 0.5, rb: 0.4, wa: -199 + 1.5 * Math.sin(a), we: -20, wr: 70, fl: 1, op: 0.1,
    hb: 62 + 5 * Math.cos(st), hf: 4, hs: 0, hh: 0, hu: 4, hr: 4 * Math.sin(a), cL: 1, cR: 0, aRx: 48, aRy: -5, aRz: 2, claw: 0.1,
  };
};
const RIPPED: Partial<Pose> = {
  px: 6, pz: -12, yaw: -26, pitch: 6, bend: 8, twist: -30, hunch: 8, nx: 9, nz: 8, ft: -36, fu: 10, rhx: -12, rhy: -26, rhz: 20, ro: 1, ru: 0.3, rb: 0.3, wa: -168, we: 42, wr: 70, fl: 0, lhx: 20, lhy: 14, lhz: -22, hb: -20, hh: -30, hu: 0, cL: 1, cR: 0, aRx: -26, aRy: -22, aRz: 16, claw: 0.2,
};
const chargeBeats = beats(CH.long, [
  [f(5), { px: -8, pz: -14, pitch: 18, bend: 28, twist: -8, rhx: -12, rhz: -34, wa: -166, hb: 4, fu: 0 }], [CH.set, SET], [CH.go, { ...SET, px: -23, pz: -26, hb: -32, pitch: 28 }, 'lin'],
  // (the hips first, then the back; the arm is dragged after)
  [f(24), { ...RUN(CH.hit), px: -4, pz: -24, pitch: 34, bend: 14, hb: 20, cR: 0.5, twist: -24 }, 'lin'], [CH.hit, RUN(CH.hit), 'lin'], [CH.run[1], RUN(CH.run[1]), 'lin'],
  // (he stops; what he carries does not)
  [1.68, { px: 16, pz: -25, pitch: 40, bend: 34, twist: -2, yaw: 6, nx: 16, nz: -2, fu: -20, lhx: 24, lhy: 12, lhz: -26, rhx: -8, rhz: -26, wa: -170, hb: 78, hu: -20, cR: 1, claw: 0.8 }, 'out'],
  [1.88, { px: 12, pz: -18, pitch: 24, bend: 28, twist: -18, yaw: -10, fu: -6, ft: -24, nz: 2, hb: 30, hu: -20, rhx: -6, rhz: -32, wa: -170 }], [CH.rip[0], { px: 10, pz: -21, pitch: 24, bend: 30, twist: -20, yaw: -14, ft: -34, rhx: -10, rhz: -34, hb: 36 }],
  [2.1, { ...RIPPED, we: 10, rhz: 4 }, 'in'], [CH.rip[1], RIPPED, 'out'], [2.3, { ...RIPPED, we: 46, rhz: 22, px: 7 }],
  [2.52, { px: 2, pz: -9, pitch: 12, bend: 24, twist: -6, yaw: -8, hunch: 14, ft: -8, fu: -10, nx: 12, nz: 3, rhx: 0, rhy: -16, rhz: -24, wa: -160, we: -14, fl: 0.6, hb: 14, hh: 0, hu: -20, cR: 1, claw: 0.4 }],
], {
  pz: (t) => shiver(t, 0.6, 1) * held(CH.set, CH.go)(t), rhx: (t) => shiver(t, 0.9, 2) * held(CH.set, CH.go)(t), fr: (t) => shiver(t, 3, 5) * held(CH.set, CH.go)(t), hb: (t) => shiver(t, 1.6, 3) * held(CH.set, CH.go)(t),
});
const attack: KaMove = {
  long: CH.long, fps: 30, n: 82, go: (t) => (t > CH.run[0] && t < CH.run[1] ? CH.pace : 0), slow: [[0, 0.72], [1.75, 1.98], [2.2, 2.7, 3]],
  pose: (t) => {
    const p = chargeBeats(t), l = chL(t), r = chR(t), k = t >= CH.hit && t <= CH.run[1] ? 1 : 0;
    return { ...(k ? { ...p, ...RUN(t) } : p), lfx: l.x, lfy: l.y, lfz: l.z, lfp: l.p, lft: l.turn, rfx: r.x, rfy: r.y, rfz: r.z, rfp: r.p, rft: r.turn } as Pose;
  },
  say: (t, g) => ({ cut: t > 0.1 && t < CH.go ? 1 : t >= CH.go && t < 1.72 ? 2 : 0, burst: t > 2.03 && t < 2.6 ? { at: [swordOf(tipAt(attack, CH.rip[0])).tip[0], swordOf(tipAt(attack, CH.rip[0])).tip[1], 1], t: t - 2.05, n: 26, far: 30 } : t > 1.6 && t < 1.95 ? { at: [g.s.toeL[0], g.s.toeL[1], 1], t: t - 1.62, n: 12, far: 18 } : null }),
};

// --- THE DECREE: heaved up behind him with his whole back, then driven down into the stones -------------------------------------------------------------------------
export const DC = { up: f(19), go: f(38), hit: f(40), long: f(84) } as const;
/** As tall as he goes, on his toes, bent back like a bow, the point behind his shoulders; the Hush lying back off him, hauling his face to the sky. */
const RAISED: Partial<Pose> = {
  px: -8, pz: 4, yaw: 0, pitch: -14, bend: -20, hunch: -8, twist: 0, nx: 2, nz: 12, ft: 0, fu: 42, fr: 0, rhx: -10, rhy: 17, rhz: 34, ro: 1, ru: 0.2, rb: 0, wa: 0, we: 128, wr: 0, fl: 0, gr: 1, lo: 1, lu: 0.2, lb: 0,
  lfx: 16, rfx: -14, lfp: 0, rfp: 16, rfz: 2, hb: -46, hz: -2, hu: 6, claw: 1,
};
/** Down: on one knee's height, all of him and all of it over the hilt. */
const DRIVEN: Partial<Pose> = {
  px: 12, pz: -30, yaw: 0, pitch: 40, bend: 34, hunch: 14, twist: 0, nx: 13, nz: -4, ft: 0, fu: -18, fr: 0, rhx: 26, rhy: 17, rhz: -14, ro: 1, ru: 0.7, rb: 0.2, lo: 1, lu: 0.7, lb: 0.2, wa: 0, we: -82, wr: 0, fl: 0, gr: 1, sunk: 24,
  lfx: 34, lfp: 0, rfx: -30, rfz: 4, rfp: 34, rft: -14, hb: 88, hz: 0, hf: 4, hu: -34, cL: 1, cR: 1, claw: 1,
};
const dcBeats = beats(DC.long, [
  [f(6), { px: -2, pz: -16, pitch: 20, bend: 34, wa: -120, we: -34, rhx: 6, rhz: -36, fl: 0.6, hb: 30, twist: -8, lhx: 16, lhy: -4 }],
  [f(12), { px: -2, pz: -8, pitch: 6, bend: 10, yaw: -4, wa: -30, we: 20, wr: 0, rhx: 24, rhy: 12, rhz: -6, fl: 0, gr: 1, hb: -6, fu: 10, nz: 8, twist: 0 }],
  [DC.up, RAISED], [DC.go, { ...RAISED, px: -11, bend: -25, we: 136, hb: -54 }, 'lin'],
  [f(39), { ...DRIVEN, sunk: 0, px: 4, pz: -8, pitch: 14, bend: 4, hunch: 4, nz: 6, fu: 6, rhx: 26, rhz: 22, we: 40, hb: 10, rfz: 2, lfx: 26, rfx: -20 }, 'lin'],
  [DC.hit, DRIVEN, 'lin'], [f(43), { ...DRIVEN, pz: -33, bend: 40, rhz: -11, sunk: 26, hb: 100 }, 'out'], [f(52), { ...DRIVEN, pz: -31, hb: 70, hu: -30 }],
  // (wrenched out: he has to stand up under it)
  [f(60), { px: 8, pz: -20, pitch: 24, bend: 20, hunch: 10, rhx: 22, rhy: 8, rhz: 6, we: -78, sunk: 4, hb: 16, fu: 4, gr: 0.6, nz: 3, lfx: 24, rfx: -16, rfz: 0, rfp: 0 }],
  [f(71), { px: 0, pz: -10, pitch: 14, bend: 26, yaw: -8, twist: -6, rhx: 12, rhy: -14, rhz: -24, wa: -100, we: -46, sunk: 0, gr: 0, fl: 0.7, wr: 40, hb: 18, fu: -10 }],
], {
  pz: (t) => shiver(t, 0.6, 1) * held(DC.up, DC.go)(t), rhz: (t) => shiver(t, 0.9, 2) * held(DC.up, DC.go)(t), we: (t) => shiver(t, 1.6, 5) * held(DC.up, DC.go)(t), hb: (t) => shiver(t, 2, 3) * held(DC.up, DC.go)(t),
});
const decree: KaMove = {
  long: DC.long, fps: 30, n: 85, slow: [[0, 1.2], [1.5, 2.8, 3]], pose: dcBeats,
  say: (t) => ({ burst: t >= DC.hit - 1e-6 && t < 1.95 ? { at: [swordOf(tipAt(decree, DC.hit)).guard[0] + 5, 0, 1], t: t - DC.hit + 0.02, n: 34, far: 44 } : null, smear: smearOf(decree, t, f(38), DC.hit) }),
};

// --- THE CROWN'S WEIGHT: the Hush lifts it off his head and hurls it; both of them drag it down ---------------------------------------------------------------------
export const WE = { gather: [0.45, 0.9], send: f(33), hold: 3.5, go: f(121), hit: f(123), back: 5.2, long: f(168) } as const;
const LOW: Partial<Pose> = { px: 0, pz: -20, yaw: 8, pitch: 20, bend: 34, twist: 10, nx: 12, nz: 0, fu: -20, lhx: 2, lhy: 16, lhz: -44, op: 0.8, hb: 30, hz: -3, hu: -34, claw: 1 };
const FLUNG: Partial<Pose> = { px: -3, pz: 2, yaw: 0, pitch: -6, bend: -6, twist: -4, hunch: 4, nx: 6, nz: 12, fu: 40, ft: 6, lhx: 12, lhy: 10, lhz: 42, lo: 1, lu: 0, lb: 0.1, op: 1, hb: -10, hz: 7, hu: 34, cL: 0, cR: 0, aLx: 8, aLy: 12, aLz: 46, aRx: 8, aRy: -12, aRz: 46, claw: 0 };
const STEER = (j: number): Partial<Pose> => ({ ...FLUNG, pz: -3, pitch: 2, bend: 6, yaw: 3 * j, twist: 5 * j, ft: 12 * j, fu: 34, nx: 8, nz: 10, lhx: 24, lhy: 8 + 8 * j, lhz: 34, hb: 6, hs: -9 * j, hz: 3, hu: 26, hh: 12 * j, hr: -8 * j, aLx: 24, aLy: 12 + 10 * j, aLz: 36, aRx: 24, aRy: -12 + 10 * j, aRz: 36, claw: 0.35 });
const HAULED: Partial<Pose> = { ...FLUNG, px: -11, pz: 4, pitch: -15, bend: -14, lhx: -8, lhy: 12, lhz: 46, hb: -30, hz: 8, aLx: -2, aRx: -2, aLz: 48, aRz: 48, claw: 0.9, fu: 44 };
const YANKED: Partial<Pose> = { px: 12, pz: -30, yaw: -6, pitch: 36, bend: 36, twist: -10, hunch: 16, nx: 14, nz: -4, fu: -22, ft: 0, lhx: 18, lhy: 8, lhz: -40, op: 0, hb: 74, hz: 0, hu: -20, aLx: 34, aLy: 10, aLz: -30, aRx: 34, aRy: -10, aRz: -30, cL: 0, cR: 0, claw: 1, lfx: 20, rfx: -16, rfz: 1, rfp: 8 };
const heldWe = held(3.5, WE.go);
const weight: KaMove = {
  long: WE.long, fps: 30, n: 169, slow: [[0, 0.96, 3], [1.2, 3.4, 4], [3.4, 3.96], [4.25, 5.6, 3]],
  pose: beats(WE.long, [
    [0.2, { pz: -14, bend: 30 }], [WE.gather[0], LOW], [WE.gather[1], { ...LOW, pz: -23, hb: 34 }, 'lin'], [f(31), { ...FLUNG, pz: -8, pitch: 6, bend: 8, lhz: 6, lhx: 24, cL: 1, cR: 1, hb: 4, fu: 6, nz: 6 }, 'lin'], [WE.send, FLUNG, 'lin'],
    [1.35, { ...FLUNG, hb: -16, pz: 4 }, 'out'], [1.75, STEER(0.8)], [2.3, STEER(-1)], [2.85, STEER(1)], [3.25, STEER(-0.2)], [WE.hold, HAULED], [WE.go, { ...HAULED, hb: -36, bend: -15 }, 'lin'],
    [f(122), { ...YANKED, px: 2, pz: -10, pitch: 12, bend: 8, lhx: 32, lhz: 10, hb: 26, aLx: 40, aLz: 12, aRx: 40, aRz: 12, fu: 8, nz: 5 }, 'lin'], [WE.hit, YANKED, 'lin'], [4.25, { ...YANKED, pz: -33, bend: 40, hb: 82 }, 'out'], [4.45, YANKED],
    // (it holds its hands up for it, and sets it back on him)
    [4.85, { ...FLUNG, px: -2, pz: -6, pitch: 8, bend: 16, hunch: 12, fu: 10, nx: 10, nz: 6, lhx: 12, lhy: 12, lhz: -26, op: 0.3, hb: 2, aLz: 34, aRz: 34, hu: 24, lfx: R.lfx, rfx: R.rfx, rfz: 0, rfp: 0 }],
    [5.13, { ...FLUNG, px: -2, pz: -7, pitch: 9, bend: 18, hunch: 13, fu: 6, nx: 10, nz: 5, lhx: 12, lhy: 10, lhz: -34, op: 0.2, hb: 2, aLx: 16, aRx: 16, aLz: 20, aRz: 20, hu: 0 }], [WE.back, { cL: 1, cR: 1, claw: 0.8, hb: 12, hz: 2, pz: -10, fu: -4 }, 'lin'], [5.32, { pz: -13, bend: 30, nz: 1, fu: -18, hb: 24, hz: 0 }, 'out'],
  ], { lhz: (t) => shiver(t, 0.9, 1) * heldWe(t), aLz: (t) => shiver(t, 1.4, 2) * heldWe(t), aRz: (t) => shiver(t, 1.4, 4) * heldWe(t), pz: (t) => shiver(t, 0.6, 3) * heldWe(t), hb: (t) => shiver(t, 1.6, 6) * heldWe(t) }),
  say: (t, g) => {
    if (t >= WE.send - 1e-6 && t < WE.back - 1e-6) return { crown: 'away' };
    // (worked loose before it goes: up off his hair, trembling)
    const k = ramp(t, 0.55, 1.02), c = crownOn(g.head);
    return k > 0 && t < WE.send ? { crown: { ...c, c: at3(c.c, c.up, 5.5 * k + shiver(t, 0.5, 3) * k) } } : {};
  },
};

// --- THE CURTAINS ----------------------------------------------------------------------------------------------------------------------------------------------------
export const CU = { up: f(14), go: f(31), hit: f(33), long: f(75) } as const;
/** Wound right round to his left, both of them, their arms far back for what hangs there. */
const REACHED: Partial<Pose> = { px: -8, pz: -13, yaw: 26, pitch: 4, bend: 6, twist: 44, side: -4, hunch: 6, nx: 6, ny: 4, nz: 9, ft: 78, fu: 10, fr: -6, lhx: -30, lhy: 26, lhz: 14, lo: 0.6, lu: 0.4, lb: 0.6, op: 1, hb: -18, hs: 22, hh: 50, hu: 0, cL: 0, cR: 1, aLx: -26, aLy: 34, aLz: 8, claw: 0.2, lfx: 6, rfx: -14 };
const THROWN: Partial<Pose> = { px: 10, pz: -22, yaw: -16, pitch: 26, bend: 26, twist: -34, side: 2, hunch: 12, nx: 14, ny: 0, nz: 3, ft: 0, fu: 4, fr: 0, lhx: 44, lhy: -8, lhz: 0, lo: 1, lu: 0.2, lb: 0, op: 1, hb: 62, hs: -8, hh: 0, hu: 2, cL: 0, cR: 1, aLx: 50, aLy: 4, aLz: -4, claw: 0, lfx: 26, rfx: -20, rfz: 2, rfp: 18 };
const heldCu = held(CU.up, CU.go);
const curtains: KaMove = {
  long: CU.long, fps: 30, n: 76, slow: [[0, 0.98], [1.3, 2.5, 3]],
  pose: beats(CU.long, [
    [f(5), { pz: -14, bend: 30, twist: -4, lhx: 18, lhz: -34, hb: 24 }], [CU.up, REACHED], [CU.go, { ...REACHED, px: -11, twist: 50, lhx: -34, hb: -24 }, 'lin'],
    [f(32), { ...THROWN, px: 2, pz: -16, yaw: 0, twist: 4, pitch: 14, bend: 14, lhx: 22, lhy: 32, lhz: 14, hb: 20, hs: 6, aLx: 20, aLy: 44, aLz: 14, ft: 26 }, 'lin'], [CU.hit, THROWN, 'lin'], [f(37), { ...THROWN, pz: -25, bend: 32, twist: -42, lhx: 40, lhy: -16, lhz: -8, hb: 72 }, 'out'],
    [f(56), { px: 0, pz: -16, yaw: -4, pitch: 18, bend: 34, twist: 4, lhx: 20, lhy: -12, lhz: -22, op: 0.2, fu: -26, nz: 0, hb: 34, hs: 0, cL: 1, hu: -30, claw: 0.7, lfx: 12, rfx: -10, rfz: 0, rfp: 0 }],
  ], { lhz: (t) => shiver(t, 0.8, 1) * heldCu(t), pz: (t) => shiver(t, 0.5, 2) * heldCu(t), aLz: (t) => shiver(t, 1.5, 3) * heldCu(t) }),
};

// --- STRUCK ------------------------------------------------------------------------------------------------------------------------------------------------------------
const reel: KaMove = {
  long: 0.4, fps: 30, n: 13,
  pose: beats(0.4, [
    [f(2), { px: -9, pz: -5, pitch: 0, bend: 12, twist: 14, side: 5, nx: 8, nz: 8, fu: 12, fr: 12, lhx: 20, lhy: 16, lhz: -32, hb: 40, hr: 20, op: 0.7 }, 'lin'], [f(5), { px: -10, bend: 9, fu: 20, hb: 34 }, 'out'], [f(9), { px: -4, pitch: 12, bend: 28, fu: -16, nz: 2, hb: 10, twist: 3 }],
  ]),
};

// --- IT CLIMBS OFF HIM --------------------------------------------------------------------------------------------------------------------------------------------------------
export const CLIMB = { let: 0.35, off: 1.2, down: 2.1, long: f(78) } as const;
/** Where it stands once off him (his own lengths: before him, to his left), as gking.gd HUSH has it. */
export const BESIDE: readonly [number, number] = [-8, 50];
const climbOff: KaMove = {
  long: CLIMB.long, fps: 30, n: 79, slow: [[0, 0.4, 3], [0.4, 1.4], [1.4, 2.6, 3]],
  pose: beats(CLIMB.long, [
    [0.35, { pz: -18, pitch: 20, bend: 38, nz: -2, fu: -30, hb: 40, hz: -2 }], [0.7, { pz: -20, pitch: 22, bend: 40, hb: 0, hz: 8 }],
    // (its weight gone: he comes up out of it like a man out of water, his face to the ceiling)
    [1.25, { px: -8, pz: 1, pitch: -6, bend: -8, hunch: 2, nx: 4, nz: 13, fu: 46, ft: 0, lhx: 6, lhy: 26, lhz: -26, op: 1, lo: 1 }, 'out'], [1.65, { px: -7, pz: 0, pitch: -4, bend: -4, fu: 38, ft: 14 }], [2.2, { px: -3, pz: -6, pitch: 8, bend: 16, hunch: 12, fu: 0, ft: 22, nz: 6, lhx: 12, lhy: 12, lhz: -38, op: 0.2 }],
  ]),
  hush: (t, h, s) => {
    if (t <= CLIMB.let) return h;
    const by = moved(freeHush(0), [BESIDE[0], BESIDE[1], 0]), top = moved(freeHush(0), [BESIDE[0] - 4, BESIDE[1] * 0.72, 40]);
    const lift = moved(h, [0, 0, 22 * ramp(t, CLIMB.let, 0.85)]);
    void s;
    const reared: HushPose = { ...top, handL: add(top.handL, [6, 14, 40]), handR: add(top.handR, [6, -10, 44]), elL: add(top.elL, [0, 10, 22]), elR: add(top.elR, [0, -8, 24]) };
    if (t <= CLIMB.off) return mixHush(lift, reared, ramp(t, 0.6, CLIMB.off));
    return mixHush(reared, by, ramp(t, CLIMB.off, CLIMB.down));
  },
};

// --- HIS DEATH: a tower comes down ------------------------------------------------------------------------------------------------------------------------------------------------
export const DIE = { long: 3.6, sword: 0.42, knees: 1.0, fall: 2.45, crown: 1.9 } as const;
const KNELT: Partial<Pose> = { px: -2, pz: -31, pitch: 10, bend: 20, roll: 0, side: 0, twist: 0, yaw: 0, lfx: -32, lfy: 2, lfz: 1.5, lfp: 78, lft: 4, rfx: -32, rfy: -2, rfz: 1.5, rfp: 78, rft: -4, lk: 8, rk: -8, lhx: 10, lhy: 9, lhz: -44, rhx: 10, rhy: -9, rhz: -44, fl: 0, op: 0.2 };
/** (where his sword lies, its grip) */
const LIES: V3 = [30, -44, 2.8];
/** ON HIS LEFT SIDE, his knees drawn up a little, his cheek on his arm, his sword hand on the grip. */
const LAIN: Partial<Pose> = { px: 10, pz: -50, yaw: -62, pitch: 84, bend: 14, hunch: 6, roll: 0, side: 0, twist: 0, nx: 15, ny: -3, nz: -1, ft: -20, fu: 0, fr: -70, lhx: 26, lhy: -14, lhz: -4, lo: 0.2, lu: -0.4, lb: 0.2, og: 1, ro: 1, ru: 0.8, rb: 0, lfx: -36, lfy: -8, lfz: 2, lfp: 70, rfx: -30, rfy: -22, rfz: 4, rfp: 60, lk: -40, rk: -46, op: 0.5 };
const die: KaMove = {
  long: DIE.long, fps: 20, n: 73, slow: [[0.1, 0.5], [1.1, 2.1, 3], [2.7, 3.6, 6]],
  pose: beats(DIE.long, [
    // (struck upright; he stands a moment)
    [0.12, { px: -11, pz: 0, pitch: -8, bend: -4, hunch: 4, twist: 12, nx: 5, nz: 12, fu: 34, fr: 10, lhx: 16, lhy: 22, lhz: -20, op: 1, hb: 46 }, 'lin'], [0.5, { px: -8, pz: 0, bend: -8, twist: 4, fu: 44, rhx: 4, rhy: -20, rhz: -34 }, 'out'],
    // (both knees go at once: the stones feel it)
    [0.95, { ...KNELT, pz: -29, bend: 10, fu: 20, nx: 7, nz: 10, hb: 10 }, 'in'], [1.05, { ...KNELT, pz: -32, bend: 34, fu: -30, nz: 0, nx: 12 }, 'out'], [1.4, { ...KNELT, bend: 12, fu: 10, nx: 8, nz: 8, roll: -4, side: -4 }], [1.8, { ...KNELT, bend: 14, pitch: 6, roll: 5, side: 5, fu: 22 }],
    // (slowly over; then all of it)
    [2.1, { ...KNELT, px: 2, pitch: 24, bend: 22, roll: 0, side: 0, fu: 0 }, 'in'], [DIE.fall, { ...LAIN, pz: -50 }, 'in'], [2.55, { ...LAIN, pz: -47, pitch: 78 }, 'out'], [2.68, LAIN, 'in'],
  ], {}, { end: { ...LAIN, fl: 0 } }),
  say: (t, g) => {
    const o: Partial<Extra> = {};
    if (t >= DIE.sword) {
      const b = tipAt(die, DIE.sword - 1e-6), k = clamp((t - DIE.sword) / 0.34), q = clamp((t - DIE.sword - 0.34) / 0.2), hop = q > 0 && q < 1 ? 4 * Math.sin(q * Math.PI) : 0;
      const to = norm([-0.88, -0.47, 0]), at: V3 = [mixn(b.s.handR[0], LIES[0], k), mixn(b.s.handR[1], LIES[1], k), mixn(b.s.handR[2], LIES[2], k * k) + hop];
      o.sword = { way: norm(lerp3(b.x.sword.way, to, sm(k))), across: norm(lerp3(b.x.sword.across, [0.47, -0.88, 0.05], sm(k))), at, sunk: 0 };
      if (t > 0.72 && t < 1.2) o.burst = { at: [LIES[0] - 28, LIES[1] - 12, 1], t: t - 0.74, n: 20, far: 24 };
    }
    if (t >= DIE.crown) {
      // (his crown slides off as his head goes down, rings on the stones, spins, lies)
      const c0 = crownOn(tipAt(die, DIE.crown - 1e-6).head), k = clamp((t - DIE.crown) / 0.34), v = clamp((t - DIE.crown - 0.34) / 0.9), out = 1 - (1 - v) ** 2;
      const a = 620 * out * D, tip = 52 * (1 - v) ** 1.4, up = norm([Math.sin(tip * D) * Math.cos(a), Math.sin(tip * D) * Math.sin(a), Math.cos(tip * D)]);
      o.crown = { c: [mixn(c0.c[0], 80, k) + 16 * out, mixn(c0.c[1], -26, k) - 14 * out, mixn(c0.c[2], 3.4, k * k) + 5.4 * Math.sin(tip * D)], up: k < 1 ? norm(lerp3(c0.up, up, k)) : up, fwd: [1, 0, 0] };
    }
    void g;
    return o;
  },
  // THE HUSH HAS NO BACK TO SIT ON: it stays on the air where his was, its face to whom he fought, and goes as breath goes off glass, its face last
  hush: (t, h) => {
    const k = ramp(t, 1.75, 2.15), stay = k > 0 ? moved(rider(tipAt(die, 1.75)), [4 * k, 0, -7 * ramp(t, 2.0, 3.4)]) : h, q = k > 0 ? mixHush(h, stay, Math.min(1, k * 3)) : h, u = ramp(t, 1.2, 1.9);
    return { ...q, drag: h.drag, face: mixHush(q, { ...q, face: orient(0, 4, 9 * Math.sin(t * 1.4)) }, u).face, breath: clamp((t - 0.9) / 2.6) };
  },
};

export const KA_MOVES: Readonly<Record<string, KaMove>> = { idle, walk, attack, die, reel, decree, weight, curtains, climbOff };
/** The lists' order in his files, as today's (godot/assets/monsters/lists.json gking; gking_1 has no climbOff). */
export const KA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'decree', 'weight', 'curtains', 'climbOff'] as const;

// --- A POSE MADE A SKELETON ------------------------------------------------------------------------------------------------------------------------------------------
const B = KA_BODY, STAND = standing(B);
export interface Stood { s: Skeleton; x: Extra; head: { c: V3; r: Rot }; p: Pose }
const NECK_LONG = 22;
export function standAs(p: Pose, more?: Partial<Bones>, say?: (g: Got) => Partial<Extra>): Stood {
  // (a foot tipped on its toes stands on them, not under the stones)
  const lift = (z: number, tip: number): number => Math.max(z, B.ankle * Math.cos(tip * D) + B.ball * Math.sin(Math.max(0, tip) * D) - B.ankle - 0.5);
  let rh: V3 = [p.rhx, p.rhy, p.rhz];
  const bones = (we: number): Posed => ({
    ...STAND, px: p.px, py: p.py, pz: p.pz, yaw: p.yaw, pitch: p.pitch, roll: p.roll, twist: p.twist, bend: p.bend, side: p.side, hunch: p.hunch,
    lfx: p.lfx, lfy: p.lfy, lfz: lift(p.lfz, p.lfp), lfp: p.lfp, lft: p.lft, rfx: p.rfx, rfy: p.rfy, rfz: lift(p.rfz, p.rfp), rfp: p.rfp, rft: p.rft, lk: p.lk, rk: p.rk,
    lhIn: 1, lhx: p.lhx, lhy: p.lhy, lhz: p.lhz, rhIn: 1, rhx: rh[0], rhy: rh[1], rhz: rh[2], wAz: p.wa, wEl: we, wRoll: p.wr, ...more,
  } as Posed);
  let q = bones(p.we);
  if (p.og > 1e-3) { rh = lerp3(rh, sub(LIES, solve(B, q).shoulderR), clamp(p.og)); q = bones(p.we); }
  const re = elbowFor(B, q, false, norm([-p.rb, -p.ro, p.ru]));
  q = { ...q, re } as Posed;
  let s = solve(B, q);
  // (the point on the stones: how steep the blade must lie from the hand for that)
  let el = p.we;
  if (p.fl > 1e-3) el += (-Math.asin(clamp((s.handR[2] - 1.2) / (SWORD.blade + SWORD.guard), -1, 1)) / D - p.we) * clamp(p.fl);
  const way = heading(p.wa, el);
  let ac = sq([0, 0, 1], way);
  if (Math.abs(way[2]) > 0.97 || Math.abs(el) > 78) ac = norm(cross([0, 1, 0], way));
  const across = turn(ac, way, p.wr);
  if (p.gr > 1e-3) {
    const on = sub(at3(s.handR, way, -7), s.shoulderL), g = clamp(p.gr);
    q = { ...q, lhx: mixn(p.lhx, on[0], g), lhy: mixn(p.lhy, on[1], g), lhz: mixn(p.lhz, on[2], g) } as Posed;
  }
  q = { ...q, le: elbowFor(B, q, true, norm([-p.lb, p.lo, p.lu])) } as Posed;
  s = solve(B, q);
  const ya = (p.yaw + p.twist * 0.7) * D, n: V3 = [p.nx * Math.cos(ya) - p.ny * Math.sin(ya), p.nx * Math.sin(ya) + p.ny * Math.cos(ya), p.nz], L = len(n);
  const head = { c: add(s.neck, L > NECK_LONG ? mul(n, NECK_LONG / L) : n), r: orient(p.ft + ya / D * 0.6, -p.fu, p.fr) };
  // (driven in: as much of the blade is gone as would be under the stones)
  const under = p.sunk > 0.5 && way[2] < -0.2 ? clamp((s.handR[2] - 0.6) / way[2] + SWORD.blade + SWORD.guard, 0, SWORD.blade - 8) : 0;
  let x: Extra = { sword: { way, across, at: null, sunk: under }, crown: 'on', left: p.gr > 0.6 ? 2 : clamp(p.op), cut: 0, burst: null, smear: [] };
  if (say) x = { ...x, ...say({ s, x, head }) };
  return { s, x, head, p };
}
/** (without what the move says besides, for what is told from it) */
function tipAt(m: KaMove, t: number): Stood { return standAs(m.pose(clamp(t, 0, m.long))); }
export function stoodAt(m: KaMove, t0: number): Stood {
  const t = m.loop ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long);
  return standAs(m.pose(t), undefined, m.say ? (g) => m.say!(t, g) : undefined);
}
/** Where the blade has been: from `a` to `b`, and gone two pictures after. */
function smearOf(m: KaMove, t: number, a: number, b: number): Extra['smear'] {
  if (t <= a + 1e-6 || t > b + 2 / 30 + 1e-6) return [];
  const t1 = Math.min(t, b), t0 = Math.max(a, t1 - 0.05 + Math.max(0, t - b) * 0.55), n = 18;
  if (t1 - t0 < 0.004) return [];
  return Array.from({ length: n + 1 }, (_, i) => { const g = tipAt(m, mixn(t0, t1, i / n)), w = swordOf(g); const k = clamp((SWORD.blade - g.x.sword.sunk) / SWORD.blade); return [w.guard, lerp3(w.guard, w.tip, k)] as const; });
}

// --- THE HUSH --------------------------------------------------------------------------------------------------------------------------------------------------------------
const HU = { back: 26, nape: 8, neck: 11, arm: [25, 27], leg: [23, 25] } as const;
export interface HushSay { seat: V3; yaw: number; lean: number; side: number; turn: number; up: number; roll: number; handL: V3 | null; handR: V3 | null; aL: V3; aR: V3; claw: number; hangs: number }
/** Its joints, from where it sits, how it leans, where its hands are. */
export function hushOf(q: HushSay): HushPose {
  const F0: V3 = [Math.cos(q.yaw * D), Math.sin(q.yaw * D), 0], Lf: V3 = [-F0[1], F0[0], 0];
  const up = (deg: number): V3 => { const a = deg * D; return norm(at3(at3([0, 0, Math.cos(a)], F0, Math.sin(a)), Lf, Math.sin(q.side * D) * 0.9)); };
  // (its back a bow: each piece of it further over than the one below)
  const c1 = at3(q.seat, up(q.lean - 14), HU.back * 0.5), chest = at3(c1, up(q.lean + 8), HU.back * 0.5), nape = at3(chest, up(q.lean + 30), HU.nape), S = norm(sub(nape, q.seat));
  const left = sq(at3(Lf, [0, 0, 1], -Math.sin(q.side * D)), S), F = cross(left, S);
  const hd = at3(nape, up(clamp(q.lean + 48, -30, 105)), HU.neck), face = orient(q.yaw + q.turn, -q.up, q.roll);
  const arm = (Lside: boolean): { el: V3; hand: V3; fing: V3 } => {
    const k = Lside ? 1 : -1, sh = at3(chest, left, 7.6 * k, S, 3), given = Lside ? q.handL : q.handR, a = Lside ? q.aL : q.aR;
    const free = at3(at3(chest, F0, a[0], Lf, a[1]), [0, 0, 1], a[2]), to = given ?? free;
    const r = reach(sh, to, HU.arm[0], HU.arm[1], norm(at3(mul(left, k), [0, 0, 1], 0.55, F, -0.35)));
    return { el: r.mid, hand: r.end, fing: norm(sub(r.end, r.mid)) };
  };
  const l = arm(true), r = arm(false);
  return { seat: q.seat, chest, nape, head: hd, face, left, handL: l.hand, handR: r.hand, elL: l.el, elR: r.el, footL: q.seat, footR: q.seat, kneeL: q.seat, kneeR: q.seat, fingL: l.fing, fingR: r.fing, claw: q.claw, drag: [0, 0, 0], gone: 0, hangs: q.hangs };
}
/** THE HUSH ON HIM: sat on the hump of his back, its knees over his shoulders, its long feet on his breast, its hands on his crown. */
export function rider(g: Stood): HushPose {
  const { s, p, head } = g, [uf, ul, uu] = s.upper;
  const yaw = Math.atan2(uf[1] + 1e-6, uf[0] + (uf[2] < -0.85 ? 0.5 : 0)) / D;
  const up = norm(at3([0, 0, 0.75], uu, 0.5)), fl = norm([uf[0], uf[1], 0], [1, 0, 0]);
  const seat = at3(at3(s.neck, up, 13 + p.hz), fl, -9 + p.hf), c = crownOn(head), cl = sq(ul, c.up), cf = cross(cl, c.up);
  // (a hand on each side of the crown, its fingers over the points and down his brow)
  const on = (k: number): V3 => at3(at3(c.c, cl, 7.6 * k, c.up, 5.6), cf, -1.4);
  const h = hushOf({ seat, yaw, lean: p.hb, side: p.hs, turn: p.hh, up: p.hu, roll: p.hr, handL: null, handR: null, aL: [p.aLx, p.aLy, p.aLz], aR: [p.aRx, p.aRy, p.aRz], claw: p.claw, hangs: 0 });
  const S = norm(sub(h.nape, h.seat)), F = cross(h.left, S);
  const place = (L: boolean): void => {
    const k = L ? 1 : -1, w = clamp(L ? p.cL : p.cR), sh = at3(h.chest, h.left, 7.6 * k, S, 3), to = lerp3(L ? h.handL : h.handR, on(k), w);
    const r = reach(sh, to, HU.arm[0], HU.arm[1], norm(at3(mul(h.left, k), [0, 0, 1], 0.4, F, -0.2)));
    const fing = norm(lerp3(norm(sub(r.end, r.mid)), norm(at3(mul(c.up, -0.8), cl, -0.35 * k, cf, 0.75)), w));
    if (L) { h.elL = r.mid; h.handL = r.end; h.fingL = fing; } else { h.elR = r.mid; h.handR = r.end; h.fingR = fing; }
  };
  place(true); place(false);
  // (its legs: over the shoulders, down before them)
  for (const L of [true, false]) {
    const k = L ? 1 : -1, hip = at3(h.seat, h.left, 4.2 * k), kn = at3(at3(s.neck, ul, 14 * k), uf, 9, up, 14), ft = at3(at3(s.neck, ul, 12.5 * k, uf, 21), uu, -11);
    const a = reach(hip, kn, HU.leg[0] * 0.5, HU.leg[0] * 0.5, up).end, d = reach(a, ft, HU.leg[1] * 0.5, HU.leg[1] * 0.5, uf).end;
    if (L) { h.kneeL = a; h.footL = d; } else { h.kneeR = a; h.footR = d; }
  }
  return h;
}
export const mapHush = (h: HushPose, fn: (p: V3) => V3): HushPose => ({ ...h, seat: fn(h.seat), chest: fn(h.chest), nape: fn(h.nape), head: fn(h.head), handL: fn(h.handL), handR: fn(h.handR), elL: fn(h.elL), elR: fn(h.elR), footL: fn(h.footL), footR: fn(h.footR), kneeL: fn(h.kneeL), kneeR: fn(h.kneeR) });
export const moved = (h: HushPose, by: V3): HushPose => mapHush(h, (p) => add(p, by));
export function mixHush(a: HushPose, b: HushPose, k: number): HushPose {
  const out = { ...a } as unknown as Record<string, unknown>, B2 = b as unknown as Record<string, unknown>;
  for (const [n, v] of Object.entries(a)) {
    if (typeof v === 'number') out[n] = mixn(v, B2[n] as number, k);
    else if (n === 'face') { const x = norm(lerp3(a.face[0], b.face[0], k), a.face[0]), z = sq(lerp3(a.face[2], b.face[2], k), x); out[n] = [x, cross(z, x), z]; }
    else out[n] = lerp3(v as V3, B2[n] as V3, k);
  }
  for (const n of ['left', 'fingL', 'fingR']) out[n] = norm(out[n] as V3, [0, 1, 0]);
  return out as unknown as HushPose;
}

/** THE HUSH ALONE at his side: it hangs in the air, its legs run out into fog. What it does: a pose at a moment, as his. */
interface Free { z: number; x: number; lean: number; side: number; yaw: number; turn: number; up: number; roll: number; lx: number; ly: number; lz: number; rx: number; ry: number; rz: number; claw: number; gone: number }
const FREE: Free = { z: 90, x: 0, lean: 12, side: 0, yaw: 0, turn: 0, up: -6, roll: 0, lx: 9, ly: 17, lz: -47, rx: 9, ry: -17, rz: -47, claw: 0.35, gone: 0 };
function free(q: Free): HushPose {
  const h = hushOf({ seat: [q.x, 0, q.z], yaw: q.yaw, lean: q.lean, side: q.side, turn: q.turn, up: q.up, roll: q.roll, handL: null, handR: null, aL: [q.lx, q.ly, q.lz], aR: [q.rx, q.ry, q.rz], claw: q.claw, hangs: 1 });
  const F: V3 = [Math.cos(q.yaw * D), Math.sin(q.yaw * D), 0], Lf: V3 = [-F[1], F[0], 0];
  h.kneeL = at3(at3(h.seat, Lf, 5.5, F, 6), [0, 0, 1], -22); h.kneeR = at3(at3(h.seat, Lf, -4.5, F, 1), [0, 0, 1], -22);
  h.footL = at3(at3(h.kneeL, F, -9), [0, 0, 1], -23); h.footR = at3(at3(h.kneeR, F, -12), [0, 0, 1], -21); h.breath = q.gone;
  return h;
}
const keyed = (list: readonly (readonly [number, Partial<Free>, Ease?])[]) => (t: number): Free => {
  const out = { ...FREE } as unknown as Record<string, number>;
  for (const k of Object.keys(FREE)) {
    let v0 = (FREE as unknown as Record<string, number>)[k], t0 = 0, v = v0;
    for (const [t1, p, e] of list) {
      const v1 = (p as Record<string, number>)[k] ?? v0;
      if (t <= t1) { v = v0 + (v1 - v0) * EASE[e ?? 'io'](clamp((t - t0) / Math.max(1e-6, t1 - t0))); break; }
      v0 = v1; t0 = t1; v = v1;
    }
    out[k] = v;
  }
  return out as unknown as Free;
};
export interface HushMove { long: number; fps: number; n: number; loop?: boolean; pose: (t: number) => Free; slow?: KaMove['slow'] }
const hTau = Math.PI * 2;
export const HU_MOVES: Readonly<Record<string, HushMove>> = {
  idle: { long: 3.6, fps: 10, n: 36, loop: true, pose: (t) => { const a = (t / 3.6) * hTau; return { ...FREE, z: FREE.z + 2.4 * Math.sin(a * 2), lean: FREE.lean + 4 * Math.sin(a * 2 + 0.7), side: 6 * Math.sin(a), turn: 16 * Math.sin(a + 0.4), roll: 16 * Math.sin(a * 2 + 0.3), up: FREE.up + 5 * Math.sin(a * 2), lx: FREE.lx + 4 * Math.sin(a + 1), rx: FREE.rx + 4 * Math.sin(a + 2.6), lz: FREE.lz + 2 * Math.sin(a * 2 + 1), rz: FREE.rz + 2 * Math.sin(a * 2 + 2) }; } },
  // (its arms hauled back, held; flung; then the game shoots them out: gk_anew_marks.gd)
  attack: { long: 1.7, fps: 30, n: 52, slow: [[0, 0.56], [0.8, 1.7]], pose: keyed([[0.3, { x: -12, z: 96, lean: -30, up: 14, lx: -30, ly: 20, lz: 6, rx: -30, ry: -20, rz: 6, claw: 0.8 }], [0.6, { x: -15, lean: -32 }, 'lin'], [0.667, { x: 10, z: 82, lean: 62, up: 6, lx: 48, ly: 7, lz: -2, rx: 48, ry: -7, rz: -2, claw: 0 }, 'lin'], [1.1, { x: 13, lean: 68 }], [1.45, { x: -8, lean: -4, lx: 26, rx: 26, claw: 1 }], [1.7, {}]]) },
  fog: { long: 1.6, fps: 30, n: 49, slow: [[0, 0.76], [1.0, 1.6]], pose: keyed([[0.4, { x: -7, z: 98, lean: -30, up: 40, lx: -4, ly: 40, lz: 10, rx: -4, ry: -40, rz: 10, claw: 0 }], [0.8, { x: -9, z: 101, lean: -36 }, 'lin'], [0.867, { x: 8, z: 82, lean: 58, up: -10, lx: 26, ly: 30, lz: -30, rx: 26, ry: -30, rz: -30 }, 'lin'], [1.15, { z: 78, lean: 66 }, 'out'], [1.6, {}]]) },
  // (wrapped round him: painted over him from his stand)
  wrap: { long: 1.8, fps: 10, n: 18, loop: true, pose: (t) => ({ ...FREE, z: FREE.z + 0 * t }) },
  die: { long: 2.9, fps: 20, n: 58, pose: keyed([[0.5, { z: 104, lean: -26, up: 10, lx: 4, ly: 26, lz: 40, rx: 4, ry: -26, rz: 40, claw: 0, gone: 0.06 }], [1.3, { z: 100, lean: 8, up: 0, lx: 14, ly: 22, lz: 4, rx: 14, ry: -22, rz: 4 }], [2.8, { z: 96, gone: 1 }, 'lin']]) },
};
export const HU_LISTS = ['idle', 'attack', 'fog', 'wrap', 'die'] as const;
export const freeHush = (t: number): HushPose => free(HU_MOVES.idle.pose(t));
export function hushFrame(list: string, i: number): { h: HushPose; t: number } {
  const m = HU_MOVES[list], t = i / m.fps;
  if (list === 'wrap') {
    // (its chest on his back, its arms round his breast and across, its head over his crown, its legs round his waist)
    const g = stoodAt(idle, 0), h = rider(g), [uf, ul, uu] = g.s.upper, w = Math.sin((t / 1.8) * hTau), c = lerp3(g.s.ribs, g.s.neck, 0.5);
    const hug = moved(h, [2, 0, -5 + w]);
    const set = (k: number): { el: V3; hd: V3 } => ({ el: at3(at3(c, ul, 27 * k, uf, 9), uu, 4 + w), hd: at3(at3(c, ul, -9 * k, uf, 25), uu, -4 * k + w) });
    const L = set(1), Rr = set(-1), leg = (k: number): { kn: V3; ft: V3 } => ({ kn: at3(at3(g.s.waist, g.s.hips[1], 24 * k, g.s.hips[0], 5), [0, 0, 1], 6), ft: at3(at3(g.s.pelvis, g.s.hips[1], -4 * k, g.s.hips[0], 21), [0, 0, 1], -4 * k) });
    const a = leg(1), b = leg(-1);
    return { h: { ...hug, elL: L.el, handL: L.hd, elR: Rr.el, handR: Rr.hd, fingL: norm([0.2, -1, -0.2]), fingR: norm([0.2, 1, -0.2]), kneeL: a.kn, footL: a.ft, kneeR: b.kn, footR: b.ft, claw: 0.5 }, t };
  }
  const h = free(m.pose(t)), v = m.loop ? [0, 0, 0] as V3 : (() => { const a = free(m.pose(Math.max(0, t - 0.08))).chest; return mul(sub(h.chest, a), -0.7); })();
  return { h: { ...h, drag: v }, t };
}

// --- WHAT HANGS ON HIM ----------------------------------------------------------------------------------------------------------------------------------------------------------------
const LINKS = 13, LINK = [0, 15, 15, 15, 15, 14, 13, 12, 12, 12, 12, 11, 10];
const HANGS = new Map<string, Hang[]>();
/** The mantle and the rest through all of a move, a picture at a time. */
export function hangsOf(m: KaMove, at0?: (t: number) => Stood, key = '', ground: (x: number) => number = () => 0): Hang[] {
  const id = key || String(Object.values(KA_MOVES).indexOf(m)), have = HANGS.get(id);
  if (have) return have;
  const dt = 1 / 120, out: Hang[] = [], lead = m.loop ? m.long * 2 : 1.2, memo = new Map<number, Stood>();
  const at = (t: number): Stood => {
    const u = m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long), k = Math.round(u * 60);
    let g = memo.get(k);
    if (!g) memo.set(k, (g = at0 ? at0(k / 60) : tipAt(m, k / 60)));
    return g;
  };
  interface Now { neck: V3; uf: V3; ul: V3; uu: V3; pel: V3; g: Stood }
  const now = (t: number): Now => {
    const a = Math.floor(t * 60) / 60, k = (t - a) * 60, g = at(a), h = at(a + 1 / 60);
    return { neck: lerp3(g.s.neck, h.s.neck, k), uf: norm(lerp3(g.s.upper[0], h.s.upper[0], k)), ul: norm(lerp3(g.s.upper[1], h.s.upper[1], k)), uu: norm(lerp3(g.s.upper[2], h.s.upper[2], k)), pel: lerp3(g.s.pelvis, h.s.pelvis, k), g: k < 0.5 ? g : h };
  };
  let X = 0, next = 0;
  /** Where its two fastened rings are: behind his neck, and over the hump. */
  const root = (n: Now): [V3, V3] => {
    const b = norm([-n.uf[0], -n.uf[1], 0], [-1, 0, 0]);
    return [at3(at3(n.neck, b, 6), [0, 0, 1], 6), at3(at3(n.neck, n.uf, -23.5), n.uu, -5)];
  };
  const n0 = now(m.loop ? 0 : 0), r0 = root(n0);
  let P: V3[] = [r0[0], r0[1]];
  for (let i = 2; i < LINKS; i++) { const p = P[i - 1], z = p[2] - LINK[i]; P.push(z > 1.5 ? [Math.min(p[0] - 1, n0.pel[0] - 18), p[1], z] : [p[0] - LINK[i] * 0.95, p[1], 1.5]); }
  let V: V3[] = P.map(() => [0, 0, 0] as V3), side: V3[] = P.map(() => n0.ul);
  let dr: V3 = [0, 0, 0], dv: V3 = [0, 0, 0], kn = 0, kv = 0, nk = n0.neck, nv0: V3 = [0, 0, 0];
  const steps = Math.round((lead + m.long) / dt) + 2;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, u = m.loop ? t + lead * 0 : Math.max(0, t), q = now(u), go = m.go ? m.go(m.loop ? t : Math.max(0, t)) : 0;
    X += go * dt;
    const off: V3 = [X, 0, 0], [a, b] = root(q);
    const N: V3[] = P.map((p, i) => {
      if (i === 0) return add(a, off);
      if (i === 1) return add(b, off);
      const low = p[2] < 2.5, dg = low ? 7 : 3.2;
      V[i] = [V[i][0] * (1 - dg * dt), V[i][1] * (1 - dg * dt), V[i][2] * (1 - 3 * dt) - 980 * dt];
      return add(p, mul(V[i], dt));
    });
    for (let it = 0; it < 14; it++) for (let i = 2; i < LINKS; i++) {
      // (a link too long draws both its ends together, the upper one less: it carries what hangs under it)
      const d = sub(N[i], N[i - 1]), L = len(d) || 1;
      if (L > LINK[i]) { const e = mul(d, (L - LINK[i]) / L), k = i === 2 ? 1 : 0.62; N[i] = sub(N[i], mul(e, k)); if (i > 2) N[i - 1] = add(N[i - 1], mul(e, 1 - k)); }
      // (out of his back, his hips, his legs)
      const z = N[i][2], s = q.g.s, bf: V3 = norm([-q.uf[0], -q.uf[1], 0], [-1, 0, 0]);
      const lie = q.uu[2] < 0.25;
      if (!lie) {
        const c = z > s.pelvis[2] ? lerp3(s.pelvis, s.neck, clamp((z - s.pelvis[2]) / Math.max(1, s.neck[2] - s.pelvis[2]))) : (() => { const l = legAt(s, 'L', z), r = legAt(s, 'R', z); return dot(l, bf) > dot(r, bf) ? l : r; })();
        const need = z > s.pelvis[2] - 6 ? 24 : z > 16 ? 16 : 9, have2 = dot(sub(N[i], add(c, off)), bf);
        if (have2 < need) { const by = (need - have2) * 0.12 * ramp(q.uu[2], 0.2, 0.55); N[i] = at3(N[i], bf, by); P[i] = at3(P[i], bf, by * 0.92); }
      } else {
        // (he lies: it lies on him)
        // (on his side: it falls over him from behind, across his hip and his knees)
        const aside = clamp((Math.abs(q.uf[1]) - 0.45) / 0.3);
        if (aside > 0 && i > 2) { const y = mixn(N[i][1], q.pel[1] - (i > 5 ? 14 : 5), 0.07 * aside); N[i] = [N[i][0], y, N[i][2]]; }
        const over = clamp(1 - Math.abs(N[i][1] - q.pel[1]) / 40), px = N[i][0] - X, on = aside > 0 ? mixn(11, px > s.pelvis[0] + 14 ? 37 : px > s.pelvis[0] - 12 ? 45 : px > s.pelvis[0] - 32 ? 42 : px > s.pelvis[0] - 50 ? 31 : 2, aside) : px > s.pelvis[0] - 60 && px < s.neck[0] + 10 ? (px > s.pelvis[0] - 8 ? 17 : 11) : 1.5;
        if (aside > 0 && i > 2 && N[i][2] > on) N[i] = [N[i][0], N[i][1], mixn(N[i][2], on, 0.04 * aside)];
        if (N[i][2] < on * over) N[i] = [N[i][0], N[i][1], on * over];
        // (and back along him, never over his head)
        const bx = N[i - 1][0] - LINK[i] * 0.55;
        if (N[i][0] > bx) N[i] = [mixn(N[i][0], bx, 0.5), N[i][1], N[i][2]];
      }
      // (it is heavy: nothing of it goes higher than what it hangs from; only in the charge does it lie out level on the air)
      const top = N[i - 1][2] + (go > 100 ? 1 - i * 0.2 : -LINK[i] * (i < 5 ? 0.42 : 0.16));
      if (N[i][2] > top && top > 1.5 && !(lie && Math.abs(q.uf[1]) > 0.5)) N[i] = [N[i][0], N[i][1], mixn(N[i][2], top, 0.6)];
      const fl = 1.5 + ground(N[i][0] - X);
      if (N[i][2] < fl) N[i] = [N[i][0], N[i][1], fl];
    }
    V = N.map((p, i) => mul(sub(p, P[i]), 1 / dt)).map((v) => { const l = len(v), most = go > 100 ? 900 : 420; return l > most ? mul(v, most / l) : v; });
    P = N;
    // (across: each ring after the one above it)
    side = side.map((l, i) => { if (i < 2) return norm([q.ul[0], q.ul[1], q.ul[2] * 0.6]); const w = side[i - 1], k = 1 - Math.exp(-dt * (P[i][2] < 3 ? 3.5 : 9)); return norm([mixn(l[0], w[0], k), mixn(l[1], w[1], k), 0], [0, 1, 0]); });
    const nv = add(mul(sub(q.neck, nk), 1 / dt), [go, 0, 0]);
    nk = q.neck;
    dv = add(dv, mul(add(add(mul(nv, -0.05 * 200), mul(dr, -200)), mul(dv, -15)), dt));
    dr = add(dr, mul(dv, dt));
    const acc = sub(nv, nv0);
    nv0 = nv;
    kv += (-150 * kn - 7 * kv) * dt - clamp(acc[2] * 1.1 + acc[1] * 0.8 + acc[0] * 0.5, -60, 60);
    kn = clamp(kn + kv * dt, -16, 46);
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) {
      const l = len(dr);
      out.push({ c: P.map((p) => sub(p, off)), l: side.map((v) => v), drag: l > 15 ? mul(dr, 15 / l) : dr, knock: kn });
      next++;
    }
  }
  while (out.length < m.n) out.push(out[out.length - 1]);
  HANGS.set(id, out);
  return out;
}
/** Which picture stands for picture `i` (in a move's slow stretches one for several). */
export function shownAs(m: { fps: number; n: number; slow?: Slow }, i: number): number {
  if (i === m.n - 1) return i;
  for (const [a, b, every] of m.slow ?? []) {
    const i0 = Math.ceil(a * m.fps - 1e-6), i1 = Math.floor(b * m.fps + 1e-6), k = every ?? 2;
    // (where two stretches meet: the picture that stands for the one that stands for it)
    if (i >= i0 && i <= i1) { const j = i0 + Math.floor((i - i0) / k) * k; return j === i ? i : shownAs(m, j); }
  }
  return i;
}
/** Picture `i` of a move; `rides`: the Hush on his back. */
export function frameOf(m: KaMove, i: number, rides = true): KaFrame {
  const t = i / m.fps, g = stoodAt(m, t), hang = hangsOf(m)[i];
  let hush: HushPose | null = null;
  if (rides) { hush = { ...rider(g), drag: hang.drag }; if (m.hush) hush = m.hush(t, hush, g.s); }
  return { s: g.s, x: g.x, head: g.head, hang, hush, t };
}
void dot;
