// WHERE HIS WRITING HAND IS, for his runes (godot/scripts/act3/ws_paint.gd _bone), of the Warped Wordsmith painted anew: his left hand and his pelvis, his own lengths, at
// every 30th of a second of each word's move in the saddle (1.6 s) and of his one picture of a meld:  npx tsx tools/wsboss_anew_bones.ts
import { writeFileSync } from 'node:fs';
import { MELD } from '../src/art/endless_boss';
import { WN_MOVES, momentAt } from '../src/art/wsboss_anew_moves';
const out: Record<string, number[][]> = {};
for (const m of ['power', 'flame', 'frost', 'lightning', 'poison', 'hailstorm']) out[m] = Array.from({ length: Math.ceil((m === 'hailstorm' ? MELD.long : 1.6) * 30) + 1 }, (_, i) => { const { s } = momentAt(WN_MOVES[m], i / 30); return [...s.handL, ...s.pelvis].map((v) => Math.round(v * 100) / 100); });
// (and where his stone is, for its light on the floor: every picture of each list)
for (const [n, m] of Object.entries(WN_MOVES)) out[`stone_${n}`] = Array.from({ length: m.n }, (_, i) => momentAt(m, i / m.fps).held.head.map((v) => Math.round(v)));
writeFileSync('godot/assets/act3/wsboss_anew_bones.json', JSON.stringify(out) + '\n');
