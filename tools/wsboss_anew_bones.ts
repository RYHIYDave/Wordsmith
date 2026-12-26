// WHERE HIS WRITING HAND IS, for his runes (godot/scripts/act3/ws_paint.gd _bone), of the Warped Wordsmith painted anew: his left hand and his pelvis, his own lengths, at
// every 30th of a second of each word's move in the saddle (1.6 s) and of his one picture of a meld:  npx tsx tools/wsboss_anew_bones.ts
import { writeFileSync } from 'node:fs';
import { boarHead, MELD_N, WN_MOVES, momentAt } from '../src/art/wsboss_anew_moves';
import { shadeAt } from '../src/art/wsboss_shade';
const out: Record<string, number[][]> = {};
for (const m of ['power', 'flame', 'frost', 'lightning', 'poison', 'hailstorm', 'meldhigh']) out[m] = Array.from({ length: Math.ceil((m === 'hailstorm' || m === 'meldhigh' ? MELD_N.long : 1.6) * 30) + 1 }, (_, i) => { const { s } = momentAt(WN_MOVES[m], i / 30); return [...s.handL, ...s.pelvis].map((v) => Math.round(v * 100) / 100); });
// (and where his stone is, for its light on the floor: every picture of each list)
for (const [n, m] of Object.entries(WN_MOVES)) out[`stone_${n}`] = Array.from({ length: m.n }, (_, i) => momentAt(m, i / m.fps).held.head.map((v) => Math.round(v)));
// (his shade's own two hands at the meld, its pelvis and its left shoulder, its own lengths, before it is made great; the same where his word is held out of reach)
for (const [n, mv] of [['shade_hands', 'meld'], ['shade_hands_high', 'meldhigh']] as const) out[n] = Array.from({ length: WN_MOVES.hailstorm.n }, (_, i) => { const s = shadeAt(mv, i / 30); return [...s.handL, ...s.handR, ...s.pelvis, ...s.shoulderL].map((v) => Math.round(v * 10) / 10); });
// (and its right tusk's end as it gores)
out.tusk_gore = Array.from({ length: WN_MOVES.gore.n }, (_, i) => boarHead(momentAt(WN_MOVES.gore, i / 30).boar!).at(27, -9, 9).map((v) => Math.round(v)));
writeFileSync('godot/assets/act3/wsboss_anew_bones.json', JSON.stringify(out) + '\n');
