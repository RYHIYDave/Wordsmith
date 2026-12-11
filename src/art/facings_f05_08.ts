// FLOORS 5 TO 8: each figure seen first on one of them, painted from four sides (a monster) or eight (a boss: the floor's own, and
// the named side bosses with fights of their own), each truly turned (art/facings_turn.ts; the art rulebook's Monsters 9).
// Those already so are not here: floor 6's Unfinished made again and its Foreman (eight, their own bakes), floor 7's giant
// centipede (four, its own bake). Those another chat is redrawing are not here either (the quarry golem, the rubbling, the dust devil).

export const F05_08_SIDES: Readonly<Record<string, 4 | 8>> = {
  // floor 5, the Fleshmancer's: the boss, and the two key-bearers who each keep a key of the gate (fights of their own)
  fleshmancer: 8,
  keyblade: 8,
  keyflame: 8,
  // floor 6, the quarry: the cult's firepot thrower and chanter
  firepot: 4,
  chanter: 4,
  // floor 7, the cliffs: the ledge vulture; the boss, the Carrion Queen
  vulture: 4,
  queen: 8,
  // floor 8, the canyon: the scorpion; the boss, the Cantor
  scorpion: 4,
  cantor: 8,
};
