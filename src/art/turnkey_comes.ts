// THE TURNKEY COMES IN (floor 2, his room; boss_cines/turnkey.gd plays it): HE LOCKS YOU IN. His great key stands planted beside him; from his left hand hangs a
// padlock as big as a man's chest, its shackle open, on a chain whose end lies in a heap at his feet. He looks up, swings it back, round over his head with his
// whole length after it, and lets it go over the hero's head, at the gate behind them; it shuts round a bar. Hand over hand he hauls the chain, twice, all his
// weight on it: it holds. He lets the chain fall, takes the key that would open it, and heaves it on to his shoulder.
// One view of him (the hero and the gate toward the screen's lower left). Pictures: tools/bake_side_arrivals_acts.ts turnkey_a.
import type { Shot } from './side_arrivals_acts';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import { GREAT, TK_BODY, TK_K, paintTk, shrunk } from './turnkey_key';
import { CARRY, LEAN, POST, beats, frameOf, stoodAt } from './turnkey_key_moves';
import type { Pose, TkMove } from './turnkey_key_moves';
import { at3, chain, clamp, sm, sq } from './turnkey_anew';
import { EIGHT_VIEW } from './facings_turn';
import { stage } from './skin';
import { add, cross, heading, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
/** Seconds: his head comes up; the lock is let go; it shuts (the game flies it there); the two hauls, each from its reach to its end; the chain let fall; the key up. */
export const COMES = { look: 0.2, back: 0.72, go: 1.4, on: 2.04, reach1: 2.12, haul1: 2.38, reach2: 2.56, haul2: 2.82, drop: 2.98, grip: 3.12, up: 3.42, end: 3.8 } as const;
const VIEW = EIGHT_VIEW.frontL, CAN = { w: 520, h: 420, ax: 260, ay: 290 };

/** THE PADLOCK. `eye`: where the chain holds it; `d`: from there to its shackle; `n`: out of its face; `open` 0 shut to 1 sprung. */
export function padlock(b: Solid7, eye: V3, d: V3, n0: V3, open: number, part: 'all' | 'bow' = 'all', lit = 0): void {
  const n = sq(n0, d), s = cross(n, d), P = (h: number, o: number, t: number): V3 => at3(eye, d, h, s, o, n, t);
  const iron = b.stuff({ ...GREAT, lift: 0.03 + lit }), dark = b.stuff({ ramp: ramp7('#05040e', '#05040e', '#07060f', '#07060f', '#0a0816', '#0a0816', '#0a0816'), takes: 0, bold: 1.4 });
  const plate = b.stuff({ ...GREAT, ramp: ramp7('#1c1220', '#33202c', '#523a38', '#7c5c48', '#a88460', '#d0b084', '#f4e4b8'), lift: 0.06 });
  // (the shackle: a square bar bent round; sprung, one leg is out of the body and it has swung on the other)
  const R = 6.6, up = 21 + 6 * open, sw = 10 * open * D, bow: V3[] = [];
  for (let i = 0; i <= 9; i++) { const a = Math.PI * (i / 9), o = -R * Math.cos(a) + R, h = 7 + R * Math.sin(a); bow.push([h, o * Math.cos(sw), o * Math.sin(sw)]); }
  const pts = [[-6, 0, 0] as V3, ...bow, [open > 0.3 ? 1 : -3, 2 * R * Math.cos(sw), 2 * R * Math.sin(sw)] as V3].map(([h, o, t]) => P(up + h, o - R, t));
  const from = part === 'bow' ? 3 : 0, to = part === 'bow' ? 9 : pts.length;
  b.loft('shackle', iron, along(pts.slice(from, to).map((p) => ({ p, x: 2.3, y: 2.3 })), n, 6, 30), { cap: [true, true] });
  if (part === 'bow') return;
  // (the body: a slab with cut corners, a band across its head and its foot, the lock's plate and the hole)
  const slab = (h0: number, h1: number, w: number, t: number, name: string, m: number): void => {
    const q = (h: number, k: number): V3[] => [[-w, -t * 0.6], [-w * 0.86, -t], [w * 0.86, -t], [w, -t * 0.6], [w, t * 0.6], [w * 0.86, t], [-w * 0.86, t], [-w, t * 0.6]].map(([o, z]) => P(h, o * k, z * k));
    b.loft(name, m, [q(h0, 0.86), q(h0 + 1.6, 1), q(h1 - 1.6, 1), q(h1, 0.9)], { cap: [true, true] });
  };
  slab(2, 23, 12, 4.6, 'case', iron);
  slab(3.4, 6.2, 12.9, 5.5, 'bandfoot', iron);
  slab(18.4, 21.4, 12.9, 5.5, 'bandhead', iron);
  for (const S of [1, -1]) {
    const o = (r: number, z: number, h = 12.4): V3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return P(h + Math.sin(a) * r, Math.cos(a) * r, S * z); });
    b.loft(`plate${S}`, plate, [o(5, 4.4), o(4.6, 5.6)], { cap: [false, true] });
    b.quad(`hole${S}`, dark, P(15.2, -1.5, S * 5.9), P(15.2, 1.5, S * 5.9), P(9, 1.1, S * 5.9), P(9, -1.1, S * 5.9));
  }
  b.loft('eye', iron, [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (i / 6) * Math.PI, c = P(2 - 3.4 * Math.sin(a), 3.4 * Math.cos(a), 0); return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => at3(c, n, x * 1.1, norm(sub(c, P(2, 0, 0)), s), y * 1.1)); }));
}

