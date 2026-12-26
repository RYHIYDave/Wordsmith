// FLOOR 4'S DIGGERS' BREACH, ITS FIGURES (docs/gameplay/cell_row_and_diggers_breach.md, 2e and 2f 15, 16). Behind the Godot switch
// BREACH_LOOK (scripts/diggers_breach.gd), off; nothing of the game imports this but the bake (tools/godot_bake_breach_figs.ts).
//
// 15. THE TIDE'S DEAD: the floor's skeleton (art/monster_bones3.ts, the skeleton on the bones: its stand, its plod, its chop, its
//     death, its crawl out of the ground) with A SKIN OF WHITE BONE DUST, the heap's, settled on every upper face of it, and shedding
//     it as it goes (motes of it falling off it, frame by frame). Plain: the dust is bone, not a glow. Two moves of its own:
//       OUT, stumbling out of the breach: it lurches through head down, its left hand braced high on the prop beside it and pushing
//         off, two staggering steps, a stumble caught, and it straightens, its skull coming up to look for him.
//       UP OUT OF THE HEAP: the crawl out of the ground (CRAWL3), but out of the heap's side: the bones it comes up through sliding
//         off it and spilling down round it, dust thrown up, instead of a pit in the floor.
// 16. THE LESSER FLESHMANCER, AT THE BREACH: the mini fleshmancer (art/cultists.ts MINI_FM, all of his: his look, his glide, his
//     fire, his raise, his death) with THE HEM OF HIS ROBE GREY WITH BONE DUST, and three new clips (2e):
//       AT THE HEAP (his stand, at work, 3 s round): turned to the heap, leaning a little over it; kneading his fire; twice round,
//         his right claw dips toward it and lets a drop of his fire fall onto it (the heap answers with a slip of bones: the game's).
//       THE RAISING FROM THE HEAP (2.2 s, his raise aimed): drawn back, the fire in his claws swelling; he throws both claws at the
//         heap (0.8 s) and his fire pours from them down onto it in a stream; the shriek at 1.1 s, his mask flung back, borne up,
//         the stream roaring; held to 1.6; and back.
//       THE SLIDE (1.4 s): turned to the heap he flings both arms up and wide (0.12 s) and holds them, shaking, the fire in his
//         claws flared, his fringe of bones and his mantle's tails lifted in the heap's updraught (to 0.9: the warning); then both
//         hands dragged down in a flash (two frames) as if tearing the heap's face off, his whole body thrown after them, smeared
//         with after-images of his fire along the way they came; a moment bent and spent, the fire in his claws sunk low, his mantle
//         settling (to 1.25); and he straightens.
// What glows on him is the enemy's (his fire, his eyes); nothing on either is cyan.

import { HOLLOWS } from './parting';
import type { Sprite } from '../engine/px';
import { Px } from '../engine/px';
import { MINI_CANVAS, MINI_FM, MINI_FM_LOOK, MINI_RAISE, MINI_REST } from './cultists';
import { fireAt, fleck, fleshmancerBits, pk, rampAt, sampled, stamp, tr, withFmLook } from './fleshmancer';
import type { Pix } from './fleshmancer';
import { hash, toSprite } from './kit';
import type { Painted } from './kit';
import { CRAWL_FPS, CRAWL_TIME, FLAME, inPit } from './mkit';
import { CHOP3, CHOP_HIT, CRAWL3, DIE3_TIME, PLOD3, PLOD_FPS, PLOD_FRAMES, SKELETON3_REST, STAND3, deathOf3, paintSkeleton3 } from './monster_bones3';
import type { SkMove } from './monster_bones3';
import { TILE3, skeletonAt } from './new_mobs3';
import type { Bit, Mob, Moment, Put } from './new_mobs3';
import { CANVAS3 } from './skin';
import type { GameView } from './skin';
import type { Bones, Key3, Motion, V3 } from './skeleton';
import { DUSTW } from './diggers_breach';

const MINI_K = MINI_FM_LOOK.k ?? 0.86;

// =================================================================================================
// BONE DUST: settled on a figure already painted (its upper faces whitened, its seams left dark), and shed from it

