// THE FRAMES A BAKE LOST, FILLED BACK (the launch audit, 13 Dec 2026): a figure baked a move at a time (tools/godot_bake_moth.mjs)
// lost, before tools/godot_moth/page.ts was mended that day, every frame of a side borrowed from another (the Warped Wordsmith's
// straight sides, art/act1_figs/wsboss.ts: toward the front's, sideL the frontL's, away the backL's, side the back's): their
// pictures had been let go of when that side came to be baked, so they were skipped, and the game showed his first stand there.
// For each side with frames missing, the side every frame it kept is the same as (its lender), checked over all its lists; each
// missing frame given the lender's, and the side's `groups` (the sheets each list lies on) those of its frames. Draws nothing new.
//   node tools/godot_fill_lost_frames.mjs wsboss [folder]
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

const figure = process.argv[2] ?? 'wsboss';
const file = path.resolve(ROOT, process.argv[3] ?? 'godot/assets/monsters', `${figure}.json`);
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const at = new Map();
for (let i = 0; i < d.at.length; i += 4) at.set(`${d.at[i]}:${d.at[i + 1]}:${d.at[i + 2]}`, d.at[i + 3]);
const sides = d.lens.length;
let filled = 0;
for (let v = 0; v < sides; v++) {
  let missing = 0;
  for (let l = 0; l < d.lens[v].length; l++) for (let i = 0; i < d.lens[v][l]; i++) if (!at.has(`${v}:${l}:${i}`)) missing++;
  if (!missing) continue;
  // (its lender: a side with every frame, whose frames are the same as all those this side kept)
  let lender = -1;
  for (let u = 0; u < sides && lender < 0; u++) {
    if (u === v) continue;
    let ok = true;
    let full = true;
    for (let l = 0; l < d.lens[v].length && ok; l++) {
      for (let i = 0; i < d.lens[v][l]; i++) {
        const mine = at.get(`${v}:${l}:${i}`);
        const theirs = at.get(`${u}:${l}:${i}`);
        if (theirs === undefined) full = false;
        if (mine !== undefined && mine !== theirs) { ok = false; break; }
      }
    }
    if (ok && full) lender = u;
  }
  if (lender < 0) throw new Error(`${figure}: side ${v} has ${missing} frames missing and no side it borrows from`);
  for (let l = 0; l < d.lens[v].length; l++) {
    const sheets = new Set(d.groups?.[`${v}:${l}`] ?? []);
    for (let i = 0; i < d.lens[v][l]; i++) {
      const k = `${v}:${l}:${i}`;
      if (!at.has(k)) {
        const fi = at.get(`${lender}:${l}:${i}`);
        d.at.push(v, l, i, fi);
        at.set(k, fi);
        filled++;
      }
      sheets.add(d.frames[at.get(k)][0]);
    }
    if (d.groups) d.groups[`${v}:${l}`] = [...sheets].sort((a, b) => a - b);
  }
  console.log(`${figure}: side ${v}, ${missing} frames missing, filled from side ${lender}`);
}
if (filled) fs.writeFileSync(file, JSON.stringify(d));
console.log(`${figure}: ${filled} frames filled`);
