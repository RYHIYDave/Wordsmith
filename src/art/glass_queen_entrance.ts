// THE QUEEN OF THE HIGH CITY'S ENTRANCE (floor 18): SHE IS BEHIND YOU, BUT ONLY IN THE GLASS. Her poses for it, on her own bones and in her
// own clothes (art/queen.ts), and the glasses of her hall as the scene has them (art/queen_fx.ts paints them for her fight). Baked by
// tools/bake_gqueen_entrance.ts, played by godot/scripts/boss_cines/gqueen.gd. Nothing of the game imports this file; her fight's
// pictures are not touched by it.
//   HER GLASS stands across the figure's own x = 0, facing +x: what is in it is at x < 0, a mirror's image of the hall before it.
//   `shoulder`  in the glass, behind his reflection: her long hand on his shoulder, her face to us
//   `through`   half out: her face, a hand on each side of the frame, the glass giving round her like cold water
//   `full`      before her glass, drawn up to her full height, her mantle thrown wide, the glass come out with her in a great fan of splinters
import type { Px } from '../engine/px';
import { Px as Pix } from '../engine/px';
import { hash } from './kit';
import { momentOf, paintBits } from './new_mobs3';
import type { Bit, Mob } from './new_mobs3';
import { QN_GLASS, QN_GOWN, QN_MIRROR, QN_SILVER, QUEEN_REST, queenPainter } from './queen';
import { QUEEN } from './queen_moves';
import { HALL_GLASS, TALK_GLASS, hallMirrorPainted, talkingMirrorPainted } from './queen_fx';
import { stage } from './skin';
import type { Sheet, Stage } from './skin';
import { GRID, add, dot, lerp3, mul, norm } from './skeleton';
import type { Bones, V3 } from './skeleton';

type P = Partial<Bones>;
const R = QUEEN_REST;
export const GQ_CANVAS = { w: 340, h: 300, ax: 170, ay: 236 } as const;
/** His reflection's near shoulder from where she stands behind him (her own lengths): what her right hand lies on. */
export const SHOULDER_AT: V3 = [18, -13, 49];

/** Both hands at points on the floor's axes (forward, to her left, up). */
const at = (l: V3, r: V3, le: number, re: number): P => ({ lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2], le, rhIn: 2, rhx: r[0], rhy: r[1], rhz: r[2], re });

/** AT HIS SHOULDER: over him, bowed a little to him from behind; her face turned from him, out at us. */
export const SHOULDER: P = { ...R, pz: 5, yaw: -14, twist: 6, pitch: 5, bend: 5, faceTurn: -44, faceUp: -3, faceTilt: 8, ...at([7, 5, 44], SHOULDER_AT, -8, 34) };
/** THROUGH THE GLASS: her face first, both hands round the frame, pulling herself out of it. */
export const THROUGH_AT = 2;
export const THROUGH: P = { ...R, px: 0, pz: 25, yaw: -10, twist: 0, pitch: 15, bend: 15, faceTurn: -34, faceUp: 0, faceTilt: 5, ...at([2, 32.5, 104], [2, -32.5, 90], 50, 60), lfx: -9, rfx: -11 };
/** HER FULL HEIGHT: turned square to us, her arms thrown out and down, her mantle spread from them. */
export const FULL_YAW = -45;
export const FULL: P = { ...R, pz: 13, yaw: FULL_YAW, pitch: -5, bend: -7, faceTurn: FULL_YAW + 14, faceUp: -9, faceTilt: -4 };

export type QueenPose = 'shoulder' | 'through' | 'full';
const NAMES: Record<QueenPose, P> = { shoulder: SHOULDER, through: THROUGH, full: FULL };

const LINED = ['#2a2638', '#4a4462', '#77709a', '#aaa3c8', '#d6d0ec'] as const;
const turnOf = (deg: number): { f: V3; l: V3 } => {
  const a = (deg * Math.PI) / 180;
  return { f: [Math.cos(a), Math.sin(a), 0], l: [-Math.sin(a), Math.cos(a), 0] };
};
const HANDS_OUT = { out: 27, up: 47 };