const rgbOf = (d: Uint8ClampedArray | Uint8Array, i: number): [number, number, number] => [d[i], d[i + 1], d[i + 2]];
const hex = (r: number, g: number, b: number): string => `#${((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1)}`;
function mixTo(c: [number, number, number], to: string, k: number): string {
  const t = [parseInt(to.slice(1, 3), 16), parseInt(to.slice(3, 5), 16), parseInt(to.slice(5, 7), 16)];
  return hex(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
}
/**
 * THE DEAD'S SKIN OF BONE DUST, on a frame of the skeleton painted (`p`): every pale, unsaturated pixel of it (its bone, its rag,
 * its iron) whitened toward the dust, those on an upper face (the pixel over it empty, or darker) most; its dark seams kept, so
 * that it stays drawn; what glows on it (its eyes, its pink edge) left alone. `shed`: motes of it falling off it this frame
 * (`i`, its place in its loop), plain.
 */
export function dusted(p: Px, i: number, shed: number): void {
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
    const hi = Math.max(...c);
    const lo = Math.min(...c);
    const lum = (c[0] + c[1] + c[2]) / 3;
    // (what glows on it, its eyes and its pink edge, left alone; its dark seams kept; its rag and its iron dusted less)
    if ((c[0] > 170 && c[0] - c[1] > 70) || lum < 34 || deep?.[y * W + x] === 1) continue;
    const sat = hi - lo > 46;
    const up = y > 0 ? (y - 1) * W + x : -1;
    const above = up >= 0 && src[up * 4 + 3] ? deep?.[up] ? 18 : (src[up * 4] + src[up * 4 + 1] + src[up * 4 + 2]) / 3 : -1;
    const top = above < 0 || above < lum - 18;
    // (in patches, so it is a skin and not a wash)
    const patch = hash(x >> 2, y >> 2, 1601) < 0.7;
    const k = sat ? (top ? 0.7 : 0.55) : top ? 0.78 : patch ? 0.58 : 0.4;
    p.set(x, y, mixTo(c, sat ? DUSTW[3] : lum > 120 ? '#ebe3d1' : lum > 80 ? DUSTW[4] : DUSTW[3], k));
  }
  if (x1 < 0 || shed <= 0) return;
  // THE MOTES SHED: falling off it from its middle down, each a pixel or two, drifting
  const fw = x1 - x0 + 1;
  const fh = y1 - y0 + 1;
  const n = Math.round(11 * shed);
  for (let j = 0; j < n; j++) {
    const fall = fh * 0.55;
    const ph = ((i * 0.13 + hash(j, 1, 1603)) % 1 + 1) % 1;
    const x = Math.round(x0 + fw * (0.12 + 0.76 * hash(j, 2, 1603)) + Math.sin(ph * 6 + j) * 1.5);
    const y = Math.round(y0 + fh * 0.35 + fall * ph);
    if (y > y1) continue;
    const c = ph < 0.5 ? DUSTW[4] : DUSTW[3];
    p.set(x, y, c).set(x + 1, y, c).set(x, y + 1, DUSTW[2]);
    if (hash(j, 3, 1603) < 0.5) p.set(x + 1, y + 1, DUSTW[2]);
  }
}

// =================================================================================================
// 15. THE TIDE'S DEAD

/** The pool of light behind it (art/monster_bones3.ts MENACE3, the skeleton's own). */
const MENACE = { x: CANVAS3.ax - 2, y: CANVAS3.ay - 28, r: 40, color: '#ff3a78', a: 0.13 };
const STAND_FRAMES = 12;
const STAND_FPS = 10;
const CHOP_FPS = 30;
const CHOP_AFTER = 0.3;

type P = Partial<Bones>;
/** How long it takes to stumble out of the breach, and frames a second. */
export const OUT_TIME = 1.0;
export const OUT_FPS = 30;
/**
 * OUT OF THE BREACH: it lurches through, bent double and head down, its left hand braced high on the prop at its side; it pushes
 * off from it (0.3 s), staggers two steps, its knees giving; trips and catches itself (0.55), arms flung out; and straightens,
 * its skull coming up to look for him.
 */
