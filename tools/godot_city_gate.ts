// THE GODOT PORT: THE CITY TOWN'S MOMENTS, THE GATEHOUSE'S TWO (art/city_gate_moments.ts), for godot/scripts/city_gate.gd,
// behind main.gd CITY_MOMENTS_GATE (off until his yes to their pictures).
//   godot/assets/camp_gate/gate.png + gate.json: the camp's city gate (art/floor11.ts cityGate, its front along +x, as the camp's
//     recorded look stands it: the look's own picture of it is cityGate(1, true) to the pixel) in layers over one BASE (the gate
//     with no portcullis, bar, banner, ink or shard), each layer what differs from the base in the gate painted whole, cut to what
//     is in it and kept once: `pics` [x, y, w, h, ox, oy], (ox, oy) where its top left lies from the gate's anchor (the look's
//     item's point), picture pixels.
//       base: the base.   banner: {order, city}: the banner, the arms' ink and the shard, before the Crier falls and after.
//       port: {raised, shut}: the portcullis raised in the wall (his first coming in), and down with the bar across.
//       glow: the shard's pink light (the game's own glow of SHARD[3], as render.ts draws a sprite's lights): its picture, its
//         middle from the anchor, its size across and its strength, picture pixels.
//       drop: MOMENT 1's film, the portcullis's layer frame by frame (`frames`), `fps`, `jolts` [frame, what, how hard], `beats`.
//       fall: MOMENT 3's film, the banner's layer frame by frame, the shard's light's strength each frame (`glow`), its jolts.
//   npx tsx tools/godot_city_gate.ts      (a minute or so)
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { cityGate } from '../src/art/floor11';
import type { CityGateLook } from '../src/art/floor11';
import { BANNER_CITY, BANNER_ORDER, BASE, DROP, DROP_JOLTS, FALL, FALL_JOLTS, GATE_K, PORT_RAISED, PORT_SHUT, dropLook, fallGlow, fallLook } from '../src/art/city_gate_moments';

paintWithoutCanvas();
const OUT = 'godot/assets/camp_gate';
mkdirSync(OUT, { recursive: true });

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
  return new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, ...chunk('IHDR', new Uint8Array([...be(w), ...be(h), 8, 6, 0, 0, 0])), ...chunk('IDAT', deflateSync(raw, { level: 9 })), ...chunk('IEND', new Uint8Array(0))]);
}

const base = cityGate(GATE_K, false, BASE);
const BP = paintingOf(base);
const AX = Math.round(base.ax * (base.density ?? 1));
const AY = Math.round(base.ay * (base.density ?? 1));
let lost = 0;

/** What of the gate painted with `look` differs from the base: those pixels as it paints them, the rest clear. */
function layer(look: CityGateLook): Px {
  const P = paintingOf(cityGate(GATE_K, false, look));
  const out = new Px(P.w, P.h);
  for (let i = 0; i < P.w * P.h; i++) {
    const a = i * 4;
    if (P.d[a] === BP.d[a] && P.d[a + 1] === BP.d[a + 1] && P.d[a + 2] === BP.d[a + 2] && P.d[a + 3] === BP.d[a + 3]) continue;
    // (a pixel of the base that this look would clear: none should be; counted, and told)
    if (P.d[a + 3] === 0) {
      lost++;
      continue;
    }
    out.d.set(P.d.subarray(a, a + 4), a);
  }
  return out;
}

