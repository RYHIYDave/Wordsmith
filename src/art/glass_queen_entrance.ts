// THE QUEEN OF THE HIGH CITY'S ENTRANCE (floor 18): SHE IS BEHIND YOU, BUT ONLY IN THE GLASS. Her move for it, on her own bones and in her own
// clothes (art/queen.ts), and the glasses of her hall as the scene has them (art/queen_fx.ts paints them for her fight). Baked by
// tools/bake_gqueen_entrance.ts, played by godot/scripts/boss_cines/gqueen.gd. Nothing of the game imports this file; her fight's pictures are
// not touched by it.
//   HER GLASS stands across the figure's own x = 0, facing +x, its foot's middle at 0, 0: what is in it is at x < 0, a mirror's image of the hall.
//   THE CLOCK is the scene's own, built on her voice (LINE: her line spoken from there):
//   LINE    she is there, behind his image, her hand on his shoulder, looking down at him
//   WALL    "on the wall": her face to us
//   ROUND   her hand off him, round him, to the glass
//   FACE    her face through it; her hands on the frame; the whole of her drawn out after them
//   GREAT   out: high over the hero, turned to him, her face to us, one hand still on the frame, the other raised over her, open
//   CRACK   she comes down on the floor, the comb brought down with her: every glass in the hall
//   LONG    her fight's own stand
import type { Px } from '../engine/px';
import { hash } from './kit';
import type { Ramp } from './kit';
import { TILE3, momentOf, paintBits, skeletonAt } from './new_mobs3';
import type { Bit, Mob } from './new_mobs3';
import { QN_GLASS, QN_MIRROR, QUEEN_BODY, QUEEN_REST, queenPainter, queenStand } from './queen';
import { QUEEN } from './queen_moves';
import { HALL_GLASS, TALK_GLASS, hallMirrorPainted, talkingMirrorPainted } from './queen_fx';
import { stage } from './skin';
import type { Ring, Sheet, Stage } from './skin';
import { GRID, add, dot, mul } from './skeleton';
import type { Bones, Skeleton, V3 } from './skeleton';

type P = Partial<Bones>;
const R = QUEEN_REST;
const B = QUEEN_BODY;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (a: number, b: number, t: number): number => {
  const k = cl01((t - a) / (b - a));
  return k * k * (3 - 2 * k);
};

export const LINE = 2.65;
export const WALL = LINE + 2.22;
export const ROUND = LINE + 3.15;
export const FACE = 6.75;
export const GREAT = 8.1;
export const CRACK = 9.05;
export const LONG = 10.0;
/** Where she stands as the fight begins: a tile before her glass. */
export const SPOT = TILE3;
/** Where he stands before it, tiles: out from it, and along it (up the screen). */
export const HIM = { out: 1.05, along: 1.12 } as const;
/** His image's place. */
export const IMAGE: V3 = [-HIM.out * TILE3, HIM.along * TILE3, 0];
/** Hers behind it, and his near shoulder. */
const BEHIND: V3 = [IMAGE[0] - 15.9, IMAGE[1] + 3.2, 0];
const SHOULDER_AT: V3 = [BEHIND[0] + 18.5, BEHIND[1] - 11, 49];
/** The frame's two posts, where her hands take them. */
const POST_FAR: V3 = [2.2, 32.4, 94];
const POST_NEAR: V3 = [2.2, -32.4, 90];

export const GQ_CANVAS = { w: 330, h: 300, ax: 150, ay: 240 } as const;

/** A point of her own (forward, left, up from the floor) where she stands, turned `yaw`. */
const own = (x: number, y: number, yaw: number, f: number, l: number, z: number): V3 => {
  const a = (yaw * Math.PI) / 180;
  return [x + Math.cos(a) * f - Math.sin(a) * l, y + Math.sin(a) * f + Math.cos(a) * l, z];
};
const hands = (l: V3, r: V3, le: number, re: number): P => ({ lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2], le, rhIn: 2, rhx: r[0], rhy: r[1], rhz: r[2], re });