function stumble(): Motion {
  const R = SKELETON3_REST;
  const plod = PLOD3.motion.keys;
  /** Its feet, as its plod has them, at twice the plod's speed (lurching). */
  const feetAt = (t: number): P => {
    const n = PLOD_FRAMES;
    const j = Math.floor(((t * PLOD_FPS * 1.6) % n) + n) % n;
    const q = plod[j].pose;
    return { rfx: q.rfx, rfy: q.rfy, rfz: q.rfz, rfp: q.rfp, rft: q.rft, rk: q.rk, lfx: q.lfx, lfy: q.lfy, lfz: q.lfz, lfp: q.lfp, lft: q.lft, lk: q.lk, wAz: q.wAz, wEl: q.wEl };
  };
  const braced: P = { lhIn: 1, lhx: 2.5, lhy: 8.5, lhz: 3.5, le: 36 };
  const pushed: P = { lhIn: 1, lhx: -2, lhy: 6, lhz: -2, le: 20 };
  const flung: P = { lhIn: 1, lhx: 4, lhy: 7, lhz: 2, le: 10, rhIn: 1, rhx: 5, rhy: -6, rhz: 1, re: 10 };
  const hang: P = { lhIn: 0, lhx: R.lhx, lhy: R.lhy, lhz: R.lhz, le: R.le, rhIn: 0, rhx: R.rhx, rhy: R.rhy, rhz: R.rhz, re: R.re };
  const keys: Key3[] = [];
  const N = Math.round(OUT_TIME * OUT_FPS);
  const body = {
    pz: tr([[0, -4.5], [0.3, -3], [0.45, -4.8], [0.55, -5.5], [0.7, -3], [OUT_TIME, R.pz]]),
    px: tr([[0, 1.5], [0.3, 2.5], [0.55, 3], [OUT_TIME, R.px]]),
    pitch: tr([[0, 26], [0.3, 20], [0.5, 24], [0.56, 30], [0.75, 14], [OUT_TIME, R.pitch]]),
    bend: tr([[0, 34], [0.3, 26], [0.5, 30], [0.56, 38], [0.75, 20], [OUT_TIME, R.bend]]),
    roll: tr([[0, 8], [0.2, 10], [0.4, -8], [0.56, -12], [0.75, 4], [OUT_TIME, R.roll]]),
    yaw: tr([[0, 14], [0.3, 6], [0.6, -6], [OUT_TIME, R.yaw]]),
    faceUp: tr([[0, -30], [0.3, -26], [0.56, -34], [0.75, -6], [0.9, 8], [OUT_TIME, R.faceUp]]),
    faceTilt: tr([[0, 16], [0.4, -10], [0.6, 14], [OUT_TIME, R.faceTilt]]),
    faceTurn: tr([[0, 10], [0.5, -8], [0.9, 6], [OUT_TIME, R.faceTurn]]),
    draw: tr([[0, 0.2], [0.55, 0.8], [0.7, 0.3], [0.85, 0.6], [OUT_TIME, R.draw]]),
  };
  const lerpP = (a: P, b: P, k: number): P => {
    const o: Record<string, number> = {};
    for (const f of Object.keys({ ...a, ...b })) {
      const va = (a as Record<string, number>)[f] ?? (R as unknown as Record<string, number>)[f];
      const vb = (b as Record<string, number>)[f] ?? (R as unknown as Record<string, number>)[f];
      o[f] = f.endsWith('In') ? (k < 0.5 ? va : vb) : va + (vb - va) * k;
    }
    return o as P;
  };
  for (let i = 0; i <= N; i++) {
    const t = i / OUT_FPS;
    const arms = t < 0.22 ? braced : t < 0.36 ? lerpP(braced, pushed, (t - 0.22) / 0.14) : t < 0.5 ? lerpP(pushed, flung, (t - 0.36) / 0.14) : t < 0.62 ? flung : lerpP(flung, hang, Math.min(1, (t - 0.62) / 0.3));
    const pose: P = { ...feetAt(t), ...arms };
    for (const [f, fn] of Object.entries(body)) (pose as Record<string, number>)[f] = fn(t);
    // (its feet settling into its stance at the end)
    if (t > 0.8) {
      const k = (t - 0.8) / 0.2;
      for (const f of ['rfx', 'rfy', 'rfz', 'rfp', 'rft', 'rk', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'lk'] as const) {
        const v = (pose as Record<string, number>)[f];
        const r = (R as unknown as Record<string, number>)[f];
        (pose as Record<string, number>)[f] = v + (r - v) * k;
      }
    }
    keys.push({ at: t, pose, ease: 'lin' });
  }
  return { keys };
}
export const OUT3: SkMove = { name: 'The tide stumbles out of the breach', motion: stumble(), rest: SKELETON3_REST };

/** How far down it starts in the heap (picture pixels), as its crawl out of the ground (CRAWL3_TALL). */
const HEAP_TALL = 50;
/**
 * A FIGURE `k` (0..1) of the way up out of the heap's side at (ax, ay): as inPit (art/mkit.ts), in two heaves, struggling between,
 * but the bones it comes up through are the heap's: a mound of them before it, sliding off it and spilling down round it as it comes,
 * dust thrown up; the mound sinks back as it steps clear.
 */
export function inHeap(fig: Painted, k: number, ax: number, ay: number, tall: number): Painted {
  const cl = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (u: number): number => u * u * (3 - 2 * u);
  const part = (a: number, b: number): number => cl((k - a) / (b - a));
  const heave1 = ease(part(0.12, 0.42));
  const heave2 = ease(part(0.52, 0.82));
  const struggle = Math.sin(part(0.42, 0.52) * Math.PI) * 2;
  const depth = Math.round(tall * (1 - 0.4 * heave1 - 0.6 * heave2) + struggle);
  const W = fig.px.w;
  const H = fig.px.h;
  const out = new Px(W, H);
  // (the mound of the heap's bones it breaks up through: highest as it heaves, sinking as it steps clear)
  const mound = 9 * (1 - ease(part(0.84, 1))) * (0.6 + 0.4 * ease(part(0, 0.15)));
  const rx = 22;
  const front = (x: number): number => {
    const u = (x + 0.5 - ax) / rx;
    return Math.abs(u) < 1 ? ay - mound * Math.sqrt(1 - u * u) + 3 : ay;
  };
  for (let y = 0; y < H; y++) {
    const ny = y + depth;
    if (ny >= H) continue;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (fig.px.d[i + 3] === 0) continue;
      if (depth > 0 && ny > front(x)) continue;
      const j = (ny * W + x) * 4;
      out.d.set(fig.px.d.subarray(i, i + 4), j);
    }
  }
  const BONE: readonly string[] = ['#332c29', '#53493f', '#706352', '#8e7f69'];
  if (mound > 0.5) {
    // the mound before it: bones end-on and across, lit on their upper sides
    for (let x = Math.floor(ax - rx); x <= Math.ceil(ax + rx); x++) {
      const top = Math.round(front(x));
      for (let y = top; y <= ay + 3; y++) {
        // (short bones lying across, in rows: their ends lit, gaps dark between them; dust white over the top)
        const seg = Math.floor((x + hash(0, y, 1611) * 6) / 5);
        const at = (x + Math.floor(hash(0, y, 1611) * 6)) % 5;
        const h = hash(seg, y, 1612);
        const c = y === top ? DUSTW[4] : y === top + 1 ? DUSTW[3] : at === 4 || h < 0.12 ? '#0a090d' : at === 0 ? BONE[3] : h < 0.45 ? BONE[1] : BONE[2];
        out.set(x, y, c);
      }
    }
  }
  // bones sliding off it as it heaves, tumbling down and out either side
  for (let n = 0; n < 10; n++) {
    const s = part(0.1 + hash(n, 1, 1613) * 0.6, 0.35 + hash(n, 1, 1613) * 0.6);
    if (s <= 0 || s >= 1) continue;
    const side = n % 2 ? 1 : -1;
    const x = Math.round(ax + side * (4 + s * (12 + 8 * hash(n, 2, 1613))));
    const y = Math.round(ay - mound - 6 * (1 - s) + 10 * s * s);
    const long = 3 + Math.floor(hash(n, 3, 1613) * 3);
    const tip = Math.round(s * 4 + n) % 2;
    for (let q = 0; q < long; q++) out.set(x + q * side * (tip ? 1 : 0), y + (tip ? 0 : q), q === 0 ? BONE[3] : BONE[2]);
  }
  // the dust thrown up at each heave
  for (const [a, b] of [[0.14, 0.45], [0.52, 0.85]] as const) {
    const d = part(a, b);
    if (d <= 0 || d >= 1) continue;
    for (let n = 0; n < 14; n++) {
      if (hash(n, 4, 1615) < d * 0.9) continue;
      const x = Math.round(ax + (hash(n, 5, 1615) - 0.5) * (30 + 20 * d));
      const y = Math.round(ay - mound - 2 - d * (10 + 14 * hash(n, 6, 1615)));
      out.set(x, y, DUSTW[4]).set(x + 1, y, DUSTW[3]);
    }
  }
  return { px: out, lights: fig.lights };
}

