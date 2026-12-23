// LEFT AND RIGHT (godot/scripts/facings.gd TRUE_HAND): WHAT A MOVE THROWS OR LAYS TO ONE SIDE, PAINTED FROM THE TWO SIDES THAT FACE
// SCREEN-LEFT. tools/godot_fx.ts paints each film from in front and from behind, and perils.gd turns it over as in a mirror for one
// who faces left; since the monsters' true facings his body is not turned over, and what lies to one side of him lay on the other.
// Only the films that differ left from right are painted here, by the same painters, him turned a quarter round and half round:
//   st_rake_<v>L     the Stoker's rake (art/stoker_fx.ts)
//   co_left_<w>_<v>L what the Chained One's broken chains left lying (art/bosses3.ts paintLeftBehind)
//   ft_tray_<v>L     the footman's tray in flight (art/masque_footmen_fx.ts)
//   mw_howl_<v>L, mw_claw_<v>L  the Mist Wolf's fog where it howls it up, to its left and to its right, and its claws' sweep
//                    (art/f9_bosses_fx.ts; its views are `front` and `rear`)
//   fh_curve_<v>L, fh_curve_backT  the way the fieldhand's sickle will fly, marked on the ground (art/action_f11_field.ts); `backT`: from
//                    behind too, for the game's own is painted turned over there
//   wc_rush_<v>L     the crescent of the Troll Chieftain's uppercut, in his club's hand's side: only the frames that show it (-2: the others,
//                    as the mirror's)
// (the rest are the same left and right: the Stoker's ring with its three gaps, the footman's fan of fire, the waves, the horse).
//   npx tsx tools/godot_fx_true.ts   -> godot/assets/fx/fx_true.json and fx-true_<set>-0.png, as fx.json's; perils.gd reads them
//                                       only with TRUE_HAND on.
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import type { Sprite } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { toSprite } from '../src/art/kit';
import type { GameView } from '../src/art/skin';
import { canvasOf } from '../src/art/new_mobs3';
import { CHAINED, paintLeftBehind } from '../src/art/bosses3';
import { FX_CANVAS, fxPainted } from '../src/art/stoker_fx';
import { LASTS } from '../src/game/act1_rules/stoker';
import { TRAY_SHOT_CANVAS, trayShotPainted } from '../src/art/masque_footmen_fx';
import { F9_FX_AFTER, F9_FX_CANVAS, chiefFxPaint, wolfFxPaint } from '../src/art/f9_bosses_fx';
import { CURVE_CANVAS, curvePainted } from '../src/art/action_f11_field';
import { CURVE_GONE, CURVE_LAY } from '../src/art/act1_figs/fieldhand';
import { CHIEF_MOVES, WOLF_MOVES } from '../src/art/f9_bosses_moves';
import type { F9View } from '../src/art/f9_bosses_art';
import { Px } from '../src/engine/px';
import { TRAY_FLIGHT, trayFlight } from '../src/art/masque_footmen_moves';

paintWithoutCanvas();
gameSwitches();
// (their canvases are laid out for one who faces screen-right: room all round for the turned ones; WS_ROOM=<n>: n dots more yet, to
// see that nothing is cut)
const more = Number(process.env.WS_ROOM ?? 0);
const rake = 120 + more;
Object.assign(TRAY_SHOT_CANVAS, { w: 640 + 2 * more, h: 520 + 2 * more, ax: 320 + more, ay: 300 + more });
Object.assign(CURVE_CANVAS, { w: 800 + 2 * more, h: 520 + 2 * more, ax: 400 + more, ay: 260 + more });
Object.assign(FX_CANVAS, { w: FX_CANVAS.w + 2 * rake, h: FX_CANVAS.h + 2 * rake, ax: FX_CANVAS.ax + rake, ay: FX_CANVAS.ay + rake });
const OUT = process.env.WS_OUT ?? 'godot/assets/fx';

interface Pic { set: string; w: number; h: number; d: Uint8ClampedArray; ox: number; oy: number }
const pics: Pic[] = [];
const seen = new Map<string, number>();
const films: Record<string, { fps: number; n: number; k0: number; layers: Record<string, number[]> }> = {};

