// ONE SCREEN of the Swan Gardens anew as Godot lays it (the hour by the height, the city's mist flat): npx tsx tools/garden_look.ts x,y ...  -> $WS_TMP/p_x_y.png
// and its three numbers. (WS_LAST=1: what moves, at its last step.)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { encodePng } from './png.mjs';
import { WALLS, hourAt, hours } from '../src/art/garden_anew';
import { read } from './solid_places';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', w = 1266, h = 584;
const run = (dir: string, x: string, y: string, k: number): Promise<void> => new Promise((ok, no) => spawn(process.execPath, ['--import', 'tsx', 'tools/godot_solid.ts', 'garden', 'look', 'floor16', x, y, String(k)], { stdio: 'inherit', env: { ...process.env, WS_TMP: dir } }).on('exit', (c) => (c ? no(new Error('look')) : ok())));
let H: number[][][] = [];
for (const at of process.argv.slice(2)) {
  const [x, y] = at.split(','), cx = Math.round((+x - +y) * 32), cy = Math.round((+x + +y) * 16), dir = `${TMP}/l_${x}_${y}`;
  fs.mkdirSync(dir, { recursive: true });
  await Promise.all([0, 1, 2, 3].map((k) => run(dir, x, y, k)));
  const day = JSON.parse(fs.readFileSync(`${dir}/look_tones`, 'utf8'))[0] as number[][];
  if (!H.length) { const { PLACES } = await import('./solid_places'); PLACES.garden.lay('floor16'); H = [...hours(), day]; void WALLS; void read; }
  const d = new Uint8Array(w * h * 4), V: number[] = [];
  for (let k = 0; k < 4; k++) {
    const a = fs.readFileSync(`${dir}/look_${k}`); let q = 0;
    for (let j = 0; j < h; j++) if ((j >> 3) % 4 === k) { for (let i = 0; i < w; i++) {
      const n = a[q * w + i], X = cx - 633 + i, Y = cy - 292 + j, t = hourAt((Y / 16 - X / 32) / 2), b = Math.min(2, Math.floor(t)), f = t - b, m = n || H[0].findIndex((_, z) => z === day.length - 18);
      const c = [0, 1, 2].map((z) => H[b][m][z] + (H[b + 1][m][z] - H[b][m][z]) * f);
      d.set([c[0], c[1], c[2], 255], (j * w + i) * 4); V.push(Math.max(...c));
    } q++; }
  }
  fs.writeFileSync(`${TMP}/p_${x}_${y}.png`, encodePng(w, h, d));
  V.sort((p, q) => p - q);
  const under = (v: number): number => { const i = V.findIndex((z) => z >= v); return ((i < 0 ? V.length : i) / V.length) * 100; };
  console.log(at, `under 16: ${under(16).toFixed(1)}%  under 110: ${under(110).toFixed(0)}%  light (128+): ${(100 - under(128)).toFixed(0)}%  middle ${Math.round(V[V.length >> 1])}`);
}
process.exit(0);
