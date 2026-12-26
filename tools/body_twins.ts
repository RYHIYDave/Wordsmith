// A FIGURE'S PICTURES WITH A SWIPE, A FLASH OR DUST PAINTED INTO THEM, PAINTED AGAIN AS HIS BODY AND HIS WEAPON ALONE: what his shadow and himself in the water are made of
// (src/art/body_only.ts). His own pictures are read, never written. Two steps:
//   node --import tsx tools/body_twins.ts <figure> <folder>      each picture of his blows both ways, raw, into <folder>
//   python3 tools/body_twins.py <folder> [figure ...]            held against the baked ones, laid on one sheet: godot/assets/body_twins/<figure>.png, .json
import fs from 'node:fs';
import { BODY_ONLY } from '../src/art/body_only';
import { BR_SIDES, brPainted } from '../src/art/brute2_art';
import { BR_CANVAS, GD_CANVAS } from '../src/art/brute2_sculpt';
import { btPainted } from '../src/art/bat2_art';
import { lcPainted } from '../src/art/leech2_art';
import { rbPainted } from '../src/art/rubbling2_art';
import { ikPainted } from '../src/art/inkling2_art';
import { championFrame } from '../src/art/champion_picked';
import { drawn } from '../src/art/dead_all';
import { paint as paintDead } from '../src/art/dead_solid';
import { ALL } from '../src/art/mountain_all';
import { paint as paintSmall } from '../src/art/mountain_solid';
import { TURN8, drawTurned } from '../src/art/troll_small';
import { drawTwo } from '../src/art/city_two_small';
import { drawList } from '../src/art/palace_soldiers_all';
import type { Soldier } from '../src/art/palace_soldiers';
import { WD_CANVAS, WD_TURN } from '../src/art/warden2_sculpt';
import { paintPrison } from '../src/art/warden_prison';
import { PRISON_STAND } from '../src/art/warden_prison_poses';
import { WP_MOVES, seenFrom } from '../src/art/warden_prison_moves';
import { paintTk } from '../src/art/turnkey_key';
import { TK_MOVES, frameOf as tkFrame } from '../src/art/turnkey_key_moves';
import { paintKa } from '../src/art/gking_anew';
import { KA_MOVES, frameOf as kaFrame } from '../src/art/gking_anew_moves';
import { shotOf } from '../src/art/chief_anew_things';
import { CA_MOVES, frameOf as caFrame } from '../src/art/chief_anew_moves';
import { paintHfAt } from '../src/art/headsman_anew_fight';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { drawDance } from '../src/art/dancers_small';
import { DESERT, desertFrame } from '../src/art/desert_looks';

