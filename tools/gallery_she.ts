// SHE IN THE MIRRORS (floor 18, godot/scripts/gallery_anew.gd): the Queen of Glass as she stands behind the silver and stares: one byte a dot, two short ramps. Made from her own painter:
//   npx tsx tools/gallery_she.ts . <out.json>     then     python3 tools/gallery_she_pack.py <out.json> [look.png]
// Four ways she stands: 0 toward +x (out of a glass on a wall along y), 1 her back half turned, 2 toward +y (out of a glass on a wall along x), 3 her back the other way. Of each nine
// pictures: of 0 and 2 her head from far to the one side, by the middle (4), to the other; of 1 and 3 from straight ahead round to where it looks out over her shoulder.
import fs from 'node:fs';
import path from 'node:path';

const from = path.resolve(process.argv[2]), Q = await import(`${from}/src/art/gqueen_anew.ts`), M = await import(`${from}/src/art/gqueen_anew_moves.ts`), V = (await import(`${from}/src/art/facings_turn.ts`)).EIGHT_VIEW;
const WAYS = ['front', 'backL', 'frontL', 'back'], TURN = [-1, 1, 1, -1], N = 9;
const out: unknown[] = [];
WAYS.forEach((side, way) => {
  const fore = way === 0 || way === 2;
  const still = { ...M.QA_MOVES.idle, long: 1, fps: N, n: N, loop: false, pose: (t: number) => { const i = Math.round(t * N), k = fore ? (i - 4) / 4 : TURN[way] * M.smooth(i / (N - 1)), a = Math.abs(k); return { ...M.REST, faceTurn: M.REST.faceTurn + (fore ? 66 : 84) * k, faceTilt: -4 - 3 * a, twist: 4 + (fore ? 12 : 30) * k, eyes: 1 + a, flash: -1 }; } };
  for (let i = 0; i < N; i++) {
    const m = still as any;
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
    out.push({ way, i, w, h, ax: Q.QA_CANVAS.ax - x0, ay: Q.QA_CANVAS.ay - y0, c: c.toString('base64') });
  }
});
fs.writeFileSync(process.argv[3], JSON.stringify(out));
