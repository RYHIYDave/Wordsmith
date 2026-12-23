// THE DROWNED EYE'S ENTRANCE, BAKED FOR GODOT (src/art/eye_scene.ts; played by godot/scripts/boss_cines/eye.gd). His fight's pictures
// (godot/assets/colossus) are not opened.
//   npx tsx tools/bake_eye_entrance.ts        all of it, about half a minute; run again, the same bytes
// Makes godot/assets/eye_entrance/<piece>.png and eye.json: each piece's corner (game pixels from the middle of the stone's back edge, or from
// its own middle), the lids' and the iris's frames on their sheets, and his foot and the lifted water's top, column by column.
// Then: godot --headless --path godot --import
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import * as E from '../src/art/eye_scene';
import { encodePng } from './png.mjs';

const DIR = 'godot/assets/eye_entrance';
mkdirSync(DIR, { recursive: true });
const pieces: Record<string, number[]> = {};
let raw = 0;
const write = (name: string, px: Px): void => {
  raw += px.d.length;
  writeFileSync(`${DIR}/${name}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
};
const one = (name: string, p: E.Piece): void => {
  pieces[name] = [p.x, p.y, p.px.w, p.px.h];
  write(name, p.px);
};
const sheet = (name: string, ps: E.Piece[], across: number): void => {
  const { w, h } = ps[0].px;
  const out = new Px(w * across, h * Math.ceil(ps.length / across));
  ps.forEach((p, n) => {
    for (let j = 0; j < h; j++) out.d.set(p.px.d.subarray(j * w * 4, (j + 1) * w * 4), (((Math.floor(n / across) * h + j) * out.w) + (n % across) * w) * 4);
  });
  pieces[name] = [ps[0].x, ps[0].y, w, h, across, ps.length];
  write(name, out);
};
const shut = E.EYE_POSES.shut;
one('hill', E.cut(E.paintEye(shut, 'hill'), -330, -246, 660, 290));
one('water', E.cut(E.paintEye({ ...E.EYE_POSES.lift, up: 1 }), -340, -246, 680, 290));
one('ball', E.ballPiece());
one('halo', E.haloPiece());
one('wet', E.wetPiece());
one('glint', E.glintPiece());
one('light', E.lightPiece());
one('glow', E.glowPiece());
/** The lids, from shut to wide. */
const LIDS = 18;
sheet('lids', Array.from({ length: LIDS }, (_, i) => E.cut(E.paintEye({ ...shut, open: i / (LIDS - 1) }, 'lids'), ...E.LID_BOX)), 3);
/** The iris: turned away to one side and the other; coming down from under the lid; its pupil closing. */
const TX = [1, 0.96, 0.92, 0.88];
const TY = [0.5, 0.64, 0.78, 0.9];
const SLIT = [0.86, 0.66, 0.48, 0.32, 0.2, 0.13, 0.08];
sheet('iris', [...TX.map((q) => E.irisPiece(q, 1, 1)), ...TY.map((q) => E.irisPiece(0.98, q, 1)), ...SLIT.map((q) => E.irisPiece(1, 1, q))], 5);
writeFileSync(`${DIR}/eye.json`, JSON.stringify({ pieces, iris: { tx: TX, ty: TY, slit: SLIT }, eye: E.EYE, light: E.LIGHT, ...E.shapeOf() }));
console.log(`${Object.keys(pieces).length} sheets, ${(raw / 1048576).toFixed(1)} MB in memory`);
