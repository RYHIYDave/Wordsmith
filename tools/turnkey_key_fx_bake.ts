// THE TURNKEY'S LOCK, FOR GODOT:  npx tsx tools/turnkey_key_fx_bake.ts      makes godot/assets/cellrow/lock_anew.json and
//   lock_anew_floor.png   the floor under the hero as it is turned: TURNS pictures side by side, from still to turned, the seams' light rising with it
//   lock_anew_bar.png     a bar of the cage: BARS of them, no two alike, then one broken off
// What of it goes where and when: godot/scripts/turnkey_lock.gd.
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { Solid7, paint7, ramp7 } from '../src/art/anew_solid';
import { TK_K, shrunk } from '../src/art/turnkey_key';
import { TILE3 } from '../src/art/turnkey_key_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { stage } from '../src/art/skin';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const D = Math.PI / 180, TURNS = 12, BARS = 4;
const STONE = ramp7('#0c1226', '#141e38', '#1e2d4a', '#2b4060', '#40597a', '#66829a', '#a0b8c2');
const IRON = ramp7('#16162e', '#1f2140', '#2b3150', '#3d4866', '#586a84', '#889eb2', '#dceef2');
const HOT = ramp7('#5a0c38', '#a0184c', '#e83c5c', '#ff6a50', '#ffa050', '#ffdc84', '#fff8dc');
const C = { w: 200, h: 112, ax: 100, ay: 56 }, B = { w: 20, h: 86, ax: 10, ay: 76 };
const P = (r: number, g: number, z: number): V3 => [Math.cos(g * D) * r * TILE3, Math.sin(g * D) * r * TILE3, z];

