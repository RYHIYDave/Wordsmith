// THE UNFINISHED MADE AGAIN, A LIST OF HIS AS PICTURES (art/unfinished2_moves.ts): each frame a picture of its own, and where his feet
// are, for tools/unfinished2_film.py to lay on the quarry and film. Nothing of the game imports it.
//   tsx tools/unfinished2_film.ts <list> <out dir> [side: front, back, toward, frontL, sideL, backL, away, side; or rear] [from] [to]
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { UF2_CANVAS, UF2_LAST, sculptUnfinished2 } from '../src/art/unfinished2_sculpt';
import { UF2_LISTS } from '../src/art/unfinished2_moves';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const [name = 'tearFree', out = '/tmp/uf2f', view = 'front', from = '0', to = '9999'] = process.argv.slice(2);
/**
 * REAL PAINTINGS FOR EVERY DIRECTION (his art rulebook's Monsters 9, 8 Dec 2026: “I want all mobs to have 4 real paintings for
 * directions, and bosses to have 8”): each of the eight sides the game numbers (godot/scripts/baked_figure.gd EIGHT_ORDER) is him
 * turned round for real, seen by the one camera: how far he is turned to his left from facing down and to the right. `rear` is
 * the old back view, kept for the record.
 */
const TURN: Record<string, number> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
const L = UF2_LISTS.find((l) => l.name === name);
if (!L) throw new Error(`no list ${name}`);
mkdirSync(out, { recursive: true });
const C = UF2_CANVAS;
const t0 = Date.now();
// (where his mark and his eye are in each picture, and how strong the fire in him: the game's lights about him, the bake's `parts`)
const meta: Record<string, number[]> = {};
for (let i = Number(from); i < Math.min(L.n, Number(to)); i++) {
  const pose = L.at(i);
  const d = view in TURN ? sculptUnfinished2('front', { ...pose, turn: (pose.turn ?? 0) + TURN[view] }, 45, C) : sculptUnfinished2(view as 'rear', pose, 45, C);
  writeFileSync(`${out}/${String(i).padStart(3, '0')}.png`, Buffer.from(encodePng(d.px.w, d.px.h, d.px.d)));
  // (a light only where its point is seen: not where something nearer covers it, a block held before his chest, his own arm)
  const seen = (p: [number, number, number] | null): number[] => {
    if (!p) return [-1, -1];
    const q = d.st.at(p);
    const x = Math.round(q[0]);
    const y = Math.round(q[1]);
    if (x < 0 || y < 0 || x >= d.px.w || y >= d.px.h) return [-1, -1];
    return d.z[y * d.px.w + x] > d.st.near(p) + 20 ? [-1, -1] : [q[0], q[1]];
  };
  const m = seen(UF2_LAST.mark);
  const e = seen(UF2_LAST.eye);
  meta[String(i)] = [m[0], m[1], e[0], e[1], pose.glow ?? 1, pose.gone ? 1 : 0];
}
writeFileSync(`${out}/meta_${from}.json`, JSON.stringify(meta));
writeFileSync(`${out}/info.json`, JSON.stringify({ name, fps: L.fps, n: L.n, ax: C.ax, ay: C.ay, w: C.w, h: C.h }));
console.log(name, L.n, 'frames', Date.now() - t0, 'ms');