/** The planted key, both his hands free. */
const PLANTED: Partial<Pose> = { fix: 1, kx: 3, ky: -33, kz: 45, ka: 0, ke: -90, ba: -20, be: 0, two: 0 };
const REST: Partial<Pose> = {
  ...LEAN, ...PLANTED, px: -2, py: 0, pz: -4, yaw: 0, twist: 8, pitch: 12, bend: 14, hunch: 26, off: 0, hr: -12, lhx: 12, lhy: 9, lhz: -9, lfx: 7, lfy: 5, rfx: -7, rfy: -5, jaw: 0, eyes: 1,
};
const scene = beats(COMES.end, [
  [COMES.look, { ft: 0, fu: -6, eyes: 2, hunch: 20 }, 'out'],
  // (off the key; the weight goes back with the lock, all of him leans the other way)
  [0.44, { off: 1, rhx: 8, rhy: -8, rhz: -16, px: 2, pz: -8, twist: 18, yaw: 4, lhx: 10, lhy: 10, lhz: -10 }],
  [COMES.back, { px: 9, pz: -12, pitch: 26, bend: 20, twist: 42, yaw: 18, lhx: -17, lhy: 13, lhz: -19, rhx: 18, rhy: -5, rhz: -8, lfx: 14, rfx: -14, rfp: 14, jaw: 0.3, fu: 4 }, 'io'],
  [0.94, { px: 2, pz: -9, pitch: 4, bend: 0, twist: 4, yaw: 4, lhx: 16, lhy: 12, lhz: -5, rfp: 0 }, 'in'],
  [1.08, { px: -7, pz: -5, pitch: -14, bend: -14, twist: -4, lhx: 15, lhy: 8, lhz: 24, rhx: -4, rhy: -16, rhz: -12, fu: -14, jaw: 0.7 }, 'lin'],
  [1.2, { px: -10, pz: -8, pitch: -10, bend: -12, twist: 30, yaw: 14, lhx: -9, lhy: 10, lhz: 27, lfx: 18, lfz: 7, lfp: -12, rfx: -12 }, 'lin'],
  [1.29, { px: -2, pz: -10, pitch: 6, bend: 0, twist: 16, lhx: -2, lhy: 9, lhz: 31, lfz: 0, lfp: 0, lfx: 26 }, 'lin'],
  [COMES.go, { px: 17, pz: -17, pitch: 28, bend: 18, twist: -28, yaw: -14, lhx: 30, lhy: 2, lhz: 13, rhx: -8, rhy: -9, rhz: -27, lfx: 28, rfx: -20, rfp: 32, rfz: 3, jaw: 1, fu: 0 }, 'lin'],
  [1.6, { px: 20, pz: -19, pitch: 34, bend: 22, twist: -34, lhx: 31, lhz: 3 }, 'out'],
  [COMES.on, { px: 14, pz: -16, pitch: 22, bend: 14, twist: -14, yaw: -6, lhx: 28, lhy: 0, lhz: -2, rhx: 22, rhy: 1, rhz: -10, jaw: 0.3, rfz: 0, rfp: 16 }],
  // (hand over hand: the front hand takes hold, and his back goes)
  [COMES.reach1, { px: 15, lhx: 32, lhy: -3, lhz: -5, rhx: 20, rhy: 4, rhz: -12 }],
  [COMES.haul1, { px: -20, pz: -21, pitch: -30, bend: -18, hunch: 2, twist: 36, yaw: 18, lhx: 6, lhy: 2, lhz: -12, rhx: 25, rhy: 6, rhz: -8, lfx: 20, lfp: -14, rfx: -18, rfp: 0, jaw: 0.9, fu: -6 }, 'out'],
  [COMES.reach2, { px: -8, pz: -17, pitch: -4, bend: 0, twist: -16, yaw: -2, rhx: 33, rhy: 5, rhz: -4, lhx: 16, lhy: -2, lhz: -12, lfp: 0 }],
  [COMES.haul2, { px: -28, pz: -17, pitch: -40, bend: -22, twist: -38, yaw: -16, rhx: 5, rhy: 0, rhz: -10, lhx: 25, lhy: -6, lhz: -8, lfx: 14, lfz: 3, lfp: 30, rfx: -18, rfz: 3, rfp: 32, jaw: 1 }, 'out'],
  [COMES.drop, { px: -16, pz: -16, pitch: -4, bend: 0, twist: -30, yaw: -12, rhx: 10, rhy: -12, rhz: -14, lhx: 14, lhy: 6, lhz: -18, lfx: 14, lfz: 0, lfp: 0, rfx: -14, rfz: 0, rfp: 0, jaw: 0.4 }],
  [COMES.grip, { off: 0, px: -7, py: -7, pz: -13, twist: -34, yaw: -16, pitch: 12, bend: 10, hunch: 14, hr: -4, hl: -20, two: 1, lfx: 10, rfx: -10 }],
  [COMES.up, { ...CARRY, fix: 0, off: 0, py: 0, pz: -13, gx: 10, gy: -12, gz: 0, ka: 178, ke: 20, ba: 100, yaw: -4, twist: 0, lfx: 14, rfx: -10, jaw: 0.8, eyes: 2 }, 'io'],
  [3.56, { ...CARRY, ba: 138, fix: 0, pz: -10, ke: 60, pitch: 24, fu: 16, eyes: 1.8 }, 'out'],
  [COMES.end, { ...CARRY, ba: 138, fix: 0, px: 4, pz: -7, pitch: 22, bend: 18, fu: 14, lfx: 12, rfx: -12, jaw: 0.1 }],
], REST);
/** How much chain is between his hand and the lock: paid out as he swings it. */
const reach = (t: number): number => { const K = [[0.3, 7], [COMES.back, 19], [0.94, 8], [1.08, 20], [1.2, 26], [COMES.go, 26]] as const; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * sm(Math.max(0, (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return 26; };
/** Which way the lock hangs from his hand, degrees up from ahead of him: back, down through, up before him, over and behind, and let go forward and up. */
const swing = (t: number): number => {
  const K = [[0.44, -90], [COMES.back, -168], [0.94, -90], [1.08, 40], [1.2, 160], [1.29, 235 - 360 + 360], [COMES.go, 395]] as const;
  // (one whole turn over his head: from low before him, up, back, down behind and through: the last of it is the throw)
  if (t <= K[0][0]) return -90 + 5 * Math.sin((t / 2.4) * Math.PI * 2);
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (i < 3 ? sm(u) : u); }
  return 35;
};
const move: TkMove = { long: COMES.end, fps: 24, n: Math.round(COMES.end * 24) + 1, pose: scene, gust: (t) => (Math.abs(t - COMES.go) < 0.05 || Math.abs(t - COMES.haul1 + 0.12) < 0.05 || Math.abs(t - COMES.haul2 + 0.12) < 0.05 ? 0.32 : 0) };
const WAIT = 2.4;
const rest: TkMove = {
  long: WAIT, fps: 10, n: 24, loop: true, calm: true,
  pose: (t) => { const p = scene(0), br = Math.sin((t / WAIT) * Math.PI * 2); return { ...p, pz: p.pz + 0.7 * br, bend: p.bend - 2 * br, ft: p.ft + 3 * br }; },
};
/** Where the heap of chain lies, and how much of it is left (1 to 0). */
const HEAP: V3 = [20, 26, 1.4];
const heapAt = (t: number): number => (t < COMES.go ? 1 : 1 - 0.8 * sm((t - COMES.go) / (COMES.on - COMES.go)));
function links(b: Solid7, t: number, L: V3, R: V3, held: boolean): void {
  const iron = b.stuff({ ...GREAT, gain: 1.15, lift: -0.12 }), k = heapAt(t) + (t > COMES.haul1 ? 0.35 : 0) + (t > COMES.haul2 ? 0.35 : 0), n = Math.round(46 * k);
  if (n > 3) chain(b, 'link', iron, Array.from({ length: n + 1 }, (_, i): V3 => { const a = i * 0.52, r = 10.5 - 2.6 * Math.floor(i / 12) + 1.2 * Math.sin(i * 2.1); return [HEAP[0] + Math.cos(a) * r, HEAP[1] + Math.sin(a) * r, HEAP[2] + 2.1 * Math.floor(i / 12)]; }), [0, 0, 1], 5.2, 1.9);
  if (!held) return;
  // (from the heap up to the hand behind, and from that to the hand before)
  const back = t < 2 ? null : R[0] < L[0] ? R : L, low = back ?? L, sag = (a: V3, c: V3, d: number): V3[] => Array.from({ length: 9 }, (_, i): V3 => { const u = i / 8, p = lerp3(a, c, u); return [p[0], p[1], Math.max(1.2, p[2] - d * Math.sin(Math.PI * u))]; });
  chain(b, 'linkb', iron, sag(low, add(HEAP, [0, 0, 5]), 3), [0, 1, 0], 5.2, 1.9);
  if (back) chain(b, 'linkc', iron, sag(L, R, 2), [0, 0, 1], 5.2, 1.9);
}
const cache = new Map<string, Shot>();
/** HIM, `t` seconds into it; `waits`: round and round before it. */
export function comesShot(t: number, waits = false): Shot {
  const id = `${waits}${t.toFixed(4)}`, had = cache.get(id);
  if (had) return had;
  const m = waits ? rest : move, i = Math.min(m.n - 1, Math.round(t * m.fps)), fr = frameOf(m, i), u = waits ? 0 : i / m.fps, L = fr.s.handL, R = fr.s.handR;
  const held = u < COMES.drop - 0.01, a = waits ? -90 + 5 * Math.sin((i / m.n) * Math.PI * 2) : swing(u);
  const d = heading(-6, a), tip = at3(L, d, reach(u));
  if (held) { fr.handL = false; fr.gripL = u < COMES.go ? d : norm([1, 0, 0.1]); if (u > 1.8) fr.gripR = norm([1, 0, 0.1]); }
  if (!waits && stoodAt(m, u).pose.off > 0.4 && !fr.gripR) fr.gripR = [0, 0, 1];
  const p = paintTk(fr, VIEW, (b) => {
    links(b, u, L, R, held);
    if (u < COMES.go - 0.01) {
      chain(b, 'linka', b.stuff(GREAT), [L, tip], [0, 1, 0], 5.2, 1.9);
      padlock(b, tip, d, [0, 1, 0], 1);
    }
  }, ENEMY_RIM, CAN);
  const out = { px: p.px, ax: p.ax, ay: p.ay } as Shot;
  cache.set(id, out);
  return out;
}
/** Where the hand is that the flying or taut chain runs to, picture dots from his feet, at `t`. */
export function handAt(t: number): [number, number] {
  const st = shrunk(stage(VIEW, 0, 0, CAN)), { s } = stoodAt(move, t), q = t < COMES.on ? s.handL : s.handL[0] > s.handR[0] ? s.handL : s.handR, p = st.at(q);
  return [Math.round(p[0]), Math.round(p[1])];
}
const LC = { w: 96, h: 96, ax: 48, ay: 48 };
/** The padlock alone, its eye at the picture's point, `deg` up from the way to the gate; open or shut; or only the bow of it that goes round the bar. */
export function lockShot(deg: number, open: number, part: 'all' | 'bow' = 'all'): Shot {
  const b = new Solid7(), st = shrunk(stage(VIEW, LC.ax, LC.ay, LC));
  padlock(b, [0, 0, 0], heading(0, deg), [0, 1, 0], open, part, 0.12);
  const px = paint7(b, st, [], LC.w, LC.h, null).px;
  edge(px, '#0a0818');
  return { px, ax: LC.ax, ay: LC.ay } as Shot;
}
void TK_BODY; void TK_K; void POST; void clamp; void mul; void len;