/** A picture on its canvas: `n` bytes a dot (4 its colours, 1 its place in the figure's list); x, y: where the canvas's corner is from his foot. */
interface Raw { w: number; h: number; x: number; y: number; n: 1 | 4; d: Uint8Array | Uint8ClampedArray }
interface Fig { json: string; lists: string; key: string; pal: string | null; blows: readonly string[]; draw: (list: string, f: number, v: number) => Raw }
const A = 'godot/assets';
const canvas = (px: { w: number; h: number; d: Uint8ClampedArray }, C: { ax: number; ay: number }): Raw => ({ w: px.w, h: px.h, x: -C.ax, y: -C.ay, n: 4, d: px.d });
const listed = (p: { w: number; h: number; x: number; y: number; d: Uint8Array }): Raw => ({ w: p.w, h: p.h, x: p.x, y: p.y, n: 1, d: p.d });
const four = (name: string, blows: readonly string[], draw: Fig['draw']): Fig => ({ json: `${A}/monsters/${name}.json`, lists: `${A}/monsters/${name}_lists.json`, key: '', pal: null, blows, draw });
const auto = (px: { w: number; h: number; d: Uint8ClampedArray }): Raw => ({ w: px.w, h: px.h, x: NaN, y: NaN, n: 4, d: px.d });
const set = (dir: string, key: string, pal: string | null, blows: readonly string[], draw: Fig['draw']): Fig => ({ json: `${A}/${dir}/${key}.json`, lists: `${A}/${dir}/lists.json`, key, pal: pal && `${A}/${dir}/${pal}`, blows, draw });
const skeleton = (n: number): Fig => set('dead', `dead_skeleton_${n}`, null, ['attack', 'sweep'], (l, f, v) => listed(paintDead(drawn('skeleton', n, l, f, v), v)));
const two = (who: string, blows: readonly string[]): Fig => set('city_two', `city2_${who}`, `city2_${who}-c0-pal.png`, blows, (l, f, v) => { const p = drawTwo(who, l, f, v); return canvas(p.px, p.C); });
const guard = (who: Soldier, blows: readonly string[]): Fig => set('palace_guards', `guard_${who}`, `guard_${who}-c0-pal.png`, blows, (l, f, v) => { const p = drawList(who, l, f, v); return canvas(p.px, p.C); });
const dune = (who: 'giant' | 'jackal'): Fig => set('dunefolk', `dune_${who}`, `dune_${who}-pal.png`, ['attack'], (l, f, v) => canvas(desertFrame(who, l, f, v, BODY_ONLY.on), DESERT[who].C));
/** (the bosses: thousands of pictures, so the body first, and the whole only where something was left out; all their lists) */
const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const boss = (name: string, lists: string, draw: Fig['draw']): Fig => ({ json: `${A}/monsters/${name}.json`, lists: `${A}/monsters/${lists}_lists.json`, key: name, pal: `${A}/monsters/${lists}_ink.png`, blows: [], draw });
const FIGS: Record<string, () => Fig> = {
  guardian4: () => four('guardian4', ['attack', 'swing', 'chargeWind', 'charge', 'chargeStop'], (l, f, v) => canvas(brPainted(l, f, v, 'guard').px, GD_CANVAS)),
  brute4: () => four('brute4', ['attack', 'chargeWind', 'charge', 'chargeStop'], (l, f, v) => canvas(brPainted(l, f, v, false).px, BR_CANVAS)),
  bat4: () => four('bat4', ['attack'], (l, f, v) => auto(btPainted(l, f, v).px)),
  leech4: () => four('leech4', ['attack'], (l, f, v) => auto(lcPainted(l, f, v).px)),
  rubbling4: () => four('rubbling4', ['attack'], (l, f, v) => auto(rbPainted(l, f, v).px)),
  inkling4: () => four('inkling4', ['attack'], (l, f, v) => auto(ikPainted(l, f, v).px)),
  dead_skeleton_0: () => skeleton(0), dead_skeleton_1: () => skeleton(1), dead_skeleton_2: () => skeleton(2),
  dead_champion_0: () => set('dead', 'dead_champion_0', null, ['attack', 'cleave'], (l, f, v) => listed(championFrame(l, f, v))),
  small_wolf: () => set('small', 'small_wolf', null, ['attack'], (l, f, v) => { const c = ALL.wolf[l]; return listed(c.pic ? c.pic(f, v) : paintSmall(c.draw(f, v), v)); }),
  troll_chief: () => set('small_trolls', 'troll_chief', 'troll_chief-c0-pal.png', ['attack', 'swing'], (l, f, v) => { const p = drawTurned('chief', l, f, TURN8[v]); return canvas(p.px, p.C); }),
  city2_watchman: () => two('watchman', ['attack']), city2_sergeant: () => two('sergeant', ['attack']), city2_dredger: () => two('dredger', ['attack']),
  city2_orderly: () => two('orderly', ['attack', 'gurney']), city2_keeper: () => two('keeper', ['attack', 'barrage']),
  guard_mirror: () => guard('mirror', ['attack', 'fan']), guard_footman: () => guard('footman', ['candelabrum']), guard_knight: () => guard('knight', ['attack', 'sweep']), guard_knightless: () => guard('knightless', ['attack', 'sweep']),
  dance_rime: () => set('dancers_small', 'dance_rime', 'dance_rime-c0-pal.png', ['attack'], (l, f, v) => { const p = drawDance('rime', l, f, v); return canvas(p.px, p.C); }),
  warden_anew: () => boss('warden_anew', 'warden_anew', (l, f, v) => auto(paintPrison(seenFrom(WP_MOVES[l].at[f], ORDER[v]), PRISON_STAND, WD_TURN[ORDER[v]], WD_CANVAS).px)),
  turnkey_anew: () => boss('turnkey_anew', 'turnkey_anew', (l, f, v) => auto(paintTk(tkFrame(TK_MOVES[l], f), EIGHT_VIEW[ORDER[v]]).px)),
  gking_anew: () => boss('gking_anew', 'gking_anew', (l, f, v) => auto(paintKa(kaFrame(KA_MOVES[l], f, true), EIGHT_VIEW[ORDER[v]]).px)),
  gking_anew_1: () => boss('gking_anew_1', 'gking_anew', (l, f, v) => auto(paintKa(kaFrame(KA_MOVES[l], f, false), EIGHT_VIEW[ORDER[v]]).px)),
  chief_anew: () => boss('chief_anew', 'chief_anew', (l, f, v) => auto(shotOf(caFrame(CA_MOVES[l], f), EIGHT_VIEW[ORDER[v]]).px)),
  headsman_fight: () => boss('headsman_fight', 'headsman_fight', (l, f, v) => auto(paintHfAt(l, f, ORDER[v]).px)),
  dune_giant: () => dune('giant'), dune_jackal: () => dune('jackal'),
};
if (process.argv[2] === 'names') { console.log(Object.keys(FIGS).join(' ')); process.exit(0); }
const name = process.argv[2], out = `${process.argv[3]}/${name}`, F = FIGS[name]();
void BR_SIDES;
fs.mkdirSync(out, { recursive: true });
const J = JSON.parse(fs.readFileSync(F.json, 'utf8')) as { at: number[] }, L0 = JSON.parse(fs.readFileSync(F.lists, 'utf8')), names = (F.key && L0[F.key] ? L0[F.key] : L0).lists.map((l: { name: string }) => l.name) as string[];
const done = new Set<number>(), told: object[] = [];
let n = 0;
for (let i = 0; i < J.at.length; i += 4) {
  const [v, l, f, k] = J.at.slice(i, i + 4);
  if ((F.blows.length && !F.blows.includes(names[l])) || done.has(k)) continue;
  done.add(k); n++;
  BODY_ONLY.on = true; BODY_ONLY.left = false; const body = F.draw(names[l], f, v);
  if (!F.blows.length && !BODY_ONLY.left) continue;
  BODY_ONLY.on = false; const whole = F.draw(names[l], f, v);
  BODY_ONLY.on = false;
  // (what he is without it is where it was: told only where they differ by more than a dot or two)
  const at = (p: Raw, x: number, y: number): number => { const X = x - p.x, Y = y - p.y; if (!(X >= 0 && Y >= 0 && X < p.w && Y < p.h)) return 0; return p.n === 1 ? p.d[Y * p.w + X] : p.d[(Y * p.w + X) * 4 + 3]; };
  let less = 0;
  if (Number.isNaN(whole.x)) { for (let q = 3; q < whole.d.length; q += 4) if ((whole.d[q] > 0) !== (body.d[q] > 0)) less++; }
  else for (let y = whole.y; y < whole.y + whole.h; y++) for (let x = whole.x; x < whole.x + whole.w; x++) if ((at(whole, x, y) > 0) !== (at(body, x, y) > 0)) less++;
  if (less < 12) continue;
  const say = (p: Raw): object => ({ w: p.w, h: p.h, x: Number.isNaN(p.x) ? null : p.x, y: Number.isNaN(p.y) ? null : p.y, n: p.n });
  fs.writeFileSync(`${out}/${k}.whole`, p2(whole)); fs.writeFileSync(`${out}/${k}.body`, p2(body));
  told.push({ k, list: names[l], f, v, less, whole: say(whole), body: say(body) });
}
function p2(p: Raw): Buffer { return Buffer.from(p.d.buffer, p.d.byteOffset, p.d.byteLength); }
fs.writeFileSync(`${out}/told.json`, JSON.stringify({ json: F.json, pal: F.pal, told }));
console.log(`${name}: ${n} pictures of his blows, ${told.length} with something beside him`);
