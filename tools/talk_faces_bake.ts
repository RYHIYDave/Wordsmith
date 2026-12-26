// THE TALKING FACES into the game: npx tsx tools/talk_faces_bake.ts
//   godot/assets/talk/wordsmith.png   his looks side by side, each as large as the panel's window and what may stand over its upper edge and its sides
//   godot/assets/talk/ground.png      what lies behind him
//   godot/assets/talk/faces.json      { dot, over, side, w, h, looks: { wordsmith: [names in the sheet's order] } }
// @ts-ignore
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { LOOKS, OVER, SIDE, WINDOW, talkFace, talkGround } from '../src/art/talk_faces';
import { pngRGBA } from './mage_up_sheet';
const dir = 'godot/assets/talk', w = WINDOW.w + SIDE * 2, h = WINDOW.h + OVER;
export function talkSheet(): Px {
  const sheet = new Px(w * LOOKS.length, h);
  LOOKS.forEach((l, i) => { const p = talkFace(l); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y + WINDOW.y - OVER) * p.w + x + WINDOW.x - SIDE) * 4, d = (y * sheet.w + i * w + x) * 4; for (let q = 0; q < 4; q++) sheet.d[d + q] = p.d[s + q]; } });
  return sheet;
}
// @ts-ignore
if (/talk_faces_bake/.test(process.argv[1] ?? '')) {
  mkdirSync(dir, { recursive: true });
  for (const [n, p] of [['wordsmith', talkSheet()], ['ground', talkGround()]] as const) { const b = pngRGBA(p); writeFileSync(`${dir}/${n}.png`, b); console.log(`${dir}/${n}.png ${p.w}x${p.h} ${b.length} bytes`); }
  writeFileSync(`${dir}/faces.json`, JSON.stringify({ dot: 1, over: OVER, side: SIDE, w, h, looks: { wordsmith: LOOKS } }) + '\n');
}
