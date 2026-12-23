// THE PRINCE'S ENTRANCE, BAKED FOR GODOT (src/art/prince_scene.ts, prince_entrance.ts, prince_mask.ts; played by
// godot/scripts/boss_cines/prince.gd). As the Carrion Queen's: figures of their own, let go of as his fight begins; nothing of his fight's
// files is opened.   npx tsx tools/bake_prince_entrance.ts   (run again, the same bytes)
// Makes godot/assets/monsters/prince_entrance (him), prince_entrance_props (the light and the shadows on the floor, the mask in the air, from
// the inside, what is seen through it, its halves) and godot/scripts/prince_entrance_times.gd. Then: godot --headless --path godot --import
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { CANVAS, paintHim } from '../src/art/prince_entrance';
import * as K from '../src/art/prince_mask';
import * as S from '../src/art/prince_scene';
import { encodePng } from './png.mjs';

const DIR = 'godot/assets/monsters';
const SHEET = 2048;
/** A picture cut to what is painted of it, its anchor kept. */
interface Pic { px: Px; ax: number; ay: number }
function cut(px: Px, ax: number, ay: number): Pic {
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { px: new Px(1, 1), ax: 0, ay: 0 };
  const out = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < out.h; y++) out.d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x1 + 1) * 4), y * out.w * 4);
  return { px: out, ax: ax - x0, ay: ay - y0 };
}
class Sheets {
  pics: Pic[] = [];
  private seen = new Map<string, number>();
  add(p: Pic): number {
    const key = `${p.ax},${p.ay},${p.px.w}:${Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length).toString('base64')}`;
    const was = this.seen.get(key);
    if (was !== undefined) return was;
    this.pics.push(p);
    this.seen.set(key, this.pics.length - 1);
    return this.pics.length - 1;
  }
  save(name: string, lists: [string, number, number[]][], pics: Record<string, number[]>): void {
    const order = this.pics.map((_, i) => i).sort((a, b) => this.pics[b].px.h - this.pics[a].px.h || a - b);
    const sheets: { rows: { y: number; h: number; x: number }[]; at: [number, number, number][]; high: number }[] = [];
    const frames: number[][] = [];
    for (const i of order) {
      const { w, h } = this.pics[i].px;
      for (let k = 0; ; k++) {
        if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
        const sh = sheets[k];
        let row = sh.rows.find((r) => r.h >= h && r.x + w <= SHEET);
        if (!row && sh.high + h <= SHEET) { row = { y: sh.high, h, x: 0 }; sh.rows.push(row); sh.high += h; }
        if (!row) continue;
        frames[i] = [k, row.x, row.y, w, h, i];
        sh.at.push([i, row.x, row.y]);
        row.x += w;
        break;
      }
    }
    let raw = 0;
    const names = sheets.map((sh, k) => {
      const px = new Px(Math.max(...sh.at.map(([i, x]) => x + this.pics[i].px.w)), sh.high);
      for (const [i, x, y] of sh.at) { const p = this.pics[i].px; for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * px.w + x) * 4); }
      raw += px.d.length;
      writeFileSync(`${DIR}/${name}-${k}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
      return `${name}-${k}.png`;
    });
    const parts = this.pics.map((p) => ({ w: p.px.w / 2, h: p.px.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, lights: [] }));
    const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
    const at: number[] = [];
    lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
    writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets: names, frames, parts, lens, at, info: { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } }, pics }));
    console.log(`${name}: ${this.pics.length} pictures on ${names.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
  }
}
const run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));

const him = new Sheets();
const ROUND = Math.round(S.ROUND * 30);
const waltz = run(ROUND, (i) => { const w = S.waltzAt(i / 30); return him.add(cut(paintHim(w.pose, w.say, S.TURN, i / 30), CANVAS.ax, CANVAS.ay)); });
const offer = run(Math.round(S.LONG * 30), (i) => { const w = S.offerAt(i / 30); return him.add(cut(paintHim(w.pose, w.say, S.TURN, i / 30), CANVAS.ax, CANVAS.ay)); });
him.save('prince_entrance', [['idle', 30, waltz], ['waltz', 30, waltz], ['offer', 30, offer]], {});

