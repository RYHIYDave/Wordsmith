// SHE IN THE MIRRORS (floor 18, godot/scripts/gallery_anew.gd): the Queen of Glass painted anew, walking, standing, turning her head, as the silver gives
// her back: one byte a dot, two short ramps, cold and dim. Made from her own painter, which is on the branch art/gqueen-anew:
//   npx tsx tools/gallery_she.ts <a checkout of that branch> <out.json>     then     python3 tools/gallery_she_pack.py <out.json> [look.png]
// Ways she goes: 0 along +x, 1 along -x (glasses on a wall along x), 2 along +y, 3 along -y. Of each: 16 steps, then her head turned from 0 to 5.
import fs from 'node:fs';
import path from 'node:path';

const from = path.resolve(process.argv[2]), Q = await import(`${from}/src/art/gqueen_anew.ts`), M = await import(`${from}/src/art/gqueen_anew_moves.ts`), V = (await import(`${from}/src/art/facings_turn.ts`)).EIGHT_VIEW;
const WAYS = ['front', 'backL', 'frontL', 'back'], TURN = [-1, 1, 1, -1], N = 6;
const out: unknown[] = [];
WAYS.forEach((side, way) => {
  const still = { ...M.QA_MOVES.idle, long: 1, fps: 6, n: N, loop: false, pose: (t: number) => { const k = M.smooth((t * 6) / (N - 1)); return { ...M.REST, faceTurn: M.REST.faceTurn + (way === 0 || way === 2 ? 58 : 84) * TURN[way] * k, faceTilt: -4 - 4 * k, twist: 4 + (way === 0 || way === 2 ? 14 : 30) * TURN[way] * k, eyes: 1 + k, flash: -1 }; } };
  for (const [m, n] of [[{ ...M.QA_MOVES.walk, pose: (t: number) => ({ ...M.QA_MOVES.walk.pose(t), pitch: 2, flash: -1 }) }, 16], [still, N]] as [any, number][]) for (let i = 0; i < n; i++) {
    const d = Q.drawQa(M.frameOf(m, i), V[side]), { w: W, h: H, d: D } = d.px;
    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (D[(y * W + x) * 4 + 3] > 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, c = Buffer.alloc(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = ((y0 + y) * W + x0 + x) * 4, [r, g, b, a] = D.subarray(q, q + 4);
      if (a <= 90) continue;
      const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255, v = Math.min(11, Math.floor(Math.sqrt(l) * 12));
      c[y * w + x] = 1 + v + (r > g * 1.22 && l > 0.02 ? 12 : 0);
    }
    out.push({ way, i: n === 16 ? i : 16 + i, w, h, ax: Q.QA_CANVAS.ax - x0, ay: Q.QA_CANVAS.ay - y0, c: c.toString('base64') });
  }
});
fs.writeFileSync(process.argv[3], JSON.stringify(out));