function floor(turn: number, hot: number): Px {
  const st = shrunk(stage(EIGHT_VIEW.front, C.ax, C.ay, C)), b = new Solid7();
  b.fire = HOT;
  const stone = b.stuff({ ramp: STONE, gain: 1.3, lift: -0.1, whole: 4, edge: true, takes: 1 }), dark = b.stuff({ ramp: ramp7('#050510', '#050510', '#070716', '#090a1c', '#0b0c20', '#0b0c20', '#0b0c20'), takes: 0 });
  const fire = b.stuff({ ramp: HOT, takes: 0, glows: true, bold: 1.2, paint: (u, _v, tn) => Math.round(u) - tn });
  const N = 44, wd = (j: number, r: number): number => { const h = hash(j % N, Math.round(r * 100), 9); return h < 0.34 ? 0 : h * 0.6 + 0.4; };
  // (the bed: dark where the flags have come apart; its rim broken, never a clean round)
  b.loft('bed', dark, [Array.from({ length: N }, (_, j) => P(1.34 + 0.4 * hash(j, 5, 2) * wd(j, 1.7), (j / N) * 360, 0.1)), Array.from({ length: N }, (_, j) => P(0.02, (j / N) * 360, 0.1))]);
  const seam = (r0: number, r1x: number, t: number): void => { for (let j = 0; j < N; j++) { const r1 = r0 + (r1x - r0) * Math.min(wd(j, r0), wd(j + 1, r0)); if (r1 - r0 > 0.01) b.quad('seam', fire, P(r0, (j / N) * 360, 0.3), P(r1, (j / N) * 360, 0.3), P(r1, ((j + 1) / N) * 360, 0.3), P(r0, ((j + 1) / N) * 360, 0.3), 0, -1, [t, 0, t, 1]); } };
  const T = 1 + 4 * hot;
  seam(1.0, 1.13, T); seam(0.4, 0.52, T);
  const ringOf = (name: string, r0: number, r1x: number, n: number, g0: number, z: number): void => {
    for (let i = 0; i < n; i++) {
      // (the outermost flags break off where they will: no round rim)
      const r1 = r1x > 1.5 ? 1.36 + 0.36 * hash(i, 7, 5) : r1x;
      const a = g0 + (i / n) * 360 + 2.6 / r1, e = g0 + ((i + 1) / n) * 360 - 2.6 / r1, M = 5, lift = (z + ((i * 7) % 3) * 0.7) * Math.min(1, 0.2 + hot);
      const arc = (r: number, h: number): V3[] => Array.from({ length: M + 1 }, (_, k) => P(r === r1 ? r1 - (r1x > 1.5 ? 0.22 : 0.09) * hash(i * 9 + k, n, 4) : r, a + ((e - a) * k) / M, h));
      b.loft(`${name}${i}`, stone, [arc(r1, 0.2), arc(r1, lift), arc(r0, lift), arc(r0, 0.2)], { open: true, dk: () => ((i * 5) % 4) * 0.035 - 0.04 });
      for (const g of [a, e]) b.quad(`${name}${i}`, stone, P(r0, g, 0.2), P(r1, g, 0.2), P(r1, g, lift), P(r0, g, lift));
      b.quad(`gap${name}${i}`, fire, P(r0, e, 0.35), P(r1, e, 0.35), P(r1, e + 5.2 / r1, 0.35), P(r0, e + 5.2 / r1, 0.35), 0, -1, [T - 1, 0, T - 1, 1]);
    }
  };
  ringOf('o', 1.14, 1.62, 11, turn, 2.6); ringOf('m', 0.53, 1.0, 7, -turn * 1.5, 3.2); ringOf('c', 0.02, 0.4, 3, turn * 2, 2.6);
  b.glows.push({ a: [0, 0, 3], b: [0, 0, 5], r: 30 * hot, k: 0.6 * hot });
  return paint7(b, st, [], C.w, C.h, null).px;
}
/** A bar: square iron, a leaf-shaped point, a wart or a twist of its own; `cut`: broken off at this height. */
function bar(i: number, cut = 0): Px {
  const st = shrunk(stage(EIGHT_VIEW.front, B.ax, B.ay, B)), b = new Solid7();
  b.fire = HOT;
  const iron = b.stuff({ ramp: IRON, gain: 1.6, lift: 0.02, edge: true, bold: 1.5, whole: 2, takes: 1 }), fire = b.stuff({ ramp: HOT, takes: 0, glows: true, bold: 1.2, paint: (_u, _v, tn) => 4 - tn });
  const high = cut || 82 - (i % 3) * 4, lean = (hash(i, 3, 3) - 0.5) * 2.4, sq = (h: number, r: number, tw = 0): V3[] => [0, 90, 180, 270].map((g) => [Math.cos((g + tw) * D) * r + (lean * h) / high, Math.sin((g + tw) * D) * r, h] as V3);
  if (cut) b.loft('bar', iron, [sq(0, 2), sq(cut - 3, 2), sq(cut, 2.6, 30), sq(cut + 3, 0.3, 30)], {});
  else {
    b.loft('bar', iron, [sq(0, 2), sq(high * 0.4, 2), sq(high * 0.55, 2, 90), sq(high - 13, 2, 90)], {});
    b.loft('point', iron, [sq(high - 13, 2), sq(high - 9, 4.4), sq(high, 0.2)], {});
    b.loft('knot', iron, [sq(high * (0.3 + 0.08 * i), 2), sq(high * (0.3 + 0.08 * i) + 2, 3.2), sq(high * (0.3 + 0.08 * i) + 4, 2)], {});
  }
  b.loft('root', fire, [sq(0, 3.6), sq(1.4, 2.6)], {});
  const p = paint7(b, st, [], B.w, B.h, null).px;
  edge(p, '#0a0818');
  return p;
}
const strip = (pics: Px[]): Px => { const o = new Px(pics.length * pics[0].w, pics[0].h); pics.forEach((p, k) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) for (let c = 0; c < 4; c++) o.d[(y * o.w + k * p.w + x) * 4 + c] = p.d[(y * p.w + x) * 4 + c]; }); return o; };
const save = (name: string, p: Px): void => { const g = encodePng(p.w, p.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.byteLength)); writeFileSync(`godot/assets/cellrow/${name}.png`, g); console.log(name, p.w, p.h, g.length); };
save('lock_anew_floor', strip(Array.from({ length: TURNS }, (_, k) => { const u = k / (TURNS - 1); return floor(34 * u, u === 0 ? 0.15 : 0.3 + 0.7 * u); })));
save('lock_anew_bar', strip([...Array.from({ length: BARS }, (_, i) => bar(i)), bar(9, 20)]));
writeFileSync('godot/assets/cellrow/lock_anew.json', JSON.stringify({ floor: { ...C, n: TURNS }, bar: { ...B, n: BARS } }));
void TK_K;
