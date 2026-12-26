// FLOOR 4'S DIGGERS' BREACH: THE OSSUARY GOLEM HAULED UP OUT OF THE HEAP (the Art lane, 4 Dec 2026). Behind the Godot switch
// BREACH_LOOK (scripts/diggers_breach.gd), off; nothing of the game imports this but the bake (tools/godot_bake_breach_figs.ts golem).
//
// His words, 4 Dec 2026, on the films of the breach: “Isn't there a bigger ossuary golem type guy we can put there?  Two skeletons
// isn't really substantial”; asked how a bone giant should come in: “In the original game we had a larger skeletal bone giant.  If
// that is gone, then yeah we want him to summon something bigger out of the bones”. So the lesser fleshmancer's raising calls ONE
// Ossuary Golem up out of the heap, in place of two of the tide's dead.
//
// THE GOLEM AT THE BREACH: the game's own Ossuary Golem (art/new_mobs3.ts GOLEM, with its swing and its hurl as the game has them:
// art/action_f4_fx.ts HURL_GOLEM, as floor 5 shows it), the same size, with A SKIN OF WHITE BONE DUST, the heap's, as the tide's dead
// have (art/diggers_breach_figs.ts dusted): its fire, its eyes and its pink edge left alone. And one move of its own:
//   UP OUT OF THE HEAP (`heapRise`, 2.0 s): the heap's foot heaves up in a mound of bones, his fire running over it; A HAND claws out
//     of it (0.3 s), reaching, and comes down on the bones; he hauls on it and his SKULL AND SHOULDERS come up in two heaves, head bowed,
//     the heap's bones sliding and flying in onto him and packing into his body as the fleshmancer's fire (pink burning to gold) runs up
//     over them as they bind; he drags his club up out of the mound and STANDS, rearing back, his fire flaring (1.25 s); and he SHAKES
//     himself, a shudder through the whole hulk, bone dust thrown off him in a cloud (1.45 to 1.9 s), and settles to his stand.
// What glows on him is the enemy's (his fire, his eyes, the fleshmancer's fire on the binding bones); nothing on him is cyan.

import { HOLLOWS } from './parting';
import { Px } from '../engine/px';
import type { Light } from '../engine/px';
import { hash } from './kit';
import type { Painted } from './kit';
import { FLAME } from './mkit';
import { HURL_GOLEM } from './action_f4_fx';
import { canvasOf, paintMob } from './new_mobs3';
import type { Mob } from './new_mobs3';
import { sampled, tr } from './fleshmancer';
import type { Bones } from './skeleton';
import type { GameView } from './skin';
import { DUSTW } from './diggers_breach';
import { BONE as HEAP_BONE } from './chapel';

type P = Partial<Bones>;
const R = HURL_GOLEM.stand.rest;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (u: number): number => {
  const v = clamp01(u);
  return v * v * (3 - 2 * v);
};

// =================================================================================================
// HIS SKIN OF BONE DUST

