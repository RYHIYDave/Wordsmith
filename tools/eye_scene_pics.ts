// THE DROWNED EYE'S ENTRANCE, its stills painted to look at (src/art/eye_scene.ts; nothing baked for the game):
//   node --import tsx tools/eye_scene_pics.ts <out dir> [pose ...]      then the game's own stills: --only=eyescene --pics=<out dir>
import { writeFileSync, mkdirSync } from 'node:fs';
import { EYE_POSES, paintDeepLight, paintEye } from '../src/art/eye_scene';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const [dir, ...only] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const name of only.length ? only : [...Object.keys(EYE_POSES), 'light']) {
  const t = Date.now();
  const px = name === 'light' ? paintDeepLight() : paintEye(EYE_POSES[name]);
  writeFileSync(`${dir}/${name}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
  console.log(`${name}: ${px.w} x ${px.h}, ${Date.now() - t} ms`);
}
