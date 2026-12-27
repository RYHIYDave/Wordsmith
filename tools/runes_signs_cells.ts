// The runes' signs in cells, for where they burn in the air (src/art/runes_carved.ts signCells): node --import tsx tools/runes_signs_cells.ts -> godot/assets/words/signs.json
import { writeFileSync } from 'node:fs';
import { signCells } from '../src/art/runes_carved';
import { RUNES } from '../src/art/runes_signs';
const out = Object.fromEntries(Object.keys(RUNES).map((k) => [k, signCells(k).join('/')]));
writeFileSync('godot/assets/words/signs.json', JSON.stringify(out).replace(/","/g, '",\n"') + '\n'); console.log(Object.keys(out).length, 'signs');