const KEYS: [number, P][] = (() => {
  const st = skeletonAt(QUEEN, 'stand', 0);
  const S0 = { ...R, ...(queenStand().keys[0].pose as P) };
  const last: P = { ...S0, px: (S0.px as number) + SPOT, ...hands(add(st.handL, [SPOT, 0, 0]), add(st.handR, [SPOT, 0, 0]), S0.le as number, S0.re as number) };
  const [bx, by] = BEHIND;
  const at: P = { px: bx, py: by, pz: 5, yaw: -14, twist: 6, pitch: 5, bend: 5, ...hands([bx + 7, by + 6, 44], SHOULDER_AT, -8, 34) };
  const him: P = { ...at, faceTurn: 4, faceUp: -26, faceTilt: 10 };
  const us: P = { ...at, faceTurn: -46, faceUp: -3, faceTilt: 7 };
  const low = (x: number, y: number, yaw: number): P => hands(own(x, y, yaw, 7, 9, 44), own(x, y, yaw, 6, -10, 42), -10, 10);
  const great: P = { px: 10, py: 1.5, pz: 37, yaw: 6, twist: -10, pitch: -4, bend: -7, faceTurn: -36, faceUp: 24, faceTilt: 4, ...hands([2.4, 32.4, 104], [3, -3, 116], 30, 76) };
  return [
    [LINE, him],
    [WALL - 0.03, { ...him, pz: 5.6 }],
    [WALL + 0.36, us],
    [ROUND - 0.05, { ...us, pz: 5.4 }],
    [ROUND + 0.4, { px: bx + 14, py: 25, pz: 6, yaw: -46, pitch: 4, bend: 2, faceTurn: -40, faceUp: 0, faceTilt: 2, ...low(bx + 14, 25, -46) }],
    [FACE - 0.18, { px: -19, py: 2, pz: 12, yaw: -6, pitch: 10, bend: 8, faceTurn: -34, faceUp: 0, faceTilt: 3, ...hands([-5, 24, 78], [-5, -24, 70], 20, 20) }],
    [FACE + 0.16, { px: -8, py: 0, pz: 20, yaw: -8, pitch: 15, bend: 14, faceTurn: -34, faceUp: 2, faceTilt: 5, ...hands([2.2, 32.4, 86], [2.2, -32.4, 85], 40, 50) }],
    [FACE + 0.6, { px: 0, py: 1, pz: 29, yaw: -8, pitch: 14, bend: 14, faceTurn: -30, faceUp: 2, faceTilt: 5, ...hands(POST_FAR, POST_NEAR, 46, 56) }],
    [GREAT - 0.36, { px: 6, py: 2, pz: 32, yaw: 2, twist: -4, pitch: 5, bend: 4, faceTurn: -8, faceUp: -6, faceTilt: 4, ...hands([2.4, 32.4, 100], [13, -16, 92], 34, 40) }],
    [GREAT + 0.1, great],
    [CRACK - 0.2, { ...great, px: 10.5, pz: 38.5, faceUp: 22, ...hands([2.4, 32.4, 105], [4, -15, 126], 30, 60) }],
    [CRACK - 0.07, { ...great, px: 22, pz: 30, pitch: 2, bend: 0, ...hands([9, 24, 96], [22, -14, 108], 30, 60) }],
    [CRACK, { px: 31, py: 0, pz: -5, yaw: 12, twist: 12, pitch: 11, bend: 12, faceTurn: 10, faceUp: -8, faceTilt: 2, ...hands([16, 21, 42], [55, -9, 40], -30, 10) }],
    [CRACK + 0.14, { px: 32, py: 0, pz: -6, yaw: 12, twist: 14, pitch: 12, bend: 13, faceTurn: 10, faceUp: -6, faceTilt: 2, ...hands([14, 21, 40], [54, -11, 35], -30, 10) }],
    [CRACK + 0.55, { ...last, pz: 1, pitch: 3, bend: 2, faceTurn: 2, ...hands([SPOT + 6, 6, 44], [SPOT + 13, -13, 38], -14, 10) }],
    [LONG, last],
  ];
})();