const rgbOf = (d: Uint8ClampedArray, i: number): [number, number, number] => [d[i], d[i + 1], d[i + 2]];
const hex = (r: number, g: number, b: number): string => `#${((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1)}`;
function mixTo(c: [number, number, number], to: string, k: number): string {
  const t = [parseInt(to.slice(1, 3), 16), parseInt(to.slice(3, 5), 16), parseInt(to.slice(5, 7), 16)];
  return hex(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
}
/** What glows on him and is left alone by the dust: the enemy's pink and gold (his fire, his eyes, his edge). */
const glowing = (c: [number, number, number]): boolean => (c[0] > 150 && c[0] - c[1] > 60) || (c[0] > 200 && c[0] - c[2] > 55 && c[1] > 140);
/**
 * THE GOLEM'S SKIN OF BONE DUST, on a frame of him painted (`p`): as the tide's dead have it (art/diggers_breach_figs.ts dusted),
 * every pale, unsaturated pixel of his bones whitened toward the heap's dust, those on an upper face most, in patches; his dark seams
 * kept; his iron dusted less; what glows on him left alone. `shed`: motes of it falling off him this frame (`i`, its place in its loop).
 */
export function dustedGolem(p: Px, i: number, shed: number): void {
  const W = p.w;
  const H = p.h;
  const src = new Uint8ClampedArray(p.d), deep = HOLLOWS.get(p.d);
  let x0 = W;
  let x1 = -1;
  let y0 = H;
  let y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = (y * W + x) * 4;
    if (!src[o + 3]) continue;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
    const c = rgbOf(src, o);
    const lum = (c[0] + c[1] + c[2]) / 3;
    if (glowing(c) || lum < 40 || deep?.[y * W + x] === 1) continue;
    const sat = Math.max(...c) - Math.min(...c) > 52;
    const up = y > 0 ? (y - 1) * W + x : -1;
    const above = up >= 0 && src[up * 4 + 3] ? deep?.[up] ? 18 : (src[up * 4] + src[up * 4 + 1] + src[up * 4 + 2]) / 3 : -1;
    const top = above < 0 || above < lum - 18;
    const patch = hash(x >> 2, y >> 2, 1701) < 0.66;
    const k = sat ? (top ? 0.55 : 0.4) : top ? 0.74 : patch ? 0.55 : 0.36;
    p.set(x, y, mixTo(c, sat ? DUSTW[3] : lum > 150 ? '#ebe3d1' : lum > 95 ? DUSTW[4] : DUSTW[3], k));
  }
  if (x1 < 0 || shed <= 0) return;
  const fw = x1 - x0 + 1;
  const fh = y1 - y0 + 1;
  const n = Math.round(16 * shed);
  for (let j = 0; j < n; j++) {
    const ph = ((i * 0.11 + hash(j, 1, 1703)) % 1 + 1) % 1;
    const x = Math.round(x0 + fw * (0.15 + 0.7 * hash(j, 2, 1703)) + Math.sin(ph * 6 + j) * 1.5);
    const y = Math.round(y0 + fh * 0.3 + fh * 0.6 * ph);
    if (y > y1) continue;
    const c = ph < 0.5 ? DUSTW[4] : DUSTW[3];
    p.set(x, y, c).set(x + 1, y, c).set(x, y + 1, DUSTW[2]);
  }
}

// =================================================================================================
// UP OUT OF THE HEAP: his pose

/** Its moments (seconds): the hand out, down on the bones, the two heaves, standing, the shake, done. */
export const RISE = { long: 2.0, hand: 0.3, grip: 0.58, heave1: [0.6, 0.82] as const, heave2: [0.9, 1.18] as const, stand: 1.25, shake: [1.45, 1.9] as const, binds: [0.4, 1.4] as const } as const;
export const RISE_NAME = 'The Ossuary Golem hauls itself up out of the heap';