/** A sprite as a picture (godot_fx.ts pic). */
const pic = (set: string, s: Sprite): number => raw(set, paintingOf(s), 2 / (s.density ?? 1), s.ax * 2, s.ay * 2);
/** A painting as a picture, in picture pixels, cut to what is painted, the same one kept once; -1 if nothing is. */
function raw(set: string, p: { w: number; h: number; d: Uint8ClampedArray }, k: number, ax: number, ay: number): number {
  let [x0, y0, x1, y1] = [p.w, p.h, -1, -1];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return -1;
  const w = (x1 - x0 + 1) * k;
  const h = (y1 - y0 + 1) * k;
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = ((y0 + Math.floor(y / k)) * p.w + x0 + Math.floor(x / k)) * 4;
    d.set(p.d.subarray(o, o + 4), (y * w + x) * 4);
  }
  const [ox, oy] = [x0 * k - ax, y0 * k - ay];
  const key = `${set}:${w}x${h}@${ox},${oy}#${crc32(d)}`;
  if (!seen.has(key)) seen.set(key, pics.push({ set, w, h, d, ox, oy }) - 1);
  return seen.get(key)!;
}

const VIEWS = [['frontL', 'frontL', 'frontL'], ['backL', 'backL', 'rearL']] as const;
for (const [name, st, turned] of VIEWS) {
  // (skin.ts `stage` and skeleton.ts `project` know the turned views by these names, though GameView does not list them)
  const view = turned as unknown as GameView;
  const n = Math.floor((LASTS.rake - 0.05) * 15) + 1;
  films[`st_rake_${name}`] = { fps: 15, n, k0: 0, layers: { floor: Array.from({ length: n }, (_, k) => pic('true_st', toSprite(fxPainted('rake', k / 15, st, [0, 0]), null, FX_CANVAS.ax, FX_CANVAS.ay))) } };
  const can = canvasOf(CHAINED);
  (['L', 'ball'] as const).forEach((which, w) => {
    films[`co_left_${w}_${name}`] = { fps: 0, n: 1, k0: 0, layers: { floor: [pic('true_co', toSprite(paintLeftBehind(which, view), null, can.ax, can.ay))] } };
  });
  for (const move of ['howl', 'claw'] as const) {
    const wolf = (turned === 'frontL' ? 'frontL' : 'rearL') as unknown as F9View;
    const frames = Math.floor((WOLF_MOVES[move].long + F9_FX_AFTER) * 15) + 1;
    const layer = (what: 'ground' | 'air'): number[] => Array.from({ length: frames }, (_, k) => {
      const px = new Px(F9_FX_CANVAS.w, F9_FX_CANVAS.h);
      wolfFxPaint(px, what, move, k / 15, wolf);
      return raw('true_mw', px, 1, F9_FX_CANVAS.ax, F9_FX_CANVAS.ay);
    });
    films[`mw_${move}_${wolf}`] = { fps: 15, n: frames, k0: 0, layers: { floor: layer('ground'), air: layer('air') } };
  }
  {
    const chief = (turned === 'frontL' ? 'frontL' : 'rearL') as unknown as F9View;
    const M = CHIEF_MOVES.rush;
    const frames = Math.floor((M.long + F9_FX_AFTER) * 15) + 1;
    films[`wc_rush_${chief}`] = { fps: 15, n: frames, k0: 0, layers: { air: Array.from({ length: frames }, (_, k) => {
      const since = k / 15 - M.beats[0].at;
      if (since < -0.03 || since >= 0.3) return -2;
      const px = new Px(F9_FX_CANVAS.w, F9_FX_CANVAS.h);
      chiefFxPaint(px, 'air', 'rush', k / 15, chief);
      return raw('true_wc', px, 1, F9_FX_CANVAS.ax, F9_FX_CANVAS.ay);
    }) } };
  }
  const nt = Math.round(TRAY_FLIGHT.long * 30) + 1;
  films[`ft_tray_${name}`] = { fps: 30, n: nt, k0: 0, layers: { stand: Array.from({ length: nt }, (_, k) => {
    const t = k / 30;
    const was = [1, 2, 3].map((j) => trayFlight(Math.max(0, t - j / 30)).c);
    return pic('true_ft', toSprite(trayShotPainted(trayFlight(t), view, was), null, TRAY_SHOT_CANVAS.ax, TRAY_SHOT_CANVAS.ay));
  }) } };
}

for (const [name, view] of [['backT', 'rear'], ['frontL', 'frontL'], ['backL', 'backL']] as const) {
  // (act1_figs/fieldhand.ts curveSprite)
  films[`fh_curve_${name}`] = { fps: 0, n: CURVE_LAY + CURVE_GONE, k0: 0, layers: { floor: Array.from({ length: CURVE_LAY + CURVE_GONE }, (_, i) =>
    pic('true_fh', toSprite({ px: curvePainted(i < CURVE_LAY ? (i + 1) / CURVE_LAY : 1, view, i < CURVE_LAY ? 0 : (i - CURVE_LAY + 1) / CURVE_GONE), lights: [] }, null, CURVE_CANVAS.ax, CURVE_CANVAS.ay))) } };
}

