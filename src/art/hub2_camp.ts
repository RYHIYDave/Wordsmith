// ACT 2'S TOWN HUB, THE CAMP INSIDE THE GATE: WHERE EVERYTHING STANDS (the art chat's, 22 Oct 2026). A MOCK-UP: NOTHING
// OF THE GAME IMPORTS THIS FILE; it is behind HUB2 (art/hub2.ts), off.
//
// His word, by 11:30 Pacific, 22 Oct, shown the camp moving (src/dev/preview_hub2.ts camp-film) and asked “Is the camp
// right as the Act 2 hub: the camp, its shops, its people and how it moves?”: “Yes, send to main (Recommended)”.
//
// The camp laid by hand in tiles, as the dev page paints it and as the game's map-maker for the hub may lay it (that is
// the main chat's): the open yard and the streets off it (every other tile houses, painted by the Gate Ward's look,
// art/gateward.ts, with `swept`); the pieces (the Gate Ward's, art/floor11.ts and art/act2_set.ts, and the hub's own,
// art/hub2.ts), each by name and frame where it stands, `anim` the frames a second of those that move; the town's own
// things and its four people (art/town.ts, art/townsfolk.ts, kinds as the game names them) on their tiles; the camp's
// three people (art/hub2_folk.ts) on their logs; where each service's name is written (the stations); where the hero
// starts. `campPlace(false)` is the camp he said yes to; `campPlace(true)`, the rest camp-style, he saw and let go
// (“Just the shops (Recommended)”).

export type Rect = [number, number, number, number]; // x0, y0, x1, y1 (x1, y1 not in it)
/** A piece of the Gate Ward's or the hub's, by name: on the floor, hung on a house front ('left': a front along x; 'right': along y), or on the roofs. */
export interface Laid { name: string; frame: number; x: number; y: number; on?: 'left' | 'right' | 'top'; flat?: boolean; anim?: number }
/** The town's own things (art/town.ts) and its four people, each on its tile; `kind` as the game names them. */
export type TownKind = 'forge' | 'anvil' | 'rack' | 'trough' | 'tentBack' | 'tentTable' | 'rug' | 'runeRing' | 'runeSlab' | 'runeStone' | 'lexicon' | 'stash' | 'brazier' | 'waypoint' | 'armourer' | 'mystic' | 'wordsmith' | 'stranger';
export interface TownLaid { kind: TownKind; x: number; y: number; v?: number }
export interface Place {
  name: string;
  w: number;
  h: number;
  open: Rect;
  streets: Rect[];
  squares: { x: number; y: number; r: number }[];
  dress: Laid[];
  town: TownLaid[];
  /** The services' names, where the game writes them (render.ts NAME_LIFT). */
  labels: [string, number, number, number][];
  hero: [number, number];
  whole: [number, number];
  /** The camp's people (art/hub2_folk.ts), each sat on a log: from in front or behind, mirrored or not. */
  folk?: { who: 'porter' | 'goodwife' | 'baker'; x: number; y: number; view: 'front' | 'back'; flip: boolean }[];
}

export const st = (facing: number, v: number): number => facing * 4 + v;
/** The wordsmith's ring round the tile (x, y): him, his slab before him, six standing stones, the circle in the floor (level.ts TOWN). */
export function ring(x: number, y: number): TownLaid[] {
  const stones: [number, number][] = [[-2, -1], [-1, -2], [1, -2], [-2, 1], [2, -1], [-1, 2]];
  return [
    { kind: 'runeRing', x, y },
    { kind: 'wordsmith', x, y },
    { kind: 'runeSlab', x, y: y + 1 },
    ...stones.map(([dx, dy], i) => ({ kind: 'runeStone' as const, x: x + dx, y: y + dy, v: i % 5 })),
  ];
}
/** The armourer's smithy against a house front along x at row y: the forge, his rack, his trough; him, his anvil. */
export function smithy(x: number, y: number): TownLaid[] {
  return [
    { kind: 'forge', x, y },
    { kind: 'rack', x: x - 3, y },
    { kind: 'trough', x: x + 1, y },
    { kind: 'armourer', x: x - 1, y: y + 1 },
    { kind: 'anvil', x: x - 1, y: y + 2 },
  ];
}
/** The mystic's tent, its back toward -y: its rug, its back, him, his table of wares. */
export function bazaar(x: number, y: number): TownLaid[] {
  return [
    { kind: 'rug', x, y },
    { kind: 'tentBack', x, y: y - 1 },
    { kind: 'mystic', x, y },
    { kind: 'tentTable', x, y: y + 1 },
  ];
}