/** HER MANTLE THROWN WIDE from her arms to the floor, its pale lining to us; and the fan of splinters the glass has come out with her as. */
function great(bits: Bit[], open: number): void {
  const { f, l } = turnOf(FULL_YAW);
  const HX = 12 + (HANDS_OUT.out + 3) * open;
  const top = 76;
  const zh = HANDS_OUT.up + 2;
  const wide = HX + 20 * open;
  const c: V3 = add(mul(f, -5), [0, 0, top / 2]);
  const topAt = (x: number): number => {
    if (x < 8) return top;
    if (x < HX) {
      const k = (x - 8) / (HX - 8);
      return top + (zh - top) * k - 5 * Math.sin(Math.PI * k);
    }
    const k = (x - HX) / (wide - HX);
    return k > 1 ? -1 : zh * (1 - k ** 1.6) + 3;
  };
  const skin = (a: number, b: number, _front: boolean, tone: number): string | null => {
    const x = Math.abs(a);
    const z = b + top / 2;
    const hi = topAt(x);
    const lo = 1.2 + 1.2 * Math.sin(a * 0.42);
    if (z > hi || z < lo || x > wide) return null;
    const d = Math.min(hi - z, (wide - x) * 0.9 + (z < 8 ? 0 : 2), z - lo);
    if (d < 1.3) return QN_SILVER[4];
    if (d < 4.2) return QN_GOWN[d < 2.4 ? 3 : 2];
    // (its folds hang from her hand and her shoulder and open to the floor)
    const from = x > HX * 0.55 ? [HX, zh + 12] : [6, top + 14];
    const ang = Math.atan2(x - from[0], from[1] - z);
    const fold = Math.sin(ang * 21 + (a > 0 ? 0.6 : 0));
    let k = fold > 0.45 ? 3 : fold > -0.35 ? 2 : 1;
    if (fold > 0.86) k = 4;
    if (x < 16) k = Math.max(0, k - 2);
    return LINED[Math.max(0, Math.min(4, k + (tone > 3 ? 1 : 0)))];
  };
  bits.push({ part: 'wide', piece: 'mantle', shape: { k: 'panel', c, u: mul(l, wide + 1), v: [0, 0, top / 2 + 1], skin } });
  // THE FAN: long and short by turns, none of them even
  const mid: V3 = add(mul(f, -9), [0, 0, 70]);
  const N = 25;
  for (let i = 0; i < N; i++) {
    const s = i / (N - 1) - 0.5;
    const deg = s * 232 + (hash(i, 1, 7911) - 0.5) * 5;
    const a = (deg * Math.PI) / 180;
    const way: V3 = add(mul(l, Math.sin(a)), [0, 0, Math.cos(a)]);
    const long = (i % 2 ? 40 : 60) * (0.82 + 0.3 * hash(i, 2, 7911)) * (1 - 0.32 * Math.abs(s * 2) ** 2) * open;
    const from = add(mid, mul(way, 11));
    const to = add(mid, mul(way, 11 + long));
    const knee = lerp3(from, to, 0.3);
    const w = i % 2 ? 1.9 : 2.9;
    bits.push({ part: `fan${i % 2}`, piece: 'splinter', shape: { k: 'rod', a: from, b: knee, ra: w * 0.5, rb: w, ramp: QN_GLASS } });
    bits.push({ part: `fan${i % 2}`, piece: 'splinter', shape: { k: 'rod', a: knee, b: to, ra: w, rb: 0.15, ramp: QN_GLASS } });
  }
}

export interface Painted {
  px: Px;
  /** Only what lies over another figure (her hand on his shoulder). */
  over?: Px;
}

/** What of a frame is kept: every point of it (its place in her own lengths, its part), asked before the parts are put together. */
type Keep = (p: V3, part: string) => boolean;

