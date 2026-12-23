// THE GODOT PORT: THE CHESTS THE TEAR LEAVES (godot/scripts/rift_play.gd Chest), each of its place; run after godot_bake_rift.ts:
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_rift_chest.ts
// Writes godot/assets/rift/{mere,dunes}_chest.png, five pictures side by side (shut, giving, giving more, burst, open), and their size and
// foot into <place>.json (chest: [w, h, ax, ay]).
//   THE MERE'S  an old chest of dark wood bound in brass, frozen into a block of clear ice; the ice cracks, is broken, and lies round it.
//   THE DUNES'  a chest of the same make half sunk in a drift, sand heaped on its lid; it lifts, and the sand runs out over its edge.
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { Iso } from '../src/art/isokit';
import type { SideShader, TopShader } from '../src/art/isokit';
import { paintWithoutCanvas } from '../tests/helpers';
import { encodePng } from './png.mjs';

paintWithoutCanvas();
const OUT = path.resolve('godot/assets/rift');
const W = 116;
const H = 112;
const OX = 58;
const OY = 78;
const INK = '#120d18';
type RGB = [number, number, number];
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const rnd = (x: number, y: number, k = 0): number => {
  const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};
type Look = { wood: string[]; brass: string[] };
const LOOK: Record<string, Look> = {
  mere: { wood: ['#20131c', '#3a2130', '#5a3238', '#7c4a44'], brass: ['#6a4a2c', '#b98a3e', '#f2d27a'] },
  dunes: { wood: ['#24182a', '#3f2a3c', '#5e3c44', '#865850'], brass: ['#5c4a3c', '#c08a3a', '#ffe08a'] },
};

/** The chest itself, its foot at (OX, OY + sink). */
function chest(L: Look, open: boolean, sink = 0, inside = '#fff2c0'): Px {
  const p = new Px(W, H);
  const iso = new Iso(p, OX, OY + sink);
  const [w0, w1, w2, w3] = L.wood;
  const [b0, b1, b2] = L.brass;
  const side = (wood: string, lit: string): SideShader => (u, v, w, h) => {
    if (u < 3 || u >= w - 3) return u === 0 || u === w - 1 ? b2 : b1;
    if (v < 2) return b1;
    if (v >= h - 2) return b0;
    return v % 6 === 0 ? w0 : rnd(u >> 2, v, 3) > 0.84 ? lit : wood;
  };
  const lidTop: TopShader = (u, v) =>
    u < 0.07 || u > 0.93 || v < 0.07 || v > 0.93 ? b2 : Math.abs(v - 0.5) < 0.07 ? b1 : Math.floor(u * 5) !== Math.floor((u + 0.035) * 5) ? w1 : rnd(Math.floor(u * 30), Math.floor(v * 8), 9) > 0.8 ? w2 : w3;
  const A = 0.5;
  const B = 0.42;
  if (open) iso.box(-A - 0.12, -B, -A + 0.04, B, 14, 42, { top: () => b2, left: side(w1, w2), right: side(w1, w2) });
  iso.box(-A, -B, A, B, 0, 20, { top: (u, v) => (open ? (u > 0.1 && u < 0.9 && v > 0.1 && v < 0.9 ? inside : b1) : w0), left: side(w2, w3), right: side(w1, w2) });
  if (!open) {
    iso.box(-A - 0.03, -B - 0.03, A + 0.03, B + 0.03, 20, 33, { top: lidTop, left: side(w2, w3), right: side(w1, w2) });
    iso.box(A + 0.03, -0.12, A + 0.09, 0.12, 13, 25, { top: () => b2, left: () => b1, right: (u, v, w, h) => (Math.abs(u - w / 2) < 1.5 && v > 3 && v < h - 3 ? INK : b2) });
  }
  return p;
}

