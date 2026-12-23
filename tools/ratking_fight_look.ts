// THE RAT KING FIGHTS AS THE GIANT, ITS STILLS (docs/audit/2026-12-23/ratking-fight/look.png): his poses painted (src/art/ratking_fight.ts) and
// the places they stand in his cistern. Nothing of it is in the game yet.   npx tsx tools/ratking_fight_look.ts <dir>   then:
//   WS_RK_SHOTS=<dir>/shots.json xvfb-run -a godot --path godot ... -- --only=ratkingposes --shots=<out> --phone=1266x585 --touch=1
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { ENEMY_RIM } from '../src/art/mkit';
import { hash } from '../src/art/kit';
import { Comp, about, add, mul } from '../src/art/ratking_parts';
import * as F from '../src/art/ratking_fight';
import * as A from '../src/art/ratking_action';
import * as X from '../src/art/ratking_action_fx';
import * as H from '../src/art/ratking_herald';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const DIR = process.argv[2];
const T = 39.19;
type P2 = [number, number];
type Pic = Record<string, unknown>;
// THE NUMBERS THAT FIT HIS BODY (the stills': proposed, old -> new)
export const FIT = { bite: { near: 1.6, reach: 5.1, arc: 68 }, stopAt: 3.6, roll: { half: 1.4, endR: 2.6 }, ring: 4.3, words: { from: 1.9 } };
Object.assign(A.BITE9 as object, FIT.bite);
Object.assign(A.ROLL9 as object, FIT.roll);

