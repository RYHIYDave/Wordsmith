// THE PORTAL, LOOKED AT WHILE IT IS BEING MADE: a stretch of a town with it, as godot will put it together. npx tsx tools/portal_look.ts signs | hall [turn 0 to 159] [level 0 to 1]
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import { jointsAt, layTown } from '../src/art/town_anew';
import * as P from '../src/art/portal_anew';
import { chalk, setPortal, take } from '../src/art/town_things';
import { encodePng } from './png.mjs';
const OUT = process.env.WS_TMP ?? 'node_modules/.cache/solid', what = process.argv[2];
if (what === 'signs') {
  const C = 60, w = C * 10, h = C * 4, d = new Uint8Array(w * h * 4).fill(255);
  for (let k = 0; k < 20; k++) for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) {
    // (large above, as it lies on a stone at the game's own size below)
    const big = P.signAt(k + 1, (x - 30) / 24, (30 - y) / 24) < P.CUT, i = ((Math.floor(k / 10) * 2 * C + y) * w + (k % 10) * C + x) * 4;
    d.set(big ? [30, 26, 60, 255] : [200, 196, 220, 255], i);
    const sx = Math.floor(x / 3), sy = Math.floor(y / 3), small = P.signAt(k + 1, (sx - 9.5) / (P.SU * 32), ((9.5 - sy) + (sx - 9.5) * 0.5) / (P.SV * 39.2)) < P.CUT;
    d.set(small ? [90, 212, 222, 255] : [68, 65, 120, 255], (((Math.floor(k / 10) * 2 + 1) * C + y) * w + (k % 10) * C + x) * 4);
  }
  fs.writeFileSync(`${OUT}/signs.png`, encodePng(w, h, d));
} else {
  const t0 = Date.now(), turn = (Number(process.argv[3] ?? 0) / P.STEPS) * Math.PI * 2;
  P.setChalk(chalk);
  setPortal(P.hallThings);
  P.layLine(10.3, 12, 13.75, 7.02, jointsAt);
  console.log(P.LINE.map((q) => q.map((v) => v.toFixed(2)).join(',')).join(' '));
  const laid = layTown(JSON.parse(fs.readFileSync('godot/assets/town/layout.json', 'utf8')));
  for (const m of laid.movers) if (!['leaves', 'bar'].includes(m.kind) && m.steps[0]) A.stood(m.steps[0]!);
  const level = Number(process.argv[4] ?? 1), T = Number(process.argv[5] ?? 0);
  A.stood(P.gather(() => { P.well(P.HALL); P.shadow(P.HALL); P.tongue(P.HALL, P.beamOf(P.HALL)); }));
  const W = P.gather(() => { P.wheel(P.HALL, turn); P.roller(P.HALL, -1, turn); P.roller(P.HALL, 1, turn); });
  const cx = Math.round((P.HALL.x - P.HALL.y) * 32), cy = Math.round((P.HALL.x + P.HALL.y) * 16), w = 460, h = 420, x0 = cx - 260, y0 = cy - 250, d = new Uint8Array(w * h * 4), set = (i: number, c: number[]): void => { d.set([c[0], c[1], c[2], 255], i * 4); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    P.LIT.well = false; A.AT.y = 0;
    const o = A.look(x0 + x, y0 + y, false);
    if (P.LIT.well) { set(y * w + x, P.DEEP_INK[P.wellDot(P.LIT.u, P.LIT.v, T)]); continue; }
    if (!o.c) { set(y * w + x, [40, 48, 100]); continue; }
    if (A.AT.flat && A.AT.what === 1) { const [, e] = P.lineAt(A.AT.x, A.AT.y); if (e < 0.032) { set(y * w + x, P.CYAN_LIGHT[e < 0.017 ? 7 : 5]); continue; } if (e < 0.075) { set(y * w + x, P.under(o.c, 3, 1, A.NIGHT, P.CYAN_LIGHT)); continue; } }
    set(y * w + x, P.under(o.c, level ? P.strength(P.HALL) : 0, level, A.NIGHT, P.CYAN_LIGHT));
  }
  A.withThings(W, () => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    P.TOLD.stone = 31; P.TOLD.cut = 0;
    const o = A.look(x0 + x, y0 + y, false); if (!o.c) continue;
    const top = Math.round(((-turn % (Math.PI * 2)) + Math.PI * 2) / P.PITCH) % P.STONES;
    if (P.TOLD.cut && P.TOLD.stone < 20) { const lit = P.TOLD.stone === top ? 8 : 0; if (lit) { set(y * w + x, P.CYAN_LIGHT[lit]); continue; } }
    set(y * w + x, P.under(o.c, P.strength(P.HALL, true), level, A.NIGHT, P.CYAN_LIGHT));
  } });
  fs.writeFileSync(`${OUT}/hall.png`, encodePng(w, h, d));
  console.log(((Date.now() - t0) / 1000).toFixed(1), 's');
}
void take;