const at = (p: Px, x: number, y: number): RGB | null => {
  if (!p.has(x, y)) return null;
  const i = (y * W + x) * 4;
  return [p.d[i], p.d[i + 1], p.d[i + 2]];
};
function put(p: Px, x: number, y: number, c: RGB, a = 1): void {
  if (!p.inside(x, y)) return;
  const i = (y * W + x) * 4;
  const had = p.d[i + 3] / 255;
  const all = a + had * (1 - a);
  for (let k = 0; k < 3; k++) p.d[i + k] = Math.round((c[k] * a + p.d[i + k] * had * (1 - a)) / all);
  p.d[i + 3] = Math.round(all * 255);
}
/** An ink line round all that is there. */
function inked(p: Px, c = INK): Px {
  const o = new Px(W, H);
  o.d.set(p.d);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (!p.has(x, y) && (p.has(x - 1, y) || p.has(x + 1, y) || p.has(x, y - 1) || p.has(x, y + 1))) put(o, x, y, hex(c));
  return o;
}

// --- the ice ---

const ICE = { top: hex('#f4f8ff'), snow: hex('#dbe8f6'), left: hex('#a9c8e6'), right: hex('#6d95bd'), edge: hex('#ffffff'), deep: hex('#33506e') };
/** The block's height over the floor at a place on its two faces: a rough stump, or whole. `tall` picture pixels. */
const HALF = 0.8;
function block(under: Px, tall: (k: number) => number, cracks: number): Px {
  const mask = new Px(W, H);
  const p = new Px(W, H);
  p.d.set(under.d);
  const X = Math.round(HALF * 64);
  for (let x = -X; x < X; x++) {
    const px = OX + x;
    const foot = OY + Math.round(HALF * 32 - Math.abs(x) / 2);
    const back = OY - Math.round(HALF * 32 - Math.abs(x) / 2);
    const t = Math.round(tall(x / X));
    const left = x < 0;
    // (its flat top, whole only)
    if (t >= 44)
      for (let y = back - t; y < foot - t; y++) {
        const c = rnd(px >> 2, y >> 1, 4) > 0.55 ? ICE.top : ICE.snow;
        put(p, px, y, c, 0.72);
        mask.set(px, y, INK);
      }
    for (let y = foot - t; y <= foot; y++) {
      const v = (y - (foot - t)) / t;
      const streak = ((x + (y - foot) * 0.6 + 400) % 23) < 2.2 && v < 0.8;
      const edge = y - (foot - t) < 2 || Math.abs(x) < 1.5 || Math.abs(x) > X - 2;
      put(p, px, y, edge ? ICE.edge : streak ? ICE.top : v > 0.93 ? ICE.deep : left ? ICE.left : ICE.right, edge ? 0.92 : streak ? 0.62 : left ? 0.4 : 0.46);
      mask.set(px, y, INK);
    }
  }
  // (cracks run out from where he laid his hand: the near edge, half way up)
  for (let i = 0; i < cracks; i++) {
    let a = (i / cracks) * Math.PI * 2 + 0.4;
    let x = OX;
    let y = OY + HALF * 32 - 26;
    for (let s = 0; s < 46; s++) {
      if (s % 7 === 0) a += (rnd(i, s, 8) - 0.5) * 1.3;
      x += Math.cos(a);
      y += Math.sin(a) * 0.9;
      if (!mask.has(Math.floor(x), Math.floor(y))) break;
      put(p, Math.floor(x), Math.floor(y), ICE.edge);
      put(p, Math.floor(x) + 1, Math.floor(y), ICE.deep, 0.85);
    }
  }
  return inked(p, '#16243a');
}

/** What is left of it, broken: jagged teeth round the foot, the chest free in the middle. */
const teeth = (k: number): number => 5 + 13 * rnd(Math.floor((k + 1) * 6.5), 1, 2) * (1 - Math.abs((((k + 1) * 6.5) % 1) - 0.5) * 1.5) + 5 * Math.abs(k);
const L = LOOK.mere;
const shut = inked(chest(L, false));
const mere = [block(shut, () => 50, 0), block(shut, () => 50, 5), block(shut, () => 50, 13), block(shut, teeth, 0), block(inked(chest(L, true)), teeth, 0)];

// --- the sand ---