/** A sheet being filled: each picture cut to what is in it, the same picture kept once. */
class Sheet {
  readonly cuts: { p: Px; x: number; y: number; w: number; h: number }[] = [];
  private readonly seen = new Map<string, number>();
  add(p: Px): number {
    const b = p.bounds();
    if (!b) return -1;
    let hsh = 0;
    for (let y = b.y; y < b.y + b.h; y++) hsh = crc32(p.d.subarray((y * p.w + b.x) * 4, (y * p.w + b.x + b.w) * 4), hsh) >>> 0;
    const key = `${b.x},${b.y},${b.w},${b.h}:${hsh}`;
    const had = this.seen.get(key);
    if (had !== undefined) return had;
    this.cuts.push({ p, ...b });
    this.seen.set(key, this.cuts.length - 1);
    return this.cuts.length - 1;
  }
  write(name: string, width: number): { pics: number[][]; h: number } {
    const at: [number, number][] = [];
    let cx = 0;
    let cy = 0;
    let rowH = 0;
    for (const c of this.cuts) {
      if (cx + c.w > width) {
        cx = 0;
        cy += rowH + 1;
        rowH = 0;
      }
      at.push([cx, cy]);
      cx += c.w + 1;
      rowH = Math.max(rowH, c.h);
    }
    const H = cy + rowH;
    const px = new Uint8ClampedArray(width * H * 4);
    this.cuts.forEach((c, i) => {
      for (let j = 0; j < c.h; j++) {
        const from = ((c.y + j) * c.p.w + c.x) * 4;
        px.set(c.p.d.subarray(from, from + c.w * 4), ((at[i][1] + j) * width + at[i][0]) * 4);
      }
    });
    writeFileSync(`${OUT}/${name}.png`, png(width, H, px));
    return { pics: this.cuts.map((c, i) => [at[i][0], at[i][1], c.w, c.h, c.x - AX, c.y - AY]), h: H };
  }
}

const sheet = new Sheet();
const baseI = sheet.add(BP);
const banner = { order: sheet.add(layer(BANNER_ORDER)), city: sheet.add(layer(BANNER_CITY)) };
const port = { raised: sheet.add(layer(PORT_RAISED)), shut: sheet.add(layer(PORT_SHUT)) };

// THE SHARD'S LIGHT: the game's glow of its colour (engine/px.ts glowOf: a round pool, full at its middle, 0.45 at 0.45 of the way
// out, none at its edge), 64 across, stretched to the light's size where it is laid
const lit = cityGate(GATE_K, false, BANNER_ORDER).lights?.[0];
if (!lit) throw new Error('the Order\'s gate has no light on its shard');
const G = new Px(64, 64);
{
  const c = lit.color;
  const rgb = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 32) / 32;
      const a = d >= 1 ? 0 : d < 0.45 ? 1 - (d / 0.45) * 0.55 : 0.45 * (1 - (d - 0.45) / 0.55);
      const i = (y * 64 + x) * 4;
      G.d[i] = rgb[0];
      G.d[i + 1] = rgb[1];
      G.d[i + 2] = rgb[2];
      G.d[i + 3] = Math.round(a * 255);
    }
  }
}
const dens = base.density ?? 1;
const glow = { pic: sheet.add(G), x: (lit.x - base.ax) * dens, y: (lit.y - base.ay) * dens, size: lit.r * 2 * dens, a: lit.a ?? 0.4 };

const drop: number[] = [];
for (let f = 0; f < DROP.frames; f++) drop.push(sheet.add(layer(dropLook(f))));
const fall: number[] = [];
const fallA: number[] = [];
for (let f = 0; f < FALL.frames; f++) {
  fall.push(sheet.add(layer(fallLook(f))));
  fallA.push(Math.round(fallGlow(f) * 1000) / 1000);
}
const sw = sheet.write('gate', 2048);
writeFileSync(`${OUT}/gate.json`, JSON.stringify({
  k: GATE_K, pics: sw.pics, base: baseI, banner, port, glow,
  drop: { fps: DROP.fps, frames: drop, jolts: DROP_JOLTS, beats: DROP },
  fall: { fps: FALL.fps, frames: fall, glow: fallA, jolts: FALL_JOLTS, beats: FALL },
}));
console.log(`the camp's gate: ${sw.pics.length} pictures on gate.png (2048 x ${sw.h}); the drop ${drop.length} frames, the banner's fall ${fall.length}; pixels of the base a look would clear: ${lost}`);
