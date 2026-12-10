// THE GODOT PORT: the switches the game puts on as it starts (src/main.ts, at the foot: "A SWITCH PUT ON HERE IS PUT ON IN THE
// FLOORS' MONSTERS' BAKE TOO"), put on here the same way, so that what the export tools make is the game as it is played: the
// new enemy moves; the first five floors' new looks (floor 1 THE KING'S TOMB, the town THE CASTLE'S HALL, ...); the High City.
// Each tools/godot_*.ts calls this before it makes a Game or paints a picture.
import { ENEMY_MOVES, useEnemyMoves } from '../src/game/enemy_moves';
import { FLOOR_LOOKS, useFloorLooks } from '../src/game/floor_looks';
import { ALL_OF_IT, useAllOfIt } from '../src/game/all_of_it';
import { LEVELS2 } from '../src/game/levels2';
import { LONGER } from '../src/game/longer_floors';
import { CELL_ROW } from '../src/game/cell_row_way';
import { OPEN_ROOMS } from '../src/game/open_rooms';
import { CORNER_WALLS } from '../src/render/walls';
// (his three new words' own colours and runes: below)
import { GLYPH, WORD_COLOR, WORD_GLOW } from '../src/art/icons';
import { WORD_HUE } from '../src/render/fx';
import { W10_GLYPH, W10_RAMP, W10_WORDS, WORDS10_LOOK } from '../src/render/words10';
import { W7_GLYPH, W7_RAMP, W7_WORDS, WORDS7_LOOK } from '../src/render/words7';

export function gameSwitches(): void {
  useEnemyMoves(ENEMY_MOVES.on);
  useFloorLooks(FLOOR_LOOKS.on);
  useAllOfIt(ALL_OF_IT.on);
  // (THE FIVE WEAKEST FLOORS REMADE, game/levels2.ts: WS_LEVELS2=1, the remade floors laid)
  if (typeof process !== 'undefined' && process.env.WS_LEVELS2 === '1') LEVELS2.on = true;
  // (FLOORS 7, 8 AND 10 LONGER, game/longer_floors.ts: WS_LONGER=7,8,10, those floors laid longer; their remade floors' with them.
  // FLOORS 3 AND 5 LONGER: WS_LONGER=3,5, the Prison's two, which are not remade floors: LEVELS2 as it is for them)
  if (typeof process !== 'undefined' && process.env.WS_LONGER) {
    const ns = process.env.WS_LONGER.split(',').map(Number);
    for (const n of ns) LONGER.floors[n] = true;
    // (FLOOR 4 LONGER, WITH THE DIGGERS' BREACH: WS_LONGER=4, not a remade floor either)
    // (FLOOR 6 LONGER, THE BIGGER QUARRY: WS_LONGER=6, not a remade floor either)
    if (ns.some((n) => n !== 3 && n !== 4 && n !== 5 && n !== 6)) LEVELS2.on = true;
  }
  // (THE PRISON'S FLOORS OPENED UP, game/open_rooms.ts: WS_OPEN_ROOMS=1, floors 1, 3, 4 and 5 laid with bigger rooms and fewer
  // hallways; with WS_LEVELS2=1 for floor 1 and WS_LONGER=3,4,5 for the others, as the Godot game lays them)
  if (typeof process !== 'undefined' && process.env.WS_OPEN_ROOMS === '1') OPEN_ROOMS.on = true;
  // (FLOOR 2 LONGER, WITH THE CELL ROW, game/cell_row_way.ts: WS_CELL_ROW=1, floor 2 laid bigger with its row)
  if (typeof process !== 'undefined' && process.env.WS_CELL_ROW === '1') CELL_ROW.on = true;
  // (THE WALLS ACROSS A ROOM'S CUT CORNERS in the floor's own carved stone, render/walls.ts: WS_CORNER_WALLS=1, for their pictures)
  if (typeof process !== 'undefined' && process.env.WS_CORNER_WALLS === '1') CORNER_WALLS.on = true;
  // LASTING'S, FLEETING'S AND VAST'S OWN COLOURS AND RUNES, the art chat's (render/words10.ts W10_RAMP, W10_GLYPH), in place of
  // the placeholders in art/icons.ts and render/fx.ts, as the game puts them as it starts (src/main.ts: `useWordArt(art.icons,
  // W10_RAMP, W10_GLYPH, W10_WORDS)` and WORD_HUE). useWordArt's own lines, less its painting of the stones: each tool's
  // makeIconArt paints them afterwards, from these. THE SEVEN LAST WORDS' (render/words7.ts W7_RAMP, W7_GLYPH), which main.ts
  // puts the same way, first, as it does.
  if (WORDS7_LOOK.on) {
    for (const w of W7_WORDS) {
      WORD_COLOR[w] = W7_RAMP[w][3];
      WORD_GLOW[w] = W7_RAMP[w][4];
      GLYPH[w] = W7_GLYPH[w];
      WORD_HUE[w] = W7_RAMP[w][3];
    }
  }
  if (WORDS10_LOOK.on) {
    for (const w of W10_WORDS) {
      WORD_COLOR[w] = W10_RAMP[w][3];
      WORD_GLOW[w] = W10_RAMP[w][4];
      GLYPH[w] = W10_GLYPH[w];
      WORD_HUE[w] = W10_RAMP[w][3];
    }
  }
}
