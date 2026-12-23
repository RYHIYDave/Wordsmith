// THE GUESTS' THRUST in the Prince's new fight: four of the Masque's dancers with a rapier in the hand, on guard and lunging, from the eight sides (tools/prince_fight_guests.py packs them):
//   npx tsx tools/prince_fight_thrust.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { DANCER_CANVAS, dancerPainter } from '../src/art/masque_dancers';
import type { DancerSay, DancerWho, RoomName } from '../src/art/masque_dancers';
import { DANCERS, GENT_POSE, LADY_POSE } from '../src/art/masque_dancers_moves';
import { ROOMS } from '../src/art/masque_dancers';
import { paintMobOn } from '../src/art/new_mobs3';
import type { Bit, Mob, Moment } from '../src/art/new_mobs3';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { stage } from '../src/art/skin';
import type { Stage } from '../src/art/skin';
import { add, mul, norm } from '../src/art/skeleton';
import type { Bones, V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const STEEL = ['#5c5a78', '#8c8ca8', '#c4c6d8', '#f0eef6', '#fffaf0'], GILT = ['#4a2c10', '#7c5018', '#b8842a', '#e8c04a', '#fff0a0'];
/** On guard (the elbow bent, the point at him); the lunge, the arm and the point as far as they go; coming out of it. */
const POSES: Partial<Bones>[] = [
  { px: -2, pz: -3, yaw: 34, twist: 8, pitch: 0, bend: 2, faceTurn: 0, faceUp: 2, rhIn: 0, rhx: 9, rhy: 1, rhz: -4, re: 20, lhIn: 0, lhx: -8, lhy: 7, lhz: 6, le: -40, rfx: 6, rfy: 0, rft: 0, rk: 4, lfx: -6, lfy: 1, lft: 60, lk: 60 },
  { px: 9, pz: -9, yaw: 24, twist: 6, pitch: 12, bend: 10, faceTurn: 0, faceUp: 4, rhIn: 0, rhx: 14.5, rhy: 1, rhz: 1, re: 6, lhIn: 0, lhx: -10, lhy: 6, lhz: -1, le: -20, rfx: 21, rfy: 0, rft: 0, rk: 2, lfx: -10, lfy: 1, lft: 60, lk: 54 },
  { px: 7, pz: -7, yaw: 28, twist: 6, pitch: 8, bend: 7, faceTurn: 0, faceUp: 3, rhIn: 0, rhx: 13, rhy: 0, rhz: 0, re: 10, lhIn: 0, lhx: -9, lhy: 7, lhz: 0, le: -26, rfx: 17, rfy: 0, rft: 0, rk: 2, lfx: -8, lfy: 1, lft: 60, lk: 56 },
];
const LOOKS: [string, DancerWho, RoomName][] = [['dancer_4', 'lady', 'green'], ['dancer_1', 'gent', 'blue'], ['dancer_8', 'lady', 'white'], ['dancer_3', 'gent', 'purple']];
const at: Record<string, [number, number]> = {};
for (const [look, who, room] of LOOKS) {
  const say: DancerSay = { spin: () => 0, room: ROOMS[room], puff: () => 0.6 }, paint = dancerPainter(who, say), base = DANCERS[who][room];
  POSES.forEach((pose, k) => {
    // (her legs under her gown, as far as it hides them)
    const q = who === 'lady' ? { ...pose, rfx: (pose.rfx ?? 0) * 0.42, lfx: (pose.lfx ?? 0) * 0.35, pz: (pose.pz ?? 0) * 0.35, px: (pose.px ?? 0) * 0.7, rkUp: -30, lkUp: -30 } : pose;
    const bits = (st: Stage, m: Moment): Bit[] => {
      const w: V3 = norm([1, 0.02, k ? -0.05 : 0.06]), h = m.s.handR, L = 30;
      return [...paint.bits(st, m),
        { part: 'rapier', piece: 'blade', shape: { k: 'rod', a: add(h, mul(w, 3)), b: add(h, mul(w, L)), ra: 0.95, rb: 0.6, ramp: STEEL } },
        { part: 'rapier', piece: 'grip', shape: { k: 'rod', a: add(h, mul(w, -3)), b: add(h, mul(w, 2)), ra: 1.0, rb: 1.0, ramp: GILT } },
        { part: 'rapier', piece: 'guard', shape: { k: 'ball', c: add(h, mul(w, 3)), ax: [mul(w, 1.2), [0, 2.6, 0], [0, 0, 2.6]], skin: GILT } }] as Bit[];
    };
    const rest = who === 'lady' ? LADY_POSE : GENT_POSE;
    const mob = { ...base, bits, grains: paint.grains, more: { ...(base.more ?? {}), pf: { name: 'pf', motion: { keys: [{ at: 0, pose: q }, { at: 1, pose: q }] }, rest } } } as unknown as Mob;
    for (const [i, v] of (['side', 'front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back'] as const).entries()) {
      const st = stage(EIGHT_VIEW[v], DANCER_CANVAS.ax, DANCER_CANVAS.ay, DANCER_CANVAS), p = paintMobOn(mob, 'pf', 0.5, st).px;
      let x0 = p.w, y0 = p.h, x1 = 0, y1 = 0;
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) b[(y * w + x) * 4 + c] = p.d[((y + y0) * p.w + x + x0) * 4 + c];
      writeFileSync(`${out}/${look}-${k}-${i}.png`, encodePng(w, h, b)); at[`${look}-${k}-${i}`] = [DANCER_CANVAS.ax - x0, DANCER_CANVAS.ay - y0];
    }
  });
}
writeFileSync(`${out}/at.json`, JSON.stringify(at));
