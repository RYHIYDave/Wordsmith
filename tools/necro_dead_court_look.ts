// HER DEAD COURT (src/art/necro_dead_court.ts), one picture a file, for the pages (tools/necro_dead_court_page.py) and for whoever looks at them.
//   node --import tsx tools/necro_dead_court_look.ts <out dir> <kind,kind> <side,side>        sides as dead_solid.ts SIDES has them: 0 front right, 1 back right, 2 front left, 3 back left, 4 to 7 between
// Writes <kind>_<side>.png and court.json: where in each picture the floor's point under him is.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { COURT_PALETTE, court, paintCourt } from '../src/art/necro_dead_court';
import type { Kind } from '../src/art/necro_dead_court';
import { encodePng } from './png.mjs';

const [out, kinds, sides] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const f = `${out}/court.json`, at: Record<string, number[]> = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
for (const k of kinds.split(',') as Kind[]) for (const v of sides.split(',').map(Number)) {
  const p = paintCourt(k, v), d = new Uint8Array(p.w * p.h * 4);
  p.d.forEach((c, i) => d.set(COURT_PALETTE[c], i * 4));
  writeFileSync(`${out}/${k}_${v}.png`, Buffer.from(encodePng(p.w, p.h, d)));
  at[`${k}_${v}`] = [-p.x, -p.y];
  console.log(`${k} ${v}: ${p.w} x ${p.h}, ${-p.y} dots over the floor's point${court(k, v).stretched > 0.3 ? `; A FOREARM STRETCHED BY ${court(k, v).stretched.toFixed(1)}` : ''}`);
}
writeFileSync(f, JSON.stringify(at));
