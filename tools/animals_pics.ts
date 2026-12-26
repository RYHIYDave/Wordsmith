// THE RANGER'S SIX ANIMALS PAINTED ANEW: raw pictures for tools/animals_sheet.py.   node --import tsx tools/animals_pics.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { ANEW_SIDES, animalPainted } from '../src/art/companions_anew';
import { KINDS } from '../src/art/companions_art_moves';
import type { Kind } from '../src/art/companions_art_moves';
import { pngOf } from './ranger_anew_pics';
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
/** The moment each stands best by, and the great moment of its bite. */
const STAND: Record<Kind, number> = { hawk: 0, snake: 0, wolf: 0, bat: 0.05, fox: 0, tortoise: 0 };
const GREAT: Record<Kind, number> = { hawk: 0.4333, snake: 0.3667, wolf: 0.4333, bat: 0.5, fox: 0.4333, tortoise: 0.5 };
for (const k of KINDS) for (const s of ANEW_SIDES) {
  const a = animalPainted(k, 'stand', STAND[k], s).px, b = animalPainted(k, 'attack', GREAT[k], s).px;
  writeFileSync(`${dir}/${k}_six_${s}.png`, pngOf(a.w, a.h, a.d));
  writeFileSync(`${dir}/${k}_bites_${s}.png`, pngOf(b.w, b.h, b.d));
}
