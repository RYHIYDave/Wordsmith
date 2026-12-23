// The slot canyon (src/art/canyon_slot.ts), each of its layings: the near rock never hides the floor he may stand on, each spot has room for
// him, and the hall at its end is one and the same.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { test } from 'node:test';

type Slot = typeof import('../src/art/canyon_slot');
declare const process: { env: Record<string, string | undefined> };
/** Laying `n`: the painter read afresh, as WS_CANYON tells it which it is. */
async function laying(n: number): Promise<Slot> {
  process.env.WS_CANYON = String(n);
  const C = (await import(`../src/art/canyon_slot.ts?laying=${n}`)) as Slot;
  assert.equal(C.LAYING, n);
  return C;
}
const L = [await laying(0), await laying(1), await laying(2)];

L.forEach((C, n) => {
  test(`laying ${n}: no rock stands between the eye and any place he may stand`, () => {
    let floor = 0, hid = 0;
    for (let y = 2; y < C.LAND.h - 2; y += 0.5) for (let x = 2; x < C.LAND.w - 2; x += 0.5) {
      if (!C.clearAt(x, y)) continue;
      floor++;
      const b = C.base(x, y);
      for (let z = 0.1; z < 9.6; z += 0.1) {
        const p = x + z * C.SIGHT, q = y + z * C.SIGHT;
        if (C.rockAt(p, q, b + z) < 0 || b + z < C.base(p, q) || (C.BLOCKS.length && C.blockAt(p, q, b + z)[0] < 0)) { hid++; break; }
      }
    }
    assert.ok(floor > 2000, `${floor}`);
    assert.equal(hid, 0, `${hid} of ${floor} places hidden`);
  });
  test(`laying ${n}: he has room where each picture stands him, and it is floor that is painted there`, () => {
    for (const [x, y] of Object.values(C.SPOTS)) {
      for (let a = 0; a < 6.3; a += 0.7) assert.ok(C.clearAt(x + Math.cos(a), y + Math.sin(a)));
      const d = C.dotAt(Math.round((x - y) * 32), Math.round((x + y) * 16 - C.base(x, y) * C.ZPX));
      assert.equal(d.row, C.ROW.floor);
      assert.equal(d.z, 0);
      assert.equal(d.high * C.FALL, C.base(x, y));
    }
  });
});
test('the hall is the same in every laying: its rock to the last figure, its picture to a step of its own', () => {
  const [x, y] = L[0].SPOTS.hall, cx = Math.round((x - y) * 32), cy = Math.round((x + y) * 16);
  for (let q = -9; q < 9; q += 0.7) for (let p = -9; p < 9; p += 0.7) for (const z of [0.2, 2, 6])
    for (const C of L.slice(1)) assert.ok(Math.abs(C.rockAt(x + p, y + q, z) - L[0].rockAt(x + p, y + q, z)) < 1e-6, `${p}, ${q}, ${z}`);
  // (a line of sight begins higher where the bed does, and so steps differently: a dot on an edge may fall to its other side)
  let dots = 0, off = 0;
  for (let j = -330; j < 170; j += 17) for (let i = -380; i < 380; i += 13) {
    const d = L[0].dotAt(cx + i, cy + j);
    for (const C of L.slice(1)) {
      const e = C.dotAt(cx + i, cy + j);
      dots++;
      if (e.row !== d.row || e.high !== d.high || Math.abs(e.tone - d.tone) > 0.5 || Math.abs(e.z - d.z) > 0.06) off++;
    }
  }
  assert.ok(off < dots * 0.01, `${off} of ${dots} dots differ`);
});
test('the bed falls a whole step at each lip, straight down the screen, and is level at the hall', () => {
  const C = L[1];
  assert.equal(C.FALLS.length, 3);
  C.FALLS.forEach(([u, v], k) => {
    assert.ok(Math.abs(C.base(...C.from(u, v - 2)) - C.FALL * (3 - k)) < 1e-6);
    assert.ok(Math.abs(C.base(...C.from(u, v + 2.7)) - C.FALL * (2 - k)) < 1e-6);
    assert.ok(!C.clearAt(...C.from(u, v + 0.6)) && C.clearAt(...C.from(u, v - 1.2)) && C.clearAt(...C.from(u, v + 2.7)));
  });
  assert.equal(C.base(...C.SPOTS.hall), 0);
});
