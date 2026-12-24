// HIS STILLS FOR THE CHECK (--only=golemright), nothing of them in the game's own folders: node --import tsx tools/golem_right_stills.ts <dir>: <pose>_<side>.png and stills.json (where each stands)
import fs from 'node:fs';
import { PALETTE, show } from '../src/art/golem_right';
import { STILLS } from '../src/art/golem_right_poses';
import { encodePng } from './png.mjs';
const dir = process.argv[2], at: Record<string, unknown> = {};
fs.mkdirSync(dir, { recursive: true });
for (const w of Object.keys(STILLS)) for (let v = 0; v < 8; v++) { const p = show(STILLS[w](v), v), d = Buffer.alloc(p.w * p.h * 4); p.d.forEach((c, i) => d.set(PALETTE[c] as number[], i * 4)); fs.writeFileSync(`${dir}/${w}_${v}.png`, encodePng(p.w, p.h, d)); at[`${w}_${v}`] = { x: p.x, y: p.y, w: p.w, h: p.h, shines: p.shines }; }
fs.writeFileSync(`${dir}/stills.json`, JSON.stringify(at));
