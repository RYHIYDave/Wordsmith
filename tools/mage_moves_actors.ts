// THE MAGE'S NEW MOVES: single pictures for her page, her braids hung as the game hangs them (engine/tails.ts).
//   npx tsx tools/mage_moves_actors.ts <dir> <name=move:picture:side> ...      -> <dir>/<name>.png and <dir>/actors-<first name>.json {name: {ax, ay, head, palm}}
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
for (const ask of asks) {
  const [name, what] = ask.split('='), [move, pic, side] = what.split(':'), m = MM_MOVES[move], t = Number(pic) / m.fps, streak = move.startsWith('wave');
  const tails = new Tails(ANEW_TAILS), facing = side === 'frontL' || side === 'sideL' || side === 'backL' ? -1 : 1;
  let f!: ReturnType<typeof mmFrame>;
  for (let i = 3; i >= 0; i--) {
    f = mmFrame(m, m.round ? t - i / 30 : Math.max(0, t - i / 30), side as MuSide, undefined, !streak);
    for (let k = i === 3 ? 40 : 4; k > 0; k--) tails.step(1 / 60, f.tails.map((r) => ({ ...r, x: r.x / 2, y: r.y / 2 })), f.ax / 2, f.ay / 2, facing, 0, 0);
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
writeFileSync(`${dir}/actors-${asks[0].split('=')[0]}.json`, JSON.stringify(told));