/** A smooth curve through keyed values, never past a key; the blow (CRACK) straight. */
function track(keys: ReadonlyArray<readonly [number, number]>): (t: number) => number {
  const n = keys.length;
  const d = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0]));
  const m = keys.map((_, i) => {
    if (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0) return 0;
    const w1 = 2 * (keys[i + 1][0] - keys[i][0]) + (keys[i][0] - keys[i - 1][0]);
    const w2 = keys[i + 1][0] - keys[i][0] + 2 * (keys[i][0] - keys[i - 1][0]);
    return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  });
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0];
    const u = (t - keys[i][0]) / h;
    return (2 * u ** 3 - 3 * u ** 2 + 1) * keys[i][1] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * keys[i + 1][1] + (u ** 3 - u ** 2) * h * m[i + 1];
  };
}
const FULL = KEYS.map(([t, p]) => [t, { ...R, ...p } as unknown as Record<string, number>] as const);
const TRACKS = Object.keys(FULL[0][1]).filter((k) => typeof FULL[0][1][k] === 'number' && k !== 'lhIn' && k !== 'rhIn').map((k) => [k, track(FULL.map(([t, p]) => [t, p[k]]))] as const);
/** Her bones at a moment: her feet under her, on the floor however high she is drawn up (her gown falls to it). */
export function poseAt(t: number): Bones {
  const o: Record<string, number> = { lhIn: 2, rhIn: 2 };
  for (const [k, f] of TRACKS) o[k] = f(t);
  const c = Math.cos((o.yaw * Math.PI) / 180);
  const sn = Math.sin((o.yaw * Math.PI) / 180);
  for (const [side, sg] of [['l', 1], ['r', -1]] as const) {
    const x0 = o[`${side}fx`];
    const y0 = o[`${side}fy`] + sg * B.stance;
    o[`${side}fx`] = c * x0 - sn * y0 + o.px;
    o[`${side}fy`] = sn * x0 + c * y0 - sg * B.stance + o.py;
    o[`${side}ft`] += o.yaw;
  }
  return o as unknown as Bones;
}

/** How far her mantle is thrown open by her coming: up as she steps out, up again over her as she drops, down round her as she stands. */
const flung = (t: number): number => sm(GREAT - 0.4, GREAT + 0.14, t) * (1 - sm(CRACK + 0.12, CRACK + 0.62, t));
/** The foot of the frame: what of her hangs over it lies over it. */
const SILL = 11.5;
const drape = (p: V3): V3 => {
  const d = Math.abs(p[0] - 1) / 9;
  return d >= 1 ? p : [p[0], p[1], Math.max(p[2], SILL * (1 - d * d))];
};
/** What she wears, hung as this frame has it: over the foot of the frame, and, once she is out, before the frame and not through it. */
function worn(b: Bit, t: number): Bit {
  const sh = b.shape;
  if (sh.k !== 'cloth' || !['mantle', 'skirt', 'underskirt'].includes(b.piece) || t < FACE - 0.2) return b;
  const free = sm(GREAT - 0.5, GREAT - 0.1, t);
  // (however high she is drawn up her gown falls to the floor: let down from her knees, the hem the most)
  const zs = sh.rings.map((r) => r.c[2]);
  const hem = Math.min(...zs);
  const low = Math.max(0, hem - 1.2) * sm(FACE - 0.2, FACE + 0.2, t) * (1 - sm(CRACK + 0.3, LONG - 0.1, t));
  const span = Math.max(1, Math.max(...zs) - hem);
  const rings = sh.rings.map((r: Ring): Ring => {
    const fall = low * (1 - (r.c[2] - hem) / span) ** 1.2;
    return { ...r, c: [r.c[0], r.c[1], r.c[2] - fall], ...(r.pts ? { pts: r.pts.map((p) => drape([p[0] + (Math.max(p[0], 3 + 0.12 * p[0]) - p[0]) * free, p[1], p[2] - fall])) } : {}) };
  });
  return { ...b, shape: { ...sh, rings } };
}
const LINED = ['#14131f', '#201f31', '#323149', '#4a4a68', '#666889'];
/** HER MANTLE THROWN OPEN behind her as she steps: a wing of it to each side, the nearer the longer, its pale lining to us, its ends still in the air. */
function wings(bits: Bit[], t: number, s: Skeleton): void {
  const k = flung(t);
  if (k < 0.04) return;
  // (as she drops it is left behind her, up)
  const up = 26 * sm(CRACK - 0.12, CRACK + 0.03, t);
  const x = Math.max(3.4, s.ribs[0] - 7);
  const mid = s.ribs[1];
  const zs = s.shoulderL[2] - 3;
  for (const sd of [1, -1] as const) {
    const wide = (sd > 0 ? 50 : 62) * k;
    const high = zs + up + 4;
    const sway = 1.6 * Math.sin(t * 7 + sd);
    const skin = (a: number, b: number, _f: boolean, tone: number): string | null => {
      const u = (a + wide / 2 + 1) / wide;
      const z = b + high / 2;
      if (u < 0 || u > 1) return null;
      const top = zs * (1 - u) ** 0.62 * (1 - 0.25 * u) + 34 * u * (1 - u) + (26 + up) * u + sway * u;
      const foot = 1.2 + 21 * u ** 2.2 + up * 0.9 * u + 1.7 * Math.sin(u * 15 + t * 5);
      if (z > top || z < foot) return null;
      const d = Math.min(top - z, z - foot, (1 - u) * wide);
      if (d < 1.2) return '#a9a9c4';
      if (d < 3.6) return d < 2.2 ? '#66488e' : '#47306a';
      // (its folds run from her shoulder out to its hem)
      const ang = Math.atan2(zs + 6 - z, u * wide + 3);
      const f = Math.sin(ang * 17 + 0.8 * sd);
      const n = (f > 0.5 ? 3 : f > -0.3 ? 2 : 1) + (f > 0.88 ? 1 : 0) - (u < 0.2 ? 2 : u < 0.34 ? 1 : 0) + (tone > 3 ? 0 : 0);
      return LINED[Math.max(0, Math.min(4, n))];
    };
    bits.push({ part: `wing${sd}`, piece: 'wing', shape: { k: 'panel', c: [x, mid + sd * (wide / 2), high / 2], u: [0, sd * (wide / 2 + 1), 0], v: [0, 0, high / 2 + 1], skin } });
  }
}

