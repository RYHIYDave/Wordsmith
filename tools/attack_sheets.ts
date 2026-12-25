// THE SHEETS THE ATTACKS ARE MADE OF, painted: what lies along a blade's path (godot/scripts/swipe_true.gd, sheet.gdshader). Not a picture of a swipe but its BURN MAP:
// for each place of the sheet, along the way the blade goes (across the picture, its two ends meet) and out along the blade (down it: root to tip),
//   red    how long it lasts, of the sheet's whole life (0: it is a rent from the start)
//   green  how much further on in the colours it is than its age says (128: not at all)
// so that one small picture is torn, thins and goes out differently at every place, in flat pieces with hard edges, at any speed.
//   npx tsx tools/attack_sheets.ts        writes godot/assets/attacks/<name>.png
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const Buffer: { from(b: unknown): Uint8Array };

export const W = 256, H = 64;
export const rnd = (seed: number) => { let x = (seed * 2654435761) >>> 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return (x >>> 8) / 16777216; }; };
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export type At = (u: number, v: number) => readonly [number, number];
export function save(name: string, at: At, w = W, h = H): void {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [life, on] = at((x + 0.5) / w, (y + 0.5) / h);
    d.set([Math.round(clamp(life) * 255), Math.round(clamp(0.5 + on) * 255), 0, 255], (y * w + x) * 4);
  }
  mkdirSync('godot/assets/attacks', { recursive: true });
  writeFileSync(`godot/assets/attacks/${name}.png`, encodePng(w, h, Buffer.from(d.buffer)));
  console.log(`godot/assets/attacks/${name}.png`, w, h);
}

/** A BLADE'S SWIPE: strips of unlike breadths along its way, the outer ones the longest; each breaks into long shreds, every one pointed at its older end. */
export function swipe(): At {
  const r = rnd(7), strips: { a: number; b: number; life: number; on: number; cuts: { at: number; long: number; life: number; bend: number }[] }[] = [];
  const edges = [0, 0.13, 0.22, 0.38, 0.47, 0.63, 0.71, 0.86, 1];
  for (let i = 0; i + 1 < edges.length; i++) {
    const cuts = [];
    let at = r();
    const from = at;
    while (at < from + 1) { const long = 0.16 + r() * 0.3; cuts.push({ at, long: Math.min(long, from + 1 - at), life: 0.74 + r() * 0.26, bend: (r() - 0.5) * 0.05 }); at += long; }
    strips.push({ a: edges[i], b: edges[i + 1], life: [0.66, 0.86, 0.74, 0.96, 0.82, 1, 0.88, 1][i], on: [0.12, -0.04, 0.1, -0.06, 0.08, -0.06, 0.04, -0.12][i], cuts });
  }
  return (u, v) => {
    // (the strips' borders are not straight: they lean and swell along the way)
    const w = clamp(v + 0.018 * Math.sin(u * Math.PI * 2 * 3 + v * 9) + 0.012 * Math.sin(u * Math.PI * 2 * 7 + 1), 0, 0.9999);
    const s = strips.find((q) => w >= q.a && w < q.b)!, k = (w - s.a) / (s.b - s.a);
    const c = s.cuts.find((q) => { const d = (((u - q.at) % 1) + 1) % 1; return d < q.long; }) ?? s.cuts[0], d = ((((u - c.at) % 1) + 1) % 1) / c.long;
    // (each shred: whole in its middle, drawn to a point at both ends as it burns)
    const off = Math.abs(k - 0.5 - c.bend * 4) * 2, end = Math.min(d, 1 - d) * 2;
    return [s.life * c.life * (1 - 0.26 * off * off) * (0.72 + 0.28 * Math.sqrt(end)), s.on];
  };
}
/** A FIST'S or a FOOT'S: thick and blunt: four broad rolls of air, whole for a long time, each with a round end. */
export function fist(): At {
  const r = rnd(19), rolls = [[0, 0.27, 0.86, 0.02], [0.27, 0.55, 1, -0.12], [0.55, 0.78, 0.94, 0.06], [0.78, 1, 0.82, -0.02]].map(([a, b, life, on]) => ({ a, b, life, on, at: r(), long: 0.42 + r() * 0.3 }));
  return (u, v) => {
    const w = clamp(v + 0.02 * Math.sin(u * Math.PI * 4 + v * 5), 0, 0.9999), s = rolls.find((q) => w >= q.a && w < q.b)!, k = Math.abs((w - s.a) / (s.b - s.a) - 0.5) * 2;
    const d = ((((u - s.at) % 1) + 1) % 1) / s.long, e = d < 1 ? Math.min(d, 1 - d) * 2 : 0.5;
    return [s.life * (1 - 0.2 * k ** 4) * (0.8 + 0.2 * Math.sqrt(1 - (1 - e) ** 2)), s.on];
  };
}
/** A CLAW'S: one thin rent, white down its middle, ragged at both sides, that frays and snaps. */
export function claw(): At {
  const r = rnd(41), nicks = Array.from({ length: 26 }, () => ({ at: r(), deep: 0.25 + r() * 0.75, long: 0.012 + r() * 0.03, up: r() < 0.5 }));
  return (u, v) => {
    const k = Math.abs(v - 0.5) * 2;
    let bite = 0;
    for (const n of nicks) { const d = (((u - n.at) % 1) + 1) % 1; if (d < n.long && v < 0.5 === n.up) bite = Math.max(bite, n.deep * (1 - d / n.long)); }
    return [k > 1 - bite * 0.7 ? 0 : (1 - 0.5 * k) * (0.8 + 0.2 * Math.sin(u * Math.PI * 2 * 5)), k < 0.3 ? -0.22 : k > 0.72 ? 0.22 : 0];
  };
}
/** A STAFF'S: thin strips, far apart, the air between them bare. */
export function staff(): At {
  const lines = [[0.52, 0.05, 0.6], [0.68, 0.035, 0.75], [0.8, 0.05, 0.85], [0.95, 0.06, 1]];
  return (u, v) => {
    const w = v + 0.012 * Math.sin(u * Math.PI * 6);
    for (const [c, half, life] of lines) { const d = Math.abs(w - c) / half; if (d < 1) return [life * (1 - 0.35 * d * d) * (0.86 + 0.14 * Math.sin(u * Math.PI * 2 * 3 + c * 40)), d < 0.4 ? -0.1 : 0.06]; }
    return [0, 0];
  };
}
// (the four under each other: sheet.gdshader `kinds`)
const four = [swipe(), fist(), claw(), staff()];
save('swipe', (u, v) => { const k = Math.min(3, Math.floor(v * 4)); return four[k](u, v * 4 - k); }, W, H * 4);