/** Its lists, as the floor's skeleton's in the game and its two of its own: [name, frames a second]. */
export const DEAD_LISTS: readonly [string, number][] = [['idle', STAND_FPS], ['walk', PLOD_FPS], ['attack', CHOP_FPS], ['die', 20], ['crawl', CRAWL_FPS], ['out', OUT_FPS], ['heapOut', CRAWL_FPS]];
/** THE TIDE'S DEAD, seen one way round: every list of it, frame by frame, dusted. */
export function tideDead(view: GameView): Sprite[][] {
  const fig = (m: SkMove, t: number, i: number, shed: number, aura = true): Sprite => {
    const p = paintSkeleton3(m, t, view);
    dusted(p.px, i, shed);
    return toSprite(p, aura ? MENACE : null, CANVAS3.ax, CANVAS3.ay);
  };
  const idle = Array.from({ length: STAND_FRAMES }, (_, i) => fig(STAND3, i / STAND_FPS, i, 0.4));
  const walk = Array.from({ length: PLOD_FRAMES }, (_, i) => fig(PLOD3, i / PLOD_FPS, i, 1));
  const chopN = Math.round((CHOP_HIT + CHOP_AFTER) * CHOP_FPS) + 1;
  const attack = Array.from({ length: chopN }, (_, i) => fig(CHOP3, i / CHOP_FPS, i, 0.6));
  const dieN = Math.round(DIE3_TIME * 20) + 1;
  const die = Array.from({ length: dieN }, (_, i) => {
    const p = deathOf3(i / (dieN - 1), view);
    dusted(p.px, i, i < dieN / 2 ? 1 : 0);
    return toSprite(p, null, CANVAS3.ax, CANVAS3.ay);
  });
  const crawlN = Math.round(CRAWL_TIME * CRAWL_FPS) + 1;
  const outOf = (heap: boolean) => Array.from({ length: crawlN }, (_, i) => {
    const k = i / (crawlN - 1);
    const p = paintSkeleton3(CRAWL3, k * CRAWL_TIME, view);
    dusted(p.px, i, 0.5);
    const placed = (heap ? inHeap : inPit)(p, k, CANVAS3.ax, CANVAS3.ay, HEAP_TALL);
    return toSprite(placed, null, CANVAS3.ax, CANVAS3.ay);
  });
  const outN = Math.round(OUT_TIME * OUT_FPS) + 1;
  const out = Array.from({ length: outN }, (_, i) => fig(OUT3, i / OUT_FPS, i, 1.4));
  return [idle, walk, attack, die, outOf(false), out, outOf(true)];
}
// =================================================================================================
// 16. THE LESSER FLESHMANCER, AT THE BREACH

const R = MINI_REST;
const K = MINI_K;
const tremble = (t: number, a: number, k: number): number => a * (Math.sin(t * 37 + k) * 0.6 + Math.sin(t * 23 + 2 * k) * 0.4);

