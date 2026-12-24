// THE MAGE'S NEW MOVES: single pictures for her page, her braids hung as the game hangs them (engine/tails.ts).
//   npx tsx tools/mage_moves_actors.ts <dir> <name=move:picture:side | @=move:from:to:side> ...  (@: every picture from the one to the other, <move>_<side>_<picture>)
//        -> <dir>/<name>.png and <dir>/actors-<first name>.json {name: {ax, ay, head, palm}}
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { Tails } from '../src/engine/tails';
import { ANEW_TAILS } from '../src/art/mage_anew';
import { MM_MOVES } from '../src/art/mage_moves_anew';
import { mmFrame } from '../src/art/mage_moves_anew_art';
import type { MuSide } from '../src/art/mage_up';
// @ts-ignore
import { encodePng } from './png.mjs';
import { paintWithoutCanvas } from '../tests/helpers';
paintWithoutCanvas();
const [dir, ...asks] = process.argv.slice(2), told: Record<string, object> = {};
mkdirSync(dir, { recursive: true });
const jobs: { name: string; move: string; pics: number[]; led: number; side: string }[] = asks.map((ask) => {
  const [name, what] = ask.split('='), w = what.split(':');
  if (name === '@') return { name: '', move: w[0], pics: Array.from({ length: Number(w[2]) - Number(w[1]) + 1 }, (_, i) => Number(w[1]) + i), led: 0, side: w[3] };
  return { name, move: w[0], pics: [Number(w[1])], led: 3, side: w[2] };
});
for (const job of jobs) {
 const m = MM_MOVES[job.move], streak = job.move.startsWith('wave'), side = job.side, facing = side === 'frontL' || side === 'sideL' || side === 'backL' ? -1 : 1;
 const tails = new Tails(ANEW_TAILS);
 for (const [nth, pic] of job.pics.entries()) {
  const t = pic / m.fps, name = job.name || `${job.move}_${side}_${pic}`;
  let f!: ReturnType<typeof mmFrame>;
  for (let i = job.led; i >= 0; i--) {
    f = mmFrame(m, m.round ? t - i / 30 : Math.max(0, t - i / 30), side as MuSide, undefined, !streak);
    for (let k = nth === 0 && i === job.led ? 40 : 4; k > 0; k--) tails.step(1 / 60, f.tails.map((r) => ({ ...r, x: r.x / 2, y: r.y / 2 })), f.ax / 2, f.ay / 2, facing, 0, 0);
  }
  const out = new Px(f.px.w, f.px.h), lay = (over: boolean): void => {
    const buf = new Uint8ClampedArray(192 * 152 * 4);
    if (!tails.paint(buf, over)) return;
    for (let y = 0; y < 152; y++) for (let x = 0; x < 192; x++) { const s = (y * 192 + x) * 4, X = x + f.ax - 96, Y = y + f.ay - 112; if (buf[s + 3] && X >= 0 && Y >= 0 && X < out.w && Y < out.h) out.d.set([buf[s], buf[s + 1], buf[s + 2], 255], (Y * out.w + X) * 4); }
  };
  lay(false);
  for (let i = 0; i < f.px.d.length; i += 4) if (f.px.d[i + 3]) out.d.set(f.px.d.subarray(i, i + 4), i);
  lay(true);
  writeFileSync(`${dir}/${name}.png`, encodePng(out.w, out.h, new Uint8Array(out.d)));
  told[name] = { ax: f.ax, ay: f.ay, head: f.head, palm: f.palm };
 }
}
writeFileSync(`${dir}/actors-${asks[0].replace(/[^a-z0-9]/gi, '')}.json`, JSON.stringify(told));
