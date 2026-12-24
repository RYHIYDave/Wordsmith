// THE CENSOR'S NEW FIGHT, DRAWN: his poses for it, by his live painter:  npx tsx tools/censor_fight_poses.ts <out dir>
// (then tools/censor_fight_drawn.py lays them over his hall. Nothing of this is in the game.)  A pose a picture, and in poses.json where on it his feet are, the point of
// his brush, his mask, his left hand.
import { mkdirSync, writeFileSync } from 'node:fs';
import { CA_CANVAS, STILL, bodyOf, brushAt, paintCa, type CaFrame, type Ext } from '../src/art/censor_anew';
import { CA_MOVES, REST, censorOf, frameOf, type Pose } from '../src/art/censor_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
type Side = keyof typeof EIGHT_VIEW;
const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const go = (k: number, up = 3): Partial<Ext> => ({ knee: [-7 * k, 0, 0], hem: [-30 * k, 0, up], hemTurn: 0, slR: [-6 * k, 0, 0], slL: [-6 * k, 0, 0], hair: [-9 * k, 0, 0] });
// (the brush carried before him in both hands, never drawn along behind)
const GLIDE: Partial<Pose> = { lean: 24, hx: 6, hz: 4, headUp: 16, rx: 32, ry: -20, rz: 70, az: 62, el: 34, grip: 0.36, on: 1, two: 0.7, ruff: 0.15, flare: 0.25, eRy: -0.7, eLy: 0.7 };
const move = (m: string, i: number, side: Side): [CaFrame, Side] => [frameOf(CA_MOVES[m], i), side];
const pose = (p: Partial<Pose>, side: Side, x: Partial<Ext> = {}): [CaFrame, Side] => [{ p: censorOf({ ...REST, ...p }), x: { ...STILL, ...x } }, side];
const SELF: Partial<Pose> = { rx: 36, ry: -24, rz: 96, az: 140, el: 14, grip: 0.76, lx: 0, ly: 42, lz: 60, eRx: 0, eRy: -1, eRz: 0.2, ruff: 0.9, lean: -4, eLx: -0.6, eLy: 0.8 };
const COVER: Partial<Pose> = { lean: -13, hx: -2, headUp: -20, headTurn: -14, lx: 19, ly: 3, lz: 106, eLx: 0.7, eLy: 0.9, eLz: 0.2, rx: 0, ry: -44, rz: 66, az: -104, el: -24, ruff: 0, flare: 0.5, twist: 10 };
const POSES: Record<string, () => [CaFrame, Side]> = {
  glideL: () => pose(GLIDE, 'sideL', go(1)), glideFL: () => pose(GLIDE, 'frontL', go(1)), glideT: () => pose(GLIDE, 'toward', go(1)), glideF: () => pose(GLIDE, 'front', go(1)), glideR: () => pose(GLIDE, 'side', go(1)),
  windF: () => move('attack', 20, 'front'), cutF0: () => move('attack', 24, 'front'), cutF: () => move('attack', 27, 'front'), cutF2: () => move('attack', 31, 'front'),
  cutL: () => move('attack', 26, 'frontL'), cutT: () => move('attack', 27, 'toward'), slamF: () => move('redact', 31, 'front'), slamR: () => move('redact', 31, 'side'), highR: () => move('redact', 25, 'side'), highF: () => move('redact', 25, 'front'),
  pointF: () => pose({ rx: 40, ry: -16, rz: 88, az: 0, el: -2, grip: 0.3, lean: 5, twist: 24, lx: -20, ly: 34, lz: 66, eLx: -0.8, eLy: 0.8, eLz: 0.2, ruff: 1, flare: 0.2, headUp: 2, headTurn: -16 }, 'front'),
  drinkF: () => pose({ rx: 20, ry: -30, rz: 96, az: 20, el: 72, grip: 0.4, lean: -10, headUp: 12, headTurn: -24, lx: 20, ly: 26, lz: 88, ruff: 1, flare: 0.35, eLy: 1, eLz: -0.2 }, 'front'),
  hurtF: () => pose({ lean: -26, twist: 26, headUp: 16, headTurn: 30, tilt: -14, hx: -14, hz: 2, ruff: 0.9, rx: 20, ry: -36, rz: 84, az: -40, el: 40, lx: 14, ly: 40, lz: 84, eLy: 1, flare: 0.6 }, 'front', { hem: [16, 0, 3], knee: [5, 0, 0] }),
  climb: () => pose({ ...GLIDE, lean: 34, hz: 8, rz: 84, el: 62, az: 20, on: 0, lx: 34, ly: 16, lz: 84 }, 'backL', go(1.25, 8)),
  climb2: () => pose({ ...GLIDE, lean: 30, hz: 10, rz: 96, el: 70, az: 10, on: 0, lx: 30, ly: 20, lz: 88 }, 'back', go(1.25, 8)),
  topcut: () => move('attack', 26, 'side'), topcut2: () => move('attack', 30, 'side'),
  selfF: () => pose(SELF, 'toward'), selfF2: () => pose({ ...SELF, headTurn: -10 }, 'front'),
  hush0: () => move('hush', 24, 'toward'), hush1: () => move('hush', 46, 'toward'), hushF: () => move('hush', 46, 'front'),
  coverF: () => pose(COVER, 'front', { hem: [14, 0, 2] }), coverT: () => pose(COVER, 'toward', { hem: [14, 0, 2] }),
  paintL: () => pose({ rx: 40, ry: -14, rz: 96, az: 4, el: 12, grip: 0.44, lean: 14, twist: 16, lx: 30, ly: 20, lz: 80, ruff: 0.5, flare: 0.3, hz: 6 }, 'backL', go(0.5)), paintB: () => pose({ rx: 40, ry: -14, rz: 96, az: 4, el: 12, grip: 0.44, lean: 14, twist: 16, lx: 30, ly: 20, lz: 80, ruff: 0.5, flare: 0.3, hz: 6 }, 'away', go(0.5)),
  paintR: () => pose({ rx: 40, ry: -14, rz: 92, az: 4, el: 8, grip: 0.4, lean: 16, twist: 16, lx: 30, ly: 20, lz: 80, ruff: 0.5, flare: 0.3, hz: 4 }, 'back', go(0.6)),
  spin0: () => move('hush', 33, 'toward'), spin1: () => move('hush', 37, 'toward'), spin2: () => move('hush', 41, 'toward'),
  end0: () => move('die', 27, 'toward'), end1: () => pose({ lean: -22, headUp: 30, crack: 0.7, bare: 1, open: 1, pale: 1, fall: 0.4, dropped: 1, rx: 6, ry: -44, rz: 78, lx: 16, ly: 42, lz: 80, eLy: 1, eRy: -1, ruff: 1, flare: 0.4, hz: 8 }, 'toward', { bare: 1, open: 1, pale: 1 }), end2: () => move('die', 58, 'toward'),
  stand: () => move('idle', 4, 'toward'), standF: () => move('idle', 4, 'front'),
};
const D = Math.PI / 180, says: Record<string, unknown> = {};
for (const [name, make] of Object.entries(POSES)) {
  if (only && !only.includes(name)) continue;
  const [fr, side] = make(), p = paintCa(fr, EIGHT_VIEW[side]), y = (fr.p.turn ?? 0) * D;
  const rt = (v: readonly number[]): [number, number, number] => [v[0] * Math.cos(y) - v[1] * Math.sin(y), v[0] * Math.sin(y) + v[1] * Math.cos(y), v[2]];
  const br = brushAt(fr.p), T = bodyOf(fr.p).T, hl = fr.p.handL, h = fr.p.hip;
  writeFileSync(`${out}/${name}.png`, encodePng(CA_CANVAS.w, CA_CANVAS.h, Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.byteLength)));
  says[name] = { at: [p.ax, p.ay], tip: p.at(rt(br.tip)), base: p.at(rt(br.base)), butt: p.at(rt(br.butt)), mask: p.at(rt(T([8, 0, 108]))), left: p.at(rt([hl[0] + h[0], hl[1] + h[1], hl[2] + h[2]])) };
}
writeFileSync(`${out}/poses${only ? '_' : ''}.json`, JSON.stringify(says));
