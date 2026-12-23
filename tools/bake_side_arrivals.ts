// THE FOUR SIDE BOSSES' ARRIVALS, BAKED FOR GODOT (src/art/side_arrivals.ts): npx tsx tools/bake_side_arrivals.ts [name's start]
// Each picture godot/assets/arrivals/<name>.png, cut to what is painted, and all of them named in pics.json: name -> [the point it is hung
// from, across and down in its picture]. Then: godot --headless --path godot --import
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintMobOn } from '../src/art/new_mobs3';
import type { Mob } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import { KEY_BLADE, KEY_FLAME } from '../src/art/key_bearers';
import { stokerPosed } from '../src/art/stoker_moves';
import type { StKey } from '../src/art/stoker_moves';
import { ST_REST } from '../src/art/stoker';
import * as A from '../src/art/side_arrivals';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const DIR = 'godot/assets/arrivals';
mkdirSync(DIR, { recursive: true });
const LIST = `${DIR}/pics.json`;
const pics: Record<string, [number, number]> = existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')) : {};
const only = process.argv[2] ?? '';
function save(name: string, make: () => { px: Px; ax: number; ay: number }): void {
  if (!name.startsWith(only)) return;
  const { px, ax, ay } = make();
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) out.d.set(px.d.subarray((y * px.w + x0) * 4, (y * px.w + x1 + 1) * 4), (y - y0) * out.w * 4);
  writeFileSync(`${DIR}/${name}.png`, Buffer.from(encodePng(out.w, out.h, out.d)));
  pics[name] = [ax - x0, ay - y0];
  console.log(name, out.w, out.h);
}
const drawn = (px: { px: Px }, c: { ax: number; ay: number }): { px: Px; ax: number; ay: number } => ({ px: px.px, ax: c.ax, ay: c.ay });
const mob = (m: Mob, side: string): { px: Px; ax: number; ay: number } => {
  const c = sideCanvas(m, side as never);
  return { px: paintMobOn(m, 'stand', 0, sideStage(m, side as never)).px, ax: c.ax, ay: c.ay };
};

// --- the Troll Chieftain ---
save('chief_sits', () => drawn(A.chiefArrives(false, 175), A.CHIEF_CAN));
save('chief_up', () => drawn(A.chiefArrives(true, -28), A.CHIEF_CAN));
const SL = { w: 340, h: 320, ax: 170, ay: 190 };
([[128, 104, 24, 48, 235], [118, 96, 22, 44, 40], [104, 120, 22, 56, 135], [84, 72, 18, 34, 300], [140, 96, 24, 62, 330], [70, 62, 16, 26, 180]] as const).forEach(([w, d, h, tip, way], i) => save(`turf_${i}`, () => drawn(A.turfSlab(w, d, h, tip, way, 20 + i, SL), SL)));
const CL = { w: 60, h: 60, ax: 30, ay: 30 };
for (let i = 0; i < 8; i++) save(`clod_${i}`, () => drawn(A.clod(7 + (i % 4) * 4, i + 3, i % 3 === 2, CL), CL));

save('chief_pit', () => A.tornGround(300, 5));

// --- the Mist Wolf ---
// (what goes round him: two ears and the ridge of a mane over the mist, no more of it than of a shark)
const WC = { w: 300, h: 260, ax: 150, ay: 130 };
save('mist_back', () => A.outOfMist(drawn(A.mistHead(66, 0, 4, 2, WC), WC), 9, 0.14));
const HC = { w: 760, h: 700, ax: 380, ay: 330 };
save('mist_head', () => A.outOfMist(drawn(A.mistHead(-55, 0.8, 12, 5, HC), HC), 246));