function risePose() {
  const L = RISE.long;
  const { hand: HA, grip: GR, stand: ST } = RISE;
  const [S0, S1] = RISE.shake;
  /** The shudder through the hulk as he shakes off the dust: fast, dying away. */
  const shud = (t: number, a: number, f: number, ph = 0): number => (t < S0 || t > S1 ? 0 : a * Math.sin((t - S0) * f + ph) * (1 - (t - S0) / (S1 - S0)) ** 1.4);
  const keys = sampled(L, {
    pz: tr([[0, -7], [HA, -7], [GR, -6], [1.0, -5], [ST, R.pz + 1.5], [S0, R.pz], [S1, R.pz - 0.6], [L, R.pz]]),
    px: tr([[0, 2], [GR, 3], [1.0, 2], [ST, -1.5], [S0, R.px], [L, R.px]]),
    pitch: (t) => tr([[0, 10], [HA, 8], [0.45, 14], [GR, 40], [0.82, 30], [0.9, 34], [1.12, 18], [ST, -8], [1.38, -4], [S0, R.pitch], [L, R.pitch]])(t) + shud(t, 2.5, 48, 1),
    bend: (t) => tr([[0, 8], [HA, 6], [0.45, 12], [GR, 32], [0.82, 24], [0.9, 28], [1.12, 14], [ST, -10], [1.38, -2], [S0, R.bend], [L, R.bend]])(t),
    roll: (t) => tr([[0, -6], [GR, -10], [0.82, 4], [0.9, -6], [1.12, 2], [ST, 0], [L, 0]])(t) + shud(t, 10, 47),
    twist: (t) => tr([[0, -16], [HA, -18], [GR, -6], [1.0, 4], [ST, -4], [S0, R.twist], [L, R.twist]])(t) + shud(t, 9, 39, 2),
    yaw: tr([[0, R.yaw], [L, R.yaw]]),
    faceUp: (t) => tr([[0, -30], [HA, -30], [GR, -34], [0.82, -18], [0.9, -24], [1.12, -4], [ST, 26], [1.38, 18], [S0, R.faceUp], [L, R.faceUp]])(t) + shud(t, 4, 44),
    faceTurn: (t) => tr([[0, -10], [GR, 12], [1.0, -6], [ST, 4], [S0, R.faceTurn], [L, R.faceTurn]])(t) + shud(t, 14, 41, 0.5),
    faceTilt: (t) => tr([[0, 8], [GR, -10], [1.0, 6], [ST, 0], [L, R.faceTilt]])(t) + shud(t, 8, 45, 1.2),
    // THE HAND (as at its stand, from its shoulder along its chest): thrust up out of the bones, reaching and clawing; down on the
    // bones before him (the grip); pushing off them as he comes up; flung out as he rears; to his side
    rhx: tr([[0, 4], [HA, 4], [0.42, 8], [0.5, 16], [GR, 22], [0.82, 18], [1.12, 12], [ST, 10], [1.38, 6], [S0, R.rhx], [L, R.rhx]]),
    rhy: tr([[0, -4], [HA, -4], [0.42, -7], [GR, -9], [1.12, -9], [ST, -16], [S0, R.rhy], [L, R.rhy]]),
    rhz: (t) => tr([[0, 52], [HA, 52], [0.42, 54], [0.5, 30], [GR, 2], [0.82, -8], [1.12, -20], [ST, -22], [1.38, -30], [S0, R.rhz], [L, R.rhz]])(t) + (t > HA && t < 0.5 ? 3 * Math.sin((t - HA) * 60) : 0),
    re: tr([[0, 30], [HA, 30], [GR, 40], [1.12, 30], [ST, 40], [S0, R.re], [L, R.re]]),
    // THE CLUB ARM (as at its stand, its club by the floor): buried low at his side; dragged up and out of the mound as he stands
    lhx: tr([[0, 6], [0.9, 6], [1.12, 10], [ST, 16], [S0, R.lhx], [L, R.lhx]]),
    lhy: tr([[0, 12], [0.9, 12], [1.12, 16], [ST, 22], [S0, R.lhy], [L, R.lhy]]),
    lhz: tr([[0, 8], [0.9, 8], [1.12, 26], [ST, 30], [1.38, 22], [S0, R.lhz + 2], [L, R.lhz]]),
    le: tr([[0, 0], [0.9, 0], [ST, -10], [L, R.le]]),
    // ITS FEET: the left one stepped up and forward out of the mound as it stands
    lfx: tr([[0, R.lfx], [0.95, -3], [1.12, 1], [ST, R.lfx + 1], [L, R.lfx]]),
    lfz: tr([[0, 0], [0.95, 0], [1.05, 5], [1.15, 1.5], [ST, 0], [L, 0]]),
    lfp: tr([[0, 0], [0.95, 0], [1.05, 14], [ST, 0], [L, 0]]),
    // HIS FIRE: flaring as he claws out, roaring as he stands, settling
    draw: tr([[0, 0.7], [HA, 0.95], [GR, 0.8], [0.9, 0.95], [ST, 1], [1.5, 0.75], [L, R.draw]]),
  }, { lhIn: R.lhIn, rhIn: R.rhIn, out: 0 });
  keys[keys.length - 1].pose = {};
  return { keys };
}