/**
 * THE CAMP INSIDE THE GATE (his pick, 22 Oct: “The camp yes.  Also some different looks for the shops”): the yard just
 * inside the city's broken gate, 20 tiles by 18, where the survivors of the siege camp: the gatehouse at the end of the
 * short street in from the left (the gate, the way on), the waypoint at its mouth; tents of patched canvas along the
 * back, bedrolls before them; the cooking fire in the middle, logs round it to sit on; THE ARMOURER'S FIELD FORGE ON ITS
 * CART against the back row on the right, his anvil on its stump before it (his pick); THE MYSTIC'S PAINTED CARAVAN on
 * the right, its side let down, he before it and his trestle of wares before him (his pick); the wordsmith's ring at the
 * front on the left, the Lexicon by the gate's street, the stash by a handcart; the stranger in the gatehouse's shadow.
 * A cart barricade across the street off to the right, braziers, crates and sacks of what was saved. `all`: the rest
 * camp-style too, to look at (his words: “I’d like to see all of them in a new style but more than likely we’ll stick
 * to just the vendors for new looks”): the ring of stones prised up out of the street round a column's drum, chalked;
 * the Lexicon on crates; the stash on a handcart; the stranger's barrel of dice.
 */
const STONES: [number, number][] = [[-2, -1], [-1, -2], [1, -2], [-2, 1], [2, -1], [-1, 2]];
/** THE WAY OUT TO FLOOR 11 (the art chat's ways between the floors, 22 Oct 2026; his yes to the ways for 6 to 15 by 14:16,
 * “Yes, paint them (Recommended)”): the street off to the right with its cart barricade HAULED ASIDE, dragged over against
 * the house fronts on the street's far side, the street open on out into the Gate Ward. Where it stands then. */
export const CAMP_BARRICADE_ASIDE = { x: 38.6, y: 25.35 };

/**
 * THE CITY TOWN CLEARED (the Godot version's CITY_TOWN_CLEAR; OFF until his yes to its pictures). His words, 3 Dec 2026, by
 * 21:15: “Also it's kind of hard to get around in the city town.  Just a lot of stuff in the way and you can't get between the
 * guy on the log and the mystic's shop”; by 21:17: “And there's issues with the ceiling and walls which I think got fixed in
 * floor 11 that didn't get fixed in the town.  And the second waypoint is super awkward.” On: the camp's houses toward the eye
 * stand whole, roofs and all, seen through round him, as floor 11's (render/act2_walls.ts wallsThick), not cut down to the
 * ground with their roofs lying flat on it; what stood in his way moved so that every service, the stash, the waypoint and
 * the ways out are reached by lanes two tiles wide at least (CLEAR_MOVES); the way on into the city, drawn as a waypoint, out of
 * the narrow street behind the carts to the yard's open corner by its mouth (CLEAR_ONWARD).
 */
/** `thick`: how far from the yard the houses toward the eye stand whole, tiles (render/act2_walls.ts wallsThick): a house front a
 * tile deep, roof and all, as on the city's floors of rooms and halls; deeper, they hide the yard's near third behind their roofs. */
export const CITY_TOWN_CLEAR = { on: false, thick: 1 };
/**
 * (CITY_TOWN_CLEAR) Where each piece moved stands now: by its name and where it stood (x, y), its new place. THE COOKING FIRE
 * AND ITS THREE LOGS two tiles toward the eye, all together: the porter's log, north of the fire, stood a tile from the mystic's
 * trestle, the one tile between them shut at both ends (his “you can't get between the guy on the log and the mystic's shop”);
 * now three tiles of open ground lie between them.
 */
export const CLEAR_MOVES: { name: string; from: [number, number]; to: [number, number] }[] = [
  { name: 'the cooking fire', from: [25.6, 22.6], to: [25.6, 24.6] },
  { name: 'a log to sit on', from: [25.6, 20.5], to: [25.6, 22.5] },
  { name: 'a log to sit on', from: [23.4, 22.8], to: [23.4, 24.8] },
  { name: 'a log to sit on', from: [27.8, 23.0], to: [27.8, 25.0] },
];
/**
 * (CITY_TOWN_CLEAR) The town's own things moved: by kind and where it stood, its new place. The brazier by the wordsmith's ring,
 * which the fire's west log would stand on now, round to the ring's north, off the way between the gate and the fire; THE STASH
 * from beside the tent at the yard's near edge, where the houses toward the eye standing whole hide it, up into the open.
 */