/** HER RAISED HAND OPEN, its long fingers spread as far as they go, its palm to us. */
function spread(bits: Bit[], s: Skeleton, k: number): Bit[] {
  const out = bits.filter((b) => b.piece !== 'fingerR');
  const n = (v: V3): V3 => mul(v, 1 / Math.hypot(v[0], v[1], v[2]));
  const fore = n(add(s.handR, mul(s.elbowR, -1)));
  const eye: V3 = [0.61, -0.61, 0.5];
  const side = n([fore[1] * eye[2] - fore[2] * eye[1], fore[2] * eye[0] - fore[0] * eye[2], fore[0] * eye[1] - fore[1] * eye[0]]);
  for (const [deg, long] of [[-62, 4.6], [-26, 6.8], [-6, 7.6], [15, 7.2], [38, 6]] as const) {
    const a = (deg * k * Math.PI) / 180;
    const way = add(mul(fore, Math.cos(a)), mul(side, Math.sin(a)));
    const base = add(s.handR, mul(way, 1.2));
    const mid = add(base, mul(way, long * 0.55));
    out.push({ part: 'handR', piece: 'fingerR', shape: { k: 'rod', a: base, b: mid, ra: 0.75, rb: 0.62, ramp: SKIN } });
    out.push({ part: 'handR', piece: 'fingerR', shape: { k: 'rod', a: mid, b: add(mid, add(mul(way, long * 0.45), mul(eye, 0.7))), ra: 0.62, rb: 0.3, ramp: SKIN } });
  }
  return out;
}

const rgb = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/** Her skin, tone by tone, as her fight has it and as the light on her has it here. */
const SKIN: Ramp = ['#5a5060', '#867a88', '#ada2ae', '#cec4cc', '#e6dee2'];
const FAIR = ['#b094a4', '#d2b8c4', '#f0e0e4', '#fff8f6', '#ffffff'];
const PALE = new Map(SKIN.map((c, i) => [rgb(c).join(), rgb(FAIR[i])]));
/** (the last frames give her her own colours back) */
const fair = (t: number): number => 1 - sm(CRACK + 0.3, LONG - 0.1, t);

type Layer = 'under' | 'over' | 'out';
export interface Frame {
  under: Px;
  over: Px;
  out: Px;
  /** Where on the glass she comes through it (across, up). */
  line: [number, number][];
}
const RIM = '#ff5a96';

