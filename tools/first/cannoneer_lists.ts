// THE CANNONEER'S LISTS FOR THE GAME (tools/first/bake.ts): all he does. Each picture is painted by art/first/cannoneer.ts from the poses of art/first/cannoneer_stands.ts and cannoneer_moves.ts.
// THE KEGS ON HIS BACK are how many barrels he may still set down: he is painted with none, and <list>+1, +2, +3 are what each keg more adds, laid over him by godot/scripts/first/cannoneer.gd.
// On his card and in the bag (card_stand, card_guard, card_run, card_ready; first.gd Stands) he has all three painted on.
import { CF_CANVAS, GUN_TONES, breathOf, paintCf } from '../../src/art/first/cannoneer';
import type { CfSide } from '../../src/art/first/cannoneer';
import { CF_GUN, gunAt } from '../../src/art/first/cannoneer_bones';
import type { CfMove } from '../../src/art/first/cannoneer_bones';
import { CF_MOVES } from '../../src/art/first/cannoneer_stands';
import { BARREL_AT, BOOT_AT, CF_BLOWS, posed as posedNow } from '../../src/art/first/cannoneer_moves';
import { WU_RIM } from '../../src/art/warrior_up';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { paintWithoutCanvas } from '../../tests/helpers';
import type { FirstHero, FirstList, Shot } from './bake';
paintWithoutCanvas();

