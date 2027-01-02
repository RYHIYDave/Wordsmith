// WHAT HE DOES ON THE RUN (1 January 2027). He shoots and reloads at nearly his full pace, whichever way he goes; on the planted feet of a stand he would slide. Whole pictures of every shot every way would hold as
// much as all his moves together, so he is painted in two halves here, and the game lays them together (godot/scripts/first/spellslinger.gd `_run_pic`):
//   LEGS  a run from the belt down, taken by how far he has gone, so that his feet grip the floor: `legs0` ahead (played backwards as he backs away), `legs1` to his left, `legs3` to his right
//   TOPS  from the belt up, turned to whom he shoots: `top_r`, `top_l` a shot of either arm, `top_both` the sixth, `top_fan` Scattershot's drumming, `top_reload` the reload
// Each is the whole man painted, and of him the parts of one half kept, with the light round them: his pelvis stands at the same place in all of them but for the bob of the run, which the game adds (`BOB`).
import { GF_CANVAS as C } from './gunslinger_bones';
import { EASY, STANCE, STRAIGHT, aimed, living } from './gunslinger_arms';
import type { Pose } from './gunslinger_arms';
import { HOLD_ON, K, along, fire, poseIn } from './gunslinger_moves';
import type { GfMove, Key } from './gunslinger_moves';
import { RUN, RUN_LONG, footAt } from './gunslinger_ways';
import type { Painted } from './gunslinger_paint';
import type { Bones } from '../skeleton';

const D = Math.PI / 180, TAU = Math.PI * 2, N = 16;
/** How his trunk is held on the run while he shoots. */
const TRUNK: Partial<Pose> = { px: 1, py: 0, pz: -3.8, yaw: 4, roll: 0, pitch: 9, bend: 5, hunch: 4, side: 0, twist: 4, faceTurn: 0, faceUp: 3, faceTilt: 2 };
const bobAt = (i: number): number => -1.9 * Math.cos(2 * ((i / N) * TAU) - 2 * 0.15 * TAU);
/** How far he is up or down at each picture of the legs, dots of the floor's own upright. */
export const BOB = Array.from({ length: N }, (_, i) => bobAt(i));

const legs = (way: 0 | 1 | 3): GfMove => ({ name: `legs${way}`, flare: 1, n: N, fps: 30, loop: true, waves: 1, wind: (t) => { const w = RUN.wind(t), a = (way === 1 ? 90 : way === 3 ? -90 : 0) * D; return [w[0] * Math.cos(a) - w[1] * Math.sin(a), w[0] * Math.sin(a) + w[1] * Math.cos(a), w[2]]; },
  pose: (t) => {
    const ph = t / RUN_LONG, W = ph * TAU, l = footAt(ph), r = footAt(ph + 0.5), swing = 7 * Math.cos(W - 0.2), dir = way === 1 ? 90 : way === 3 ? -90 : 0, hips = way === 0 ? 4 : Math.sign(dir) * 52, chest = 8;
    const base = { ...STANCE, ...TRUNK, pz: (TRUNK.pz as number) + bobAt(t * 30), roll: -2 * Math.cos(W - 0.15 * TAU), yaw: hips - swing, twist: chest - hips + swing, rAz: -25, lAz: 25, rEl: 84, lEl: 84, rR: 0.97, lR: 0.97 } as Pose; // (his arms straight up, out of the way: nothing of the upper half may hide a leg)
    // (each foot goes along the way he goes, its own hip's width beside it; the feet look between that way and where his hips look)
    const c = Math.cos(dir * D), s = Math.sin(dir * D), wide = dir ? 3.4 : 0, off = dir ? 4.6 : 0, turned = dir ? hips * 0.45 + dir * 0.55 - dir * 0.18 : 0;
    void off;
    return aimed({ ...base, lfx: c * l.x - s * (way === 0 ? 1.8 : wide), lfy: dir ? s * l.x - 5.2 + c * wide : 1.8, lfz: l.z, lfp: l.p, lft: turned + 4, lk: turned + 5, rfx: c * r.x + s * (way === 0 ? 1.8 : wide), rfy: dir ? s * r.x + 5.2 : -1.8, rfz: r.z, rfp: r.p, rft: turned - 4, rk: turned - 5 });
  } });

const REST = { ...STANCE, ...TRUNK, rAz: -8, rEl: -15, rR: EASY, lAz: 8, lEl: -15, lR: EASY, rK: 0, lK: 0 } as Pose;
const top = (name: string, n: number, hit: number, shots: GfMove['shots'], keys: readonly Key[]): GfMove => { const at = along(REST, keys), still = (f: number): number => Math.max(0, ...(shots ?? []).map((s) => 1 - Math.abs(f - s.f) / 1.6));
  return { name, flare: 1, n, fps: 30, loop: false, hit, shots, waves: 2, wind: () => [-112, 8, 2], pose: (t) => living(at, t * 30, still) }; };