/** A PNG of numbers, a byte a dot (`d` as wide), or of colours (four times as wide). */
function png(w: number, h: number, d: Uint8Array | Uint8ClampedArray): Uint8Array {
  const n = d.length / (w * h);
  const raw = new Uint8Array((w * n + 1) * h);
  for (let y = 0; y < h; y++) raw.set(d.subarray(y * w * n, (y + 1) * w * n), y * (w * n + 1) + 1);
  const chunk = (type: string, data: Uint8Array): Buffer => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const [len, crc] = [Buffer.alloc(4), Buffer.alloc(4)];
    len.writeUInt32BE(data.length);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, n === 1 ? 0 : 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', new Uint8Array(0))]);
}

// THE BIG ONES ARE NUMBERS, HALF A BYTE A DOT: none of them has more than 15 colours, all of them whole; so a dot is its colour's number
// (0: nothing there), and two pictures lie on the same place of a sheet, one in each half of its bytes (`half`, a picture's last
// number; `inks`, each such sheet's colours; perils.gd _Ink gives them back). The small ones are pictures as any.
const INKED = ['true_st', 'true_mw', 'true_wc', 'true_fh'];
const placed: number[][] = [];
const sheets: string[] = [];
const sets: Record<string, number[]> = {};
const inks: Record<string, string[]> = {};
let bytes = 0;
for (const set of ['true_st', 'true_co', 'true_ft', 'true_mw', 'true_wc', 'true_fh']) {
  const inked = INKED.includes(set);
  const order = pics.map((_, i) => i).filter((i) => pics[i].set === set).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w);
  const area = order.reduce((n, i) => n + pics[i].w * pics[i].h, 0) / (inked ? 2 : 1);
  const W = Math.min(2048, Math.max(...order.map((i) => pics[i].w), Math.ceil(Math.sqrt(area) * 1.1)));
  // (row by row; of two halves, the next picture always into the one less filled)
  const at = Array.from({ length: inked ? 2 : 1 }, () => ({ x: 0, y: 0, row: 0 }));
  for (const i of order) {
    const p = pics[i];
    const half = at.length === 2 && at[1].y + at[1].row < at[0].y + at[0].row ? 1 : 0;
    const a = at[half];
    if (a.x + p.w > W) { a.x = 0; a.y += a.row + 1; a.row = 0; }
    placed[i] = [sheets.length, a.x, a.y, p.w, p.h, p.ox, p.oy, ...(inked ? [half] : [])];
    a.x += p.w + 1;
    a.row = Math.max(a.row, p.h);
  }
  const H = Math.max(...at.map((a) => a.y + a.row));
  if (H > 4096) throw new Error(`${set}: a sheet ${H} tall`);
  const img = new Uint8ClampedArray(W * H * (inked ? 1 : 4));
  const colours = ['#00000000'];
  const number = new Map<number, number>([[0, 0]]);
  for (const i of order) {
    const p = pics[i];
    const [, X, Y] = placed[i];
    for (let y = 0; y < p.h; y++) {
      if (!inked) { img.set(p.d.subarray(y * p.w * 4, (y + 1) * p.w * 4), ((Y + y) * W + X) * 4); continue; }
      for (let x = 0; x < p.w; x++) {
        const o = (y * p.w + x) * 4;
        if (p.d[o + 3] === 0) continue;
        if (p.d[o + 3] !== 255) throw new Error(`${set}: a dot half clear`);
        const c = p.d[o] * 65536 + p.d[o + 1] * 256 + p.d[o + 2] + 16777216;
        if (!number.has(c)) { number.set(c, colours.length); colours.push(`#${(c - 16777216).toString(16).padStart(6, '0')}ff`); }
        img[(Y + y) * W + X + x] |= number.get(c)! << (placed[i][7] * 4);
      }
    }
  }
  if (colours.length > 16) throw new Error(`${set}: ${colours.length - 1} colours`);
  if (inked) inks[sheets.length] = colours;
  sets[set] = [sheets.length];
  sheets.push(`fx-${set}-0.png`);
  writeFileSync(`${OUT}/fx-${set}-0.png`, png(W, H, img));
  bytes += img.length;
  console.log(`${set}: ${order.length} pictures, ${W} x ${H}, ${(img.length / 1048576).toFixed(2)} MB`);
}
writeFileSync(`${OUT}/fx_true.json`, JSON.stringify({ sheets, sets, inks, kinds: { stoker: ['true_st'], chained: ['true_co'], footman: ['true_ft'], mistwolf: ['true_mw'], warchief: ['true_wc'], fieldhand: ['true_fh'] }, pics: placed, films }));
console.log(`fx_true: ${Object.keys(films).length} films, ${pics.length} pictures, ${(bytes / 1048576).toFixed(1)} MB in memory`);
