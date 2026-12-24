// A town's grounds baked (src/art/yard_kit.ts): one picture, a byte a dot, in colours of its own by night and by day; and what is alive in it, told.
//   WS_TMP=<dir> npx tsx tools/grounds_bake.ts <town|camp|rim>      writes godot/assets/<its place>/grounds.solid (read by godot/scripts/grounds.gd)
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import { O } from '../src/art/yard_kit';
import { GROUNDS } from './grounds_places';
const [who, hand] = process.argv.slice(2), HANDS = 4, TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', P = GROUNDS[who], [bx, by, w, h] = P.box;
fs.mkdirSync(TMP, { recursive: true });
if (hand !== undefined) {
  const alive = P.lay(), k = Number(hand), a = new Uint8Array(w * Math.ceil(h / 8 / HANDS) * 8);
  let r = 0;
  for (let j = 0; j < h; j++) if ((j >> 3) % HANDS === k) { for (let i = 0; i < w; i++) a[r * w + i] = A.look(bx + i, by + j + O * 32, false).c; r++; }
  fs.writeFileSync(`${TMP}/gb_${who}_${k}`, a.subarray(0, r * w));
  // (a chimney's or a lantern's place in the picture's own dots: the town's)
  const at = (L: number[][]): number[][] => L.map(([x, y, z]) => [Math.round((x - y) * 32), Math.round((x + y) * 16 - z * A.ZPX)]);
  if (!k) fs.writeFileSync(`${TMP}/gb_${who}.json`, JSON.stringify({ x: bx, y: by, w, h, night: A.NIGHT, day: A.DAY, alive: { smoke: at(alive.smoke), lanterns: at(alive.lanterns) } }));
  process.exit(0);
}
await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => spawn(process.execPath, ['--import', 'tsx', 'tools/grounds_bake.ts', who, String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${k}`)) : ok())))));
console.log(execFileSync('python3', ['tools/grounds_pack.py', TMP, who, P.out]).toString().trim());