const HIT = 7, MANY = 20;
/** One arm's shot on the run: the shoulder goes back, comes through, the arm out on the line, the kick runs up it; the trunk turns with it, the other arm waits on the line. */
const one = (a: 'r' | 'l'): GfMove => { const o = a === 'r' ? 1 : -1;
  return top(`top_${a}`, MANY, HIT, [{ f: HIT, hand: a }], [K(0, {}), K(5.6, { twist: 4 - 20 * o, pitch: 5, [`${a}Az`]: -8 * o, [`${a}El`]: -58, [`${a}R`]: 0.86 }), ...fire(a, HIT, { twist: 4 + 26 * o, pitch: 11, faceTurn: -6 * o }, { pitch: 4 }, { pitch: 6, twist: 4 + 12 * o }), K(MANY - 1, REST)]); };
const mirrored = (k: Key): Key => ({ ...k, p: { ...k.p, ...Object.fromEntries(Object.entries(k.p).filter(([n]) => /^r(Az|El|R|K)$/.test(n)).map(([n, v]) => [`l${n.slice(1)}`, n === 'rAz' ? -(v as number) : v])) } });
const BOTH = top('top_both', 22, 9, [{ f: 9, hand: 'both', big: true }], [K(0, {}), K(3.4, { rAz: -40, rEl: -30, rR: 0.8, lAz: 40, lEl: -30, lR: 0.8 }), K(7.4, { twist: 0, pitch: -4, bend: -4, rAz: -88, rEl: 0, rR: 0.93, lAz: 88, lEl: 0, lR: 0.93, faceUp: 4 }),
  ...fire('r', 9, { twist: 0, pitch: 16, bend: 8 }, { pitch: -8, bend: -4, faceUp: 6 }, { pitch: -2, rAz: -10 }, 1.35).map(mirrored), K(21, REST)]);
const kept = (q: Bones, more: Partial<Bones> = {}): Bones => ({ ...aimed(REST), ...Object.fromEntries((['rhIn', 'rhx', 'rhy', 'rhz', 'lhIn', 'lhx', 'lhy', 'lhz', 'wAz', 'wEl', 'wRoll', 'pAz', 'pEl', 'draw'] as const).map((k) => [k, q[k]])), ...more }) as Bones;
const FAN: GfMove = { ...HOLD_ON, name: 'top_fan', flare: 1, wind: () => [-112, 8, 2], pose: (t) => { const q = HOLD_ON.pose(t); return kept(q, { twist: q.twist * 0.9, yaw: 0, pitch: 11, bend: 8 }); } };
const RELOADS = (hit: number, spin: GfMove['spin']): GfMove => ({ name: 'top_reload', flare: 1, n: 57, fps: 30, loop: false, hit, spin, waves: 3, wind: () => [-112, 8, 2], pose: (t) => { const a = aimed(poseIn('reload', t * 30)); return kept(a, { faceUp: a.faceUp * 0.6 }); } });
export const ONRUN = (hit: number, spin: GfMove['spin']): Record<string, GfMove> => ({ legs0: legs(0), legs1: legs(1), legs3: legs(3), top_r: one('r'), top_l: one('l'), top_both: BOTH, top_fan: FAN, top_reload: RELOADS(hit, spin) });
void STRAIGHT;

const LOW = /^(hipcloth|belt|buckle|thigh|shin|boot|heel|foot|sling|holster|tie|lip|tail)/, TRUNKS = /^(coat|vest|lapel)/;
/** Of him painted whole the one half. The light round him goes with the part it lies at; of his trunk the legs keep what lies two dots within, so that nothing shows through where the halves meet. */
export function half(p: Painted, low: boolean): Uint8ClampedArray {
  const d = new Uint8ClampedArray(p.px.d), is = p.names.map((n) => LOW.test(n)), trunk = p.names.map((n) => TRUNKS.test(n)), W = C.w;
  const nearest = (i: number): number => { if (p.part[i] >= 0) return p.part[i]; for (let r = 1; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue; const q = p.part[i + y * W + x]; if (q !== undefined && q >= 0) return q; } return -1; };
  for (let i = 0; i < p.part.length; i++) { if (!p.px.d[i * 4 + 3]) continue; const n = nearest(i); let keep = n >= 0 && (low ? is[n] : !is[n]);
    if (low && n >= 0 && trunk[n] && p.part[i] >= 0) keep = [-2, -1, 1, 2].every((o) => p.part[i + o] >= 0 && p.part[i + o * W] >= 0 && (trunk[p.part[i + o]] || is[p.part[i + o]]) && (trunk[p.part[i + o * W]] || is[p.part[i + o * W]]));
    if (!keep) d.fill(0, i * 4, i * 4 + 4); }
  return d;
}
