// THE TINKERER'S MACHINES IN THEIR FIGHTS: every picture raw, and one list of where everything is.   node --import tsx tools/tinkerer_machines_frames.ts <dir> <part> <parts> [fight:from-to[:step]]...
//   <dir>/<fight>/g<f>.png the golem, <dir>/t_*.png the turrets, <dir>/she_<f>.png her, <dir>/<fight>.json: told (all in dots from the room's middle, down is +).
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tinkerPose, tinkerStand } from '../src/dev/tinkerer_moves';
import { FIGHTS, TURRETS, foeAt, turretsAt } from '../src/art/tinkerer_machines_moves';
import type { Fight, Golem } from '../src/art/tinkerer_machines_moves';
import { ROOM, Shop, bolts, bombs, boxer, flames, hound, paintShop, roller, roomStage } from '../src/art/tinkerer_machines';
import type { Told, TurretPose } from '../src/art/tinkerer_machines';
import type { V3 } from '../src/art/skeleton';
import { FR, MOVES } from '../src/art/tinkerer_moves_anew';
import type { Move } from '../src/art/tinkerer_moves_anew';
import { paintAt } from '../src/art/tinkerer_moves_anew_paint';
import { MORE_TURN } from '../src/art/sides_more';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const [dir, part, parts, ...only] = process.argv.slice(2), K = Number(part), N = Number(parts);
mkdirSync(dir, { recursive: true });
const st = roomStage(), o = st.at([0, 0, 0]), at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [Math.round((x - o[0]) * 10) / 10, Math.round((y - o[1]) * 10) / 10]; };
const make = (g: Golem): [Shop, Told] => (g.who === 'roller' ? roller(g.pose) : g.who === 'boxer' ? boxer(g.pose) : hound(g.pose));
const told2 = (t: Told): Record<string, unknown> => ({ mouth: t.mouth && at(t.mouth), way: t.way && at(t.way), eye: t.eye && at(t.eye), horns: t.horns?.map((h) => at(h)) });
const TUR = { bombs, bolts, flames }, key = (k: string, q: TurretPose): string => `${k}_${Math.round(q.yaw / 5) * 5}_${Math.round(q.fire * 10)}_${Math.round((q.lid ?? 0) * 8)}_${Math.round((q.load ?? 1) * 4)}`;
let n = 0;
const list = only.length ? only.map((s) => { const [f, r, d] = s.split(':'), [a, b] = (r ?? '').split('-').map(Number); return { f, a: r ? a : 0, b: r ? (b ?? a) : FIGHTS[f].n, d: Number(d ?? 1) }; }) : Object.keys(FIGHTS).map((f) => ({ f, a: 0, b: FIGHTS[f].n, d: 1 }));
for (const { f: name, a, b, d } of list) {
  const F: Fight = FIGHTS[name], shop = new Map<number, [Shop, Told, Golem]>(), S = (f: number): [Shop, Told, Golem] => { let s = shop.get(f); if (!s) { const g = F.golem(f); s = [...make(g), g]; shop.set(f, s); if (shop.size > 6) shop.delete(shop.keys().next().value as number); } return s; };
  if (name === 'hound') F.mouth = (f) => { const [, t, g] = S(f), yw = (g.pose as { yaw: number }).yaw * Math.PI / 180, up = f > 56 && f < 64 ? (f - 57) / 6 : 0.12; const m = t.mouth as V3; return { p: m, way: [Math.cos(yw) * (1 - up * 0.8), Math.sin(yw) * (1 - up * 0.8), up] }; };
  mkdirSync(`${dir}/${name}`, { recursive: true }); const all: unknown[] = [];
  for (let f = a; f <= b; f += d) {
    const T = turretsAt(F, f).map((t) => { const id = key(t.kind, t.pose), q = { ...t.pose, yaw: Math.round(t.pose.yaw / 5) * 5 }, [s, w] = TUR[t.kind](q), file = `${dir}/t_${id}.png`; if (n++ % N === K && !existsSync(file)) writeFileSync(file, pngRGBA(paintShop(s).px)); return { kind: t.kind, id, at: at(t.p), ...told2(w) }; });
    const [s, t, g] = S(f), pose = g.pose as unknown as Record<string, V3 & { p: V3 }>, tell = told2(t);
    const low = (q: unknown): number => (q as { p: V3 }).p[2], feet = (g.who === 'hound' ? ['fl', 'fr', 'hl', 'hr'] : ['footL', 'footR']).map((k) => (pose[k] ? { at: at([pose[k].p[0], pose[k].p[1], 0]), z: low(pose[k]) } : null));
    const foes = F.foes.map((_x, i) => foeAt(F, i, f)).filter(Boolean).map((e) => { const q = e as NonNullable<ReturnType<typeof foeAt>>; return { ...q, at: at(q.p), floor: at([q.p[0], q.p[1], 0]) }; });
    const fists = { L: pose.fistL ? at(pose.fistL) : tell.mouth, R: pose.fistR ? at(pose.fistR) : tell.mouth };
    if ((f - a) / d % N === K) writeFileSync(`${dir}/${name}/g${f}.png`, pngRGBA(paintShop(s, g.at).px)); // (painted last: it moves the pieces to the canvas)
    if ((f - a) / d % N === K) shop.delete(f);
    all.push({ f, golem: at(g.at), feet, fists, ...tell, foes, turrets: T, look: g.who });
  }
  if (K === 0) writeFileSync(`${dir}/${name}.json`, JSON.stringify({ n: F.n, hold: F.hold, still: F.still, strip: F.strip, swings: F.swings, shots: F.shots.map((q) => ({ ...q, at: at(q.at) })), blows: F.blows.map((q) => ({ ...q, p: at(q.p), floor: at([q.p[0], q.p[1], 0]) })), foot: [ROOM.ax, ROOM.ay], turrets: Object.fromEntries(Object.entries({ ...TURRETS, ...F.turrets }).map(([k, v]) => [k, at(v)])), all }));
}
if (K === 0) for (let i = 0; i < 8; i++) { const s = new Shop(), a = i * 45 * Math.PI / 180, u: V3 = [Math.sin(a), 0, Math.cos(a)], r: V3 = [Math.cos(a), 0, -Math.sin(a)]; s.b.ball('bomb', s.bomb, [0, 0, 0], [6, 0, 0], [0, 6, 0], [0, 0, 6], 6, 8); s.pipe('plug', s.steel, [u[0] * 5, 0, u[2] * 5], [u[0] * 7.4, 0, u[2] * 7.4], 2.3, 2.1, 6); s.pipe('wick', s.copper, [u[0] * 7, 0, u[2] * 7], [u[0] * 10 + r[0] * 2, 0, u[2] * 10 + r[2] * 2], 1.1, 0.9, 5); writeFileSync(`${dir}/bomb_${i}.png`, pngRGBA(paintShop(s).px)); }
// (her: she whistles and shows him where, then stands)
if (!only.length || process.env.SHE) {
  const motion = tinkerStand(), stand: Move = { name: 'stand', n: 180, round: true, keys: Array.from({ length: 362 }, (_, i) => ({ at: i / 60, pose: { ...tinkerPose(motion, i / 60), az: 180, el: 40, wc: 0, over: 1, pod: 0, open: 0, spent: 0, paz: 0, pel: 0, gog: 0, wink: 0, dim: 0 } })) as unknown as Move['keys'] };
  const her: Record<string, unknown> = {};
  for (let i = 0; i < 26 + 60; i++) { if (i % N !== K) continue; const p = i < 26 ? paintAt(MOVES.hold, i * FR, MORE_TURN.side) : paintAt(stand, (i - 26) * 2 * FR, MORE_TURN.front); writeFileSync(`${dir}/she_${i}.png`, pngRGBA(p.d.px)); her.foot = [p.ax, p.ay]; }
  if (K === 0) writeFileSync(`${dir}/she.json`, JSON.stringify(her));
}
