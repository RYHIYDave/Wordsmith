// THE PRISON'S DEAD: a move, frame by frame, to look at. node --import tsx tools/dead_strip.ts <out.png> <skeleton|archer> <move> <side> <zoom> <frames, a,b,c or a-b> [look] [cell width] [cell height]
import { Sheet } from './dead_sheet';
import { paint } from '../src/art/dead_solid';
import { CLIPS, frame } from '../src/art/dead_moves';
import type { Who } from '../src/art/dead_bones';
const [out, who, move, side, zoom, fr, look, cw, ch] = process.argv.slice(2);
const c = CLIPS[who as Who][move], z = Number(zoom), W = Number(cw ?? 110), H = Number(ch ?? 90);
const list = !fr || fr === 'all' ? Array.from({ length: c.frames }, (_, i) => i) : fr.includes('-') ? Array.from({ length: Number(fr.split('-')[1]) - Number(fr.split('-')[0]) + 1 }, (_, i) => i + Number(fr.split('-')[0])) : fr.split(',').map(Number);
const cols = Math.max(1, Math.min(list.length, Math.floor(2000 / (W * z))));
const S = new Sheet(cols * W * z, Math.ceil(list.length / cols) * H * z);
list.forEach((f, i) => S.put(paint(frame({ who: who as Who, n: Number(look ?? 0) as 0 }, move, f, Number(side)), Number(side)), ((i % cols) * W + W * 0.45) * z | 0, (Math.floor(i / cols) * H + H - 16) * z, z));
S.save(out);
