// FLOOR 10'S WAY IN TO ITS BOSS (the Godot game; his words, 15 Dec 2026: “The entrance to the level 10 boss is very abrupt, and
// it's the only thing that has like a different arena, I guess, except for maybe the moth. But it needs to have some sort of
// transition, like door, pathway, something that says like, hey, you're about to go in and fight a boss.”).
//
// Two pictures, the same on every laying of floor 10 (godot/scripts/act1/f10_gate.gd sets them where each laying's landing is):
//   - THE CAUSEWAY: a straight deck of the fen's own wood, as the walkways are painted (tools/godot_f10_walkways.ts: planks across
//     it on their runners, nails, slime and moss at their ends, piles at its edges with rope lashed round them, the water's rings,
//     the deck's soft shadow), running from the clearing's edge up the screen (the world's -x and -y together) out over the water;
//     its far end thinning away, planks gone here and there and the last of it faded, into the mist the game draws over it.
//   - THE GATEWAY at its mouth: two of the cult's standing stones of the quarry's stone (art/floor10.ts OBSTONE, as its obelisks),
//     each on a plinth of the ruin's stone, slime at their feet, a beam of the fen's wet wood laid across their tops and lashed with
//     rope; down each stone's face toward the clearing the cult's marks cut and burning in its fire (art/mkit.ts FLAME: pink to gold,
//     the enemy's glow; nothing cyan).
// Written to godot/assets/f10gate/: causeway.png, gate.png and gate.json (where each picture lies from the gate's middle).
//   npx tsx tools/godot_f10_gate.ts            (then: godot --headless --path godot --import)
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { Scene, toneAt } from '../src/art/floor4';
import type { V3 } from '../src/art/floor4';
import { IRON, ROPE } from '../src/art/floor6';
import { shriekAt } from '../src/art/floor5';
import { BOARD, MOSS, RING, RINGDARK, RUIN, SLIME, WETWOOD } from '../src/art/floor10';
import { FLAME } from '../src/art/mkit';
import { INK, hash } from '../src/art/kit';
import type { Ramp } from '../src/art/kit';

const OUT = 'godot/assets/f10gate';
/** The quarry's stone, weathered by the fen (art/floor10.ts OBSTONE, not exported there). */
const OBSTONE: Ramp = ['#3c3644', '#504956', '#665e68', '#7c7378', '#90867f'];

/** How long the causeway is, tiles, from the gate's middle; how wide (as act1/f10_gate.gd has them). */
export const LEN = 13.0;
export const WIDTH = 3.0;
const HALF = WIDTH / 2;
/** Where its planks begin (a little back on the clearing's mud) and where they thin away. */
const FROM = -0.7;
const THIN = LEN - 3.2;
/** The gateway's stones: how far either side of the middle, tiles; how tall, picture pixels. */
const STONE_OUT = HALF + 0.62;
const STONE_H = 124;

/** World units to a tile, the water's height in the picture, the deck over it (as the walkways). */
const U = 40;
const D = 10;
const DECK = 4;
const THICK = 2.8;
const PLANK = 0.29;
const PITCH = 0.335;

type P2 = [number, number];
const R2 = Math.SQRT1_2;
/** The way along it (up the screen) and across it (to the screen's right). */
const T: P2 = [-R2, -R2];
const N: P2 = [R2, -R2];
const W = (s: number, a: number): P2 => [T[0] * s + N[0] * a, T[1] * s + N[1] * a];

