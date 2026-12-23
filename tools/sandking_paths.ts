// The numbers of his blows (src/art/sandking_moves.ts SK_FIGHT) written into the game's sandking_fx.json again, his pictures left as they are.
//   npx tsx tools/sandking_paths.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { SK_FIGHT } from '../src/art/sandking_moves';

const file = 'godot/assets/sandking/sandking_fx.json';
const fx = JSON.parse(readFileSync(file, 'utf8'));
writeFileSync(file, JSON.stringify({ ...fx, fight: SK_FIGHT }));
console.log(Object.entries(SK_FIGHT).map(([k, v]) => `${k} ${'path' in v ? v.path.at.length : ''}`).join(', '));
