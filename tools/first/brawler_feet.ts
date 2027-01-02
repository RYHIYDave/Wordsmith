// THE BRAWLER'S FEET, MEASURED AND LOOKED AT (src/art/first/brawler_feet.ts): every picture of every move, and of how he stands and goes.
//   npx tsx tools/first/brawler_feet.ts                     a line for each move: how far the foot stands off the shin (90 square to it; 70 to 140 is what an ankle gives), what of a foot on the floor is under it or over it
//   npx tsx tools/first/brawler_feet.ts <out.png> [times] [move:f,f,.. ...]   one page, a line to a picture: his left foot from four sides, then his right, so many times as large (8)
import fs from 'node:fs';
import { BR_CANVAS as C, paintBrawler } from '../../src/art/first/brawler';
import { BLOWS, LEADS, at } from '../../src/art/first/brawler_moves';
import { LOOPS } from '../../src/art/first/brawler_stand';
import { posed } from '../../src/art/first/brawler_bones';
import type { BrPose } from '../../src/art/first/brawler_bones';
import { LEAST, MOST, measured } from '../../src/art/first/brawler_feet';
import { camera } from '../../src/art/first/brawler_paint';
import type { Skeleton } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
type Pic = { s: Skeleton; q: Partial<BrPose> };
const ALL: Record<string, { n: number; of: (i: number) => Pic }> = {};
for (const b of Object.values(BLOWS)) ALL[b.id] = { n: b.long + b.home + 1, of: (i) => at(b, i) };
for (const [k, l] of Object.entries(LEADS)) ALL[k] = { n: l.n, of: (i) => at(l.of, i, l.keys) };
for (const [k, l] of Object.entries(LOOPS)) { const n = Math.round(l.long * 30); ALL[k] = { n, of: (i) => { const q = l.at((i / n) * l.long); return { s: posed(q), q }; } }; }
const [out, times, ...want] = process.argv.slice(2);
if (!out) {
  let bad = 0, pics = 0;
  for (const [id, m] of Object.entries(ALL)) {
    let lo = 1e9, hi = -1e9, aside = 0, low = 0, tip = 0; const wrong: string[] = [];
    for (let i = 0; i < m.n; i++) for (const L of [true, false]) {
      const v = measured(m.of(i).s, L), to = Math.min(v.heel, v.ball); pics++;
      lo = Math.min(lo, v.angle); hi = Math.max(hi, v.angle); low = Math.min(low, to);
      if (v.ball < 1 && v.heel > v.ball) tip = Math.max(tip, (Math.asin(Math.min(1, (v.heel - v.ball) / 11.8)) * 180) / Math.PI);
      if (v.knee > 15) aside = Math.max(aside, v.aside);
      if (v.angle < LEAST - 0.6 || v.angle > MOST + 0.6 || to < -0.3) { bad++; wrong.push(`${i}${L ? 'L' : 'R'} ${v.angle.toFixed(0)}/${to.toFixed(1)}`); }
    }
    console.log(`${id.padEnd(20)} off the shin ${lo.toFixed(0)} to ${hi.toFixed(0)}   heel up on the ball at most ${tip.toFixed(0)}   aside of the knee ${aside.toFixed(0)}   lowest ${low.toFixed(1)}   ${wrong.length ? `WRONG ${wrong.length}: ${wrong.slice(0, 8).join(', ')}` : 'right'}`);
  }
  console.log(`FEET: ${pics} measured, ${bad} wrong`);
} else {
  const k = Number(times || 8), W = 32, H = 32, SPINS = [0, 90, 180, 270], BG = [122, 112, 104];
  const rows = want.flatMap((w) => { const [id, fs_] = w.split(':'); return fs_.split(',').map((f) => ({ id, f: Number(f) })); }), cells = rows.map((c) => [true, false].flatMap((left) => SPINS.map((spin) => ({ ...c, spin, left }))));
  const nx = Math.max(...cells.map((r) => r.length)), ww = nx * W * k, hh = cells.length * H * k, buf = Buffer.alloc(ww * hh * 4);
  for (let i = 0; i < ww * hh; i++) { buf[i * 4] = BG[0]; buf[i * 4 + 1] = BG[1]; buf[i * 4 + 2] = BG[2]; buf[i * 4 + 3] = 255; }
  cells.forEach((r, y) => r.forEach((c, x) => {
    const p = ALL[c.id].of(c.f), d = paintBrawler(p.s, p.q, c.spin, { ends: [] }).drawn.px.d, cam = camera(c.spin, C.ax, C.ay, C.w, C.h), pts = (c.left ? [p.s.toeL, p.s.ankleL] : [p.s.toeR, p.s.ankleR]).map((v) => cam.at(v));
    const x0 = Math.round((Math.min(...pts.map((v) => v[0])) + Math.max(...pts.map((v) => v[0]))) / 2 - W / 2), y0 = Math.round((Math.min(...pts.map((v) => v[1])) + Math.max(...pts.map((v) => v[1]))) / 2 - H * 0.6);
    for (let v = 0; v < H * k; v++) for (let u = 0; u < W * k; u++) {
      const sx = x0 + Math.floor(u / k), sy = y0 + Math.floor(v / k), i = (sy * C.w + sx) * 4, o = ((y * H * k + v) * ww + x * W * k + u) * 4;
      if (sx < 0 || sy < 0 || sx >= C.w || sy >= C.h || d[i + 3] < 255) { if (u < 2 || v < 2) { buf[o] = 90; buf[o + 1] = 82; buf[o + 2] = 78; } continue; }
      buf[o] = d[i]; buf[o + 1] = d[i + 1]; buf[o + 2] = d[i + 2];
    }
  }));
  fs.writeFileSync(out, encodePng(ww, hh, buf)); console.log(`${ww} x ${hh}`);
}