/** THE GOLEM AT THE BREACH: the game's golem (its swing and its hurl, as floor 5 has it), and its rise out of the heap. */
export const BREACH_GOLEM: Mob = {
  ...HURL_GOLEM,
  more: { ...HURL_GOLEM.more, heapRise: { name: RISE_NAME, motion: risePose(), rest: R } },
};

// =================================================================================================
// UP OUT OF THE HEAP: the frame, with the heap's bones

/** The rise's canvas: wide and tall enough for the bones flying in to him off the heap behind. */
export const RISE_CANVAS = { w: 380, h: 320, ax: 190, ay: 250 } as const;
/** How many pixels of him show above the mound's crest, by time: none; the hand; the skull and shoulders; all. */
const shown = tr([[0, -4], [RISE.hand - 0.02, -4], [RISE.hand + 0.08, 18], [0.5, 34], [RISE.grip, 30], [0.6, 30], [0.82, 66], [0.9, 62], [1.18, 140], [L_(), 160]]);
function L_(): number {
  return RISE.long;
}
/** The mound of the heap's bones before him: how high (picture pixels) by time, heaving up, sliding off him as he stands. */
const moundTall = tr([[0, 0], [0.12, 14], [0.28, 24], [0.42, 30], [0.82, 28], [1.0, 24], [1.18, 14], [1.32, 4], [1.42, 0], [L_(), 0]]);
const MOUND_W = 50;
/** The binding fire's band: where it is up him (0 his feet, 1 his crown), and how strong. */
const bandAt = tr([[RISE.binds[0], 0.25], [0.82, 0.55], [1.18, 0.85], [RISE.binds[1], 1.15]]);
const bandOn = tr([[0, 0], [0.32, 0], [0.42, 1], [1.2, 1], [1.45, 0.25], [1.6, 0], [L_(), 0]]);

interface Flier { from: [number, number]; to: [number, number]; t0: number; t1: number; long: number; spin: number; seed: number; skull: boolean }
/** THE BONES FLYING IN TO HIM: off the heap behind him and its mound before him, each to a place on his body, where it binds. */
function fliers(): Flier[] {
  const out: Flier[] = [];
  for (let n = 0; n < 34; n++) {
    const t0 = RISE.binds[0] + (RISE.binds[1] - RISE.binds[0] - 0.3) * (n / 34) + (hash(n, 1, 1711) - 0.5) * 0.06;
    const fromHeap = hash(n, 2, 1711) < 0.62;
    // (off the heap behind him: from its crest and flanks; off the mound before him: its edges)
    const from: [number, number] = fromHeap
      ? [-70 + hash(n, 3, 1711) * 170, -30 - hash(n, 4, 1711) * 70]
      : [(hash(n, 3, 1711) < 0.5 ? -1 : 1) * (26 + hash(n, 5, 1711) * 26), -4 - hash(n, 6, 1711) * 10];
    // (to a place on him: given as a share across and up him, found on the frame as it is painted)
    const to: [number, number] = [hash(n, 7, 1711), 0.15 + 0.8 * hash(n, 8, 1711)];
    out.push({ from, to, t0, t1: t0 + 0.2 + hash(n, 9, 1711) * 0.12, long: 4 + Math.floor(hash(n, 10, 1711) * 4), spin: 8 + hash(n, 11, 1711) * 14, seed: n, skull: hash(n, 12, 1711) < 0.16 });
  }
  return out;
}
const FLIERS = fliers();

