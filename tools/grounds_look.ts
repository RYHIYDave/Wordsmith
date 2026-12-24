// A town's grounds looked at whole, before they are baked: npx tsx tools/grounds_look.ts <town|camp|rim> <out.png> [--step=2] [--day] [--box=sx,sy,w,h in the town's own dots]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import { O } from '../src/art/yard_kit';
import { GROUNDS } from './grounds_places';
import { encodePng } from './png.mjs';
const args = process.argv.slice(2), opt = (n: string): string | undefined => args.find((q) => q.startsWith(`--${n}=`))?.slice(n.length + 3), HANDS = 4, TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid';
const [who, out] = args, P = GROUNDS[who], step = Number(opt('step') ?? 2), [bx, by, bw, bh] = (opt('box')?.split(',').map(Number) ?? P.box), w = Math.floor(bw / step), h = Math.floor(bh / step), k = opt('hand');
if (k !== undefined) {
  P.lay();
  const a = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === Number(k)) for (let i = 0; i < w; i++) a[j * w + i] = A.look(bx + i * step, by + j * step + O * 32, false).c;
  fs.writeFileSync(`${TMP}/gl_${k}`, a); if (k === '0') fs.writeFileSync(`${TMP}/gl_tones`, JSON.stringify([A.NIGHT, A.DAY]));
  process.exit(0);
}
fs.mkdirSync(TMP, { recursive: true });
await Promise.all(Array.from({ length: HANDS }, (_, q) => new Promise<void>((ok, no) => spawn(process.execPath, ['--import', 'tsx', 'tools/grounds_look.ts', ...args, `--hand=${q}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${q}`)) : ok())))));
const T = JSON.parse(fs.readFileSync(`${TMP}/gl_tones`, 'utf8'))[args.includes('--day') ? 1 : 0], d = new Uint8Array(w * h * 4);
for (let q = 0; q < HANDS; q++) { const a = fs.readFileSync(`${TMP}/gl_${q}`); for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === q) for (let i = 0; i < w; i++) d.set([...(a[j * w + i] ? T[a[j * w + i]] : [90, 0, 60]), 255], (j * w + i) * 4); }
fs.writeFileSync(out, encodePng(w, h, d)); console.log(out, w, h, 'colours', T.length);
