// THE WARPED WORDSMITH'S ENTRANCE, BAKED FOR GODOT (src/art/wordsmith_scene.ts, wordsmith_entrance.ts). STEP ONE: ITS FIVE STILLS.
//   npx tsx tools/bake_wordsmith_entrance.ts      (run again, the same bytes)
// Makes godot/assets/ws_entrance/<still>.png (them), <still>_glow.png (what the word's light falls on, white), <still>_near.png (the jaw that is
// before the word) and stills.json: each picture's floor point, its size, and where the word stands in it. Then: godot --headless --path godot --import
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintWork } from '../src/art/wordsmith_entrance';
import { eyeOf, forefeet, stills } from '../src/art/wordsmith_scene';
import { add } from '../src/art/skeleton';
import { rnd } from '../src/art/endless_splash';
import { chunk } from '../src/art/queen_perch';
import { encodePng } from './png.mjs';

const DIR = 'godot/assets/ws_entrance';
mkdirSync(DIR, { recursive: true });
const out: Record<string, unknown> = {};
let raw = 0;
for (const [name, s] of Object.entries(stills())) {
  const K = s.K;
  const can = { w: Math.round(260 * K), h: Math.round(250 * K), ax: Math.round(130 * K), ay: Math.round(175 * K) };
  const p = paintWork(s.work, s.view, K, can, s.word.at, s.reach);
  // (cut to what is painted, the same for its three pictures)
  let [x0, y0, x1, y1] = [can.w, can.h, 0, 0];
  for (const q of [p.px, p.near]) for (let y = 0; y < can.h; y++) for (let x = 0; x < can.w; x++) if (q.d[(y * can.w + x) * 4 + 3]) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
  }
  if (x0 === 0 || y0 === 0 || x1 === can.w || y1 === can.h) throw new Error(`${name} is cut by its canvas`);
  const save = (file: string, q: Px): void => {
    const c = new Px(x1 - x0, y1 - y0);
    for (let y = 0; y < c.h; y++) c.d.set(q.d.subarray(((y + y0) * can.w + x0) * 4, ((y + y0) * can.w + x1) * 4), y * c.w * 4);
    raw += c.d.length;
    writeFileSync(`${DIR}/${file}.png`, Buffer.from(encodePng(c.w, c.h, c.d)));
  };
  save(name, p.px);
  save(`${name}_glow`, p.glow);
  save(`${name}_near`, p.near);
  const o = p.at(s.word.at);
  const way = (v: readonly [number, number, number]): number[] => { const q = p.at(add(s.word.at, v)); return [q[0] - o[0], q[1] - o[1]]; };
  const r = (v: readonly number[]): number[] => v.map((n) => Math.round(n * 1000) / 1000);
  const spot = (v: readonly [number, number, number]): number[] => { const q = p.at(v); return r([q[0] - can.ax, q[1] - can.ay]); };
  out[name] = { K, eye: spot(eyeOf(s.work.boar)), feet: spot(forefeet(s.work.boar)), at: [x0 - can.ax, y0 - can.ay], word: r([o[0] - can.ax, o[1] - can.ay]), across: r(way(s.word.across)), up: r(way(s.word.up)), lights: p.lights.map((l) => [Math.round(l.x - can.ax), Math.round(l.y - can.ay), Math.round(l.r), l.color, l.a]) };
  console.log(name, x1 - x0, 'x', y1 - y0);
}
// (THE FLOOR'S FLAGS, as art/final_arena.ts flagAt lays them: so many to a ring, and how far round the first begins; so that whole stones jump)
const flags = Array.from({ length: 7 }, (_, ring) => { const n = 16 + ring * 5; return [n, Math.round(rnd(ring, 1, 512) * n * 1e4) / 1e4]; });
// (STONE broken out of the floor: a mountain's piece, art/queen_perch.ts, in this place's dark)
[30, 22, 17, 12, 9, 6].forEach((r, k) => {
  const c = chunk(k, r);
  for (let i = 0; i < c.px.d.length; i += 4) { c.px.d[i] *= 0.62; c.px.d[i + 1] *= 0.58; c.px.d[i + 2] *= 0.72; }
  raw += c.px.d.length;
  writeFileSync(`${DIR}/stone${k}.png`, Buffer.from(encodePng(c.px.w, c.px.h, c.px.d)));
});
writeFileSync(`${DIR}/stills.json`, JSON.stringify({ stills: out, flags }));
console.log(`${(raw / 1e6).toFixed(1)} MB raw`);
