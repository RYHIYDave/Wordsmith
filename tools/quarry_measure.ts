// FLOOR 6 LONGER, THE BIGGER QUARRY: ITS LAYS MEASURED (docs/gameplay/quarry_bigger.md parts 5 and 9; game/longer_floors.ts QUARRY).
// Each seed's floor 6 laid by the game's own map-maker with the switch on (WS_LONGER=6, as the export lays it), and measured as the
// design's model measures: GROUND, the tiles reached on foot from where he comes in; THE STRAIGHT WAY, steps (four ways) from there to
// the boss's terrace's middle; THE WALK TO CLEAR, the shortest ways from the start to within six steps of each pack's middle,
// joined, walked out and back, then on to the boss; its packs, monsters, named or rare, chests; the model's minutes at the floor's
// test hero (82 damage a second; walking 4.6 tiles a second x 1.3, the common monsters' life over twice his damage, the named over
// once, 6 s a pack, the stronghold 1.3 minutes, the boss 75 s). The design's windows for the lay kept: walk 900 to 1,150, straight
// way 150 or more, ground 4,300 to 4,800, 38 to 42 packs, 230 to 270 monsters, 14.7 minutes or under.
//   WS_LONGER=6 npx tsx tools/quarry_measure.ts [first seed] [last seed]
import * as fs from 'node:fs';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { Game } from '../src/game/game';

declare const process: { argv: string[]; env: Record<string, string | undefined> };
paintWithoutCanvas();
gameSwitches();
const from = Number(process.argv[2] ?? 1);
const to = Number(process.argv[3] ?? from);

for (let seed = from; seed <= to; seed++) {
  const game = new Game('warrior', seed);
  game.depth = 6;
  game.enterDungeon();
  const L = game.level;
  const f = L.floor;
  const W = f.w;
  const H = f.h;
  const walk = L.walk;
  const start = Math.floor(game.hero.y) * W + Math.floor(game.hero.x);
  const dist = new Int32Array(W * H).fill(-1);
  const prev = new Int32Array(W * H).fill(-1);
  const q = [start];
  dist[start] = 0;
  for (let h = 0; h < q.length; h++) {
    const i = q[h];
    const x = i % W;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
      if (j < 0 || j >= W * H || dist[j] >= 0 || walk[j] !== 1) continue;
      dist[j] = dist[i] + 1;
      prev[j] = i;
      q.push(j);
    }
  }
  const land = L.land!;
  const bossA = land.areas.find((a) => a.role === 'boss')!.blob;
  // (ground: what is reached, but the stronghold's hall inside, which is not walked to)
  const holds = land.holds;
  const inHall = (i: number): boolean => holds.some((hh) => { const x = i % W; const y = Math.floor(i / W); const r = hh.inside; return x >= r.x - 1 && y >= r.y - 1 && x < r.x + r.w + 1 && y < r.y + r.h + 6; });
  let ground = 0;
  for (let i = 0; i < W * H; i++) if (dist[i] >= 0 && !inHall(i)) ground++;
  const near = (cx: number, cy: number, r: number): number => {
    let best = -1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x;
      if (dist[i] < 0 || Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > r) continue;
      if (best < 0 || dist[i] < dist[best]) best = i;
    }
    return best;
  };
  const bossT = near(bossA.x, bossA.y, 3);
  const straight = bossT >= 0 ? dist[bossT] : -1;
  // (the packs: the monsters by pack, the boss left out)
  const packs = new Map<number, { x: number; y: number; n: number }>();
  let common = 0;
  let named = 0;
  let namedN = 0;
  for (const m of game.monsters) {
    if (m.boss) continue;
    const p = packs.get(m.packId) ?? { x: 0, y: 0, n: 0 };
    p.x += m.x;
    p.y += m.y;
    p.n++;
    packs.set(m.packId, p);
    if (m.elite || m.champion) {
      named += m.maxLife;
      namedN++;
    } else common += m.maxLife;
  }
  const tree = new Uint8Array(W * H);
  const mark = (i: number): void => {
    for (let k = i; k >= 0 && !tree[k]; k = prev[k]) tree[k] = 1;
  };
  let lost = 0;
  for (const p of packs.values()) {
    const t = near(p.x / p.n, p.y / p.n, 6);
    if (t < 0) lost++;
    else mark(t);
  }
  let t1 = 0;
  for (let i = 0; i < W * H; i++) t1 += tree[i];
  if (bossT >= 0) mark(bossT);
  let t2 = 0;
  for (let i = 0; i < W * H; i++) t2 += tree[i];
  // (out and back over the whole tree, but the way on to the boss walked once)
  const walkClear = 2 * t2 - straight;
  const chests = L.props.filter((p) => p.kind === 'chest').length;
  const minutes = ((walkClear / 4.6) * 1.3 + common / (2 * 82) + named / 82 + 6 * packs.size + 78 + 75) / 60;
  const kept = walkClear >= 900 && walkClear <= 1150 && straight >= 150 && ground >= 4300 && ground <= 4800 && packs.size >= 36 && packs.size <= 42 && game.monsters.length - 1 >= 230 && game.monsters.length - 1 <= 270 && minutes <= 14.7;
  const cv = game.monsters.filter((m) => m.carvers);
  // (WS_DUMP=<dir>: the lay written there as JSON, for a picture of it)
  if (process.env.WS_DUMP) {
    fs.writeFileSync(`${process.env.WS_DUMP}/q6_${seed}.json`, JSON.stringify({ w: W, h: H, tiles: Array.from(f.tiles), walk: Array.from(walk), start: [game.hero.x, game.hero.y], boss: [bossA.x, bossA.y], exit: land.exit, way: L.ways?.way ?? null, areas: land.areas.map((a) => ({ role: a.role, stretch: a.stretch, x: a.blob.x, y: a.blob.y })), quarry: land.quarry ?? null, monsters: game.monsters.map((m) => ({ k: m.kind, x: m.x, y: m.y, e: m.elite, c: m.champion, b: m.boss, p: m.packId, cv: m.carvers ?? '' })), props: L.props.map((p) => ({ k: p.kind, n: p.name ?? '', x: p.x, y: p.y, s: p.solid })), hazards: f.hazards ?? [] }));
  }
  console.log(`seed ${seed}:${W}x${H}, ground ${ground}, straight way ${straight}, walk to clear ${walkClear} (tree ${t1}), packs ${packs.size}${lost ? ` (${lost} not reached)` : ''}, monsters ${game.monsters.length - 1}, named or rare ${namedN}, chests ${chests}, holds ${holds.length}, carvers' own ${cv.length} (${cv.map((m) => m.carvers![0]).join('')}), minutes ${minutes.toFixed(1)}${kept ? '  IN THE WINDOWS' : ''}`);
}
