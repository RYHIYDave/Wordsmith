// THE HARBOUR BRUTE, EACH SOLID PAINTED BY ITS PART (heroes6; a look-into tool): every material's painter replaced by one that
// colours a pixel by the part and the solid it was drawn from (the shirt white, the torso's bare skin by its solid: trap red,
// yoke orange, lat yellow, pec pink, the rest of it tan; the left arm green, the right arm blue, ...), so a fault can be named.
//   npx tsx tools/heroes6_cannoneer_parts.ts <out dir> <idle|walk|run> <frame> [<frame> ...]
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { BRUTE_CANVAS, sculptBrute } from '../src/dev/heroes6/sculpt_cannoneer';
import { idleAt, runAt, walkAt } from '../src/dev/heroes6/cannoneer_moves';
import { draw } from '../src/dev/sculpt';

const out = process.argv[2];
const at = { idle: idleAt, walk: walkAt, run: runAt }[process.argv[3] as 'idle' | 'walk' | 'run'];
const COL: Record<string, string> = {
  'torso:shirt': '#f0f0f0', 'torso:trap': '#e02020', 'torso:yoke': '#ff9020', 'torso:lat': '#f0e020', 'torso:pec': '#ff60c0',
  armL: '#20c040', armR: '#2060ff', head: '#a06040', cap: '#802020', hips: '#404060', legL: '#306030', legR: '#303090', gun: '#606060',
};
fs.mkdirSync(out, { recursive: true });
for (const fr of process.argv.slice(4).map(Number)) {
  for (const [view, turn] of [['front', 0], ['back', 90]] as const) {
    const fig = sculptBrute(at(fr).hold, turn);
    for (const m of fig.sc.mats) {
      m.paint = (h) => COL[`${h.prim.piece}:${h.prim.tag}`] ?? COL[h.prim.piece] ?? (h.prim.piece === 'torso' ? '#c08860' : '#ff00ff');
    }
    const dr = draw(fig.sc, 'front', BRUTE_CANVAS.ax, BRUTE_CANVAS.ay, BRUTE_CANVAS, undefined, null);
    fs.writeFileSync(path.join(out, `${process.argv[3]}_${fr}_${view}.png`), encodePng(dr.px.w, dr.px.h, dr.px.d));
  }
}