/** AT THE HEAP: his stand there, 3 s round (30 frames at ten a second); the drops of his fire let fall onto it, when (seconds). */
export const AT_HEAP = { long: 3.0, drops: [0.9, 2.35], fall: 0.4 } as const;
function atHeap(): Motion {
  const L = AT_HEAP.long;
  const dip = (t: number): number => {
    let v = 0;
    for (const d of AT_HEAP.drops) v = Math.max(v, Math.exp(-(((t - d + 0.08) / 0.16) ** 2)));
    return v;
  };
  const keys = sampled(L, {
    pz: (t) => R.pz + 2.2 * K * Math.sin((t / L) * Math.PI * 2 - 1.7) - 1.2 * dip(t),
    px: (t) => 0.8 + 0.4 * Math.sin((t / L) * Math.PI * 2 + 2) + 1.2 * dip(t),
    pitch: (t) => R.pitch + 7 + 1 * Math.sin((t / L) * Math.PI * 2 + 0.5) + 5 * dip(t),
    bend: (t) => R.bend + 9 + 1.2 * Math.sin((t / L) * Math.PI * 2) + 6 * dip(t),
    roll: (t) => 1.2 * Math.sin((t / L) * Math.PI * 2 + 1.2),
    twist: (t) => R.twist + 2 * Math.sin((t / L) * Math.PI * 4 + 0.3) - 6 * dip(t),
    faceUp: (t) => R.faceUp - 10 + 3 * Math.sin((t / L) * Math.PI * 4) - 6 * dip(t),
    faceTurn: (t) => R.faceTurn + 6 * Math.sin((t / L) * Math.PI * 2 - 0.6),
    faceTilt: (t) => 4 * Math.sin((t / L) * Math.PI * 2 + 2.2),
    // (the left claw kneading the fire before him, turning it over and over)
    lhx: (t) => 6 * K + 1.6 * K * Math.sin((t / L) * Math.PI * 8),
    lhy: (t) => 5 * K + 1.2 * K * Math.cos((t / L) * Math.PI * 8),
    lhz: (t) => -2 * K + 1.6 * K * Math.sin((t / L) * Math.PI * 8 + 1),
    le: () => 40,
    // (the right claw with it, and twice round dipping out over the heap, letting a drop of it fall)
    rhx: (t) => 5 * K + 1.2 * K * Math.sin((t / L) * Math.PI * 8 + 2) + 8 * K * dip(t),
    rhy: (t) => -6 * K + 1.0 * K * Math.cos((t / L) * Math.PI * 8 + 2) + 2 * K * dip(t),
    rhz: (t) => -1 * K + 1.4 * K * Math.sin((t / L) * Math.PI * 8 + 3) - 5 * K * dip(t),
    re: (t) => 40 - 22 * dip(t),
    draw: (t) => 0.5 + 0.3 * Math.sin((t / L) * Math.PI * 8),
    pAz: (t) => 1.2 + 0.3 * Math.max(0, Math.sin((t / L) * Math.PI * 8)) - 0.3 * dip(t),
    pt: (t) => 0.3 + 0.15 * Math.sin((t / L) * Math.PI * 6),
    gale: (t) => 0.12 + 0.08 * Math.sin((t / L) * Math.PI * 4 + 1),
  }, { prop: 0, pEl: 0 });
  return { keys, loop: 0 };
}