const props = new Sheets();
const L = K.windowLight();
const floor = (p: Px): number => props.add(cut(p, K.POOL.ax, K.POOL.ay));
const FLIGHT = 22;
const seen: number[] = [];
const pics: Record<string, number[]> = {
  light: [floor(L)],
  // (the shadows at 15 a second: the floor's own slow time)
  dance: run(ROUND / 2, (i) => floor(S.waltzShadow(i / 15))),
  leave: run(Math.round((S.LETGO + 0.3) * 15), (i) => floor(S.offerShadow(i / 15))),
  flight: run(FLIGHT, (i) => { const f = K.flightAt(i / (FLIGHT - 1)); const tall = Math.min(K.PAINTED, f.tall); const w = Math.ceil(tall * 1.15) + 8; return props.add(cut(K.greatMask(w, w, tall, f.yaw, f.pitch, f.roll), w / 2, w / 2)); }),
  view: [props.add({ px: K.throughIt(), ax: K.INSIDE.w / 2, ay: 150 })],
  seen: (() => {
    const at: number[] = [];
    for (let t = 0.2; t < K.LOOK.back - 1e-6; t += 1 / 15) at.push(t);
    for (let t = K.LOOK.back; t <= K.LOOK.hit + 1e-6; t += 1 / 30) at.push(t);
    seen.push(...at);
    return at.map((t) => props.add({ px: K.seenAt(t), ax: K.INSIDE.w / 2 - K.SEEN.x, ay: 150 - K.SEEN.y }));
  })(),
  whole: [props.add(cut(K.insideOut(), K.INSIDE.w / 2, K.INSIDE.h / 2))],
  inside: K.halves().map((p) => props.add(cut(p, K.INSIDE.w / 2, K.INSIDE.h / 2))),
  // (its halves on the floor, face up, rocking: from tipped one way to tipped the other)
  half0: run(9, (i) => props.add(cut(K.greatMask(80, 80, 35, -10, -26 + (i - 4) * 6, -26 + (i - 4) * 4, 'L'), 40, 44))),
  half1: run(9, (i) => props.add(cut(K.greatMask(80, 80, 35, 12, -26 - (i - 4) * 6, 38 + (i - 4) * 4, 'R'), 40, 44))),
};
props.save('prince_entrance_props', [], pics);
const PALM0 = S.PALM_FROM;
const palm: (readonly [number, number])[] = [];
for (let i = Math.round(PALM0 * 30); ; i++) {
  const q = S.palmAt(i / 30);
  if (!q) break;
  palm.push(q);
}
const T: [string, number, string][] = [
  ['ROUND', S.ROUND, 'one round of the waltz, four steps'], ['REACH', S.REACH, 'his hand into his coat'], ['BOW', S.BOW, 'he begins to bow'], ['HELD', S.HELD, 'the bow, held'],
  ['LETGO', S.LETGO, 'the mask leaves his hand'], ['SALUTE', K.LOOK.there, 'through its eyes: his blade before his face'], ['GO', K.LOOK.go, 'he lunges'], ['HIT', K.LOOK.hit, 'the point at our eye'],
];
writeFileSync('godot/scripts/prince_entrance_times.gd', `## WRITTEN BY tools/bake_prince_entrance.ts, never by hand: the times of the Prince's entrance as drawn: from the clock's stroke, then from when the
## mask has closed over us (src/art/prince_scene.ts, prince_mask.ts).
extends RefCounted

${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${v.toFixed(4)}`).join('\n')}
## (how tall the mask in the air stands on the screen, dots, picture by picture; and how tall it is ever painted)
const TALL := [${run(FLIGHT, (i) => Math.round(K.flightAt(i / (FLIGHT - 1)).tall)).join(', ')}]
const PAINTED := ${K.PAINTED}
## (where the mask lies on his palm, dots from his feet, every thirtieth of a second from PALM_FROM till he lets it go)
const PALM_FROM := ${PALM0.toFixed(4)}
const PALM := [${palm.map((q) => `Vector2(${q[0].toFixed(1)}, ${q[1].toFixed(1)})`).join(', ')}]
## (when each picture of what is seen through it comes)
const SEEN_AT := [${seen.map((t) => t.toFixed(3)).join(', ')}]
`);
