// A LOOK AT THE LAST HALL before it is baked: one phone's screen round the dot (cx, cy) of its floor's screen, in seconds, no fight, no godot: $WS_TMP/hall.png
//   npx tsx tools/last_hall_look.ts [cx cy] [rime|low|high]
import { fork } from 'node:child_process';
import fs from 'node:fs';
import { NIGHT } from '../src/art/solid/world';
import { floorDot, lay, wallDot } from '../src/art/last_hall';
import { encodePng } from './png.mjs';
const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', [cx = '0', cy = '384', kind = '', k = ''] = process.argv.slice(2), W = 1266, H = 584, N = 4;
if (k) {
  lay();
  const a = new Uint8Array(W * H * 3);
  for (let y = 0; y < H; y++) if ((y >> 2) % N === Number(k)) for (let x = 0; x < W; x++) {
    const X = x - 633 + Number(cx), Y = y - 292 + Number(cy), more = kind !== 'none';
    let q = floorDot(X, Y, more);
    if (!q.c) q = wallDot(X, Y, more);
    const c = kind === 'low' ? [q.low * 17, 0, 0] : kind === 'high' ? [q.high * 17, q.high * 17, q.high * 17] : NIGHT[kind === 'rime' && q.rime ? q.rime : q.c];
    a.set(c, (y * W + x) * 3);
  }
  fs.writeFileSync(`${TMP}/hall_${k}`, a);
} else {
  fs.mkdirSync(TMP, { recursive: true });
  await Promise.all(Array.from({ length: N }, (_, i) => new Promise((ok) => fork(process.argv[1], [cx, cy, kind || 'none', String(i)], { execArgv: ['--import', 'tsx'] }).on('exit', ok))));
  const d = new Uint8Array(W * H * 4).fill(255);
  for (let i = 0; i < N; i++) { const a = fs.readFileSync(`${TMP}/hall_${i}`); for (let y = 0; y < H; y++) if ((y >> 2) % N === i) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) d[(y * W + x) * 4 + c] = a[(y * W + x) * 3 + c]; }
  fs.writeFileSync(`${TMP}/hall.png`, encodePng(W, H, d));
}