export const CLEAR_TOWN_MOVES: { kind: TownKind; from: [number, number]; to: [number, number] }[] = [
  { kind: 'brazier', from: [22.6, 25.2], to: [19.6, 24.6] },
  { kind: 'stash', from: [29, 29], to: [30, 27] },
];
/** (CITY_TOWN_CLEAR) The services' names moved with them: by the name, its new place. */
export const CLEAR_LABEL_MOVES: Record<string, [number, number]> = { STASH: [30.5, 27.5] };
/** (CITY_TOWN_CLEAR) The camp's three people moved with their logs: by who, their new place. */
export const CLEAR_FOLK_MOVES: Partial<Record<'porter' | 'goodwife' | 'baker', [number, number]>> = {
  porter: [25.6, 22.55],
  goodwife: [23.45, 24.8],
  baker: [27.75, 25.0],
};
/**
 * (CITY_TOWN_CLEAR) THE WAY ON INTO THE CITY (drawn as a waypoint, the dais and its motes: his “second waypoint”): it lay four tiles
 * down the narrow street off to the right, past the cart barricade hauled against the houses, under the houses toward the eye; now
 * in the yard's open corner by the street's mouth, on the yard's own ground clear of the houses toward the eye (which, standing
 * whole, hid the mouth itself), in sight from the fire.
 */
export const CLEAR_ONWARD = { x: 33.5, y: 23.0 };
export function campPlace(all: boolean, wayOut = false): Place {
  const pl = campPlaceAsLaid(all, wayOut);
  if (!CITY_TOWN_CLEAR.on || all) return pl;
  const near = (a: [number, number], x: number, y: number): boolean => Math.abs(a[0] - x) < 0.01 && Math.abs(a[1] - y) < 0.01;
  return {
    ...pl,
    dress: pl.dress.map((l) => {
      const m = CLEAR_MOVES.find((q) => q.name === l.name && near(q.from, l.x, l.y));
      return m ? { ...l, x: m.to[0], y: m.to[1] } : l;
    }),
    // (the Lexicon not in it: its shelf opens from the stash, the Godot version's LEXICON_IN_STASH; its tile, which still stopped
    // him where nothing is drawn, floor to walk)
    town: pl.town.filter((t) => t.kind !== 'lexicon').map((t) => {
      const m = CLEAR_TOWN_MOVES.find((q) => q.kind === t.kind && near(q.from, t.x, t.y));
      return m ? { ...t, x: m.to[0], y: m.to[1] } : t;
    }),
    labels: pl.labels.filter((l) => l[0] !== 'LEXICON').map((l): [string, number, number, number] => {
      const to = CLEAR_LABEL_MOVES[l[0]];
      return to ? [l[0], to[0], to[1], l[3]] : l;
    }),
    folk: pl.folk?.map((f) => {
      const to = CLEAR_FOLK_MOVES[f.who];
      return to ? { ...f, x: to[0], y: to[1] } : f;
    }),
  };
}

