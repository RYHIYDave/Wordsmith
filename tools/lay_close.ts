// PICTURES LAID CLOSE ON ONE SHEET, one byte a dot (tools/bake_amalgam_small.ts, tools/split_amalgam.ts): each where it comes to lie highest, on the width that
// leaves the least empty, a dot between them; and the sheet as Godot reads it: its width, its height, its dots packed (brotli). The same bytes every time.
import { readFileSync, writeFileSync } from 'node:fs';
import { brotliCompress, brotliDecompressSync, constants } from 'node:zlib';
import { promisify } from 'node:util';
export type Laid = { keys: string[]; w: number; h: number; more: number[]; d: Uint8Array };
export function laid(pics: readonly Laid[]): { W: number; H: number; s: Buffer; at: Record<string, number[]> } {
  let W = 0, H = 0, put: [Laid, number, number][] = [];
  for (const sort of [(a: Laid, b: Laid): number => b.h - a.h || b.w - a.w, (a: Laid, b: Laid): number => b.w * b.h - a.w * a.h]) for (let w1 = Math.max(512, ...pics.map((p) => p.w + 1)); w1 <= 4096; w1 += 64) {
    const sky = new Int32Array(w1), l: [Laid, number, number][] = [];
    let h1 = 0;
    for (const p of [...pics].sort(sort)) {
      const w = p.w + 1, dq: number[] = [];
      let bx = 0, by = 1e9;
      for (let x = 0; x < w1; x++) { while (dq.length && sky[dq[dq.length - 1]] <= sky[x]) dq.pop(); dq.push(x); if (dq[0] <= x - w) dq.shift(); if (x >= w - 1 && sky[dq[0]] < by) { by = sky[dq[0]]; bx = x - w + 1; } }
      l.push([p, bx, by]); sky.fill(by + p.h + 1, bx, bx + w); h1 = Math.max(h1, by + p.h + 1);
    }
    if (h1 <= 4096 && (!W || w1 * h1 < W * H)) (W = w1), (H = h1), (put = l);
  }
  const s = Buffer.alloc(W * H), at: Record<string, number[]> = {};
  for (const [p, x, y] of put) { for (let j = 0; j < p.h; j++) s.set(p.d.subarray(j * p.w, (j + 1) * p.w), (y + j) * W + x); for (const k of p.keys) at[k] = [x, y, p.w, p.h, ...p.more]; }
  return { W, H, s, at };
}
export async function written(file: string, pics: readonly Laid[]): Promise<{ at: Record<string, number[]>; held: number; disk: number; W: number; H: number }> {
  const { W, H, s, at } = laid(pics), pre = Buffer.alloc(8);
  pre.writeUInt32LE(W, 0); pre.writeUInt32LE(H, 4);
  const z = await promisify(brotliCompress)(s, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: s.length } });
  writeFileSync(file, Buffer.concat([pre, z]));
  return { at, held: s.length, disk: z.length + 8, W, H };
}
/** The pictures of a sheet, by where each lies in it. */
export function readOut(file: string, at: Record<string, number[]>): Laid[] {
  const b = readFileSync(file), W = b.readUInt32LE(0), a = brotliDecompressSync(b.subarray(8)), by = new Map<string, Laid>();
  for (const [k, [x, y, w, h, ...more]] of Object.entries(at)) {
    const id = `${x},${y},${more.join()}`, was = by.get(id);
    if (was) { was.keys.push(k); continue; }
    const d = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) d.set(a.subarray((y + j) * W + x, (y + j) * W + x + w), j * w);
    by.set(id, { keys: [k], w, h, more, d });
  }
  return [...by.values()];
}
