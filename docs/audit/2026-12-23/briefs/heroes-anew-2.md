# TWO HEROES PAINTED ANEW: THE BRAWLER AND THE TINKERER (your prompt says which)

First read docs/audit/2026-12-23/briefs/hero-anew.md on this same commit, whole: why, the bar (the salt worm), what makes him good in seven points, WHAT STAYS, what
changes, what a finished hero looks like. It was written for the Warrior, the Ranger and the Mage; they are done and in your checkout, off: `--warrioranew=1`, `--rangeranew=1`,
`--mageanew=1`. Look at the Warrior in the running game before you begin: yours must stand beside him as one of the same company, no better, no worse, no copy.
The same rules hold: the same person in the same things; bones, stance, run, every move, every frame's time, where hands and weapon are: TODAY'S EXACTLY in this job (new moves come later);
58 dots or what he measures today; eight true sides, never mirrored; the friend's one-dot cyan edge; nothing pink or gold glows on a hero; found at once in a crowd on a dark floor and on a light one.
The tool: src/art/anew_solid.ts, anew_marched.ts, warrior_anew.ts, tools/warrior_anew_bake.mjs (it also shows how flicker was cured: his light is taken from a held pose, and a dot takes the middle tone of the pictures beside it).

## Steps
1 STILLS as that page asks, in docs/audit/2026-12-23/heroes/: <hero>_anew.png (today above, new below, eight sides, one of each at twelve), <hero>_moves.png (ten moments), <hero>_phone.png (running game, today | new, a dark
  floor in a crowd and a light one). Report "BRAWLER ANEW: STILLS" / "TINKERER ANEW: STILLS". Then GO ON WITHOUT WAITING unless a message has come.
2 ALL OF HIM OR HER: every list, all eight sides, every weapon of his own (unique weapons keep today's shapes, sizes and colours), the select screen's card, the figure on the GEAR page, the copy that floor 18's mirrors make; behind the switch, off.
  Checks like the Warrior's (godot/scripts/check_warrior_anew.gd is the pattern): everything new with the switch on, byte for byte today's with it off. Flicker measured, front and back.
  Film <hero>_anew.mp4, 50 to 70 s, sound, 1266x584, one run a floor: two floors (one dark, one light), every move, a crowd, a boss's first half minute. Report "BRAWLER ANEW: HE FIGHTS" / "TINKERER ANEW: SHE FIGHTS". Then end your turn.
MEMORY AND DISK: no more than today's in either; say the numbers.

## THE BRAWLER. Switch BRAWLER_ANEW, `--brawleranew=1`
Painter today: src/dev/sculpt_classes.ts and sculpt_brawler_looks.ts; moves: src/dev/brawler_moves.ts, brawler_punches.ts, brawler_hits.ts, brawler_fall.ts; into the game: src/art/brawler_art.ts; looks of his weapons in the game: godot/scripts/heroes/brawler_look.gd and brawler*.gd; pictures godot/assets/heroes (14 moves; six weapons of his
own: brass knuckles, butcher's wraps, the fourth globe, the last round, taped knuckles, the winning streak). His words on him: docs/mockups/brawler_looks/README.md: read them all.
WHO, his picks: "7, the Veteran"; "Blind scarred eye"; "I'd like a headband that flows out behind him"; "His hands are tiny compared to his body" (so: big hands, today's size); "Fighter's bounce"; "I don't want anything reused from the original brawler".
TODAY: the best moved of the six and flat as clay: skin in three browns, trousers in grey patches, the head a grey ball with a red band, no face to speak of; ringed in ink.
NEW: AN OLD FIGHTER'S BODY UNDER ONE HARD LIGHT. Skin is his material: warm where the light falls, wine and violet where it turns, a dull shine of sweat on brow, shoulder and forearm; muscle that SLIDES: the back opens in a hook, the flank bunches in a knee; scars paler than the skin, a rib once broken, thick ears, a nose set crooked twice; short iron-grey hair and
stubble; the blind eye milk white under a scar, the other dark and awake. The waistcoat: cracked brown leather, open, dark with sweat between the shoulders. The trousers: heavy grey canvas, full to the knee, folds that swing one frame late, dust at the hem, one patch. Bare feet with heel, arch and toes that grip. Bandages on fists and shins: real strips, wound, frayed, a loose end, brown over the knuckles (no fresh blood).
THE HEADBAND is his flag: red cloth, two long ends that fly behind every move (the game hangs them itself: keep where they hang). The cyan he has today stays where it is and lights the knuckles beneath it.
AT ONE TIMES: big shoulders, big fists, one face with one eye.

## THE TINKERER, HER GOLEM, HER TURRETS. Switch TINKERER_ANEW, `--tinkereranew=1`
Painter today: src/dev/sculpt_tinkerer.ts, tinkerer_moves.ts, tinkerer_hold.ts, tinkerer_hits.ts, tinkerer_fall.ts; the Golem: src/dev/sculpt_golem.ts, golem_moves.ts and the golem_*_fx.ts; into the game: src/art/tinkerer_art.ts; in the game: godot/scripts/heroes/tinkerer*.gd, golem_paint.gd. Your checkout has her as she will be: `--tinkturrets=1` (check the switch's
name in tinkerer_turrets.gd): turrets on a tap, the Golem on a hold, totem, saddle guns, flames. Six wrenches of her own. docs/mockups/classes/HANDBACK.md says what of her the owner has passed.
WHO: a young woman, grown, cocky, gleeful, quick and light: red hair tied up and standing like a flame, goggles, a blue overall, tool belt and straps, a great wrench over her shoulder. She is an engineer, not a doll and not a child: a long neck, a small head, square shoulders, strong forearms.
TODAY: the smallest on the screen; a blue tube with a red tuft; belt and straps a brown scribble; the face two dots.
NEW: EVERYTHING ON HER IS OF USE. Overall of heavy washed-out denim: light worn knees, dark seams, one strap down, sleeves rolled over forearms with a burn and a smear of grease; a leather harness that lies ON the cloth and has buckles; brass and glass in the goggles with a hard glint; rag, pliers, three vials in loops at the CHEST (none at the hips). THE HAIR copper red in big locks, dark inside, edge lit. A sharp
clever face with freckles, dark brows, a grin. THE WRENCH real steel, a jaw one could turn a ship's bolt with, lit along one edge; it has weight on her shoulder.
THE GOLEM: her masterpiece: boiler plate, rivets, one arm a giant's and one small; polished where it rubs, rust in the seams, the cyan furnace in its chest lighting the inside of its ribs and the ground under it; pistons that slide; steam that lifts. It must look as heavy as a house beside her.
THE TURRETS AND THE TOTEM: small brass and iron machines on three legs, each of its own outline at one times, built from the same plates, with recoil that moves the whole thing; their cyan is a pilot flame, not a neon tube. Nothing on them may read as the enemy's.
More pictures are hers than any other's: do her first (STILLS and HER fight), the Golem second, the turrets third; if the turn grows long, push and report after each: "TINKERER ANEW: THE GOLEM", "TINKERER ANEW: THE TURRETS".
