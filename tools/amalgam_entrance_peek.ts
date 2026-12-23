// A LOOK AT THE AMALGAMATION AS PAINTED, for its entrance's making only (nothing of the game reads it):
//   npx tsx tools/amalgam_entrance_peek.ts <out.png> <scale> <move:t:view | crown:turn:view | pour:turn:view | loose:kind:turn | scene:t:view | heave:t:view> ...
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintMobOn } from '../src/art/new_mobs3';
import { sideStage } from '../src/art/mob_turned';
import { amalgamActionMob } from '../src/art/amalgam_action';
import { amalgamRiseMob, loosePainted, LOOSE_KINDS } from '../src/art/amalgam_rise';
import { amalgamHeaveMob, amalgamSceneMob } from '../src/art/amalgam_scene';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [out, sc, ...asks] = process.argv.slice(2);
const pics = asks.map((a) => { const [m, t, v] = a.split(':'); if (m === 'scene') { const sm = amalgamSceneMob(+t, v === 'frontL' ? -1 : 1); return paintMobOn(sm, 'stand', 0, sideStage(sm, v as never)).px; } if (m === 'heave') { const h = amalgamHeaveMob(); return paintMobOn(h, 'heave', +t, sideStage(h, v as never)).px; } if (m === 'loose') return loosePainted(LOOSE_KINDS[+t], +v, 'front', null, 1).px; const mob = m === 'crown' || m === 'pour' ? amalgamRiseMob(m, +t) : amalgamActionMob(); const p = paintMobOn(mob, m === 'crown' || m === 'pour' ? 'stand' : m, m === 'crown' || m === 'pour' ? 0.7 : +t, sideStage(mob, v as never)); return p.px; });
const k = +sc;
const W = pics.reduce((w, p) => w + p.w, 0);
const H = Math.max(...pics.map((p) => p.h));
const px = new Px(W * k, H * k);
for (let i = 0; i < px.d.length; i += 4) { px.d[i] = 24; px.d[i + 1] = 20; px.d[i + 2] = 34; px.d[i + 3] = 255; }
let x0 = 0;
for (const p of pics) { for (let y = 0; y < p.h * k; y++) for (let x = 0; x < p.w * k; x++) { const s = ((Math.floor(y / k)) * p.w + Math.floor(x / k)) * 4; const a = p.d[s + 3] / 255; if (!a) continue; const d = (y * px.w + x + x0) * 4; for (let c = 0; c < 3; c++) px.d[d + c] = p.d[s + c] * a + px.d[d + c] * (1 - a); } x0 += p.w * k; }
writeFileSync(out, Buffer.from(encodePng(px.w, px.h, px.d)));
console.log(px.w, px.h);