const SAND = ['#8c5f68', '#b07c5c', '#c48f5a', '#d3a163', '#e0b26c', '#edc682', '#f6d999'].map(hex);
/** The drift's top line before the chest (`near`) and behind it, picture pixels over the floor's middle line. */
const ridge = (x: number): number => 17 * Math.exp(-(((x + 20) / 22) ** 2)) + 7 * Math.exp(-(((x - 26) / 20) ** 2)) + 1.6 * Math.sin(x * 0.19);
function drift(under: Px | null, p: Px, near: boolean, run: number): void {
  for (let x = -56; x < 57; x++) {
    const rim = Math.sqrt(Math.max(0, 1 - (x / 56) ** 2)) * (24 + 3 * Math.sin(x * 0.4) + 3 * rnd(x >> 1, 3, 5));
    const from = near ? OY + 15 - ridge(x) - Math.abs(x) * 0.12 : OY + 2 - rim;
    for (let y = Math.round(from); y < OY + 4 + rim; y++) {
      const v = (y - from) / Math.max(1, OY + 4 + rim - from);
      const slope = (ridge(x + 1) - ridge(x - 1)) * 0.5;
      const ripple = Math.sin(y * 0.95 + x * 0.16 + 2.2 * Math.sin(x * 0.07)) > 0.55 ? -0.9 : 0;
      let l = 5.2 + slope * 3.2 - v * 2.3 + ripple + (rnd(x, y, 6) > 0.93 ? 0.8 : 0);
      if (near && y - from < 2) l = slope < -0.25 ? 4 : 6;
      if (!near) l -= 1.2;
      put(p, OX + x, y, SAND[Math.max(0, Math.min(6, Math.round(l)))]);
    }
  }
  if (!near || !under) return;
  // (sand run out over the front edge: two falls of it, down on to the drift)
  if (run > 0)
    for (const [c, half] of [[-9, 7], [16, 7]])
      for (let x = c - half * run; x <= c + half * run; x++) {
        const top = OY + 4 - Math.abs(x - 2.6) * 0.5;
        const foot = OY + 15 - ridge(x) - Math.abs(x) * 0.12 + 5 - Math.abs(x - c) * 0.7;
        for (let y = Math.round(top); y < foot; y++) put(p, OX + Math.round(x), y, SAND[(Math.round(x) * 3 + (y >> 2)) % 5 === 0 ? 4 : (Math.round(x) & 3) === 0 ? 5 : 6]);
      }
}
function sunk(open: boolean, run: number, heap: number): Px {
  const p = new Px(W, H);
  drift(null, p, false, 0);
  const c = inked(chest(LOOK.dunes, open, 10, '#edc682'));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = at(c, x, y); if (q) put(p, x, y, q); }
  // (a heap lying on the lid, less of it as it runs off)
  if (!open)
    for (let x = -30; x < 24; x++) {
      const t = heap * 11 * Math.exp(-(((x + 8) / 15) ** 2));
      const base = OY + 10 - 33 + 3 + (x + 8) * 0.22;
      for (let y = Math.round(base - t); y < base + t * 0.55; y++) put(p, OX + x, y, SAND[y < base - t + 2 ? 6 : x > -4 ? 3 : 5]);
    }
  drift(c, p, true, run);
  // (no line round the drift: it lies in the greater one the tear leaves)
  return p;
}
const dunes = [sunk(false, 0, 1), sunk(false, 0, 0.75), sunk(false, 0, 0.45), sunk(false, 0, 0.2), sunk(true, 1, 0)];

for (const [name, cells] of [['mere', mere], ['dunes', dunes]] as [string, Px[]][]) {
  const d = new Uint8Array(W * cells.length * H * 4);
  cells.forEach((p, n) => {
    for (let y = 0; y < H; y++) d.set(p.d.subarray(y * W * 4, (y + 1) * W * 4), (y * W * cells.length + n * W) * 4);
  });
  fs.writeFileSync(path.join(OUT, `${name}_chest.png`), encodePng(W * cells.length, H, d));
  const f = path.join(OUT, `${name}.json`);
  const J = JSON.parse(fs.readFileSync(f, 'utf8'));
  J.chest = [W, H, OX, OY];
  fs.writeFileSync(f, `${JSON.stringify(J)}\n`);
}
console.log('BAKED the chests');