const BONE5 = HEAP_BONE;
const SEAM = '#0a090d';
/** A bone flying, from (x, y), `long` long, turned `a`: a shaft with a lit knob at each end. */
function flyingBone(p: Px, x: number, y: number, long: number, a: number): void {
  const dx = Math.cos(a);
  const dy = Math.sin(a) * 0.8;
  for (let q = 0; q <= long; q++) {
    const X = Math.round(x + dx * (q - long / 2));
    const Y = Math.round(y + dy * (q - long / 2));
    const end = q === 0 || q === long;
    p.set(X, Y, end ? BONE5[4] : BONE5[3]);
    p.set(X, Y + 1, end ? BONE5[2] : BONE5[1]);
  }
}
/** A skull flying, a small one, its sockets dark. */
function flyingSkull(p: Px, x: number, y: number, turn: number): void {
  const X = Math.round(x);
  const Y = Math.round(y);
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    if (Math.abs(i) + Math.abs(j) > 3) continue;
    p.set(X + i, Y + j, j < 0 ? BONE5[4] : j === 0 ? BONE5[3] : BONE5[2]);
  }
  if (Math.cos(turn) > -0.2) p.set(X - 1, Y, SEAM).set(X + 1, Y, SEAM);
}

/** Where on him a share across and up him is: the pixel of him nearest it, as he is painted now (null if none of him shows). */
function placeOn(p: Px, box: { x0: number; x1: number; y0: number; y1: number }, sx: number, sy: number): [number, number] | null {
  if (box.x1 < box.x0) return null;
  const tx = box.x0 + (box.x1 - box.x0) * (0.18 + 0.64 * sx);
  const ty = box.y1 - (box.y1 - box.y0) * sy;
  let best: [number, number] | null = null;
  let bd = 1e9;
  for (let y = Math.max(0, Math.floor(ty - 14)); y <= Math.min(p.h - 1, ty + 14); y++) for (let x = Math.max(0, Math.floor(tx - 14)); x <= Math.min(p.w - 1, tx + 14); x++) {
    if (!p.has(x, y)) continue;
    const d = (x - tx) ** 2 + (y - ty) ** 2;
    if (d < bd) {
      bd = d;
      best = [x, y];
    }
  }
  return best;
}

/**
 * THE GOLEM `t` seconds up out of the heap, seen `view`: him painted in his pose and dusted; sunk into the mound of the heap's bones
 * before him as far as he has not yet come up; the mound; the heap's bones flying in onto him and binding, the fleshmancer's fire
 * running up over them; and at the last the dust shaken off him. On RISE_CANVAS, its anchor the floor point under him.
 */
