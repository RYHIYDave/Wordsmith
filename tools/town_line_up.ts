// The town's four beside others who have the game's own hand, at one size on one ground (python3 tools/town_line_up.py puts them there):
//   npx tsx tools/town_line_up.ts <folder>      writes <who>.png, each a frame of the game's own
import fs from 'node:fs';
import { drawFolk } from '../src/art/townsfolk_anew';
import type { Folk } from '../src/art/townsfolk_anew';
import { lists } from '../src/art/townsfolk_anew_moves';
import { encodePng } from './png.mjs';
const AT: [Folk, string, number][] = [['armourer', 'act', 0.56], ['mystic', 'idle', 0], ['wordsmith', 'idle', 0], ['stranger', 'gaze2', 0]];
for (const [who, list, t] of AT) { const L = lists(who)[list], p = drawFolk(who, L.at(Math.round(t * (L.n - 1))), false).px; fs.writeFileSync(`${process.argv[2]}/${who}.png`, encodePng(p.w, p.h, p.d)); }