/** ONE MOMENT OF HER, in its three layers: in the glass behind his image; in the glass before it; out of the glass. */
export function framePainted(t: number): Frame {
  const can = GQ_CANVAS;
  const q = poseAt(t);
  const mob: Mob = { ...QUEEN, more: { scene: { name: 'scene', rest: R, motion: { keys: [{ at: 0, pose: q }, { at: 1, pose: q }] } } } } as Mob;
  const m = momentOf(mob, (mob.more as Record<string, never>).scene, 0.5);
  const line: [number, number][] = [];
  const paint = (layer: Layer): Px => {
    const st: Stage = stage('front', can.ax, can.ay, can);
    // (her right hand open, no comb in it, till she comes down with it)
    const open = t < CRACK - 1e-6;
    let bits = queenPainter(open ? { dropped: () => ({ at: [0, 0, 0], deg: 0, fall: 1 }) } : {}).bits(st, m);
    if (open) bits = bits.filter((b) => !/^comb/.test(b.piece));
    bits = bits.map((b) => worn(b, t));
    wings(bits, t, m.s);
    if (open && t > GREAT - 0.1) bits = spread(bits, m.s, sm(GREAT - 0.1, GREAT + 0.2, t));
    const made: Sheet[] = [];
    // (the light is on her face and her hands, not on her throat: her parts in the order they are made)
    const names = [...new Set(bits.filter((b) => !['dot', 'mote', 'glow', 'teeth'].includes(b.shape.k)).map((b) => b.part))];
    const make = st.part;
    st.part = (w) => {
      const s = make(w);
      made.push(s);
      return s;
    };
    paintBits(st, bits, m.s.pelvis);
    const [r0, r1, r2] = st.back;
    const wet: [number, number, number][] = [];
    const f = fair(t);
    for (const [n, s] of made.entries()) {
      const lit = ['head', 'handL', 'handR'].includes(names[n]);
      for (let y = 0; y < can.h; y++) for (let x = 0; x < can.w; x++) {
        if (!s.has(x, y)) continue;
        const v: V3 = [x + 0.5 - can.ax, y + 0.5 - can.ay, s.nearAt(x, y)];
        const p: V3 = [dot(r0, v), dot(r1, v), dot(r2, v)];
        if (layer === 'out' && Math.abs(p[0]) < 1.6) line.push([p[1], p[2]]);
        const is: Layer = p[0] > 0 ? 'out' : p[0] - p[1] > IMAGE[0] - IMAGE[1] + 2 ? 'over' : 'under';
        if (is !== layer) {
          s.erase(x, y);
          s.z[y * can.w + x] = NaN;
          continue;
        }
        const i = (y * can.w + x) * 4;
        const pale = f > 0 && lit ? PALE.get(`${s.d[i]},${s.d[i + 1]},${s.d[i + 2]}`) : undefined;
        if (pale) for (let c = 0; c < 3; c++) s.d[i + c] = Math.round(s.d[i + c] + (pale[c] - s.d[i + c]) * f);
        // (still wet with the glass's light where she has only just come out of it)
        if (layer === 'out' && t < GREAT && p[0] < 9) wet.push([x, y, p[0]]);
      }
      for (const [x, y, d] of wet.splice(0)) {
        const i = (y * can.w + x) * 4;
        const k = 0.8 * (1 - d / 9) * (1 - sm(GREAT - 0.4, GREAT, t));
        for (let c = 0; c < 3; c++) s.d[i + c] = Math.round(s.d[i + c] + ([214, 210, 255][c] - s.d[i + c]) * k);
      }
    }
    return st.whole(RIM);
  };
  return { under: paint('under'), over: paint('over'), out: paint('out'), line };
}

// =============================================================================================
// HER GLASS COME OUT WITH HER: splinters of it standing out past its frame, in its own plane, as she steps from it; broken as she lands