const save = (name: string, px: Px, ax: number, ay: number, at: P2, before = 0, flat = false): Pic => {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) console.log(`  ${name}: cut by its own edge`);
  writeFileSync(`${DIR}/${name}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
  return { file: `${DIR}/${name}.png`, ax, ay, scale: 1, at, before, flat };
};
const figure = (name: string, at: P2, f: (c: Comp) => void, w = 520, h = 420, ay = 290, rim: string | null = ENEMY_RIM): Pic => {
  const c = new Comp(w, h, w / 2, ay, 1);
  f(c);
  return save(name, c.done(rim), w / 2, ay, at);
};
/** What he stands on: his shadow, and a floor picture of the game's own marks. */
const shadow = (name: string, at: P2, rx: number, a = 130): Pic => {
  const px = new Px(rx * 2 + 4, rx + 4);
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) { const e = Math.hypot((x - rx - 2) / rx, (y - rx / 2 - 2) / (rx / 2)); if (e < 1) px.d.set([6, 5, 10, a * Math.min(1, (1 - e) * 2.2)], (y * px.w + x) * 4); }
  return save(name, px, rx + 2, rx / 2 + 2, at, 0, true);
};
const marks = (name: string, at: P2, f: (px: Px, iso: X.At) => void): Pic => {
  const px = new Px(1300, 760);
  f(px, X.isoAt({ cx: 650, cy: 380 }));
  return save(name, px, 650, 380, at, 0, true);
};
/** One of the eight ways: `k` eighths round from the screen's right-down; as his yaw, as a way over the tiles, as an angle on them. */
const way = (k: number): { yaw: number; t: P2; aim: number } => { const yaw = k * 45; return { yaw, t: [Math.cos((yaw * Math.PI) / 180), -Math.sin((yaw * Math.PI) / 180)], aim: (-yaw * Math.PI) / 180 }; };
const from = (at: P2, k: number, d: number, side = 0): P2 => { const w = way(k).t; return [at[0] + w[0] * d - w[1] * side, at[1] + w[1] * d + w[0] * side]; };
const BACK = 20;
const HOME: P2 = [115.5, 88.8];
const king = (P: F.FightPose, yaw: number, glow: number, more?: (c: Comp) => void) => (c: Comp): void => {
  // (the middle of him, snout to rump, over the point the game knows him by)
  const at = about([-BACK, 0, 0], [0, 0, 1], yaw);
  F.kingInto(c, P, at, yaw);
  if (!P.upTo && !P.burst) F.riderInto(c, add(at, about(F.browOf(P), [0, 0, 1], yaw)), yaw - 12);
  more?.(c);
  F.litIn(c, P, at, yaw, glow);
};
const lights = (at: P2): number[][] => [[...at, 45, 95, 1], [...at, 95, 70, 0.8], [...at, 8, 95, 0.9]];
const shots: Pic[] = [];
const shot = (name: string, hero: P2, at: P2, pics: Pic[], more: Pic = {}): void => { shots.push({ name, bars: false, fight: 'king', boss: at, hero, face: [at[0] - hero[0], at[1] - hero[1]], frames: shots.length ? 60 : 330, pics, lights: lights(at), ...more }); };

// --- (1) all eight ways: small, in one row ---
{
  // (each as broad as he is that way, the gaps between them the same)
  const w = 420, h = 290, long = 2528;
  const row = new Px(long, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < long; x++) row.d.set([42, 43, 50, 255], (y * long + x) * 4);
  const all = Array.from({ length: 8 }, (_, i) => {
    const c = new Comp(w, h, w / 2, 194, 1);
    king(F.PROWL, way(i).yaw, 0)(c);
    const p = c.done(ENEMY_RIM);
    let x0 = w, x1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p.d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); if (y === 0 || y === h - 1) console.log(`  eight ${i}: cut`); }
    return { p, x0, n: x1 - x0 + 1 };
  });
  const gap = (long - all.reduce((n, q) => n + q.n, 0)) / 9;
  let at = gap;
  for (const { p, x0, n } of all) {
    const X = Math.round(at);
    for (let y = 0; y < h; y++) for (let x = 0; x < n; x++) { const a = (y * w + x + x0) * 4; if (p.d[a + 3]) row.d.set(p.d.subarray(a, a + 4), (y * long + X + x) * 4); }
    at += n + gap;
  }
  console.log(`  eight: gaps of ${gap.toFixed(0)}`);
  writeFileSync(`${DIR}/eight.png`, Buffer.from(encodePng(row.w, row.h, row.d)));
}
// --- (2) THE BITE, hung over him ---
shot('bite', from(HOME, 1, FIT.stopAt), HOME, [shadow('shb', HOME, 120), marks('mb', HOME, (px, at) => X.paintWedge(px, at, A.BITE9.hit - 0.22, [0, 0], way(1).aim)), figure('kb', HOME, king(F.HANGS, 45, 0.7))]);
// --- STOLEN WORDS: the word between his teeth ---
{
  const k = 0, to = from(HOME, k, 4.9);
  shot('words', to, HOME, [shadow('shw', HOME, 104), marks('mw', HOME, (px, at) => { const o = way(k).t, r = FIT.words.from; X.paintWordLine(px, at, o[0] * r, o[1] * r, o[0] * 7.6, o[1] * 7.6, A.WORDS9.lock + 0.2); }),
    figure('kw', HOME, (c) => { king(F.SITS, way(k).yaw, 1.5, (d) => F.wordInto(d, { ...F.SITS, head: add(F.SITS.head, [-BACK, 0, 0]) }, way(k).yaw))(c); })]);
}
// --- THE ROLL: barrelling down his lane ---
{
  const k = 1, S: P2 = from(HOME, k, -2.6), d = 4.2, B = from(S, k, d);
  const w = about([1, 0, 0], [0, 0, 1], 45);
  const pics = [shadow('shr', B, 78, 160), marks('mr', S, (px, at) => X.paintRollLane(px, at, A.ROLL9.hit - 0.1, [0, 0], way(k).aim)),
    figure('kr', B, (c) => { F.ballInto(c, [0, 0, 0], 45, 28); F.riderInto(c, about([-6, 0, F.BALL_R * 2 + 2], [0, 0, 1], 45), 45, H.FLUNG, -8); F.litIn(c, null, [0, 0, 0], 45, 0); })];
  for (let i = 0; i < 11; i++) { const back = 1.7 + 0.28 * i + 0.5 * hash(i, 1, 77), sd = (hash(i, 2, 77) - 0.5) * 2.2; pics.push(figure(`rr${i}`, from(B, k, -back, sd), (c) => { c.add(F.runner(w, hash(i, 3, 77), 1.9 + 0.7 * hash(i, 4, 77), i, i < 5 ? 26 - 4 * i : 0), { shade: 1.2 }); }, 160, 140, 90, null)); }
  shot('roll', from(B, k, 2.3, 1.9), B, pics);
}
// --- UNKNOT, the burst ---
shot('burst', from(HOME, 1, 4.5), HOME, [shadow('shu', HOME, 130, 110), figure('ku', HOME, (c) => {
  const P: F.FightPose = { ...F.SWOLLEN, burst: { from: [-4, 0, 62], k: 1.65 } };
  F.kingInto(c, P, [0, 0, 0], 45);
  F.riderInto(c, [0, 0, 176], 20, H.FLUNG, -20);
  F.litIn(c, null, [0, 0, 0], 45, 0);
}, 760, 640, 420)]);
// --- (3) UNKNOT, half way: the flood past him on both sides, and he half heaped up again behind him ---
{
  const S = from(HOME, 1, -1.6), hero = from(S, 1, 3.4), E = from(S, 1, 7.6);
  const pics: Pic[] = [shadow('she', E, 100), figure('ke', E, king(F.heaped(88), 225, 0, (c) => {
    // (the next of them going up him)
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 20 + 34 * hash(i, 1, 93); c.add(F.climber([-24 + Math.cos(a) * r * 0.8, Math.sin(a) * r, 84 + 26 * hash(i, 2, 93)], 225, 2 + 0.7 * hash(i, 3, 93), i), { shade: 1.15 }); }
  }))];
  const N = 104;
  for (let i = 0; i < N; i++) {
    const q = (i + 0.6 * hash(i, 1, 91)) / N;
    const along = 0.6 + 6.0 * q;
    const near = Math.abs(along - 3.4);
    const part = 0.85 * Math.max(0, 1 - near / 1.5) ** 0.6;
    const sd = i % 2 ? 1 : -1;
    const side = sd * (part + (1.75 - part) * hash(i, 2, 91) ** 1.1);
    // (its way: parting round him, and closing again)
    const wig = 62 * (hash(i, 8, 91) - 0.5);
    const turn = wig - sd * (along < 3.4 ? -1 : 1) * 22 * Math.max(0, 1 - near / 1.6);
    const w = about([1, 0, 0], [0, 0, 1], 45 + turn);
    const leap = near > 0.9 && hash(i, 3, 91) < 0.25 ? 8 + 16 * hash(i, 4, 91) : 0;
    pics.push(figure(`fl${i}`, from(S, 1, along, side), (c) => c.add(F.runner(w, hash(i, 5, 91), 1.5 + 1.5 * hash(i, 6, 91) ** 1.4, i % 19, leap), { shade: 1.05 + 0.3 * hash(i, 7, 91) }), 170, 150, 95, null));
  }
  // (climbing him, and the small one running with his crown held on)
  pics.push(figure('rd', from(S, 1, 4.9, 0.9), (c) => F.riderInto(c, [0, 0, 0], 45, { ...H.CROWNED, lean: 26, feet: [[4.4, 2.6, 0.6], [-4.6, -2.7, 2]], heels: [-10, 40] }), 170, 150, 100));
  shot('flood', hero, E, pics, { lights: [...lights(E), [...hero, 10, 110, 1], [...S, 10, 90, 0.8]] });
}
// --- him, standing; (4) today's knot at the same spot ---
shot('stands', from(HOME, 0, FIT.stopAt + 0.5), HOME, [shadow('shs', HOME, 118), figure('ks', HOME, king(F.PROWL, 0, 0))]);
shots.push({ name: 'knot', bars: false, fight: 'own', boss: HOME, hero: from(HOME, 0, 1.9), face: [-1, 0], frames: 60 });
writeFileSync(`${DIR}/shots.json`, JSON.stringify(shots));
void add; void mul;
