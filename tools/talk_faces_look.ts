// The talking faces, to look at: npx tsx tools/talk_faces_look.ts <out.png> [scale] [look ...]
import { Px } from '../src/engine/px';
import { FACE_H, FACE_W, LOOKS, SIDE, WINDOW, talkFace, talkGround } from '../src/art/talk_faces';
import type { Look } from '../src/art/talk_faces';
import { writePng } from './px_png';
const [out, k = '4', ...which] = process.argv.slice(2), L = (which.length ? which : [...LOOKS]) as Look[], cols = Math.min(3, L.length), rows = Math.ceil(L.length / cols), sheet = new Px((FACE_W + 4) * cols, (FACE_H + 4) * rows);
const G = talkGround();
L.forEach((l, i) => { const p = talkFace(l), ox = (i % cols) * (FACE_W + 4), oy = Math.floor(i / cols) * (FACE_H + 4); for (let y = 0; y < FACE_H; y++) for (let x = 0; x < FACE_W; x++) { const inside = x >= WINDOW.x && x < WINDOW.x + WINDOW.w && y < WINDOW.y + WINDOW.h, reach = x >= WINDOW.x - SIDE && x < WINDOW.x + WINDOW.w + SIDE && y < WINDOW.y + WINDOW.h, s = (y * FACE_W + x) * 4, d = ((oy + y) * sheet.w + ox + x) * 4, has = p.d[s + 3] && reach; const v = has ? [p.d[s], p.d[s + 1], p.d[s + 2]] : inside && y >= WINDOW.y ? [0, 1, 2].map((q) => G.d[((y - WINDOW.y) * G.w + x - WINDOW.x) * 4 + q]) : [22, 20, 63]; sheet.d[d] = v[0]; sheet.d[d + 1] = v[1]; sheet.d[d + 2] = v[2]; sheet.d[d + 3] = 255; } });
writePng(sheet, out, Number(k), [22, 20, 63]);