// --- the Keybearers ---
type Bones = Record<string, number>;
const posed = (m: Mob, over: Bones): Mob => {
  const rest = { ...m.stand.rest, ...over } as never;
  return { ...m, stand: { ...m.stand, rest, motion: { keys: [{ at: 0, pose: rest, ease: 'lin' }, { at: 1, pose: rest, ease: 'lin' }] } } } as Mob;
};
const STILL = { pitch: 0, bend: 2, px: 0, pz: 0, yaw: 0, twist: 0, lfx: -1, lfy: 3.6, rfx: 1, rfy: -3.6, lk: 0, rk: 0 };
const BLADE = { ...STILL, rhIn: 0, rhx: 7, rhy: 2, rhz: -12, wAz: 0, wEl: -88, lhIn: 0, lhx: 7, lhy: -2, lhz: -11 };
const FLAME = { ...STILL, lhIn: 0, lhx: 7, lhy: -1, lhz: -8 };
save('blade_bowed', () => mob(posed(KEY_BLADE, { ...BLADE, faceUp: -34, faceTurn: 0, bend: 8 }), 'sideL'));
save('blade_turned', () => mob(posed(KEY_BLADE, { ...BLADE, faceUp: 4, faceTurn: 30 }), 'sideL'));
save('flame_bowed', () => mob(posed(KEY_FLAME, { ...FLAME, faceUp: -34, faceTurn: 0, bend: 8 }), 'sideL'));
save('flame_turned', () => mob(posed(KEY_FLAME, { ...FLAME, faceUp: 4, faceTurn: 30 }), 'sideL'));
const KC = { w: 260, h: 260, ax: 130, ay: 130 };
for (let d = 0; d < 16; d++) save(`key_${d}`, () => drawn(A.flyingKey(135 + d * 6, ((d * 7) % 5) * 5 - 8, ((d * 5) % 7) * 7 - 20, d, 3, true, KC), KC));
save('key_cold', () => drawn(A.flyingKey(270, 0, 20, 1, 3, false, KC), KC));

// --- the Stoker ---
const r = ST_REST as unknown as Bones;
const FEED: StKey = { body: { pz: r.pz - 5, px: 6, pitch: 14, bend: 16, yaw: -4, twist: 10, hunch: 18, faceUp: -14, lfx: r.lfx + 12, rfx: r.rfx - 10 }, grip: [30, -26, 62], az: 8, el: -8, hold: 14, face: [0, 0, 1], on: 1, al: 42, wl: [-0.2, 0.9, -0.4], wr: [-0.6, -0.8, -0.1] };
/** Turned from the open mouth, the shovel up in his fist, his face over his shoulder at who has come in. */
const WIDE = { pz: r.pz + 1, px: -3, pitch: -7, bend: -8, yaw: 0, hunch: 2, faceUp: 8, lfy: r.lfy + 7, rfy: r.rfy - 7 };
const UP: StKey = { body: { ...WIDE, twist: -14, faceTurn: -66 }, grip: [8, -54, 92], az: -72, el: 72, hold: 44, face: [1, 0, 0], left: [4, 24, -40], wl: [-0.4, 1, 0.1], wr: [-0.2, -1, -0.2] };
/** (his outline as the fire throws it: broad, the shovel lifted clear of him) */
const SHADE: StKey = { body: { ...WIDE, twist: 0, faceTurn: 50 }, grip: [4, -56, 104], az: -84, el: 70, hold: 40, face: [1, 0, 0], left: [4, 26, -38], wl: [-0.4, 1, 0.1], wr: [-0.2, -1, -0.1] };
save('stoker_feeds', () => mob(stokerPosed(FEED, { heat: () => 0.04, load: () => ({ n: 1, hot: 0 }) }), 'back'));
save('stoker_up', () => mob(stokerPosed(UP, { heat: () => 1.3 }), 'back'));
save('stoker_wall', () => {
  const s = mob(stokerPosed(SHADE, { heat: () => 1 }), 'toward');
  return A.shadowWall(352, 330, s.px, [s.ax, s.ay], 1.34, 170);
});
save('stoker_fire', () => A.mouthFire(330, 240, 4));
writeFileSync(LIST, JSON.stringify(pics));
