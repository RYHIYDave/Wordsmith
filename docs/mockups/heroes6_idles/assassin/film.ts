// THE ASSASSIN'S IDLE AND RUN, PAINTED FRAME BY FRAME (heroes6, 11 Dec 2026): dev/assassin_moves.ts drawn by his sculpt at
// thirty frames a second, from in front (the game's view) and from behind (truly turned, as the Brawler's back is drawn:
// art/brawler_art.ts TURN); and the Brawler beside him, the measure (the rulebook's How art is made 10): his stand as the game
// plays it (ten a second: art/brawler_art.ts IDLE_FPS) and his run, at thirty a second. Each frame a PNG with its clear
// background at the pictures' own grain (two picture pixels to a game pixel); `meta.json` has the floor point, how far the
// game carries each runner a frame, and the measures of every frame of his (bones, knees, elbows, feet: checks.json).
//   npx tsx docs/mockups/heroes6_idles/assassin/film.ts <out dir>
// film.py makes the films and the strip from them.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import type { Px } from '../../../../src/engine/px';
import { CANVAS3 } from '../../../../src/art/skin';
import { solve } from '../../../../src/art/skeleton';
import type { V3 } from '../../../../src/art/skeleton';
import { GRIP_SPEED, UNITS_PER_TILE } from '../../../../src/art/moves3';
import { ASSASSIN_B, assassinAt, assassinMoves, drawAssassinOf } from '../../../../src/dev/assassin_moves';
import { brawlerAt, brawlerMoves, drawBrawlerOf } from '../../../../src/dev/brawler_moves';

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (b: Uint8Array): number => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Uint8Array): Uint8Array => {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
};
/** A PNG of a picture, its clear pixels kept clear. */
function pngA(px: Px): Uint8Array {
  const raw = new Uint8Array((px.w * 4 + 1) * px.h);
  for (let y = 0; y < px.h; y++) {
    raw[y * (px.w * 4 + 1)] = 0;
    for (let i = 0; i < px.w * 4; i++) raw[y * (px.w * 4 + 1) + 1 + i] = px.d[y * px.w * 4 + i];
  }
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, px.w);
  dv.setUint32(4, px.h);
  ihdr.set([8, 6, 0, 0, 0], 8);
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

const out = process.argv[2];
const t0 = Date.now();
const series = (name: string, n: number, paint: (i: number) => Px): void => {
  const dir = join(out, name);
  mkdirSync(dir, { recursive: true });
  for (let i = 0; i < n; i++) writeFileSync(join(dir, `${String(i).padStart(3, '0')}.png`), pngA(paint(i)));
};

const [stand, run] = assassinMoves();
const nIdle = Math.round(stand.long * 30);
const nRun = Math.round(run.long * 30);
for (const [view, turn] of [['front', 0], ['back', 90]] as const) {
  series(`a_idle_${view}`, nIdle, (i) => drawAssassinOf('front', assassinAt(stand, i / 30), turn).px);
  series(`a_run_${view}`, nRun, (i) => drawAssassinOf('front', assassinAt(run, i / 30), turn).px);
}
const [bStand, bRun] = brawlerMoves();
const nB = Math.round(bStand.long * 10);
const nBRun = Math.round(bRun.long * 30);
for (const [view, turn] of [['front', 0], ['back', 90]] as const) {
  series(`b_idle_${view}`, nB, (i) => drawBrawlerOf('front', brawlerAt(bStand, i / 10), turn).px);
  series(`b_run_${view}`, nBRun, (i) => drawBrawlerOf('front', brawlerAt(bRun, i / 30), turn).px);
}

// THE MEASURES OF EVERY FRAME OF HIS (the rulebook's How art is made 11: “every frame is measured against these”)
const len = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const B = ASSASSIN_B;
const checks: Record<string, unknown[]> = {};
for (const m of [stand, run]) {
  const n = Math.round(m.long * 30);
  const rows: unknown[] = [];
  for (let i = 0; i < n; i++) {
    const at = assassinAt(m, i / 30);
    const s = solve(B, at.pose);
    const fwd = s.hips[0];
    // (a knee bends forward: the knee before the line from hip to ankle, along the way the hips face)
    const knee = (hip: V3, k: V3, an: V3): number => {
      const mid: V3 = [(hip[0] + an[0]) / 2, (hip[1] + an[1]) / 2, (hip[2] + an[2]) / 2];
      return dot(sub(k, mid), fwd);
    };
    // (an elbow bends one way: its bend, the angle between upper arm and forearm, from 0 straight)
    const bend = (sh: V3, el: V3, ha: V3): number => {
      const a = sub(el, sh);
      const b = sub(ha, el);
      return (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (Math.hypot(...a) * Math.hypot(...b))))) * 180) / Math.PI;
    };
    rows.push({
      i,
      upperArm: [len(s.shoulderL, s.elbowL), len(s.shoulderR, s.elbowR)].map((v) => +(v / B.upperArm).toFixed(3)),
      foreArm: [len(s.elbowL, s.handL), len(s.elbowR, s.handR)].map((v) => +(v / B.foreArm).toFixed(3)),
      thigh: [len(s.hipL, s.kneeL), len(s.hipR, s.kneeR)].map((v) => +(v / B.thigh).toFixed(3)),
      shank: [len(s.kneeL, s.ankleL), len(s.kneeR, s.ankleR)].map((v) => +(v / B.shank).toFixed(3)),
      legReach: [len(s.hipL, s.ankleL), len(s.hipR, s.ankleR)].map((v) => +(v / (B.thigh + B.shank)).toFixed(3)),
      kneeFwd: [knee(s.hipL, s.kneeL, s.ankleL), knee(s.hipR, s.kneeR, s.ankleR)].map((v) => +v.toFixed(2)),
      elbowBend: [bend(s.shoulderL, s.elbowL, s.handL), bend(s.shoulderR, s.elbowR, s.handR)].map((v) => +v.toFixed(1)),
      swung: [+s.swungL.toFixed(1), +s.swungR.toFixed(1)],
      ankleL: s.ankleL.map((v) => +v.toFixed(2)),
      ankleR: s.ankleR.map((v) => +v.toFixed(2)),
      toeL: s.toeL.map((v) => +v.toFixed(2)),
      toeR: s.toeR.map((v) => +v.toFixed(2)),
      heelL: s.heelL.map((v) => +v.toFixed(2)),
      heelR: s.heelR.map((v) => +v.toFixed(2)),
    });
  }
  checks[m.name] = rows;
}
writeFileSync(join(out, 'checks.json'), JSON.stringify(checks));
writeFileSync(
  join(out, 'meta.json'),
  JSON.stringify({
    ax: CANVAS3.ax, ay: CANVAS3.ay, w: CANVAS3.w, h: CANVAS3.h,
    // (how far the game carries a runner each thirtieth of a second, in his own units along the way he faces)
    carry: (GRIP_SPEED * UNITS_PER_TILE) / 30,
    nIdle, nRun, nB, nBRun,
  }),
);
console.log(`painted in ${Date.now() - t0} ms`);