/** THE RAISING FROM THE HEAP: its moments (seconds): drawn back, the throw, the pour from to, the shriek (the dead come up), held, done. */
export const HEAP_RAISE = { long: 2.2, back: 0.45, throw: 0.8, pourTo: 1.6, shriek: MINI_RAISE.rise, hold: MINI_RAISE.hold } as const;
function heapRaise(): Motion {
  const { long: L, back: BK, throw: TH, shriek: SH, hold: HD } = HEAP_RAISE;
  const held = (t: number): number => rampAt(t, TH, TH + 0.06) * (1 - rampAt(t, HD - 0.05, HD + 0.05));
  const keys = sampled(L, {
    pz: (t) => tr([[0, R.pz], [BK, R.pz + 3], [TH - 0.12, R.pz + 4], [TH, R.pz - 2], [SH - 0.1, R.pz], [SH, R.pz + 7], [HD, R.pz + 6], [2.0, R.pz + 1], [L, R.pz]])(t) + tremble(t, 0.8, 1) * held(t),
    px: tr([[0, 0], [BK, -2.5 * K], [TH - 0.12, -3 * K], [TH, 3 * K], [HD, 2.5 * K], [L, 0]]),
    pitch: (t) => tr([[0, R.pitch], [BK, R.pitch - 9], [TH - 0.12, R.pitch - 11], [TH, R.pitch + 16], [SH - 0.1, R.pitch + 14], [SH, R.pitch - 4], [HD, R.pitch - 2], [2.0, R.pitch + 2], [L, R.pitch]])(t),
    bend: (t) => tr([[0, R.bend], [BK, R.bend - 12], [TH - 0.12, R.bend - 14], [TH, R.bend + 22], [SH - 0.1, R.bend + 18], [SH, R.bend - 6], [HD, R.bend - 4], [2.0, R.bend + 2], [L, R.bend]])(t) + tremble(t, 1.2, 2) * held(t),
    twist: tr([[0, R.twist], [BK, R.twist - 14], [TH, R.twist + 4], [L, R.twist]]),
    faceUp: tr([[0, R.faceUp], [BK, R.faceUp + 4], [TH, R.faceUp - 16], [SH - 0.1, R.faceUp - 14], [SH, R.faceUp + 34], [HD, R.faceUp + 30], [2.0, R.faceUp + 2], [L, R.faceUp]]),
    lhx: tr([[0, R.lhx], [BK, -3 * K], [TH - 0.12, -3.5 * K], [TH, 15 * K], [HD, 14 * K], [2.0, 5 * K], [L, R.lhx]]),
    lhy: tr([[0, R.lhy], [BK, 9 * K], [TH, 3.5 * K], [HD, 4 * K], [L, R.lhy]]),
    lhz: (t) => tr([[0, R.lhz], [BK, 6 * K], [TH - 0.12, 7 * K], [TH, -5 * K], [HD, -4 * K], [2.0, 0], [L, R.lhz]])(t) + tremble(t, 0.9, 3) * held(t),
    le: tr([[0, R.le], [BK, 70], [TH, 12], [HD, 14], [L, R.le]]),
    rhx: tr([[0, R.rhx], [BK, -3 * K], [TH - 0.12, -3.5 * K], [TH, 15 * K], [HD, 14 * K], [2.0, 5 * K], [L, R.rhx]]),
    rhy: tr([[0, R.rhy], [BK, -9 * K], [TH, -3.5 * K], [HD, -4 * K], [L, R.rhy]]),
    rhz: (t) => tr([[0, R.rhz], [BK, 6 * K], [TH - 0.12, 7 * K], [TH, -5 * K], [HD, -4 * K], [2.0, 0], [L, R.rhz]])(t) + tremble(t, 0.9, 4) * held(t),
    re: tr([[0, R.re], [BK, 70], [TH, 12], [HD, 14], [L, R.re]]),
    draw: tr([[0, R.draw], [BK, 0.9], [TH, 0.3], [HD, 0.3], [L, R.draw]]),
    pAz: tr([[0, 1], [BK, 1.8], [TH - 0.12, 2.1], [TH, 1.6], [HD, 1.6], [2.0, 1], [L, 1]]),
    pt: tr([[0, 0], [BK, 0.6], [TH, 1], [HD, 1], [2.0, 0.2], [L, 0]]),
    gale: (t) => tr([[0, 0], [BK, 0.3], [TH, 1], [SH, 0.8], [SH + 0.05, 1.1], [HD, 0.7], [2.0, 0.2], [L, 0]])(t) + 0.2 * Math.sin(t * 17) * held(t),
  }, { prop: 3, pEl: 0 });
  return { keys, hit: SH };
}

/** THE SLIDE: its moments (seconds): flung up, held to (the warning), the strike (the flash), spent to, done. */
export const SLIDE_CLIP = { long: 1.4, up: 0.12, strike: 0.9, hit: 0.96, spent: 1.25 } as const;
function slide(): Motion {
  const { long: L, up: UP, strike: ST, hit: HT, spent: SP } = SLIDE_CLIP;
  const held = (t: number): number => rampAt(t, UP, UP + 0.05) * (1 - rampAt(t, ST - 0.02, ST));
  const keys = sampled(L, {
    pz: (t) => tr([[0, R.pz], [UP, R.pz + 7], [ST, R.pz + 8], [HT, R.pz - 7], [1.05, R.pz - 8], [SP, R.pz - 5], [L, R.pz]])(t) + tremble(t, 0.8, 1) * held(t),
    px: tr([[0, 0], [UP, -1.5 * K], [ST, -2 * K], [HT, 4 * K], [SP, 3 * K], [L, 0]]),
    pitch: (t) => tr([[0, R.pitch], [UP, R.pitch - 12], [ST, R.pitch - 13], [HT, R.pitch + 24], [1.05, R.pitch + 26], [SP, R.pitch + 18], [L, R.pitch]])(t) + tremble(t, 1, 5) * held(t),
    bend: (t) => tr([[0, R.bend], [UP, R.bend - 16], [ST, R.bend - 17], [HT, R.bend + 32], [1.05, R.bend + 34], [SP, R.bend + 24], [L, R.bend]])(t) + tremble(t, 1.5, 2) * held(t),
    roll: (t) => tremble(t, 1.4, 6) * held(t),
    faceUp: tr([[0, R.faceUp], [UP, R.faceUp + 26], [ST, R.faceUp + 28], [HT, R.faceUp - 22], [SP, R.faceUp - 16], [L, R.faceUp]]),
    // (both arms flung up and wide, held; dragged down before him in the flash, low and forward, spent)
    lhx: tr([[0, R.lhx], [UP, 1.5 * K], [ST, 1 * K], [HT, 14 * K], [1.05, 13 * K], [SP, 9 * K], [L, R.lhx]]),
    lhy: tr([[0, R.lhy], [UP, 15 * K], [ST, 15.5 * K], [HT, 4 * K], [SP, 5 * K], [L, R.lhy]]),
    lhz: (t) => tr([[0, R.lhz], [UP, 15 * K], [ST, 16 * K], [HT, -15 * K], [1.05, -16 * K], [SP, -12 * K], [L, R.lhz]])(t) + tremble(t, 1.0, 3) * held(t),
    le: tr([[0, R.le], [UP, 64], [ST, 66], [HT, 8], [SP, 12], [L, R.le]]),
    rhx: tr([[0, R.rhx], [UP, 1.5 * K], [ST, 1 * K], [HT, 14 * K], [1.05, 13 * K], [SP, 9 * K], [L, R.rhx]]),
    rhy: tr([[0, R.rhy], [UP, -15 * K], [ST, -15.5 * K], [HT, -4 * K], [SP, -5 * K], [L, R.rhy]]),
    rhz: (t) => tr([[0, R.rhz], [UP, 15 * K], [ST, 16 * K], [HT, -15 * K], [1.05, -16 * K], [SP, -12 * K], [L, R.rhz]])(t) + tremble(t, 1.0, 4) * held(t),
    re: tr([[0, R.re], [UP, 64], [ST, 66], [HT, 8], [SP, 12], [L, R.re]]),
    draw: tr([[0, R.draw], [UP, 0.9], [ST, 0.95], [HT, 0.1], [SP, 0.05], [L, R.draw]]),
    // (the fire in his claws flared while he holds; sunk low, spent)
    pAz: tr([[0, 1], [UP, 2.3], [ST, 2.4], [HT, 1.6], [1.05, 0.7], [SP, 0.6], [L, 1]]),
    pt: tr([[0, 0], [UP, 1], [ST, 1], [HT, 0.6], [SP, 0.1], [L, 0]]),
    // (the heap's updraught lifting his fringe and tails while he holds; settling after)
    gale: (t) => tr([[0, 0], [UP, 0.9], [ST, 1], [HT, 1.2], [1.1, 0.6], [SP, 0.2], [L, 0]])(t) + 0.25 * Math.sin(t * 19) * held(t),
    out: tr([[0, 0], [ST, 0], [HT, 0.35], [1.1, 0.1], [L, 0]]),
  }, { prop: 0, pEl: 0 });
  return { keys, hit: HT };
}