export const BURST = GREAT - 0.42;
export function burstPainted(t: number): Px {
  const can = GQ_CANVAS;
  const st = stage('front', can.ax, can.ay, can);
  const bits: Bit[] = [];
  const out = 1 - (1 - cl01((t - BURST) / 0.24)) ** 3;
  const fall = Math.max(0, t - CRACK);
  // (no two alike, none of them low: over the arch and out from its sides)
  const S: [number, number, number][] = [[-128, 52, 2.4], [-108, 78, 3.2], [-88, 50, 2.3], [-68, 92, 3.5], [-50, 60, 2.7], [-33, 40, 2.4], [56, 60, 2.6], [73, 84, 3.4], [90, 52, 2.3], [106, 80, 3.2], [126, 46, 2.3]];
  S.forEach(([deg, long, w], i) => {
    const a = (deg * Math.PI) / 180;
    const way: V3 = [0, Math.sin(a), Math.cos(a)];
    // (from the frame's own edge: its sides 32 out, its arch round at 113 up)
    const root = Math.cos(a) > 0.02 ? (() => {
      for (let r = 20; r < 90; r++) {
        const y = way[1] * r;
        const z = 84 + way[2] * r;
        if (Math.abs(y) > 32 || (z > 115 && y * y + (z - 115) ** 2 > 33 * 33)) return r;
      }
      return 60;
    })() : 33;
    const c: V3 = [1, 0, 84];
    // (none of them higher than the picture has room for, as the eye sees it)
    const room = (152 - 84 - (way[2] + GRID * 0.5 * way[1]) * root) / Math.max(1e-3, way[2] + GRID * 0.5 * way[1]);
    const L = (way[2] + GRID * 0.5 * way[1] > 0 ? Math.max(0, Math.min(long, room)) : long) * out;
    const seg = (r0: number, r1: number, w0: number, w1: number, drop: V3, part: string): void => {
      if (r1 - r0 < 0.5) return;
      bits.push({ part, piece: 'splinter', shape: { k: 'rod', a: add(add(c, mul(way, r0)), drop), b: add(add(c, mul(way, r1)), drop), ra: w0, rb: w1, ramp: QN_GLASS } });
    };
    if (fall <= 0) {
      seg(root - 4, root + L * 0.22, w * 0.55, w, [0, 0, 0], `s${i % 3}`);
      seg(root + L * 0.22, root + L, w, 0.15, [0, 0, 0], `s${i % 3}`);
      return;
    }
    // (broken in three, each piece out and down)
    for (let j = 0; j < 3; j++) {
      const v = 26 + 40 * hash(i, j, 7951);
      const z = v * 0.5 * fall - 330 * fall * fall;
      const mid = 84 + way[2] * (root + (L * (j + 0.5)) / 3);
      if (mid + z < 4 + Math.abs(way[2]) * L * 0.17 || fall > 0.62) continue;
      seg(root + (L * j) / 3 + 1, root + (L * (j + 1)) / 3 - 2, [0.15, w * 0.9, w * 0.6][j], [w * 0.85, 0.2, 0.06][j], [v * fall * 1.4, way[1] * v * fall, z], `s${i % 3}`);
    }
  });
  paintBits(st, bits, [0, 0, 60]);
  return st.whole(null);
}
/** Her fight's own stand, its first bones; and her as her fight has her. */
export const standBones = (): Skeleton => skeletonAt(QUEEN, 'stand', 0);
export { QUEEN };

// =============================================================================================
// THE GLASSES

const FOGS = ['#2c2e40', '#44465c', '#66687e', '#8c8ea2', '#b6b8c8'];
const isGlass = (() => {
  const s = new Set([...QN_MIRROR, ...FOGS].map((c) => rgb(c).join()));
  return (px: Px, i: number): boolean => px.d[i + 3] > 0 && s.has(`${px.d[i]},${px.d[i + 1]},${px.d[i + 2]}`);
})();
export type Colour = (a: number, b: number, x: number, y: number) => string | null;

/** HER GREAT GLASS (art/queen_fx.ts talkingMirrorPainted, dot for dot its frame and its place): `glass` says each point of its glass, `a` across
 * from its middle, `b` up from the floor; null there: seen through. */
