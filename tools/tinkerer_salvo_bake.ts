// THE SALVO, BAKED, step one: every picture raw (step two: tools/tinkerer_salvo_pack.py).
//   node --import tsx tools/tinkerer_salvo_bake.ts <dir> her <side 0-7>        her lists of one side, with every wrench and with none
//   node --import tsx tools/tinkerer_salvo_bake.ts <dir> things <part> <parts>  the fan, the dragons in the air, their shades, what is left of them
import { mkdirSync, writeFileSync } from 'node:fs';
import { MORE_SIDES, MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { CANVAS3 } from '../src/art/skin';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { P, frame, paintShop, roomStage } from '../src/art/tinkerer_machines';
import type { Shop } from '../src/art/tinkerer_machines';
import { BITS, FAN, FLIGHT, HUB, bit, burrow, dragon, flat, footOf, halfWheel, marks, neckOf, shrunk } from '../src/art/tinkerer_dragon';
import { FR, leftOf } from '../src/art/tinkerer_moves_anew';
import { lampGrip, lampMouth, paintAt } from '../src/art/tinkerer_moves_anew_paint';
import { ROUND, SALVO, WAYS, strideOf } from '../src/art/tinkerer_salvo';
import { WRENCH_SKIN_LIST } from '../src/art/wrench_skins';
import type { WrenchSkin } from '../src/dev/sculpt_tinkerer';
import { paintWithoutCanvas } from '../tests/helpers';
paintWithoutCanvas();
const [dir, what, a0, a1] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
export const EVERY: Record<string, number> = { sv_aim: 2 };
if (what === 'her') {
  const NONE: WrenchSkin = { id: 'none', name: 'none', sculpt: () => undefined }, v = Number(a0), turn = MORE_TURN[MORE_SIDES[v]], W = CANVAS3.w, H = CANVAS3.h;
  const skins: (WrenchSkin | null)[] = [NONE, null, ...WRENCH_SKIN_LIST.filter((s) => s.id !== 'plain')], raw: Uint8Array[] = [], told: unknown[] = [];
  let off = 0;
  for (const [name, m] of Object.entries(SALVO)) for (let step = EVERY[name] ?? 1, i = 0; i * step < m.n; i++) {
    const frames = skins.map((k) => paintAt(m, i * step * FR, turn, k, name === 'sv_aim' ? 0 : undefined)), p = frames[1], { s, f } = p.state, g = lampGrip(m, f), at = (a: V3): number[] => { const [x, y] = p.st.at(a); return [Math.round(x - p.ax), Math.round(y - p.ay)]; };
    // (the fan's middle: behind her pack, on her own upright)
    const hub = add(add(s.back, mul(s.chest[0], -6)), HUB);
    const pics = frames.map((q) => { const d = q.d.px.d; raw.push(new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + W * H * 4))); off += 1; return off - 1; });
    told.push({ list: name, i, pics, lamp: at(lampMouth(leftOf(s), g.x, g.g)), hub: at(hub), hubx: [Math.round(hub[0] * 10) / 10, Math.round(hub[1] * 10) / 10] });
  }
  writeFileSync(`${dir}/${v}.bin`, Buffer.concat(raw));
  writeFileSync(`${dir}/${v}.json`, JSON.stringify({ w: W, h: H, ax: CANVAS3.ax, ay: CANVAS3.ay, side: MORE_SIDES[v], skins: skins.map((k) => k?.id ?? 'plain'), told, round: ROUND, ways: WAYS, strides: Object.fromEntries(Object.entries(WAYS).map(([n, w]) => [n, Math.round(strideOf(w) * 1000) / 1000])) }));
} else {
  const K = Number(a0), N = Number(a1), S = 88, A = { w: S, h: S, ax: S / 2, ay: S / 2 }, st = roomStage(A), o = st.at([0, 0, 0]), at = (p: V3): number[] => { const [x, y] = st.at(p); return [Math.round(x - o[0]), Math.round(y - o[1])]; };
  const SIDES: MoreSide[] = MORE_SIDES as unknown as MoreSide[], pics: Record<string, unknown> = {}, raw: Uint8Array[] = []; let n = 0;
  const put = (key: string, made: () => Shop, more: Record<string, unknown> = {}): void => { if (n++ % N !== K) return; const m = made(); m.b.parted = true; const d = paintShop(m, [0, 0, 0], A, null).px.d; pics[key] = { at: raw.length, ...more }; raw.push(new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + S * S * 4))); };
  const feet: Record<string, unknown> = {}, basis: Record<string, unknown> = {};
  SIDES.forEach((side, v) => {
    const yaw = MORE_TURN[side] - 45, F = frame([0, 0, 0], yaw); basis[v] = [F.f, F.l, F.u].map((d) => [...at(mul(d, 100)), Math.round(d[1] * 100)]);
    for (const [j, open] of [0.2, 0.55, 1].entries()) put(`wheel:${v}:${j}`, () => halfWheel(yaw, [0, 0, 0], open));
    if (process.env.BASIS) return;
    for (let b = 0; b < 8; b++) {
      const p = P(F, ...(footOf(b, v) as [number, number, number])); feet[`${v}:${b}`] = [...at(p), Math.round(p[1] * 10) / 10];
      const B = (q: { lid: number; out: number; look?: number; jaw?: number }): (() => Shop) => () => burrow({ yaw, fan: FAN[b], tip: 0, look: yaw, jaw: 0, eyes: 1, neck: neckOf(b), ...q });
      put(`b:${v}:${b}:shut`, B({ lid: 0, out: 0 })); put(`b:${v}:${b}:half`, B({ lid: 0.45, out: 0 })); put(`b:${v}:${b}:rise`, B({ lid: 0.9, out: 0.45, jaw: 0.5 })); put(`b:${v}:${b}:gone`, B({ lid: 1, out: 0 }));
      for (let l = 0; l < 16; l++) for (const j of [0, 1]) put(`b:${v}:${b}:${j ? 'snap' : 'look'}${l}`, B({ lid: 1, out: 1, look: l * 22.5, jaw: j * 0.85 }));
    }
  });
  for (let w = 0; w < 16; w++) {
    for (const [l, ps] of Object.entries(FLIGHT)) ps.forEach((p, i) => { const q = { ...p, yaw: w * 22.5 }, m = marks(q); put(`d:${l}:${w}:${i}`, () => dragon(q), { tail: at(m.tail), way: at(mul(m.way, 20)), mouth: at(m.mouth) }); if (!['snap', 'left', 'right', 'climb'].includes(l) && (l !== 'beat' || i % 2 === 0)) put(`s:${l}:${w}:${i}`, () => shrunk(dragon(q), 0.62), { tail: at(mul(m.tail, 0.62)), way: at(mul(m.way, 13)), mouth: at(mul(m.mouth, 0.62)) }); });
    put(`shade:shut:${w}`, () => flat(dragon({ ...FLIGHT.dive[1], yaw: w * 22.5, pitch: 0 }))); put(`shade:open:${w}`, () => flat(dragon({ ...FLIGHT.beat[1], yaw: w * 22.5 })));
  }
  for (const k of BITS) for (let i = 0; i < 12; i++) put(`bit:${k}:${i}`, () => bit(k, i * 30, 20 + 40 * Math.sin(i * 1.7)));
  writeFileSync(`${dir}/things_${K}.bin`, Buffer.concat(raw)); writeFileSync(`${dir}/things_${K}.json`, JSON.stringify({ s: S, pics, feet, basis }));
  console.log(K, raw.length, 'of', n);
}
