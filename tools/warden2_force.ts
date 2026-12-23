// THE WARDEN DRAWN ANEW: THE POINTS OF HIS BLOWS FOR THE FORCE CARD (docs/art/ATTACK_STANDARD.md 4), from the sculpt's own joints, and
// the old one's, from his own painter (art/monster_warden.ts WARDEN_SEEN).   npx tsx tools/warden2_force.ts
//   writes docs/art/attacks/warden/swing/force.json and live_force.json
// The view: facing you, turned right (his side `front`). In game px (his picture has two to one), (0, 0) the floor point under him.
// - H: his standing list's first frame, from the lowest point of his soles to the top of his skull (his helm's horns and keel left out).
// - The weapon point: the middle of the maul's head. The chest point: half way from the bottom of his ribs to the root of his neck.
//   (the old one, whose painter tells his hips and his head only: 0.6 of the way up from the one to the other)
// - The target: a hero 31 game px tall dead ahead of him (along (2, 1) on the screen) where the maul's head lands, and on his upright
//   middle the point nearest it. How far off that is, in tiles, is printed: the game's swing strikes all round him to 3.1 tiles and the
//   hero's own half-width (monster.gd _far).
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Px } from '../src/engine/px';
import { WARDEN_CANVAS, WARDEN_LOCKDOWN, WARDEN_MOVES, WARDEN_SEEN, makeWardenArt } from '../src/art/monster_warden';
import type { WardenSeen } from '../src/art/monster_warden';
import { wardenJoints } from '../src/art/warden2_sculpt';
import { SWING_HIT, TILE, maulAt, moveOf } from '../src/art/warden2_moves';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
type P2 = [number, number];
const r2 = (v: number): number => Math.round(v * 100) / 100;
const dir = 'docs/art/attacks/warden/swing';
mkdirSync(dir, { recursive: true });
const st = stage('front', 0, 0);
/** His own point (forward, left, up) turned 45 degrees to his left, his side `front`, on the screen in game px. */
const seen = (p: V3): P2 => { const w: V3 = [p[0], p[1], p[2]]; const q = st.at(w); return [r2(q[0] / 2), r2(q[1] / 2)]; };
const nearest = (w: P2): P2 => { const x = w[0]; const foot = x / 2; return [r2(x), r2(Math.max(foot - 31, Math.min(foot, w[1])))]; };
const card = (move: string, H: number, W: P2[], C: P2[], hit: number, fx: unknown, extra: object): object => ({ move, class: 'BOSS', view: 'facing you, turned right (his side `front`)', points: 'from the sculpt: tools/warden2_force.ts', H, struckH: 31, gameHitFrame: 21, beats: { start: 0, contact: hit, end: W.length - 1 }, endsOn: 'buried', weapon: W, chest: C, target: nearest(W[hit]), fx, ...extra });

// THE OLD ONE
WARDEN_MOVES.on = true;
WARDEN_LOCKDOWN.on = true;
const old = (makeWardenArt() as unknown as { front: { clips: { moves: Record<string, { frames: unknown[] }> } } }).front.clips.moves.swing;
const oW: P2[] = [];
const oC: P2[] = [];
const o = (p: readonly number[]): P2 => [r2((p[0] - WARDEN_CANVAS.ax) / 2), r2((p[1] - WARDEN_CANVAS.ay) / 2)];
for (let i = 0; i < old.frames.length; i++) {
  let j: WardenSeen | null = null;
  WARDEN_SEEN.see = (x) => (j = x);
  void old.frames[i];
  WARDEN_SEEN.see = null;
  const s = j as unknown as WardenSeen;
  oW.push(o(s.maulHead));
  oC.push(o([s.hips[0] + (s.head[0] - s.hips[0]) * 0.6, s.hips[1] + (s.head[1] - s.hips[1]) * 0.6]));
}
writeFileSync(`${dir}/live_force.json`, JSON.stringify(card("the Warden's swing, the old one, live", 54, oW, oC, 21, { smear: 0, burst: 0, hold: 0, kick: 0, thrown: 0, flash: true }, { made: 'mend', replaces: {}, endsOn: 'through', notes: { H: 'his crown, 108 of the picture\'s pixels over his soles (monster_warden.ts CROWN), his horns left out' } }), null, 1));
const nums = JSON.parse(execFileSync('node', ['tools/force_card.mjs', '--numbers', `${dir}/live_force.json`]).toString().trim().split('\n')[0]);

// THE NEW ONE
const m = moveOf('swing');
const W: P2[] = [];
const C: P2[] = [];
for (let f = 0; f < m.n; f++) {
  const j = wardenJoints(m.at(f));
  W.push(seen(maulAt(m.raw(f))));
  C.push(seen(j.chest.at([0, 0, 77])));
}
// (the show: the fire's band, as long as the way the block came in the 1.9 frames it is drawn over; the burst, the widest its light and
// its cracks lie on the floor. The kick is the game's, act1/warden2.gd landed. The hold and the throw it has not: his fight unchanged)
let smear = 0;
for (let k = 0; k < 19; k++) { const [a, b] = [0, 0.1].map((d) => seen(maulAt(m.raw(SWING_HIT - 1.9 + k * 0.1 + d)))); smear += Math.hypot(b[0] - a[0], b[1] - a[1]); }
let burst = 0;
for (let f = SWING_HIT; f < SWING_HIT + 8; f++) { const xs = (m.at(f).under ?? []).filter(([p]) => p[2] < 1).map(([p]) => seen(p)[0]); burst = Math.max(burst, Math.max(...xs) - Math.min(...xs)); }
const j0 = wardenJoints(moveOf('idle').at(0));
const sole = Math.max(...([1, -1] as const).flatMap((s) => [seen([j0.leg[s].ankle[0], j0.leg[s].ankle[1], 0])[1], seen([j0.leg[s].ankle[0] + 16, j0.leg[s].ankle[1], 0])[1]]));
const H = r2(sole - seen(j0.head.at([12, 0, 110]))[1]);
const at = maulAt(m.raw(SWING_HIT));
writeFileSync(`${dir}/force.json`, JSON.stringify(card("the Warden's swing, drawn anew", H, W, C, SWING_HIT, { smear: r2(smear), burst: r2(burst), hold: 0, kick: 5, thrown: 0, flash: true }, { made: 'redrawn', replaces: Object.fromEntries(['strikePath', 'strikePeak', 'bodyRange', 'windupPath', 'smear', 'kick'].map((k) => [k, nums[k]])) }), null, 1));
console.log(`H ${H}; the head lands ${r2(Math.hypot(at[0], at[1]) / TILE)} tiles from the middle of him, its far face ${r2((Math.hypot(at[0], at[1]) + 14) / TILE)}`);