export function greatGlass(glass: Colour): Px {
  const px = talkingMirrorPainted('still', 0).px;
  each(px, 95, 236, -1, (a, z, x, y, i) => {
    if (!isGlass(px, i) || Math.abs(a) > TALK_GLASS.half + 1) return;
    paint(px, i, glass(a, z, x, y));
  });
  return px;
}
/** ONE OF THE HALL'S GLASSES (art/queen_fx.ts hallMirrorPainted), its glass said the same way. */
export function hallGlass(i: number, glass: Colour): Px {
  const px = hallMirrorPainted(i).px;
  each(px, 70, 176, 1, (a, z, x, y, k) => {
    if (!isGlass(px, k) || Math.abs(a) > HALL_GLASS.half + 1) return;
    paint(px, k, glass(a, z, x, y));
  });
  return px;
}
function each(px: Px, ax: number, ay: number, way: number, fn: (a: number, z: number, x: number, y: number, i: number) => void): void {
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const a = (x + 0.5 - ax) / GRID;
    fn(a, ay - (y + 0.5) + way * GRID * 0.5 * a, x, y, (y * px.w + x) * 4);
  }
}
function paint(px: Px, i: number, c: string | null): void {
  const v = c ? rgb(c) : [0, 0, 0];
  px.d[i] = v[0];
  px.d[i + 1] = v[1];
  px.d[i + 2] = v[2];
  px.d[i + 3] = c ? 255 : 0;
}

/** THE RINGS where she comes through (`line`: where on the glass, across and up): bright, close to her, and running out from her as in water, `s` seconds on. */
export function rings(line: ReadonlyArray<readonly [number, number]>, s: number): Colour {
  return (a, b) => {
    let d = Infinity;
    for (const [y, z] of line) d = Math.min(d, Math.hypot(a - y, b - z));
    if (d > 44) return null;
    const w = d + 1.1 * Math.sin(a * 0.31 + b * 0.17 + s * 5);
    if (w < 1.5) return '#ffffff';
    if (w < 3) return QN_GLASS[2];
    const r = (((w - s * 26) % 13) + 13) % 13;
    if (r < 1.5) return w < 14 ? '#ffffff' : w < 26 ? QN_GLASS[4] : QN_GLASS[3];
    if (r < 2.8) return w < 26 ? QN_GLASS[2] : null;
    return null;
  };
}

/** A GLASS CRACKED ACROSS: struck once, a star of cracks to its edges and rings between them, each piece of it tipped its own way. */
export function crackedAt(ca: number, cb: number, seed: number, k = 1): Colour {
  const N = 9;
  const ways = Array.from({ length: N }, (_, i) => ((i + 0.75 * (hash(i, 1, seed) - 0.5)) / N) * Math.PI * 2);
  const hoops = [10, 27, 52, 84].map((r, j) => r * (0.85 + 0.3 * hash(j, 2, seed)) * k);
  return (a, b) => {
    const dx = a - ca;
    const dy = b - cb;
    const r = Math.hypot(dx, dy);
    if (r < 2.6 * k) return '#ffffff';
    let best = Infinity;
    let sec = 0;
    const th = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2);
    for (let i = 0; i < N; i++) {
      const wob = 0.1 * Math.sin(r * 0.22 + i * 2.1) * hash(i, 3, seed);
      let da = th - ways[i] - wob;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      if (Math.abs(da) * r < best) best = Math.abs(da) * r;
      if (((th - ways[i] + Math.PI * 4) % (Math.PI * 2)) < ((th - ways[sec] + Math.PI * 4) % (Math.PI * 2))) sec = i;
    }
    let hoop = 0;
    for (let j = 0; j < hoops.length; j++) {
      // (a ring of straight pieces, each between two of the star's cracks, no two at one height)
      const rr = hoops[j] * (0.86 + 0.3 * hash(sec, j + 5, seed)) * (1 + 0.1 * Math.cos((th - ways[sec]) * 3));
      if (r > rr) hoop = j + 1;
      if (Math.abs(r - rr) < 0.75 && hash(sec, j + 11, seed) > 0.35) best = Math.min(best, Math.abs(r - rr));
    }
    if (best < 0.62) return '#0b0a14';
    if (best < 1.35) return QN_GLASS[r < 26 ? 4 : 3];
    const t = Math.floor(hash(sec, hoop + 20, seed) * 4.2);
    const sheen = (a * 0.55 + b + 40 * hash(sec, hoop + 31, seed)) % 17 < 2.4 ? 1 : 0;
    return QN_MIRROR[Math.min(4, t + sheen)];
  };
}