/** A picture cropped to what is painted in it: [its pixels, its width and height, how far in its top left now lies]. */
function crop(o: Uint8ClampedArray, w: number, h: number): { d: Uint8ClampedArray; w: number; h: number; dx: number; dy: number } {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (o[(y * w + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cw = x1 - x0 + 1;
  const ch = y1 - y0 + 1;
  const d = new Uint8ClampedArray(cw * ch * 4);
  for (let y = 0; y < ch; y++) d.set(o.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + cw) * 4), y * cw * 4);
  return { d, w: cw, h: ch, dx: x0, dy: y0 };
}

function png(w: number, h: number, rgba: Uint8ClampedArray): Uint8Array {
  const raw = new Uint8Array((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const be = (n: number): number[] => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const chunk = (type: string, data: Uint8Array): number[] => {
    const td = new Uint8Array(4 + data.length);
    for (let i = 0; i < 4; i++) td[i] = type.charCodeAt(i);
    td.set(data, 4);
    return [...be(data.length), ...td, ...be(crc32(td) >>> 0)];
  };
  const ihdr = new Uint8Array([...be(w), ...be(h), 8, 6, 0, 0, 0]);
  return new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, ...chunk('IHDR', ihdr), ...chunk('IDAT', deflateSync(raw, { level: 9 })), ...chunk('IEND', new Uint8Array(0))]);
}

const clampI = (n: number): number => Math.max(0, Math.min(4, n));
const tone = (r: Ramp, i: number): string => r[clampI(i)];
const fr = (t: number): number => t - Math.floor(t);

/** A picture's frame: the box of world points it holds (tiles, from the gate's middle), its scene and where (0, 0) on the water falls in it. */
function frame(pts: P2[], margin: number, top: number): { S: Scene; under: Px; x0: number; y0: number; pw: number; ph: number; ox: number; oy: number } {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs) - margin;
  const x1 = Math.max(...xs) + margin;
  const y0 = Math.min(...ys) - margin;
  const y1 = Math.max(...ys) + margin;
  const ox = Math.ceil((y1 - y0) * 32) + 2;
  const oy = top + 2;
  const pw = Math.ceil((x1 - x0 + y1 - y0) * 32) + 4;
  const ph = Math.ceil((x1 - x0 + y1 - y0) * 16) + top + 4;
  return { S: new Scene(new Px(pw, ph), ox, oy), under: new Px(pw, ph), x0, y0, pw, ph, ox, oy };
}

/** The scene and what lies under it on the water, made one picture, the indigo seam round what stands; `fade(x, y)` its alpha. */
function finish(S: Scene, under: Px, pw: number, ph: number, fade?: (x: number, y: number) => number): Uint8ClampedArray {
  S.seams();
  const out = new Px(pw, ph);
  out.d.set(under.d);
  const d = S.p.d;
  const o = out.d;
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const i = (y * pw + x) * 4;
      if (d[i + 3] > 0) {
        o[i] = d[i];
        o[i + 1] = d[i + 1];
        o[i + 2] = d[i + 2];
        o[i + 3] = 255;
      } else if ((x > 0 && d[i - 1] > 0) || (x < pw - 1 && d[i + 7] > 0) || (y > 0 && d[i - pw * 4 + 3] > 0) || (y < ph - 1 && d[i + pw * 4 + 3] > 0)) {
        out.set(x, y, INK);
      }
    }
  }
  if (fade) {
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
      const i = (y * pw + x) * 4 + 3;
      if (o[i] > 0) o[i] = Math.round(o[i] * Math.max(0, Math.min(1, fade(x, y))));
    }
  }
  return o;
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE CAUSEWAY