export function riseFrame(t: number, view: GameView, i: number): Painted {
  const fig = paintMob(BREACH_GOLEM, 'heapRise', t, view);
  dustedGolem(fig.px, i, t > RISE.stand ? 0.6 : 0.25);
  const HC = canvasOf(BREACH_GOLEM);
  const C = RISE_CANVAS;
  const ox = C.ax - HC.ax;
  const oy = C.ay - HC.ay;
  const ax = C.ax;
  const ay = C.ay;
  const out = new Px(C.w, C.h);
  // HOW FAR DOWN HE IS: his highest pixel set `shown` above the mound's crest
  const b = fig.px.bounds();
  const top = b ? b.y + oy : ay;
  const mound = moundTall(t);
  const crest = ay - mound;
  const depth = Math.max(0, Math.round(crest - shown(t) - top));
  const front = (x: number): number => {
    const u = (x + 0.5 - ax) / MOUND_W;
    return Math.abs(u) < 1 ? ay - mound * Math.sqrt(1 - u * u) * (0.85 + 0.15 * Math.cos(u * 9 + 1)) + 3 : ay + 1;
  };
  for (let y = 0; y < fig.px.h; y++) {
    const ny = y + oy + depth;
    if (ny >= C.h) continue;
    for (let x = 0; x < fig.px.w; x++) {
      const k = (y * fig.px.w + x) * 4;
      if (fig.px.d[k + 3] === 0) continue;
      const nx = x + ox;
      if (ny > front(nx)) continue;
      out.d.set(fig.px.d.subarray(k, k + 4), (ny * C.w + nx) * 4);
    }
  }
  // (his box as he shows now)
  const box: { x0: number; x1: number; y0: number; y1: number } = { x0: C.w, x1: -1, y0: C.h, y1: -1 };
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (out.d[(y * C.w + x) * 4 + 3]) {
    box.x0 = Math.min(box.x0, x);
    box.x1 = Math.max(box.x1, x);
    box.y0 = Math.min(box.y0, y);
    box.y1 = Math.max(box.y1, y);
  }
  const lights: Light[] = fig.lights.map((l) => ({ ...l, x: l.x + ox, y: l.y + oy + depth }));
  // THE BINDING FIRE: the fleshmancer's fire running up over him as the bones bind, pink at its lead burning to gold behind it, in
  // licks along his bones' ridges (not a wash), and small tongues off his upper edges
  const on = bandOn(t);
  if (on > 0.01 && box.x1 >= box.x0) {
    const H = Math.max(1, ay - box.y0);
    const lead = bandAt(t);
    for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) {
      const k = (y * C.w + x) * 4;
      if (!out.d[k + 3]) continue;
      const up = (ay - y) / H;
      // (its front ragged, licking up and falling back column by column)
      const behind = lead + 0.14 * (hash(x >> 2, Math.floor(t * 15), 1727) - 0.5) + 0.05 * Math.sin(x * 0.35 + t * 21) - up;
      if (behind < -0.06 || behind > 0.42) continue;
      const c = rgbOf(out.d, k);
      if (glowing(c)) continue;
      const lum = (c[0] + c[1] + c[2]) / 3;
      const lick = hash(x >> 1, (y + Math.floor(t * 30) * 2) >> 1, 1721);
      const s = on * (behind < 0.08 ? 1 : 1 - (behind - 0.08) / 0.34);
      if (lick > s * (lum > 120 ? 0.75 : 0.4)) continue;
      const col = behind < 0.04 ? FLAME[2] : lum > 150 ? FLAME[4] : lum > 95 ? FLAME[3] : lum > 55 ? FLAME[2] : FLAME[1];
      out.set(x, y, col);
      // (a tongue off an upper edge)
      if (!out.has(x, y - 1) && hash(x, Math.floor(t * 15), 1723) < 0.22 * s) {
        const tall = 2 + Math.floor(hash(x, y, 1725) * 4);
        for (let j = 1; j <= tall; j++) out.set(x, y - j, j < tall / 2 ? FLAME[3] : FLAME[2]);
      }
    }
    const ly = ay - H * Math.min(1, lead);
    lights.push({ x: (box.x0 + box.x1) / 2, y: ly, r: 34, color: FLAME[2], a: 0.32 * on });
    lights.push({ x: (box.x0 + box.x1) / 2, y: ly, r: 12, color: FLAME[3], a: 0.26 * on });
  }
  // THE MOUND OF THE HEAP'S BONES before him: bones end-on and across in rows, lit on their tops, dust white over its crest; its
  // fire on it while it heaves
  if (mound > 0.5) {
    for (let x = ax - MOUND_W; x <= ax + MOUND_W; x++) {
      // (its top broken by bones lying out of it, its foot round on the floor as a heap's is, never a straight edge)
      const u = (x + 0.5 - ax) / MOUND_W;
      const tp = Math.round(front(x)) - (hash(x >> 1, 0, 1736) < 0.25 ? 1 : 0);
      const bot = ay + 1 + Math.round(7 * Math.sqrt(Math.max(0, 1 - u * u)) * clamp01(mound / 12)) + (hash(x, 0, 1735) < 0.35 ? 1 : 0);
      for (let y = tp; y <= bot; y++) {
        // (bones of every length lying across it, a row at a time, now and then one end-on)
        const L = 3 + Math.floor(hash(0, y, 1734) * 5);
        const rowShift = Math.floor(hash(0, y, 1731) * 9);
        const seg = Math.floor((x + rowShift) / L);
        const at = (x + rowShift) % L;
        const h = hash(seg, y, 1732);
        let c = y === tp ? DUSTW[4] : y === tp + 1 ? DUSTW[3] : y === bot ? SEAM : at === L - 1 || h < 0.1 ? SEAM : h > 0.9 ? DUSTW[3] : at === 0 ? BONE5[4] : h < 0.45 ? BONE5[2] : BONE5[3];
        // (his fire licking over the mound as it heaves)
        if (y < tp + 6 && hash(x >> 1, (y + Math.floor(t * 30)) >> 1, 1733) < 0.22 * (t < 1.1 ? 1 : 0.3) && t > 0.04) c = y < tp + 2 ? FLAME[3] : FLAME[2];
        out.set(x, y, c);
      }
    }
    // (a skull or two in the mound's face, and one rolling off it)
    for (const [sx, sy] of [[-0.5, 0.55], [0.38, 0.4]] as const) {
      const x = Math.round(ax + sx * MOUND_W);
      const y = Math.round(front(x) + 4 + sy * 4);
      if (y < ay) flyingSkull(out, x, y, 0);
    }
    lights.push({ x: ax, y: ay - mound, r: 40, color: FLAME[2], a: 0.22 * clamp01(mound / 20) });
  }
  // BONES SLIDING OFF HIM AND THE MOUND as he heaves and stands: tumbling down and out either side
  for (let n = 0; n < 16; n++) {
    const a = 0.25 + hash(n, 1, 1741) * 1.1;
    const s = clamp01((t - a) / (0.28 + 0.1 * hash(n, 2, 1741)));
    if (s <= 0 || s >= 1) continue;
    const side = n % 2 ? 1 : -1;
    const x = ax + side * (10 + s * (24 + 26 * hash(n, 3, 1741)));
    const y = ay - Math.max(4, mound) - 10 * (1 - s) + (Math.max(4, mound) + 8) * s * s;
    flyingBone(out, x, Math.min(ay + 2, y), 3 + Math.floor(hash(n, 4, 1741) * 3), s * 9 + n);
  }
  // THE HEAP'S BONES FLYING IN TO HIM, each to its place on him; where it binds, a flash of the fire
  for (const f of FLIERS) {
    const k = (t - f.t0) / (f.t1 - f.t0);
    if (k < 0 || k > 1.25) continue;
    const to = placeOn(out, box, f.to[0], f.to[1]);
    if (!to) continue;
    if (k <= 1) {
      const e = ease(k);
      const x = f.from[0] + ax + (to[0] - f.from[0] - ax) * e;
      const lift = 18 + 14 * hash(f.seed, 13, 1711);
      const y = f.from[1] + ay + (to[1] - f.from[1] - ay) * e - lift * 4 * k * (1 - k);
      // (a streak of dust behind it)
      const x0 = f.from[0] + ax + (to[0] - f.from[0] - ax) * ease(k - 0.12);
      const y0 = f.from[1] + ay + (to[1] - f.from[1] - ay) * ease(k - 0.12) - lift * 4 * Math.max(0, k - 0.12) * (1 - Math.max(0, k - 0.12));
      if (k > 0.12) out.set(Math.round(x0), Math.round(y0), DUSTW[3]).set(Math.round((x0 + x) / 2), Math.round((y0 + y) / 2), DUSTW[2]);
      if (f.skull) flyingSkull(out, x, y, f.spin * k);
      else flyingBone(out, x, y, f.long, f.spin * k + f.seed);
    } else {
      // (bound: a flash of the fire where it struck and stuck)
      const r = k < 1.12 ? 2 : 1;
      for (let j = -r; j <= r; j++) for (let q = -r; q <= r; q++) if (Math.abs(j) + Math.abs(q) <= r) out.set(to[0] + q, to[1] + j, Math.abs(j) + Math.abs(q) === 0 ? FLAME[4] : FLAME[3]);
    }
  }
  // THE DUST THROWN UP at each heave, and SHAKEN OFF HIM in a cloud as he shudders
  for (const [a, b] of [RISE.heave1, RISE.heave2] as const) {
    const d = clamp01((t - a) / (b - a + 0.15));
    if (d <= 0 || d >= 1) continue;
    for (let n = 0; n < 18; n++) {
      if (hash(n, 4, 1751) < d * 0.9) continue;
      const x = Math.round(ax + (hash(n, 5, 1751) - 0.5) * (60 + 40 * d));
      const y = Math.round(ay - mound - 2 - d * (12 + 18 * hash(n, 6, 1751)));
      out.set(x, y, DUSTW[4]).set(x + 1, y, DUSTW[3]);
    }
  }
  const [S0, S1] = RISE.shake;
  const sk = (t - S0) / (S1 - S0 + 0.1);
  if (sk > 0 && sk < 1 && box.x1 >= box.x0) {
    const cx = (box.x0 + box.x1) / 2;
    const cy = (box.y0 + box.y1) / 2;
    for (let n = 0; n < 70; n++) {
      const start = hash(n, 1, 1761) * 0.35;
      const u = (sk - start) / (0.65 - start * 0.4);
      if (u <= 0 || u >= 1) continue;
      // (from a place on him, flung out and away from his middle, slowing, sinking)
      const sx = box.x0 + (box.x1 - box.x0) * hash(n, 2, 1761);
      const sy = box.y0 + (box.y1 - box.y0) * (0.1 + 0.85 * hash(n, 3, 1761));
      const dx = sx - cx;
      const dy = sy - cy;
      const dl = Math.max(1, Math.hypot(dx, dy));
      const far = (16 + 26 * hash(n, 4, 1761)) * (1 - (1 - u) ** 2);
      const x = Math.round(sx + (dx / dl) * far * 1.3);
      const y = Math.round(sy + (dy / dl) * far * 0.6 + 14 * u * u);
      const c = u < 0.4 ? '#ebe3d1' : u < 0.75 ? DUSTW[4] : DUSTW[3];
      out.set(x, y, c);
      if (u < 0.6) out.set(x + 1, y, c);
      if (hash(n, 5, 1761) < 0.4 && u < 0.5) out.set(x, y + 1, DUSTW[3]);
    }
    // (the cloud rolling out low round his feet)
    for (let n = 0; n < 40; n++) {
      const u = clamp01(sk * 1.3 - hash(n, 6, 1761) * 0.3);
      if (u <= 0 || u >= 1) continue;
      const a = hash(n, 7, 1761) * Math.PI * 2;
      const r = 14 + 34 * (1 - (1 - u) ** 2);
      const x = Math.round(ax + Math.cos(a) * r * 1.3);
      const y = Math.round(ay - 3 + Math.sin(a) * r * 0.35 - 8 * u);
      if (hash(n, 8, 1761) < u * 0.9) continue;
      out.set(x, y, DUSTW[3]).set(x + 1, y, DUSTW[4]).set(x, y - 1, DUSTW[2]);
    }
  }
  return { px: out, lights };
}

/** The golem's pool of light behind it, on the rise's canvas, as far as it has come up. */
export function riseAura(t: number): Light {
  const HC = canvasOf(BREACH_GOLEM);
  const a = HURL_GOLEM.aura;
  return { ...a, x: a.x + RISE_CANVAS.ax - HC.ax, y: a.y + RISE_CANVAS.ay - HC.ay, a: (a.a ?? 0.5) * clamp01((t - RISE.hand) / 0.8) };
}
export const RISE_FPS = 30;