const MOVE_NAMES = {
  atHeap: 'The lesser fleshmancer at the heap, kneading his fire',
  heapRaise: 'The lesser fleshmancer raises the dead out of the heap',
  slide: 'The lesser fleshmancer brings the heap down',
} as const;

/** What is drawn about him for his new clips: the drop of fire let fall; the stream poured onto the heap; the after-images of his claws in the slide's flash. */
function breachBits(st: Parameters<NonNullable<Mob['bits']>>[0], m: Moment): Bit[] {
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => {
    bits.push({ part, piece, shape });
  };
  const { s, t } = m;
  const ph = t * 9;
  const fwd = (p: V3, along: number, down: number): V3 => [p[0] + along, p[1], Math.max(0, p[2] - down)];
  if (m.move === MOVE_NAMES.atHeap) {
    // A DROP OF HIS FIRE let fall from his right claw onto the heap before him
    for (const d of AT_HEAP.drops) {
      const k = (t - d) / AT_HEAP.fall;
      if (k < 0 || k > 1) continue;
      const from = s.handR;
      const p: V3 = [from[0] + TILE3 * 0.5 * k, from[1], Math.max(1, from[2] * (1 - k * k))];
      fireAt(st, put, p, 8 * (1 - k * 0.3), 3, ph, 1.1, 41, undefined, false);
      if (k > 0.75) fireAt(st, put, [p[0], p[1], 0.5], 6 + (10 * (k - 0.75)) / 0.25, 4, ph + 1, 1.1, 43, undefined, true);
    }
  }
  if (m.move === MOVE_NAMES.heapRaise) {
    // HIS FIRE POURING from between his claws, arcing down onto the heap before him
    const pour = rampAt(t, HEAP_RAISE.throw - 0.02, HEAP_RAISE.throw + 0.06) * (1 - rampAt(t, HEAP_RAISE.pourTo - 0.1, HEAP_RAISE.pourTo + 0.1));
    if (pour > 0.05) {
      const mid: V3 = [(s.handL[0] + s.handR[0]) / 2, (s.handL[1] + s.handR[1]) / 2, (s.handL[2] + s.handR[2]) / 2];
      const reach = TILE3 * 1.6;
      const roar = t > HEAP_RAISE.shriek ? 1.3 : 1;
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const p = fwd(mid, reach * u, mid[2] * u * u);
        fireAt(st, put, p, (4 + 3 * Math.sin(ph + i)) * pour * roar, 2.6 * roar, ph + i * 0.7, 1.1, 50 + i, undefined, i === 8);
      }
      fireAt(st, put, fwd(mid, reach, mid[2]), 12 * pour * roar, 5, ph + 3, 1.2, 61, undefined, true);
      put('glow', 'glow', { k: 'glow', p: fwd(mid, reach * 0.6, mid[2] * 0.5), c: FLAME[3], r: 30, a: 0.35 * pour });
    }
  }
  if (m.move === MOVE_NAMES.slide) {
    // AFTER-IMAGES: his claws' fire smeared along the way they came down, in the flash and a frame after
    const smear = rampAt(t, SLIDE_CLIP.strike - 0.01, SLIDE_CLIP.strike + 0.02) * (1 - rampAt(t, SLIDE_CLIP.hit + 0.04, SLIDE_CLIP.hit + 0.12));
    if (smear > 0.05) {
      for (const hand of ['handL', 'handR'] as const) {
        const pix: Pix = new Map();
        let last: [number, number] | null = null;
        const N = 10;
        for (let i = 0; i <= N; i++) {
          const tt = Math.max(0, Math.min(t, SLIDE_CLIP.hit) - (SLIDE_CLIP.hit - SLIDE_CLIP.strike + 0.04) * (1 - i / N));
          const q = skeletonAt(BREACH_FM, 'slide', tt)[hand];
          const [x, y] = st.at(q);
          if (last) {
            const steps = Math.max(1, Math.ceil(Math.hypot(x - last[0], y - last[1])));
            for (let k = 0; k <= steps; k++) {
              const cx = Math.round(last[0] + ((x - last[0]) * k) / steps);
              const cy = Math.round(last[1] + ((y - last[1]) * k) / steps);
              const age = 1 - (i - 1 + k / steps) / N;
              const w = age < 0.35 ? 2 : 1;
              for (let dx = -w; dx <= w; dx++) {
                if (hash(cx + dx, cy, 1621) < age * 0.6 * (1 / smear)) continue;
                pix.set(pk(cx + dx, cy), age < 0.3 ? FLAME[4] : age < 0.6 ? FLAME[3] : FLAME[2]);
              }
            }
          }
          last = [x, y];
        }
        stamp(st, put, 'smear', 'smear', pix, add3(s[hand], [0, 0, 0]));
      }
      put('glow', 'glow', { k: 'glow', p: s.ribs, c: FLAME[3], r: 34, a: 0.4 * smear });
    }
    // embers flung up off his claws while he holds them up in the updraught
    const hold = rampAt(t, SLIDE_CLIP.up, SLIDE_CLIP.up + 0.1) * (1 - rampAt(t, SLIDE_CLIP.strike - 0.05, SLIDE_CLIP.strike));
    for (let i = 0; i < 6 && hold > 0.1; i++) {
      const hand = i % 2 ? s.handL : s.handR;
      const life = (((t * 1.7 + hash(i, 1, 1623)) % 1) + 1) % 1;
      fleck(st, put, [hand[0] + (hash(i, 2, 1623) - 0.5) * 4, hand[1] + (hash(i, 3, 1623) - 0.5) * 4, hand[2] + 2 + life * 16], life < 0.4 ? FLAME[3] : FLAME[2], i * 1.3 + Math.floor(t * 5), 'embers', i % 2 ? 1 : -1);
    }
  }
  return bits;
}
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** THE LESSER FLESHMANCER AT THE BREACH: the mini fleshmancer, all of his, and his three new clips. */
export const BREACH_FM: Mob = {
  ...MINI_FM,
  id: 'breachFleshmancer',
  name: 'The lesser fleshmancer, at the breach',
  bits: (st, m) => [...withFmLook(MINI_FM_LOOK, () => fleshmancerBits(st, m)), ...breachBits(st, m)],
  more: {
    ...MINI_FM.more,
    atHeap: { name: MOVE_NAMES.atHeap, motion: atHeap(), rest: MINI_REST },
    heapRaise: { name: MOVE_NAMES.heapRaise, motion: heapRaise(), rest: MINI_REST },
    slide: { name: MOVE_NAMES.slide, motion: slide(), rest: MINI_REST },
  },
};

