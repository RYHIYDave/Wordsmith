// THE TINKERER'S NEW MOVES, BAKED, step one: every picture of one side painted with each of her wrenches and with none, trimmed, kept raw for
// tools/tinkerer_moves_pack.py (which lays them on sheets).   node --import tsx tools/tinkerer_moves_bake.ts <dir> <side 0-7> [list ...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { MORE_SIDES, MORE_TURN } from '../src/art/sides_more';
import { CANVAS3 } from '../src/art/skin';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { FR, MOVES, leftOf, podFrame, tipOf } from '../src/art/tinkerer_moves_anew';
import { paintAt } from '../src/art/tinkerer_moves_anew_paint';
import { WRENCH_SKIN_LIST } from '../src/art/wrench_skins';
import type { WrenchSkin } from '../src/dev/sculpt_tinkerer';
import { paintWithoutCanvas } from '../tests/helpers';
/** Every so many pictures of a list are kept (30 a second divided by it). */
export const EVERY: Record<string, number> = { big_1: 2, big_2: 2, fall: 2 };
/** A wrench of nothing: she is painted without one. */
const NONE: WrenchSkin = { id: 'none', name: 'none', sculpt: () => undefined };
paintWithoutCanvas();
const [dir, side, ...only] = process.argv.slice(2), v = Number(side), turn = MORE_TURN[MORE_SIDES[v]], W = CANVAS3.w, H = CANVAS3.h;
mkdirSync(dir, { recursive: true });
const skins: (WrenchSkin | null)[] = [NONE, null, ...WRENCH_SKIN_LIST.filter((s) => s.id !== 'plain')], raw: Uint8Array[] = [], told: unknown[] = [];
let off = 0;
for (const [name, m] of Object.entries(MOVES)) {
  if (only.length && !only.includes(name)) continue;
  const step = EVERY[name] ?? 1;
  for (let i = 0; i * step < m.n; i++) {
    const frames = skins.map((k) => paintAt(m, i * step * FR, turn, k, /^big_[123]$/.test(name) ? 0 : undefined));
    const p = frames[1], { s, q } = p.state, F = podFrame(s, q), at = (a: V3): number[] => { const [x, y] = p.st.at(a); return [Math.round(x - p.ax) / 2, Math.round(y - p.ay) / 2]; };
    const pics = frames.map((f) => { const d = f.d.px.d; raw.push(new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + W * H * 4))); off += 1; return off - 1; });
    told.push({ list: name, i, pics, hand: at(leftOf(s)), tip: at(tipOf(s, q)), mouth: at(add(F.c, mul(F.x, 9))), butt: at(add(F.c, mul(F.x, -7))) });
  }
}
writeFileSync(`${dir}/${v}.bin`, Buffer.concat(raw));
writeFileSync(`${dir}/${v}.json`, JSON.stringify({ w: W, h: H, ax: CANVAS3.ax, ay: CANVAS3.ay, side: MORE_SIDES[v], skins: skins.map((k) => k?.id ?? 'plain'), told }));
