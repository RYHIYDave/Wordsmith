// THE RANGER'S SIX ANIMALS PAINTED ANEW (src/art/companions_anew.ts): what must hold of every one of them, measured.
//   node --import tsx --test tests/companions_anew.test.ts
// @ts-ignore - node typings are not part of this project
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import { ANEW_CANVAS, ANEW_SIDES, animalPainted, animalSolid } from '../src/art/companions_anew';
import { COMP_ATTACK, KINDS, groundOf, moveFrames } from '../src/art/companions_art_moves';
import type { Px } from '../src/engine/px';

const LISTS = JSON.parse(readFileSync('godot/assets/companions/companions.json', 'utf8')).lists as Record<string, { lists: { name: string; fps: number; n: number }[] }>;

test('their paws grip: one that is down goes back under it just as fast as the floor goes by', () => {
  for (const k of ['wolf', 'fox', 'tortoise'] as const) {
    const n = moveFrames(k), P = Array.from({ length: n + 1 }, (_, i) => animalSolid(k, 'walk', i / 30, 'front').paws);
    let held = 0;
    for (let i = 0; i < n; i++) for (let f = 0; f < 4; f++) {
      if (P[i][f][2] > 0.01 || P[i + 1][f][2] > 0.01) continue;
      const slip = Math.abs(P[i][f][0] - P[i + 1][f][0] - groundOf(k) / 30);
      assert.ok(slip < 0.02, `${k}: paw ${f} slips ${slip.toFixed(2)} dots in picture ${i}`);
      held++;
    }
    assert.ok(held >= 4, `${k}: hardly a paw is ever down`);
  }
});
test('the wolf and the fox leave the ground: a moment of the lope with no paw down', () => {
  for (const k of ['wolf', 'fox'] as const) {
    const up = Array.from({ length: moveFrames(k) }, (_, i) => animalSolid(k, 'walk', i / 30, 'front').paws.every((p) => p[2] > 1)).filter(Boolean).length;
    assert.ok(up >= 1, `${k}: always a paw on the floor`);
  }
});
test('nothing goes under the floor, and no paw does', () => {
  for (const k of KINDS) for (const l of LISTS[k].lists) for (let i = 0; i < l.n; i += 2) {
    const { b, paws } = animalSolid(k, l.name === 'idle' ? 'stand' : l.name, i / l.fps, 'front');
    const low = Math.min(...b.tris.flatMap((t) => t.p.map((p) => p[2])));
    assert.ok(low > -1.2, `${k} ${l.name} ${i}: ${low.toFixed(1)} under the floor`);
    for (const p of paws) assert.ok(p[2] > -0.01);
  }
});
test('no picture is cut by its canvas, none is empty, and no side is another in a mirror', () => {
  const flat = (p: Px): string => p.d.join();
  const turned = (p: Px): string => { const o = new Uint8ClampedArray(p.d.length); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) for (let c = 0; c < 4; c++) o[(y * p.w + x) * 4 + c] = p.d[(y * p.w + p.w - 1 - x) * 4 + c]; return o.join(); };
  for (const k of KINDS) {
    const stand = ANEW_SIDES.map((s) => animalPainted(k, 'stand', 0, s).px);
    assert.notEqual(flat(stand[0]), turned(stand[2]), k);
    assert.notEqual(flat(stand[1]), turned(stand[3]), k);
    for (const s of ANEW_SIDES) for (const t of [0.3, COMP_ATTACK.hit, 0.5, 0.6]) {
      const b = animalPainted(k, 'attack', t, s).px.bounds(1);
      assert.ok(b && b.x > 1 && b.y > 1 && b.x + b.w < ANEW_CANVAS.w - 1 && b.y + b.h < ANEW_CANVAS.h - 1, `${k} at ${t} from ${s}: ${JSON.stringify(b)}`);
    }
  }
});
test('large calm planes: five dots of one colour together at least, at most 45 of 100 neighbours of another colour (standing, all four sides together)', () => {
  for (const k of KINDS) {
    let dots = 0, bits = 0, other = 0, pairs = 0;
    for (const s of ANEW_SIDES) for (const t of [0, 0.8, 1.6]) {
      const p = animalPainted(k, 'stand', t, s).px, W = p.w, N = W * p.h, c = new Uint32Array(p.d.buffer.slice(0)), on = (i: number): boolean => p.d[i * 4 + 3] >= 200, seen = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        if (!on(i)) continue;
        dots++;
        for (const j of [i + 1, i + W]) if (on(j)) { pairs++; if (c[i] !== c[j]) other++; }
        if (seen[i]) continue;
        bits++;
        const q = [i];
        seen[i] = 1;
        for (let a = 0; a < q.length; a++) for (const d of [-1, 1, -W, W]) if (on(q[a] + d) && !seen[q[a] + d] && c[q[a] + d] === c[i]) { seen[q[a] + d] = 1; q.push(q[a] + d); }
      }
    }
    assert.ok(dots / bits >= 5 && other / pairs <= 0.45, `${k}: ${(dots / bits).toFixed(1)} together, ${Math.round((other / pairs) * 100)} of 100 of another colour`);
  }
});