/** His robe's, mantle's and hood's colours (art/cultists.ts MINI_RAMPS), for finding his hem in a frame. */
const ROBE_COLOURS = new Set(['#140a18', '#30183a', '#4e2c5c', '#180c1e', '#3a1e44', '#5c3a68', '#2a0a22', '#5a1844', '#82285e']);
/**
 * THE HEM OF HIS ROBE GREY WITH BONE DUST, on a frame of him painted: in every column, the lowest run of his robe's colours,
 * from its hem up, greyed toward the dust (most at the very hem, in patches higher), its tones kept.
 */
export function dustyHem(p: Px): void {
  const W = p.w;
  const H = p.h;
  const robeAt = (x: number, y: number): string | null => {
    const c = p.get(x, y);
    return c && ROBE_COLOURS.has(c.slice(0, 7)) ? c.slice(0, 7) : null;
  };
  for (let x = 0; x < W; x++) {
    let y = H - 1;
    while (y >= 0 && !robeAt(x, y)) y--;
    if (y < 0) continue;
    for (let d = 0; d < 11 && y - d >= 0; d++) {
      const c = robeAt(x, y - d);
      if (!c) break;
      const rgb: [number, number, number] = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
      const lum = (rgb[0] + rgb[1] + rgb[2]) / 3;
      const to = lum > 50 ? DUSTW[4] : lum > 30 ? DUSTW[3] : DUSTW[2];
      const k = d < 3 ? 0.78 : d < 6 ? (hash(x >> 1, (y - d) >> 1, 1631) < 0.6 ? 0.6 : 0.35) : hash(x >> 1, (y - d) >> 1, 1633) < 0.35 ? 0.35 : 0;
      if (k > 0) p.set(x, y - d, mixTo(rgb, to, k));
    }
  }
}
export { MINI_CANVAS };
