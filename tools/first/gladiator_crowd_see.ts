// LOOKING AT WHAT THE CROWD GIVES HIM, painted, bare of effects: a row each, its pictures cut to one box.   npx tsx tools/first/gladiator_crowd_see.ts <out.png> <times> <move:side:f,f,f> ...   (side `all`: one picture from all eight; `worn`: as he stands with each of the three)
import { GF_CANVAS as C } from '../../src/art/first/gladiator_bones';
import { Board } from '../heroes6_gladiator_lib';
import { crowdHim, wornHim } from './gladiator_him';
const [out, kk, ...rows] = process.argv.slice(2), K = Number(kk), EIGHT = ['frontL', 'toward', 'front', 'side', 'back', 'away', 'backL', 'sideL'];
const all = rows.map((r) => r.split(':')).map(([m, s0, f]) => (s0 === 'all' ? EIGHT.map((q) => [f, q]) : f.split(',').map((i) => [i, s0])).map(([i, s]) => (m === 'worn' ? wornHim(i, s as never) : crowdHim(m, Number(i), s as never)).px));
const own = (p: { d: Uint8ClampedArray }): readonly [number, number, number, number] => { let a = 1e9, b = 0, c = 1e9, d = 0; for (let i = 0; i < C.w * C.h; i++) if (p.d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return [a - 2, c - 2, b + 3, d + 3]; };
const laid = all.map((r) => { const q = r.map(own), top = Math.min(...q.map((b) => b[1])), low = Math.max(...q.map((b) => b[3])); return { r, q, top, h: low - top, w: q.reduce((x, b) => x + b[2] - b[0] + 4, 0) }; });
const bd = new Board(Math.max(...laid.map((l) => l.w)) * K, laid.reduce((y, l) => y + l.h, 0) * K, [92, 88, 100]); let y = 0;
for (const l of laid) { let x = 0; l.r.forEach((p, i) => { const b = l.q[i]; bd.lay(p as never, x * K, y, K, undefined, [b[0], l.top, b[2] - b[0], l.h]); x += b[2] - b[0] + 4; }); y += l.h * K; }
bd.save(out); console.log(bd.w, bd.h, laid.map((l) => `${l.w}x${l.h}`).join(' | '));