/** The camp as the art chat laid it (campPlace, CITY_TOWN_CLEAR off). */
function campPlaceAsLaid(all: boolean, wayOut: boolean): Place {
  const R: [number, number] = [21, 28];
  return {
    name: 'Vellum',
    w: 56,
    h: 56,
    open: [16, 14, 36, 32],
    streets: [
      [11, 21, 16, 24], // in from the broken gate
      [36, 25, 50, 28], // a street off to the right, barricaded
      [22, 32, 25, 46], // a street toward the eye
    ],
    squares: [],
    dress: [
      { name: 'the city gate, held', frame: 1, x: 11.4, y: 22.5 },
      // the tents along the back, their bedrolls; one on the left, one at the front with its back to the eye
      { name: 'a tent', frame: 0 * 4 + 0, x: 18.4, y: 15.4 },
      { name: 'a tent', frame: 1 * 4 + 0, x: 22.4, y: 15.4 },
      { name: 'a tent', frame: 2 * 4 + 1, x: 17.2, y: 25.0 },
      { name: 'a tent', frame: 3 * 4 + 2, x: 26.0, y: 30.8 },
      { name: 'a bedroll', frame: 0 * 2 + 0, x: 18.3, y: 17.9 },
      { name: 'a bedroll', frame: 2 * 2 + 0, x: 22.6, y: 18.0 },
      // the cooking fire, the logs round it
      { name: 'the cooking fire', frame: 0, x: 25.6, y: 22.6, anim: 8 },
      { name: 'a log to sit on', frame: 0, x: 25.6, y: 20.5 },
      { name: 'a log to sit on', frame: 1, x: 23.4, y: 22.8 },
      { name: 'a log to sit on', frame: 1, x: 27.8, y: 23.0 },
      // THE ARMOURER'S FIELD FORGE, his anvil before it; THE MYSTIC'S CARAVAN, his trestle before him
      { name: "the armourer's field forge", frame: 1, x: 31.6, y: 15.3, anim: 8 },
      { name: "the armourer's anvil, on its stump", frame: 0, x: 32.05, y: 17.4 },
      { name: "the mystic's caravan", frame: 0, x: 26.4, y: 15.7 },
      { name: "the mystic's trestle", frame: 1, x: 26.4, y: 18.6 },
      { name: 'a tent', frame: 1 * 4 + 3, x: 33.8, y: 21.0 },
      // what was saved: crates, a barrel, sacks, hay; the handcart; the barricade across the street off to the right
      { name: 'crates', frame: 0, x: 31.6, y: 30.9 },
      { name: 'barrel', frame: 0, x: 30.4, y: 31.2 },
      { name: 'sacks of grain', frame: 0, x: 23.6, y: 15.8 },
      { name: 'hay bales', frame: 0, x: 34.9, y: 29.6 },
      { name: 'handcart', frame: 0, x: 33.0, y: 30.6 },
      wayOut ? { name: 'the cart barricade', frame: 0, ...CAMP_BARRICADE_ASIDE } : { name: 'the cart barricade', frame: 0, x: 36.4, y: 26.4 },
      { name: 'crates', frame: 0, x: 35.2, y: 24.4 },
      { name: 'street lamp', frame: 0, x: 16.6, y: 20.6, anim: 3 },
      { name: 'street lamp', frame: 1, x: 18.6, y: 31.4, anim: 3 },
      // on the fronts: washing strung out, lanterns, bunting
      { name: 'washing on a line', frame: 0, x: 20.4, y: 14, on: 'left' },
      { name: 'paper lanterns', frame: 0, x: 22.0, y: 14, on: 'left' },
      { name: 'wall lantern', frame: 0, x: 29.4, y: 14, on: 'left' },
      { name: 'festival bunting', frame: 0, x: 34.8, y: 14, on: 'left' },
      { name: 'wall lantern', frame: 1, x: 16, y: 19.2, on: 'right' },
      { name: 'washing on a line', frame: 0, x: 16, y: 29.6, on: 'right' },
      { name: 'paper lanterns', frame: 0, x: 14.4, y: 21, on: 'left' },
      // the roofs
      { name: 'chimney', frame: 0, x: 23.6, y: 11.2, on: 'top' },
      { name: 'chimney', frame: 1, x: 12.6, y: 27.4, on: 'top' },
      // THE REST CAMP-STYLE, to look at
      ...(all
        ? [
            { name: "the wordsmith's chalk ring", frame: 0, x: R[0] + 0.5, y: R[1] + 0.5, flat: true },
            { name: "the wordsmith's drum", frame: 0, x: R[0] + 0.5, y: R[1] + 1.5 },
            ...STONES.map(([dx, dy], i) => ({ name: "the wordsmith's stone, propped", frame: i % 5, x: R[0] + dx + 0.5, y: R[1] + dy + 0.5 })),
            { name: 'the Lexicon, on its crates', frame: 0, x: 19.5, y: 20.5 },
            { name: 'the stash, on its cart', frame: 0, x: 29.5, y: 29.5 },
            { name: "the stranger's barrel", frame: 0, x: 16.6, y: 20.5 },
          ]
        : []),
    ],
    town: [
      { kind: 'waypoint', x: 17.0, y: 22.0 },
      { kind: 'armourer', x: 31.6, y: 16.0 },
      { kind: 'mystic', x: 25.9, y: 17.1 },
      ...(all ? [{ kind: 'wordsmith' as const, x: R[0], y: R[1] }] : [...ring(R[0], R[1]), { kind: 'lexicon' as const, x: 19, y: 20 }, { kind: 'stash' as const, x: 29, y: 29 }]),
      { kind: 'stranger', x: 16, y: 19 },
      { kind: 'brazier', x: 22.6, y: 25.2 },
      { kind: 'brazier', x: 29.4, y: 19.4 },
      { kind: 'brazier', x: 34, y: 27 },
    ],
    labels: [
      ['GATE', 11.9, 22.5, 150],
      ['ARMOURER', 32.1, 16.5, 50],
      ['MYSTIC', 26.4, 18.6, 96],
      ['WORDSMITH', 21.5, 28.5, 44],
      ['LEXICON', 19.5, 20.5, all ? 50 : 40],
      ['STASH', 29.5, 29.5, all ? 34 : 26],
      ['STRANGER', 16.5, 19.5, 40],
    ],
    hero: [25.4, 25.6],
    whole: [23.8, 22.4],
    folk: [
      { who: 'porter', x: 25.6, y: 20.55, view: 'front', flip: true },
      { who: 'goodwife', x: 23.45, y: 22.8, view: 'front', flip: false },
      { who: 'baker', x: 27.75, y: 23.0, view: 'back', flip: true },
    ],
  };
}

