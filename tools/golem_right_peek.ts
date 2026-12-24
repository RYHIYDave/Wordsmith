// THE QUARRY GOLEM DONE RIGHT, LOOKED AT: node --import tsx tools/golem_right_peek.ts <out.png> <zoom> <sides as 0,3,5> <pose> ... (black=1 the outline alone; bg=r,g,b)
import fs from 'node:fs';
import { PALETTE, show } from '../src/art/golem_right';
import { STILLS } from '../src/art/golem_right_poses';
import { encodePng } from './png.mjs';
const [out, z0, sd, ...what] = process.argv.slice(2), Z = Number(z0), black = process.env.black === '1', bg = (process.env.bg ?? '62,60,74').split(',').map(Number), sides = sd.split(',').map(Number), COLS = Number(process.env.cols ?? 4);
const t0 = Date.now(), pics = what.flatMap((w) => sides.map((v) => show(STILLS[w](v), v)));
const l = Math.max(...pics.map((p) => -p.x)) + 2, r = Math.max(...pics.map((p) => p.x + p.w)) + 2, t = Math.max(...pics.map((p) => -p.y)) + 2, b = Math.max(...pics.map((p) => p.y + p.h)) + 2, cw = l + r, ch = t + b, n = Math.min(COLS, pics.length), W = cw * n * Z, H = ch * Math.ceil(pics.length / n) * Z, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([bg[0], bg[1], bg[2], 255], i * 4);
let sum = 0, cnt = 0, strong = 0;
pics.forEach((p, i) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.d[y * p.w + x]; if (!c) continue; let [R, G, B, A] = PALETTE[c]; if (c > 2) { const s = (Math.max(R, G, B) - Math.min(R, G, B)) / 255; sum += s; cnt++; if (s > 0.45) strong++; } if (black) { if (c < 3) continue; R = G = B = 12; A = 255; } const a = A / 255; for (let yy = 0; yy < Z; yy++) for (let xx = 0; xx < Z; xx++) { const q = (((Math.floor(i / n) * ch + t + p.y + y) * Z + yy) * W + ((i % n) * cw + l + p.x + x) * Z + xx) * 4; d[q] = R * a + d[q] * (1 - a); d[q + 1] = G * a + d[q + 1] * (1 - a); d[q + 2] = B * a + d[q + 2] * (1 - a); } } });
// (holes: empty dots of a picture that no way leads to from its edge)
pics.forEach((p, i) => { const seen = new Uint8Array(p.w * p.h), st: number[] = []; for (let q = 0; q < p.d.length; q++) { const x = q % p.w, y = (q / p.w) | 0; if ((x === 0 || y === 0 || x === p.w - 1 || y === p.h - 1) && !p.d[q]) { seen[q] = 1; st.push(q); } } while (st.length) { const q = st.pop()!, x = q % p.w; for (const e of [x > 0 ? q - 1 : -1, x < p.w - 1 ? q + 1 : -1, q - p.w, q + p.w]) if (e >= 0 && e < p.d.length && !p.d[e] && !seen[e]) { seen[e] = 1; st.push(e); } } let n = 0; for (let q = 0; q < p.d.length; q++) if (!p.d[q] && !seen[q]) n++; if (n) console.log(`HOLE: ${what[Math.floor(i / sides.length)]} from side ${sides[i % sides.length]}: ${n} dots`); });
fs.writeFileSync(out, encodePng(W, H, d));
console.log(`${W} x ${H}; strength of colour ${(sum / cnt).toFixed(3)}, strong ${((100 * strong) / cnt).toFixed(1)} in 100; ${pics.map((p) => `${p.w}x${p.h}`).join(' ')}; ${Date.now() - t0} ms`);
