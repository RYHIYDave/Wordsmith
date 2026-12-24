// A town's grounds baked (src/art/yard_kit.ts): one picture, a byte a dot, in colours of its own by night and by day; and what is alive in it, told.
//   What of it changes (`patches`: a gate up or down, a banner, shutters) is laid step by step over the whole and only what differs is kept, on a sheet of its own.
//   WS_TMP=<dir> npx tsx tools/grounds_bake.ts <town|camp|rim>      writes godot/assets/<its place>/grounds.solid (read by godot/scripts/grounds.gd)
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import { O } from '../src/art/yard_kit';
import { GROUNDS } from './grounds_places';
const [who, hand] = process.argv.slice(2), HANDS = 4, TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', P = GROUNDS[who], [bx, by, w, h] = P.box;
fs.mkdirSync(TMP, { recursive: true });
if (hand !== undefined) {
  P.done?.(); const alive = P.lay(), k = Number(hand), a = new Uint8Array(w * Math.ceil(h / 8 / HANDS) * 8);
  let r = 0;
  for (let j = 0; j < h; j++) if ((j >> 3) % HANDS === k) { for (let i = 0; i < w; i++) a[r * w + i] = A.look(bx + i, by + j + O * 32, false).c; r++; }
  fs.writeFileSync(`${TMP}/gb_${who}_${k}`, a.subarray(0, r * w));
  // (a chimney's or a lantern's place in the picture's own dots: the town's)
  const at = (L: number[][]): number[][] => L.map(([x, y, z]) => [Math.round((x - y) * 32), Math.round((x + y) * 16 - z * A.ZPX)]);
  if (!k) fs.writeFileSync(`${TMP}/gb_${who}.json`, JSON.stringify({ x: bx, y: by, w, h, night: A.NIGHT, day: A.DAY, alive: { smoke: at(alive.smoke), lanterns: at(alive.lanterns) } }));
  // (every step of every piece, dealt out among the hands)
  const out: { key: string; k: number; x: number; y: number; w: number; h: number; c: string }[] = [];
  let n = 0;
  for (const p of P.patches ?? []) {
    const [x0, y0, z0, x1, y1, z1] = p.box, X = Math.floor((x0 - y1) * 32), Y = Math.floor((x0 + y0) * 16 - z1 * A.ZPX), W = Math.ceil((x1 - y0) * 32) - X, H = Math.ceil((x1 + y1) * 16 - z0 * A.ZPX) - Y;
    const at = (): Uint8Array => { const o = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) o[j * W + i] = A.look(X + i, Y + j + O * 32, false).c; return o; };
    if (!Array.from({ length: p.n }, (_, q) => (n + q) % HANDS).includes(k)) { n += p.n; continue; }
    P.done?.(); P.lay(); const whole = at();
    for (let q = 0; q < p.n; q++, n++) if (n % HANDS === k) {
      P.done?.(); p.set(q); P.lay(); const now = at(); let a0 = W, b0 = H, a1 = -1, b1 = -1;
      for (let i = 0; i < now.length; i++) if (now[i] === whole[i]) now[i] = 0; else { const x = i % W, y = Math.floor(i / W); a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, y); b1 = Math.max(b1, y); }
      if (a1 < 0) { out.push({ key: p.key, k: q, x: 0, y: 0, w: 0, h: 0, c: '' }); continue; }
      const w1 = a1 - a0 + 1, h1 = b1 - b0 + 1, c = new Uint8Array(w1 * h1); for (let j = 0; j < h1; j++) c.set(now.subarray((b0 + j) * W + a0, (b0 + j) * W + a0 + w1), j * w1);
      out.push({ key: p.key, k: q, x: X + a0, y: Y + b0, w: w1, h: h1, c: Buffer.from(c).toString('base64') });
    }
  }
  fs.writeFileSync(`${TMP}/gb_${who}_p${k}.json`, JSON.stringify(out));
  process.exit(0);
}
await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => spawn(process.execPath, ['--import', 'tsx', 'tools/grounds_bake.ts', who, String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${k}`)) : ok())))));
console.log(execFileSync('python3', ['tools/grounds_pack.py', TMP, who, P.out]).toString().trim());