function causeway(): { file: string; at: P2; size: P2; planks: number; piles: number } {
  const ends = [W(FROM, -HALF), W(FROM, HALF), W(LEN, -HALF), W(LEN, HALF)];
  const F = frame(ends, HALF + 0.4, Math.ceil(D + DECK + 14));
  const { S, under, x0, y0, pw, ph } = F;
  const Wd = (x: number, y: number, z: number): V3 => [(x - x0) * U, (y - y0) * U, z];
  const seed = 5150;
  let id = 1;
  let planks = 0;
  const stringerAt = [-(HALF - 0.36), 0, HALF - 0.36];
  // (the planks: from the clearing's mud to its far end; past THIN more and more of them gone, as old work runs out into the fen)
  for (let s = FROM + PITCH / 2, k = 0; s < LEN; s += PITCH, k++) {
    if (s > THIN && hash(k, 30, seed) < ((s - THIN) / (LEN - THIN)) * 0.75) continue;
    planks++;
    const p = W(s, 0);
    const yaw = (hash(k, 2, seed) - 0.5) * 0.035;
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const A0: V3 = [N[0] * cy - T[0] * sy, N[1] * cy - T[1] * sy, 0];
    const A1: V3 = [T[0] * cy + N[0] * sy, T[1] * cy + N[1] * sy, 0];
    const lo = HALF + (hash(k, 3, seed) - 0.5) * 0.16;
    const hi = HALF + (hash(k, 4, seed) - 0.5) * 0.16;
    const mid = (hi - lo) / 2;
    const half = (lo + hi) / 2;
    const c = Wd(p[0] + N[0] * mid, p[1] + N[1] * mid, D + DECK - THICK / 2);
    const kind = hash(k, 5, seed);
    const ramp: Ramp = kind < 0.16 ? WETWOOD : BOARD;
    const bias = kind > 0.93 ? 1 : kind < 0.05 ? -1 : 0;
    const wear = Math.sin(k * 0.37 + seed) * 0.5 + 0.5;
    const crack = hash(k, 6, seed) < 0.12 ? 0.25 + hash(k, 7, seed) * 0.5 : -1;
    const pw2 = (PLANK / 2) * (0.92 + hash(k, 8, seed) * 0.12);
    S.box(c, [A0, A1, [0, 0, 1]], [half * U, pw2 * U, THICK / 2], (face, u, v, n) => {
      if (face === 4) {
        const across = (u - 0.5) * 2 * half;
        const edgeIn = half - Math.abs(across);
        let i = 2 + bias;
        if (Math.abs(across) < 0.5 + wear * 0.5 && hash(Math.floor(u * 8), k, seed + 9) < 0.3 + wear * 0.5) i += 1;
        const g = fr(v * 2.6 + hash(k, 9, seed) + Math.sin(u * 7 + k) * 0.18);
        if (g < 0.16) i -= 1;
        if (crack > 0 && Math.abs(v - crack) < 0.07 && Math.abs(across - (hash(k, 10, seed) - 0.5) * 2) < 1.1) return tone(ramp, i - 2);
        for (const sa of [stringerAt[0], stringerAt[2]]) if (Math.abs(across - sa) < 0.045 && v > 0.3 && v < 0.5 && hash(k, Math.round(sa * 10), seed + 11) < 0.55) return IRON[1];
        if (edgeIn < 0.16 + hash(Math.floor(v * 6), k, seed + 12) * 0.14) return tone(SLIME, i - 1);
        if (edgeIn < 0.42 && hash(Math.floor(u * 64), Math.floor(v * 4) + k * 7, seed + 13) < 0.16) return tone(MOSS, i - 1);
        return tone(ramp, i);
      }
      if (face === 0 || face === 1) return toneAt(n, WETWOOD, -0.2);
      return toneAt(n, ramp, -0.1);
    }, id++);
  }
  // (the runners under the planks, seen in the gaps, the length of it)
  for (const sa of stringerAt) {
    const pa = Wd(...W(FROM + 0.1, sa), D + DECK - THICK - 1.2);
    const pb = Wd(...W(LEN - 0.3, sa), D + DECK - THICK - 1.2);
    const ax: V3 = [pb[0] - pa[0], pb[1] - pa[1], 0];
    const al = Math.hypot(ax[0], ax[1]) || 1;
    const A0: V3 = [ax[0] / al, ax[1] / al, 0];
    const A1: V3 = [-A0[1], A0[0], 0];
    S.box([(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, pa[2]], [A0, A1, [0, 0, 1]], [al / 2, 0.085 * U, 1.2], (_f, _u, _v, n) => toneAt(n, WETWOOD, -0.35), 900 + Math.round((sa + 3) * 10));
  }
  // (the piles at its edges, out over the water, rope lashed round them, the water's rings at their feet)
  let piles = 0;
  for (let s = 1.6, k = 0; s < LEN - 0.8; s += 2.4 + (hash(k, 20, seed) - 0.5) * 0.4, k++) {
    for (const side of [-1, 1]) {
      const at = W(s, (HALF + 0.04) * side);
      piles++;
      const tall = DECK + 8 + hash(k, 21 + side, seed) * 4;
      const pid = id++;
      const r0 = 3.3;
      S.rod(Wd(at[0], at[1], D - 1), Wd(at[0], at[1], D + tall), r0, r0 * 0.88, WETWOOD, pid, (w) => w[2] >= D - 0.2);
      S.egg(Wd(at[0], at[1], D + 0.9), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [r0 * 1.25, r0 * 1.25, 1.3], (nn) => toneAt(nn, SLIME, -0.1), pid + 5000, (w) => w[2] >= D - 0.2);
      if (hash(k, 23 + side, seed) < 0.7) S.egg(Wd(at[0], at[1], D + DECK + 3.2), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [r0 * 1.25, r0 * 1.25, 1.4], (nn) => toneAt(nn, ROPE, -0.15), pid + 6000);
      for (let ri = 0; ri < 2; ri++) {
        const R = 0.16 + ri * 0.13;
        for (let a = 0; a < Math.PI * 2; a += 0.04) {
          if (hash(Math.floor((a + 4) * 3), ri + k * 3, seed + 30) < 0.32) continue;
          const wx = at[0] + Math.cos(a) * R;
          const wy = at[1] + Math.sin(a) * R * 0.92;
          const along = wx * T[0] + wy * T[1];
          const across = wx * N[0] + wy * N[1];
          if (Math.abs(across) < HALF && along > FROM && along < LEN) continue;
          const [sx, sy2] = S.at(Wd(wx, wy, D));
          under.set(Math.floor(sx), Math.floor(sy2), Math.cos(a) * -0.55 + Math.sin(a) * 0.45 > 0.1 ? RING : RINGDARK);
        }
      }
    }
  }
  // (the deck's soft shadow on the water beside it: deeper on the side away from the light, the screen's right)
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      if (under.has(x, y)) continue;
      const r = S.ray(x, y + D);
      const wx = r[0] / U + x0;
      const wy = r[1] / U + y0;
      const along = wx * T[0] + wy * T[1];
      const across = wx * N[0] + wy * N[1];
      if (along < 0.2 || along > LEN) continue;
      const d = Math.abs(across);
      if (d <= HALF - 0.05 || d > HALF + 0.42) continue;
      const k2 = (d - HALF) / 0.42;
      const away = across > 0;
      const a = away ? (k2 < 0.4 ? 0.5 : k2 < 0.75 ? 0.3 : 0.14) : k2 < 0.3 ? 0.3 : k2 < 0.55 ? 0.14 : 0;
      if (a > 0) under.set(x, y, '#0a120e' + Math.round(a * 255).toString(16).padStart(2, '0'));
    }
  }
  // (its far end faded into the mist: from 1.6 tiles before its end, none at the end)
  const fade = (x: number, y: number): number => {
    const r = S.ray(x, y + D + DECK);
    const along = (r[0] / U + x0) * T[0] + (r[1] / U + y0) * T[1];
    return along < LEN - 1.6 ? 1 : (LEN - along) / 1.6;
  };
  const c = crop(finish(S, under, pw, ph, fade), pw, ph);
  writeFileSync(`${OUT}/causeway.png`, png(c.w, c.h, c.d));
  return { file: 'causeway.png', at: [(x0 - y0) * 32 - F.ox + c.dx, (x0 + y0) * 16 - (F.oy - D) + c.dy], size: [c.w, c.h], planks, piles };
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE GATEWAY

