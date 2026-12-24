// THE DROWNED EYE'S ENTRANCE, BAKED FOR GODOT (src/art/eye_scene.ts; played by godot/scripts/boss_cines/eye.gd). His fight's pictures
// (godot/assets/colossus) are not opened.
//   npx tsx tools/bake_eye_entrance.ts        all of it, each sheet by a process of its own; run again, the same bytes. `eye`, `jaws`, `arm0`,
//                                             `arm1`: those sheets alone, the others left as they are
// Makes godot/assets/eye_entrance/<sheet>.png and eye.json: for each sheet how many of its pixels go to a game pixel, and each frame [x, y, w, h,
// its corner from his middle at the water, game pixels]; the tentacles' spines, frame by frame.
// Then: godot --headless --path godot --import
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as E from '../src/art/eye_scene';
import { EYE_ANEW } from '../src/art/eye_anew';
import { encodePng } from './png.mjs';

// (HIM PAINTED AGAIN: WS_EYE_ANEW=1 before it: his new flesh, a dot a game pixel, into godot/assets/eye_anew/entrance)
EYE_ANEW.on = process.env.WS_EYE_ANEW === '1';
const DIR = EYE_ANEW.on ? 'godot/assets/eye_anew/entrance' : 'godot/assets/eye_entrance';
const PER = EYE_ANEW.on ? 1 : 2;
mkdirSync(DIR, { recursive: true });
const ALL = ['eye', 'jaws', 'arm0', 'arm1'];
const part = process.argv[2] === '--part' ? process.argv[3] : '';
const want = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const trim = (p: E.Pic): E.Pic => {
  let [x0, y0, x1, y1] = [p.w, p.h, -1, -1];
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (p.d[(j * p.w + i) * 4 + 3]) [x0, y0, x1, y1] = [Math.min(x0, i), Math.min(y0, j), Math.max(x1, i), Math.max(y1, j)];
  if (x1 < 0) return { w: 1, h: 1, ox: 0, oy: 0, d: new Uint8Array(4) };
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const d = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) d.set(p.d.subarray(((j + y0) * p.w + x0) * 4, ((j + y0) * p.w + x0 + w) * 4), j * w * 4);
  return { w, h, ox: p.ox + x0, oy: p.oy + y0, d };
};
function sheet(name: string, per: number, across: number, pics: E.Pic[]): void {
  const ps = pics.map(trim);
  const at: number[][] = [];
  let [x, y, row, W] = [0, 0, 0, 0];
  for (const p of ps) {
    if (x && x + p.w > across) [x, y, row] = [0, y + row + 1, 0];
    at.push([x, y]);
    x += p.w + 1;
    row = Math.max(row, p.h);
    W = Math.max(W, x);
  }
  const H = y + row;
  if (W > 4096 || H > 4096) throw new Error(`${name}: ${W} x ${H}`);
  const d = new Uint8Array(W * H * 4);
  ps.forEach((p, n) => {
    for (let j = 0; j < p.h; j++) d.set(p.d.subarray(j * p.w * 4, (j + 1) * p.w * 4), ((at[n][1] + j) * W + at[n][0]) * 4);
  });
  writeFileSync(`${DIR}/${name}.png`, encodePng(W, H, d));
  // (the last line of a part's own process: what the whole is told of it)
  const said = { per, frames: ps.map((p, n) => [...at[n], p.w, p.h, p.ox / per, p.oy / per]) };
  console.log(`${name}: ${ps.length} pictures, ${W} x ${H}, ${((W * H * 4) / 1048576).toFixed(1)} MB in memory`);
  console.log(JSON.stringify(said));
}
/** A part baked by a process of its own: all it said. */
function said1(k: string): Promise<string> {
  return new Promise((ok, no) => {
    const p = spawn(process.execPath, [...process.execArgv, process.argv[1], '--part', k], { stdio: ['ignore', 'pipe', 'inherit'] });
    const said: Buffer[] = [];
    p.stdout.on('data', (b: Buffer) => said.push(b));
    p.on('close', (code: number) => (code ? no(new Error(`${k}: ${code}`)) : ok(Buffer.concat(said).toString().trim())));
  });
}
if (part === 'eye') sheet('eye', PER, 1100, E.EYE_AT.map(E.eyePic));
else if (part === 'jaws') sheet('jaws', PER, 1100, [E.jawsPic()]);
else if (part) {
  // (a tentacle: half of its frames, every other one, by a process of its own, which is the slow of it; the other half here)
  const i = Number(part[3]);
  const half = (odd: number): [number, E.Pic][] => Array.from({ length: E.RISE.long }, (_, k) => k).filter((k) => k % 2 === odd).map((k) => [k, trim(E.armPic(i, k))]);
  if (part.endsWith('odd')) console.log(JSON.stringify(half(1).map(([k, p]) => [k, { ...p, d: Buffer.from(p.d).toString('base64') }])));
  else {
    const odd = said1(`arm${i}odd`);
    const pics: E.Pic[] = [];
    for (const [k, p] of half(0)) pics[k] = p;
    for (const [k, p] of JSON.parse(await odd) as [number, E.Pic & { d: string }][]) pics[k] = { ...p, d: new Uint8Array(Buffer.from(p.d, 'base64')) };
    sheet(part, 1, 2000, pics);
  }
}
else {
  const J = existsSync(`${DIR}/eye.json`) ? JSON.parse(readFileSync(`${DIR}/eye.json`, 'utf8')) : {};
  const sheets: Record<string, unknown> = want.length < ALL.length && J.sheets ? J.sheets : {};
  await Promise.all(want.map(async (k) => {
    const lines = (await said1(k)).split('\n');
    sheets[k] = JSON.parse(lines[lines.length - 1]);
    console.log(lines[0]);
  }));
  writeFileSync(`${DIR}/eye.json`, JSON.stringify({
    sheets: Object.fromEntries(ALL.filter((k) => sheets[k]).map((k) => [k, sheets[k]])),
    eye: { lids: E.LIDS, looks: E.LOOKS, pupils: E.PUPILS },
    arms: { ...E.RISE, spine: [0, 1].map((i) => Array.from({ length: E.RISE.long }, (_, k) => E.armSpine(i, k))) },
  }));
}
