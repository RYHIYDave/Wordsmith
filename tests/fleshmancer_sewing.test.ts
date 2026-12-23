// THE FLESHMANCER'S ENTRANCE (src/art/fleshmancer_sewing.ts): what the eye would catch, measured: his waiting goes round without a seam and the
// scene goes on from it; nothing of him leaps; the thread's pull; the last of it is his fight's stand; nothing cyan; nothing cut off.
// @ts-ignore
import test from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { inflateSync } from 'node:zlib';
// @ts-ignore
import { readFileSync } from 'node:fs';
declare const Buffer: { alloc(n: number): B; concat(b: Uint8Array[]): B };
type B = Uint8Array & { readUInt32BE(i: number): number; toString(e: string, a: number, b: number): string; subarray(a: number, b: number): B };
import * as S from '../src/art/fleshmancer_sewing';
import { fleshmancerActionMob } from '../src/art/fleshmancer_action';
import { skeletonAt } from '../src/art/new_mobs3';
import { len, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const VIEWS = ['side', 'sideL'] as const;
const joints = (h: ReturnType<typeof S.himAt>): Record<string, V3> => ({ head: h.s.head, handL: h.s.handL, handR: h.s.handR, elbowL: h.s.elbowL, elbowR: h.s.elbowR, pelvis: h.s.pelvis });

test('his waiting goes round, and the scene goes on from it, joint for joint', () => {
  for (const v of VIEWS) {
    const a = joints(S.himAt('idle', 0, v));
    for (const other of [S.himAt('idle', S.WAIT_LONG, v), S.himAt('scene', 0, v)]) for (const [k, p] of Object.entries(joints(other))) assert.ok(len(sub(p, a[k])) < 0.05, `${v} ${k}`);
  }
});

test('the last of the scene is his fight\'s stand, where his fight takes him up', () => {
  for (const v of VIEWS) {
    const s = skeletonAt(fleshmancerActionMob(), 'stand', 0);
    const n = S.nearOf(v);
    const a = S.himAt('scene', S.SCENE_LONG, v).s;
    for (const k of ['head', 'handL', 'handR', 'pelvis'] as const) assert.ok(len(sub(a[k], [s[k][0] + S.BEHIND[0], s[k][1] - n * S.BEHIND[1], s[k][2]])) < 0.3, `${v} ${k}: ${len(sub(a[k], [s[k][0] + S.BEHIND[0], s[k][1] - n * S.BEHIND[1], s[k][2]]))}`);
  }
});

test('nothing of him leaps: no joint goes more than 9 of his lengths in a frame, nor twice as far as the frames beside it', () => {
  for (const v of VIEWS) for (const move of ['idle', 'scene'] as const) {
    const long = move === 'idle' ? S.WAIT_LONG : S.SCENE_LONG;
    const N = Math.round(long * 30);
    const at = Array.from({ length: N + 1 }, (_, i) => joints(S.himAt(move, i / 30, v)));
    for (const k of Object.keys(at[0])) {
      const step = at.slice(1).map((p, i) => len(sub(p[k], at[i][k])));
      step.forEach((d, i) => {
        assert.ok(d < 9, `${v} ${move} ${k} at ${(i / 30).toFixed(2)}: ${d.toFixed(1)}`);
        const beside = Math.max(step[i - 1] ?? d, step[i + 1] ?? d);
        assert.ok(d < 2.5 || d < beside * 2.2, `${v} ${move} ${k} jerks at ${(i / 30).toFixed(2)}: ${d.toFixed(1)} beside ${beside.toFixed(1)}`);
      });
    }
  }
});

test('the pull is as wide as he is tall, and the needle comes to the flesh', () => {
  for (const v of VIEWS) {
    const n = S.nearOf(v);
    const d = S.deadAt('idle', 0).d;
    const wide = len(sub(S.needleAt(S.himAt('idle', 0, v), n).tip, S.seamAt(d, n, 0.86)));
    assert.ok(wide > 66, `${v}: ${wide.toFixed(1)}`);
    const down = len(sub(S.needleAt(S.himAt('idle', 1.02, v), n).tip, S.seamAt(d, n, 0.97)));
    assert.ok(down < 7, `${v}: the needle ${down.toFixed(1)} from the seam`);
  }
});

test('nothing cut off by its picture, nothing cyan; the slab gone by its time', () => {
  for (const v of VIEWS) {
    for (const [move, t] of [['idle', 0], ['idle', 1], ['scene', 2.9], ['scene', 3.6], ['scene', 5], ['scene', 5.5], ['scene', 5.7], ['scene', 6.5]] as const) for (const p of [S.paintHim(move, t, v), S.paintDead(move, t, v)]) {
      if (!p) continue;
      const { w, h, d } = p.px;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (!d[i + 3]) continue;
        assert.ok(x > 0 && y > 0 && x < w - 1 && y < h - 1, `${v} ${move} ${t}: cut at ${x}, ${y}`);
        assert.ok(!(d[i + 1] > d[i] + 40 && d[i + 2] > d[i] + 40), `${v} ${move} ${t}: cyan at ${x}, ${y}`);
      }
    }
    assert.equal(S.paintDead('scene', S.SUNK, v), null);
  }
});

