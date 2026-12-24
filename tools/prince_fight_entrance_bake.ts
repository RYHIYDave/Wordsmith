// THE PRINCE'S ENTRANCE WITH THE BODY OF HIS NEW FIGHT, BAKED (src/art/prince_fight_entrance.ts):   npx tsx tools/prince_fight_entrance_bake.ts
// Makes godot/assets/monsters/prince_fight_entrance (him, a byte a dot) and prince_fight_entrance_props (the floor's shadows and what is seen through the
// mask with him in it; the rest of it as tools/bake_prince_entrance.ts has it). `look=<png>`: a few pictures to look at, nothing baked.
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { greatMaskAnew } from '../src/art/prince_anew_entrance';
import { danceShadow, greatFight as greatAnew, offerFight as offerPic, offerShade, palmFight as palmAnew, waltzFight as waltzPic } from '../src/art/prince_fight_entrance';
import * as K from '../src/art/prince_mask';
import * as S from '../src/art/prince_scene';
import { cellOf, writeInk } from './ink_sheets';
import { encodePng } from './png.mjs';
import { Sheets, cut } from './scene_sheets';

const run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
const ROUND = Math.round(S.ROUND * 30), OFFER = Math.round(S.LONG * 30);
S.HIS.paint = (t, offer, deg, bare) => offerShade(t, offer, deg, S.SIDE, bare);
const look = process.argv.find((a) => a.startsWith('look='))?.slice(5);
if (look) {
  const list = [...[0, 14, 30, 46].map((i) => waltzPic(i).px), ...[3, 10, 26, 40, 54, 66, 80, 86, 100].map((i) => offerPic(i).px), danceShadow(0.2), danceShadow(0.66), danceShadow(1.0), S.offerShadow(2.0), ...[0.9, 1.5, 1.65, 1.72].map((t) => K.seenAt(t, greatAnew)), ...[0, 0.2, 0.44, 0.6].map((k) => { const f = K.flightAt(k), w = Math.ceil(Math.min(K.PAINTED, f.tall) * 1.15) + 8; return greatMaskAnew(w, w, Math.min(K.PAINTED, f.tall), f.yaw, f.pitch, f.roll); }), greatMaskAnew(80, 80, 35, -10, -26, -26, 'L'), greatMaskAnew(80, 80, 35, 12, -26, 38, 'R')];
  const W = 1500, pos: number[][] = [];
  let x = 0, y = 0, row = 0;
  for (const p of list) { if (x + p.w > W) { x = 0; y += row; row = 0; } pos.push([x, y]); x += p.w; row = Math.max(row, p.h); }
  const H = y + row, d = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) d.set([34, 32, 46, 255], i * 4);
  list.forEach((p: Px, n) => { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const q = (j * p.w + i) * 4; if (p.d[q + 3]) d.set(p.d.subarray(q, q + 3), ((pos[n][1] + j) * W + pos[n][0] + i) * 4); } });
  writeFileSync(look, encodePng(W, H, d));
  process.exit(0);
}
const lists = [...run(ROUND, (i) => i), ...run(OFFER, (i) => ROUND + i)], cells = lists.map((n) => { const p = n < ROUND ? waltzPic(n) : offerPic(n - ROUND); return cellOf(p.px, p.ax, p.ay); });
const waltz = run(ROUND, (i) => i), offer = run(OFFER, (i) => ROUND + i), at: number[] = [];
[waltz, waltz, offer].forEach((fr, li) => fr.forEach((f, i) => at.push(0, li, i, f)));
const palms: (readonly [number, number])[] = [];
for (let i = Math.round(S.PALM_FROM * 30); ; i++) { const q = palmAnew(i / 30); if (!q) break; palms.push([Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]); }
console.log(writeInk('prince_fight_entrance', cells, {
  lens: Array.from({ length: 8 }, (_, s) => (s ? [] : [ROUND, ROUND, OFFER])), at, palm: palms,
  info: { prince_fight_entrance: { sides: 8, lists: [{ name: 'idle', fps: 30 }, { name: 'waltz', fps: 30 }, { name: 'offer', fps: 30 }] } },
}));

const props = new Sheets();
const L = K.windowLight();
const floor = (p: Px): number => props.add(cut(p, K.POOL.ax, K.POOL.ay));
const FLIGHT = 22;
const seen: number[] = [];
const pics: Record<string, number[]> = {
  light: [floor(L)],
  // (the shadows at 15 a second: the floor's own slow time)
  dance: run(ROUND / 2, (i) => floor(danceShadow(i / 15))),
  leave: run(Math.round((S.LETGO + 0.3) * 15), (i) => floor(S.offerShadow(i / 15))),
  flight: run(FLIGHT, (i) => { const f = K.flightAt(i / (FLIGHT - 1)); const tall = Math.min(K.PAINTED, f.tall); const w = Math.ceil(tall * 1.15) + 8; return props.add(cut(greatMaskAnew(w, w, tall, f.yaw, f.pitch, f.roll), w / 2, w / 2)); }),
  view: [props.add({ px: K.throughIt(), ax: K.INSIDE.w / 2, ay: 150 })],
  seen: (() => {
    const at: number[] = [];
    for (let t = 0.2; t < K.LOOK.back - 1e-6; t += 1 / 15) at.push(t);
    for (let t = K.LOOK.back; t <= K.LOOK.hit + 1e-6; t += 1 / 30) at.push(t);
    seen.push(...at);
    return at.map((t) => props.add({ px: K.seenAt(t, greatAnew), ax: K.INSIDE.w / 2 - K.SEEN.x, ay: 150 - K.SEEN.y }));
  })(),
  whole: [props.add(cut(K.insideOut(), K.INSIDE.w / 2, K.INSIDE.h / 2))],
  inside: K.halves().map((p) => props.add(cut(p, K.INSIDE.w / 2, K.INSIDE.h / 2))),
  // (its halves on the floor, face up, rocking: from tipped one way to tipped the other)
  half0: run(9, (i) => props.add(cut(greatMaskAnew(80, 80, 35, -10, -26 + (i - 4) * 6, -26 + (i - 4) * 4, 'L'), 40, 44))),
  half1: run(9, (i) => props.add(cut(greatMaskAnew(80, 80, 35, 12, -26 - (i - 4) * 6, 38 + (i - 4) * 4, 'R'), 40, 44))),
};
props.save('prince_fight_entrance_props', [], pics);