/** (each pose worked out once, whoever asks) */
const POSED = new Map<string, ReturnType<typeof posedNow>>();
const posed = (m: CfMove, f: number): ReturnType<typeof posedNow> => { const k = `${m.name} ${f}`; let p = POSED.get(k); if (!p) POSED.set(k, (p = posedNow(m, f))); return p; };
const C = CF_CANVAS, DRAFT = process.env.DRAFT === '1';
/** Every `step`th picture of a move; `kegs`: 0 he himself, 1 to 3 what that keg adds to him with one less, 9 all of them on him; `only`: painted from these sides alone, from the others as from the first. */
function list(m: CfMove, step: number, kegs: number, more: Partial<FirstList> = {}, only: readonly string[] | null = null): FirstList {
  const n = m.loop ? m.n / step : Math.floor(m.n / step) + 1, still = ['stand', 'town_stand'].includes(m.name);
  // (all his breath, so that his planes do not blink as he stands: worked out once for each number of kegs)
  const breath = new Map<number, ReturnType<typeof breathOf>>(), breathing = (k: number): ReturnType<typeof breathOf> | null => { if (!still) return null; let b = breath.get(k); if (!b) breath.set(k, (b = breathOf((f) => posed(m, f), m.n, k))); return b; };
  const paint = (side: CfSide, i: number, k: number): Uint8ClampedArray => paintCf(posed(m, i * step), side, k, WU_RIM, breathing(k)).px.d as unknown as Uint8ClampedArray;
  const last = new Map<string, Shot>();
  return {
    n, fps: 30 / step, ...(m.hit === undefined ? {} : { hit: m.hit / step }), ...more,
    ...(kegs ? {} : { room: (i: number) => { const { s, gun } = posed(m, i * step); return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], root: gunAt(gun, CF_GUN.breech), tip: gunAt(gun, CF_GUN.mouth), ...(m.name.startsWith('hold') ? { keg: [BARREL_AT[0], BARREL_AT[1], 0] as V3 } : {}) }; } }),
    shot: (side, i): Shot => {
      const from = (only && !only.includes(side) ? only[0] : side) as CfSide, key = `${from} ${i}`, had = only ? last.get(key) : undefined;
      if (had) return had;
      const d = new Uint8ClampedArray(paint(from, i, DRAFT || kegs === 9 ? 3 : kegs));
      if (kegs && kegs < 9) { const was = paint(from, i, kegs - 1); for (let j = 0; j < d.length; j += 4) if (d[j] === was[j] && d[j + 1] === was[j + 1] && d[j + 2] === was[j + 2] && d[j + 3] === was[j + 3]) d[j + 3] = 0; }
      const o = { w: C.w, h: C.h, d, ax: C.ax, ay: C.ay };
      if (only) last.set(key, o);
      return o;
    },
  };
}
/** The game's own pace for him: 4.6 tiles a second at a run. */
const PACE = 4.6;
const lists: Record<string, FirstList> = {};
/** (how many of his pictures a second: what is slow needs fewer) */
/** (THE GREAT SHOT TURNS HIM THE WAY HIS GUN IS SEEN: to his left from the front left, the left and the back left, to his right from the rest; each way is painted only from its own sides: first/cannoneer.gd) */
const LEFT = ['frontL', 'sideL', 'backL'], RIGHT = ['front', 'back', 'toward', 'away', 'side'];
const HALVED = ['stand2'];
/** What the game gives less time than it is painted in: as many pictures as there is time for, evenly out of it (so none is skipped, and none shown twice). */
const SHORT: Record<string, number> = { hold_boot: 1.2, big_in: 1.5, big_1: 4 / 3, big_2: 4 / 3 };
for (const k of DRAFT ? [0] : [0, 1, 2, 3]) {
  const nm = (n: string): string => (k ? `${n}+${k}` : n);
  lists[nm('stand')] = list(CF_MOVES.stand, 1, k);
  lists[nm('run')] = list(CF_MOVES.run, 1, k, { stride: (PACE * CF_MOVES.run.n) / 30 });
  lists[nm('town_stand')] = list(CF_MOVES.town_stand, 1, k);
  lists[nm('town_run')] = list(CF_MOVES.town_walk, 1, k, { stride: (PACE * 0.62 * CF_MOVES.town_walk.n) / 30 });
  for (const [name, m] of Object.entries(CF_BLOWS)) {
    if (name === 'ready') continue;
    const step = HALVED.includes(name) ? 2 : SHORT[name] ?? 1, more: Partial<FirstList> = name.startsWith('tap') ? { blow: { way: [1, 0], next: m.chain } } : name === 'hold_boot' ? { blow: { way: [1, 0], boot: BOOT_AT / step } } : {};
    const L = list(m, step, k, more, name.endsWith('l') && name.startsWith('tap') ? LEFT : ['tap2', 'tap1b', 'tap2b'].includes(name) ? RIGHT : null);
    // (what has no blow of its own is stretched over as long as it takes in the game: first.gd moment)
    if (!/^(tap|hold|big_go)/.test(name)) delete L.hit;
    if (SHORT[name]) L.fps = 30;
    lists[nm(name)] = L;
  }
}
/** THE END OF BROADSIDE, each out of its own recoil: what of that is left as he stops, then he laughs (the game goes over to it when the recoil has had its time). */
function end(go: CfMove, from: number, k: number): FirstList {
  const back = list(go, 1, k), mirth = list(CF_BLOWS.big_end, 1, k), pics: [FirstList, number][] = [];
  for (let f = from; f < go.n; f++) pics.push([back, f]);
  for (let f = 0; f <= CF_BLOWS.big_end.n; f++) pics.push([mirth, f]);
  return { n: pics.length, fps: 30, ...(k ? {} : { room: (i: number) => pics[i][0].room!(pics[i][1]) }), shot: (s, i) => pics[i][0].shot(s, pics[i][1]) };
}
for (const k of DRAFT ? [0] : [0, 1, 2, 3]) { const nm = (n: string): string => (k ? `${n}+${k}` : n); lists[nm('big_end')] = end(CF_BLOWS.big_go, 19, k); lists[nm('big_end_3')] = end(CF_BLOWS.big_go_3, 19, k); }
if (!DRAFT) {
  const SEEN = ['front', 'toward', 'frontL'];
  lists.card_stand = list(CF_MOVES.town_stand, 2, 9, {}, SEEN);
  lists.card_guard = list(CF_MOVES.stand, 2, 9, {}, SEEN);
  lists.card_run = list(CF_MOVES.town_walk, 2, 9, {}, SEEN);
  lists.card_ready = list(CF_BLOWS.ready, 2, 9, {}, SEEN);
}
/** HIS OTHER GUNS: the same pictures, the gun's own colours changed: the Brass Gun green from the sea with white scabs in its grooves, the Siege Gun pale steel with his light in them, the rarest red lacquer and gold. */
const OTHER: Record<string, { body: string[]; groove: string[]; hoop: string[] }> = {
  drowned: { body: ['#10282e', '#1c4442', '#2e6458', '#4e8a72', '#86b494', '#dcf0d0'], groove: ['#54505c', '#807c7c', '#aea898', '#d2ccb4', '#efe8d0', '#ffffff'], hoop: ['#241e26', '#403630', '#62543c', '#8a7a50', '#b8a870', '#e8dca8'] },
  stormbell: { body: ['#343c62', '#566488', '#8094ae', '#aec2d2', '#dceaf0', '#ffffff'], groove: ['#1ca6c4', '#3cdce8', '#5ce8ee', '#8af4f4', '#d8fffa', '#ffffff'], hoop: ['#18225a', '#283c86', '#3f5cb0', '#6484d4', '#98b4f0', '#e0ecff'] },
  redmaw: { body: ['#3a0a2a', '#661426', '#94221f', '#bc3a26', '#e46a40', '#ffc49a'], groove: ['#2a0722', '#480e22', '#6a1820', '#8c2820', '#b03c28', '#e06a40'], hoop: ['#5c2e2a', '#98602a', '#d09a30', '#f2c848', '#ffe88a', '#fffce0'] },
};
const looks = Object.fromEntries(Object.entries(OTHER).map(([n, o]) => [n, Object.fromEntries((['body', 'groove', 'hoop'] as const).flatMap((k) => GUN_TONES[k].map((c, i) => [`${c}ff`, `${o[k][i]}ff`])))]));
export const HERO: FirstHero = { hero: 'cannoneer', tall: 74,
  // (held: he stands, runs, his first shot, his roll, struck, each with its kegs; his other shots lie a side together, and come as he turns; Broadside in three: on the walk, its steps, the shot with its end)
  hot: /^(stand|run|tap1|roll|struck_[fb])(\+\d)?$/,
  cold: (n) => { const m = n.replace(/\+\d$/, ''); return /^big_(go|end)/.test(m) ? 'recoil' : /^big_(walk|lift|plant)/.test(m) ? 'loads' : m.replace(/[_\d].*$/, ''); },
  lists, more: { looks } };
