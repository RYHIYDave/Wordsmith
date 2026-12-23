// The flood spirit's solids (art/flood_solids.ts): each cut into a closed mesh inside its own box, its grain meeting itself.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FORE, SOLIDS, grain, sculpt } from '../src/art/flood_solids';

test('every solid is one closed skin, clear of its box', () => {
  for (const [k, s] of Object.entries(SOLIDS)) {
    const m = sculpt(s);
    assert.ok(m.idx.length > 300, `${k} is there`);
    const edges = new Map<number, number>();
    const n = m.pos.length / 3;
    for (let i = 0; i < m.idx.length; i += 3) for (let j = 0; j < 3; j++) {
      const a = m.idx[i + j], b = m.idx[i + ((j + 1) % 3)];
      const e = Math.min(a, b) * n + Math.max(a, b);
      edges.set(e, (edges.get(e) ?? 0) + 1);
    }
    let open = 0;
    for (const c of edges.values()) if (c % 2) open++;
    assert.equal(open, 0, `${k}: ${open} open edges`);
    for (let i = 0; i < m.pos.length; i++) assert.ok(m.pos[i] > s.lo[i % 3] + s.cell * 0.5 && m.pos[i] < s.hi[i % 3] - s.cell * 0.5, `${k} is cut off by its box`);
  }
});
test('only a tree bends, and only its roots', () => {
  const m = sculpt(SOLIDS.tree);
  let most = 0;
  for (let i = 0; i < m.pos.length; i += 3) {
    const w = m.col[(i / 3) * 4 + 1];
    if (m.pos[i + 1] < FORE - 0.3) assert.equal(w, 0);
    most = Math.max(most, w);
  }
  assert.ok(most > 0.8);
});
test("the water's grain meets itself", () => {
  const g = grain(128);
  let seam = 0, inside = 0;
  for (let y = 0; y < 128; y++) (seam += Math.abs(g[y * 512] - g[y * 512 + 508])), (inside += Math.abs(g[y * 512 + 240] - g[y * 512 + 244]));
  assert.ok(seam < inside * 2.5 + 200, `${seam} against ${inside}`);
});