function gate(): { file: string; at: P2; size: P2 } {
  const ends = [W(0, -STONE_OUT), W(0, STONE_OUT)];
  const F = frame(ends, 0.9, STONE_H + 64);
  const { S, under, x0, y0, pw, ph } = F;
  const Wd = (x: number, y: number, z: number): V3 => [(x - x0) * U, (y - y0) * U, z];
  // (the stones set square to the world, as the fen's obelisks stand: two faces seen, the corner between them toward the clearing)
  const A0: V3 = [1, 0, 0];
  const A1: V3 = [0, 1, 0];
  const B0 = 0.5;
  const B1 = 0.38;
  const pulse = 1;
  for (const side of [-1, 1]) {
    const c = W(0, STONE_OUT * side);
    const sid = side < 0 ? 10 : 20;
    // its plinth of the ruin's stone, slime round its foot
    S.box(Wd(c[0], c[1], 3), [A0, A1, [0, 0, 1]], [0.5 * U, 0.5 * U, 3.4], (_f, _u, v, n) => (v < 0.35 ? toneAt(n, SLIME, 0) : toneAt(n, RUIN, 0.02)), sid);
    // the stone itself, tapering, its four faces: the one toward the clearing (-T) cut with the cult's marks, burning
    const half = (z: number): number => (B0 + (B1 - B0) * ((z - 6) / (STONE_H - 6))) * U;
    const corner = (sa: number, sb: number, z: number): V3 => {
      const hw = half(z);
      return [Wd(c[0], c[1], 0)[0] + (A0[0] * sa + A1[0] * sb) * hw, Wd(c[0], c[1], 0)[1] + (A0[1] * sa + A1[1] * sb) * hw, z];
    };
    // (the +x face and the +y face are the two seen; both cut with the cult's marks)
    const faces: [[number, number], [number, number], boolean][] = [
      [[1, -1], [1, 1], true],
      [[-1, 1], [1, 1], true],
      [[-1, -1], [-1, 1], false],
      [[1, -1], [-1, -1], false],
    ];
    for (const [[a1, b1], [a2, b2], front] of faces) {
      const q: [V3, V3, V3, V3] = [corner(a1, b1, 6), corner(a2, b2, 6), corner(a2, b2, STONE_H), corner(a1, b1, STONE_H)];
      const e1: V3 = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]];
      const e2: V3 = [q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]];
      let nn: V3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const nl = Math.hypot(...nn) || 1;
      nn = [nn[0] / nl, nn[1] / nl, nn[2] / nl];
      S.quad(q, (u, v) => {
        const z = 6 + v * (STONE_H - 6);
        const across = (u - 0.5) * 2 * (half(z) / U) * 10;
        if (front) {
          // the cult's marks cut down its face toward the clearing, two of its skulls, burning in their hollows, the channel between
          for (let k = 0; k < 2; k++) {
            const cz = STONE_H - 26 - k * 40;
            const m = shriekAt(across / (2.6 - k * 0.2), -(z - cz) / (6.6 - k * 0.5));
            if (m === 'dark') return FLAME[Math.min(4, 2 + pulse)];
            if (m === 'bone') return FLAME[1];
          }
          if (Math.abs(across) < 0.32 && z > 14 && z < STONE_H - 16) return FLAME[2];
        }
        if (v > 0.985) return OBSTONE[4];
        if (z < 16 && hash(Math.floor(u * 9), sid, 1402) > 0.3) return toneAt(nn, SLIME, 0);
        if (fr(u * 5 + hash(Math.floor(u * 5), sid, 1403) * 0.4) < 0.1 && v < 0.5 + 0.4 * hash(Math.floor(u * 5), sid + 1, 1403)) return OBSTONE[front ? 1 : 0];
        return toneAt(nn, OBSTONE, front ? 0 : -0.08);
      }, sid + 1);
    }
    // its point: a low cap
    const top: V3 = [Wd(c[0], c[1], 0)[0], Wd(c[0], c[1], 0)[1], STONE_H + 9];
    for (const [[a1, b1], [a2, b2]] of faces.map((f) => [f[0], f[1]] as [[number, number], [number, number]])) {
      const q: [V3, V3, V3, V3] = [corner(a1, b1, STONE_H), corner(a2, b2, STONE_H), top, top];
      S.quad(q, () => OBSTONE[3], sid + 2);
    }
  }
  // the beam of the fen's wet wood across their tops, a little sagged, lashed to each with rope
  const a = W(0, -STONE_OUT - 0.5);
  const b = W(0, STONE_OUT + 0.5);
  S.rod(Wd(a[0], a[1], STONE_H - 4), Wd(b[0], b[1], STONE_H - 6), 8.5, 7.6, WETWOOD, 40);
  for (const side of [-1, 1]) {
    const c = W(0, STONE_OUT * side);
    for (let k = 0; k < 3; k++) S.egg(Wd(c[0], c[1], STONE_H - 6 - k * 3.6), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.52 * U, 0.52 * U, 1.8], (nn) => toneAt(nn, ROPE, -0.1), 50 + k + (side > 0 ? 10 : 0));
  }
  // the water's slime round the plinths' feet on the mud: nothing more under it (the clearing's own ground)
  const o = finish(S, under, pw, ph);
  // (the fire's light on the stones' faces round the marks: a soft pink in flat steps, only on the stone already painted)
  const glow = (cx: number, cy: number, r: number): void => {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      if (x < 0 || y < 0 || x >= pw || y >= ph) continue;
      const i = (y * pw + x) * 4;
      if (o[i + 3] === 0) continue;
      const dd = Math.hypot(x - cx, (y - cy) * 0.8) / r;
      if (dd > 1) continue;
      const k = dd < 0.5 ? 0.3 : 0.16;
      const p = [0xff, 0x4f, 0x8a];
      for (let j = 0; j < 3; j++) o[i + j] = Math.round(o[i + j] * (1 - k) + p[j] * k);
    }
  };
  for (const side of [-1, 1]) {
    const c = W(0, STONE_OUT * side);
    for (const f of [[0.5, 0], [0, 0.5]]) {
      for (let k = 0; k < 2; k++) {
        const [gx, gy] = S.at(Wd(c[0] + f[0], c[1] + f[1], STONE_H - 26 - k * 40));
        glow(gx, gy, 14);
      }
    }
  }
  const c = crop(o, pw, ph);
  writeFileSync(`${OUT}/gate.png`, png(c.w, c.h, c.d));
  return { file: 'gate.png', at: [(x0 - y0) * 32 - F.ox + c.dx, (x0 + y0) * 16 - (F.oy - D) + c.dy], size: [c.w, c.h] };
}

mkdirSync(OUT, { recursive: true });
const cw = causeway();
const gt = gate();
writeFileSync(`${OUT}/gate.json`, JSON.stringify({ format: 1, len: LEN, width: WIDTH, half: HALF, from: FROM, stoneOut: STONE_OUT, stoneH: STONE_H, causeway: { png: cw.file, at: cw.at, size: cw.size }, gate: { png: gt.file, at: gt.at, size: gt.size } }));
console.log(`causeway ${cw.size[0]}x${cw.size[1]} (${cw.planks} planks, ${cw.piles} piles); gate ${gt.size[0]}x${gt.size[1]}`);
