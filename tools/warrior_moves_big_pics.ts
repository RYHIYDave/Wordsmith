// THE WARRIOR'S ROLL, BIG MOVES AND NEW BLOWS: raw pictures of him for a page or a film, his scarf hung and moved as the game does it (engine/tails.ts), and
// where his weapon has been (root and head, eight times a picture, newest first), so that a sweep is the sheet the weapon itself sweeps.
//   npx tsx tools/warrior_moves_big_pics.ts <dir> <name>=<arm.move | cut1..3 | whirl | wind>:<side>:<picture>[:<skin>] [...]      -> <dir>/<name>.png and <dir>/pics.json
//   (picture: a number, or a-b: all of them, <name>_<n>)
// @ts-ignore - node typings are not part of this project
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { Px } from '../src/engine/px';
import { Tails } from '../src/engine/tails';
import type { TailRoot } from '../src/engine/tails';
import { CANVAS3, stage } from '../src/art/skin';
import { WA_TAILS, WARRIOR_ANEW } from '../src/art/warrior_anew';
import { BIG } from '../src/art/warrior_moves_anew_big';
import { UNITS_PER_TILE } from '../src/art/moves3';
import { GREAT_BLADE, add, mul, paintBig, posed, wider } from '../src/art/warrior_moves_anew_kit';
import type { Arm, Skin } from '../src/art/warrior_moves_anew_kit';
import { WM_SWEPT, WM_CUT1, WM_CUT2, WM_CUT3, WM_WHIRL1, WM_WHIRLWIND, WM_FALL, WM_REEL, WM_LURCH } from '../src/art/warrior_moves_anew';
import { WU_REAR3, WU_TOWN3 } from '../src/art/warrior_up_moves';
import { AXE_STAND, axePosed, paintAxe } from '../src/art/warrior_up_axe_moves';
import { HAMMER_STAND } from '../src/art/warrior_up_hammer_moves';
import * as ART from '../src/art/warrior_up_art';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import type { WuFrame, WuSide } from '../src/art/warrior_up';
import { onTake } from '../src/art/warrior_up_weapons';
import { HEAVY_SKIN_OF } from '../src/art/heavy_skins';
import { SWORD_SKIN_OF } from '../src/art/sword_skins';
import type { V3 } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas(); wider(); WARRIOR_ANEW.on = true;
const OLD = { cut1: WM_CUT1, cut2: WM_CUT2, cut3: WM_CUT3, whirl: WM_WHIRL1, wind: WM_WHIRLWIND, fall: WM_FALL, reel: WM_REEL, lurch: WM_LURCH, rear: WU_REAR3, town: WU_TOWN3 } as const;
const HEAVY = { axe_stand: AXE_STAND, hammer_stand: HAMMER_STAND } as const;
for (const k of Object.keys(ART.WU_SMEARS)) delete (ART.WU_SMEARS as Record<string, unknown>)[k];
for (const k of Object.keys(WM_SWEPT)) delete (WM_SWEPT as Record<string, unknown>)[k];
const [dir, ...what] = process.argv.slice(2), TW = 192, TH = 152, THW = 96, TUP = 112, W = CANVAS3.w, H = CANVAS3.h;
mkdirSync(dir, { recursive: true });
const told: Record<string, object> = existsSync(`${dir}/pics.json`) ? JSON.parse(String(readFileSync(`${dir}/pics.json`))) : {};
for (const w of what) {
  const [name, rest] = w.split('='), [key, side, fs, sk] = rest.split(':') as [string, WuSide, string, string?], [a, z] = fs.split('-').map(Number);
  const list = fs.includes('-') ? Array.from({ length: z - a + 1 }, (_, i) => a + i) : [a];
  const [arm, mv] = key.split('.') as [Arm, string?], big = mv ? BIG[arm][mv] : null, old = OLD[key as keyof typeof OLD], heavy = HEAVY[key as keyof typeof HEAVY];
  const skin = (sk ? (SWORD_SKIN_OF as Record<string, unknown>)[sk] ?? (HEAVY_SKIN_OF as Record<string, unknown>)[sk] : undefined) as Skin | undefined;
  const paint = (f: number): WuFrame => (big ? paintBig(big, f, side, skin, false, false) : heavy ? paintAxe(heavy, f / 30, side, undefined, skin as never) : ART.paintWu(old, f / 30, side, undefined, skin as never));
  const an = (WU_SPIN[side].spin * Math.PI) / 180, fx = Math.cos(an), fy = -Math.sin(an);
  const st = turnedStage(stage(WU_SPIN[side].camera as never, WU_SPIN[side].ax, CANVAS3.ay), WU_SPIN[side].spin);
  const ends = (f: number): [V3, V3] => {
    if (big) { const p = posed(big, f), u = p.placed; return u ? [onTake(u, [10, 0, 0]), onTake(u, [arm === 'axe' ? 29 : 27, 0, 0])] : [add(p.s.handR, mul(p.s.point, 9)), add(p.s.handR, mul(p.s.point, 1.3 + GREAT_BLADE))]; }
    if (heavy) { const u = axePosed(heavy, f / 30).placed; return [onTake(u, [10, 0, 0]), onTake(u, [29, 0, 0])]; }
    const s = ART.wuPosed(old, f / 30).s; return [add(s.handR, mul(s.point, 9)), add(s.handR, mul(s.point, 1.3 + GREAT_BLADE))];
  };
  for (const f of list) {
    const tails = new Tails(WA_TAILS), from = big?.round || !big ? f - 30 : Math.max(-12, f - 26);
    let ox = 0, oy = 0, last: WuFrame | null = null, was = 0;
    for (let g = from; g <= f + 1e-6; g++) {
      const pic = Math.abs(g - f) < 1e-3 ? paint(f) : big ? paint(big.round ? ((g % big.n) + big.n) % big.n : Math.max(0, g)) : paint(Math.max(0, g));
      const far = big?.carried && (g >= 0 || big.round) ? big.carried(g) / UNITS_PER_TILE : 0, go = Math.max(0, big?.round ? far - was || 0 : far - was) + (big?.gale?.(Math.max(0, g)) ?? 0) * 0.22;
      if (big?.round && g === from) { was = far; } else was = far;
      ox += (fx - fy) * 16 * Math.min(0.4, go); oy += (fx + fy) * 8 * Math.min(0.4, go);
      const up = big?.lift?.(Math.max(0, g)) ?? 0, roots: TailRoot[] = (pic.tails ?? []).map((r) => ({ ...r, x: r.x / 2, y: (r.y - up) / 2 }));
      for (let i = 0; i < 2; i++) tails.step(1 / 60, roots, pic.ax / 2, CANVAS3.ay / 2, fx - fy < -1e-6 ? -1 : 1, ox, oy);
      last = pic;
    }
    const p = last as WuFrame, up = Math.round(big?.lift?.(f) ?? 0), out = new Px(W, H);
    const lay = (over: boolean): void => {
      const buf = new Uint8ClampedArray(TW * TH * 4);
      if (!tails.paint(buf, over)) return;
      for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const i = (y * TW + x) * 4, X = x + p.ax - THW, Y = y + CANVAS3.ay - TUP + up; if (buf[i + 3] && X >= 0 && Y >= 0 && X < W && Y < H) out.d.set([buf[i], buf[i + 1], buf[i + 2], 255], (Y * W + X) * 4); }
    };
    lay(false);
    for (let i = 0; i < W * H * 4; i += 4) if (p.px.d[i + 3]) out.d.set(p.px.d.subarray(i, i + 4), i);
    lay(true);
    const id = list.length > 1 ? `${name}_${f}` : name;
    writeFileSync(`${dir}/${id}.png`, encodePng(W, H, Buffer.from(out.d.buffer)));
    // (the weapon's way as it is seen, from the point under his feet; and how near the eye it was then against him)
    const path = Array.from({ length: 33 }, (_, i) => { const g = big?.round ? f - i / 8 : Math.max(0, f - i / 8), [r, t] = ends(g), [x0, y0] = st.at(r), [x1, y1] = st.at(t), lift = big?.lift?.(g) ?? 0, by = big?.carried ? big.carried(f) - big.carried(g) : 0, s = st.seen([by, 0, 0]); return [x0 - p.ax - s[0], y0 - CANVAS3.ay - lift - s[1], x1 - p.ax - s[0], y1 - CANVAS3.ay - lift - s[1], st.near(t) - st.near([0, 0, 30])].map((v) => Math.round(v * 10) / 10); });
    told[id] = { ax: p.ax, ay: CANVAS3.ay, lift: up, path };
  }
}
writeFileSync(`${dir}/pics.json`, JSON.stringify(told));
console.log(`${Object.keys(told).length} pictures told in ${dir}`);
