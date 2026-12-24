// THE BRAWLER ANEW, ALL HIS PICTURES FOR THE GAME, step one: painted, one side a job (tools/brawler_moves_bake.py runs these at once, packs them and reads them back).
//   node <this, bundled> <dir> <side 0..7> [list,list ...]     -> <dir>/<list>-<side>.json, .bin (every picture cut out, four bytes a dot; and for each unique's wraps only the dots it changes)
// @ts-ignore - node typings are not part of this project
import { existsSync, writeFileSync } from 'node:fs';
import { CANVAS, brawlerWhole, jointsAt } from '../src/art/brawler_moves_anew_look';
import { NEW_MOVES } from '../src/art/brawler_moves_anew';
import type { NewMotion } from '../src/art/brawler_moves_anew';
import { PLAIN_WRAPS } from '../src/dev/sculpt_veteran';
import { WRAP_SKIN_LIST } from '../src/art/wrap_skins';
import { VET_LISTS, vetHalvesOf } from '../src/art/veteran_art';
import { MORE_TURN } from '../src/art/sides_more';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array; concat(b: Uint8Array[]): Uint8Array };
paintWithoutCanvas();
const SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
/** What strikes, and where its sheet has its root, for the paths told with the pictures. */
const LIMB: Record<string, [string, string]> = { jab: ['handL', 'elbowL'], cross: ['handR', 'elbowR'], hook: ['handL', 'shoulderL'], uppercut: ['handR', 'shoulderR'], roundkick: ['toeL', 'kneeL'], push: ['toeR', 'kneeR'], spinkick: ['toeR', 'kneeR'], elbow: ['elbowR', 'shoulderR'], knee: ['kneeR', 'hipR'], spinkickClose: ['toeR', 'kneeR'], hammerfist: ['handR', 'elbowR'], flyknee: ['kneeR', 'hipR'], big_on: ['handR', 'elbowR'], big_walk: ['handR', 'elbowR'], big_end: ['handR', 'shoulderR'], kicks_on: ['toeR', 'kneeR'] };
const names: [string, NewMotion, number[]][] = Object.entries(NEW_MOVES).map(([n, m]) => [n, m, Array.from({ length: m.long + (n === 'fall' ? 1 : 0) }, (_, i) => i)]);
// (the half pictures of each blow: today's after-images)
for (const id of VET_LISTS) { const m = NEW_MOVES[id], h = vetHalvesOf(m); if (h) names.push([`${id}_half`, m, Array.from({ length: h[1] }, (_, i) => h[0] + i)]); }
const [dir, sideNo, only] = process.argv.slice(2), side = SIDES[Number(sideNo)], turn = MORE_TURN[side], W = CANVAS.w, H = CANVAS.h, wraps = [PLAIN_WRAPS, ...WRAP_SKIN_LIST.filter((w) => w.id !== 'plain')];
interface Cut { x: number; y: number; w: number; h: number; at: number }
for (const [name, m, frames] of names) {
  if (only && !only.split(',').includes(name)) continue;
  const out = `${dir}/${name}-${side}`;
  if (existsSync(`${out}.json`)) continue;
  const bits: Uint8Array[] = [], told: { cuts: (Cut | null)[]; tip?: number[]; root?: number[] }[] = [];
  let off = 0, lost = 0, edge = 0;
  const cut = (d: Uint8ClampedArray, on: (i: number) => boolean): Cut | null => {
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(y * W + x)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) return null;
    if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) edge++;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y + y0) * W + x + x0; if (on(i)) b.set(d.subarray(i * 4, i * 4 + 4), (y * w + x) * 4); }
    const at = off; bits.push(Buffer.from(b.buffer)); off += b.length;
    return { x: x0 - CANVAS.ax, y: y0 - CANVAS.ay, w, h, at };
  };
  for (const f of frames) {
    const own = brawlerWhole(m, f, turn, PLAIN_WRAPS).d, cuts = [cut(own, (i) => own[i * 4 + 3] > 0)];
    for (const wr of wraps.slice(1)) {
      // (a blow's half pictures are after-images, gone in a blink: a unique has none of its own for them)
      if (name.endsWith('_half')) { cuts.push(null); continue; }
      const d = brawlerWhole(m, f, turn, wr).d;
      cuts.push(cut(d, (i) => { const k = i * 4; if (!d[k + 3]) { if (own[k + 3]) lost++; return false; } return d[k] !== own[k] || d[k + 1] !== own[k + 1] || d[k + 2] !== own[k + 2] || d[k + 3] !== own[k + 3]; }));
    }
    const limb = LIMB[name], j = limb ? jointsAt(m, f, turn) : null, rel = (p: [number, number]): number[] => [Math.round((p[0] - CANVAS.ax) * 5) / 10, Math.round((p[1] - CANVAS.ay) * 5) / 10];
    told.push({ cuts, ...(j && limb ? { tip: rel(j[limb[0]]), root: rel(j[limb[1]]) } : {}) });
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bits));
  writeFileSync(`${out}.json`, JSON.stringify({ frames: told, lost, edge, wraps: wraps.map((w) => w.id), hit: name.endsWith('_half') ? null : name === 'big_end' ? 11 : m.strikes.length ? Math.min(...m.strikes.map((s) => s.at)) : null, loop: !!m.loops, stride: m.stride ?? null }));
}