function paintOne(pose: QueenPose, keep: Keep | null, rim: string | null, touched?: V3[]): Px {
  const can = GQ_CANVAS;
  const q = { ...NAMES[pose] };
  if (pose === 'full') {
    const { f, l } = turnOf(FULL_YAW);
    const h = (sd: number): V3 => add(add(mul(f, 5), mul(l, sd * HANDS_OUT.out)), [0, 0, HANDS_OUT.up]);
    Object.assign(q, at(h(1), h(-1), 14, 14));
  }
  const mob: Mob = { ...QUEEN, more: { scene: { name: 'scene', rest: R, motion: { keys: [{ at: 0, pose: q }, { at: 1, pose: q }] } } } } as Mob;
  const m = momentOf(mob, (mob.more as Record<string, never>).scene, 0.5);
  const st: Stage = stage('front', can.ax, can.ay, can);
  let bits = queenPainter({}).bits(st, m);
  if (pose !== 'full') bits = bits.filter((b) => !/^comb/.test(b.piece));
  if (pose === 'full') {
    bits = bits.filter((b) => b.piece !== 'mantle');
    great(bits, 1);
  }
  const made: [string, Sheet][] = [];
  const make = st.part;
  const names: string[] = [];
  for (const b of bits) if (!['dot', 'mote', 'glow', 'teeth'].includes(b.shape.k) && !names.includes(b.part)) names.push(b.part);
  st.part = (w) => {
    const s = make(w);
    made.push([names[made.length] ?? '', s]);
    return s;
  };
  paintBits(st, bits, m.s.pelvis);
  if (keep) {
    const [r0, r1, r2] = st.back;
    for (const [part, s] of made) {
      for (let y = 0; y < can.h; y++) {
        for (let x = 0; x < can.w; x++) {
          if (!s.has(x, y)) continue;
          const v: V3 = [x + 0.5 - can.ax, y + 0.5 - can.ay, s.nearAt(x, y)];
          const p: V3 = [dot(r0, v), dot(r1, v), dot(r2, v)];
          if (touched && Math.abs(p[0]) < 1.6) touched.push(p);
          if (!keep(p, part)) {
            s.erase(x, y);
            s.z[y * can.w + x] = NaN;
          }
        }
      }
    }
  }
  return st.whole(rim);
}

const RIM = '#ff5a96';
/** What her glass gives her edge as she comes out of it: its own cold light. */
const COLD = '#e6e2ff';

/** In the glass, her hand on his shoulder: she, and (over him) that hand and its forearm. */
export function shoulderPainted(): Painted {
  const hand = (_p: V3, part: string): boolean => part === 'handR' || part === 'foreR';
  return { px: paintOne('shoulder', null, RIM), over: paintOne('shoulder', hand, RIM) };
}
/** Half through: what is out of the glass; what is in it yet; where on the glass (across, up) she comes through it. */
export function throughPainted(): { out: Px; into: Px; line: [number, number][] } {
  const touched: V3[] = [];
  const out = paintOne('through', (p) => p[0] > 0, RIM, touched);
  const into = paintOne('through', (p) => p[0] <= 0, null);
  return { out, into, line: touched.map((p) => [p[1], p[2]]) };
}
export function fullPainted(): Px {
  return paintOne('full', null, COLD);
}

// =============================================================================================
// THE GLASSES

const rgb = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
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

/** THE RINGS where she comes through: bright, close to her, and running out from her, thinning, as in water. */
export function rings(line: ReadonlyArray<readonly [number, number]>): Colour {
  return (a, b) => {
    let d = Infinity;
    for (const [y, z] of line) d = Math.min(d, Math.hypot(a - y, b - z));
    const w = d + 1.1 * Math.sin(a * 0.31 + b * 0.17);
    if (w < 1.5) return '#ffffff';
    if (w < 3) return QN_GLASS[2];
    if (w > 6 && w < 7.6) return '#ffffff';
    if (w > 7.6 && w < 9) return QN_GLASS[2];
    if (w > 14 && w < 15.2) return QN_GLASS[4];
    if (w > 15.2 && w < 16.4) return QN_GLASS[2];
    if (w > 24 && w < 25) return QN_GLASS[3];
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
export { norm, Pix };
