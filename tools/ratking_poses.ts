// THE RAT KING'S ENTRANCE, ITS POSES FOR THE GAME'S OWN CISTERN (docs/audit/2026-12-23/ratking): stills only, nothing baked for good.
//   npx tsx tools/ratking_poses.ts <dir>      paints them into <dir>, with shots.json
//   WS_RK_SHOTS=<dir>/shots.json xvfb-run -a godot --path godot ... -- --only=ratkingposes --shots=<out> --phone=1266x585 --touch=1
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { ENEMY_RIM } from '../src/art/mkit';
import { Comp, about, placedBits, sub, mul } from '../src/art/ratking_parts';
import * as G from '../src/art/ratking_grate';
import * as H from '../src/art/ratking_herald';
import * as B from '../src/art/ratking_giant';
import * as K from '../src/art/ratking_knot';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const DIR = process.argv[2];
/** The grating's middle, at the foot of the cistern's far wall along y (the floor's points), in the line of one of his sluices. */
const GATE = [104, 90.83];
const T = 39.19;
const floor = (p: V3): number[] => [GATE[0] + p[0] / T, GATE[1] - p[1] / T];
type Pic = Record<string, unknown>;
const save = (name: string, px: Px, ax: number, ay: number, D: number, at: V3, before = 0, flat = false): Pic => {
  writeFileSync(`${DIR}/${name}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
  return { file: `${DIR}/${name}.png`, ax, ay, scale: 1 / D, at: floor(at), before, flat };
};
const shade = (name: string, at: V3, rx: number, a = 120): Pic => {
  const w = Math.ceil(rx * 2), h = Math.ceil(rx);
  const px = new Px(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = Math.hypot((x + 0.5 - rx) / rx, (y + 0.5 - rx / 2) / (rx / 2));
    if (e < 1) { const i = (y * w + x) * 4; px.d[i] = 6; px.d[i + 1] = 5; px.d[i + 2] = 10; px.d[i + 3] = a * Math.min(1, (1 - e) * 2.5); }
  }
  return save(name, px, rx, rx / 2, 1, at, 0, true);
};
const S = H.HERALD_S;
const herald = (P: H.HeraldPose, at: V3, yaw: number) => placedBits(H.heraldBits(P), at, yaw, S);
const gate = (name: string, D: number, f: (c: Comp) => void): Pic => {
  const c = new Comp(200 * D, 190 * D, 90 * D, 140 * D, D);
  f(c);
  return save(name, c.done(null), 90 * D, 140 * D, D, [0, 0, 0], 6);
};
const shut = (c: Comp): void => { G.archInto(c); c.add(G.barBits(0), { shade: 0.9 }); };

const shots: unknown[] = [];
// --- the cistern as he first sees it ---
shots.push({ name: 'first', frames: 125, hero: [112.6, 90.2], bars: false, pics: [gate('gate1', 1, shut)], lights: [[...GATE, 20, 60, 0.75]] });
// --- THE HERALD ---
{
  const at: V3 = [128, 6, 0];
  const D = 5;
  const c = new Comp(200 * D, 150 * D, 30 * D, 70 * D, D);
  const P = H.READING;
  // (his tail lies back along the floor to the iron)
  const own = (p: V3): V3 => mul(sub(p, at), 1 / S);
  c.add(herald({ ...P, tail: [...P.tail.slice(0, 4), own([66, 10, 2]), own([40, 4, 2]), own([16, 0, 4]), own([-12, 0, 9])] }, at, 0));
  shots.push({ name: 'herald', hero: [121, 88], aim: floor([116, 14, 0]), up: 24, zoom: 5, pics: [gate('gate5', D, shut), shade('sh1', at, 26), save('herald', c.done(ENEMY_RIM), 30 * D, 70 * D, D, [0, 0, 0], 60)], lights: [[...floor(at), 14, 46, 1], [...GATE, 18, 44, 0.8], [...floor([60, 0, 0]), 0, 50, 0.6]] });
}
// --- THE PULL ---
{
  const at: V3 = [122, 66, 0];
  const yaw = 30;
  const D = 3;
  const back = about(sub([12, 8, 30], at), [0, 0, 1], -yaw);
  const c = new Comp(330 * D, 210 * D, 90 * D, 150 * D, D);
  G.archInto(c, { crack: 0.9 });
  const B = 30;
  c.add(G.barBits(B));
  K.behindBars(c, (y, z) => G.bulged(y, z, B)[0]);
  c.add(herald(H.pulling(mul(back, 1 / S)), at, yaw));
  ([[34, 40, 78], [58, -30, 52], [46, -52, 24]] as V3[]).forEach((p, i) => c.add(G.stoneBit(`bolt${i}`, p, 2.6, i + 3)));
  c.add(G.puff('p1', [6, 46, 64], 7, 1));
  c.add(G.puff('p2', [6, -50, 52], 7, 2));
  shots.push({ name: 'pull', hero: [122, 86], aim: floor([72, 44, 0]), up: 32, zoom: 3, pics: [shade('sh2', at, 34), save('pull', c.done(null), 90 * D, 150 * D, D, [0, 0, 0], 60)], lights: [[...floor(at), 14, 60, 1], [...GATE, 22, 66, 1]] });
}
// --- THE KNOT, BURSTING OUT ---
{
  const D = 2;
  const c = new Comp(400 * D, 290 * D, 120 * D, 210 * D, D);
  G.archInto(c, { broke: 1, crack: 1 });
  B.knotInto(c, 1);
  B.leapers(c);
  G.BARS_Y.forEach((y, i) => c.add(G.tornBar(`t${i}`, y * 1.25, i % 2 === 0, 90 + 20 * (i % 3), Math.sign(y || 1) * 1.1)));
  ([[[150, -104, 40], [0.6, -0.5, 0.6], 46, 9], [[40, -110, 96], [0.2, 0.7, 0.7], 40, -7], [[190, 90, 60], [0.8, 0.3, -0.5], 44, 8], [[90, 96, 132], [0.3, -0.8, 0.5], 36, 6], [[226, -10, 112], [0.7, 0.6, 0.3], 38, -8]] as [V3, V3, number, number][]).forEach(([p, w, l, b], i) => c.add(G.flying(`f${i}`, p, w, l, b)));
  for (let i = 0; i < 16; i++) c.add(G.stoneBit(`s${i}`, [30 + 11 * i, (i % 2 ? 1 : -1) * (78 + ((i * 37) % 50)), 6 + ((i * 53) % 110)], 3 + (i % 4) * 1.6, i));
  c.add(placedBits(H.heraldBits(H.FLUNG), [150, 40, 150], 10, S, (v) => about(v, [0, 1, 0], -24)));
  shots.push({ name: 'knot', hero: [122, 86], aim: floor([112, 6, 0]), up: 101, zoom: 2, pics: [shade('sh3', [100, 0, 0], 104, 150), save('knot', c.done(ENEMY_RIM), 120 * D, 210 * D, D, [0, 0, 0], 70)], lights: [[...floor([90, 0, 0]), 40, 110, 1], [...floor([130, 0, 0]), 14, 100, 0.8], [...floor([116, 4, 0]), 92, 60, 1], [...GATE, 24, 60, 0.7]] });
}
// --- THE KING, REARED ---
{
  const D = 1.8;
  const at: V3 = [215, 0, 0];
  const c = new Comp(Math.ceil(360 * D), Math.ceil(290 * D), 190 * D, 235 * D, D);
  const YAW = 38;
  B.giantInto(c, B.REARED, [0, 0, 0], YAW);
  c.add(herald(H.CROWNED, about(B.browOf(B.REARED), [0, 0, 1], YAW), YAW - 24));
  const hole = gate('hole2', 2, (g) => { G.archInto(g, { broke: 1, crack: 1 }); G.BARS_Y.forEach((y, i) => { if (i % 3 !== 1) g.add(G.tornBar(`t${i}`, y * 1.2, i % 2 === 0, 120, Math.sign(y || 1) * 0.6)); }); });
  shots.push({ name: 'king', hero: floor([410, 190, 0]), aim: floor([255, 60, 0]), up: 88, zoom: 1.8, pics: [hole, shade('sh4', at, 106, 160), save('king', c.done(ENEMY_RIM), 190 * D, 235 * D, D, at, 10)], lights: [[...floor(at), 60, 120, 1], [...floor(at), 8, 100, 0.9], [...floor(at), 90, 50, 0.8], [...GATE, 20, 60, 0.7]] });
}
writeFileSync(`${DIR}/shots.json`, JSON.stringify(shots, null, 1));