test("the scene's last picture is his fight's own first one, as his fight's sheets have it, pixel for pixel", () => {
  /** (a PNG of 8 bits a colour, plain or with a palette) */
  const read = (file: string): { w: number; at: (x: number, y: number) => number[] } => {
    const b: B = readFileSync(file);
    const [w, h, type] = [b.readUInt32BE(16), b.readUInt32BE(20), b[25]];
    const parts: Uint8Array[] = [];
    let [pal, tr]: Uint8Array[] = [Buffer.alloc(0), Buffer.alloc(0)];
    for (let i = 8; i < b.length;) {
      const n = b.readUInt32BE(i);
      const k = b.toString('latin1', i + 4, i + 8);
      const d = b.subarray(i + 8, i + 8 + n);
      if (k === 'IDAT') parts.push(d); else if (k === 'PLTE') pal = d; else if (k === 'tRNS') tr = d;
      i += 12 + n;
    }
    const raw: B = inflateSync(Buffer.concat(parts) as never);
    const c = type === 6 ? 4 : type === 2 ? 3 : 1;
    const o: Uint8Array = Buffer.alloc(w * h * c);
    for (let y = 0; y < h; y++) for (let x = 0; x < w * c; x++) {
      const f = raw[y * (w * c + 1)];
      const A = x >= c ? o[y * w * c + x - c] : 0;
      const B = y ? o[(y - 1) * w * c + x] : 0;
      const C = x >= c && y ? o[(y - 1) * w * c + x - c] : 0;
      const q = A + B - C;
      const [pa, pb, pc] = [Math.abs(q - A), Math.abs(q - B), Math.abs(q - C)];
      o[y * w * c + x] = raw[y * (w * c + 1) + 1 + x] + (f === 1 ? A : f === 2 ? B : f === 3 ? (A + B) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? A : pb <= pc ? B : C) : 0);
    }
    return { w, at: (x, y) => { const i = (y * w + x) * c; return c === 1 ? [pal[o[i] * 3], pal[o[i] * 3 + 1], pal[o[i] * 3 + 2], o[i] < tr.length ? tr[o[i]] : 255] : [o[i], o[i + 1], o[i + 2], c === 4 ? o[i + 3] : 255]; } };
  };
  const D = 'godot/assets/monsters';
  const J = JSON.parse(readFileSync(`${D}/fleshmancer.json`, 'utf8'));
  // (baked_figure.gd EIGHT_ORDER: front, back, toward, frontL, sideL, backL, away, side)
  for (const [v, side] of [['side', 7], ['sideL', 4]] as const) {
    let f: number[] = [];
    for (let i = 0; i < J.at.length; i += 4) if (J.at[i] === side && J.at[i + 1] === 0 && J.at[i + 2] === 0) f = J.frames[J.at[i + 3]];
    const png = read(`${D}/${J.sheets[f[0]]}`);
    const part = J.parts[f[5]];
    const mine = S.paintStood(v);
    const k = part.density ?? 1;
    let wrong = 0;
    for (let y = 0; y < f[4]; y++) for (let x = 0; x < f[3]; x++) {
      const [X, Y] = [Math.round(mine.ax - part.ax * k + x), Math.round(mine.ay - part.ay * k + y)];
      const i = (Y * mine.px.w + X) * 4;
      const a = png.at(f[1] + x, f[2] + y);
      const m = mine.px.d;
      if ((a[3] || m[i + 3]) && (Math.abs(a[3] - m[i + 3]) > 3 || (a[3] > 3 && [0, 1, 2].some((j) => Math.abs(a[j] - m[i + j]) > 6)))) wrong++;
    }
    assert.ok(wrong <= 4, `${v}: ${wrong} pixels differ`);
  }
});
