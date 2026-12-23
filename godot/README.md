# Wordsmith in Godot (branch `godot/port`)

The game being rebuilt in Godot 4.7 as a real app, alongside the TypeScript game on `main`. Nothing here touches
`main` or the published game: this branch is its own, as CLAUDE.md asks of every chat but the main one.

Asked for 14 Nov 2026, the owner's words: “id like to try and make wordsmith with godot.  can you work on porting some
things in parallel with my regular build?” and “we dont need to keep anything under 30MB” (read as: files no longer go
through chat, so the art and sounds go into the project whole).

## What is in it (the first slice)

- **Floor 1 of the Crypt**, laid out by the game's own map-maker (`game/level.ts makeDungeon`, seed 1) and painted in
  its own stone: the floor's flagstones, the wall faces (every wall standing, as on floors 1 to 5), the shadow of a wall
  on the floor at its foot, and the walls between the eye and the hero fading round him.
- **The Warrior**, from the released game's baked pictures, in all eight painted facings: standing, running, his two
  swings. He moves at the game's speed (4.6 tiles a second) and slides along walls as the game has him do.
- **Sound**: his steps on stone, his swing, and floor 1's background (its loop and its drips), from `assets/sound`.
- An approximation of the dungeon's dark round the edges of the screen (not yet the game's own lighting).
- **Floor 1's monsters** (added at his "Yes, monsters next", 14 Nov 2026): the 66 the game itself spawns on this floor
  (28 skeletons, 23 bats, 11 bone archers, a marksman, two troll guardians in the lairs, the Warden in his hall), each
  where the game puts it, with its life, damage (the first floor's halving in it) and speed, in its baked pictures with
  their named lists (`assets/monsters/lists.json`). They sleep until they see him within 9 tiles, wake their pack, come
  down the flow field, wind up and strike or shoot (arrows fly and hit), recover, flash when struck, show their life for
  4 s, fall and lie 30 s. Their voices, blows and deaths sound.
- **The Warrior's Strike** as he starts: the blow lands a third of a second in, on the one monster in front within 1.7
  tiles, 8 to 12.5; every 0.92 s, the second swing of the combo if pressed again soon enough, a step forward each. His
  life (102, 0.6 a second back) over his head in a fight; fallen, he is back where he came in.

- **The Warrior's other two attacks** (at his pick, "Warrior's other moves", 14 Nov 2026; defs.ts SKILLS, talents.ts):
  the WHIRLWIND, the right button held, and his swipe, the LUNGE, Space.
  - The WHIRLWIND: he spins for as long as it is held, 2.4 s at most, cutting all round him every 0.3 s (x0.55, 2 tiles),
    walking at 90% and through enemies; ready again after 3.5 s, less after a short spin (defs.ts SKILLS.whirlwind, game.ts
    updateChannel). At first this was the game's starting WHIRL, one overhead slam all round him (x1.4, every 3 s), as the
    game shows it; told “It doesn’t do the whirl”, and that in the game the spin is the greatsword's talent (gswhirlwind:
    "Whirl becomes WHIRLWIND"), his pick, 14 Nov 2026: "Give him the Whirlwind spin".
  - The LUNGE: flung up to 6 tiles toward the pointer, not to be harmed in the air, through monsters and the Lockdown's
    bars, a blow 1.6 round where he lands, ready again after 4 s.
  In the game Whirl opens at level 2 and the Lunge at 5: here all three are open, to try them.
- **Loot, levels and the first word** (at his pick, "Words and loot", 14 Nov 2026; `scripts/loot.gd`, `inventory.gd`):
  what falls as the game's dropLoot has it (gold, life orbs, gear: a leader's, a guardian's and the Warden's more and
  better), every piece one the game itself rolled (`tools/godot_loot.ts`: its own rollGear, its pictures, its names and
  properties); gold and orbs flying to him, gear taken by walking over it, worn at once where a slot is empty; his
  stats from his gear as the game's derive makes them; three flasks (Q), one back every 18 kills; experience and levels
  by the game's curve, each +12 life and +5 to Str, Dex or Int, his pick. THE GEAR SCREEN (I or Tab): his ten slots, the
  bag of 24, his stats, a piece's card, and the Power word put in Strike's front slot (+33% and bigger, half splashing)
  or behind it from level 4, or burned into a worn piece (the game's own outcome for that piece). In the game no word
  falls on floor 1: the fallen wordsmith's Master Rune-stone is carried to the wordsmith in town, who gives Power
  (the town, below).
- **The town, where a new game begins** (at his pick, "The town", 14 Nov 2026; `scripts/town.gd`, `tools/godot_town.ts`:
  game/level.ts makeTown and Game.enterTown, painted by the game's own art/town.ts, ring3.ts, props.ts, town_ways.ts).
  The walled square in the vault's stone with its braziers, pillars, barrels and urn; the smithy and the ARMOURER at his
  forge; the bazaar and the MYSTIC at her table; the WORDSMITH in his ring of six standing stones; the STRANGER in the
  dark corner; the Lexicon, the stash, the stairs down and the shaft's head. Its people from the released game's baked
  pictures, each at his work and what he does in turn (the anvil, the crystal, the rune, the coin heard as they do it),
  turned to the hero when he comes up to them. THE FIRST QUEST as the game has it: E by the wordsmith, and he asks for
  the Master Rune-stone; the stairs down to floor 1 (in at its gate, its stairs up drawn in the arch); the fallen
  wordsmith searched for the stone; floor 1's gate back up; E by the wordsmith, and the stone is laid in his slab and the
  ring lights (its runes catching, the light running round the circle stone by stone, all flaring, 4.7 s), and he gives
  the word POWER, the gear screen opening on it. The guide's prompts in the game's own words (MOVE, the WORDSMITH, the
  STAIRS, Someone fell here, You carry the stone, Bring it, Put POWER on STRIKE, then what it does). THE VENDORS: E by
  the armourer or the mystic, their shelves as the game rolled them on a new Warrior's first day (Game.rollShop, kept in
  `items.json` `shops`; with `loot.gd` VENDOR_REFRESH on, stocked anew for him as he comes into town after a new level: "The
  vendors' new stock", below), each piece at its price (itemValue), bought into the bag; a piece in the bag sold for a quarter of its worth. Coming into town fills his
  life and flasks; floor 1 is laid again, its monsters fresh, each time it is come into.
- **The new looks** (his words, 14 Nov 2026: “And what you’re building is all old looks for the town and level 1”): floor 1
  as THE KING'S TOMB (the roots breaking in: daylight shafts, tombs, torches, the stairs up in its stone) and the town as
  THE CASTLE'S HALL (its roof, sun through the windows, ivy, pots, the owl, the barred gate), as the game puts them on
  as it starts (game/floor_looks.ts). Recorded from the game's own renderer (`scripts/look.gd` lays them out), the dark
  and its lights included. My first versions of both were the old looks: the export tools had not put the game's
  startup switches on.
- **Doors and the Warden's gate** (`scripts/doors.gd`; game/doors.ts, game.ts updateDoors, dropGate, raiseGate, bossIntro):
  floor 1's nine doors where the game's map-maker lays them (every guardian's lair, and some of the other rooms), each
  swinging open for him alone as he comes within 2.6 tiles, and staying open. Until it does, nothing passes it, nothing is
  seen or shot through it, and what is in its room is out of his reach (his words, 7 Oct 2026, in game/doors.ts: "I don’t want
  monsters to open doors"). Walked at the stone beside a door, he is eased into line with it, as the game does. THE WARDEN'S
  GATE stands up until he is 2.2 tiles into the hall with the Warden alive; then it crashes down behind him and stays down
  until the Warden is dead. Until then the Warden waits at the back of his hall, looking at him, and a blow on him only says
  "Not yet"; as the gate falls he says one of his lines ("None leave my halls."), his name comes up across the screen, and
  he fights. Their pictures as they open are the game's own, step by step (tools/godot_looks.ts). Fallen, the hero is set
  back where he came in and the gate goes up again behind him (in the game a fallen hero wakes in town).
- **The game's own letters and screen** (`scripts/pixel_font.gd`, `scripts/hud.gd`; engine/font.ts, ui/hud.ts, ui/cards.ts):
  every word on the playing screen in the game's two pixel fonts (`tools/godot_font.ts`: each letter as the game's screen
  draws it), and the HUD laid out as the game lays it, in its colours and pictures (`tools/godot_hud.ts`): the life globe,
  the flask with the level over it, the Lunge's button, the two attacks written out on their plates with their word sockets
  and keys ("[+] STRIKE", "POWER STRIKE"), the experience line, LEVEL UP and what E does as buttons, the place's name ("Prison
  Level 1", "Town"), the gold, the INVENTORY button (pink while a word waits), the rune-stone while it is carried, the
  Warden's bar, the guide's prompt in its panel, what has just happened, the Warden's line on its slip and his name across
  the screen, and the names of gear lying about. (LEVEL UP says (I) here: the level's choice is made on the gear screen.)
- **Chests, barrels and urns** (`scripts/props.gd`; game.ts breakProps, updateProps): in the King's Tomb the king's coffers,
  and the funeral urns, squat urns, skull jars and bone boxes (art/floor1.ts). A coffer opens as he comes up to it: a piece
  of gear and 10 to 20 gold laid before it (in a treasure vault a better piece, perhaps two, and twice the gold). An urn or
  box breaks under the Strike, each cut of the Whirlwind and the Lunge's landing: its own broken leavings on the floor, and
  sometimes gold, a life orb or a piece of gear. Their pictures open and broken are the game's own.
- **The music** (`scripts/music.gd`, game/level_music.ts and engine/audio.ts levelMusic): the town's walk, and floor 1's
  walk and fight, his songs from the sound chat's tenth batch, each looping where the game loops it. Coming into a place,
  its walk fades up; when something awake is within 10 tiles of him, the fight comes in at once from its first big hit and
  the walk fades out under it; 4 s after the last of them has fallen or lost him, the fight fades out and the walk comes back
  where it had got to. Never a fight in town. (Floors 2 to 5's are in too, for when they come.)
- **The stairs down, and floor 2** (14 Nov 2026, after "K now what?"): as the Warden falls, the floor of his hall breaks
  open (the art chat's film of it, frame for frame, the screen kicked and the blow heard at each jolt; `scripts/stairs.gd`,
  game.ts openStair), clear of where he fell; once open, its top step takes him down to FLOOR 2, THE HEADSMAN'S YARD:
  - its own look, THE PRISON'S GROUNDS AT NIGHT, recorded from the game's renderer as floor 1's is (render/grounds.ts,
    render/yard.ts): courtyards of cobbles under the night sky, cell blocks with lit windows, the outer wall and its torches,
    the gaoler's house where he comes in (darker indoors), the night sky and the tower over a courtyard's far walls while he
    is in it, and the Headsman's yard outdoors with its scaffold, gallows, bell and gibbet;
  - its 188 monsters, among them the CULTISTS' fire sigil (a burning ring under him that erupts and burns on), the SHADES'
    rime that slows him, and the HEADSMAN made new (`scripts/headsman.gd`, game/bosses.ts): his prowl, the lunge, the dashes,
    the flurry of three cuts, the blade wheel, the vault whose spot is marked before it comes down, his calls;
  - its traps (`scripts/traps.gd`): spike floors on their beat, dart walls with their plates;
  - its SEALED DOOR on the treasure vault, opened only by a Strike carrying POWER;
  - its WAYPOINT, which wakes as he comes near and warps him to town in its column of light, and the town's, which takes him
    back down (`scripts/waypoint.gd`);
  - the floors' names across the screen as he comes in ("The Headsman's Yard", "Prison Level 2" under it).
  The walls between the eye and the hero now fade by the game's own rule (render.ts wallVeil).
- **Floors 3, 4 and 5, and the way any floor is brought over** (the cloud chat, on branch `claude/sharp-lamport-ey7q0l`,
  14 and 15 Nov 2026; his words to it, 14 Nov, 22:40: “Help migrate wordsmith to godot”). The Prison's five floors now
  run on from one another: the town's stairs to floor 1, its stairwell to floor 2, its stairwell to floor 3, floor 3's door
  out the back of the Chained One's hall to floor 4, floor 4's cave to floor 5, floor 5's cage up to the town.
  - THE RECORDER (`tools/godot_record.mjs`, `tools/godot_rec/page.js`): a floor's look is taken from the game itself. The
    game runs in a headless browser, as its playtests run it, and its own renderer is given a canvas that writes down
    what it is asked to draw: the ground's pictures in the renderer's order, what stands with its depth, the walls that
    fade, the holes in the dark and the glows; 120 frames make the runs of pictures (a flame, a candle-lit wall); then
    the floor's STATES are taken as what differs from it (each door and gate from shut to open, each chest open, each
    barrel and urn broken, the way on opening frame by frame, the waypoint's warp), and WHAT IS SEEN WHEN (the tile each
    thing waits on to have been seen). No copy of the renderer's rules is kept, so one command brings any floor's look:
    `node tools/godot_record.mjs 3`. It checks that the level it drew is the level the Godot side has laid out.
  - FLOOR 3, THE CHAINED ONE'S PIT (the black iron prison), FLOOR 4, THE OSSUARY (the buried chapel of bones) and FLOOR 5,
    THE FLESHMANCER'S LAIR (the mine that becomes his temple): each laid out by the game's map-maker, in its own look,
    with its doors and gates, chests, barrels and urns, its traps (`scripts/traps.gd` on a recorded look), its waypoint
    (`scripts/waypoint.gd`: to town and back), its fallen wordsmith (full flasks and a word), its loot rolled by the game
    for that floor (`tools/godot_loot.ts`), its monsters where the game puts them, and its way on (`scripts/ways.gd`,
    game/ways.ts: the door that swings open, the wall that crumbles from the cave's mouth, the cage that comes down the
    shaft, each when the boss falls, each its own film).
  - WHAT HE HAS SEEN (`scripts/sight.gd`, game.ts updateVision): on every floor only what he has seen is drawn, a room
    at a time as he comes to it, and a monster only while it is in sight. Floors 1 and 2 too.
  - LEDGES, STAIRS AND SLANTING WALLS (`scripts/floor_map.gd`, game/height.ts and game/cut.ts): raised and sunken floor
    stands as high as it is, he and the monsters are drawn at its height and climb by its stairs; a ledge holds a body as
    a wall does; a tile cut corner to corner is stood on in its floor half and slid along.
  - THE THREE BOSSES, each by the game's own rules as it starts (game/bosses.ts), each a script of its own beside the
    Headsman's (`monster.gd` BOSS_AI):
    THE CHAINED ONE (`scripts/chained.gd`): his gait; the LASH (two swings, then the crack along its lane); the WHIRL (he
    spins after the hero, his chains striking, then the ring); the HOOK (flung, the hero caught, held and dragged to his
    feet, then the hammer); the BALL heaved onto its circle; his chains breaking at two thirds and one third of his life
    (he is quicker each time, and is drawn without them); his lines.
    THE OSSUARY AMALGAMATION (`scripts/amalgam.gd`): its crawl; the FAN of twelve arms; the RAIN of skulls that come down
    as bone mites; the ARMS up through the floor; DEVOUR (the hero dragged to its maw, then the bite; a bone beast dragged
    in is eaten); a bone beast burst out at each fifth of its life lost; its mites and beasts; its lines.
    THE FLESHMANCER (`scripts/fleshmancer.gd`) and the MINI FLESHMANCERS (`scripts/minifm.gd`): his glide; two fans of bone
    SHARDS; five RINGS OF HANDS; the whipping stream of FIRE and the lanes it leaves burning; the dead RAISED from his bone
    heaps; his going under the floor and coming up elsewhere (nothing reaches him between); the minis' fire and the dead
    they call up out of cult bodies; their lines. He is brought over AS HE IS FROM HIS REDO (`design/fleshmancer-redo`, his
    yes of 14 Nov 2026, merged into this branch ahead of the main chat's bringing it in): his fire as flames, his ritual
    circle burning under him and lighting him in his dark hall, his power rising off him, and his death (his light
    bursting out, the floor cracking, twelve hands of his dead dragging him under, a pillar of his fire); and once he is
    dead nothing of his harms.
  - THE STOKER (`scripts/stoker.gd`; game/act1_rules/stoker.ts), floor 3's furnace keeper, in his arena at the end of a
    short hall: his slow gait; his shovel of seven COALS thrown where the hero stood (each spot marked, each fire burning
    on); his FIRE RAKE dragged round before him (a sheet of fire springs up behind the blade); below a third of his life
    his FURNACE'S BURST, a ring of fire rolling out with three gaps to stand in; his death's blast; and the forge crank's
    GEAR left lying where his death leaves it, taken by walking to it.
  - THE TWO KEYBEARERS (`scripts/keybearers.gd`; game/act1_rules/keybearers.ts), who carry floor 5's temple door's keys:
    THE KNIFE (his stab, his thrown knife, his leap) and THE FLAME (his fan of three balls of fire, his great sigil under
    the hero, his ring of fire burst out from him, its reach marked while he gathers it). Each drops his key as he falls:
    it rings on the floor and is taken by walking onto it.
  - THE MONSTERS' OWN MOVES OF FLOORS 3 TO 5 (`scripts/monster.gd`, `monster_moves.gd`; game/defs.ts MONSTER_MOVES,
    game/action_f3.ts, action_f4.ts): the green troll's RAMPAGE (two swings and a leaping slam, its ring marked first) and
    BULL RUSH; the Boneward's thrust, its spear thrown (it lies where it comes down; it fights with its shield, goes for
    its spear and stoops for it) and its SHIELD WALL (a blow from before it glances off); the high priest's fire bolt and
    his censer's burning smoke; the dagger cultist's FRENZY of four stabs.
  - THE GATES (`scripts/doors.gd`, `temple.gd`, `furnace.gd`): on each of these floors a GATE WITH A LEVER bars the main
    path until its lever, in a nook nearby, is walked up to; a ROOM THAT LOCKS drops its gates with him inside and raises
    them when its pack is dead (floors 4 and 5); floor 5's TEMPLE DOOR is barred by two chains until he holds both keys
    (the keys shown top left), then the chains fall and its leaves swing open; floor 3's FURNACE keeps fire in the Chained
    One's gateway until the forge crank is turned with its gear (the Stoker's), when the furnace and the fire go out.
    Until these were in, none of the three bosses could be walked to.
  - THE WAY MONSTERS FIND HIM (`scripts/monsters.gd`; game/nav.ts flowField): a step to a side counts 10 and to a corner
    14, as in the game (it had counted them alike, and they came by odd ways).
  - THE GAME'S OWN PICTURES OF WHAT THE MOVES MARK AND THROW UP (`tools/godot_fx.ts` makes `assets/fx`; `scripts/perils.gd`
    plays it). What a move lays on the floor and throws up is painted in the game by a painter of its own, a frame at a
    time. The tool runs those same painters and keeps what they paint as FILMS: frames in the layers the game lays them
    in (on the floor under the figures; just behind and just before a figure at its middle; over everything). So these
    are the game's pictures, not drawings like them: the red circle and the charge lane; the marksman's line of aim; the
    archer's arrow rain; the Warden's Lockdown (the bars' shadows, the bars crashing down, standing and rising away, a
    tile of a row at a time); the cultist's fire sigil and the Shade's rime; the troll's slam ring; the priest's smoke; the
    Boneward's spear; the Chained One's rings, crack, hook, ball and chains; the Amalgamation's rings, skull rain and
    arms; the Stoker's coals, rake fire, furnace ring, blast and gear; the keybearers' knife, balls of fire, ring of fire,
    great sigil and key; the Fleshmancer's pit, rising, bone heaps, the hands of his dead and his death. Each kind of
    monster's films are on sheets of their own, and a floor fetches only those of the kinds on it as it begins.
    Three of the Fleshmancer's cannot be films, since he aims them any way he likes: his SHARDS, the CRACKS OF HIS RINGS
    and his FIRE (his redo's flames; a mini fleshmancer's too). For these the game's painters themselves are brought over
    (`scripts/fm_paint.gd`: art/fleshmancer_action_fx.ts paintShards, paintRingCracks and paintFire, line for line, with
    the game's own noise) and paint each frame of the mark's clock as the game does, thirty a second. Held against the
    game's painters, over five thousand pictures of whole moves, not one pixel differs. A frame of his fire takes 10 to 18
    thousandths of a second to paint, so the pictures are painted a few frames ahead on the engine's worker threads and
    the screen never waits for one (`FmPaint.threads`; without threads, fifteen a second on the spot).
  - THE MOVES' LIGHTS IN THE DARK (`scripts/look.gd` spot; the game's `c.spot`): what shines cuts its light in the place's
    dark as it goes: the Fleshmancer's circle, his fire and his death, the hands of his dead, the keybearers' knife, balls
    and ring of fire, a key lying, the Stoker's coals in the air and his gear lying.
- **THE WORDS: wordsmithing** (the cloud chat, 15 Nov 2026, at his pick that day, asked what to build next: “The words
  (Recommended)”). The seven words a Warrior can come by on floors 1 to 5 (the prison's six, Power, Poison, Frost, Flame,
  Lightning and Swift, and Heavy, the armourer's reward), in front of and behind each of his three moves.
  - WHAT A MOVE BECOMES WITH ITS WORDS (`scripts/words.gd`; game/words.ts resolveSkill; its tables taken from the game by
    `tools/godot_words.ts`): held against the game's own on 1671 loadouts, every number, name and line of text the same.
    The slots open as the game opens them (`scripts/loadout.gd`): none until the wordsmith's ring is lit, one in front at
    once, one behind from level 4, the seconds at 20 and 30 (`words.gd` SLOTS_LATER, his pick of 2 Dec 2026; before, at 15
    and 20); one damage word a side.
  - WHAT THEY DO IN THE FIGHT (`scripts/hero.gd` hit_monster, `monster.gd`, `monsters.gd`, `wakes.gd`; game.ts strike,
    hitMonster, landed, wake, updateZones): Power's harder, bigger blow and its splash, and behind, might that builds;
    Flame's explosion and burning; Frost's burst, its chill and a second hit's freeze; Lightning jumping on from enemy to
    enemy; Poison's doses; Swift's quicker blows and shorter waits, and behind, speed; Heavy's stun and slower blows; behind
    an element, ground left burning, iced or storming; behind Poison, a venom cloud; behind Heavy, cracked ground that
    staggers. Bosses are never frozen or stunned. Each held against the game's formula: `--only=words`, 36 cases.
  - WHAT THE FIGHT SHOWS OF THEM (`scripts/fx.gd` and its `fx_*.gd`; render/fx.ts, wild.ts, words3.ts, with the game's
    colours from `tools/godot_fxlooks.ts`): the swing's streak, a hit's sparks and number, the bursts, lightning out of the
    sky, flames, ice, poison, a stun's stars, Heavy's weight, might and haste on him; burning, chilled, frozen and poisoned
    monsters as the game shows them; the ground a move leaves, with what it sends up.
  - HOW THEY ARE COME BY AND SET (`inventory.gd`, `hud.gd`, `loot.gd`, `town.gd`, `doors.gd`): the gear screen laid out as
    the game's, each open move with its slots, a word set by pressing or dragging and taken out again, the game's refusals
    in its own words, a move's card; every word's piece on the moves at the bottom of the screen; a monster that carries a
    word gives it up where it falls (not on floor 1, nor before the ring is lit), taken by walking onto it; the fallen
    wordsmith on floor 1 only (and later only for a hero who has not found him); any word burned into a piece of gear by
    the game's own outcomes; THE ARMOURER'S QUEST: asked once the ring is lit, he wants floor 3's furnace put out and gives
    HEAVY for it; the sealed doors of floors 2, 3 and 4 open to Power, Flame and Poison. `--only=wordsui`, 55 lines.
  - THE MONSTERS' OWN WORDS (`hero.gd` hurt_by, `monster.gd`, `perils.gd`; game.ts hurtHero, monsterElement, hearsCry):
    an elite's, a guardian's, a boss's or a pack's words on its blows and on what it leaves on the floor: armour against
    the plain part, his resistances against fire, frost and lightning; poison, burning, chill and shock left on him;
    Swift's quicker blows; a minion's words at half; the rune over a carrier's head and a monster's name in its colours; the
    champion's rallying cry, heard by those that carry his words. `--only=foewords`, 18 cases.
  - FLOORS 6 TO 10'S WORDS (the words' port of the descent, 15 Nov 2026): TWIN, LEECH, VOLATILE, PRECISE, FRENZIED, GUARDING,
    LASTING, FLEETING and VAST, the rest of what may be found from floor 6 (types.ts wordsAt), each in front of and behind each
    of his three moves by the game's own resolveSkill (words.gd; `words_check.gd` over 32163 loadouts of the sixteen words,
    none differing), and in the fight as game.ts has them (`hero.gd`, `monster.gd`, `wakes.gd`): Twin's second blow, cut and
    shock, and "of Echoes", the phantom that makes the move again a moment later; Leech's life back for every enemy hit, and
    "of Leeching"'s life orbs from kills; Volatile's kills exploding, and "of Ruin"'s rune going off; Precise's harder, narrower
    hit, and "of the Mark", the next hit on the marked a certain critical; Vast's wider, softer area, and "of the Expanse"'s
    splash; Frenzied's stacks (his Strike and every wait faster), and "of Frenzy"'s kills keeping them; Guarding's shield, and
    "of Warding"'s ward circle; Lasting and Fleeting on all that lasts (ground, clouds, cracks, wards, burning, poison, might,
    haste, the frenzy, the shield, the Whirlwind's hold and its turns). ON A MONSTER (`hurt_by`, `monster.gd`, `act1.gd`,
    `perils.gd`): Twin's second blow, shot and ring; Frenzied's rage as it is hurt; Guarding's shield; Vast's reach and wider
    warnings; Volatile's dying blast; Leech healing what its blow takes; Precise's blows through half his armour; Lasting's and
    Fleeting's poison, burning and chill on him. FOUND from floor 6 (`tools/godot_loot.ts`: the sixteen words' rune stones, the
    words of floors 1 to 10 and how likely, what each becomes burned into gear, Guarding's block among it, floors 6 to 10's own
    gear); the bosses' runes now each their stone. AS THE FIGHT SHOWS THEM (`fx_words610.gd`, from render/fx.ts and words3.ts):
    the mirror's teal phantoms, Leeching's blood and wisps, Volatile's violet crackle, blasts, runes and column of light,
    Precise's pins and sight, the frenzy's ring at his feet and its sparks, the shield's shell and the ward; and LASTING'S,
    FLEETING'S AND VAST'S OWN LOOKS (`fx_words10.gd`: render/words10.ts, the art chat's, PORTED LINE FOR LINE and held against
    the game's own painter dot for dot, `checks/looks10_check.gd`, 60 moments and 8 s of its clock): Lasting's sand-light on
    the ground his moves leave, dunes drifting in over it in the half again; on his Whirlwind its sand trails and the drift at
    its edge; the ribbon of a boost along his path; its sand and heap on his poison or burning on a monster, and, pink and gold,
    on a monster's on him; Fleeting's lilac tongues round the ground, his spin's stutter and streaks, his after-images a step
    behind while its boost lasts, the stars of a poison ticking fast, its last sparks; Vast in front, the floor cracked where an
    area's edge was and its dust rolled out to the new edge; behind, a ring of earth and a rock thrown to each one near; on a
    monster, its warning drawn wider. Each moves at 30 a second through its beats, drawn from what the rules keep; the three
    words' rune stones and colours are the art chat's (`tools/godot_switches.ts`). `--only=looks10` pictures each side at
    work at its beats, a line a picture, and what they cost a frame. `--only=words`,
    `--only=foewords` and `--only=wordsui` each end with these words' own cases (`check_words610.gd`: 54, 13 and 5); with
    `--cases=610` the words' and the gear screen's checks run theirs alone (`--cases=610:twin,vast`, those words').
  - WORDMELDING (the meld's port, 15 Nov 2026; game/melds.ts, melds8.ts, ui/meld.ts, as the game starts: MELD, RANK2,
    VOLT_MELDS, MELDS8, MELD_LINE on). AT THE WORDSMITH, once the Meldstone has been given him ("E: Wordsmith"): the gear screen
    with his half beside it, its first page (HIS TRADE IN WORDS, below), MELD at its top turning it to its
    second, MELDING (`inventory.gd`, its block THE WORDSMITH'S HALF; `loot.gd` meld_problem, meld_words): two of his spare words
    laid in its two hollows (pressed, dragged, or TO THE MELD on the word's card; pressed again, taken back out), MELD fusing
    them, for a runedust (the strongholds', `quest610.gd` `dust`), into one word among his, both used up; what comes out not
    shown before it is made (but two of one word: its next rank, "MAKES POWER II"); the one just made shown, "A NEW WORD,
    FOUND", and its page read under it; refused in the game's own words. THE WORDS IT MAKES (`words.gd`, resolveSkill widened;
    `words_check.gd` none differing over 59220 loadouts of the sixteen and the 28): the ten melds of two damage words, Volatile's
    five, the eight across the groups, and rank II of the five damage words, in front of and behind each of his moves; a melded
    word does the work of both its words and takes its side's one damage-word place, grows with its own attribute, and melds no
    further. IN THE FIGHT (`melds.gd`, with small hooks in `hero.gd`, `monster.gd`, `monsters.gd`, `wakes.gd`; game.ts meldHit,
    meldArc, meldPatch, meldZone, runeTwist, explodeKill, meld8Struck and the rest): each meld's twist, its head lists them all.
    THEIR LOOKS IN THE FIGHT, the game's own painters brought over line for line (`fx.gd` hands the rules' tellings on to them):
    the ten's (render/melds3.ts: `fx_melds3.gd`; Eruption's pool and heat, Avalanche's shove and crush, Thunder's bolt from the
    sky and its clap, Scald's steam hiding him, and the rest), Volatile's five (render/volatile3.ts: `fx_volatile3.gd`; the
    blasts, the runes waiting and going off, Powderkeg's fire and burning ground, Shatter's freezing and ice, Chain Reaction's
    bolts, Rupture's cloud) and the eight across the groups (render/melds8.ts: `fx_melds8.gd`; Siphon's beads, Cauterize's brand,
    Forking's bolt, Shiver's cross-hairs, Sunder's crack, Fervor's flames, Rime Ward's pane, Implode's vortex), and the
    thirteen's own colours as the game sets them as it starts. Held against the game's painters dot for dot
    (`checks/melds3_check.gd`, 121 moments; `checks/vmelds_check.gd`, 42 scenes) and seen at work by the rules on floor 2's pack
    (`--only=looks_melds`, 67 pictures; `--only=looks_volatile`, 82 pictures; each with a cost line). ON GEAR as the game has it (EVERY WORD ON GEAR: a melded word's two properties in one place,
    a ranked word half as strong again; `tools/godot_loot.ts`), and their rune stones and colours the game's own as it starts
    (`tools/godot_meld_art.ts`). `--only=words --cases=meld` (each of the 28 in front of and behind his Strike, its twist held
    against the game's formula; `--cases=meld:scald,sunder`, those) and `--only=meld` (the page): `check_melds.gd`.
- **The small map, the large map and the pause panel** (the cloud chat, 15 Nov 2026; `scripts/minimap.gd`; ui/hud.ts minimap
  and drawMap, ui/panels.ts drawPause): top right, the floor round him as he has seen it, a tile a pixel (in sight bright, seen
  before dim, wall dark), with the game's marks: the waypoint (bright once awake), the town's gate, floor 1's gate home, the
  stairwell once it opens, chests seen and not yet opened, the fallen wordsmith until he is searched, the monsters in sight
  (the boss, a champion, an elite, whoever is awake) and himself. M, or a press on it, opens THE LARGE MAP of everything
  seen so far, as large as fits, with its legend, the game held while it is open. Esc, or the II button under the small map,
  PAUSES: the keys this version has, RESUME and the sound on or off (the game's third button, END RUN, waits for the title
  screen). Esc closes the gear screen too. Held beside the game's own small map coming into floor 3: the same, pixel for pixel.
- **Into the descent and through it** (floors 6 to 10, his pick of 15 Nov 2026, “Floors 6 to 10”; `scripts/ways.gd`, `town.gd`,
  `loot.gd`; game/quests15.ts, game/ways.ts, game.ts updateWays, takeWay, takeMeldstone):
  - THE MELDSTONE: the armourer's reward given, the wordsmith asks for it ("Wordsmith: a task"); as the Fleshmancer dies it waits
    under the floor while he is dragged down, then bursts up where he went down (the crack of its light, spinning apart, the slam,
    hanging, "Meldstone" over it), and is taken (over his head and into him); given to the wordsmith ("Give the Meldstone"), he
    gives FLAME and FROST to meld and says the lesson's lines, the stone goes round the column of light over his slab, and the
    gate down the mountain is unbarred. Its pictures the game's own (art/meld_drops.ts, films `ms_` in `tools/godot_fx.ts`),
    stood as render/meld_drops.ts riseOf and takenOf have them.
  - THE TOWN'S GATE: barred ("The gate is barred.", once a visit); unbarred, its bars struck off as he comes in sight of it ("The
    gate is unbarred. Beyond it, the mountain road."); then it rises as he comes and falls as he goes, and walking through it
    takes him to floor 6. Its portcullis, bars, unbarring and what is left of them are the game's own, strip by strip (films
    `tg_`); the gate's doorway is in the town's layout now (`tools/godot_town.ts`).
  - FLOORS 6 TO 10: each comes in at the game's start, its name across the screen, its music (the Wilds' walks and fights:
    `tools/godot_music.mjs` now takes the game's `.mp3`s and keeps the tracks already made), its day's light where its look is
    not yet in (game/act1.ts); its pits (the Ledge Road's drop, the Fen's water) never walked on, seen and shot across, and what
    falls over one lands on the nearest floor; its waypoint reached as he comes in. Its WAY ON wakes as the boss dies, opens
    after its film's length ("The way on is open."; on the Fen "The siege magic falters. The way home is open."), what it threw
    out solid, and stepping onto its way in takes him to the next floor; from the Fen, home into the camp inside Vellum's gate
    (below). The way on's own pictures come with each floor's recorded look (its state "onward").
  - THEIR LOOKS, recorded from the game itself as the Prison's are (`node tools/godot_record.mjs 6` ... `10`): THE QUARRY (THE
    UNFINISHED CUT), THE LEDGE ROAD (THE QUEEN'S EYRIE) with its sky behind it, ECHO CANYON (THE CANTOR'S GORGE), THE PINEWOOD
    (THE HOLLOW WOOD) and THE SUNKEN FEN (THE DROWNED EYE), each with its way on's film from shut to open. Under the open sky
    the game paints its ground as far as any screen reaches, so the recorder keeps only what a view from where he can stand
    reaches (the game's screen, 480 by 270 game pixels on a screen of 16 by 9, and room for a wider one: 400 to each side, 240
    up and down) and draws it on a screen just that big (`REC.reach`, `REC.fit`, `REC.cut` in `tools/godot_rec/page.js`). The
    Ledge Road's SKY is held to the screen and slides at half the ground's pace, the town far below in it, as the game draws it
    (render/outdoor.ts drawSky; `look.gd` `_Sky`). THE GROUND IN BLOCKS: painted afresh everywhere, nothing repeating, a
    floor's ground loaded whole took 80 to 125 MB of a phone's memory; so each piece of it is laid where it lies in a block of
    512 picture pixels a side, a picture of its own (`<floor>_g_<bx>_<by>.png`), and `look.gd` fetches the blocks on the
    screen at once, those round it in the background, and lets go of those far from it, as the game paints only the pieces
    near the screen (his pick, 15 Nov 2026: “Load only near him (Recommended)”): some 11 to 25 blocks held at a time, about
    1 MB each. The Pinewood's trees, some 57,000 standing things in what can be seen, are
    written a row at a time (a run of still things at one depth within 256 game pixels across, `g`; `look.gd` `_Group`): what
    is drawn and how a figure sorts against them is the same. A TALL THING (a tree, a big rock, the gallows; 44 game pixels
    tall or more) is SEEN THROUGH while the hero, or a monster in sight, stands behind it and its picture covers his middle,
    his head or his feet, as the game does on the open ground (render.ts seeThrough: `look.gd` `_see_through2`, its pixels read
    once as the look is laid out); `--only=seethrough` sets him down behind one on each floor, one line a floor.
  - `--only=descent` pictures and checks every step of it, and sums it up in one line, `DESCENT:`.
- **A desktop icon**, "Wordsmith (Godot)", opens this project to play (it needs the `wordsmith` folder on this branch).

Keys: WASD or the arrows to walk; the left button to Strike, the right to Whirl, Space to Lunge (the mouse aims; from
the keys he aims at the nearest monster close by); E to use (talk, trade, give); Q a flask; I or Tab the gear screen.
A controller, as the game's (engine/gamepad.ts; main.ts padFrame, padControls; `scripts/pad.gd`, 22 Nov 2026): the left stick
walks him at one speed; the right stick aims (at the enemy nearest that line, in a narrow cone and in sight, its gold ring round
it, and he turns that way; let go, the game aims as on a phone); RT the quick attack, held on; LT the slow one; A the Lunge the
way he goes (or faces); B use; X a flask; RB the Warlock's change; Y the gear screen (at the attack the first dungeon's prompt
asks a word onto); START pause; BACK the map; the D-pad's UP the prompt over the attacks (LEVEL UP, NEW TALENT). In any screen
the left stick moves a pointer (a small arrow), A presses where it is, B or START goes back, Y closes the gear screen, BACK the
map. While it is played with (anything on it moved or pressed in the last 8 seconds) the prompts, the HUD, the attacks page, the
coach and the pause panel's table name its buttons (LEFT STICK to MOVE, RT to STRIKE, HOLD LT to WHIRL, A to LUNGE, X to HEAL,
INVENTORY (Y), LEVEL UP (UP), "Go up to him and press B", "Press Y to open your attacks"). `--only=pad` (`check_glows.gd`): 9
checks with a pad of the check's own, pictured.

- **The monsters' own moves** (at his pick, "Monsters' own moves", 14 Nov 2026; game/defs.ts MONSTER_MOVES with the
  first floor's MORE ACTION, `scripts/monster_moves.gd`): each makes the biggest of its moves that is ready and in reach,
  as game.ts pickMove does. The bone archer's ARROW RAIN (a gold ring where he stood, struck 1.5 s later); the
  marksman's GREAT SHOT (his line of aim run out and following him till 0.4 s before the loose, then an arrow through
  whoever it meets); the red troll's SWING, SLAM (the red circle) and CHARGE (his line marked, then run at 10 tiles a
  second, the hero knocked aside, only where he has a clear run past him); the Warden's SWING, his fan of seven BOLTS,
  the LOCKDOWN (the bars' shadows across his hall, then the bars crashing down in rows, a cell safe, standing 1.5 s as a
  cage the hero cannot walk through) and the DEAD HE CALLS (four skeletons crawling up out of the floor, no more while six
  stand). The champion's cleave; his rallying cry is heard only by minions carrying his words, and on floor 1 none do.
- **The common monsters of floors 6 to 8, each by its kind's own rules** (`scripts/act1/`; game/act1_rules/qgolem.ts,
  rubbling.ts, firepot.ts, chanter.ts, vulture.ts, crawler.ts, devil.ts, scorpion.ts, with the new moves the game starts with):
  each goes by its gait and makes its acts as the game's BossRules runs a kind of the descent's own (`act1.gd`), and what it
  lays and throws is drawn in the game's own pictures (`act1/marks.gd`; films `qg_`, `fp_`, `ch_`, `dv_`, `sc_` of
  `tools/godot_fx.ts`). THE QUARRY GOLEM's hammer (its reach marked, the floor cracked) and its BOULDER bowled down a marked
  lane, smashing on the hero or at its end; THE RUBBLINGS lying as piles of chips until they wake, climbing out one after
  another, and biting; THE FIREPOT THROWER's pot slung high, its reach marked, bursting in the cult's fire and the floor
  burning on; THE CHANTER's chain lightning (a ring where the hero stood, the bolt from its pages, the static on him) and its
  WARD (the cult near it takes 40% less harm, its ring at their feet); THE VULTURES circling over the hero and diving down
  their marked line; THE CLIFF CRAWLERS waiting under the ledge's lip and springing up over it, their swipe and their leap
  that grabs the hero and drags him back; THE DUST DEVILS weaving in, their twister dragging and scouring him and throwing
  lightning round its foot, then scattering; THE CANYON SCORPIONS darting and still, their snap and their acid spit, its pool
  burning and its splash poisoning. `--only=kind --floor=N --kind=<kind>` shows each.
- **The common monsters of floors 9 and 10, and floor 9's two side bosses' fights** (`scripts/act1/`; game/act1_rules/wolf.ts,
  deer.ts, leech.ts, spawn.ts, drowned.ts, f9_bosses.ts, with the new moves the game starts with), each by its kind's own rules on
  `act1.gd`, what it lays and throws in the game's own pictures (`act1/marks9.gd`; films `de_`, `dr_`, `wc_`, `mw_` of
  `tools/godot_fx.ts`). THE FOG WOLVES' PACK STRIKE: the pack spreads on a ring round the hero and holds, then one after another,
  a beat apart, each leaps clean through him and lands across the ring. THE TWISTED DEER's gore and its BRAMBLE CHARGE down a
  marked lane, a hedge of living bramble bursting up behind it that he cannot cross while it stands, its thorns stinging. THE
  BOG LEECH's leap and latch: it rides along on him, drawn over him, drinking and healing, until he lunges it off, it has drunk
  its fill or a wall scrapes it off. THE EYESPAWN's lash and its gold gaze along the way its picture faces. THE DROWNED lying
  unseen under the water's edge until it rises; its frost grab that slows him and can freeze him in place in its rime, and its
  bog retch, the cone marked, the gush, the slick that slows and stings. FLOOR 9'S SIDE BOSSES (`act1/f9_boss.gd`, `warchief.gd`,
  `mistwolf.gd`): THE TROLL CHIEFTAIN's club smash, ground slam and its running crack, bull rush, and bull roar with its rage
  (quicker, faster, the screen's edges red); THE MIST WOLF's bite, claw frenzy, lunge through him as mist, mist cloud with its
  claws, and howl that calls the floor's wolves out of the mist (the screen darkening, the mist rolling in). Each turns square to
  one of its four ways as each move comes, and its heavy blows hold the game still a moment. (Their side areas and the
  ward-stone pieces they carry: below, floors 6 to 10 besides their fights.) `--only=kind --floor=9 --kind=wolf|deer|warchief|mistwolf`, `--floor=10
  --kind=leech|spawn|drowned`.
- **The bosses of floors 8 and 9, each by his own rules as the game starts** (`scripts/act1/cantor.gd`, `stag.gd`, and what they
  lay on the floor, `cantor_marks.gd`, `stag_marks.gd`; game/act1_rules/cantor.ts, stag.ts with the Stag's fight done the action
  way, STAG_ACTION on). On the descent's open ground each WAITS for the hero to come into his ground (his area, or within 6
  tiles), then wakes and says his line, his name across the screen (game.ts meetOutdoorBoss: `doors.gd`; the floor's areas in
  `land.json` beside its layout, `tools/godot_export.ts`). THE CANTOR's staff strike and its echo on the same spot (glowing till
  it comes); his SHOUT, its reach marked, its wave rolling out and coming back off the far wall (each struck once); his
  SOUND-COPIES, see-through and pink, torn away to either side, each turning to the hero and repeating his last move (his
  strike, his shout or his rockfall) a beat apart, then ringing out; his ROCKFALL, his six rocks round him and three more shaken
  loose over the hero in floor 8's own rockfall (film `cn_`); his lines; dying, his copies ring out and his rocks still to fall
  fall no more. THE HOLLOW STAG's great stot round the clearing, turning only as he lands, standing to STARE every six to eight
  bounds; his GORE's sweep marked and torn; his CHARGE down its lane (the golem's), the hero run down and thrown aside, cut short
  where his antlers meet the wall, which splinters and grows back; his BELLOW, the fog wolves answering inside the clearing; and
  at 3/4, 1/2 and 1/4 of his life THE WOOD CLOSING IN, the new edge marked, a wall of roots and thorny trunks bursting up round
  it (films `sg_`), whoever it catches struck and thrown in, the clearing all the floor there is (the floor's fence: `floor_map.gd`
  fits) until he dies and it sinks away. `--only=boss --floor=8` (or 9) waits, meets, pictures every moment of every move, strikes
  the hero, kills him and watches the way on wake: one line, `BOSS89`.
- **The bosses of floors 6 and 7, each by its own rules as the game starts** (`scripts/act1/unfinished.gd`, `queen.gd`, their marks in
  `unfinished_marks.gd`, `queen_marks.gd`; game/act1_rules/unfinished.ts, queen.ts with QUEEN_ACTION on), run as the descent's kinds
  are (`act1.gd`). Out on the open ground there is no gate: each waits until the hero comes into its ground (well inside its area,
  or within 6 tiles of it: game.ts meetOutdoorBoss; `doors.gd`), and then says its line and its name comes up across the screen.
  THE UNFINISHED, half-carved out of the quarry's far wall: one with the wall, held there and turning no more than 0.7 radians, it
  makes its four moves in its pictures there; below 85% of its life it TEARS ITSELF FREE (the wall ripping, a burst round it), and
  then walks after him grinding and makes the same four: its FIST SLAM; the HURLED BLOCK (its shadow where it will land, the block
  tumbling down on him, then lying 30 s as cover, a block of the floor, four at most); the STOMP (its ring of warning, the terrace
  cracked); the ROCKSLIDE (two waves of lanes marked across the terrace, boulders dropping off the cliff and rolling down them,
  breaking at a wall or on a block). Its calls ("Catch.", "Be still. Be stone.", "The mountain falls with me.", "Tear me free!").
  THE CARRION QUEEN on her eyrie's edge, the drop at her back: her TALON RAKE (its wedge and claw lanes marked, the gouges of fire),
  her WING GUST (its rays and chevrons, the blast racing out, him shoved straight away from her but never nearer the drop), her DIVE
  (up out of sight and out of reach, her line and the ring where she strikes marked, the crater and the rock bursting in dirt and
  dust), her CALL (her flock of vultures called in out of the sky, four of it alive at most), her ECLIPSE (the ledge dark 8 s but for
  three drifting pools of light; out of them a vulture of her flock dives at him every 1.4 s down its marked line); she hops about
  her eyrie; at a hundredth of her life she flies home to her perch and stays, and the next blow sends her backward over the edge,
  the eyrie's near rock over what of her has gone below it. What aims any way is painted by the art's own painters brought over
  (`queen_marks.gd`: paintRakeMarks, paintGustMarks, paintDiveMarks, paintPoolRims, paintVultureLine); the rest are the game's films
  (`uf_`, `qn_` of `tools/godot_fx.ts`). Their ground, which the layout does not carry: `assets/floor6/boss.json`, `floor7/boss.json`.
  `--only=boss --floor=6` and `--floor=7` make each move and phase in turn, picture it and count the blows that land on him.
- **What happens on floors 6 to 10 besides their fights, as the game starts** (a helper's port; `scripts/act1/holds.gd`,
  `quest610.gd`, `pillars.gd`; their places from the game's own map-maker, `tools/godot_holds.ts`):
  - THE CULT'S STRONGHOLDS (game/act1_holds.ts, HOLD_WAVES, ALTAR_GOES, HOLD_HALLWAY; game.ts holdsMade, altarNear, altarProblem,
    altarWord, openHold, updateHolds, throughHoldDoor, holdWave): one or two on every floor 6 to 10, each a yard off the main way with
    the cult's gate at its far side, two rare guards before it (a mini fleshmancer and a dagger cultist, one carrying a word). At its
    ALTAR, E opens the gear screen with the altar beside it (`inventory.gd`, its block THE ALTAR OF THE WORDS; ui/town.ts altarSide):
    its three hollows, up to three spare words laid by pressing or dragging (one element only, none twice, taken back free), OPEN
    THE DOOR burns them: the seal broken, the altar gone and its tiles floor, the floor shaken ("The altar takes 3 words. The door's
    seal breaks."). Into the door: the screen dark, he is at the far end of the hall's hallway, the hall DRAWN AS THE GAME DRAWS IT
    FROM IN IT (a dungeon's room in the dark in the redoubt's stone: its own recorded look, `looks/floor<N>_hold<n>`; the floor's own
    put away meanwhile, each on a screen layer of its own, `look.gd` set_cull). Its FIVE WAVES, each as the game itself spawns it,
    every one with the burned words, harder for each word past the first and each wave on, each coming up out of a RIFT in the
    floor (render/arrivals.ts, drawn line for line), "Wave 2 of 5" as each next comes; the last dead, "The stronghold falls.": its
    runedust, gear, gold and a page of the cult's muster roll. Out by the hallway, before the door. Words laid and not burned go back
    to him when he leaves the floor.
  - RUNEDUST is counted as the game counts it and lies, glitters and is taken in the game's own pictures (`rd_` films), and the gear
    screen shows it beside the gold; melding at the wordsmith spends it (above). The MUSTER ROLL'S PAGES are taken and counted (three
    at most); the mystic's ask for the roll and her reward are not in yet.
  - THE QUEST LINE OF FLOORS 6 TO 10 (game/quests610.ts; game.ts mysticDue, queenDown, sceneStep, piecesMade, dropPiece): the
    gate down the mountain open, the mystic asks for the Queen's feather ("Mystic: a task"); the Queen's first fall, her feather,
    and THE EYRIE'S SCENE (black bars, the buttons gone, he is walked to the eyrie's edge, the picture pans out over the drop to the
    town far below in the Ledge Road's sky, the wind, his line "So that is what they did to the town.", the picture back); the
    feather brought, her reading of the dome; in the Pinewood the Mist Wolf, the Troll Chieftain and the Hollow Stag each carry a
    piece of the ward-stone, dropped as each falls and taken, the line at the top reading DEFEAT for each, ticked as each falls; the
    QUEST MARKS (the wordsmith's great rune, flashing, over whoever in town has something for him, and over a floor's waypoint while
    he brings something back); "Speak to" / "Return to the MYSTIC" (`guide.gd`).
  - THE PILLARS in the Fen (`pillars.gd`): the cult's three obelisks on the Swamp Colossus's stone. His fight lights them as its third
    phase begins (`main.quest610.pillars.light_at()`), and asks `shields()` while one burns; beside a burning one E sets a piece
    ("Obelisk: set a ward-stone piece"); twelve blows at a foot break one; the last out, "THE SIEGE IS BROKEN."
  - FLOOR 9'S TWO SIDE AREAS, the Troll Chieftain's camp and the Mist Wolf's glade, are walked into along their ways from the main
    path, dressed as the floor's recorded look draws them.
  `--only=quests610` goes through every step of it and sums it up in one line, `QUESTS610:`.

- **Floor 10's boss, THE SWAMP COLOSSUS** (the Drowned Eye redone, as the game starts; `scripts/act1/colossus_fight.gd`, `colossus.gd`,
  `colossus_draw.gd`, `colossus_art.gd`, `stone.gd`; game/colossus_fight.ts, act1_rules/colossus.ts, act1_layout.ts stoneOn, game.ts
  updateStone, render/act1_fx/colossus.ts and colossus_fx.ts, render/colossus_baked.ts). HIS STONE, an island of its own (its middle
  and the landing now in the export: `stone`, `landing`): his ground come into, he wakes, says his line, his name across the screen;
  the landing walked to carries the hero across to the stone's jetty, the picture drawn back to show the whole fight and leaned up
  toward him (turned on him as his phases change); back from the jetty's end before the fight or once it is won. HIS FIGHT, line for
  line: his waking (the still water, the boil, his two tentacles bursting up); PHASE 1, their slams along lines laid toward the hero;
  both killed, the flasks refilled; HIS ENTRANCE and its three tentacles; PHASE 2, the slams, the water slams (left, right, both: the
  waves rolling across the whole stone, shoving him, and the crash where two meet), the SHOVEL (he sinks, bursts up at an end gaping,
  four hooks scrape the hero toward his maw, his snap), the BILE ARC and its burning pool, and the GAZE aimed along the nearest of
  its aims; all three killed, the flasks refilled; HIS SLIDE forward and his grip; PHASE 3, his eye's gaze and slam, the siege's
  bolts, his eye struck at rest flinching; his bar his phase's (his tentacles' life together, then his own); his death (12.5 s) and
  the way home. His tentacles are monsters of their own, struck only while the fight lets them be. Drawn in the released game's
  baked pictures of him (`assets/colossus`, 121 sheets, fetched behind the game as each part of the fight wants them and let go
  after), and round them what the game paints a frame at a time, its painters brought over line for line (the waves, the crash,
  the slams' cracks, chunks, goo and slime, the bile, the scorch, the rings on the water, the bubbles, the warnings, the bolts, his
  death's water, sludge, gore, spray and teeth). His sounds, the sound chat's fifth and seventh batches, at the game's beats.
  (The cult's pillars of his phase 3, his ward while they burn, and the pieces set into them come with the descent's quest; with
  none standing, as the game has it where none stand, his ward is down and the bolts fall throughout phase 3.)
  `--only=boss --floor=10` goes through the whole fight and sums it up in one line, `BOSS floor 10`.
- **Floor 10's walkways remade** (`scripts/act1/f10_walkways.gd`, OFF until he has seen the pictures: `F10_WALKWAYS`, or
  `--f10walk=1`). His words, 11 Dec 2026, 07:02: “Fix the walkways in level 10.  Too janky and too narrow, hard to navigate.  And
  they look bad.” Each of the Fen's 33 boardwalks (two tiles wide, planked tile by tile, their edges stepped half-tiles) made one
  smooth walkway four tiles wide along the line the floor's maker drew it on (`tools/godot_f10_walkways.ts`: `walkways.json`, the
  tiles it makes ground and the water round it a pit; one picture a walkway, `walkways/wNN.png`, painted whole: planks laid across
  it a little crooked, runners under them, piles lashed with rope at its edges, its shadow on the water). Where he may stand is the
  walkway's own curve, not its tiles (`floor_map.gd` fence); his step along an edge slides on along it (`hero.gd` _slide, `guide`);
  the monsters' paths keep off its outer edge (`floor_map.gd` nav). The look's reeds, stumps and posts that stood where the decks
  now lie are not drawn; every prop, trap, pack, stronghold, monster, the waypoint and the boss's stone are where the files have them,
  but for the 14 barrels and urns that stood in a walkway's mouth where it comes onto an island: those are found broken.
  `--only=f10walk` (`check_f10walk.gd`; `--walks=0,5`, `--phase=after`, `--film=0`): each walkway before and after, its width, him
  run across it both ways by a thumb on the stick and by the game's pathing (his longest stop in frames), three monsters' bodies
  across it, its collision against its picture; pictures and two films (`tools/f10walk_pictures.py` frames them on a phone).

## The town's pieces: the wordsmith's trade, the Meldstone, the camp (the cloud chat, 20 Nov 2026)

His pick, asked what to build next: “Town pieces still missing (Recommended)”.
- **The wordsmith's trade in words** (ui/trades.ts wordsmithSide; game.ts rollShop's lot of words, wordPrice, wordSellValue,
  buyWord, sellWord, buyBackWord; `loot.gd` THE WORDSMITH'S TRADE, `inventory.gd` ITS FIRST PAGE): using him opens his half
  whenever nothing is due to be given or asked (the game's "Wordsmith"), its first page his shelf: three words, drawn from those
  of the floor he came from by the game's own lot for the game's seed (the same shelf, price and pay as the game's on all 20
  cases tried: seed 1, floors 1 to 10, two points in a run each), at 300 gold for each floor cleared; a word read (its page) and
  bought (BUY; the right button buys at once), a spare word sold from its card (SELL) or let go over his half, the last nine sold
  him kept to be bought back for what he paid, a new shelf on each coming into town; his ring dark: "The runes are dark".
  Every word's page is exported now (`tools/godot_words.ts` `page`). `--only=trade` (`check_trade.gd`): 11 steps.
- **The Meldstone carried and given** (ui/hud.ts; render/meld_drops.ts givenOf; render.ts standMeldMoments): carried, its small
  picture by INVENTORY, popping in as it dives into him; given, its flight to the wordsmith's slab (up out of him, over to the
  slab, a shudder, its halves torn apart and whirling, slammed together in a burst that kicks the screen, out to its round of
  the column of light). Its halves and its carried picture are the game's own (`tools/godot_fx.ts` `ms_half0`, `ms_half1`,
  `ms_carried`; `tools/godot_hud.ts` `meldstone`). `--only=meldstone`: 8 pictures at its beats.
- **The camp inside Vellum's gate** (game/camp.ts; game.ts takeWay 'on' from the Fen, campTown): the Fen's way on taken, he
  comes in through the city gate into the camp, and from then on it is his town (`main.gd` home_place: the waypoints of the
  floors lead there). Its look recorded whole from the game (`node tools/godot_record.mjs camp`: its keepers and its three
  people by the fire among it, its ground in 216 blocks loaded only near him), its layout the game's own makeCamp's
  (`npx tsx tools/godot_town.ts`), `town.gd` running it with `camp` on: its services as the town's (the same hand-ins, the
  wordsmith's half with his shelf drawn from the Fen's words), the kept Meldstone over its wordsmith's slab, its dusk, no music
  and no loop (as the game). Its way on into the city (the barricaded street) takes him down into floor 11; its waypoint, to
  the city's floors he has reached. Its GATE is no service, as in the game (game.ts stationNear: "the gate is walked through,
  not used"): the city gate held is the way he came in from the Fen and leads nowhere back, its name written over it and never
  lit, E beside it doing nothing (in the castle hall too, whose gate rises as he comes and is walked out through: `town.gd`
  station_near). `--only=camp` (`check_camp.gd`): 9 steps, in from the Fen the way the game has it.
- **The town's other services** (his pick, asked what next: “Rest of the town (Recommended)”), each its half beside the gear
  screen, used at its place in town (`inventory.gd` THE TOWN'S OTHER SERVICES, `loot.gd`):
  - THE STRANGER (ui/trades.ts gambleSide; game.ts gambleKinds, gamblePrice, gamble): the fourteen kinds of piece he throws for a
    Warrior, a throw costing three times a plain piece of the kind as he comes up from his floor (the game's own prices,
    `tools/godot_loot.ts` `gamble`); paid, a piece of that kind, plain, magic or rare by the game's own odds (55, 35 and 10 in a
    hundred), one of the pieces the game's own roller made for that kind, quality and floor; YOU GOT, its name in the colour of
    what it is; refused for want of gold ("YOU HAVE ...") or with the bag full; the right button throws at once. (Its very rare
    unique: the uniques are not in yet.)
  - THE STASH (ui/town.ts stashSide; game.ts stashItem, unstashItem): 36 places, KEPT FOR LATER CHARACTERS; a piece of the bag
    pressed is put away, one of the stash's taken out, kept past the character in the saved game (below).
  - THE LEXICON (ui/lexicon.ts lexiconSide, ui/lexicon28.ts its five pages, 'groups'): N OF 28 FOUND; DAMAGE, STRIKE, TIME,
    CONTROL, SPOILS, a tab each; each word found its stone with four pips for what is known of it, the rest "?"; the open word's
    page; KEPT FOR YOUR NEXT CHARACTER, a spare word kept from its card for 150 gold, doubled for each kept already (KEEP), taken
    out again for nothing (TAKE IT OUT), melded and ranked words refused in the game's words. Kept, as the stash, past the
    character.
  `--only=services` (`check_services.gd`): 9 steps, the gamble's 1000 throws among them against the game's odds.

## The saved game (the cloud chat, 20 Nov 2026)

His pick, asked what to build next: “A saved game (Recommended)”. `scripts/save.gd` (main.ts writeSave, readSave; game.ts save,
restore): one file in the app's own folder, `user://wordsmith_save.json`, holding the run in progress and, apart from it, what
outlasts any one character (which words are known and how much of each, the words kept in the Lexicon, the stash). Written every
5 s while he is up and about and not between places, and whenever the app is put away or closed; read as the app opens, the run
brought back in his town (the prison town, or the camp from floor 10 on) at its start, his life and flasks full, as the game
brings a run back: his level, experience, attributes and the points still to place, gear and bag, spare words and those set in
his moves' slots, gold, the floors (reached, the one he came up from, how many cleared), the quests (the master rune-stone, the
ring, the furnace, the Meldstone, runedust, the feather, the ward-stone's pieces, the muster roll's pages), how far through the
first lessons he is, the words bought from the wordsmith on that visit. The checks and shot modes neither write nor read it, as
the game's automated tests switch saving off. Checked in two runs of the app, as he would close it and open it again:
`--only=save_write`, then `--only=save_read` (`check_save.gd`): 10 things, all back as written (the check deletes its save).
(THE TOWN'S STAIRS BLOCKED, its switch off until his yes: with it on, a hero whose stairs have caved in and who has not reached
floor 2 is brought back at the start of floor 1, not in town; how each older save is read: “The stairs cave in, and the town's
stairs blocked: the rule”, below.)

## The city, floors 11 to 15 (the cloud chat, 20 and 21 Nov 2026)

His pick, asked what to build next: “The city, floors 11 to 15”. Each floor exported from the game (`tools/godot_export.ts 1
<n>`: its layout, its monsters, its land, its Bells) and its look recorded from the game itself (`tools/godot_record.mjs <n>`,
its ground in blocks loaded near him): the Gate Ward, the Undercity, the Millrace, the House of Quiet, the Great Library. The
ways through it as the game's: the camp's barricaded street down into floor 11, each floor on to the next, from the Great Library
home to the camp, the camp's waypoint to the city's floors he has reached.
- THE MONSTERS, each by its kind's own rules (`scripts/act2/`), with the art's own pictures and painters: floor 11's Hushed, watch
  hounds, scribes and the Hushed Watch, and the Crier (the toll, the shout off the walls, the decree, his call); floor 12's plague
  rats and dredgers, and the Rat King (the bite, his stolen words, the roll, unknot and the swarm, the sluices); floor 13's
  fieldhands and carters, and its double boss, the Scraper and the Quill, and their Palimpsest; floor 14's patients in their ward
  beds and orderlies, and the Physician (the rap, the Draw, the Diagnosis and the operation, his rounds); floor 15's inklings and
  bookwardens, and the Censor (the slash, Strike-Through, Redaction, the Hush across his room, his ink staying on the floor, the
  book of stolen words bursting as he dies). `--only=city --floor=N` (`check_city.gd`): 13, 11, 13, 14 and 16 steps.
- THE CITY'S FIVE WORDS (Pulling, Splitting, Hexing, Stilling, Binding), found from floor 11 on: on monsters (Pulling drags him a
  step, Hexing curses him, Stilling slows his moves' waits, Binding roots him, Splitting splits in two at half its life) and in his
  moves, in front and behind, with their looks (the art's own, render/words3.ts, binding3.ts). `--only=citywords`
  (`check_citywords.gd`): 16 steps. At the wordsmith's bench they change a piece rather than burn into it (items.ts ITEM_WORDS):
  SPLITTING shares a piece's properties between it and a second like it in the bag, at random; BINDING takes a second piece of
  the same kind into the first (its own kept and as many of the other's as there is room for, four in all, never two of a kind,
  at least one of each's), the other gone; each piece's colour, picture and price by its properties. On the gear screen as the
  game asks it: SPLIT IT; BIND THEM once the second piece is pressed. `--only=itemwords` (`check_itemwords.gd`): 8 steps.
- THE QUEST LINE (`scripts/act2/quest1115.gd`; game/quests1115.ts): the mystic's ask once floor 11 is cleared, the Crier's jar
  taken from the Rat King's nest (gone from it: the look's state `jar<i>`), brought for one of the city's words; the three
  unstruck pages (the last of floor 13's pair to fall, the Physician, the library's stacks), one laid in the Censor's fight with
  E drying away all his ink at once; the armourer's ask once floor 10 is cleared, the clapper falling with the first Bells won,
  brought (hung in the camp's bell, floor 11's shrine bell, ringing; his pick of three fully modded rares, gloves, boots and a
  helm, rolled by the game itself: one taken, the others go back, laid out again until then). In the saved game. The armourer
  lays them out nearest the hero first, as the game does, but none within his reach (it would be his at once), as the mystic's
  Muster Roll pick (3 Dec 2026). `--only=quests1115` (`check_quest1115.gd`): 20 steps.
- THE BELLS, each city floor's event (`scripts/act2/bells.gd`; game/bells.ts, Game's "ACT 2: THE BELLS"): the Muffled Bell struck,
  the Hush pours out over its fixed ground and every bell wakes, 15 s on the clock a bell; the Hush raising the floor's own round
  him in it, more and more; each bell rung by a blow, knocking back what is near, chipping the Hush back, calling its tough one
  (the game's own yellow pack's leader); all rung, the Hush shatters with what it raised and the loot bursts out of the last bell
  (the clapper with it the first time); the clock run out, it lifts. What the Hush raises and the tough ones come up dark out of
  rifts in the floor, their edges the enemy's pink, and step out a second later (the game's ARRIVALS). Seen: the bells by their states (recorded from the game:
  `bell<k>`, `muffled`), the Hush's grey veil with its wall of mist, the arrows at the screen's edge, the clock across the top,
  its ground and the bells on the maps. A Splitting one struck down with the Hush breaks in two as it dies, as in the game.
  `--only=bells --floor=N` (`check_bells.gd`): 10 steps, on floors 11 and 14.

## The High City, floors 16 to 20 (the cloud chat, 21 Nov 2026)

His pick, asked what to build next: “The High City, floors 16 to 20 (Recommended)”. Each floor exported from the game and its
look recorded from it, as the city's: the Swan Gardens, the Masque, the Glass Gallery, the Keep, the Quiet Tower; the ways on
through them in their own opening pictures.
- THE MONSTERS AND BOSSES, each by its kind's own rules (`scripts/act3/`), with the art's own pictures and painters: floor 16's
  swans, gardeners, grooms and palace guard, its nettle beds and the vine in the yew, and the Princess; floor 17's dancers,
  footmen and the Silent Order, the clock, and the Prince; floor 18's ladies, reflections and queen's guard, the mirrors, and the
  Glass Queen; floor 19's crossbowmen on the walls, the Order's armed last, the king's knights, the portcullises, and the King
  (his charge and its line of sparks, the Decree, the crown's weight, the Curtains, the Hush at his side, the songbird as he dies);
  floor 20's Hush in its own shapes, the shadows of the four royals, the Rime Shade and its line of frost, the tower's stair up
  and its trapdoor down. Their sounds as the game's: each kind's blows and voice (the swans', the Moth's, the steel and spear and
  crossbow of the guards and knights, the Princess's vines). `--only=city --floor=N` (`check_city.gd`).
- THE MOTH, floor 20's boss, made ghostly as he said yes to it (`scripts/act3/moth.gd`, `moth_marks.gd`, `moth_paint.gd`;
  game/act1_rules/moth.ts, art/moth2_fx.ts, render/act1_fx/moth.ts): her slow beat, each move begun at its top; the ghost wing,
  the Hush falling like snow, Eclipse (the moon rising behind her, her shadow thrown at him), the Phantoms; the Hush shed over him
  from her second phase; in her last, unhurt, to the lectern, the chapter knocked to the stones, down on it, and the Unwriting;
  her death, every word she swallowed flying home and her coming apart into light; the songbird's song in her fight, once a
  phase. HER PICTURES are too big to hold whole (1,304 frames; the game paints them beside itself a frame at a time): baked a move
  at a time into 187 sheets, 37 MB (`node tools/godot_bake_moth.mjs`), and taken in a move at a time, those not shown for four
  seconds let go of (`baked_figure.gd`). Her effects painted afresh every frame as the game paints them: 68 moments of them held
  against the game's own painters, every fillRect the same (`npx tsx tools/godot_moth.ts check`, then
  `godot --headless --path godot -s res://checks/moth_check.gd`). `--only=city --floor=20`: her fight, 10 steps, and her death in
  the tower's.
- THE SEVEN LAST WORDS (Piercing, Bleeding, Reaping, Culling, Surging, Plundering, Mirroring), by the game's rules on monsters
  and in front and behind his moves, and their looks (render/words7.ts) ported line for line: 136 moments dot for dot the game's
  and its clock (`checks/looks7_check.gd`).
- THE ROYAL CARDS, the High City's event: crests over the packs they touch, their cards dropped and kept, the stranger's page of
  hands; and THE QUEST LINE (`scripts/act3/quest1620.gd`): the clockwork songbird (its three parts, mended, its song opening the
  Quiet Tower and singing in the Moth's fight), the whole court, the captain's voice. In the saved game. `--only=quests1620`
  (`check_quest1620.gd`): 21 steps.

## The skill trees (the cloud chat, 21 Nov 2026)

`scripts/talents.gd` (game/talents.ts, from `tools/godot_talents.ts` -> `assets/talents.json`: the six trees as the released game
has them, its switches as they stand: the remade talents' words, the Mage's and the Ranger's moves to swap, the Warrior's three
weapons, the lines both ways, the Ranger's companions): a point every 5 levels, 10 in all; a talent open where its tree begins or
once one joined to it by a line is his; the Warrior's first point his weapon, one only, its path its own, IRON once one is his;
undone in town only, for 10 gold a level, and not while one taken hangs on it alone; kept in the save (`talents`, `picks`), and
a saved list made safe. `scripts/talents_page.gd` (ui/talents.ts): the inventory's TALENTS page, the tree in its own shape with
its faint picture behind (the weapons, the arrow, the claw, the gear, the globes), the points over it, a stone pressed read on
its card over the game's half with TAKE (1 POINT), UNDO for gold, a pick of two; and on the HUD, NEW TALENT while a point waits.
`--only=talents` (check_talents.gd) checks the rules and pictures the six trees. IN THE PORT, a talent whose rules are not
brought over yet says so on its card and cannot be taken (talents.gd `PORTED`). THE WARRIOR'S, IN: the greatsword; Sweeping
Cut (every enemy in the swing's arc struck), Drilled Lunge (every enemy passed struck), Footwork (a kill readies the Lunge);
IRON's Thick Skin, Shieldwall (the shield breaking bursts, throwing back and stunning), Second Wind (a flask throws back what is
near, a second untouchable), Bulwark; the joins Honed Edge (a critical bleeds), Giant Slayer (an elite's or a boss's guard
cracked, 3% more a crack, ten at most), Resolute, Executioner, Master Stroke and Unbreakable (once a dungeon). THE BATTLE AXE AND
THE WARHAMMER, his first point's other two weapons, each with its own three moves and pictures (below), and their paths: Twin
Axes, Rend, Red Mist, Headlong; Tremors, Heavy Head, Bulldozer, Wide Swing; and Whirlwind (22 Nov 2026, below). THE VETERAN'S, ALL FIFTEEN: Stiff Jab, Viper Jab, Guard Up, Knockdown, Launcher; Light on His Feet, Fire
Starter, Stoke, Hang Time, The Full Set; Switch Kick, Long Legs, Wall Slam, Aftershock, Thunder Knee (heroes/brawler.gd, by game.ts
vetHit and its neighbours, VET_TALENTS' numbers). THE WARLOCK'S: Hunger, Feast, Bloodlust (the demon's kills), Branded, Hex
Chain, Withering, Pyre, Blazing Arm, Soul Debt and Last Rites (heroes/warlock.gd: game.ts warlockHit, warlockKill, hexChain,
blaze, pyre, lastRites; WARLOCK_TUNE.talents), and Phantom Step (his shadow left where he stepped from, gone dark with an edge of
cyan, a decoy for two seconds: render.ts drawShadows); Terrible Roar (the change's roar curses all it throws back, and they run
from him two seconds: monster.gd `flee_t`, game.ts runFrom), Hellwave (every third rake, the demon's or the Bound Demon's, throws a
row of his fires on ahead, five tiles, burning what it meets), Damned Souls (one the demon kills rises as a burning soul that flies
into the nearest enemy, cursing it and setting it alight) and the BOUND DEMON (with his pact full, a tap on him tears the demon out
beside him, roaring, while he stays a man: it goes for the nearest awake enemy near him and rakes it, cursing as the demon does,
its kills the demon's for Hunger, Feast, Bloodlust and the souls; the pact runs dry as the demon's would, and it burns out, Last
Rites going off round it; drawn with the demon's own pictures among the figures, warlock_look.gd `_place_bound`). THE TINKERER'S: Bombs Away, Fortune, Cluster Vials, Tar, Mad Mixture (her vials' bursts
in their brew's colours, baked by tools/godot_tinkerer.ts), Alchemy, The Big One, Lightning Rod (the decoys: monsters.gd
`decoys`, monster.gd _drawn_to_decoy, as game.ts drawnToDecoy), Shrapnel, Prospector and Overdrive (heroes/tinkerer.gd,
tinkerer_look.gd: the tar puddles, the big vial's ring, the little vials), Mark II (a second Golem at her other side), Growth
Serum (a vial bursting by it makes it twice as big and as strong, five seconds) and the GUN ARM, by his word of 21 Nov 2026
(below: her Golem only shoots): its cannon swapped for the tesla coil, no pick (“we can keep the tesla coil for now, but i feel
like it will need to be changed in the future”): a zap every second at the nearest within 7 tiles, leaping on to two more, her
hold its beam, her tap and hold growing with Intelligence (loadout `grows`). Lightning Rod and Prospector go off on its big shot
in its ground pound's place, their cards worded so (talents.gd `OWN_WORDS`; the Gun Arm's and Shrapnel's too). And the
CONTRAPTION, in her Vial Toss's place (hero.gd swap; its bombs growing with Dexterity, its energy with Intelligence, loadout
`grows`): thrown down where she aims, three at once (a fourth puts out the oldest once past its first shot), it springs open and
lobs her little bombs (landed, a hop, then off) or fires bolts of energy at what comes near, her pick, her vials' talents working
on both; drawn as the game draws it among the figures with its ring of the friend's cyan, its pictures baked
(tools/godot_tinkerer.ts), its energy bolt painted as it comes (golem_paint.gd `con_bolt`, held against the game's, 21 pictures
of the 71 none differing). THE RANGER'S: Fleet, Windrunner, Keen Eye, Steady Aim, Quick Draw, Long Shot, Light Step, Hunter's Mark, Wide
Traps, Minefield, Split Shot, Hail, Ricochet (`piercing`) and Far Sight (heroes/ranger.gd, kit.gd's shots, hero.gd hit_monster).
Venom (a poisoned one dying leaves a cloud of its poison) and his three moves to learn, Snare, Snipe and Rally (below). THE
MAGE'S: Kindling (her fire leaves the
ground burning), Searing, Flame Warp, Hearth (`fuel`: in her own fire nothing burns her), Inferno, Charged (a charge gathered
walking, let go by her next hit as a leaping bolt), Forking, Storm Warp, Overload, Stormcaller, Bitter Cold, Deep Freeze (a frozen
one struck slides, freezing what it meets), Frost Warp, Rime, Shatter, her AURA (R, a tap on herself: fire, lightning or frost,
picked on its stone; six seconds, then ten to wait; drawn as render/swap_fx.ts draws it) and Lasting Aura (heroes/mage.gd,
mage_look.gd; monsters now keep a shock, monster.gd `shock_t`) and her three moves to learn, Ball, Beam and Spear (below).

## The Mage's and the Ranger's moves to learn (the cloud chat, 21 Nov 2026)

As the released game has them (game/swap_moves.ts, SWAP_MOVES on): stones on her paths teach the Mage BALL, SPEAR and BEAM, moves
of no element of their own; she sets any two of Wave, Orb, Ball, Spear and Beam on her tap and her hold (Beam only held, never one
move in both), from her ATTACKS page (CHANGE TO ..., inventory.gd), kept in the save (`picks` "@tap", "@hold"). His tree gives the
Ranger SNARE in his Shot's place, and SNIPE or RALLY in his Volley's (with both, his pick on the ATTACKS page). hero.gd `swap`
puts them in their places (loadout `form_moves`; the bar's names and icons, hud.json `skillInfo`), and his kit makes them:
- BALL (heroes/mage.gd, kit.gd `_ball_burst`): a comet that stops on the first it hits and bursts there, 1.6 tiles round, the
  others in it taking 60% of the hit. SPEAR: a crystal lance through every enemy in its line. BEAM: held, a line from her to the
  first wall, everything along it struck five times a second, the nearest first; she walks at 70% while it burns; let go (or run
  out, 2 s), its wait begins, a whole wait after a whole length, less after less (never under 35%); "of Echoes", three phantom
  bites; what it leaves, where it first struck and along its line.
- SNARE (heroes/ranger.gd): thrown where he aims, 7 tiles at most, three at once; what walks in is held two seconds, then it bursts
  1.3 tiles round. SNIPE: held, it draws (full at 1.5 s); let go, an arrow through everything in its line, at its fullest 2.6 times
  as hard, 3.3 times as wide, 70% faster, knocking back 1.4 tiles. RALLY: his companions near him faster and harder for five
  seconds (their waits running out 30% faster, their bites 30% harder: companions.gd).
- A move held (kit.gd `_begin_channel`, `_update_channel`, `_end_channel`: game.ts beginChannel, updateChannel, endChannel), for
  any hero's kit; his pictures held while it goes on (the bake's `hold`), begun and let go where his pictures have them, and the
  moves' own (the bake's 129 to 132: the snare thrown, the rally called, the ball and the spear).
Their looks (`scripts/heroes/swap_draw.gd`, render/swap_fx.ts line for line, and render/fx.ts drawRay): the comet and its splash,
the crystal lance, the beam (held away up the screen, drawn behind her), the snare's rope flying out spinning and lying open, the
snipe's ring filling like a clock with its pulses, its aim, the light rising and drawn in, its glint and twinkle, the loosed
arrow's whoosh, streak and arrow of light, and the rally's rings. `--only=talents` checks them all (check_talents.gd `_learn`).

## The Warrior's battle axe and warhammer (the cloud chat, 21 Nov 2026)

His first talent point picks his weapon (game/talents.ts WARRIOR_TREE2): the greatsword (hero.gd's own Strike, Whirlwind and
Lunge, as before), or the battle axe or the warhammer, each with its own three moves (WARRIOR_KITS) in his moves' places, the
words in them kept (`loadout.form_moves`), the bar's three their own (hud.json `skillsOf`), and his pictures the art chat's with
that weapon (the bake's `axe`/`axeTown` and `hammer`/`hammerTown` sets, every list of theirs: braced and running empty-handed, the
catch, both axes thrown, braced with both, caught, the axe appearing, the two crouches: tools/godot_hero_clips.ts times them).
Picked, every greatsword he wears or carries and the vendors' shelves become his weapon's kind, and so does every one he finds
(game.ts forHim, allForHim; loot.gd `for_him`: name, picture and kind, numbers kept); undone, back again. `hero.gd arm` makes the
change; `scripts/heroes/warrior_arms.gd` (over kit.gd) has the moves, by game.ts:
- THE BATTLE AXE. CLEAVE, a wide chop, every enemy in its arc struck (hero.gd `_strike`, the move's own arc). AXE THROW: the axe
  flies through what it meets to the end of its flight (a wall turns it sooner), turns, comes back to his hand over walls through
  what it meets again; his hands empty meanwhile, braced or running; a tap while it is out and an axe appears in his hands and he
  Cleaves; back to empty hands it is caught, to full ones it goes into the axe he holds in a cyan glint. LEAPING CHOP: a crouch,
  the leap, the axe brought down 1.5 tiles before where he lands. Twin Axes, two thrown 14 degrees either side of his aim, each
  for 65%; Rend, Cleave bleeds a third of its hit over 3 s; Red Mist, each kill 8% faster for 4 s, five at most (hero.gd
  `frenzy_pace`); Headlong, a kill readies Leaping Chop.
- THE WARHAMMER. SMASH, the maul down on a spot 1.4 tiles before him, all on it struck, knocked 0.4 tiles back and dazed toward a
  stun (hero.gd `smashed`: 0.6 a blow, fading 0.15 a second; full, stunned a second) and staggered. EARTHQUAKE: the ground 1.4
  tiles before him quakes, 2 tiles round, all on it stunned 0.6 s. SHOULDER CHARGE: a crouch, then the charge, striking everyone
  in his way. Tremors, three shakes 0.35 s apart, each 0.6 tiles wider, at 1, 0.6 and 0.35 of the blow; Heavy Head, Smash stuns
  half a second; Bulldozer, what the charge strikes carried along before him and stunned 0.8 s where he stops; Wide Swing, Smash
  sweeps the half circle before him.
Their looks (`scripts/heroes/warrior_arms_look.gd`, render/render.ts and render/warrior_fx.ts) are the art chat's pictures, baked
by `tools/godot_warrior_fx.ts`: the thrown axe spinning flat (`warrior_fx-0.png`), the glint, and the Earthquake's ground heaving
in the floor's own stone in place of the slam ring (fx.gd `claims_slam`), its cracks the way he struck, kept 2.4 s: one sheet for
each stone the game paints it in (`quake_<stone>-0.png`: floors 1 to 3 the Crypt's own, floor 4 and the rest but the fifth the
Crypt's fourth, the fifth the lair's, the vault's in town), only the floor's own loaded. `--only=talents` checks all of it
(check_talents.gd `_arms`, 13 lines) and pictures the axe back in his hands, two axes flying, a quake and the charge.

## The shadows under the figures, and the named ones' rings (the cloud chat, 21 Nov 2026)

`scripts/shadows.gd`, as the game's render.ts `shadow`: one soft black oval (mage_look.gd `blot`) on the floor under every
monster in sight (its `r` x 0.75 tiles round, at 0.7) and under the hero (0.36 round), smaller and fainter the higher he is off
the floor (the Warrior's Lunge, 9 pixels at its middle; the Veteran as high as his frame lifts him, brawler.gd `lift_now`). Over
the floor and its marks, under everything that stands. (The Golem's and the Mage's orbs' are their own looks'.) And with
them the ring of single dots round the feet of a named one (an elite, each of a blue pack, a boss: render.ts ringDots), m.r x
1.5 round and breathing, in its first word's colour (orange with none). (The game's pack marks are behind a switch that is off;
the ring round the one locked onto is the touch screen's.)

## The other heroes (the cloud chat, 21 Nov 2026)

His pick, asked what to build next: “The other heroes (Recommended)”. Every hero of the game is in it now, each by the game's own
rules (`scripts/heroes/<class>.gd`, each over `kit.gd`: game.ts useBasic, useSkill, begin, release, reachPoint, the projectiles;
TRACK_AIM and lock.ts leadPoint) and drawn as the game draws him (`scripts/heroes/<class>_look.gd`), his own voice as he attacks,
is hurt and falls:
- THE CLASS CARDS as a new game begins (`scripts/class_cards.gd`; ui/panels.ts drawTitle): the six over the ring on the hill, each
  hero standing, gesturing, coming to a stand, walking when touched or chosen, making ready and warping in as he is picked; the
  mode's toggle. `--only=cards` (`check_cards.gd`).
- EVERY HERO'S SCARF, FEATHER OR BRAIDS (`scripts/tails.gd`, engine/tails.ts line for line: `npx tsx tools/godot_tails_check.ts`,
  then `godot --headless --path godot -s res://checks/tails_check.gd`, 0 pixels apart) and the pool of light behind him; his town
  pictures (his weapon on his back); the lights of his own pictures (a lit crystal, a glowing feather) and of what he sends.
- THE RANGER: his Shot, his Volley (the arrows up and coming down round where he aimed, put where the enemy is going), his Trap
  (his roll and the trap left armed); his wind as the game draws it (render/wild.ts: the air thrown off at the loose, his arrows'
  trails and hits, the volley's column, the trap's whirlwind, his roll's swoosh).
- THE MAGE: her Wave (through all in its way), her Orb (set where she aims, its waves round it), her Warp ("No room" where there
  is none); big and wild as the game draws them (her crystal crackling, the wave's crest, the orb turning and pulsing, the warp's
  bolt and thunderclap): `assets/heroes/spells.*`.
- THE WARLOCK: his hellfire bolt and its burn, his Curse and the burns leaping from a cursed one dying, his Smoke Step, his pact
  filling over his head and the change (R), the demon's Claw Rake, Damning and Smoke Step, its burning out; his pictures kept in
  packs read as the game reads them (the demon's): `assets/heroes/warlock_fx.*`.
- THE TINKERER: her Vial Toss; her Golem; her Blast Jump. HER GOLEM ONLY SHOOTS, by his word of 21 Nov 2026 (“i think we should
  change the golem to be ranged, small shots, then big shot on the whistle.”; asked, the big shot in place of its pound and its
  jump, “Replace them (Recommended)”; and THIS IS TO BE THE MAIN GAME: “the godot is going to be the main game so once thats done
  we wont need the browser version.”, so the change is made here, not in the browser game): whistled out, it drops in and goes
  with her; it stands off and fires its cannon's small shot at what is awake near her, from any way off within 8 tiles, never
  closing on it (the game's gun arm's cannon act, a shot about as often as it punched: tinkerer.gd `SHOT_WAIT`, his to change);
  her next whistle, held, braces it and charges its BIG SHOT where she points, fired as she lets go (the game's charged shot, its
  shell 2.5 tiles round at its full, the Golem thrown back by it; Twin, a second; "of Echoes", a weaker one after); far behind,
  it still rocket-jumps to catch up; left behind, whistled up beside her again; winding down as she falls. ITS NEW LOOK, his pick (“fist to a big gun, but id like him to have 1 wheel instead of legs”; of three ways to
  carry the gun, “At its side”): one great wheel in place of its legs, its giant fist a big gun at its side that charges and
  fires the big shot (its little cannon, or her tree's tesla coil, on its other arm for the small shots). Every move of it baked
  by `npx tsx tools/godot_golem_wheel.ts` (`assets/heroes/golem_wheel*`; the sculpt's GOLEM_RANGED, dev/golem_moves.ts
  golemRoll, golemChargeWheel, golemDownWheel); drawn with tinkerer_look.gd `WHEEL_LOOK`, ON at his “Yes, switch it on
  (Recommended)” once shown all its moves (off, the game's old look with legs and its cannon arm). The Golem's pictures (its run, its small shot, its charge, its rocket jump and everything
  at them, its take-offs and landings, its trail; the tesla coil's set) and her effects (its flash, the shell's blast), baked
  once: `assets/heroes/golem*`, `tinkerer_fx*`; what runs any way (the shell in flight, the beam, the tesla coil's zaps) painted
  as it comes by the game's own painter ported line for line, ahead of time off the screen's thread (`heroes/golem_paint.gd`;
  held against the game's pictures pixel for pixel: `npx tsx tools/godot_golem_shots.ts <dir>`, then `godot --headless --path
  godot -s res://checks/golem_shots_check.gd -- --dir=<dir>`, 71 pictures with her Contraption's bolt, none differing).
- THE BRAWLER, THE VETERAN: his three globes and his combos (taps the jab, the cross, the hook, the spinning elbow; holds the round
  kick and the push kick; a swipe his dodging jump, or with a tap or a hold set in fire the flying uppercut, the flying knee, the
  spinning jump kicks; locked at three, R cancels), each move carried and aimed as the art has it, its blow reaching each in its
  cone or crescent as its front comes to them; his action lines, after-images, bursts, rings and stars; the globes painted pixel
  by pixel as the game paints them: `assets/heroes/veteran*`.
`--only=heroes --cls=<class>` (`check_heroes.gd`, on floor 2 with three of its skeletons held where they stand): the Ranger 5 steps,
the Mage 7, the Warlock 11, the Tinkerer 9, the Brawler 7, each with what is drawn with him and his town pictures.

## A fallen hero: Normal and Hardcore

As the game has it (game/modes.ts; game.ts die, wakes, wakeSave, losses; main.ts wake; ui/panels.ts drawDeath, wakeLine): every
hero is made Normal or Hardcore on the class cards and kept so for life (saved, `mode`; a hero saved before, Normal). Fallen, he
stays down and the screen darkens round him; after two seconds (or a press) the screen of it (minimap.gd "death"). A NORMAL hero
in a dungeon: YOU FELL, "You wake in town.", and what it cost: what he found on that floor (gear, words, gold) and a quarter of the
gold he carried in (main.gd `entry`, the run as he came into the floor); "Back to town" begins the game again from the save made as
he fell, he in his town at his new level, the line of what it cost his first. A HARDCORE hero: YOU DIED, who he was and what he
did, what the Lexicon and the stash keep; "New run" begins again at the class cards, the Lexicon and the stash kept, and one more of
the lost counted (`deaths`). `--only=fall` (check_fall.gd) checks both, pictured; `--only=fall_live` the real way of it, the game
begun again from its save. (THE TOWN'S STAIRS BLOCKED, its switch off until his yes: with it on, a Normal hero fallen on floor 1
before he has reached floor 2 wakes at the start of floor 1: "You wake in dungeon 1.", "Back to dungeon 1"; below.)

## The start screen (the cloud chat, 21 Nov 2026)

His pick, asked what to build next: “Title screen and menus (Recommended)”. The game begins at the start screen every time, as the
game's does (ui/panels.ts drawTitle, drawSmithMenu; main.ts mode 'title'; `scripts/title.gd`), its title theme playing (the
game's own, `assets/music/music_title.ogg`: from its start once, then round between the game's two loop points):
- THE RING ON THE HILL, ALIVE (`scripts/title_ring.gd`; art/title_ring.ts makeRingTitle): laid up out of the game's own layers
  (`assets/title/ring_*.png`, `ring.json`, painted by the game: `node tools/godot_title.mjs`), with its life drawn over them as the
  game draws it: the stars twinkling, the aurora's two curtains drifting with letters in them, the letters climbing the column,
  the runes swelling in a wave round the ring, motes rising off the hill, and every 8 s THE SURGE (light up the column, a wave
  across the sky, a ring across the hill, every rune flaring, a faint flash). Held to the game's own picture at ten moments of its
  life, surges included: within one level of colour everywhere (`node tools/godot_title.mjs --life <dir>`, then
  `xvfb-run -a godot --path godot --rendering-driver opengl3 -s res://checks/title_ring_check.gd -- --dir=<dir>`).
- THE MENU along the foot: CONTINUE where a hero is saved (pink, blinking; his line over it, "Warrior, level 3, dungeon 2"),
  NEW GAME (pink where there is no hero), LEXICON, OPTIONS; Enter continues. CONTINUE takes him on from his town, "Welcome back.
  The gate leads to dungeon N."
- OPTIONS: SOUND, ABILITIES (cooldowns or mana, below), PROMPTS (whether a new hero is shown how to play), PRACTICE ROOM,
  LEVEL SELECT, BACK; a line over them says what the abilities' switch means.
- THE LEXICON over the menu (ui/lexicon.ts drawLexicon): its five pages' tabs, each page's words (or "? ? ?"), the open word's page,
  the words kept for the next hero.
- NEW GAME: the class cards over the living picture put back into the dark, BACK (or Escape) to the menu. A hero saved, CONFIRM
  first warns "Press CONFIRM again to start over. Your saved Warrior will be lost."; pressed again, the game begins again from its
  save with the new hero, the old one's run dropped, the Lexicon and the stash kept. The cards remember Normal or Hardcore.
- Not as a fallen Normal hero wakes in town (he carries straight on), as the game has it.
`--only=title` (`check_title.gd`) checks it all, pictured; `--only=title_live` the real way of it, the game saving and begun again
between the steps.

The rest of the options, his pick: “Rest of Options (Recommended)”:
- THE LEVEL SELECT (defs.ts LEVEL_SELECT, his: “Test hero, any floor”; game.ts forTrial): the floors' page, a row for each part of
  the way down (1 to 20); a floor and a class make the game's own test hero for it (his level there, those levels' points spent, the
  ring lit, a full set of magic gear for the floor, every word that can be found down to it: made by the game, `assets/loot/trials.json`
  from `npx tsx tools/godot_loot.ts`), set down on that floor, told "Test hero, level N. Not saved.", untaught, never saved; fallen,
  he wakes in town a test hero still, from what was kept in memory. `--only=trial`.
- THE PRACTICE ROOM (game.ts forPractice): the game's practice hero of the class (level 10, the ring lit, gear, one of every other
  weapon, six of every word) in the arena (its look recorded from the game, `node tools/godot_record.mjs practice`; its layout and its
  packs made by the game, `npx tsx tools/godot_practice.ts`), every word slot open; packs of six keep coming up out of rifts (a brute
  leading every third, an elite with a word every other); struck down he is UP AGAIN; no experience, nothing drops but life orbs; never
  saved; its name in cyan at the top left. `--only=practice` (`scripts/practice.gd`).
- ABILITIES: COOLDOWNS or MANA (main.ts flipLimit, defs.ts MANA_MODE), on the options and the pause panel, kept with the Lexicon:
  with mana, each move that waits costs its listed mana x1.4 (the evasive move 6), less what would have shortened its wait (Swift
  cheaper, Heavy dearer), and needs only a moment between uses; refused without the mana to begin it ("No mana"); one held goes on
  while there is mana, paid as it goes; a roll one charge; mana from a base, Intelligence and gear, back 1.3x as fast; its globe on
  the HUD, a line under the bar over his head, "N MANA" on the moves; and every piece, every word burned into one and the Lexicon's
  gear lines read as the game words them then (Max Mana, Mana Regen, Mana Cost: `...Mana` in the loot and words exports).
  `--only=mana`.
- THE PAUSE PANEL: ABILITIES over its three buttons, and its third, "End run" (the run given up, the Lexicon and the stash kept: the
  start screen next) or, for a test hero or the practice room, "Leave".

## What glows, and the town's names (the cloud chat, 21 Nov 2026)

His pick: “Town lights & glows (Recommended)”. Held beside the game's own pictures, the town's light was already the game's (its
look recorded from it: the sun through the windows, the motes, the braziers, the ring); what was missing:
- WHAT THE MONSTERS' PICTURES GIVE OFF (render.ts monsterLit; engine/px.ts drawLights): every monster's frame carries its lights in
  the game's bake (the eyes in the dark, a cultist's fire, the Warden's maul going hot, the Stoker's furnace, a wolf's eyes), laid
  on over the place's dark, added; a light 7 or more across cuts a pool in the dark round it (2.6 times its reach, MONSTER_LIGHT_MIN);
  none while it is frozen. And the hero's own lights (a lit crystal, a feather) over the dark too, as the game draws them after it.
- THE TOWN'S SERVICES' NAMES (render.ts STATION_NAME, NAME_LIFT): GATE, WORDSMITH, LEXICON, STASH, MYSTIC, ARMOURER, STRANGER over
  each, in the town and the camp, on a dark plate in the small letters, white for the one he stands at (never the GATE's: it is
  walked, not used).
`--only=glows` (floor 2's cultists, pictured), `--only=townnames` (`check_glows.gd`).

Held beside the game's own town, one more difference turned up, and is the game's now: THE FIRST LEVELS (defs.ts FIRST_LEVELS,
MOVE_OPENS; game.ts moveOpen): a hero's slow move opens at level 2 and the evasive one at 5; till then they cannot be used and are
not shown (the quick attack's plate alone in the middle). The level that opens one says "A new move: WHIRLWIND." and gives it its
moment (ui/hud.ts OPENING, drawMoveToast): the quick attack's plate sliding over, the new one opening out from its middle with a
flash, two rings, turning rays and sparks in the friend's cyan and white, the dodge's button the same; NEW MOVE at the top of the
screen, its picture, its name large and how it is made. In play and for a test hero; the practice room has every move open, and so
do the checks of anything else. `--only=openings`, pictured.

## Set beside the game: floors and fights (the cloud chat, 21 Nov 2026)

His pick: “Compare more of the game (Recommended)”. Godot's pictures set beside the game's own on floors 3, 7, 12, 16 and 19 (where he
comes in, the biggest room's fight, the bosses' halls) and in the town as a new game begins. What differed, and is the game's now:
- HIS FACING AS HE COMES IN (game.ts enterDungeon: fx 1, fy 0, the owner's “always have the come down into the dungeon looking down
  right”): he was set facing so, but his picture kept the side he last faced, so he stood with his back to the screen. His picture's
  side is now read from his facing however it is set, as the game reads fx, fy as he is drawn (hero.gd `face`).
- THE LIFE GLOBE (and the mana globe) AS GLASS IN AN IRON BAND (hud.ts globeGlass; ART_TWEAKS.globe, on in the game since 12 Nov):
  the liquid's far side a shade deeper, a glint toward the light, a band of iron lit from the upper left, four rivets; the same as
  the game's to the pixel. And its thin ring takes the colour of what ails him (hud.ts lifeRim: burning, poisoned, chilled, shocked).
- THE QUEST MARKER (act1/quest610.gd `_Marks`) drawn last, as the game draws it after the names: over the place's dark and the
  services' names (it lay under the dark), and its glow the game's smooth fade in place of rings.
What looked different but is the game's own: the piece he came out of behind him on floors 6 to 16 (the stair down the spur on 7,
the ladder's foot on 12, the garden gate on 16), which the game draws too once its picture is painted, a moment after he comes in;
and the cultists' raised fire and the circle under him, the game's same cast caught at another moment. `--only=compare`, pictured.

## The gear screen and the shops in the game's own letters (the cloud chat, 21 Nov 2026)

His pick: “Game's lettering in menus (Recommended)”. Set beside the game's own, the gear screen and the shops were Godot's plain
letters and boxes, on the wrong half, and laid out otherwise. Now, as the game draws them (ui/inventory.ts, ui/town.ts, ui/ui.ts):
- THE PANEL ON THE RIGHT HALF (invRect), the game seen in the left half with the hero in its middle (main.ts renderer.view; beside
  a service the picture stays where it was), the HUD and the small map put by while it is up; a service (the vendors, the
  wordsmith, the stash, the Lexicon, the stranger, a stronghold's altar) on the left half; what is read on a card over the game's
  half, against the panel's edge.
- THE GAME'S LETTERS (its normal and small pixel fonts) and colours (ui.ts THEME), its boxes with their corners cut, its tabs, DONE
  pink; a line too long for its half broken as the game's wrapText breaks it.
- GEAR: the hero as he stands, twice his size, his scarf moving, between two columns of slots in the order of the body (an empty
  one shows faintly what goes there), his numbers at a glance beside him (the game's: DAMAGE is his weapon's, 7-11 for a new
  Warrior, where Godot had shown it with his Strength's share); +5 to place after a level on a row of its own.
- STATS, the game's fourth page: the attributes and the level, how far to the next, the defences and the attack.
- A PIECE'S CARD in the game's words: its rarity and kind, a weapon's damage and pace, what it was made with, its properties, the
  words burned in, the room left, the level it needs.
- THE VENDOR'S HALF as the game's grid: FOR SALE and BUY BACK (what was sold him on this visit, thirty kept, for what he paid:
  game.ts buyBack, new here), ten to a row; a piece pressed is picked (its card and BUY under the cells), pressed again, carried
  across or right-clicked, bought; a piece of the bag right-clicked or carried across, sold; one he cannot afford darkened.
- LEXICON beside the bag (WORD_LEX): every word he holds as its rune stone on a panel over the game's half. At a service, ALL
  (WORD_ROOM): the bottom turned to every word, BAG back.
`--only=menus` (check_glows.gd), pictured; the trades', services', melding, item words', skill trees', saved game's and words'
checks run again on the new screen, all as before.

## The effects that were stand-ins (the cloud chat, 21 Nov 2026)

His word: “Move on to the next task and stop asking. Keep going until everything is caught up”. What was still drawn plainly is
now the game's own:
- A RED CIRCLE COMING DOWN plays the game's own burst, its `blast` (game.ts updateZones 'burst'; fx.gd, as fx.ts), where a pale
  ring stood in.
- THE HEADSMAN'S VAULT (art/headsman2_shots.ts, line for line: vault_fx.gd): the spot marked as wide as the slam from his warning
  on, a ring burning, a second running in, the cracks to come glowing; the slam, its flash and rays, its cracks racing out
  burning, its crater, its shock ring of fire and wave of dust; over him, a column of fire out of the crater and flames out of
  the cracks, chunks of the floor flung up and bouncing, sparks, dust rolling; its fire lighting the dark.
- A MONSTER'S BONE ARROW (render.ts): its bone shaft six pixels long, its red head, its shadow on the floor. THE WARDEN'S BOLTS
  (and any monster's shot that is not an arrow): a ball of light of its element, turning (art/icons.ts orbFrame, three frames at
  twelve a second; tools/godot_orbs.ts).
- A BARREL OR AN URN BROKEN throws its eight sparks (game.ts breakProps), a lever pulled its six (pullLever).
`--only=fxleft` (check_glows.gd), each alone on floor 2, pictured.

## The wordsmith's ring's moments (the cloud chat, 21 Nov 2026)

As the game stands them (render.ts standRing3; art/ring3.ts swirlAt; art/townscene.ts swirlNow, columnSprite; art/quest3.ts
floatingOf), in the game's own pictures (tools/godot_ring.ts: town/ring_fx), each among what stands by how near it is, their
lights over the dark (town.gd `_ring_moments`):
- THE MASTER RUNE-STONE GIVEN rises out of the hero (0.5 s), floats over the slab (to 1.3), lies down over its hollow (to 1.6)
  and is laid in (1.9) with a burst of its light.
- THE COLUMN OF LIGHT over the slab: none while the ring is dark; rising off the slab as it flares; then burning, brighter and
  quicker as he writes a rune into the slab.
- THE LETTERS OF LIGHT, fourteen of his runes small and big, going round him at every height: bursting out of the slab as the
  ring flares; drawn in and faster as he writes; thrown out to the stones as the rune goes into the slab, and back.
`--only=town` pictures them (37 to 41).

## The Headsman's yard's own gate as it falls (the cloud chat, 21 Nov 2026)

- **Its fall and slam** (art/yard_gate.ts, YARD_GATE on at his yes in the yard in play, 1 Nov 2026: “Yes, switch them on
  (Recommended)”; render.ts standDoors): as the gate drops behind him it goes by its own beat, not the plain gate's 0.22 s
  (YARD_GATE_DROP, 30 frames a second from the moment it falls): held juddering at the top, dropped in two frames, a hard
  landing and a bounce off the floor, then down for good. As it lands the mark on its keystone (a block and the Headsman's axe
  cut in the stone) catches alight, its fire's glow added over the dark, and its SLAM plays: dust thrown off the cobbles both
  ways and rolling out low, sparks struck off the spikes (16 frames, the first lighting the floor), the screen shaking a little
  while its first four show. Risen again once the Headsman is dead, it is the plain look's, its mark dark. Its pictures the
  game's own painter's (`npx tsx tools/godot_yard_gate.ts`: `assets/looks/floor2_gate.*`), where the game puts them;
  `look.gd` yard_gate_fall, `doors.gd`. (The other four floors' own gates, behind their switches in the game, are off there.)
  `--only=yardgate` (`check_glows.gd`): 7 checks, its frames pictured.

## Frenzied on the prison's bosses (the cloud chat, 21 Nov 2026)

- **Frenzied on the prison's bosses** (game.ts updateMonsters `rage`, game/bosses.ts step): those of floors 2 to 5 that fight
  by scripts of their own (the Headsman, the Chained One, the Stoker, the Amalgamation, its bone beasts and mites, the mini
  fleshmancers, the Fleshmancer, the two keybearers) carry Frenzied as every other monster does: the more hurt, the sooner they
  act again and the quicker they go (their wait and pace by its rage, their acts' own waits by it too, the Fleshmancer's by his
  hurry on top once below half his life); and the Warlock's Withering slows them as it does the rest (`monster.gd` frenzy,
  rage). `--only=bossrage` (`check_glows.gd`): 9 checks, each at half its life (the Fleshmancer at three tenths).

## Seen through on floors 1 to 5 (the cloud chat, 21 Nov 2026)

- **What he is behind** (render.ts veil): on floors 1 to 5 and in the castle hall a big thing that stands (60 game pixels across
  and 70 high and more: the Stoker's crank, the Ossuary's bone carts and pillars, the temple's cages, the yard's great bell) is
  drawn at SEEN_THROUGH (0.38) while he is behind it and its picture covers his middle, his head or his feet, as the game does,
  and solid again once he is in front; for him alone (the monsters in sight are the open floors' rule, `seeThrough`, from floor 6
  down, which was in already). `look.gd` `_veiled`, `_see_add`. `--only=veil` (`check_glows.gd`): 16 checks on floors 2 to 5,
  pictured.

## Floor 9's side bosses fetched as their lairs are entered (the cloud chat, 21 Nov 2026)

- **A phone's thrift** (`monsters.gd` FETCH_AT, `baked_figure.gd` fetch): the Troll Chieftain's twelve sheets and the Mist Wolf's
  eight are not taken in as the Pinewood begins; each boss's are asked for off the game's thread once he comes within 1.6 of his
  lair's edge (the camp, the glade) or 18 tiles of him, far beyond what he can see, and are in hand by the time he does; until
  then nothing of them is held or shown. `--only=lairfetch` (`check_glows.gd`): 4 checks, pictured.

## The bosses' called lines in their own voices (the cloud chat, 21 Nov 2026)

- **Heard as well as shown** (game/boss_calls.ts, his pick “Words + his own sound (Recommended)”; engine/audio.ts speakBoss,
  BOSS_VOICES): as a boss begins one of his big moves his line comes up over him and is heard as a mumble in a voice of his own
  (the Warden's jailer's bark, the Headsman's cold breath, the Chained One's insane growl, the Amalgamation's many voices, ... the
  King's dying rasp). The game makes those voices in code as it plays; here they are the game's own voices' takes of every line,
  two of each, made by the game's own synthesizer offline (`node tools/godot_voices.mjs`: `assets/voices`, 13 bosses, 44 lines,
  88 takes) and played as he calls out (`monsters.gd` speak, `monster.gd` call_line). The bosses that called out
  in the Godot version without being heard are heard now (the Headsman, the Chained One, the Amalgamation, the Fleshmancer, the
  Unfinished, the Cantor), and those that did not call out at all now do, by the game's rule (`monster.gd` call_out: never two
  within 5 s, a basic blow's line not within 20 s): the Warden (his slam, his lockdown, his bolts), the Rat King, the Physician,
  the Prince, the Queen and the King (`act1.gd` start_act). `--only=voices` (`check_glows.gd`): 10 checks.
- **The Warped Wordsmith speaks in a real voice** (the cloud chat, 25 Nov 2026; the queue's boss-voices-and-roars). Asked whether
  he should speak in a real voice or mumble like the rest: “Can eleven labs do emotion?  I’d like him to sound crazed.  Not cold.  If
  not, I guess he can be cold, and let’s say Scottish.  With some phaser distortion from the magic”; of the two samples
  (docs/mockups/boss_voice/), “Take 1, use it (Recommended)”. Every one of his lines (docs/mockups/endless_tablet/README.md, HIS
  LINES) spoken by ElevenLabs (eleven_v4, the voice “Arkadius - Old Storyteller”, played [crazed] [strong Scottish accent]), two
  takes each, the phaser of his magic on them (`tools/godot_wsboss_voice.sh` -> `assets/voices/wsboss`, 36 takes, 0.9 MB): his
  five words' lines as each begins (Power “Kneel!”, Flame “Burn!”, Frost “Be still.”, Lightning “Storm, come!”, Poison “Rot.”),
  his ten melds' (`act3/wsboss.gd` WORD_LINES, say_aloud), the boar's line from the moment it is killed (a third again as fast, to
  be done by his slam), the slam's once it is done (say_later), and at his death a scream cut short as he implodes. `--only=final`
  (`check_glows.gd`): his voice heard, every kind of line.
- **The other talking bosses in real voices too** (the cloud chat, 25 Nov 2026). His word: “Go ahead and do the voices for the
  other speaking bosses as well”; asked how many takes, “Two takes each (Recommended)”. The 13 bosses' 44 lines spoken by
  ElevenLabs (eleven_v4, a library voice for each boss, each line played its own way), two takes each, the silence at either end
  trimmed, as loud as the roars, and some with a touch of their own: the Amalgamation three voices at once (one lower, one higher),
  the Drowned Eye as under water, the Unfinished lower in a stone hall, the Cantor under a cathedral's echo, the Glass Queen a
  glassy shimmer (`tools/godot_boss_voices.sh` -> `assets/voices/real`, 88 takes, 2.0 MB; which voice is whose, in its head). They
  take the place of the mumble's takes (`monsters.gd` voices(): `real/voices.json` over `voices.json`), and a line called out stays
  up over him while it is heard (`monster.gd` call_line). To listen: `docs/mockups/boss_voice/all_bosses_lines.mp3` (every boss in
  turn, the first take of each line) and `<boss>_lines.mp3`. `--only=voices` (`check_glows.gd`): 11 checks, the thirteen's lines
  all real takes.
- **Their lines as he meets them, and the Queen's looking-glass, aloud too** (the cloud chat, 25 Nov 2026). His word again: “Go
  ahead and do the voices for the other speaking bosses as well”; asked, with the voice credits left short of two takes, “One take
  each (Recommended)”. Each boss's line as his gate falls (the game's BOSS_LINES, three a boss, one picked: `doors.gd` LINES; the
  Drowned Eye's on his stone, `act1/stone.gd`), now said aloud in his own voice (`call_line`), the Chained One's growls too; the
  Queen's (“Looking-glass, Looking-glass, on the wall, who in this land is the fairest of all?”) and the King's (“Music! Music!”),
  which the game has, brought over to LINES. The Glass Queen's looking-glass (`act3/gqueen.gd` say: its four praises, its line as
  she hides in her ring, the truth as she falls) speaks in a voice of its own, “Matthew Schmitz - Whispering Spirit of the Gentle
  Calm”, a ghostly whisper, glassy and far off (the voice `mirror`). One take each: 38 takes (`tools/godot_boss_voices.sh`, which
  takes one take or two a line, -> `assets/voices/real`). To listen: `docs/mockups/boss_voice/meeting_lines_and_mirror.mp3`.
  `--only=voices`: 16 checks (as each of four bosses is met, his line heard); `--only=city --floor=18 --kind=gqueen`: 8 of 8.

## The walls seen through for the monsters behind them (the cloud chat, 21 Nov 2026)

- **Walls** (render.ts wallVeil): on floors 1 to 5 a wall between the eye and a monster in sight, near it on the screen, fades to
  faint as it does for him, over a narrower stretch (30 game pixels either side of it, wholly faint within half of that), and
  comes back whole once it is not; never a wall that is a back wall to it. `stands.gd` `_want`. `--only=wallsee`
  (`check_glows.gd`): 3 checks on floor 4, pictured.

## What stands behind raised ground, cut off by it (the cloud chat, 21 Nov 2026)

- **Raised ground before a thing** (render.ts hide, blockPath): on the floors with ledges and stairs (1, 3, 4 and 5) the ground is
  drawn before anything stands; so what stands on lower ground behind raised ground (or down in sunken floor behind its edge) is
  left out where that ground's block is before it, as the game shuts the screen to it there: the eight tiles before it whose top
  stands over its own ground, each a block from its top down to that ground (a flight of stairs a wedge; never the flight it
  stands on). Him (not while leaping), every monster, and the look's own standing things and walls (worked out once, as the floor
  is laid). `hide_clip.gd`: the blocks' outlines and a shader that leaves out what falls inside them. `--only=behind`
  (`check_glows.gd`): 5 checks on floor 4, pictured.

## Touch play, for a phone (the cloud chat, 21 Nov 2026)

- **Played with fingers, as the game is** (engine/input.ts; main.ts, its touch controls; game/lock.ts; `touch.gd`): no buttons for
  the moves. THE LEFT THUMB is a stick wherever it lands on the left 40% of the screen, at full speed past its small still
  middle (his words of 8 Oct: the same speed wherever the thumb is); THE RIGHT THUMB taps for the quick attack, holds for the
  slow one (kept going while held), swipes for the evasive move. WHERE THE ATTACKS GO, his pick of the game's four, switched in
  the pause panel and kept with the device: ATTACKS: AUTO AIM (the aim help locks onto the nearest awake and in sight within 10
  tiles, kept till 12.5 or 0.8 s out of sight, given up only for one 1.5 tiles nearer; a blade first for one it can reach; a
  volley and a vial where it is going), WHERE YOU TAP, THE WAY YOU FACE, ONE HAND. A touch on a service in town, a waypoint
  or the fallen wordsmith walks him there (round what stands in the way) and uses it; the screen's own things (INVENTORY, the
  flask, a move's plate, the small map, the pause button) and every screen of the game's are pressed as a mouse's. As the game
  draws them: the gold ring of dots round the one locked onto, the stick's ring of dots and its knob, the reticle on what a tap
  picked, the ring closing over the thumb as a press becomes a hold; and the screen's words a phone's (LEFT THUMB to MOVE, TAP,
  HOLD, SWIPE, INVENTORY, the flask larger and without its key). The app is held sideways and turns with the phone either way
  (the game's own way on a phone held upright, turned for him: `window/handheld/orientation`). The stick, the reticle, the hold's
  ring and the ghosts below are drawn over everything, the dungeon's darkness too, as the game draws them in its HUD (the gold
  ring stays on the floor). `--only=touch` (`check_glows.gd`): 7 checks, real touches, pictured.
- **The first dungeon's fight lesson, and its ghosts on a phone** (game.ts guideRows, updateGuide; ui/guide.ts guideBanner;
  main.ts hudIn.gesture; ui/hud.ts drawGesture; `guide.gd`, `touch.gd`): once an enemy awake has come near him, and in a fight
  till each is done, HOW TO PLAY with a line for each move open (TAP to STRIKE, TAP + HOLD to WHIRL, SWIPE to LUNGE; with a
  mouse LEFT CLICK, HOLD RIGHT CLICK, SPACE), each ticked as it is done, and once his life has fallen under 40% with a flask in
  hand, TAP THE FLASK (Q) to HEAL, the flask's edge lit and an arrow over it (the Lunge's, while its line is open). With a finger
  a ghost of the gesture the prompt asks for, where it should be made: for LEFT THUMB to MOVE a ring of dots on the left and a
  thumb pushed the way the dungeon goes; for the next line of the fight a ring closing on the enemy (a tap), a ring filling round
  the thumb on it (a hold), or a quick stroke on the right (a swipe); for the fallen wordsmith a tap on him; for the first word's
  move, its own. Kept in the save. The prompt now waits while the floor's name is across the screen, as the game's does
  (FLOOR_CARD_FIRST); and NEW MOVE says TAP, TAP + HOLD, SWIPE with a finger. `--only=lesson` (`check_glows.gd`): 9 checks,
  pictured.

## What the hero and the town's people say (the cloud chat, 21 Nov 2026)

- **Shown and heard** (game.ts quip, tags; main.ts `arrived`, speak; render/fx.ts their slips; `speech.gd`): the hero's word on a
  big kill (a boss always earns one; an elite or a champion 3 times in 10, never within 45 s of the last; from the lists that fit
  the kill, the boss's, a word's on the move that killed it, the move's, his weapon's, his highest attribute's, his class's, any,
  by their weights, none twice till all have been said); his line as he comes into a dungeon; what the armourer, the mystic, the
  wordsmith and the stranger say as he comes up (4 times in 10, never within 90 s of their last nor 30 s of anyone's). Each on
  the game's dark slip over whoever says it, and heard in their own voice: the game's own made voices, said by it offline into
  files (`node tools/godot_voices.mjs`, which now also says each hero's 210 or so lines and the town's 24: 1,358 takes, 6 MB).
  `--only=speech` (`check_glows.gd`): 4 checks, pictured.

## Uniques and magic find (the cloud chat, 22 Nov 2026)

- **Where they drop** (game/uniques.ts, UNIQUES on; game.ts rollGear, poolUnique, makePoolUnique, dropBossUnique, gamble;
  `loot.gd`): every piece of gear about to drop is now and then one of the pool's instead (2 in 1000 from an ordinary monster, 4
  from a better one, 8 from a hoard, times 1 + his magic find / 100, from floor 2): the ones for everyone and his own, never
  another hero's, and a Warrior only his own weapon's of his three. Failing that, as often, one of the leveling uniques of the
  floor's level or below, on any floor. A boss drops his own one kill in ten; the stranger's gamble gives one of the pool's of the
  kind thrown for 5 times in 1000. Each with the rare chime. The 88 (46 of the pool's, 20 bosses', 20 leveling ones, the final
  boss's two) are pieces the game's own makeUnique made at each floor's level, their numbers rolled (`tools/godot_loot.ts`,
  items.json `uniques`, 1,944 of them); their card as the game's: what each does in its own orange, its price in red, whose it
  is, "Cannot be crafted"; it takes no word, will not split or bind, and a Warrior's keeps its own weapon.
- **Magic find** (items.ts rollRarity; game.ts rollGear): the hero's Magic Find from his gear (the stats screen's), and the
  rarity of every piece by the game's rule: the chances of Magic and Rare at the floor's level, times 1 + magic find / 100, a
  better monster's luck (1.5, 2) or a hoard's (3, 4), and from floor 6 every roll 1.25 times luckier; a boss's or a guardian's
  first never plain, from floor 6 a rare. A piece of the rarity rolled is one the game rolled on that floor.
- **The hoards as the game's below floor 1** (game.ts dropLoot): the gold times the floor's level; a boss's four pieces on floors
  5, 10, 15 and 20; from floor 6 a boss's later pieces and a guardian's second with a hoard's luck.
- `--only=uniques` (`check_glows.gd`): 11 checks (the odds counted over 20,000 and 200,000 rolls against the game's), pictured.
- **What they do, the first of them** (game.ts “UNIQUE ITEMS”; game/uniques.ts bendWords, rolledTune; `uniques.gd`): each worn
  piece's numbers as it rolled them; the ones that bend his words (the Headsman's Hood, the Queen's Glass, the Cantor's Echo, the
  Undertow, the Hollow Crown and the Long Echo adding their word with no slot used; the Censor's Seal and the Quill's Band, one
  move stronger and the other wordless; the Two-Faced Mask; the King's Knot's borrowed word; the Amalgam's Heart's meld; the
  Songbird at full life, the Nettle Shirt's Vow, the Alloy Band, the Last Word; the Moth's Wing's dark word; the Dog-Eared Page,
  the Third Word and the Polyglot's Mantle's slots, closing again with their words back in his pouch when taken off); and his own
  rules: Bloodprice, the Long Odds, the Miser's Purse, the Press, the Half-Carved Hand, the Standing Stone, the Moth's Wing,
  Broken Shackles, the Dancing Shoes, the Physician's Coat, the Warden's Keys, the Crier's Hush, the Free Hand, the Sure Thing,
  the Kindling Rod, the Rot Axe, the Packstrap. A hero's own work only on that hero. `--only=uniquesdo`: 19 checks.
- **Those with looks of their own** (game.ts stepArm, callBird, raise, stepRisen; render/unique_fx.ts; `fx_uniques.gd`, its pictures
  the game's own baked by `npx tsx tools/godot_unique_fx.ts` into assets/uniques): the Drowned Arm (every 3 s a tentacle bursts up
  out of black water under the one he fights, whips down across it, slams and stuns what is there), the Queen's Talons (a critical
  hit calls one of her birds, diving out of the air onto the one nearest him, its shadow under it, a burst of feathers), the
  Fleshmancer's Brand (an elite he kills is pulled up off the floor where it fell, drained and glowing the friend's cyan, the floor
  cracked with light, the brand turning under it and burning away with its seconds, and fights for him; its blows' cyan bursts; it
  falls and fades), the Crier's Hush (the Hush's grey ring closing on what it darkens, its wisps), and the beam of the uniques'
  orange over any unique lying on the floor, shooting up as it lands. `--only=uniqueslook`: 5 checks, pictured.
- **The Warrior's greatsword's** (game.ts useBasic, windBlade, updateChannel, land; render/unique_fx.ts drawBlade): the Windcutter
  (every third Strike in a row sends a blade of wind on ahead through everything in its line, a crescent of rushing air with his
  cyan edge, a gust off his sword as it goes), Millstone (the Whirlwind spins for as long as it is held), the Pivot (Lunge lands in a
  free turn of Whirlwind); the Press with the rest above.
- **His battle axe's and warhammer's, Set 1** (game.ts parks, stepGyre, tithe, hammerStun, peal, weightQuake, meteorLands; render/
  set1_fx.ts): Gyre (his thrown axe stops at the end of its flight and spins there, cutting what is round it, wind streaming round
  it on the floor, two at most), Red Tithe (one that dies bleeding throws its blood in an arc to the nearest other, which bleeds;
  Cleave a little softer), Widowfall (Leaping Chop lands with a Cleave all round him, and all it strikes bleed), Death Knell (what
  his hammer stuns rings like a bell, its rings going out; struck while it rings it peals, stunning all round it; each stun
  shorter), Deadweight (each Smash in a row harder and slower, iron studs at his feet counting them; the fifth an Earthquake of its
  own; stopped, the weight drains away), Starbreaker (Earthquake calls down a meteor, its shadow growing where it will land, its
  fire streaming; it strikes as the hammer comes down, rocks flying, the floor left burning; with Tremors its fire again with each
  shake). `--only=uniqueswar`: 9 checks, pictured.
- **The other heroes' own** (game.ts, each where it acts; render/unique_fx.ts): the Ranger's Fan (three arrows a Shot, a little
  weaker, one enemy taking only one), Rainwalker (his Volley rains round him and goes with him), the Poacher's Bow (a Volley leaves
  one of his traps), the Hair Trigger (an arrow over his trap sets it off, twice as hard); the Mage's Shepherd's Crook (her Orb
  follows her), Tide (the Wave comes back), Tuning Staff (a Wave through her Orb makes it pulse, twice as hard), Prism (fire,
  frost and lightning each burn, chill and shock), Short Way (warp again soon and she snaps back); the Warlock's Ledger of Debts,
  Restless Tome (the book circling him in its own pictures, its fire streaming, setting his hellfire on what it touches), Burning
  Verse, Unsigned Pact (the demon stays, feeding on his life), Cloven Boots; the Tinkerer's Second Whistle, Sticky Wrench (her vial
  stuck in pitch, blinking, bursting twice as wide), Foreman's Wrench, Tow Line (her Golem rides her Blast Jump and pounds where it
  lands), Company Scrip (no cooldown, for gold); the Brawler's Fourth Globe, Last Round, Winning Streak, Sprung Heels, Receipt.
  `--only=uniquescls --cls=<hero>`: 22 checks across the five, pictured. (The Pack Collar comes with the Ranger's companions, below.)

### The Ranger's companions, and the Pack Collar

THE RANGER IS BOW AND TRAPS (`scripts/heroes/ranger_bow.gd`, its switch `RANGER_BOW_TRAPS`, OFF; `--rangerbow=1` on for a run): with it
on what this section tells sleeps, nothing of it deleted: Barbed Arrows, Leaping Traps and Trap Shot stand where Hunting Companion, Wild
Companion and Rally stood, no companion comes out, and the Pack Collar is his traps' pack. A saved Ranger's points come back, told once.
`--only=rangerbow` (its parts in check_rangerbow.gd), `--only=rangersave --step=write|read` (a real save, a start of the game each).
The day the switch goes on, the checks that take the companions must set it off for themselves: check_glows.gd (companions),
check_summon_targets.gd, check_bughunt.gd, check_defuniques.gd (the collar's row), check_speed.gd (TANK_TALENTS).


`scripts/companions.gd` (game/companions.ts; game.ts petsWanted, pickCompanion, pickCollarCompanion, updatePets, stepPet, petBite;
render.ts drawPets), on in the released game (its COMPANIONS switch: `tools/godot_release.ts` sets the release's switches before
`tools/godot_talents.ts` reads them, so `assets/talents.json` has the two talents and the Rally joined to the Wild Companion as the
game has them). Two talents on her tree: the HUNTING COMPANION (a hawk, a snake or a wolf) and the WILD COMPANION (a bat, a fox or a
tortoise), each bringing the one picked: in town, on its card on the TALENTS page (a row of the three, the one out lit); out of
town a tap says "Choose companion in town"; the first of the three until one is picked. The hunting one keeps at her right, the
wild at her left; each goes for a foe awake and near her (7 tiles; the tortoise only 2.5) and bites it, a share of her own hit
(the hawk's 30%, the snake's 20%, the wolf's 35%, the bat's 20%, the fox's and the tortoise's 25%), every 1.2 to 2.4 seconds by its
kind, and each bite does a word's work: the hawk's marks the foe (Precise: her next hit on it a certain critical, 5 s), the
snake's poisons it, the wolf's holds it a second (Binding), the bat's heals her by half the bite (Leeching), the fox's makes her
25% faster for 2 s (Swift), the tortoise's a shield of 6% of her life for 3 s (Guarding). Left 12 tiles behind, one is at her side
again. Nothing fights them. THE PACK COLLAR (her own unique amulet): one more, behind her, of her companion talents' lists (the
hunting list with neither), never one she has out; until picked, the next in the list after her hunting pick. Picked in town: the
game shows the row on the collar's card; this gear screen has no card that stays up to press on, so with the collar worn or in the
bag the row is on the GEAR page, at the foot of her numbers, under PACK COLLAR. Their pictures are the art chat's, baked by the
game's own monster baker (`tools/godot_companions.mjs` -> `assets/companions/`): drawn from in front or behind as each faces,
standing, going and biting, a soft shadow under each, coming in over a third of a second. The picks are kept with her talents'
(`picks`: "pet:hunt", "pet:wild", "pet:collar"), so a save keeps them. `--only=companions --cls=ranger`: 17 checks (none without
the talents; each talent's first out and drawn; picked in town and not out of it; the collar's choices, its first, its pick on the
gear screen; on a floor each of the six bites and does its word), pictured.

## Playing upright (the cloud chat, 22 Nov 2026)

- **The screen fitted to the window, as the game's is** (engine/screen.ts resize; `main.gd` fit_screen): a whole number of screen
  pixels to a game pixel, about 270 game pixels tall (on a phone a little bigger, and an even number where it may be), never
  narrower than 270 nor shorter than 200 if a smaller number can help it; so a phone held sideways sees as much of the floor
  across as the game shows it (no bars at the sides), and one held upright about 270 by 480 to 295 by 543. On a computer at 1920
  by 1080, 480 by 270 as before.
- **PLAY UPRIGHT** (main.ts turnLabel, flipTurn; `main.gd` turn_label, flip_turn): with a finger, in the pause panel and in the
  start screen's OPTIONS (with ATTACKS: AUTO AIM, as the game's options have it with a finger), PLAY UPRIGHT holds the app
  upright, PLAY SIDEWAYS turns it back; kept with the device. The pause panel with a finger is the game's: its taller buttons and
  its table of the finger's moves (left thumb, tap, hold, swipe, tap it, tap an attack).
- **The HUD with a finger** (ui/hud.ts): the life globe at the top left under the place's name, the gold and LV beside it, a larger
  INVENTORY under it and what has just happened under that, newest first (this was missing from the touch play before, both ways
  of holding it). **On a narrow screen** (under 380 game pixels across): the prompt and the news of a word under the corner
  buttons (NARROW_TOP), up to three lines of the prompt before it shrinks; the two attacks one above the other where they will not
  fit side by side, and then the Lunge's name not over its button.
- **The gear screen, the TALENTS page and the services upright** (ui/inventory.ts invRect, gameRect; `inventory.gd` _tall, _ph):
  the panel along the bottom, as wide as the screen and as tall as half of it (234 to 272 game pixels), the game (with the hero in
  the middle of it) or the service above; a card read stands over the panel's top edge, across from what it is about. The start
  screen, the class cards, the pause panel and the big map lay themselves out by the screen's size as the game's do (the class
  cards as the game's to the pixel).
- `--upright=1` runs any check in a window shaped like a phone held upright; `--only=upright` (`check_glows.gd`): 6 checks, the
  switch both ways, pictured. Run upright and passing: title 16, services 9, trade 11, meld 15, camp 9, companions 19, lesson 9.

## Every word on a dungeon: melded and ranked words, and their twists (the cloud chat, 22 Nov 2026)

- **On the altar and the gate** (game/act1_holds.ts problem, wave; game/foe_melds.ts layProblem; `act1/holds.gd`,
  `foe_words.gd`): a melded word (Hailstorm, Wildfire...) or a ranked word (Fire II...) may be laid, and counts as two words (how
  hard the dungeon is, how rich its reward). A melded word brings its two elements, and no word of another element, nor a word
  already in it (no Frost beside Hailstorm), may lie beside it; the same messages as the game's.
- **On the monsters** (game/foe_melds.ts; defs.ts FOE_WORDS, FOE_RANK; `foe_words.gd`, `hero.gd` hurt_by, `monster.gd`,
  `wakes.gd`): a monster given a melded word has its two parts too, and the meld's twist, all twenty, each with the game's own
  numbers (FOE_TUNE): Eruption's heat, Avalanche, Thunder's clap, Blight, Scald, Wildfire's sparking fires, Fumes' cloud that
  bursts if fire walks in, Hailstorm, Frostbite, Contagion, Demolition's and Powderkeg's dying blasts, Siphon (less healing while
  poisoned), Cauterize, Forking, Shiver, Sunder, Fervor, Rime Ward and Implode's pull. A ranked word hits half as hard again
  (FOE_RANK). The dungeon's card on the start screen and the gear screen tells each twist in the game's words.
- `--only=foemelds` (`check_glows.gd` foewords): 21 checks (the altar's rules against the game's own, the count of two, each
  twist's effect on a floor).

## Fewer repeats in the sound, and no constant sound but the music (the cloud chat, 22 Nov 2026)

The sound chat's fourteenth and fifteenth batches, as the game 25.3.22 has them (engine/audio.ts, game/sound_families.ts,
game/world_sounds.ts; `sfx.gd`, `monsters.gd`, `monster.gd`, `town.gd`, `main.gd`):
- **The enemies' grunt and death cry a third as often, by a count** (ENEMY_KEEP): a family's 1st, 4th, 7th … grunt is heard, and
  its 1st, 4th, 7th … death cries out; its others die with the plain sound of one with no voice. Champions always cry. Each of the
  23 voice families now has four takes of its cry on seeing him, its grunt and its death.
- **The hero's shouts and grunts a third as often again** (VOICE_TUNE keep): where the rules would play one, it plays one time in
  three, the wait counted from the one passed over too. Each hero has a new shout and a new grunt (attack_c, hurt_c).
- **Never the same take twice running** where a sound has three takes or more (playTake).
- **The music about a minute round** (MUSIC_PLACES: the town's and floors 1 to 10's walks and fights, `_long`, made by
  tools/godot_music.mjs; the short loops gone).
- **No constant sound but the music** (WORLD_LOOPS off): the floors' background loops, the braziers', the forge's and the ring's
  gone (the 31 loop files too, as from the game). Each place's sounds now and then on their own countdowns (AMBIENT,
  AMBIENT_FLOORS): floors 1 to 4, 6, 7, 8, 10 and 14's; the camp's breeze (three takes) every 13 to 30 s; a brazier's pop every
  10 to 25 s, heard only within 2.5 tiles of one. (The game's braziers in the cult strongholds are not in this copy's floors.)
- `--only=sounds14` (`check_glows.gd`): 8 checks.

## The unique weapons drawn as themselves (the cloud chat, 22 Nov 2026)

- **The heroes' pictures of the released game 25.3.22** (bake eccc11d9382f; since 24 Nov the demon from eight sides, de72bc23a8fd, below; tools/godot_heroes.mjs, read from the published game
  as `scripts/baked_hero.gd` reads it; the packs of a hero kept in packs, one file in the bake since 25.3.22, cut into a sheet each
  here as before): every group, the unique weapons' own among them, and the Warlock's demon a group of its own.
- **Holding a unique weapon, drawn holding it** (art/heroes.ts wornSkin, render.ts heroArt; `skins.gd`, `hero.gd` dress): the
  Mage's four staves, the Ranger's four bows, the Tinkerer's four wrenches, the Brawler's four wraps, the Warlock's four tomes (his
  arm blazing with each too; his demon as ever), the Warrior's three great swords, four axes and three hammers, each only while he is
  drawn with that kind (his tree's war axe or maul, or his great sword). Put down, his own again.
- `--only=skins` (`check_glows.gd`): 37 checks, a picture of each of the thirty.

## Endless mode (the cloud chat, 22 Nov 2026)

- **The endless levels** (game/endless.ts; game.ts endless, nextEndless, power, tough, storyHere; `main.gd` endless): the last
  floor's way home taken, endless mode opens ("Endless mode is open: the waypoint leads on, each level harder. Hardcore."), and
  from then the town's waypoint takes him to the endless level he reached ("E: Waypoint: to Endless 1"). Each is a floor of the
  twenty at random (never the one just beaten), its monsters as strong as its level's depth (21 for the first, one more for each
  after) and 10% more life and damage for each level before it; an elite with two words, a guardian with three. Its card: the
  floor's name, ENDLESS N under it, HARDCORE in the enemy's pink, up 1.5 s longer. No story on it: no quest people or pieces, no
  fallen wordsmith, floor 3's furnace out, floor 5's temple open with no key-bearers, no lesson or quest line; the strongholds,
  the Bells and the bosses as ever. Every way on leads to the next ("Endless 1 cleared"). A death there is the hero's end, Normal
  or Hardcore. What drops goes by its depth (the gold; the pieces and their chances as on floor 20, the game's tables going no
  deeper here); the stranger's too, and the Armourer's and the Mystic's with `loot.gd` VENDOR_REFRESH on (floor 20's tables,
  never above his level: "The vendors' new stock", below); the vendors' shelves with it off are the file's, the same everywhere. Kept in the save; the deepest any hero cleared kept with the stash.
- `--only=endless` (`check_glows.gd`): 10 checks, pictured.
- **The Shaft's Rim, endless mode's town** (game/rim.ts, render/rim.ts; `rim.gd`, `town.gd` rim): his town once endless opens.
  Its layout from the game (tools/godot_town.ts), its look recorded whole (tools/godot_record.mjs rim: its ground, the shaft and
  its stair, the game's own things in its stone, its keepers, torches and posts); what changes on it drawn over that from the
  art's own paintings (tools/godot_rim.ts): the RECORD STONE, a notch for each endless level reached (at most seventy), the
  newest glowing on the visit it is cut ("A notch is cut in the record stone: Endless N."), its name the level reached and his
  best ("ENDLESS 4, BEST 9"); the TROPHIES wall, a mount for each shard of the tablet he holds. He comes in before the gate, the
  pit before him; back by the waypoint, on it. Walking round: the pit's brink, the standing stones and the braziers hold him off
  by their own round, a step at the brink taken round it. THE GATE is a service here ("E: Gate: words for Endless N"): up to three
  spare words laid in its sockets (each a gem of its colour in the gate), the game's rules for them ("One element per dungeon"),
  ENTER ENDLESS N; burned into that level (known in the Lexicon), every monster there carries them, and they pay: +30% items, +25
  rarity, +10% experience each, likelier words. Kept in the save (the stone's last cut, the gate's words; the shards with the stash).
- `--only=rim` (`check_glows.gd`): 9 checks, pictured.
- **The tablet's shards and the portal** (game/endless_key.ts; `shards.gd`, `rim.gd` key): on an endless level the boss of floor
  5, 10, 15 or 20 drops his shard if the account lacks it (TABLET SHARD over it in the uniques' orange, bobbing), taken by walking
  up to it ("A Tablet Shard. 2 of 4 (kept with the stash)."; SHARD 2 / 4 over him): the account's, kept with the stash. Held, they
  hang on the Rim's trophies wall and lie dark in the wordsmith's bench. With all four, the wordsmith sets them ("E: Wordsmith: set
  the four shards in the bench"): they burn, the flare goes up the shaft and the landing opens ("The landing at the shaft stands
  open."), the art's own frames; the tablet used up; walked into, "Down into the light." The landing stays open for that hero.
- `--only=shards` (`check_glows.gd`): 10 checks, pictured.
- **The bottom of the shaft and the Warped Wordsmith** (game/final_arena.ts, act1_rules/wsboss.ts, wsboss2.ts; art/endless_boss.ts,
  render/act1_fx/wsboss.ts, wsboss2.ts; `final_arena.gd`, `act3/wsboss.gd`, `act3/ws_marks.gd`, `act3/ws_paint.gd`): down through
  the open landing to his arena (its layout from the game, tools/godot_final.ts; its look recorded whole, tools/godot_record.mjs
  final), "The Bottom of the Shaft", ENDLESS N, HARDCORE; he waits on his boar across the floor and wakes as the hero comes down,
  as strong as the level reached. IN THE SADDLE the boar's moves (the charge down its lane, wheeling round, winded after; the gore;
  the rear up and stomp, three rings) and his five words take turns, each drawn at random, never the same twice running: POWER's
  hammer crushed down three times on his shadow, FLAME's meteors onto their marks and the floor burning, FROST's five lines of
  spikes and the rime behind them, LIGHTNING's orb drifting after him and zapping, POISON's traps snapping into clouds. Every
  warning before it can hurt, in the bosses' ground-warning pink. HIS RUNES, the Lexicon's own symbols, written at his claw stroke
  by stroke and thrown. AT HALF HIS LIFE the boar's last charge: it dies ("Rest, old friend. Your fury lives in me."), he is thrown
  clear and lands on his feet ("You will pay for this!"). ON FOOT his ten melds, each with its line: his rune and his shade's
  written, wheeling up round each other, melded and driven down, the slam's ring over the whole floor, then the meld itself
  (Eruption, Hailstorm, Thunder, Avalanche, Contagion, Scald, Blight, Fumes, Wildfire, Frostbite), each as the art chat drew it;
  spent between them from half to a quarter, none below. HIS DEATH: he implodes in pink, held at 1 while it plays. His hoard (the
  best drops in the game); "The Warped Wordsmith is undone."; the landing above closes behind him; "The light above is open: stand
  in it to go back up."; stood in it, back at the Rim. His pictures baked a move at a time (tools/godot_bake_moth.mjs wsboss), seen
  truly from each of his eight sides, never mirrored; his numbers, the art's times and tables, his hand's path for his runes and the
  pieces painted ahead (the hammer, meteors, ice, orb, spores, traps and clouds, the Blight's trees) from the game itself
  (tools/godot_wsboss.ts).
- `--only=final` (`check_glows.gd`): 28 checks, 42 pictures (each move and meld, the fall, his death, his hoard).
- **His fight to the title theme** (his words to the sound chat, 14 Nov 2026: “i want to use the main theme for the fight with the
  twisted wordsmith”; `music.gd` `final`, music.json by tools/godot_music.mjs): at the bottom of the shaft the title theme plays,
  from its start, then round between its loop points (94.024 to 162.275 s), at the level music's gain; no fight music over it.
  `--only=finalmusic` (`check_glows.gd`): 3 checks.
- **The fanfare as endless opens** (ui/endless_fanfare.ts, ui/endless_splash_draw.ts, art/endless_stair.ts; `endless_splash.gd`,
  `main.gd` endless_fanfare): the last floor beaten and he in his town, the game waits under THE SPLASH, the art chat's stair with
  no bottom (his pick: “2 The stair with no bottom”): out of the dark the storeys wake one after another down the shaft, each with a
  flash, a kick of the screen and dust off its ledge; the far fire takes; ENDLESS lands on the top of the shaft; THE WAY GOES ON,
  then HARDCORE. 3.2 s, or a press after 0.8 s; then THE CARD, what endless mode is, until GO ON (Enter or Space once it has been up
  half a second). The picture, its stage map and its living pieces from the game itself (tools/godot_splash.ts); laid up as the game
  lays them, pixel for pixel the game's own at every moment pictured.
- `--only=fanfare` (`check_glows.gd`): 7 checks, 11 pictures (the splash at nine moments, the card, the game on).
- **Packs as big as the game makes them** (game.ts fillPack; defs.ts PACK_GROWTH, GATE_TWIN_PACKS; `main.gd` grow_packs): an
  endless level's packs as big as its level has them (5% more for each level past the first, held at double), and with Twin laid
  on a dungeon (at the gate or on the altar) half as big again; each one more one of its own pack's, laid near it, asleep. A word's
  chance held at triple however deep (WORD_GROWTH). In the practice room every talent point (PRACTICE_TALENTS: his “And can I get
  all the talent points in practice mode?”).
- `--only=packs` (`check_glows.gd`): 4 checks.

## Memory: held only when wanted (the cloud chat, 22 Nov 2026)

Asked after the web game crashed on his phone on the later floors (“I was having some bad crashes in the later levels.”; then
“Will this be a problem in godot?”): measured floor by floor (`--only=memfloors`, `check_glows.gd`: what Godot holds in town, at
each of floors 11 to 20 as it begins, once he has been through every room, once he has stood there, and back at its start, and the
final arena; with each figure's pictures held and how near its nearest monster is, written to `<shots>/memfloors.txt`;
`WS_MEM_FLOORS="16 17"` for only those floors). Two things were held that need not be:

- **The item tables** (tools/godot_loot_split.mjs, run at the end of tools/godot_loot.ts; `loot.gd` imbue_options,
  `_piece_of`, `_gamble_pieces`): items.json was 40 MB of text and 687 MB once read whole, before the title screen. Now what a
  word becomes on each piece is read one option at a time as it is asked for (each of its 4,422 options written once, a line
  of text in `imbue.json`, made a thing only when wanted: no `.bin`, which an app's build would leave out), each floor's
  pieces only for the floor of the last drop (`depth/<d>.json`), and the
  stranger's only as he throws (`gamble/<d>.json`). What Godot holds in town: 842 MB before, 194 MB now. Every one of the 12,208
  lists, the 20 floors' pieces and the 20 gamble tables read back exactly as the whole file had them.
- **The monsters' pictures** (`baked_figure.gd` `near`, fetch, collect, whole, let_go; `monsters.gd` NEAR_FETCH 40 tiles,
  NEAR_DROP 52, NEAR_KEEP 10 s; `monster.gd` NEAR_SHOW 30): every floor's own figures were taken in whole as it began, a boss's among
  them though he waits in his own room at its end (the Censor 147 MB, the Scraper 98, the Crier 79, the King 77, the Rat King 73).
  Now a figure's pictures are asked for off the game's thread once one of its monsters is within 40 tiles of him, and let go of
  once none has been within 52 for 10 seconds. A monster is drawn within 30 tiles (past the screen's edge every way it is held: a
  phone upright reaches about 25 at its corners); one come up beside him before its pictures are in waits unseen the few frames
  till they are, for taken in at once the game stood still that long and blows skipped their moments (floor 13's check: 11 or 12
  of 13 so, 13 of 13 now). Pictures asked for and come in are taken into hand at once, and those still on their way when a floor
  is dropped taken off the loader's hands, for Godot's loader holds any it is never asked for again. The Moth's, taken in a move
  at a time, let go of the same way while he is below her tower, and asked for as he goes up its stair (the screen kept dark, at
  most 3 s, till they are in: `act3/tower.gd`). Floor 9's side bosses as before (fetched as their lairs are entered).
- Pictures held as each floor begins, before and now (MB): floor 11 345 / 239, 13 445 / 236, 15 407 / 195, 17 432 / 359,
  19 406 / 230, 20 461 / 276; back at a floor's start after the whole of it has been walked: 11 249, 13 246, 15 195, 16 243,
  17 354, 19 288, 20 288. The final arena 181 / 114.
- Checked: the city's and the High City's (`--only=city --floor=11` ... `20`): 11 to 19 every step as the game's; 20, 23 of 26
  (a grip, a comb and a charge that land in some runs and not in others, with this switched off as much as on; and the trapdoor,
  which some runs does not open after the Moth's death as the game is left paused then, off as on: not yet looked into);
  `--only=lairfetch` 4 of 4, `--only=boss` (floor 3) and `--only=final` 28 of 28.
- `check.json` (assets/words, 399 MB, for the words check only) is never kept in the repository, so it is in no build.

## The night of 22 Nov 2026 (the cloud chat)

His words, going to bed: “Can you do what you just did to my whole game?  Just make sure it's working properly?  Like no
hiccups from beginning to end?”, “And look for things that are wonky or something that's needed that isn't in the game yet”,
“The warlock's demon form is one of the weaker character identities in terms of performance, impact, and fun.  Love his look,
but something about his attacks don't give off massive threatening menacing demon.  That and the skill tree need work.”, “The
warrior has an issue where he starts with the greatsword but would have to pay a talent point to select greatsword.  So maybe
he can swap to axe or hammer at level 1.”, “And make sure the words, talents, and uniques all work together correctly to
augment attacks.  I want things to compound as they are added to attacks or abilities.”

- **The Warrior's weapon, a pre-point** (`talents.gd` is_weapon, spent, pre_point, next_point, starting, swap_out;
  `talents_page.gd` lay_out, draw: the WEAPON row; `inventory.gd`, `hud.gd`): at his words the morning after (“No I mean I don't
  like the trees starting with a weapon swap.  I want the swap to be available but not be part of the talent tree pathing.  Like
  it's a pre-point, something that can be allocated in the talent tree area but before you get into an actual branch”), his
  weapon is no stone of his tree: each weapon's name on a plate at the foot of its own shape on the TALENTS page (his word
  after the first try, a row under the tree with lines fanning up from a rune: “Okay but that looks bad visually so can you fix
  that”: no rune, no lines up from it, the tree come down to fill the page, the shapes of the two weapons he does not hold
  fainter), the one he holds lit; pressed, its card (WEAPON: FREE TO SWAP; SWAP TO IT (NO POINT), or YOURS), his picture made
  again at once with the new weapon in his hands; `--only=talpage` pictures the page.
  The greatsword his as he starts; another in its place at any level, anywhere, so long as nothing more on the old one's path is
  taken (“Undo the greatsword's talents first”). It costs no point: his ten go on the tree's own, the first at level 5, as every
  hero's. The tree begins at each path's own first talents; only his weapon's open.
  `--only=talents`: 83 checks (a new Warrior at level 1 swapping to the axe and back, the row under the tree).
- **What he adds compounds** (`hero.gd` side, word_k, talent_hit; `words.gd` resolve `word_k`): a blow of one of his moves
  was made of everything already, each a multiplier on the rest. What else he sets off now is too: a talent's arc or its
  burning ground, a unique's own blow, a companion's bite, the Golem's coil, the ground a word behind leaves, the last
  words' spirits each take his talents' and his uniques' multipliers on the enemy they strike, his might, and, where they
  come of one of his moves, what that move's words make of its hits. `--only=compound`: one fire hit of a talent's, as
  each thing is added: 9, Power in front 12, and Heavy 19, Executioner 38, The Long Odds 52.
- **The whole game walked** (`--only=smooth`, `check_glows.gd`; `WS_SMOOTH="floor3 floor4"` for some): every place in turn
  (the town, floors 1 to 20, the camp, the Rim, three endless levels, the final arena), walked from room to room at his own
  pace for 24 s each, every frame timed: 5 stalls in all (frames slower than three times the middle and 120 ms over it:
  floor 18 three, floor 20 two), the slowest frame 221 ms (in this machine's software drawing, frames 19 to 89 ms in the
  middle). FLOOR 9'S SIDE BOSSES (the Troll Chieftain's and the Mist Wolf's pictures, 169 and 116 MB), fetched as their
  lairs are entered, are now let go of once he is far, as every figure's: floor 9 back at its start 999 -> 623 MB.
  `--only=memfloors` counts the floor's look, the films and the hero's own pictures as well as the figures'.
- **The Warlock's demon made terrible** (`heroes/warlock.gd` DEMON2, D2; behind its switch, OFF till the demon's new art is in and he has seen it: “Let's wait for the new demon art before anything happens”, 22 Nov 2026;
  `--demon2=1` on for a run): his look kept, every picture of it; CLAW RAKE a sweep through everything in a wide arc before
  it (2.6 tiles), 1.7 of a hit (1.3), what it tears cursed and burning in his hellfire, each rake that lands shaking the
  screen and stopping the world a breath; DAMNING every 4.5 s (6) under every enemy near, not only the cursed and burning,
  their burns paid half as much again, each thrown half as far again and stunned; DEMON STEP's landing half as wide again,
  as hard as a hit, stunning, the ground left burning; DREAD, every enemy within 4 tiles slower by a quarter and taking a
  fifth more from him, and he taking 30% less; THE CHANGE's roar 4 tiles, striking as a rake and stunning all but a boss.
  HIS TREE: Bound Demon no longer keeps him a man (when the demon burns out it tears free and fights beside him 8 s more);
  Terrible Roar's roar half as wide again; Hunger 3 s a kill, Bloodlust 15%, Hellwave every other rake and harder, Damned
  Souls, Hex Chain and Pyre harder, Soul Debt a sixth of his pact. Its hero check 11/11 on and off; on, a rake 16 (10),
  Damning 120 (58), thrown 2.1 tiles (1.3). The film: `--only=demonfilm --cls=warlock` under `--write-movie <file>.avi
  --fixed-fps 30`, with and without `--demon2=1` (docs/mockups/demon2/); it needs `--shots=<dir>`. Since 10 Dec 2026 the pack's
  poison and chill are kept off him in the film (the game washes a poisoned hero green, fx_figures.gd _hero_tint, switch or no
  switch, and the floor is new each run: one film met a Poison Skeleton Champion and the demon showed olive), and what DEMON2 does
  is written to `<shots>/demonfilm.txt`: each part seen with the switch on, none with it off (`DEMONFILM switch on: 0 wrong`).
- Floor 20's stalls, looked at (`--only=smooth` names each as it comes, how much of the frame was the game's own work): 0.17 to
  0.24 s frames, two to fourteen in a walk as the fights fall out, while the Rime Shade, the Order and the Hush in its own shape
  fight near him; the game's own work, not the drawing, and not the monsters' own steps (none over 60 ms): the effects' or the
  ground's work, for a profiler's session to find.
- A GAME IN AN APP: the phone put away in a dungeon, the game waits under the pause panel and comes back as he left it (`main.gd`
  _notification; it saved already, and still does); never in the checks. And what an app's build packs: pictures, sounds and
  `.json` only, so nothing the game reads is kept in another kind of file (the gear options' `.bin` was the one: now in
  `imbue.json`). Not here yet: the app's own build settings (export presets for Android and iOS), his to start when he wants
  the game on his phone.
- The city check's trapdoor (floor 20) keeps him from harm: a blow that took all his life in one frame laid him down, and
  the fallen hero's screen paused the game, the trapdoor's clock with it.
- **The Warrior's Whirl, and the Whirlwind his tree's** (his word, the morning after: “The warrior should start with WHIRL which
  1 spin and does more damage in an AoE around him than a single strike.  Whirlwind should then be the talent point that decreases
  the damage but adds the channel effect for more spins.”; as the game has it, defs.ts SKILLS.whirl, game/talents.ts warriorKit;
  `hero.gd` _begin_whirl1, _land_whirl1, arm; `hud.gd` _skills; `tools/godot_words.ts` now exports `whirl`): his hold, pressed,
  is WHIRL, one spin, his whirlwind's picture gone round once; a fifth of a second in everything within 2 tiles of him is cut for
  1.4 of a Strike, the screen shaken, what the words behind it leave left round him; ready again after 3 s (RIGHT CLICK, WHIRL on
  its button). His tree's WHIRLWIND (gswhirlwind, takeable now) makes it the Whirlwind as before: held, round and round, each cut
  0.55 of a Strike. The checks written for the Whirlwind give him its talent (talents.gd `checks_whirlwind`); `--only=whirl1
  --whirl1=1`: 2 checks (one hold of Whirl cuts the three within 2 tiles once, 14, 16 and 16, not the one 3.4 tiles off, nothing
  more while held; with the talent, about five cuts each in 1.6 s).
- **The attacks changed, each a twig off its branch** (`talents.gd` TWIGS, _twigs): his word the same day (“the different
  weapon attacks are choices not mandatory in the tree.  So swapping from whirl to whirlwind should be a small beach off the main
  tree.  Etc”): the three talents that change one of his attacks are no longer stones on each weapon's main path but small ones
  on a short twig off its first talent, open once that is taken, never needed for the rest: WHIRLWIND off Sweeping Cut, TWIN
  AXES off Rend, TREMORS off Heavy Head. Each weapon's path goes straight on up without them. `--only=talents`: 83 checks
  (Whirlwind not open with the greatsword alone, open after Sweeping Cut; the path on up taken without it);
  docs/mockups/warrior_free_weapon/talents_page_twigs.png.
  EVERY CLASS'S, the same (asked whether the others' should be so: “Yes other tree options of attack swapping should all be
  their own branch off the main paths”; `talents.gd` TWIGS by class, RELINK): THE RANGER's Snare off Wide Traps, Snipe off
  Split Shot, Rally off Wild Companion; THE MAGE's Ball, Beam and Spear off Kindling, Charged and Bitter Cold, each a small
  stone now; THE TINKERER's Contraption off Cluster Vials (no longer the way from Fortune to Mad Mixture: Fortune off Bombs Away
  alone) and Gun Arm (the Golem's cannon for the tesla coil) off Lightning Rod, the first of each of her paths, MARK II, which
  hung off Gun Arm, in its place on the Golem's ring. The Brawler has no talent that swaps an attack; the Warlock's nearest,
  Bound Demon (his change swapped for the demon at his side), is left a big stone, at the end of its path already, nothing
  beyond it.
  `--only=talpage --cls=<class>` pictures a class's page (nothing taken, then its first talents);
  docs/mockups/attack_twigs/.

- **The damage check** (`--only=dmg`, `scripts/check_dmg.gd`; `tools/godot_dmg_gear.ts <ilvl> <file>` for `WS_DMG_GEAR`, and an item
  level 5 one for `WS_DMG_EARLY`; `WS_DMG="ranger warrior"` for some): at his words (“I'd like you to check on damage.  I feel like
  right about the time you get a word in back and in front of your attacks the damage kinda skyrockets. ...”), min/max heroes of
  level 50 with the best floor 20 gear and words for their quick attack, step by step from no words to all four, measured into
  an elite that cannot die and a pack of six on floor 20, and early on at level 10. What came out, and why:
  docs/reports/damage_check_2026-11-22.md.

- **Words add up; attributes give less and less** (`words.gd` WORDS_ADD, ATTR_CURVE, eff_attr; `loot.gd` derive): his word after
  the damage check (“I like the additive bonus to words, but maybe just have attributes have diminishing returns on scaling.  I
  don't like a cap”): the bonuses of the words in front of a move (Power, Heavy, Precise, Thunder's bolt) are added up into one;
  an attribute counts in full to 50 (ATTR_KNEE), then 50 + 100 x ln(1 + the rest / 100) (ATTR_SPAN): 100 counts as 91, 200 as
  142, 340 as 186, 640 as 243, and on, never capped; read by a move's own bonus, every word's growth, and Dexterity's speed and
  critical chance. And (his “Yes” to it after that change's check left the poison at millions) POISON_SPREAD: a poison dose is
  its share of the hit over its 4 s, not each second of them (a quarter as much a second); eight doses still add up, gear's poison
  as it was. `checks/words_check.gd` turns all three off and holds the rest against the game's own: 341479 loadouts, 0 differ.

## Feature complete: the browser game's last features, the fun fixes, the phone (the cloud chat, 22 Nov 2026)

His words: “So now the game runs well, the game is balanced, and with all the classes running at 30fps it looks good.  So now
we gotta make sure it's fun and feature complete and we're good to go”; the list of what was missing
(docs/reports/missing_features_2026-11-22.md), then “Start all that, but I want the level 10 boss named the Drowned Eye.  The
swamp colossus was just a description for the art” (floor 10's boss keeps its name).

- **Splitting breaks every arrow** (`city_words.gd` SPLIT_EACH, `heroes/kit.gd` striking): `--only=split`.
- **The exits' names** over a way out once it opens (`ways.gd`, `stairs.gd` exit_labels, `exit_names.gd`; EXIT_LABELS):
  `--only=exits`; docs/mockups/exit_names/.
- **The fun fixes**: (the Lunge open at level 2, `words.gd` EVADE_AT, made and then turned off at his word: “I don't want the
  dodge in the first dungeon.  I like it unlocking later.”: it opens at 5, as the game has it); the red trolls charge in floor 1's small
  lairs (`monster.gd` CHARGE_SHORT; `--only=charge`); the Carrion Queen's Eclipse ends with her (`act1/queen_marks.gd`;
  `--only=eclipse`); the Colossus's crash slows him (`act1/colossus.gd`, `hero.gd` surge_k; `--only=crash`); Fervor quickens his
  attacks (`melds.gd` fervor_pace); Twin a second blow on the Wilds' monsters and the bosses (`monster.gd` twice_act, TWIN_ACTS;
  `perils.gd` _twin_mark), Vast a move's swing longer and a ring striking as wide as drawn (`monster.gd` _far, VAST_SWING;
  `perils.gd` wide; `--only=twin`); the stronghold altar tells of the hall's waves (`inventory.gd`; `--only=quests610`). The
  skeleton champion's rally on floor 1: none to change (the Godot copy's floor 1 has no champion).
- **A phone's notch and rounded corners** (`main.gd` safe_insets, place_safe): the HUD, the small map and the gear screen kept
  within the phone's safe area, as the browser game kept its canvas (engine/screen.ts env(safe-area-inset-*)), the world still
  to every edge; `--only=safe --phone=2532x1170 --safe=141,0,141,63` (and `--upright=1 --phone=1170x2532 --safe=0,141,0,102`).
- **The app's icon: the wordsmith** (his pick of four mock-ups, docs/mockups/app_icon/: “D, the full wordsmith”): the wordsmith
  writing a rune in the air (the released game's townsfolk pictures, 'wordsmith:act' at its brightest) on the town's night blue,
  the ring's cyan glow behind him; `icon.png` and `icon.ico` (the window's) too. At a phone's sizes (`assets/app_icon/`, at
  whole-number sizes, the art's own pixels kept):
  `icon_1024.png` for an iPhone (no see-through; the rest made from it); `android_main_192.png`, and the adaptive icon's
  `android_fore_432.png`, `android_back_432.png`, `android_mono_432.png` for Android.
- **The Windows app** (his pick, 28 Nov 2026, told his copy on his computer, run from the project's own files, had never played a
  sound while the game itself does: “Yes, make it (Recommended)”): `export_presets.cfg` "Windows Desktop" (Wordsmith.exe beside its
  Wordsmith.pck); `.github/workflows/windows.yml` builds it on GitHub's Linux machines with every update of main (or when the
  workflow changes, or by hand) and keeps it on the run's page as Wordsmith-Windows, with HOW_TO_PLAY.txt. Its saved game is where
  the project's always was (user://, no custom folder), so a save carries over. First build: run 46102677421, 659 MB, its data
  packed here and run with the title's music heard in its recording.
- **The iPhone export** (his word: “My phone is an iPhone”; `export_presets.cfg`, iOS): Godot 4.7 makes the whole Xcode project
  here (`godot --headless --path godot --export-release "iOS" <dir>/Wordsmith.xcodeproj`, with the iOS template in
  ~/.local/share/godot/export_templates/4.7.2.stable/ios.zip); the app itself (.ipa) is made from it on a Mac (xcodebuild).
  Held sideways; the checks' data left out (the game's data 620 MB); the team ID and bundle identifier stand-ins until his
  Apple developer account. ON ONE OF GITHUB'S MACS (`.github/workflows/ios.yml`, run by a change to it or to
  `.github/ios_build.txt`; macos-26, Xcode 26, which Godot 4.7.2's template needs: Xcode 16.4 could not link it): Godot makes
  the Xcode project there and Xcode builds it, not signed yet: run 2, 22 Nov 2026, BUILD SUCCEEDED, Wordsmith.app 690 MB, in
  about 10 minutes. SIGNED AND SENT TO TESTFLIGHT since 28 Nov 2026 (his Apple developer account's key in the repository's
  secrets; archived unsigned, signed for the App Store at the export, so no phone need be registered): a change to
  `.github/ios_build.txt` on the branch makes a build, about 12 minutes, and Apple offers it on his phone some minutes after
  (builds 6 to 12 on 29 Nov: the safe area, the tappable LEVEL UP and use buttons, the gear screen by finger, the ship list's
  floor 2 and walls, the Golem alive from eight sides (tinkerer_look.gd LIVELY, on), the chained foe's signs in his words
  (chained_rare.gd SIGNS, on)).
- **The Android app, for Google Play** (his word, 25 Nov 2026, asked what to start next: “How about the app for google play
  store?”; then, asked about the account, “Not yet, I'll make one (Recommended)”, and for testers, “Friends have them”).
  `export_presets.cfg` "Android": the Play bundle (.aab) built with Gradle, arm64, target Android 16 (API 36, as Play asks of new
  apps from 31 Aug 2026), from Android 7 (API 24), held sideways, the wordsmith icon (plain and adaptive), package
  `com.wordsmithgame.wordsmith` (as the iPhone's). ON ONE OF GITHUB'S LINUX MACHINES (`.github/workflows/android.yml`, run by
  a change to it or to `.github/android_build.txt`): Godot 4.7.2 and its Android templates, the SDK's Android 16 platform, the
  Gradle build; run 1, 25 Nov 2026: built in about 8 minutes, 601 MB: the app's base 26 MB, the game's data in an install-time
  asset pack (Godot 4.7's own `assetPackInstallTime`) 599 MB, under Play's 200 MB a base, 1.5 GB a pack, 4 GB in all. Signed with
  a key made for the run and thrown away: the upload key waits on his Google Play account (the repository is public, so the
  key never goes into it). His steps, the store text and the road to going public: the doc “Wordsmith on Google Play”
  (https://claude.ai/artifact/H6PTRKJ7E5VFjDDj8rU58e). `--touch=1` (`main.gd`): any check's pictures as a phone shows them (TAP,
  HOLD, SWIPE), for the store's screenshots; `docs/mockups/play_store/`: the 512 icon and two banners for his pick (“B, the
  whole scene (Recommended)”). THE STORE'S SIX PICTURES, `docs/mockups/play_store/screens/` (and `screens_sheet.png`), taken by
  `--only=store --scene=<chained|queen|wilds|king|town|gear> --cls=<hero> --shots=<dir>` (`scripts/check_store.gd`): the Warrior,
  the Mage and the Ranger only (his words: “I want the sell the warlock, tinkerer and brawler for $0.99 so I'd like to keep the
  pictures to the first three classes”); every word slot filled; the Mage facing us in town; the Wilds in Echo Canyon; the Ranger
  not using his Volley in either of his. His yes, 25 Nov 2026: “Looks good”.
- **Delve Deeper** (`main.gd DELVE`, switch; his words, 25 Nov 2026: “I think I want endless to have a button that says delve
  deeper that makes the content harder and more rewarding.  It can't be reverted, so going to a harder difficulty is permanent.
  You can stay on one difficulty as long as you want, but the deeper you go, the better the loot.  I want players to be able to
  fight the end end boss multiple times”; his picks: “At the Shaft's Rim (Recommended)”, “Medium (Recommended)”, “Any boss, 1 in 3
  (Recommended)”). On, an endless level is no harder than the one before it; how hard is the hero's DEPTH (`delve`, from 1, saved
  with the run; `best_delve` the account's), raised only at the Shaft's Rim's record stone ("E: Record stone: delve deeper to Depth
  2"; used once it says what it does and that it can't be undone, used again within 5 s the hero goes a depth deeper, for good;
  its name "DEPTH 2, ENDLESS 14"). Each depth: monsters a third stronger (life and damage, `endless_tough` = (4/3)^(depth-1), the
  final boss too), finds as three endless levels deeper (`endless_power`), 15 more magic find on an endless level (`delve_mf`),
  experience by the finds' depth. The Tablet Shards stay the bosses' of floors 5, 10, 15 and 20 (his word: “Wait no I want that
  to stay on just the 5,10,15, and 20 bosses”). Off, endless is as it was (10% a level). How it is shown is being redone (his
  word on the record stone's first pictures: “I think we can do better than that”). HOW IT IS SHOWN, his words, 26 Nov 2026: “Maybe
  some sort of UI on the stone that shows the leaderboard for depth per class.  And a delve deeper button on the door?  So when
  you're putting in your words you can make the choice”; his pick, “My bests now, online later (Recommended)”: the Rim's gate page
  (`inventory.gd _gate_depth`) shows the hero's DEPTH and what it does, and DELVE DEEPER beside the way in (pressed once it asks,
  CONFIRM DEPTH N, for `DELVE.confirm` seconds by the clock; pressed again, a depth deeper); the record stone opens his deepest with
  each hero (`main.gd delve_best_by`, saved with the meta as `bestDelveBy`; `inventory.gd _rec_side`), deepest first, then by the
  last endless level cleared there, the hero he plays lit. Everyone's scores online wait for his Play account (Google Play Games).
  ON at his yes, 26 Nov 2026: “Yes, and the first time you use the door, I’d like it to explain the delve and the door mechanics.  Or
  have a “speak to the wordsmith” to explain what’s going on”: the first time the gate's page opens, the wordsmith's word on how it
  works (its dungeons, the words burned in, the door's own words, the depth, the record stone; `inventory.gd _gate_help`,
  `main.gd gate_taught` kept with the meta), GOT IT to the page; its ? says it again.
  Check and pictures: `--only=delve` (`check_delve.gd`, 16 checks); `docs/mockups/delve/` (`delve_door_and_stone.jpg`,
  `door_delve_0_help.png`).
- **The five weakest floors remade** (`main.gd LEVELS2`, ON at his yes to the pictures, 26 Nov 2026: “Yes, all five (Recommended)”; the browser game's `src/game/levels2.ts`, its map-maker for
  them; his words, 25 Nov 2026: “And I'd like you to look at our level design, find the five weakest levels, and make changes”;
  his pick of the five and their changes: “Yes, these five (Recommended)”). On (or `--levels2=1`), floors 1, 7, 8, 10 and 19 are
  read from `assets/floor<N>v2/` and their looks from `assets/looks/floor<N>v2*` (`files_of`, `dir_of`): 7, two side ledges (a
  vultures' nest with three chests, a lookout held by a champion's pack) and two packs on every leg of its trail; 8, a second way
  round the rock between two of its areas, meeting the first again, and a side cave (a champion's pack, a chest at its back); 10, a
  second way across the fen by two islands of its own, and a sunken shrine (its chests among the statue's head, broken columns,
  fallen drums and a broken stair); 1, a small fight in every corridor leg of 8 tiles or more (66 monsters to 99) and a side
  crypt (two sarcophagi, burial niches, one chest); 19, twice the packs (14 to 28), the palace guard and the footmen among its
  own, and an armoury wing off the hall before the throne (a yellow pack and two more, the racks, armour, anvil and war table,
  its chests). Off, every floor is as it was (each exported with the switch off and compared, the same). Made by
  `WS_LEVELS2=1 WS_OUT_SUFFIX=v2` on `tools/godot_export.ts`, `godot_holds.ts`, `godot_boss_ground.ts` and (floor 1)
  `godot_looks.ts floor1`, the looks by `tools/godot_record.mjs <N> --suffix v2` on a page built with the switch on; the floor as
  it is beside it remade, `python3 tools/level_compare.py <N> <out.png>`. Check and pictures: `--only=levels2 --levels2=1
  --floor=<N>` (`check_levels2.gd`); `docs/mockups/levels/`.
- **The speed and tank test** (`check_speed.gd`, `--only=speed`, with `WS_DMG_GEAR=<tools/godot_dmg_gear.ts 20>`; his words, 26 Nov
  2026: “Give me a speed test to see which class can finish a level the fastest.  And which class can get the tankiest.  And a
  breakdown of the builds and why”). Each class at level 50 with the damage check's chooser (its build led by lightning), floor
  19 cleared by a plain autoplayer (the nearest monster by the walk grid, quick attack and hold, the evasive move to cover ground;
  it waits out a portcullis), as the game has it and with every monster a thousand times as tough; and each class's toughest
  build (the same chooser on what he can stand) among seven of floor 20's own that cannot die, striking fifteen times as hard.
  Results and builds: `docs/tests/speed_tank_2026-11-26.txt`. It found the app's resistances uncapped (fixed: 75%, `loot.gd`).
- **The balance fixes from the speed and tank test** (his pick, 26 Nov 2026, “Fix the balance (Recommended)”; ON at his yes to
  the numbers: “Yes, both (Recommended)”). THE THREE DEFENCES EVENED (`loot.gd` DEFENCE_EVEN): every point of Dexterity is 0.8
  of his own dodge and every point of Intelligence 2.5 of his own barrier, as every point of Strength is 3 of his own life; before
  it every toughest build was all Strength and heavy armour, his dodge at 1%. THE BIG ONE NOW AND THEN (`heroes/tinkerer.gd`
  BIG_ONE_WAIT): the Tinkerer's every fifth vial still knocks everything down, but no sooner than 3 s after the last, so that
  what is near her can strike again (before, she threw so fast that nothing near her was ever up: she could not fall). Her
  toughness before and after and every class's: `docs/tests/speed_tank_2026-11-26.txt` (AFTER THE FIXES); measured by
  `--only=speed` with `WS_BIG_WAIT=0|1` and `WS_DEF_EVEN=0|1` to set either switch for a run.
- **The Brawler remade** (`heroes/brawler2.gd`, its switch `on`, ON at his “Can you just update the game?”; his ideas, 26 Nov
  2026: “it takes three taps to fill one of his globes with a punch.  Then have a branching talent tree where one way has a single
  tap fills a globe, and the other has attack speed modifiers now affect crit damage at 200% or something like that”, and “his
  swipe can be something like an interrupt to the combo, but whatever globe is next is now added to the swipe, so either a flying
  double hamerfist or a flying knee”; a kick globe from one hold, his pick “One hold fills it (Recommended)”). Every tap a punch as
  before, every third lighting a punch globe; every hold a kick, lighting a kick globe; lit globes kept till spent or 3 s with no
  blow. A swipe breaks off what he is doing and spends his jump: a globe lit, he flies up to 3.5 tiles past the move's own carry at
  the enemy where it points with the first (a punch globe the flying double hammerfist, a round blow driving back and staggering all round where
  he lands, none knocked down (his “Just don’t have them fall over?”); a kick globe the flying knee); none lit, the hop as before. No fire globes. The fork off Stiff Jab, one side only:
  Quick Hands (every punch a globe) or Heavy Hands (no faster; each 1% of attack speed 2% more critical damage). Knockdown, Launcher,
  Fire Starter, Stoke, Hang Time, The Full Set, Thunder Knee and Light Feet bent to fit (`brawler2.gd` TEXT; `talents.gd` tree).
  THE TWO FLYING MOVES' ART is the art chat's, at his word: “Send the hammer fist and flying knee to the queue and art chat.  I don’t
  trust you to do it” (the queue's `draw-brawler-hammerfist-and-flying-knee`); drawn by the art chat (his “Yes, both are right (Recommended)”)
  and baked in (bake 3f38aadafd8f, his groups alone; `tools/godot_veteran.ts`: 13 moves); without them the uppercut's and the knee's
  frames stand in (`brawler2.gd` ART). Check: `--only=brawler2` (`check_brawler2.gd`, the switch on for it alone); the speed test with
  `WS_BRAWLER2=1 WS_B2_FORK=vquickhands|vheavyhands`.
- **Stuns made rare** (`monster.gd` STUNS_RARE, ON at his “Both on (Recommended)”; his words, 26 Nov 2026: “Looks for instances of stun.  Only the
  biggest and strongest hits should stun.  Stagger is something that can be more common.”; stuns on the hero too, “Yes, both
  ways”). Every stun on a monster is a stagger (its attack broken off, half a second at most, an elite half that, not again for
  a second and a half after) but the biggest hits' (`big`): The Big One, the Warlock's demon landing and its roar, the Bulldozer, the
  Smash's built-up stun and the hammer's, Shieldwall's burst, the Drowned Arm's slam, the Brawler's flying blows, the Ranger's
  trap's hold, Sundial's stop. On the hero: a monster's meld that held him still (`hero.gd hold_by_meld`) and a monster's Shiver
  slow him a moment instead; the bosses' holds and grabs as they were. Check: `--only=stuns` (`check_stuns.gd`).
- **The critical Brawler** (`check_crit.gd`, `--only=crit` with `WS_DMG_GEAR`; his words: “Now build a Brawler that gets 100% crit
  chance through items and gear and maximizes crit damage.”): the damage check's chooser going by his critical chance first, then
  its damage, Heavy Hands taken; and beside him the remade Brawler with Quick Hands and the Brawler as he is, chosen by damage.
- **Critical hits 2.5 times a regular hit** (`loot.gd` CRIT_DOUBLE, ON with the stuns at “Both on (Recommended)”; his words, 26 Nov
  2026: “See there's the problem.  A crit should be at least double a regular hit”, then “Maybe 2.5x”): a critical's base is 150%
  more (1 + 1.5 times a regular hit) where it was 50%, his gear's critical damage added to that.
- **Heavy Hands three ways** (`brawler2.gd` HEAVY_MODE, "add" as first written until his word; his idea, 26 Nov 2026: “That would
  take a normal crit 2.5 times your regular damage up to 5 times your regular damage. Then you're multiplying that by your crit
  damage percent”). k his attack speed's pace (2 at +100%, the most): "add", each 1% of attack speed 2% more critical damage, added;
  "whole", his whole critical k times as hard; "base" (his), the base critical k times as big and his gear's critical damage
  multiplying it. Fought (`--only=heavy`, `check_heavy.gd`, with `WS_DMG_GEAR`; `WS_HEAVY_FULL=1` everything he has, punches, kicks
  and flying blows, 18 s into one elite): his way 2.42 times Quick Hands, the main chat's 1.26, as written 0.66
  (`docs/tests/heavy_hands_full_2026-11-27.txt`, its bar graph `heavy_hands_full_fight.png`; the math as a film,
  `docs/mockups/heavy_hands/heavy_hands_math.mp4`, `tools/heavy_hands_video.py`).
- **The cloth Cowl and Slippers** (the art chat's pictures, his “Yes, both are right (Recommended)”): the Barrier gear's head and
  feet (Linen, Silk and Velvet Cowl for the helm, Linen, Silk and Velvet Slippers for the boots: `src/game/items.ts`), cloth by
  their names (`loot.gd base_family`), so Barrier and a little cooldown recovery built in; the loot baked again
  (`tools/godot_loot.ts`).
- **Every level's own stronghold front** (the art chat's, `src/art/hold_fronts.ts`, OWN_FRONTS; his words: “Endless mode is adding
  strongholds to every level, and I need the facades of the strongholds that you go into to match each of the levels.”, then “Yes,
  story and endless alike (Recommended)” and, 25 Nov, “Yes, switch them all on (Recommended)”). The endless strongholds' gate at the
  map's edge is the front of the level it stands on (`act1/altar_rooms.gd` `_gate_key`; `tools/godot_altar_room.ts` front_<floor>
  and its turned twin front_<floor>_y; 18 of them, 6 and 8 keeping the Quarry's gatehouse and the waystation's gate). The story's
  strongholds on 7, 9 and 10 have theirs and their courts in their own stone in their floors' recorded looks
  (`node tools/godot_record.mjs 9`, `7 --suffix v2`, `10 --suffix v2` on pages built afresh; each the same level as its layout).
  Checks: `--only=altarrooms`; `--only=holdfronts` (`check_hold_fronts.gd`: each story stronghold on 7, 9 and 10 pictured from
  its yard).
- **His computer's findings, 27 Nov 2026** (`check_pc_fixes.gd`, `--only=pcfixes`). BARRIER ONLY WITH BARRIER ON HIS GEAR
  (`loot.gd` derive; his words: “if you have no barrier on gear i dont think you should have just because you have 1 point of
  int”): Intelligence's own barrier (DEFENCE_EVEN) only when his gear has some; and Dexterity's own dodge the same, asked
  whether Dodge should go so: “does strength give armor?  i dont think so” (Strength gives life, no armour). AUTO AIM WITH A MOUSE (`touch.gd` mouse_aim, the
  pause panel's ATTACKS switch on a computer; his words: “and no options for targetting like auto aim”): WHERE YOU POINT (the
  mouse, as before) or AUTO AIM (each blow at the enemy the aim help locks onto, the gold ring round it; none, the mouse), kept with
  the device. A COPY NOT IMPORTED (`main.gd` _not_imported, IMPORT_SAMPLE): run from the project's files before Godot has imported
  them, or after an update without importing again (a few key files checked against what Godot last imported of them), the game
  says so plainly over everything and how to put it right, in place of an all but empty game (his: “floor 1 has nothing except
  torch glow”, “i dont think i heard an music or sounds at all”). THE WINDOW FITS HIS SCREEN (`main.gd` _ready, _fit_window,
  _watch_window; his “k it runs but the aspect ratio is off”, asked how, “Cut off”, and “i cangt minimize, theres no line or e x in
  the top right”: a 1920 by 1080 window on his screen, its title bar off the top): on a computer the game opens maximized, or, where
  the system will not, no bigger than the room the screen has for it; and it is fitted again (fit_screen) whenever its window
  changes size, the splash and the start screen holding the game or not. SET DOWN ON OPEN FLOOR (`main.gd` _open_floor_near; his
  “Coming back up the town from level 1 gets me stuck and I can't move”: the spot by the top of the town's stairs was the stash's
  tile): where an arrival's spot is not ground he may walk, the middle of the nearest tile that is. Check: `--only=townup`
  (`check_town_up.gd`: up from floor 1 by its gate, then each way held a second). A MOVE OPENING WITH A LEVEL CALLED BY ITS OWN
  NAME (`hero.gd own_move_id`, the news and the HUD's NEW MOVE; his “when i have the hammer selected form lvl1, when i level up it
  says "unlocked whirlwind" when earthquake is unlocked and whirlwind isnt even what it unlocks with sword at lvl2”): his weapon's
  or his tree's move in that place (the greatsword's Whirl, the axe's Axe Throw, the hammer's Earthquake), the Warlock's own while
  he is the demon. Check: `--only=movenames` (`check_move_names.gd`).
- **The map's icons for what he finds** (`minimap.gd` MAP_ICONS, ON at his yes to their pictures, “Yes, turn them on
  (Recommended)”; his words, 27 Nov 2026: “And work on the minimap.  It's really a relic of insanely early builds of this game.  It
  can have way more functionality”, his pick “Icons for what you find”): small pictures in place of the dots, on the small map and
  the large one: a chest, the waypoint, the way down, the way home, a stronghold (the cult's red while its altar waits, grey once
  taken), a bell (the Muffled Bell, the bells to ring), the fallen wordsmith, a boss (a skull), a rare pack (a crown), a prize
  carrier (a gem); the large map's legend the icons on it. Pictures: `docs/mockups/map_icons`, `--only=mapicons`.
- **The player's sweep** (`check_sweep.gd`, `--only=sweep`; his “K I need you to go through the game and find fixes like these I
  made tonight”): every way into every place set down on open floor and able to walk off (51 of them; `WS_SWEEP_PART=arrivals`),
  and from level 1 up each move opening named as its plate names it, for each class (`WS_SWEEP_PART=levels --cls=<class>`).
- **The weakest melds brought up to the art rules** (the art chat's `art/meld-rules-check-all`, his “Bring them in
  (Recommended)”; his ask, 26 Nov 2026: “I’d like you to look at all our melds and find which are weakest compared to our art and
  animation ruleset.  Then bring them up to our standard”). The 30 weakest (the city's melds that slow, curse or hold) and 14 more
  painted again; 26 melds whose own moment never played on a monster that carried one now have it. Read first:
  `docs/mockups/meld_rules_check2/README.md`. AND, STUNS BEING RARE, the melds that work on the stunned work on the staggered too
  (`monster.gd held_still`; his “Work on staggers too (Recommended)”): Standstill, Anchor, Gravity, Burden, Charge, Mire, Anvil,
  Pressure Point, Daze and Marrow; Standstill's, Anchor's and Gravity's longer stun a longer stagger, never a stun. Checks:
  `--only=words --cases=m52:<ids>` (the 80 touched: 152 of 154, the two left being Standstill's and Anchor's, then these ten 20 of 20).
- **The Hannar Manor Games splash** (`scripts/splash.gd`, `main.gd` SPLASH; the art chat's; his ask, 26 Nov 2026: “I’d like a title
  splash screen before the wordsmith title screen.  I’d like it to fade up from black.”, his pick “White”): the film
  (`assets/splash/hannar_manor_splash.ogv`, 6.6 s) over black as the game begins, the game held still behind it, a tap skipping it,
  the start screen coming up from its black; not in the checks' runs, `--splash=0` to begin without it. Check: `godot --headless
  --path godot -s res://checks/splash_check.gd`.
- **Six enemies made livelier** (the browser art's `src/art/enemies8.ts` ENEMIES8, ON at his yes to the second pictures, 26 Nov
  2026: “Yes, put them in (Recommended)”; his words: “Next Find the 8 weakest enemies and work on them.  Weakest in terms of their
  animations and look.”). The skeleton marksman breathes as he waits and swings more in his stride; the Shade rises, sinks and
  rolls, its arms drifting and its tails whipping, and leans hard into its glide; the cultist takes real steps under its robe,
  the hem swinging, the flame flickering; the high priest's censer swings standing and walking, his steps showing; the scribe
  steps under its robe, and in its death its hands go up to the splitting mask and its arms lie along its body (his words of
  the old one: “The elbows shouldn’t flare out like that”); the swan pumps its head with each step and beats its wings. The
  skeleton and the bone archer stay as they were, his word: “Honestly I like the old shamble for the skeletons”. Baked into
  `assets/monsters/` (`cultist`, `priest`, `shade`, `marksman`, `scribe`, `swan`) by `node tools/godot_bake_figures.mjs
  cultist,priest,shade,marksman,scribe,swan`, the same frame counts as before. Check: `--only=enemies8` (`check_enemies8.gd`);
  pictures `docs/mockups/enemies8/`.
- **The human enemies' voices** (the queue's "Make voices for the human enemies"; `monster.gd VOICE`). The cult of the first
  floors (the Cultist, the Dagger Cultist, the High Priest, the Chanter, the Firepot Thrower) share one real voice, his pick,
  25 Nov 2026, “Yes, two takes each (Recommended)”: its shout as it first sees the hero ("Heretic!"), its grunt on a big hit, its
  death cry, two takes each (`assets/sound/cult_*.mp3`, made by ElevenLabs with the voice Malakor, eleven_v4, 122 credits;
  trimmed and levelled to the other families by `tools/godot_enemy_voice.sh`; to hear: `docs/mockups/enemy_voice/cult_voice.mp3`).
  The High City's soldiers (the Footman, the Crossbowman, the palace guard, the queen's guard, the king's knights) are Hushed:
  the city watch's wordless sounds, breath, cloth and armour, his pick, “Watch's sounds (Recommended)”.
- **The heroes for sale** (`scripts/shop.gd`, `scripts/play_shop.gd`; his words, 25 Nov 2026: “I want the sell the warlock,
  tinkerer and brawler for $0.99”; asked, “Yes, start them (Recommended)”, then to the pictures, “Yes, that's good
  (Recommended)”, and to the price, “$0.99 each (Recommended)”). The Warlock, the Tinkerer and the Brawler, each bought once
  for $0.99 in the Android app through Google Play, kept for good on every save. On the class cards (`class_cards.gd`) a hero
  for sale and not bought has a padlock and its price in its card's top left corner (the padlock alone on a card too narrow,
  held upright); chosen, CONFIRM is BUY and the price, and the line over the foot says "Unlock the <hero>. Yours to keep, on
  every save."; BUY brings up Google Play's own purchase sheet; bought, UNLOCKED a moment and CONFIRM back. Pictures:
  `docs/mockups/paid_heroes/`. Locked only where there is a shop to buy from: the Android app with Google Play (or the
  checks' stand-in, `--shop=fake`); a build with none (the computer) has all six open. What is owned is kept in
  `user://owned.cfg` and asked of Google Play again each time the game starts (a hero bought is the player's on a new phone; a
  refund takes it back). The Play products: `hero_warlock`, `hero_tinkerer`, `hero_brawler` (one-time products, $0.99, made
  in Play Console once his account is open). Google's billing plugin for Godot (godot-sdk-integrations, 3.3.0, the Godot 4
  line) is fetched by the Android build (`.github/workflows/android.yml`) into `godot/addons/` and switched on for the export
  there; it is not in the repository. Check: `--only=paid --paid=1 --shop=fake` (`check_paid.gd`).
- **The chained rare** (new to the Godot game, not in the browser game; `scripts/chained_rare.gd`). His words, 22 Nov 2026:
  “Adding a new mechanic for the first five levels of wordsmith.  2-5 in the campaign, in all relevant levels in endless.  A
  chained immobile rare enemy.  He has his words plus a bonus word above him.  He will drop the guaranteed word above him if you
  tap him to unchain and fight him.  Or you can leave him if you don’t want to interact with it at all.” Read as: one on each of
  floors 2 to 5 once the ring is lit, and one on every endless level that is one of floors 1 to 5. One of the floor's own
  yellow-pack leaders' kinds alone, in one of its ordinary rooms (off the way through first): his yellow name, two of the floor's
  words (three from depth 10) and the bonus word as well, twice an elite's life (8 times his kind's; an elite alone has 4, a
  pack's leader 3), and over his head the rune of the bonus word (his words: “I want him to have the word above him as well.
  It’s got to be tough”; “I think he should have at least double the elite bonus health”). Three iron stakes and their chains to a band at his waist, painted in code;
  he turns to the hero and now and then heaves at them (rattling). Held, he never wakes, is out of every blow's reach
  (`monsters.gd shut_in`), is never locked onto and strikes at no one. A touch on him walks the hero to him and breaks the chains
  (`touch.gd _spot_at`, errand "chained"); E within 2.4 tiles too ("Break the chains"). The links fly, and half a second later he
  fights as any elite; killed, he always leaves the bonus word (`loot.gd on_kill`), on an endless level's floor 1 as well.
  ONCE PER FLOOR (his pick, asked whether he should come back each time a floor is laid fresh: “Once per floor”): beaten on a
  floor of the story he is never chained there again for that hero (`loot.gd chained_beaten`, in his save); freed and left alive,
  he is back the next time; every endless level has its own. `--only=chained --shots=<dir>` (38 checks, and pictures held,
  heaving, snapping, free); `--only=chained_film --shots=<dir>`
  with `--fixed-fps 30`, a film of it frame by frame (both run under `xvfb-run -a ... --rendering-driver opengl3`).

- **Strongholds on any endless level: the cult's gate at the map's edge** (`scripts/act1/altar_rooms.gd`, the floors 6 to 10
  strongholds' own rules, `act1/holds.gd`; AltarRooms.ON, on at his yes to the pictures, docs/mockups/edge_gate/, 25 Nov 2026:
  “I have art chat making new stronghold entrances for all levels, but yes switch them on”). His words,
  23 Nov 2026: “In endless mode I want multiple chained and stronghold encounters per level”. Shown the altar sealed in one of a
  floor's rooms (docs/mockups/altar_room/), his “Why wouldn’t you just put the door on the edge of the map?  Why is it in the
  middle of the area?”; asked whether to do it as floors 6 to 10 do, his pick, 25 Nov 2026: “Gate at the edge (Recommended)”.
  On an endless level of a floor with no strongholds of its own (floors 6 to 10 keep theirs), two of the cult's gates, each the
  Wilds' redoubt gatehouse (`art/floor6.ts gatehouse`, baked by `tools/godot_altar_room.ts` -> `assets/altar_room/`) in a wall at
  the map's edge, nothing walked behind it, its court of flagstones, the altar, braziers and banners before it. A wall along y has
  the gatehouse and altar TURNED: painted in the world's light turned across, then turned over (`art/floor4.ts inLight`), never a
  picture flipped as it is (his art rulebook, Figures 7: the light still falls from the upper left). The gatehouse stands in
  strips, each sorted where along its wall it stands, so he walks in front of its near end and its far end stands in front of
  the wall beyond. Words laid and the door opened: the altar gone, and through the doorway, the screen dark, he is in one of the
  Wilds' own halls (`tools/godot_edge_halls.mjs` -> `assets/altar_room/halls.json`, their looks moved where they are laid:
  look.gd `shift`), laid in rows the floor grows past its south edge as it is laid (floor_map.gd `grow_south`; every tile keeps
  its number), the floor's look put away while he is in it; five waves of the floor's own packs rise out of rifts there, then a
  hall's reward; out by its threshold he is before the gate again. Siege burned in, twice as many, as many as the floor's edges
  hold (floors 6 to 10: beside their own, away from their gates, yards and halls). `--only=altarrooms --shots=<dir>` (12 checks;
  `--cases=gate` the first gate alone, `--cases=city` floor 13).

## The 52 designed melds and the 11 level 2 runes (the cloud chat, 23 Nov 2026; switched off until his yes to the films)

His order for them, 23 Nov 2026: “Create the melds, name them, figure out what they do front, back, crafting, and on enemies, then
design the rune, then the animations”; “Let's start with 6-10 words melding with 1-5 words”; “I also want all level 1 runes to meld
with themselves to level 2”. Each step had his word: the effects (Twin's Melds, Floor 6–10 Melds: “Good”, “Good”), the stones
(docs/mockups/meld_runes: “Good”), the animations (Twin's Meld Animations, Floor 6–10 Meld Animations: “Okay sounds good”, “Good”).

- THE TABLE: `assets/words/melds52.json` and the stones' sheet `melds52.png`, made by `tools/melds52/make.py` from the approved
  texts (`tools/melds52/docs_twin.txt`, `docs610.txt`), the stones (`docs/mockups/meld_runes`) and the twists' numbers
  (`tools/melds52/tune.json`).
- `melds52.gd`: the switch (`Melds52.ON`, off), the table merged into the words' own, the bench (two runes make each meld, two of
  one of Twin, Leech, Volatile, Precise, Frenzied, Guarding, Lasting, Fleeting, Vast, Swift or Heavy its level 2), the stones under
  the loot's and the HUD's sheets, and what each makes of a move's numbers and its page's lines.
- `melds52_rules.gd` (the hero's `m52`): each twist at work on his moves, hooked into his blows, kills, boosts, the ground his
  moves leave, his shield, his speed; `foe_melds52.gd`: each on a monster that carries it (foe_words.gd hands on to it).
- `fx_melds52.gd`: each one's moment in the fight, from the two animation docs, out of the effects' own pieces in its colour.
- Gear (loot.gd melds52_options): one property of each of its two runes, each a quarter weaker; a level 2 rune its rune's, half again.
- `--only=words --cases=m52`: the bench (on and off), the 23 melds as they were, the stones, the gear, and each of the 63 in front of
  the Strike and behind it (its name, its line, the blow landing, its twist seen): 126 of 126. `--cases=m52film`, with
  `--fixed-fps 30`: a film of each meld, in front, behind and carried by a monster (ffmpeg makes each into an mp4).

- THE CITY'S MELDS (his “Let's get some more melds in”, 24 Nov 2026): Floor 11–15 Melds, his doc
  https://claude.ai/artifact/CMMUpdDX2f9DwDPe8avGqQ: the city's five runes (Pulling, Splitting, Hexing, Stilling, Binding) with
  the floor 1–5 runes and with each other, 45 melds and 5 level 2 runes (his “Good”; the first, Implosion, renamed Maw, as the
  game has Implode). The stones: docs/mockups/meld_runes3 (his “Yep good”). The animations: Floor 11–15 Meld Animations,
  https://claude.ai/artifact/BnhngFXn84WWNcRkKMnGDd, checked against his Art Rulebook at his “Remember to follow the rules for
  art and animations” (his “Good to go”). Built behind a switch, `Melds52.CITY_ON` (off): in the same table, melds52.json
  `city` (tools/melds52/make.py from tools/meldscity/docs_city.txt); the twists meldscity_rules.gd (the 52's `m52.y`), hooked
  into the city's words' own moments (city_words.gd pull_in, split_first, _copy_hit, throw_shards; wakes.gd _snare; hero.gd
  _wake and its hold); on monsters foe_meldscity.gd (from foe_melds52.gd, and a split's halves from monster.gd _split); the looks
  fx_m52p_city.gd (its holds in fx_melds52.gd HOLDS; Frostlock and Constellation in Frost's blue on a monster, fx_m52kit.gd ICY).
  `--only=words --cases=m52:<ids>`: the bench (off none of them, on all 143 and 16), stones, gear, and each of the 50 in front and
  behind, 100 of 100; `--cases=m52film:city` (with `--fixed-fps 30`) films the 45 (their set-ups: cursed, slowed, held, chilled;
  behind, a vortex's end waited for, a skeleton walked onto each snare). Stagnation's twist was made one that shows: while the
  slow holds, the poison does not wear off (meldscity_rules.gd step). All 45 filmed (every monster moment shown, no script
  errors) and put on one page for his yes: City Meld Films, https://claude.ai/artifact/C6a3KHBrT98YMvi4YpKAD9
  (`python3 docs/mockups/meld_films/page.py <films> <out> city`; the films are not kept in the repository, 40 MB). ON at his
  “Yes” to “Want me to switch them on?” (24 Nov 2026): `Melds52.CITY_ON` true.
- THE CITY'S RUNES WITH THE FLOOR 6–10 RUNES (his “Then finish the melds”, 24 Nov 2026, the next group his Floor 11–15 doc
  named): 44 melds (Implode, Pulling and Volatile, the game had already), designed (tools/meldscity/docs_city2.txt), their stones
  (docs/mockups/meld_runes4), in the same table (melds52.json `city2`, tools/melds52/make.py), behind `Melds52.CITY2_ON` (off). Their
  twists meldscity2_rules.gd (the 52's `m52.y2`, and handed on to from each moment of the city's words through meldscity_rules.gd
  `z2`: the drag, the copies and their speed and targets, the shards, the hold, the snare, the grounds; Twin's second strike through
  melds52_rules.gd blow); on monsters foe_meldscity2.gd (from foe_melds52.gd: after a blow, its turn, its pace, its shield, its death,
  its blast; and monster.gd's split, Starburst's in three); their looks fx_m52p_city2.gd (the city's shapes, and a shield's face, a
  stagger's stars, drops of blood). `--only=words --cases=m52:<ids>`: the bench (off none, on all 187 and 16), stones, gear, and
  each of the 44 in front and behind, 88 of 88; `--cases=m52film:city2` (with `--fixed-fps 30`) films them: all 44, every one's
  moment on a monster shown, no script errors (Respite's filmed without his shield up, so its blow on him shows). On one page for
  his yes, each card its stone, idea, what it does and its film: City and Wilds Melds, https://claude.ai/artifact/9u1bUEVM4YdrjRZq5SHHeG
  (`python3 docs/mockups/meld_films/page.py <films> <out> city2`; the films are not kept in the repository). ON at his “Switch them
  on.” (24 Nov 2026): `Melds52.CITY2_ON` true.
- PLUNDERING, THE GOLD WORD (his words, 24 Nov 2026: “I think I want plundering to not meld, since it's a gold farming word and should
  have a drawback”; and of the Rim's door, “adding them to the endless door shouldn't give all enemies that word, it should just
  increase either the gold dropped or magic find of the floor as a whole”): it never melds (words.gd NO_MELD: the bench refuses it,
  itself too; the High City's melds to come leave it out). Burned in at the door, no monster there carries it and it drops no more
  often for it, and the level's gold found is 50% increased for each (loot.gd DOOR_GOLD_WORDS, DOOR_GOLD, door_gold; main.gd; the rewards
  every burned rune gives, as before). The door's page says so on its card behind inventory.gd DOOR_GOLD_LINE (off until his yes
  to its picture). `--only=doorrunes` 11 of 11.
- TWO KINDS IN ONE HIT (his find, 24 Nov 2026): built here, then taken out at his word, “It's already fixed, or another chat
  pushed the fix”: the fix is the other chat's, on its branch claude/adoring-davinci-q6wn9n (9ed64ffb: Scald, Wildfire, Hailstorm,
  Eruption, Avalanche and Thunder deal both kinds, half of each; 7db84722: flat damage of an element adds to every hit). That
  branch brought in here at his “Yes” (24 Nov 2026) with its fifteen more leveling uniques and twelve leveling weapons; its
  items.json taken with the dodge amulet's name Slipstream kept. Checked after: defuniques 43 of 43, uniques 11 of 11, uniquesdo
  19 of 19, the rune bag 18 of 18, the melds bench 7 of 7.
- GREED, THE BETTER-LOOT WORD (his “Yes build greed”, 24 Nov 2026): in front, what it kills drops with increased magic find
  (words.gd GREED); behind, a kill sometimes drops an extra item; on a monster, it hits harder and moves faster and drops an extra
  item. It never melds (NO_MELD). Burned in at the door, no monster there carries it, and the level's magic find is 50% increased
  for each (loot.gd DOOR_MF_WORDS, DOOR_MF, door_mf). Its stone and its SPOILS page in the Lexicon (melds52.json `extra`).
- THE RARE RUNES DROP ONLY IN ENDLESS (his words, 24 Nov 2026: “plundering and the quality word and mirroring should only drop in
  endless.  Mirroring should be very, extremely rare.”): Plundering and Greed only on endless levels (loot.gd ENDLESS_DROPS), where
  a carrier is now and then made one of them (RARE_CARRY 0.05); Mirroring only from the Queen on an endless level, 1 in 100
  (QUEEN_ONLY, MIRROR_CHANCE). `--only=rarerunes` 12 of 12.
- THE DOOR WORDS: CHAINS, SIEGE, TOLL AND CROWN (his idea, 24 Nov 2026: “If you put those words in the endless door, you get
  more encounters of that type.”; asked whether to use words we had or new ones, his pick “Four new door-only words”):
  door_words.gd. Each only for the Rim's door: no move (words.gd socket_problem), no piece of gear (loot.gd burn_problem), no
  stronghold's altar (holds.gd problem) and no bench (NO_MELD) takes one. They drop only on an endless level, the four sharing
  one rune's share (loot.gd drops_at). Burned in, no monster carries one and it drops no more often (loot.gd DOOR_WORDS), and the
  level holds more of its encounter: CHAINS twice the chained rares (main.gd); SIEGE twice the strongholds, four of the cult's gates
  at the map's edge for two, and on floors 6 to 10 up to two beside the floor's own (act1/quest610.gd `rooms`);
  TOLL the Muffled Bells for sure, and each bell rung calls its tough ones twice (act2/bells.gd _tough), on the city's
  floors too; CROWN the royals' packs for sure and twice as many, and on the High City's floors a quarter more of its packs
  (main.gd royal_packs). Stones (iron chain links, a brick gatehouse, a bronze bell, a purple crown) with Greed's in
  melds52.json `extra` (`door`), docs/mockups/door_words/; listed, with the Lexicon's page and the rune bag's group DOOR, only while door_words.gd
  ON is. ON at his pick, “Switch them on (Recommended)”, 24 Nov 2026, to the pictures (https://claude.ai/artifact/QxnGXdmQm1j11rGyFaGCYe). Found on the way: Greed was missing from the words he holds (loot.gd held) and
  from the drops' colours, now both kept. `--only=doorwords` 12 of 12 (with altarrooms 10 of 10, rarerunes 12 of 12,
  doorrunes 11 of 11; on: doorwords 12 of 12, runebag 18 of 18, lexstash 5 of 5).
- THE BUG HUNT, ROUND 1 (his words, 24 Nov 2026: “I'd like some agents to run the game and look for bugs”): three agents played
  the story floors and the town, the city, the High City and endless, and the heroes, words, melds, gear and screens, and reported;
  what they found was fixed. ENDLESS: the Bells' copies carry no royal's crest nor rune (bells_any.gd _plain); a rung bell does not
  call a chained rare off his stakes (bells.gd ring); no bell stands on a monster, no chained rare on a bell; the Bells try room
  after room, and with Toll a looser plan too; Siege drops and is listed only while the cult's gates are on (door_words.gd live);
  Chains on a crowded floor brings more, nearer each other (chained_rare.gd APART_CHAINS). HEROES AND WORDS: Frostbite redone on
  monsters freezes him once a moment however many carry it (foe_meldsredo.gd); Cauterize redone on a monster sears once, its own
  way (foe_words.gd); the evasive move's long name kept right of the slow attack's key, wrapped (hud.gd); a monster looked up by
  its living number only (fx.gd _monster_of, no engine error). TOWN AND FLOORS: floor 5's cage, once down, is walked into (ways.gd
  `_opened` "shaft"); a townsman's spoken line gone once he has left the town (speech.gd). FROM THE NEW DAMAGE TEST: Brand in
  front made a burning one's burn twice as hot again on every critical hit, so it grew without end (362 million a second into
  the elite); now twice once a burning (melds52_rules.gd `brand_hot`), and Needle's doubled poison the same (`needle_hot`); and
  thirteen of the monsters' melds that make his burn or poison worse (Cremate, Flashfire, Brand, Needle, Viper, Fever, Hornet,
  Mire, Hourglass, Plague, Strangler, Firetrap, Nightshade) did so again with every blow: now once a burn or a poison each
  (hero.gd `worse`). `--only=bughunt` 5 of 5.
- THE BUG HUNT, ROUND 2 (his words, 24 Nov 2026: “When they're done, run them again.  Do it 5 more times.  Have them use different
  classes.  Try different builds.”): the Ranger with poison on the story floors, the fire Mage in the city, the High City and
  endless, the Tinkerer with lightning and volatile on the words, melds, gear and screens. Fixed: THE MONSTERS' MELDS ON HIM: what
  makes an ill on him worse does so once while it lasts (hero.gd `worse_f`): Omen's and Condemn's and Refrain's curse (it reached
  three hundred times the harm), Manacle's, Noose's, Icebound's and Snag's root (eight minutes), Stormglass's shock (over an hour),
  Grudge's, Eternity's, Stutter's, Hoarfrost's, Brimstone's, Stagnation's, Slowburn's, Gangrene's, Longspear's and Deathwatch's
  lengthenings, and the Bleeding melds' bleeds (Gore, Bloodboil, Galvanic, Lacerate a fifth a cut to three, Mangle, Fangs,
  Bloodrage, Fishhook, Butcher). A Hemorrhage bleed opens again only while the one that cut him lives, and his bleed goes with the
  place. HIS MELDS ON THEM: a burn knows the melds' heat on it (monster.gd `burn_k`, hotter(), burn_base()): Brand, Brimstone,
  Firetrap, Firewhirl, Anvil and Sunspear each once a burn, and what Searing passes on, Rekindle lights again and Bloodboil spreads
  is the burn's own fire without their heat (Searing and Brand ran to 177,857 a second, Rekindle and Brand to 50,506); Miasma's
  poison and Thornspray's bleed worse once each (48.6 million a second, 7,426 and growing). TWIN'S WAVES AIMED (heroes/mage.gd
  TWIN_AIM, off, pictures first): the Mage's Twin pair fans so wide that past four tiles both miss what she aims at (her Shivering
  Twin Wave struck nothing at 4.5 tiles); aimed, the fan narrows with distance (60,093 a second into the elite, a pack dead in
  0.7 s). AND: no royal's crest nor rune on a kind's called-up, split or risen ones (monsters.gd `_plain`: floor 16's groom,
  gardener and swan wore a Princess's and dropped her cards); the Sticky Wrench's freed-body error (heroes/tinkerer.gd); a monster
  looked up by its own number before the engine's (fx.gd: some 125 engine errors a fight); the Mage's aura's fill not asked over
  a ledge (heroes/mage_look.gd); a masked dancer stepped only where its whole body fits (act3/dancer.gd). Asked and answered: the
  old monster-side rules of the 60 redone melds still run beside the new, as their design says (“Each keeps what it did on a
  monster ... and gains a moment”); only Cauterize did the same twice. The Ranger's: Strangler in front doubles a held one's poison
  once a poisoning, not again each time it is held anew (meldscity_rules.gd: 117,829 a second in half a minute); the Snare holds no
  boss, as no stun does (heroes/ranger.gd: it held the Headsman fourteen seconds of fifteen); the quest's banner over a long place
  name (floor 10's) drops below its line (hud.gd BANNER_CLEAR, off, pictures first). `--only=bughunt` 11 of 11.
- THE BUG HUNT, ROUND 3 (the Warlock on the story floors, the Brawler in the city, the High City and endless, the Warrior with axe
  and hammer on the words, melds and screens). The Brawler's: his blows stagger, stun and break off no boss, as no one's do
  (heroes/brawler.gd: the Warped Wordsmith stood held 21.5 s of a 41 s fight, the Moth's acts cut by every jab); his punches, kicks
  and jump are uses of their moves as every hero's are (hero.gd _cast): Flurry, Tailwind, Quickdraw and the melds that answer a use
  work on him, his jump gives its words (Swiftness, Guarding, the frenzy) and Surging's surge, and Twin behind echoes his blows (the
  browser game's Brawler had neither: carried over). The King's songbird after his fall asks nothing of him once gone (act3/gking.gd:
  a script error, leaving floor 19 as he fell). The Warlock's: a cursed one's death passes its burn on as its own fire, without the
  melds' heat on it, and its poison with its doses (monsters.gd spread_burns: down a line Brand's double was passed and doubled
  again, 200 a second to 6,400, and each poison passed took eight doses more); Cinderbrood's fire passed on the same.
  `--only=bughunt` 14 of 14; the reaping check's line on Reaping with itself and Twin brought to the High City's melds being on.
  The Warrior's (axe and hammer): what the melds and the uniques leave or have yet to do goes with the place he leaves (hero.gd
  fresh_place: melds52_rules.gd forget, uniques.gd fresh_place): a blow due a moment on (Concussion, Viper: a script error on the
  next floor), the redone melds' patches of ground (Bedrock struck floor 9's monsters where it lay on floor 7), Gyre's axe spinning;
  a monster's Momentum stops at ten, as his own (foe_melds52.gd). His own checks: whirl1 asks `--whirl1=1`, uniqueswar's Windcutter
  times by the frame on a slow machine (both stale, not the game's). The Warlock's (resumed): floor 6's Unfinished, its pictures in the
  wall baked from the front only, turned away asked for what its back had not (a script error each frame): a side short of a list
  shows the front's (baked_figure.gd); the Curse's echo is thrown as far as he could see from where he threw it, not through walls
  (heroes/warlock.gd, kit.gd _reach_point); the demon falls as the man, its pact gone (game.ts die), and comes into a town as the man,
  as he is drawn there (warlock.gd turn_man); a word found and a move opened wait, as every line at the top, while the floor's name
  is up (hud.gd, loot.gd). `--only=bughunt` 17 of 17.
- THE BUG HUNT, ROUND 4 (the frost Mage on the story floors and town, the Ranger with his companions in the city, the High City
  and endless, the Warlock on the words, melds, gear and screens). The Warlock's: on a touch screen a tap on him, his pact full,
  changes him (main.ts onHim, his words “then you tap on the warlock and he transforms”: nothing on a phone pressed R, so there was
  no demon, no Bound Demon); fed by the Unsigned Pact, a tap on him lets him go; the Mage's Aura and the Brawler's combo cancel
  the same (touch.gd _self_touch); over the full pact TAP HIM on a phone, RB on a pad. Undoing a talent is kept on reload (talents.gd
  clean, pass after pass: one pass in the saved order dropped what came in by a later one, and a single undo lost 8 of 9). No
  change in a town, the camp or the Rim, and the Bound Demon is gone with the place he leaves for home or falls in (heroes/warlock.gd).
  The Unsigned Pact lets him go when what it takes would bring him under its floor (kept at it, his life regen lifted him just over
  it each frame, and it fed for ever). The Burning Verse's mark goes with its burns (monster.gd: a later uncursed burn never went out).
  The frost Mage's: a monster's Flash Freeze or Icebreaker freezes him not again for four seconds however many strike (Flash
  Freeze's own `again`; foe_melds52.gd, foe_melds46.gd: four held him 6.4 s of 8, now about 1.3); Whiteout deepens a chill by his
  frenzy once, not on each hit (it took bosses to 90% slow), Icebound doubles one once; Frostlock and Slowburn lengthen every
  freeze and burn, not the first alone (their marks go with the ice and the fire: monster.gd); a chill worn off is no chill (its
  old depth came back with a light one: meldsredo_rules.gd _chill); her ice ground keeps a longer chill (wakes.gd). Two looks
  behind switches, off till his yes (docs/mockups/bughunt_fixes/quest_mark_now_and_clear.png): the quest's rune over a townsman's
  head but on his name put over the name (act1/quest610.gd MARK_CLEAR: it hid the ARMOURER's middle, as the browser game does
  too); no R: CHANGE or TAP HIM over the Warlock's full pact in a town (heroes/warlock.gd HINT_TOWN_OFF). `--only=bughunt`
  (WS_BH_FROM=4 for the round's alone) 7 of 7.
  The Ranger's: the words that answer each use (Swift's haste, Frenzied, Guarding's shield) and the last words (Surging,
  Mirroring) now work on every attack of the Ranger, the Mage, the Tinkerer and the Warlock, as game.ts deliver has them (heroes/
  kit.gd _used: only their evasive moves and the moves held gave them; the Warrior's and the Brawler's did already); Venom's cloud
  passes a poison on with its doses (wakes.gd, hero.gd: set at one dose, seven more stacked on the most, and down a chain of deaths
  it grew from 800 to 7,886 a second); a companion let go in town takes its picture with it (companions.gd pick: each pick left
  one more frozen where it stood) and each companion keeps a place of its own (the collar's wolf picked for the hunt stood on the
  collar's new one, his right side empty); the Snare holds as every stun does, an elite half as long, and as Binding not again
  for two seconds after (heroes/ranger.gd, monster.gd snare_again: thrown as fast as he could it held an elite 11.4 s of 12, now
  5.4 with his wolf's bites). Not the game's: bells line 08 as the Ranger (timing), endless line 05 (finds monsters by their place
  in monsters.json, not the endless packs' extras). Round 4's checks, `--only=bughunt` WS_BH_FROM=4, 11 of 11.
- THE BUG HUNT, ROUND 5 (the Tinkerer on the story floors and town, the Warrior with the Whirlwind in the city, the High City and
  endless, the Brawler on the words, melds, gear and screens). The Tinkerer's: her golem is set down only where its body has room
  (heroes/tinkerer.gd _stands, _stand_near: monsters.gd clear, not open ground, which is the test for sight: it stood in walls,
  crates and water and fired from there), comes out again where it may stand, and is not made to charge in its rocket jump; a
  Contraption refused (three standing, none past its first shot) is no use; Prospector digs no gold in a town (her golems' shots dug
  21 there in 18 s). The Warrior's: Surging and Mirroring on his Whirl, his Whirlwind (once a spin) and his Lunge's landing, as on the
  Strike (game.ts deliver; the browser game's Whirlwind and Lunge lacked them too); Shiver's freeze not again for four seconds, as
  every freeze (melds.gd); Fervor's fury and Implode's bursts gone with the floor (hero.gd fresh_place, melds.gd forget); a monster's
  meld roots him as Binding does, not again till its wait, never with Resolute (hero.gd root_by_meld: Pin, Amber, Skewer, Undying,
  Gravebind, Tangle; four Pin carriers rooted him 8.4 s of 10, now 2.3 of 8), and holds him not again for two seconds after (hero.gd
  hold_by_meld: Coldcut, Crusher, Ice Lance, Haymaker, Stillpoint, Tempo, Bedrock, Concussion and the rest; Flash Freeze, Icebreaker
  and Frostbite keep their own waits); the Silent Order's rush, the dancer's throw and the Queen's Guards' step out of the glass need
  room for the whole body, the guards each their own spot (act3/order.gd, dancer.gd, qguard.gd). The Brawler's (heroes/brawler.gd):
  his combo cancelled in his jump's crouch keeps the jump's globe (a press there was a script error); his globes are not let go while
  presses wait (held by a monster, three taps more played five); a use is counted as each blow is made, not as pressed (Splitting split
  once for three quick punches); the last words on his blows (Surging, Mirroring: his own _echo_blow for a reflection's blow) and
  Piercing through the first his blow lands on, Twin's melds on its second hit (Onslaught's full second); his knock-downs and stuns
  (Aftershock, Thunder Knee, Wall Slam, Knockdown, his blows', a landing after a pop-up) by the stun rules, an elite half as long, none
  through Fortress (an elite was held 7.6 s of 10 by Aftershock alone); Vast's and Power's size widen his reach; a quiet hit past the
  third counted over the whole blow, not each frame; the Full Set's finisher on the last globe (the Fourth Globe's fourth); the one-
  hand touch mode does not press again in the frame a touch on him cancels. Left for his word: the Big One with Contraptions holds
  a common about half the time (by the stun rules); Heavy on the Whirlwind stuns an elite through the spin; the Brawler's kicks hit
  half as hard as his punches (BRAWLER_MORE on punches only, words.gd); words on his Jump do nothing (it strikes nothing); a move's
  card on the ATTACKS page under "Wordsmith (E)" and LEVEL UP (scratchpad picture). Checks written for the Warrior, not the game's:
  wordsui, uniques 08, touch 2-4, pad 5, practice 91, save_read 06 as the Brawler. Round 5's checks, `--only=bughunt` WS_BH_FROM=5,
  9 of 9.
- THE BUG HUNT, ROUND 6, the last (mixed heroes in the modes, deaths and saves; deep endless with the door words; all six with
  random builds). The modes': home by the waypoint leaves the floor behind as every way does (main.gd _arrived, from go_to and
  go_warp: burns, poisons, roots, the demon, the melds' bursts to come went home with him, and a normal hero dying of them in town
  lost his run); nothing is saved while the start screen or the hero cards are up (with no hero saved, the one standing in for him
  was written as a run, a Warrior never picked offered to CONTINUE); the Brawler's kick and jump wait for their levels as every hero's
  moves (heroes/brawler.gd _press, move_open); the Warlock levelling as the demon is told his own new move (loadout.gd own_id; loot.gd,
  hud.gd); the gear screen does not open over the death screen. Deep endless's: his armour and dodge are reckoned by the level's
  depth on an endless level (hero.gd _power_depth, loot.gd power, as game.ts power: by the floor's, Endless 50 of floor 2 cut 75%
  where the game cuts 20%, the final arena 15% at any level), and the Bells', a floor 6-10 stronghold's and Plundering's gold too
  (act2/bells.gd, act1/holds.gd, hero.gd); the death screen names the endless level (main.gd fall_endless: "Fell in dungeon 12" on
  Endless 44); monsters stood off an altar room's pieces (act1/altar_rooms.gd, off for now); a unique's search past any gap (loot.gd:
  a script error past Endless 983). Left for his word: past Endless 30 a level-50 hero dies in seconds and past 50 a monster takes
  minutes to kill (10% more a level, compounded, against gear that stops at floor 20's: as the browser game); Siege's extra rooms
  fewer with the other door words. Round 6's checks, `--only=bughunt` WS_BH_FROM=6, 5 of 5; talents 86 of 86 (its Tremors line
  failed only on a busy machine).
  The random builds': a crawler (floor 7) or a Drowned (floor 10) stunned, staggered or drawn off on its way up is up after (act1.gd
  broken, an act broken off: its end's putting right, for the crawler, the Drowned, the spawn, the patient, the carter, the dredger and
  the inkling's rise; it stayed hidden for good and could not be struck); Piercing's line, and its 25 melds' twists, from a shot's
  first hit as from a blow (heroes/kit.gd _shot_hit, last_words.gd pierce_on: what the line struck the shot passes by); Twin's blows
  read their melds on every hero's shots, the Tinkerer's vials and the axe's Cleave (melds52_rules.gd blow: Onslaught's full second,
  Flurry's, Twin II's, the second-blow twists of Staccato, Ripple, Fangs, Hydra, Backwash, Refrain, Rewind, Pitchfork, Lamprey, Double
  Tap, Tempo), each use from its first blow (it was left at the last class's); Staccato's no pause on the Cleave; Haymaker's shorter
  wind-up and Flurry's quicker repeat on every hero's moves (heroes/kit.gd, hero.gd _echo_of). Left: Twin II behind's second repeat on
  the Strike alone; on the Brawler's punch Aftershock, Backwash and Hydra told nothing (not traced). Round 6's checks 7 of 7.
- HIS PICKS AFTER THE BUG HUNT (25 Nov 2026, one pop-up with the picture docs/mockups/bughunt_fixes/for_your_yes.png): the three
  looks on, "1. Banner clear (Recommended)", "2. Twin waves aimed (Recommended)", "3. Marker clear (Recommended)" (hud.gd
  BANNER_CLEAR, heroes/mage.gd TWIN_AIM, act1/quest610.gd MARK_CLEAR with heroes/warlock.gd HINT_TOWN_OFF, all on); the Brawler's
  kicks, "Raise them (Recommended)" (words.gd EVEN vkick, as hard as his punches); his jump, "Land with a blow (Recommended)" (heroes/
  brawler.gd _jump_lands: as the Warrior's Lunge comes down, all round him at the jump's own weight, its words, Twin, Echoes and the
  last words with it); deep endless, "Soften it" (main.gd endless_tough: 10% a level to Endless 20, ENDLESS_GROW_PAST 3% a level
  after: Endless 30's monsters about half as strong as they were, Endless 50's a seventh, Endless 100's a hundred-and-ninetieth).
  Round 6's checks 10 of 10.
- THE REAPING CREATURES (his words, 24 Nov 2026: “Like reaping and fire makes little imps that throw fireballs instead of the
  shades.  What would the others be?”; offered the five, “Yes and work on reaping”): five melds of Reaping with the damage runes,
  Cinderbrood (Flame), Wintergrave (Frost), Stormwake (Lightning), Bogborn (Poison) and Charnel (Power) (tools/meldsreap/
  docs_reap.txt; their stones docs/mockups/meld_runes5; melds52.json `reap`). Behind, a kill rises as its rune's creature in place
  of the grey spirit: the IMP keeps its distance and hurls fireballs that burn, the RIMELING flings icicles that chill then freeze,
  the STORMWISP zaps and the zap jumps to a second enemy, the BLIGHT TOAD spits venom and bursts in a cloud of poison as it goes,
  the BONEBRUTE slams the ground and throws them back. In front, each has a twist on a kill (fire passed on, a shatter, a soul's
  bolt, a poison burst, his might). On an enemy, it rises as its creature against him, every blow marked on the floor first.
  The creatures are pixel art from a small 3D sculptor (tools/reap5: `python3 tools/reap5/paint.py` writes assets/words/
  reap5_<kind>.png and .json, idle, walk and attack from in front and behind, cyan-edged and pink-edged). Rules
  meldsreap_rules.gd (from last_words.gd and monster.gd), looks fx_m52p_reap.gd and fx_words7.gd _reap_frame. Drawn again
  twice at his word (“We can do a little better”; “Frost guy is to lumpy, and the lightning guy is weird.  Maybe it's just like a
  wisp, just a ball of energy”): the game's own outline and edge of light, bold tones, facing the viewer; the Rimeling one
  smooth wraith, the Stormwisp a ball of storm-light. melds52.gd REAP_ON: ON at his “Better, yup switch on” to the page
  (https://claude.ai/artifact/KjN5NDpT3Ck2y8Ezp9cDuS). Checks:
  `--only=words --cases=reap5` 20 of 20; films `--fixed-fps 30 -- --only=words --cases=m52film:reap`; the page
  `python3 docs/mockups/reap5/page.py <films> <lineup png> <out>`.
- THE TREASURE CARRIERS (his words, 24 Nov 2026: “I want finding a monster with quality or plundering to be pretty cool, like
  that's going to make your next floor super exciting to run”; offered a glow of its own and a sound as it comes into view,
  “Yeah that's cool”): a monster carrying Plundering or Greed (an endless level's RARE_CARRY) stands out (prize_carry.gd): a
  pillar of the prize's light (gold, magenta) rising from over its head above the walls, seen from anywhere on the level; a line
  as the level is entered; the rare find's chime, its rune named and a line at the top as it comes into sight near him, once;
  its name and its map mark in the prize's colour; a fountain of coins or gems as it dies. prize_carry.gd ON: ON at his pick,
  “Carriers on, melds off (Recommended)”, 24 Nov 2026, to its pictures (docs/mockups/prize_carry,
  https://claude.ai/artifact/H7xU18nvFLDwxtDuaqyH2D). Check
  `--only=words --cases=prize` 9 of 9.
- THE HIGH CITY'S RUNES MELDED, the last group (his words, 24 Nov 2026: “Then we gotta get back to these melds.  I'd like to
  finish them today.”), REDONE RIGHT at his words the same day (“I don't need this done quick, I need it done right”; “I'm just one
  guy and i can't check 300+ runes and 900 animations.  I need you to police yourself on this.”): Piercing, Bleeding, Reaping,
  Culling and Surging with every other rune and with each other, 110 melds, and each one's level 2 (melds52.json `high`). Each
  designed on its own (the doc High City Melds; its text tools/meldshigh/docs_high.txt), each its own stone symbol, never half of
  each rune (docs/mockups/meld_runes6/design.py, render6.py: checked against the 192 stones before for repeats, turned or mirrored,
  and for pink, gold and contrast). Each does the work of both its runes and its own twist, in front (on the High City rune's own
  act), behind and on a monster: meldshigh_rules.gd, the hub, with its parts mh_pierce.gd, mh_bleed.gd, mh_reap.gd, mh_cull.gd,
  mh_surge.gd, hooked in last_words.gd, hero.gd, monster.gd, monsters.gd, melds52_rules.gd and city_words.gd; on a monster
  foe_meldshigh.gd, hooked in foe_melds52.gd. Numbers tools/melds52/tune.json, each meld's own keys, with the code's defaults.
  Looks fx_m52p_high.gd: each moment in the meld's own colour (an element's own when it is one), the thing it is (the named ones
  drawn as their things: a guillotine's blade, a gravestone, a noose, a hook, a pitchfork, shears, fangs, a bell), what a monster
  lays on him in the enemy's pink and gold. melds52.gd HIGH_ON: ON at his pick “Switch them on (Recommended)”, 24 Nov 2026, to the films page https://claude.ai/artifact/TKpwC9ATxHLtGrEny2T5tW (all 110 films show their moments).
  THE 20 LEAST EXCITING REDONE at his words (“Once the melds are done I want you to find the 20 weakest ones and redo them.”),
  weakest read by his pick “Least exciting”: each of the 110 scored on how much each twist shows (3 a new thing seen, 2 a
  change to one there, 1 numbers only; in front counted twice), the 20 lowest given new twists he sees happen, their names,
  ideas and stones kept: Impaler, Witchpin, Artery, Hemorrhage, Papercut, Gangrene, Bloodfeast, Thornshield, Bloodhex, Ghoul,
  Deadeye, Macabre, Gravewarden, Fetch, Bloodprice, Mercy, Last Rites, Heartbeat, Bastion, Bloodharvest (check_high.gd EXPECT:
  each side must show its new moment itself). AND AGAIN at his words (“And then do it again”): all 110 scored once more, the
  20 lowest redone the same way: Bodkin, Coup, Massacre, Barrage, Bloodlance, Bloodrage, Dart, Harrow, Harvest, Lacerate,
  Spearwall, Thornspray, Undying, Wraithstep, Deathwatch, Flicker, Haunting, Spark, Purge, Stinger. Found on the way: a monster's
  copied shot (Pitchfork's, Barrage's, Trident's) made copies of its own (monsters.gd `_copying`), and the films never killed a
  Reaping carrier, so its rising never showed (check_high.gd foe_setup, foe_dies, shared with the films).
  POLICED, every one (his “I need you to police yourself on this”): each of the 110 passed `--cases=high` only once its own
  moment was seen on all three sides (in front, behind, on a monster; check_high.gd EXPECT for the 40 redone and the six below,
  any moment not one every meld of its rune sends for the rest), then filmed. Faults it found in the game, fixed: Fishhook did
  not drag; Deadeye's critical kill went unseen (hero.gd `crit_at`); Mercy's mark could not pass on when another cull took its
  target, and Deathwatch's scythe fell only on its own culls; Mangle's and Briar's tears were missed after a stun or hold
  shorter than a bite of the bleeding (now watched every frame); Coldcut and Condemn read a chill or curse the death had
  already cleared (last_words.gd keeps `m52.was`); Decimate's copies could not split again (city_words.gd `copy_at` set before
  the hit); Noose's hold ended before its first pull (now two seconds); Harrow's spikes were painted ice, not blood; and
  Wraithspear's javelin, Deathblow's finish, Breakthrough's breach and thrust, Bloodwave's ring of thorns and Deathknell's
  toll were told by a name every meld of their rune sends, so drawn like them; now each its own. The check itself: each case
  starts with nothing of the last one's monster in the air (its warned shockwave, its shots), and a case runs only with
  `--shots` (without it the game starts in town, with no pack to fight).
  Checks `--only=words --cases=high` (or `high:<id>,<id>`), each meld in front, behind and carried by a monster; films `--fixed-fps 30 -- --only=words
  --cases=m52film:high` (or `high:<from>-<to>`); the page `python3 docs/mockups/meld_films/page.py <films> <out> high`.
- ALL MELDS: THE LEAST EXCITING REDONE (his words, 24 Nov 2026: “Next I want you to look at the larger pool of all melds, and redo
  the 20 weakest.  Then do it again.  Then do it a third time.”; weakest read as least exciting, his pick the time before). All 325
  melds (the game's own 23, the 98 of floors 1 to 10, the city's 45 and 44, the Reaping creatures' 5, the High City's 110) scored
  as the High City's were (tools/meldsredo/scores_all.py: each twist 3 a new thing seen happen, 2 a change to something already
  there, 1 numbers only; in front counted twice; ties by in front, then name), the 20 lowest redone, scored again, three rounds:
  ROUND 1 Ambush, Berserk, Blight, Bulwark, Canker, Delirium, Doom, Duelist, Eternity, Evil Eye, Fervor, Fever, Fury, Glide,
  Grudge, Haymaker, Hourglass, Lamprey, Lancet, Manacle; ROUND 2 Mauler, Momentum, Needle, Onrush, Pin, Quickdraw, Quickening,
  Rapier, Reverb, Riposte, Siphon, Stillpoint, Sunder, Tailwind, Tempo, Timeslip, Transfusion, Vendetta, Windward, Amber; ROUND 3
  Beckon, Bedrock, Blink, Bloodcurse, Bloodlust, Bloodtide, Blur, Brimstone, Bullseye, Burden, Cataclysm, Cauterize, Coldblood,
  Daze, Doubletap, Feeding Frenzy, Fetters, Flechette, Fortress, Frostbite. Each keeps its name, idea, stone and all it did (its
  own rules where they were) and gains on each side a moment seen happen: their texts tools/meldsredo/redo.txt (melds52.json
  `redo`, `redoRounds`, by tools/melds52/make.py); on his moves meldsredo_rules.gd (round 1), meldsredo2.gd, meldsredo3.gd, called
  from melds52_rules.gd's hooks (used, struck, killed, marked, wake, step, struck_him, more, crit, orb_taken); on a monster
  foe_meldsredo.gd, from foe_melds52.gd's and foe_words.gd's; their looks fx_m52p_redo.gd (the High City painter's brushes, and
  things of their own: Doom's hammer, Duelist's blades, Eternity's clock, the Hourglass, Manacle's chain, Pin's spike, Sunder's
  plates, Amber's block, Bullseye's target...). melds52.gd REDO_ON: ON (their texts too) at his pick “Switch them on (Recommended)”, 24 Nov 2026, to the films page
  https://claude.ai/artifact/TFf5QMH9oGJxPb1DxWvFBh (all 60 films show their moments).
  Checks `--only=words --cases=redo` (or `redo:round=1`, `redo:<id>,<id>`; check_redo.gd), each in front, behind and on a monster,
  passing only on its new moment (EXPECT); films `--fixed-fps 30 -- --only=words --cases=m52film:redo` (or `redo:round=1`); the page
  `python3 docs/mockups/meld_films/page_redo.py <films> <out>`. Found on the way: the High City painter drew a monster's own
  moment (a shade, a feed, a blink) at the monster for one frame only, then on him (fx_m52kit.gd `stay`).
- THE LEXICON IN THE STASH (his words, 24 Nov 2026: “I'd also like to get rid of the lexicon in the middle of town and add it to the
  stash chest.”): no Lexicon of its own in the town, the camp or the Rim (its station, prop, book, light and glow left out: town.gd,
  look.gd `_lexicon_out`); its shelf opened by the LEXICON button on the stash's half, and back by STASH (inventory.gd "svc_swap").
  ON at his “Yes” to its pictures (docs/mockups/lexicon_stash): town.gd LEXICON_IN_STASH true. `--only=lexstash` 5 of 5,
  `--only=services` 9 of 9 (its Lexicon step opens it from the stash).

## The other chats' hand-overs brought in (the cloud chat, 23 and 24 Nov 2026)

His word, 23 Nov 2026: “You can bring anything in we do here.  I'm not really using the chats anymore”.

- THE MUSIC (the sound chat's two): Vellum's camp and floors 11 to 15 their own walks and fights (`assets/music/music.json`); the
  prison town's and floors 1 to 10's walks each opening with its song's intro and going round from `loopStart` (`music.gd`).
- THE WARLOCK'S DEMON FROM ALL EIGHT SIDES (the art chat's, `docs/mockups/demon_eight/`; his “Yes, all eight are right
  (Recommended)”, 22 Nov 2026): `warlock-demon` baked again (bake de72bc23a8fd, `tools/bake_heroes.mjs` with only that group; the
  other 39 groups as they were, heroes/eccc11d9382f, so the Tinkerer's 30-a-second stand still waits on his yes), brought over
  by `tools/godot_heroes.mjs de72bc23a8fd`: eight sides, each truly painted or a mirror the bake has drawn, so the game shows it
  as it shows the man (`hero.gd` mirrors only a two-sided one); 192 packs (40 before), its three sheets always held the same
  size as before. `checks/demon_eight_check.gd` (eight sides, every list as long on each, every frame inside its sheet, 443 held and 6349 in its packs,
  and a sheet of it from all eight: its stand, run, slash, Damning and burning out); `--only=heroes --cls=warlock` 11 of 11.

## The town's stairs blocked: how they look (the Art agent, 29 Nov 2026; OFF until his yes)

His words, from the queue's drop box, 29 Nov 2026, 09:27: “id like the stairs to be blocked in the town after you go down to
floor 1.  when you start the game after youve gone down to floor 1 and the stairs have crumbled, you start not back in town, but
at the start of floor 1 as you would right after going down the stairs.  i dont want new players going down the stairs after
coming back to town in say floor 2 and ending up back on floor 1.  that will teach them to use the waypoint system.” The look
only, behind `town_stairs.gd` `blocked` (off: the town as it was). When they are blocked, the top step shut, where the game
opens and the save are the Build lane's (docs/mockups/town_stairs_blocked/README.md says what Build gets and what is left to do).

- `scripts/town_stairs.gd` `lay(look)`, called by `look.gd` as the town's look is laid with `blocked` true: the look's own item
  "the stairs down" is not drawn; in its place the stairwell filled with the same fall that closed floor 1's arch (cave_in.gd's
  stone and colours, in the hall's light and the town's own grain): one flat picture in the floor (its kerb pixel for pixel the
  look's, nothing outside it) and the 27 pieces that rise over the kerb stood among the figures, each at the depth of the point
  of the floor it stands on. The town's night and day are laid over it as over everything in the hall. No glow, no film, no
  sound.
- Checks: `--only=townstairs --place=town --shots=<dir>` (14 of 14: off, the town as it is; by night and by day, open and
  blocked, the picture in its place, each standing piece at its depth, he stood all round it and still in town; off again;
  with `--cavein=1`, floor 1's heap pictured too, to set beside it). Pictures: docs/mockups/town_stairs_blocked/.

## The stairs cave in, and the town's stairs blocked: the rule (the Build agent, 29 Nov 2026; the block OFF until his yes)

THE CAVE-IN (in the game since 26 Nov 2026; it had no place in this file). His words, 26 Nov 2026, 22:06: “id like the stairs to
cave in when you go down into the first level, then change the wordstone quest to have it say "push deeper into the prison"”; his
picks, “First time only (Recommended)” and, for the town's stairs, “Yes, still lead down (Recommended)”; on at his “Yes, switch it
on (Recommended)”, 26 Nov 2026, by 22:55. `scripts/cave_in.gd`; `main.gd` `CAVE_IN`, `cave_in_on`, `_cave_in`, `caved_below`:
the first time a hero comes down the town's stairs the roof of floor 1's stairwell gives way behind him (its film, 5 s, as the
floor's name goes; "The stairs cave in behind you."; a second after the last rock, his own line in his voice); from then on the
heap lies there, with no film (`loot.gd` `stairs_caved`, the save's `caved`): floor 1's doorway and the floor under the mound
shut to him, its daylight out, and he is never set down in the rocks (`_clear_of_heap`). The quest's lines below with no waypoint
up reached yet: "Push deeper into the prison". It is each hero's own. Off in the checks' runs unless asked for (`--cavein=1`);
`--only=cavein --cavein=1`. Its pictures and film: docs/mockups/stairs_cave_in/.

THE TOWN'S STAIRS BLOCKED. His words, from the queue's drop box, 29 Nov 2026, 09:27: “id like the stairs to be blocked in the town
after you go down to floor 1.  when you start the game after youve gone down to floor 1 and the stairs have crumbled, you start
not back in town, but at the start of floor 1 as you would right after going down the stairs.  i dont want new players going
down the stairs after coming back to town in say floor 2 and ending up back on floor 1.  that will teach them to use the waypoint
system.” (They take back his pick of 26 Nov that the town's stairs still lead down.) His three picks, 29 Nov 2026, by 15:11: a
hero who has reached floor 2 or deeper opens “In town, like now (Recommended)”; a new hero fallen on floor 1 before floor 2 wakes
“At floor 1's start (Recommended)”; by the blocked stairs, “Yes: a line and a name (Recommended)”. The design:
docs/gameplay/town_stairs_blocked.md; the lines, the Story lane's: docs/gameplay/town_stairs_lines.md; the look, the Art lane's
(above), at his “Yes, that's it (Recommended)”, 29 Nov 2026, by 15:35.

ONE SWITCH, `main.gd` `STAIRS_BLOCKED`, OFF: with it off the game plays as it did (the stairs open, every line as it was). It
waits for his yes to its pictures (docs/mockups/town_stairs_rule/). It holds only where the cave-in is on (`stairs_blocked_on`),
so not in the checks' runs unless they ask for the cave-in; `--stairsblocked=1` on for a run, `=0` off.

- THE RULE (`main.gd` `town_stairs_blocked`, `begins_below`, `open_at`): the town's stairs are blocked once his stairs have
  caved in AND he has reached floor 2 (`way_depth` 2 or more: from that moment the town's waypoint is lit, and is his way down).
  A hero whose stairs have caved in and who has NOT reached floor 2 is never set down in town: the game opens for him at the
  start of floor 1 as by its fallen stairs (`_ready`: `_build("floor1", "stairs")`, the heap laid with no film, he clear of it and
  facing into the room, the floor's name, his life and flasks full), behind the start screen too; and a Normal fall there wakes
  him there, at what a fall costs (`wakes_below`: the wake is the game begun again from the save made as he fell). Everyone else
  opens and wakes as before. Hardcore: the same opening; fallen, the next hero begins in town, his stairs whole.
- THE LAST GUARD is the rule itself: with no floor 2 reached the stairs are not blocked. A town laid by any way for a hero whose
  stairs have fallen and who has no floor 2 has its stairs open and leading down. Nobody is ever shut in.
- IN TOWN (`town.gd` `_block_stairs`, `stairs_far`, `names_now`): as the town is laid `main.gd` `_build` sets
  `town_stairs.gd` `blocked` by the rule, before the look is made; blocked, the look shows the Art lane's picture, the top step's
  two tiles (14, 17 and 14, 18: the picture's own `top_step`) are out of the walk grid and there is no walk down. Nothing else of
  the floor is shut: every service, the waypoint and the cage's way out are walked to as before. Once each visit, as he comes
  within 1.5 tiles of the well's edge (`STAIRS_TOLD`; the town's start is 2.5 from it): "The stairs have caved in. Take the
  WAYPOINT down." And WAYPOINT is written over the prison town's waypoint, 30 game pixels over its foot (`WAY_LIFT`), as the
  services' names are, white while he stands on it awake: always, with the switch on (not the camp's nor the Rim's).
- THE LINES (the Story lane's, as written): the lesson in town, the ring dark, the wordsmith having asked, the stone not his, the
  stairs blocked: "Take the WAYPOINT down" (`guide.gd`). The welcome line (`main.gd` `welcome_line`): at floor 1's start
  "Welcome back. The stairs have caved in. Push deeper into the prison."; in town with floor 2 or deeper reached "Welcome back.
  The waypoint leads to dungeon N." (N as the town's waypoint has it); in town with the stairs still leading down "Welcome back.
  The stairs lead to dungeon 1." A fall on floor 1 before floor 2: "You wake in dungeon 1." on its screen, its button "Back to
  dungeon 1" (92 game pixels in a button of 140), and "You wake in dungeon 1. " before what it cost (`death_info` `line`,
  `death_done`; `minimap.gd`). ONE LINE IS NOT THE STORY LANE'S: a hero of endless mode is told "Welcome back. The waypoint leads
  to Endless N.", the story's line with the waypoint's own name for where it leads (its prompt, "Waypoint: to Endless N"),
  since "dungeon N" would not be true of him.
- THE SAVE (`save.gd` `restore_run`): nothing new is kept, its version still 1. With the switch on, a hero who has reached floor 2
  has his stairs fallen whatever his save says of them; and in play the moment floor 2 is reached they are marked fallen
  (`_build`), so the two never disagree. OLDER SAVES: no `caved`, floor 2 not reached (never down, or down and back up before 26
  Nov): in town, the stairs whole, his next descent caves them in, as before. No `caved`, floor 2 or deeper reached (an older
  hero): in his town as before, the stairs blocked, the waypoint lit, nothing of his lost. `caved`, floor 2 not reached (saved
  on floor 1 since 26 Nov, or in town after a fall there): at floor 1's start. `caved`, floor 2 or deeper: in his town as before,
  the stairs blocked. The camp's and the Rim's heroes: as before (they have no such stairs).
- THE MAP (`minimap.gd` `_marks`): floor 1's gate home is not marked once its stairs have caved in.
- THE CAVE-IN'S OWN CHECK: with the block on its last step is "on the top step, still in town"; off, down the stairs again.
- CHECKS: `--only=stairsrule --cavein=1 --shots=<dir>` (`check_stairs_rule.gd`; 72 of 72): as in play, the game saving and begun
  again from its save between its steps (a data folder of its own beside any other check that saves: `XDG_DATA_HOME=<a
  folder>`); it sets the switch itself and puts back what it found. A new hero, the top step, the film; begun again at floor 1's
  start (clear of the rocks, no film again, the start screen over it, each way walked); the stone kept; a Normal fall there (its
  screen, its button's fit, woken there with what it cost); floor 2 and up by its waypoint (blocked, the top step's two tiles
  the only floor newly shut, every service walked to, the line once a visit, WAYPOINT named, the lesson, the waypoint down);
  begun again in town; each kind of older save written and read; the camp's and the Rim's heroes; Hardcore; never stuck, the 12
  pairings; the last guard; and the switch off, the game as it was (and begun again so). Run again with it: the look's own
  `--only=townstairs --place=town --cavein=1` (14 of 14: `_build` leaves `blocked` to that check), `save_write` then `save_read`
  (11 of 11), `fall` (5 of 5), `fall_live`, `title` (16 of 16), `title_live`, `trial`, `night` (6 of 6), `townup` (5 of 5),
  `cageride` (27 of 27), `towncage` (13 of 13), `townpots` (22 of 22), `cavein --cavein=1` with the block off and on, and
  `townnames` (2 of 2, MENDED: it wanted seven services and stood him by the Lexicon's, in the stash since 24 Nov; it reads the
  names as the town shows them, six, and WAYPOINT with this switch on).
- MENDED (the Build agent, 1 Dec 2026): THE CHECKS COUNT IN THE GAME'S OWN TIME, NOT THE CLOCK ON THE WALL. The check's `_until`
  gave the cave-in's film 14 seconds by the wall clock, while the game times the film itself: on a busy machine the game runs
  slower than the clock (a fixed 30 frames to the game's second, each frame as long as it takes), and line 06 (“the film played
  out”) failed now and then. Now a game timer (`create_timer`), as the cave-in's own check was mended on 30 Nov (commit
  799e59a7); the same 14 seconds, now of the game's time. The same fault mended in two more checks: `check_rune_bag.gd`, the
  meld's moments (by the clock “about two seconds on” came before Scald had formed: its two lines, Scald formed and flown into
  the bag, WRONG on every run, idle or busy; it is not the new texts), and `check_bbuilds.gd`, Flurry's tap against three taps
  without it (timed by the clock, one run busier than the other could put Flurry behind). LEFT, not the same fault: the frame
  costs and stalls timed by the clock on purpose (`check_door_words.gd` `_frame_ms`, `check_glows.gd`'s walk, `main.gd`'s fx
  hold); the clock only printed (`check_autorun.gd`, `check_looks10.gd`, `check_looks_melds.gd`, `check_looks_volatile.gd`,
  `check_speed.gd`); the clock as a wobble for the pack (`check_high.gd`, `check_redo.gd` `_nudge`); and `main.gd` `_b67`'s
  death pictures taken by the clock (pictures and a printed line only, no OK or WRONG; `main.gd` is the game, left alone).
- CHECKS (1 Dec 2026, `--fixed-fps 30 --phone=1266x585 --touch=1`, each with a data folder of its own): `--only=stairsrule
  --cavein=1` 72 of 72 three times in a row, and again with the machine made busy (four cores burned: 236 s, against 125);
  `--only=runebag` 18 of 18 three times and busy (main's check, idle: 16 of 18); `--only=bbuilds --bbuilds=1` 23 of 23 three
  times and busy (Flurry 1467 ms of the game's time against 2833, the same on every run).
- TO SWITCH IT ON, at his yes: `godot/scripts/main.gd`, `static var STAIRS_BLOCKED := false` to `:= true`.

## The four pots out of the middle of the town (the Build agent, 29 Nov 2026)

His words, from the queue's drop box, 29 Nov 2026, 15:32: “there are 4 plants in pots in town that seem almost strategically
placed to block the character from moving in the center of town.  two just in the middle, one blocking the mystic, and one
blocking the wordsmith.  please remove them”.

- THE FOUR: of the castle hall's twelve pots (game/castle_way.ts CASTLE_POTS, the ones the game set), eight stand along its walls
  and behind the mystic's stall, and four stood out in the floor: the potted herbs at 12.35, 11.4 and the potted flowers at
  14.1, 11.35 (the middle, either side of where the Lexicon stood), the potted flowers at 17.4, 14.5 (before the mystic's table)
  and the potted flowers at 11.4, 15.6 (before the wordsmith's slab). Those four are gone: not in `assets/town/layout.json`
  (its pieces 42 to 38, their four tiles open in its walk grid), not in `assets/looks/town.json` (its things 496 to 492). Nothing
  hung on them (no shadow or light of their own in the look); the floor's own pictures lie under where they stood. The eight
  others, and every other thing in the hall, as they were. The camp and the Shaft's Rim are not touched.
- HOW IT IS KEPT: they are taken out of the TypeScript town's own list (`src/game/castle_way.ts` CASTLE_POTS, 14 named to 10, of
  which the game sets 8), so the town recorded again does not have them: `npx tsx tools/godot_town.ts 1` and `npx tsx
  tools/godot_looks.ts town`, run after the change, gave `layout.json` and `town.json` byte for byte as they are kept here
  (`town.png` and `town_pics.json` are that run's: the same 624 pictures, three pots' places in the sheet changed round). The
  check below says so if they ever come back.
- THE LEXICON'S OLD TILE: with the Lexicon in the stash (`town.gd` LEXICON_IN_STASH) nothing is drawn in the middle of the hall,
  but its tile (13, 12), between the two middle pots, was still shut in the walk grid: he was stopped by nothing. In the prison
  town it is open now (`town.gd` `_ready`); the camp's and the Rim's are as they were.
- Check: `--only=townpots --shots=<dir>` (`check_town_pots.gd`, 22 checks): each of the twelve (the four not laid, not drawn,
  their tiles open floor with the floor's picture under them and nothing standing on them; the eight laid, drawn and shutting
  their tiles); every open tile walked to from where he begins; a hero walked by a phone's stick straight across the middle five
  ways (over both pots' tiles and the Lexicon's), straight to the mystic from where he begins, and straight to the wordsmith
  from the stairs' top and along the ring's near side, never pushed off his line. Its pictures: `docs/mockups/town_pots/`.

## Action speed: Swift in front, one number for a wait and for swings (the Build agent, 29 Nov 2026; OFF until his yes)

His words, 29 Nov 2026: “lets make faster to use again a single descriptor that affects cooldown and attack speed equally.
something like "action cooldown".  so lets say SWIFT has 20% action cooldown.”; “Yes, one number for both (Recommended)”; the
name, “lets use action speed but keep it 20%”; what the 20% is, “Same strength as today (Recommended)”; how it grows, “Swings
stay, cooldowns follow (Recommended)”. The design: `docs/gameplay/action_cooldown.md`.

- THE SWITCH: `words.gd` `ACTION_SPEED`, OFF. Off, every number and line is as it was. To switch it on, that one line:
  `static var ACTION_SPEED := true`.
- ON: Swift in front is one figure, the swings' own (+25% speed and 0.5% for each counted point of its attribute, no cap). A
  move that does not wait is as fast as before, to the digit; one that waits has its wait divided by the same (in place of the
  cut of 20% + 0.3% a point, 60% at most); with the mana switch on, its mana cost divided by the same, the moment between uses
  as it was. Swift II (`melds52.gd` `_rank`, `SWIFT2_FAST`) a further 1.15 of the same on all three (it was x0.85 of a wait,
  and of the moment between uses by mana). A meld made with Swift has Swift's whole, as before. What flies, 30% faster as before.
- THE LINE ON THE MOVE'S PAGE (the code's; the runes' and melds' own texts are not touched): the share of the time between
  uses taken off (`action_share`: 20% at no points), the same for a move that waits and one that does not: “Swift: +20% action
  speed.”; by mana, “Swift: +20% action speed: costs 20% less mana.”; where the move sends something, “Swift: +20% action
  speed; its arrow flies 30% faster.”; with Swift II, its own number and name (“Swift II: +30% action speed.”).
- Checks: `--only=actionspeed --shots=<dir>` (`check_action_speed.gd`, 22 checks): off, Strike, Volley, Volley by mana and
  Swift II at 0, 50 and 100 points against the game's own formulas and lines; on, the wait's share the swing time's to six
  places (0.8 at no points), the mana's the same, Swift II's, Onrush's, each of the 25 melds made with Swift, the lines, what
  flies; a table of today beside new; the Ranger's page pictured (`docs/mockups/action_speed/`). With `--dump=<file>` it
  writes every move with Swift, Swift II and each such meld in front as the switch off resolves it (5880): the same file to
  the byte from the scripts before this change. `checks/words_check.gd` turns the switch off. The words walk (`--only=words`)
  says the same before and after (24 of its 67 lines were wrong before this, none of them Swift's part, and are the same 24).

## Onrush behind a move: 3% action speed for each stack of Might in a Speed Burst (the Build agent, 29 Nov 2026; OFF until his yes)

His words, 29 Nov 2026, his correction of what the meld Onrush (Swift and Power) says behind a move: “Onrush, behind: On use,
gain Speed Burst and Might.  While affected by Speed Burst, gain 3% action speed per stack of Might.” Told it is a new effect
and not what the meld does today: “Change the meld to mine (Recommended)”. Whether Might comes from the use or from hits:
“From hits, as Power does now (Recommended)”. Which moves get faster: “if might stacks affect other attacks besides the attack
it is attached to, then so does Speed Burst”, read as every move of his. The design: `docs/gameplay/onrush_behind.md`.

- THE SWITCH: `melds52.gd` `ONRUSH_QUICK`, OFF. Off, Onrush behind is as it was: its hold of Might, his bowling aside, its
  text. To switch it on, that one line: `static var ONRUSH_QUICK := true`.
- ON: behind a move Onrush gives Speed Burst on each use and Might on each hit that lands, as its two words do. Its own:
  while a Speed Burst is on him (his haste, whatever gave it), each stack of his Might (whatever gave it) takes 3% off the
  time between uses of every move of his: `melds46_rules.gd` `onrush_k` (1 less 3% a stack: 0.85 at 5, 0.79 at Momentum's 7),
  dividing `hero.gd` `attack_pace` (his attacks: the Strike, the kits' quick attacks, the Brawler's) and `cd_pace` (every wait
  of his moves). The share comes off after any other action speed, flat, with no cap but the stacks. With the mana switch on
  the wait is left alone and a move's mana is that share less (`hero.gd` `mana_of`, which every place a move's mana is asked
  for or taken now reads: `hero.gd`, `heroes/kit.gd` and the heroes' own evasive moves). Gone: the hold of Might in a Speed
  Burst (`melds46_rules.gd` `step`) and his bowling aside of those near him (`meldsredo2.gd` `step`). The monster's side is as
  it was, with its looks. The number: `tools/melds52/tune.json`, `onrush` `quick` 0.03.
- HIS STACKS: `hero.gd` `might_stacks`, his Might over the size of one stack as it was last given (`might_each`, set wherever
  Might is given: `hero.gd` `_landed_on`, Berserk and Bloodlust in `melds52_rules.gd`, Doom in `meldscity_rules.gd`, Charnel
  in `meldsreap_rules.gd`); none with no Might, never more than the most a move of his lets it reach (5; 7 with Momentum).
- THE TEXT BEHIND, on: “On use, gain Speed Burst. On hit, gain Might. While affected by Speed Burst, gain 3% action speed per
  stack of Might.” From `tools/melds52/docs_onrush_behind.txt` by `tools/melds52/make.py` into `melds52.json` `onrushQuick`
  (a remake keeps it); shown by `melds52.gd` (`behind_text`, the move's line; `_onrush_text`, the rune's own) only while the
  switch is on. Off, the texts of `docs_last110.txt` and `tools/meldsredo/redo.txt`, which are not touched. No other text is.
  On a phone the move's page has room for Power's and Swiftness's lines and no more: the meld's line is read on the rune's
  card (the rune pressed), as today's is.
- Nothing new is drawn or sounded. On, the rule tells `onrush:quick` (for its checks; no look answers it).
- Checks: `--only=onrushbehind --shots=<dir>` (`check_onrush_behind.gd`, 23 checks, on the words check's pack): off, the
  texts, no faster, the hold, the bowling aside, `check_redo.gd`'s own case; on, the text, x1.00, 0.97, 0.91 and 0.85 at 0, 1,
  3 and 5 stacks on the time between Strikes and on a wait, x1 without Speed Burst, without Might or with Onrush in front
  only, every move of his (the Whirlwind's and the Lunge's waits run for real, the Strike with Onrush behind the Whirlwind),
  six Strikes as they are made, Might from Power behind another move, Momentum's 7 stacks (0.79), the hold and his bowling
  aside gone, a monster with Onrush still rushing and bowling him over, `check_redo.gd`'s cases; the Ranger's Shots, his
  Volley's wait and his roll's; with Swift in front 0.8 times those; by mana the wait as it was and the mana x0.85, a Volley
  paid for; off again; the table and the picture for him (`docs/mockups/onrush_behind/`). `check_redo.gd` holds with the
  switch off and on (behind, `bowl` off and `quick` on). Run again: `--only=actionspeed` 22 of 22, `--only=cageride` 27 of
  27, `--only=words --cases=redo:round=2` 5 of 5, `--only=words --cases=m52:onrush,hornet,momentum,berserk,bloodlust` 9 of 9.

## The damage words reworked to his new descriptions: Power, Flame, Frost, Lightning, Poison (the Build agent, 30 Nov 2026; ALL FIVE SWITCHES ON, at his yes, 30 Nov 2026)

His words, in the Story chat, 29 Nov 2026 (his clock), each a correction of a damage word's description that changed what the
word DOES (the card `rework-the-damage-words-rules`, six cards folded into one). Of Power in front, by 17:27: “Power, in front:
25% increased physical damage, 20% increased AOE.  Single Target attacks hit nearby enemies for 50”, then “50% damage.”; asked
which he meant, “Physical only, change it”. Of a word behind, by 19:50: “A word behind leaves the damage alone”. Of Poison in
front, by 18:23: “well that might explain why poison damage is always the strongest build for classes.  have it convert just
like every other  damage word”. Of Flame, Frost and Lightning behind, by 18:33: “behind, i think it doesnt need the pierce.  is
the damage reduction due to fire being too strong?  we need to figure out the correct wording for "______ Ground"”; asked
whether the passing through goes out of the game, “Out of the game, all three (Recommended)”. Of Frost's ground, by 18:53: “i
dont think frost needs the damage over time, the slow is enough.” Of the grounds, by 19:00: “everything looks good.  why arent
we just doing enemies within frozen ground are chilled?  or burned for burning ground?”; “Yes, grounds apply the effect
(Recommended)”. Of Lightning, by 19:11: “On hit, applies Shock.  Shocked enemies periodically arc bolts to other shocked enemies
for 40% damage.  thats a little wordy.  can we word that better”; “Change the game to my Shock (Recommended)”; of Shocked Ground,
“Yes, it applies Shock (Recommended)”. The designs: `docs/gameplay/damage_words_rework.md` (the whole; its part 7 is this build)
and `docs/gameplay/power_in_front.md` (Power; its part 5).

HIS FOUR CHOICES, answered 29 Nov 2026 by pop-up, as the dispatcher passed his answers on to this build, each the design's pick:
how hard a Poison attack hits, “25% harder, like the other three (Recommended)”; the 30% softer hit behind, “It goes
(Recommended)”; a Lightning attack on one enemy also hitting those beside its target, “Yes, as Flame and Frost do
(Recommended)”; Shock's beat, “Every 2 seconds, lasting 4 (Recommended)”. EACH IS ONE LINE in `words.gd`, and changing that one
line to another of the answers that were offered changes the game with no other edit (the check proves each): `POISON_HIT`
(25.0; 0.0; -20.0), `BEHIND_SOFT` (1.0; 0.85; 0.7), `LIGHT_SPLASH` (1.0; 0.5; 0.0), `SHOCK_BEAT_SECS` ([2.0, 4.0]; [1.0, 3.0]).

- THE FIVE SWITCHES, one to a rule, in `words.gd`, ALL ON, at his yes, 30 Nov 2026 (the rules, 29 Nov; the pictures, by 10:19;
  the sounds, by 11:34): `POWER_PHYS`, `BEHIND_PLAIN`, `POISON_KIND`, `SHOCK`, `GROUND_STATES`. With all five off the game is
  as it was before them to the digit (below). To switch one off, its one line (`static var POWER_PHYS := false` and the like); for a run, `WS_POWER_PHYS=1` and the like (and the choices' other answers:
  `WS_POISON_HIT`, `WS_BEHIND_SOFT`, `WS_LIGHT_SPLASH`, `WS_SHOCK_BEAT_SECS=1,3`); a check turns one with `Words.turn`. Shocked
  Ground needs `SHOCK` and `GROUND_STATES` both. For his look at it, all five on.
- `POWER_PHYS`: Power in front makes the attack's physical damage bigger (its 25%, more with Strength, as it was) and adds
  nothing to a blow of any other kind; its size and its splash are every attack's. `words.gd` `resolve` makes the words in
  front two sums, one for a physical blow (Power's bonus or the best other damage word's, whichever is more, so a physical
  blow is exactly as it was) and one for any other (Power left out); the move's share is its own kind's and the new key
  `power_k` is the one over the other. `hero.gd` `hit_monster` and `avg_hit` (`_half_k`): the physical half of a two-kind hit
  has it, the flat fire, frost and lightning his gear adds beside a physical hit have not. `uniques.gd` `_unpower`: the
  Kindling Rod and the Icicle take it out of a move they turn. Power II and the melds made with Power follow; Eruption,
  Avalanche and Thunder hit as hard as before; Might (Power behind) is not touched.
- `BEHIND_PLAIN`: the attack's kind is read off the words in front only (a melded word behind too never turns the hit); Flame,
  Frost and Lightning behind no longer set `pierce` (a shot stops on the first enemy and still lays its ground along its way
  and where it ends); the softer hit is `BEHIND_SOFT`. What the word leaves is sized by the attack's hit with ITS OWN kind's
  bonus from his gear in place of the attack's (`hero.gd` `ground_hit`, `avg_hit` `as_el`), so his Fire Damage still makes the
  fire under a physical attack hotter.
- `POISON_KIND`: poison is a fifth kind of damage, "poison". THE TABLES ARE PATCHED IN CODE as they are loaded and whenever the
  switch turns (`words.gd` `_poison_tables`; never by `tools/godot_words.ts`): Poison, Poison II and every melded word made with
  Poison that had no kind of its own; Fumes, Frostbite and Contagion keep theirs and become half and half by `meld_second`,
  Blight half physical. Poison in front adds `POISON_HIT` to the hit among the damage words' bonuses (growing with Dexterity)
  and still applies its doses. `hero.gd`: his gear's Poison Damage makes a poison blow bigger (`_el_pct`), its flat poison is
  inside a poison hit (`base_for`) and a blow of poison beside any other (`_flat_extras`), no longer a dose on every hit; a
  dose is its share of the hit with Poison Damage in it once (a two-kind hit's, of both halves); the melds' doses sized by the
  attack's hit are given the attack's own kind (`dose_el`). `monsters.gd`: poison's bites are poison damage. Not touched: the
  Rot Axe (a physical hit's: it no longer works together with a Poison attack), the monsters' side.
- `SHOCK`: Lightning in front applies Shock on every hit, a splash's and the fourth of an area's too (`resolve` `shock`: a
  bolt's share, 40% and 0.5% a counted point; no `arcs`, and their count with them); by `LIGHT_SPLASH` an attack on one enemy
  also hits those within 1.5 tiles. `monster.gd`: `shock_dmg`, `shock_skill`, `shock_meld`, `shock_more` beside the old
  mark's clock `shock_t` (so all that read "shocked" read Shock); `shock_by` (Shocked again: the harder of the two, its time
  begun again; a weaker one never cuts a harder one's time; a ground's never over a harder one), `shock_mark` (the places that
  left the old mark: the blow of lightning that follows gives Shock, 40% of it, for the mark's own time: the Mage's
  Stormcaller, Charged, Storm Warp and aura, the city's melds' own bolts), `shock_end`. `monsters.gd` `_shock_beat`: ONE CLOCK
  FOR THE WHOLE FIGHT; on the beat every Shocked enemy sends its bolt to the nearest other Shocked enemy within 3.5 tiles
  (`SHOCK_REACH`), as lightning damage; a lone one sends none; a bolt Shocks no one. Shock's own time runs on the same step as
  the beat, so a Shock of 4 s on a beat of 2 sends two bolts and never three, whenever in the beat it was laid. THE BOLTS CALL
  THE THREE HOOKS THE ARCS CALLED (`m52.arc_pick`, `m52.arc_struck`, `melds.arc`), so the twelve melds whose twists rode the
  arcs ride the bolts with no change of their own. The Mage's Forking: each bolt to three; her Overload passes the real Shock
  on. The flagged melds' defaults: Thunder applies no Shock (and keeps Power's splash); Tempest's Shock lasts twice as long and
  its own web of arcs is gone; Overcharge sends each bolt to one more Shocked enemy for each step of its frenzy; Jolt spends
  the Shock; Forking's own fork, Stormfront's links and the rest of the melds' own bolts are as they were. `arcs` and `_jump`
  stay for the switch off.
- `GROUND_STATES`: Burning, Frozen and Shocked Ground apply Burn, Chill and Shock to every enemy within, again at every bite
  (0.2 s after they are laid, then every half second), and do no harm of their own (`wakes.gd` `_ground_burn`,
  `_ground_chill`, `_ground_shock`). The ground carries the state's figure, the word's own in front of that same attack
  (`resolve`: fire, a third a second of 30% and 0.8% a point of the attack's average hit; ice, the Chill, 30% and 0.3% a
  point, 70% at most, no damage; a storm, a bolt's share). A state never adds up, lasts its own time after the enemy leaves
  (Burn 3 s, Chill 2.5 s, Shock its own), and A GROUND NEVER LENGTHENS A STRONGER ONE. The ice never freezes by itself (the
  Chill is set directly, not by `chill_by`); a Frost hit on what it has Chilled freezes it at once. Every fire, ice and storm
  he leaves comes through the same bite, a meld's and a talent's too (Eruption's pool, Kindling's patch, Permafrost's ice).
  The flagged melds' defaults: Frostbite's poison, Wildfire's sparks and Jolt's burst keep the size of what the ground did
  before (the zone's `was`); Fumes' cloud is set off only by a Burn from a hit (`monster.gd` `burn_ground`); Scald's steam
  keeps its harm, its slow is Chill; Hailstorm's storm is Shocked Ground that also Chills; ice laid with no figure of its own
  (Sleet's) Chills by Frost's 30%. Poison Cloud and Cracked Ground are not touched.
- WHAT A MOVE'S PAGE SAYS, where the code builds it and a number would otherwise be untrue with a switch on (the runes' and the
  melds' own texts in `assets/words` are the Story chat's and are not touched): “Power: +33% physical damage, +24% size,
  splashes nearby enemies.” (and “(this attack does none)” where none of the attack's damage is physical); “of Flame: leaves
  ground that burns for 33% a second.” with no “passes through”, and “hits 15% softer, ” before it where `BEHIND_SOFT` leaves
  any; “Poison: +30% damage, poison damage; poisons for 23% of the hit over 4 s. Up to 4 doses add up.”; “Half its damage is
  physical, half poison.”; Blight's line without “the hit is not weakened”; “Lightning: +33% damage, lightning damage, bursts
  on contact, applies Shock for 4 s: every 2 s a Shocked enemy sends a bolt to the nearest other Shocked enemy for 47% of the
  hit.”; Thunder's “instead of Shock”; Wildfire's, Hailstorm's and Contagion's “its Shock's bolts”; “of Flame: leaves Burning
  Ground for 4 s: enemies within it are Burned, 41% of the hit over 3 s.”, “of Frost: leaves Frozen Ground for 4 s: enemies
  within it are Chilled, slowed by 34%.”, “of Lightning: leaves Shocked Ground for 4 s: enemies within it are Shocked, their
  bolts 47% of the hit.” (the numbers a new Warrior's). The ATTACKS page's hit (`inventory.gd` `hit_range`) is the fight's own
  sum when `POWER_PHYS` or `POISON_KIND` is on (`hero.gd` `hit_span`: both halves, Power's on the physical one), and says
  “poison damage a hit” of a poison attack.
- LOOKS AND SOUNDS (as this build left them; SINCE MADE, and on with the switches: Art's `fx_shock.gd` and `fx_wakes.gd`, the
  poison hit's green number, and Sound's Shock beat and Shocked Ground's fizz, each at his yes, 30 Nov 2026): NONE MADE. Nothing new is drawn or sounded; what shows of the new rules is only what existed and the design
  names as able to serve: each bolt of Shock is told as an `arc` (as today's arcs are drawn), one `zap` a beat, the burst of an
  attack on those beside its target. A Shocked enemy shows nothing of its own yet. POISON AS A KIND HAS NO LOOK: whatever is
  shown of a poison attack is shown as it was while it was physical (`words.gd` `look_el`, `POISON_LOOK` off: the kind told
  by `hero.gd` `_tell`, `monster.gd` `_take`, a rune's, and every shot's, orb's, trap's and beam's). THE HOOKS, told to
  `fx.gd` and answered by nothing: `shockOn` {id, m, x, y, secs, dmg, ground} as Shock is put on one not Shocked; `shockBeat`
  {bolts, from, to} once a beat on which a bolt flew; each bolt's `arc` marked `shock: true` with `from` and `to`; `shockOff`
  {id, m, x, y} as it ends; `groundState` {state: burn, chill or shock; kind; id; m; x; y} as a ground puts its state on one
  that did not carry it. A Shocked enemy can also be asked each frame: `monster.gd` `shock_dmg` more than 0, `shock_t` left.
- CHECKS (30 Nov 2026; each under `--fixed-fps 30 --phone=1266x585 --touch=1`; "all five on" is `WS_POWER_PHYS=1 WS_BEHIND_PLAIN=1
  WS_POISON_KIND=1 WS_SHOCK=1 WS_GROUND_STATES=1`):
  - `--only=damagewords` (`scripts/check_damage_words.gd`; it turns the switches itself, each line the ones it names, and puts
    back what it found): 52 of 52. Each switch alone against off, thirty blows wherever a number is held; all five together
    (rank II, a monster carrying each word); the four choices, each of the other answers that was offered; SHOCK 10 with
    Lodestone (a bolt drags a Shocked enemy set apart toward its sender) and Smite (a bolt culls the weak one it strikes).
    `--part=tables`: the before and after for him (two Warriors, each word in front and behind, the Strike and the Whirlwind,
    one enemy and a pack of six). `--part=stills --shots=<dir>` (with all five on): his pictures, not a check.
  - `--only=damagewordsdump --dump=<file>`, all five off, against the same file written from the main line (b780d95a, the
    dump's script copied in): the RESOLVE half, 90,090 lines, the same to the byte; the FIGHT half, 825 lines, the same to the
    byte in a whole run. Run again and again, one line of what a lightning arc did in the five seconds after a hit can differ
    from run to run (Lightning behind's storm, Tether, Jinx, Galvanic, Lightning II, by run), and THE MAIN LINE DOES THE SAME
    (Static's, one run in seven of its own): the arcs' chain, not this build. A dump that differs only so is run once more.
  - All five on: `--only=words --cases=first` (the first seven's 58 cases; `first` names no floor 6 to 10 word, so theirs are
    not run): 24 not as the formula gives, the same 24 the main line's walk has, for the same reasons; `--only=words
    --cases=meld` (56): 6 not, Thunder, Scald and Sunder in front, Fumes and Sunder behind, Flame II, the same 6 the main
    line's own run of those words gives; `--only=words --cases=m52` (646 cases, check_melds52.gd): all, Lodestone in front's
    tug held by the damage words check (with SHOCK the Shocked stand close and whole in this formation; the check says so);
    `--only=defuniques`: 40 of 43, the main line's same three (the Glazier's Ring, Featherweight, Slipstream: armour and
    dodge). `--only=dmg` (`WS_DMG_GEAR` from tools/godot_dmg_gear.ts), once all off and once all on, on the same game: with
    all five on, every build's best word in front is a meld made with Poison (Fumes for the Ranger, the fire Mage, the
    Warlock and the Brawler; Blight for the Warrior; Contagion for the Tinkerer; Frostbite for the frost Mage); all four
    words into one elite, before to after: Ranger 1,217,997 to 1,790,900, Warrior 1,364,480 to 1,038,257, Tinkerer
    2,177,582 to 1,150,536 (his pack of six 0.0 s to 0.8 s), fire Mage 1,003,948 to 707,922, Warlock 1,076,120 to
    1,087,975, Brawler 2,148,721 to 1,638,536, frost Mage 907,783 to 671,095 a second.
  - 30 Nov 2026, after Design's poison part (docs/gameplay/damage_words_poison.md): the damage check's sum mended (`check_dmg.gd
    _dps`: a two-kind move's dose with each half's own bonus taken out, hero.gd `dose_two_k`, so Poison Damage counts once);
    Contagion's bolts the same in the game (`melds.gd arc`; `dose_two_k` is 1 with POISON_KIND off); Shocked Ground's cloud
    taken away (`fx_wakes.gd draw_air`, with SHOCK and GROUND_STATES both on; his pick, 30 Nov 2026: “Take the cloud away
    (Recommended)”). `--only=damagewords`, all off: 52 of 52. `--only=dmg`, all five on: every build's sum the same as Design's
    mended local run to the unit; the best words in front the same (Ranger Needle, Warrior Blight, Tinkerer Contagion, fire
    Mage Rekindle, Warlock Firewalk, Brawler Rekindle, frost Mage Flashfreeze); into the elite 3,390,337, 1,066,001, 1,739,547,
    987,203, 1,095,770, 2,323,785 and 503,603 a second (Design's 3,544,396, 1,038,158, 1,812,856, 992,185, 1,100,975,
    2,187,867, 558,522: the fights' own spread from run to run, and the Tinkerer's bolts poisoning less). `--part=stills`: 5
    and 5b, no cloud over the charged ground, its glow as Art drew it.
  - NOT RUN: `checks/words_check.gd` (it cannot be run here); the floor 6 to 10 words' cases, `--only=talents` and the other
    checks the design names once with the switches on (high, redo, reap5, city, words610, bbuilds, glows, bughunt): the
    damage words check holds the Mage's Forking, Overload and Kindling itself.

## Attack speed, and Frenzy on hit (the Build agent, 30 Nov 2026; BOTH SWITCHES ON, at his yes, 30 Nov 2026)

His words, in the Story chat, 29 Nov 2026 (his clock), by 19:30: “I think Frenzy behind should stack just like Might.  And it
should just be attack speed, not action speed.  But frenzy in front needs its own thing.”; by 19:37: “yes a new stat, but action
speed would encompass that as well.  if i increase my attack speed, you better believe i want my attacks to come out faster”. The
design: `docs/gameplay/attack_speed_and_frenzy.md` (its part 8 is this build; the card `add-attack-speed-and-change-frenzy`).
HIS FOUR ANSWERS, 29 Nov 2026, by 22:16, by pop-up: how fast a big move may get, “No limit.  If things get weird we’ll pull it
back” (not the design's pick: no softening); a Heavy attack played slower, “Yes, Heavy mirrors Swift (Recommended)”; what
Frenzied does in front, “The more hurt you are, the harder you hit”; the 25 melds made with Frenzied, “Yes, all of them with it
(Recommended)”.

- THE SWITCHES: `words.gd` `ATTACK_SPEED` and `FRENZY_ON_HIT`, both ON, at his yes, 30 Nov 2026 (the attack speed film, by
  13:07, “I love it.  One note.  Whirlwind is a duration move. ...”, his note built; the new Whirlwind film, by 13:31, “Yes,
  that's it (Recommended)”; Art's two looks, by 13:53, each “Yes, looks good (Recommended)”). Off, every number, line and blow
  is the game's as it was (with them off `resolve` adds nothing to a move: the keys below are there only with a switch on).
  `checks/words_check.gd` turns both off (the old game's numbers have neither).
- ATTACK_SPEED ON: every attack's wind-up, its follow-through and its pictures after the blow are divided by his pace for it,
  `hero.gd play_pace(i)`: gear's Attack Speed and Dexterity's (`loot.gd derive`, the new stat `as_k`), x the action speed of
  the words in front of that attack (`words.gd resolve`, `act_k`: Swift's figure, 1.25 at no points, and any meld of Swift;
  Swift II a further 1.15, `melds52.gd _rank`; Heavy 1 / 1.25), x `attack_pace()` (the frenzy, Red Mist, the Half-Carved
  Hand, Fervor, Onrush's; Juggernaut's and Charge's giving back of Heavy's slowness for the quick attack, and for another move
  only where it is that move's own meld). A tap attack (`tap_pace`: with a chill on him and Bloodlust's rakes too) comes as
  often as it did; its wind-up is the lesser of its own over his pace and two fifths of the time between blows. A MOVE THAT LASTS A
  SET TIME KEEPS ITS WHOLE TIME, and his pace as it began adds cuts within it: twice the attack speed, twice the cuts; Swift and
  Heavy the same, as action speed. His words, 30 Nov 2026, by 13:07, after the film: “I love it.  One note.  Whirlwind is a
  duration move.  So it still needs to run for the entire duration of the spin.  But attack speed increases the rate of hits in
  the whirlwind.  So let’s say whirlwind hits 10 times full duration.  100% attack speed it would hit 20 times in that duration.”;
  asked whether every move that lasts a set time works so, “Yes, all of them (Recommended)”. THOSE MOVES, all there are: the
  greatsword's Whirlwind (`hero.gd _spin`, `_spin_k`: its wind-up and follow-through sooner, its 2.4 s whole, a cut every 0.3 s
  over his pace, its picture and its turning at his pace) and the Mage's Beam (`kit.gd _update_channel`, `channel["k"]`: its
  2 s whole, a bite every 0.2 s over his pace). Moves of one blow land sooner, as filmed: among them the one-spin Whirl (`hero.gd
  whirl1`) and the Ranger's Snipe, held up to its 3 s as before but drawn to full sooner (`kit.gd`, `ranger.gd snipe_draw`), one
  arrow. Its wait after a whole spin, all of it. Where it is done: `kit.gd _use_basic`, `_use_skill`, `_begin` (`attack["pace"]`),
  `attack_frame` (the pictures after the blow at the pace), `picture`, `_update_channel`, `_end_channel`, `_aim` (Volley's lead);
  `warrior_arms.gd _own_picture`; the greatsword's own, `hero.gd _strike_windup`, `_strike_follow`, `_strike_frame` (his Strike
  now clocked as every kit's attack is: its blow's picture, clips.json `hit`, as the blow lands), the `whirl1` and `whirl`
  steps, `_spin`, `_end_channel`, `_show`. NOT sped: a cooldown, a mana cost, an evade, what flies, what is left behind, Twin's
  second blow and the echoes, the Brawler (his own pace already), a monster's wind-up. His answer 1, no limit: past twice as
  fast the clips' pictures are skipped (he accepted it); `words.gd PLAY_KNEE` is the pull back (0: none; 2.0 would be the
  design's own softening, `play_soft`).
- FRENZY_ON_HIT ON: Frenzied behind an attack gives a stack of Frenzy for each blow of it that lands (`hero.gd _landed_on`, where
  Might is given; however many it catches, one), 8% attack speed a stack (`FRENZY_EACH`; Frenzied II 12%, `frenzy_each`), 5 at
  most, held 5 s from the last (`FRENZY_SECS`, x Lasting or Fleeting), all gone together. No stack on a use (`_boons`) or a
  kill (`killed`); a wait no sooner with it, Red Mist with it (`cd_pace`). Frenzied in front: `hero.gd rage_k`, up to 60%
  increased damage the lower his life (`RAGE_MOST`; none at full, 30% at half; Frenzied II 90%), added to the words' other
  bonuses in front (`rage_over`), read as each hit is made (`hit_monster`, `avg_hit`); a barrier is not his life. The 25 melds
  made with Frenzied give both, by their parts; their own effects are as they were, reading his Frenzy whatever gave it (the
  design's "leans", its section 6, wait for the Story chat's texts). The move's page, until the Story chat's wording: “Frenzied:
  up to +60% damage the lower your life (+30% at half life).”; “of Frenzy: each hit that lands adds +8% attack speed for 5 s (up
  to 5 times).” `words.json`'s `frenzy` `hold` (3) is untouched: the melds' own adds still use it.
- FOR ART (not made here; pictures first): a look for Frenzied in front's new effect, and the frenzy's sparks moved to a blow that
  lands. THE HOOK: with FRENZY_ON_HIT on, each stack given tells `{"t": "frenzyHit", x, y, n, secs}` (`hero.gd _landed_on`);
  nothing answers it yet, and the old `frenzy` (a use) and `frenzyFed` (a kill) are no longer told. Frenzied in front has no
  event of its own: its strength is `hero.rage_k(i)` - 1, there to be read by a look each frame.
- ART'S TWO LOOKS (Art, 30 Nov 2026, branch `art/add-attack-speed-and-change-frenzy`; ONLY WITH FRENZY_ON_HIT ON, the switch
  rage_k and frenzyHit hang on; seen by him and his yes, 30 Nov 2026, by 13:53, Frenzied in front: “Yes, looks good
  (Recommended)”, Frenzy on hit: “Yes, looks good (Recommended)”; `docs/mockups/frenzy_look/`), all in `fx_words610.gd`, in
  Frenzied's own orange-red (its ramp in `words.json` looks), the hero's cyan edge untouched:
  - FRENZIED IN FRONT, ON HIM (`rage_of`, read each frame: the word's own bonus at his life over its most, 0 at full life, 0.5 at
    half, 1 at the last of it, 1.5 with Frenzied II; `update`, `_draw_rage`): his heart beats, once in 1.25 s barely hurt to once in
    0.42 s at the last of his life; a pool of the word's heat under him throbbing with it (a strong beat and a weaker one); from a
    third of his life gone, a ring out from his feet on each strong beat, heavy from 80%; embers rising off him, white-hot cooling to
    red, 40 x strength squared a second (none at full life, about 10 at half, about 34 near death); from 60%, sparks thrown up on
    each beat. Nothing at full life.
  - FRENZIED IN FRONT, ON THE HIT: `hero.gd hit_monster` tells `{"t": "rageHit", x, y, s}` where his rage made a hit harder (not a
    quiet one; never with the switch off, as rage_k is then 1): chunks of the word's colour flung off what it struck, 3 + 10 x s
    of them, and from 30% a jagged ring and a flash on it (`_rage_hit`).
  - FRENZY ON HIT (`_frenzy_on_hit`, answering `frenzyHit`): a blow that adds a stack, a small ring ticks out at his feet (0.14 s)
    and 2 + n embers are flicked back off him; the ring of five at his feet (today's) lights one more, the new part flashing white;
    the fifth, the tick heavier and a puff of embers; a blow that only holds a full five, two embers and no ring.
  - THE PICTURES: `--only=frenzyart --shots=<dir>` (`film_frenzy_art.gd`; the switch on for the run): the greatsword Warrior on the
    words check's pack, Frenzied in front of his Strike at full, half and 8% life, standing (on a beat and between) and striking;
    then Frenzied behind, seven Strikes, 1 stack to 5 and held; stills and the hero's spot on each (`spots.txt`); `--frames=1` every
    picture for ffmpeg at 30 a second.
- TAUGHT THE NEW RULE when the switches went on (30 Nov 2026; before, each held today's rule): `check_words610.gd`'s
  cases `["frenzied", "front"]` and `["frenzied", "behind"]`, `check_bughunt.gd`'s “Guarding and Frenzied in front of the quick
  attack”, `check_talents.gd`'s Red Mist (true of his swings still), the words walk's Swift and Heavy cases, and the melds'
  films' kill moments behind (`check_melds52.gd`, `check_redo.gd`).
- A FILM FOR HIM (pictures first, the design's ask): `--only=attackspeedfilm --shots=<dir>` (`film_attack_speed.gd`), with
  `--write-movie <dir>/raw.avi --fixed-fps 60`: the hammer's Earthquake, the greatsword's Whirlwind and the Ranger's Volley,
  each today, with Swift in front, at +100% and at +200% attack speed, labelled, with a clock from the press, and stills.
  `--frames=1` keeps every picture of it (`<dir>/frames/00001.jpg` ...) for ffmpeg at 60 a second (Godot's own movie writer
  records at the project's 960x540, not the phone's size). Made 30 Nov 2026 at 1266x584, 42.6 s; its Whirlwind made again after
  his note (`--part=whirlwind`, 20.4 s: the whole 2.4 s spin at every speed, 8, 10, 16 and 24 cuts).
- CHECKS (30 Nov 2026; each under `--fixed-fps 30 --phone=1266x585 --touch=1`):
  - `--only=attackspeed --shots=<dir>` (`check_attack_speed.gd`, 85 of 85, again after his note of 13:07), his moves stepped by hand a sixtieth of a second at a
    time: BOTH OFF, the greatsword's Strike and Whirlwind, the hammer's Smash and Earthquake, the Ranger's Shot and Volley, the Mage's Beam at his
    attack speed x1, 1.25, 1.4, 2 and 3: each as the game has had it (the Earthquake 0.633 s, the Volley 0.4 s, the Whirlwind's
    8 cuts in 2.4 s and the Beam's 10 bites in 2 s at every speed); the words make nothing new; Frenzied a stack on use and on a kill, the frenzy shortening a
    wait. ATTACK_SPEED ON: each lands at its own wind-up over his pace to a step (the Earthquake 0.633, 0.517, 0.467, 0.317,
    0.217 s; the Volley 0.417, 0.333, 0.300, 0.217, 0.150 s), the Whirlwind its whole 2.4 s with 8, 10, 12, 16 and 24 cuts and the
    Beam its whole 2 s with 10, 13, 14, 20 and 30 bites, each its whole wait after; the
    picture shown as the blow lands its clip's blow picture to one picture at every pace (the greatsword's Strike too), over at its
    follow-through over his pace, a whole wait after it; Swift's 1.25, Swift II's 1.4375, Heavy's 0.8, Onrush's 1.25; the
    Lunge's flight, Swift's arrow and a wait not sped; from one landing to the next, Swift 0.800 and Heavy 1.250 of the time
    without for the Strike, the Earthquake (0.802, 1.252) and the Volley; in their whole time, the Whirlwind 10 cuts with Swift
    and 7 with Heavy, the Beam 13 and 8; the Earthquake with Heavy 0.800 s, with
    Swift 0.517 s, the blow's picture in both. FRENZY_ON_HIT ON: Frenzied behind the Strike, one blow through 2 of the pack 1
    stack held 5.0 s, a blow at the air none, a kill none more; a Strike every half second, stacks 1, 2, 3, 4, 5, 5, 5, all gone
    together 4.52 s after the last; Frenzied in front no stack on use; 5 stacks his attack speed x1.40 and a wait x1.00, the
    Earthquake 0.467 s; Frenzied II 12% and 90%; Frenzied in front of the Strike a hit of 150 at full life, 195 at half (x1.300),
    231 at a tenth (x1.540), 239 at the last of it; the 25 melds made with Frenzied; Berserk behind, a stack on hit. The table of
    today beside new is printed (`ATTACKSPEED TABLE`).
  - With both off, as the main line: `--only=damagewordsdump --dump=<file>` (every move with every word in front and behind at 0,
    50 and 100 points, Frenzied and Swift and Heavy among them, and the fight of the five damage words on the pack), written from
    this branch and from the main line's own scripts (8de2baa0): the same file to the byte (90915 lines), again after his note. `--only=actionspeed` 22
    of 22; `--only=onrushbehind` 23 of 23; `--only=words --cases=610:frenzied` 6 of 6 (Frenzied's six cases, today's rule); `--only=talents` 88 of 89, Red Mist
    among them, its one wrong (66, Minefield's three traps) the same from the main line's own scripts.
  - NOT RUN: `checks/words_check.gd` (it cannot be run here); the whole suite; `check_bughunt.gd`, `check_melds52.gd`,
    `check_redo.gd` and the damage check (`--only=dmg`) with the switches on; the Ranger's Snipe measured in the fight.
  - WITH BOTH ON (30 Nov 2026, as they went live): `--only=attackspeed` 85 of 85; `--only=words --cases=610:frenzied` 6 of 6 (in
    front, no frenzy on a use and at half his life each hit x1.300, `rage_k`; behind, a stack a blow that lands, none for the
    kill); `WS_BH_FROM=4 --only=bughunt` 11 of 11 (its Guarding and Frenzied case: no frenzy on a use, at half life x1.300);
    the words walk's first seven (`--cases=first`) the same 24 wrong as with both off, Swift's wind-up now its own over his pace
    (`tap_pace`); `--cases=m52:<the 24 with Frenzied>` 9 of 9 (48 cases) and `--cases=redo:<those>` 5 of 5, unchanged;
    `--only=damagewords` 54 of 54; `--only=heroes --cls=ranger` 5 of 5.

## Seven small rule changes to his new descriptions: Guarding, Stilling, Bleeding, Plundering, Mirroring, the door words, Sunder (the Build agent, 30 Nov 2026; ALL TEN SWITCHES ON, at his yes, 30 Nov 2026)

His words, in the Story chat, 29 Nov 2026 (his clock), each a correction of a word's description (the card
`change-the-shape-words-rules`, seven cards folded into one); the design is `docs/gameplay/seven_small_rule_changes.md` (each part's
section d is this build). HIS ANSWERS, as the dispatcher passed them on: Stilling, “Still slows actions, Chill slows movement
(Recommended)”; inside a Time Bubble, 22:31, “No, shots fly at full speed (Recommended)”; Sunder, 21:44, “Sunder is good, take the
crack out”; the Mirror's looks, 30 Nov 2026, by 15:57, “Yes, looks good (Recommended)”; asked whether an attack near the Mirror, which
begins its 6 s again, is also repeated by it, “Yes, it repeats it too (Recommended)”.

- THE TEN SWITCHES, one to a rule, in `words.gd` (MIRROR_STANDS above the others, Art's, its rule now built under it), ALL ON, at
  his yes, 30 Nov 2026, each by pop-up after seeing the film: Still on an enemy walking at full pace, “Yes, it reads fine
  (Recommended)”; the Mirror at 25%, “Keep 25% (Recommended)”; all seven, “Yes, switch them on (Recommended)”:
  `WARD_ALLIES`, `STILL_ACTIONS`, `CHILL_FEET_ONLY`, `BUBBLE_SHOTS_FLY`, `THORNS_BLEED`, `PLUNDER_PULL`, `MIRROR_STANDS`, `DOOR_ROLL`,
  `SUNDER_STAGGER`, `ONE_STAGGER` (the list `Words.SHAPE`). To switch one off, its one line; for a run, `WS_<NAME>=0` (`=1` on); a
  check turns one with `Words.shape(name, on)`. The dump of the game as it was (below) wants all ten off: `WS_<NAME>=0` for each. With all ten off the game is as it was to the byte (below). The design's numbers are constants beside
  them: `MIRROR_STAND` (25%, 0.1% a point of Intelligence, 40% at most, 6 s, renewed within 1 tile), `PLUNDER_PULLED` (25%, 0.25% a
  point of Dexterity, 50% at most), `DOOR_ROLL_FROM`/`TO` (100, 200), `STAGGER_SECS` (0.5). `words.json` is not touched.
- `WARD_ALLIES`: `wakes.gd ward_at(at)`, the strongest ward's share at a spot; a blow on him asks it (`hero.gd hurt_by`, the same
  numbers whatever the switch); the line says “you and your allies inside it take 33% less damage”. No ally can be harmed today, so
  nothing in a fight changes.
- `STILL_ACTIONS`: a monster's whole clock is still slowed by a Still and a Time Bubble (`time_of`, kept each step as `_tk`), but every
  step it takes is its pace over that clock (`monster.gd slow()`, which every walker, charge, leap and gait already multiplies by), and
  its walking pictures run on the real clock. A boss by half, as before. `CHILL_FEET_ONLY`: a wind-up runs in its own time Chilled
  (`monster.gd wind_chill()`, the two lines that were `0.6 + 0.4 * slow()`, and `act1/act1.gd`'s). `BUBBLE_SHOTS_FLY`: `monsters.gd
  _fly`, no crawling in a bubble. The lines: “Stilling: what it hits is Stilled for 2 s: 40% reduced action speed (its attacks and
  its waits, not its walk).”; “of Stillness: leaves a Time Bubble for 4 s; enemies within it have 60% reduced action speed” (and, with
  BUBBLE_SHOTS_FLY off, “, and their shots in it fly as much slower”).
- `THORNS_BLEED`: Bleeding behind's figure is Bleeding's own (`dps`, `dpsMost`, 0.1% a point of Strength); `last_words.gd
  _step_zones`: at each half-second beat no cut and no `bleed_cut` sound, the enemy within set Bleeding with the thorns' figure
  (`bleed_k` of `dmg`: 1 for the plain thorns and for a meld's thorns that are a share of them, Lacerate's path, Bloodrage's spring,
  Fangs' ring and Thornspray's flung patches carrying their parent's; 0.5, the half that bled, for thorns of a figure of their own:
  Harrow's row, Thornspray's roots, Bloodhex's), never over a harder Bleed; the meld's own touch (`mh_bleed.gd cut`) still at each beat.
- `PLUNDER_PULL`: `last_words.gd killed` sets `loot.kill_fly` as the kill is answered and drops the quarter more where the enemy fell;
  every gold drop made until the kill's own drops are done (its own, Plundering in front's, a Plundering monster's stolen gold) is
  marked `fly` and flies to him from any distance (`loot.gd` the pick-up loop), Gold Find and the door's gold counted as it arrives;
  `monster.gd _die` clears it with `kill_mf`. The burst look (`goldBurst`) at the kill, `plunder_stream` as each flying piece arrives.
- `MIRROR_STANDS`: `last_words.gd mirror()`, `mirror_repeat`, `mirror_cut`, `mirror_leave`, `mirror_break`. `cast` (every use by his
  hand): the Mirror repeats it (`how` "tap" for move 0, "big" for the others; not for a held move's start, `held`), then Mirroring
  behind lays it, or within a tile of it begins its time again (`mirrorStand`; repeated first, his “it repeats it too”), or farther
  breaks it and lays the new one. Each cut of the greatsword's Whirlwind (`hero.gd _spin`) and each bite of a kit's held move (`kit.gd
  _update_channel`; Mirroring behind a held move lays it as the hold begins) is repeated (`how` "cut"). Its time up, `mirrorBreak` and
  `mirror_break` in the frame it is taken out. A repeat is made as an echo is (no boons, no use counted, never repeated). Art's looks
  answer the three hooks with no change of theirs.
- `DOOR_ROLL`: `main.gd _burn_plan` rolls each door word 100 to 200 (`door_rolls`, cleared with `dungeon_words`, never saved) and the
  “Burned in” line says it (“Chains: 147% more Chained Rares”); `door_words.gd more`, `times` (Chains, Siege), `toll_reps`,
  `crown_share`, `siege_own`, `line` (the range, “100% to 200% more chained rares.”); `act1/altar_rooms.gd ROLL_MOST` 6.
- `SUNDER_STAGGER`: `monster.gd _take`, `melds.gd struck8` (the crack for the longer of the stun and the stagger), `meldsredo2.gd`
  (front) ask `held_still()`; Sunder behind lays no crack (its looks `sunder:crack`, `sunder:trip` no longer called). `ONE_STAGGER`:
  `monster.gd stagger_from` holds as a lesser stun's stagger: 0.5 s, an elite 0.25 s, not over a stun, not again for 1.5 s after.
- WHAT THE DESIGN SAID THAT THE GAME DOES NOT (told, not built): the design's rule 9 for the Mirror says a repeat “leaves nothing
  behind (no ground ...)”, as it says today's repeat does. Today an echo, and today's Mirror repeat, DO leave the move's ground where
  the blow lands (`hero.gd _strike` calls `_wake` for an echo too). Built as today: a repeat leaves the move's ground as an echo does;
  no second Mirror, no shield, no use counted.
- CHECKS (30 Nov 2026; each under `--fixed-fps 30 --phone=1266x585 --touch=1`, its own XDG_DATA_HOME):
- `--only=shapewords` (`scripts/check_shape_words.gd`; it turns the switches itself and puts back what it found): 48 of 48. 1, the
    ward's line, `ward_at` inside, at the edge and outside the share a blow of 40 on him takes (27, 27, 40), the ally hooks finding
    nobody. 2, a skeleton Stilled 40% walks 0.993 tiles in half a second as one not Stilled, its wind-up and its wait at 0.6 of the
    pace; its walking pictures on the real clock; in a bubble 0.4; a boss's clock 0.8 and its feet whole; Chilled 30% it walks 0.695
    and winds up in its own time; CHILL_FEET_ONLY off, today's 0.88; STILL_ACTIONS off, today's 0.6 walk; an arrow in a bubble at full
    speed (off, 0.4 of it); the lines. 3, Thorns' Bleed Bleeding's own (0.164 at the check's Strength); nothing at a beat; stood 3 s,
    the Bleed's bites alone, twice walked; out of them its Bleed runs 4 s on; a harder Bleed keeps its strength and end, then the
    Thorns' own; off, the cut. 4, 25% to 50%; 20 elites each at Gold Find 0, 50, and 50 with Plundering on the door: no gold left a
    second after each kill, the purse exactly each drop and the quarter more times Gold Find and the door's gold (616, 910, 1200); with
    Plundering in front too, all flying; in front alone, none flying. 5, 25% and 40%; ten Strikes, ten repeats of 44 each (wanted 44)
    from where it stands, it there after each; its seventh second broken, told once, nothing repeated; a Whirlwind's 9 cuts, 9 repeats
    told “cut”; the hammer's Earthquake repeated, told “big”; within a tile repeated and renewed (mirrorStand); 3 tiles off the old
    breaks; an echo, the reflection of Mirrored in front, a spirit's rakes and a rune not repeated; a repeat no shield, no use, no second
    Mirror; off, one repeat at 60.6% and the Mirror spent. 6, the roll set by hand to 100, 125, 150, 175, 200: chained rares from 2 and
    3 4/6, 5/7, 5/8, 6/8, 6/9; gates 4, 5, 5, 6, 6; tough ones with 4 calling bells 8, 9, 10, 11, 12; royals 50% to 75% (the High
    City's 25% to 50%); beside floors 6 to 10's own 2 to 4; the most raised to 6; 30 doors opened, each word its own number, the
    “Burned in” line naming both; the rune's range; a save keeps the words and no number; off, twice. 7, a skeleton Staggered by a
    Heavy hit takes 100 as 130, an elite held 0.25 s the same, a boss neither; the guard's sundering asks held_still(); the crack shows
    for a stagger; Cracked Ground 0.5 s, an elite 0.25 s, not again for 1.5 s, none over a stun; both off, today's 0.55 and 100.
  - ALL TEN OFF, THE GAME AS IT WAS: `--only=shapewordsdump --dump=<file>` (`check_shape_words_dump.gd`, which names none of the ten:
    the ward, Still, the bubble's arrow, Thorns, Plundering, the Mirror, the door words, the staggers and Sunder, stepped by hand),
    written before any rule was touched (dee09d94) and after: the same to the byte (57 lines). `--only=damagewordsdump`, the same: the
    RESOLVE half (every word in front and behind at 0, 50, 100 points: every line and number of `resolve`) the same to the byte; the
    FIGHT half the same as the main line's run of it, once Stormfront's one line of bolts was run again (its first run on the main
    line differed from its second, as the damage words section says such a line does).
  - THE CHECKS THAT HOLD TODAY'S NUMBERS, taught the new rule only under the switches: `--only=lastwords` 22 of 22 off, and 22 of 22
    with THORNS_BLEED, PLUNDER_PULL and MIRROR_STANDS (“a kill's gold flies into his purse”, “and it stands”); `--only=doorwords` 16
    of 17 off and with DOOR_ROLL at its most, the one wrong (the altar's prompt, 16) the same from the main line's own scripts;
    `--cases=redo:sunder` 5 of 5 off and with SUNDER_STAGGER (“no crack”); `--only=citywords` 16 of 16 with STILL_ACTIONS,
    CHILL_FEET_ONLY and BUBBLE_SHOTS_FLY (its Stilled clocks are the same); `--only=stuns` 7 of 7 with SUNDER_STAGGER and ONE_STAGGER;
    `--cases=high:` the 22 melds with thorns, with THORNS_BLEED: 8 of 9, the one wrong Mangle in front's moment, the same with the
    switch off. The words walk's Cracked Ground case reads the one Stagger under ONE_STAGGER (not run: the walk's first seven are 58
    cases with 24 wrong on the main line).
  - TRIED, NOT ASSUMED (the design's asks), with the roll at 200: 9 chained rares were laid on an endless floor 8 and on floor 12; 6
    of the cult's gates on floor 3; on floor 8, beside its own stronghold, only 2 gates fit where the roll asks 4 (as many as the
    map's edge holds, as today); Crown at 200 gave 20 royal packs of 27 (74%) on floor 8, and a frame cost 54.2 ms against 55.5 ms
    without it on this machine's software renderer: no cost to see here. NOT A PHONE: the phone's speed with 75% royal packs is still
    to be tried on one.
  - THE DAMAGE CHECK (`--only=dmg`, `WS_DMG_WORDS` holding the words, the gear chosen for them; the quick attack into the floor 20 elite
    a second, all four words; `scratchpad/dmg/summary.txt` of the run): THE MIRROR at 25%, the Warrior's Strike (in front Blight,
    Swift): today's Mirror 963,728, the new one 796,587 (x0.83), Haymaker behind 1,051,186; the Ranger (in front Needle, Swift):
    3,165,647 today, 2,747,440 new (x0.87), Haymaker 3,543,563. As the design says: a cut behind a tap attack, under Haymaker either
    way. SUNDER, with SUNDER_STAGGER and ONE_STAGGER (the Warrior, Swift in front, Haymaker behind): Sunder in front 1,208,515 to
    1,455,500 (x1.20); Sunder behind (Blight, Swift in front) 845,029 to 896,372 (x1.06). The one-word rows move by a tenth either
    way from run to run (Sunder in front alone 480,247 to 434,059): the fights' own spread.
- SWITCHED ON AND BROUGHT INTO THE MAIN LINE (1 Dec 2026), each check under `--fixed-fps 30 --phone=1266x585 --touch=1`, its
  own XDG_DATA_HOME, with all ten on as pushed: `--only=shapewords` 48 of 48 (its first line now wants all ten ON);
  `--only=lastwords` 22 of 22; `--only=doorwords` 16 of 17, the one wrong the altar's prompt (16), the same from the main line's
  own scripts; `--only=words --cases=redo:sunder` 5 of 5 (“no crack”); `--only=citywords` 16 of 16; `--only=stuns` 7 of 7;
  `--only=words --cases=high:` the 22 melds with thorns, 7 of 9: Mangle in front's moment (as before, the same with the switches
  off) and Artery behind's burst, not seen in three strikes, the same with all ten off (`WS_<NAME>=0` each) and with the words'
  old texts: not this change's.
- A FILM FOR HIM: `--only=shapewordsfilm --shots=<dir> --frames=1` (`film_shape_words.gd`; the switches it shows on for the run): the
  Mirror for real (the hammer's Earthquake leaves it, his Strikes repeated from it, renewed within a tile, broken by a new one 3 tiles
  off), Stilling (two skeletons walk at him as fast, the Stilled one's swing slower), Thorns (Bleeding, no cut), the door words (the
  rune's range on the Rim's door, the rolled number as the door opens). Made 30 Nov 2026 at 1266x584, 22.5 s,
  `scratchpad/shape-words/shape_words_film.mp4` with its nine stills; looked at, frame by frame at its moments.

## The words' new short texts, the Story chat's (the Build agent, 1 Dec 2026)

His ask, to the Story chat: “I’d like to get the description of some of the melds to better reflect what it is that they are
doing without being so wordy...”; on 30 Nov 2026, asked what to do with the finished texts: “Update the words doc. Then put them
in the game”. The texts: `docs/story/word_wording.md` (the pattern, the base words, Greed, the door words, Sunder, Onrush, the 26
rank II words), `meld_texts.md` (the 325 melds), `monster_texts.md` (ON A MONSTER); what went in and what waits:
`word_wording.md`, “IN THE GAME”.

- WHERE: swapped by id, no number in the code changed: `words.json` `words` (the 28 words, the 23 melds, Power II to Poison II:
  front, behind, on a monster), `foe.page` (on a monster, whole) and `foe.text` (its own part, after the first sentence);
  `melds52.json` `words` (the other melds, Twin II to Surging II), `redo` (the shown texts of the 60 redone, the same), `extra`
  (Greed, the door words). Onrush behind's is `onrushQuick` (his own, already this text; the switch-off texts left as they were).
  In code: Plundering in front's line (`melds52.gd`, set over words.json since Greed) and the door words' short line under the
  roll (`door_words.gd line`). The move pages' own lines (`words.gd resolve`, his own numbers) are not these texts: as they were.
- KEPT AT THE OLD TEXT (their RULE cards not built): Eruption, Thunder, Blight, Berserk, both sides; Demolition, Upheaval behind;
  Bloodlust, Fumes in front; the 14 melds of `change-fronts-leave-nothing-on-the-floor`; Heavy's 7 FLAG melds and Heavy II in front
  (`fix-heavy-melds-built-on-the-stun`); Flame II, Frost II, Lightning II, Bleeding II behind (“Status stronger”, not built);
  Charnel in front (Design's). ALL THESE BUT HEAVY II AND THE FOUR “STATUS STRONGER” NOW SHOWN, with their rules (the ten melds'
  section, below: its switches carry them).
- THE FIVE FLAGGED MONSTER TEXTS, to what the game does: Staccato and Whipcrack parts only (their own part on a monster only a
  picture; Whipcrack's `foeWindup` never read); Parry's “70% less damage for 0.5 seconds” out (`foeLess` never read: its 10%
  Barrier stays); Icelance “Every 2nd hit while you are slowed slows you by 60% for 0.6 seconds” (`foe_meldshigh.gd`,
  `hold_by_meld`); Hemorrhage “grows 50% stronger each second after the monster's last hit. After 2 seconds, the wound bursts and
  opens again for 4 seconds” (`bleed_k`).
- CHECKS (1 Dec 2026, `--fixed-fps 30 --phone=1266x585 --touch=1`): `--only=runebag` 16 of 18 with two new pictures, the
  longest card held (Fervor) and run to its end (`r06b`, `r06c`): the card scrolls, every section read; its two wrong (Scald
  forming in the hollow, and flying into the bag) the same with the old texts. `--only=rarerunes` 12 of 12 (Plundering's line
  taught the new text); `--only=shapewords` 48 of 48 (the door words' line taught); `--only=onrushbehind` 23 of 23.

## Ten melds to his new descriptions, and the fronts that leave nothing on the floor (the Build agent, 1 Dec 2026; ALL ELEVEN SWITCHES ON, and Art's look for Bone Burst, at his yes, 30 Nov 2026)

His words, in the Story chat, 29 and 30 Nov 2026 (his clock), each a correction of a meld's description; ten cards folded into
`change-ten-melds-to-his-new-descriptions`, and `change-fronts-leave-nothing-on-the-floor` with them (his rule, on Fumes: “Again, I
don't really want a behind mechanic on a front.  Behind is good tho”). The design: `docs/gameplay/ten_meld_changes.md` (each part's
section d is this build). HIS PICK for Charnel in front, 30 Nov 2026, by pop-up, after he was told the other Reaping melds make a
kill hit those near it: “Switch to Bone Burst (Recommended)” (it had been “Widening Sweep”; that was taken back out).

- THE ELEVEN SWITCHES, one to a part, in `words.gd` (the list `Words.TEN`), ALL ON, at his yes, 30 Nov 2026, by pop-up, the whole
  card with the film: “Yes, switch them on (Recommended)”: `ERUPTION_SWAP`, `THUNDER_SWAP`, `BLIGHT_NO_CLOUD`,
  `DEMOLITION_RUNES`, `BLOODLUST_NO_SPRAY`, `BERSERK_NEW`, `CHARNEL_NEW`, `UPHEAVAL_AT_MOST`, `FUMES_FEED`, `HEAVY_STAGGER`,
  `FRONTS_LEAVE_NOTHING`. To switch one off, its one line; for a run, `WS_<NAME>=0` (`=1` on); a check turns one with
  `Words.ten(name, on)`. The dump of the game as it was (below) wants all eleven off: `WS_<NAME>=0` for each. Their numbers, the design's, in
  `TEN_TUNE` beside them (`words.json` is not touched). `THUNDER_SWAP` behind and `HEAVY_STAGGER` need `ONE_STAGGER` (on). Art's
  look for Bone Burst is its own switch, `CHARNEL_BONE_LOOK` (`fx_bone_burst.gd`, `--only=boneburst`), ON with `CHARNEL_NEW`, at
  his yes to its pictures, 30 Nov 2026, by pop-up: “Yes, looks good (Recommended)”.
- THE TEXTS: each switch carries the Story chat's held texts of its melds (`TEN_TEXT`, from `docs/story/meld_texts.md`): on, they
  show (in `words.gd data`, and in melds52.json's own table where it is another, for the line behind a move); off, the old ones.
  X filled from the design (Eruption 100, Demolition 50, Fumes 25); Eruption's front without Heat and Upheaval's behind, the
  design's lines; Charnel's front, his pick's line. Heavy II in front kept at its old text: the design leaves Heavy II as it is.
- `ERUPTION_SWAP`: `melds.gd used` (a use by his hand, `hero.gd _cast`, not an echo or a repeat) counts toward the 5th; the 5th use's
  first hit that lands erupts (`_erupt`, 150%, 2 tiles), one that strikes nothing on the next that does; no pool; behind no heat, its
  Burning Ground's Burn twice Flame's (`words.gd resolve`); `fx_melds3.gd` reads the front's count, the blaze at 4 of 5.
- `THUNDER_SWAP`: in front Power's and Lightning's own (Shock, the splash), no bolt out of the sky, no stun, no harder hit; every 4th
  use `_clap` round him for 80% of the average hit; behind, `monsters.gd _shock_beat`: every bolt of his Staggers what it strikes
  (`stagger_from`) while a move of his has it behind.
- `BLIGHT_NO_CLOUD`: `meldsredo_rules.gd killed`, no wither. `DEMOLITION_RUNES`: `wakes.gd add_rune`, no limit of one, 1.2 s, 1.5 wide
  and hard. `BLOODLUST_NO_SPRAY`: `meldsredo3.gd struck`, no spray.
- `BERSERK_NEW`: in front the quake below half his life (`meldsredo_rules.gd struck`), no 6% a stack, no red marks; behind
  `hero.gd berserk_kill`: a stack of Might and of Frenzy to 2 past the most, kept 5 s from the last kill (`might_over_t`,
  `frenzy_over_t`, `ten_wane`), a hit never lowers them, `might_stacks` to 7; no roar.
- `CHARNEL_NEW`, Bone Burst: `meldsreap_rules.gd bone_burst`, a tenth of a second after the kill: those within 1.5 tiles struck for
  50% of the average hit, physical, thrown 0.8 tiles (a boss never); what it kills bursts not again and leaves its soul; no Might, no
  `charnel:might`. TOLD for Art's look: `{"t": "boneBurst", "x", "y", "r": 1.5, "to": [the monsters struck], "far": 0.8}`. No sound
  of its own (none made; the design names the Bonebrute's only as “may”).
- `UPHEAVAL_AT_MOST`: `last_words.gd dodge_surge` passes it over; `hero.gd _landed_on`, a hit that brings his Might to his most
  (`most_might`, 7 with Momentum) calls `mh_surge.gd upheaval_spend`: all spent in a Surge round him, a third of Surging's surge a
  stack (100% at 5). Its own blow gives one stack again, as the dodge's surge did. `melds52_rules.gd might_most`: it builds to his most.
- `FUMES_FEED`: no cloud (`melds.gd hit`); `monster.gd _take`: while a move of his has Fumes in front, a Burning one takes 25% more of
  his poison, a Poisoned one 25% more of his fire, hits and ticks.
- `HEAVY_STAGGER`: `monster.gd rare_stagger` (and `stun_for`) take a stretch `k` and Daze's `short`: Bedrock 0.75 s, Daze 0.25 s and
  again after 0.75 s, never past 1 s (an elite half), the 1.5 s from its end; `stretch_stagger` (Gravity, Standstill, Anchor:
  `meldscity_rules.gd step`) by the strongest share from its length given, the wait moved with it; Bedrock's ring, Daze's stars,
  Burden's weight and fall (`meldsredo3.gd _held`), Mangle's tear (`mh_bleed.gd`) on the Staggered.
- `FRONTS_LEAVE_NOTHING`, each at its place: Stinger's venom (`mh_pierce.gd`), Gangrene's rot and Thornspray's roots and Bloodhex's
  drips (`mh_bleed.gd`), Smoulder's coals and Inferno's trail (`melds52_rules.gd`), Glide's ice (`meldsredo_rules.gd used`),
  Spearwall's row and Longspear's line (`mh_pierce.gd`), Bastion's walls, Resonance's ring and Tangle's snares (`mh_surge.gd`),
  Aftermath's smoke (`melds46_rules.gd`), Quietus' brief mark (`mh_cull.gd`, the front's cull only). LEFT WITH NOTHING OF ITS OWN in
  front: Quietus (Fleeting's and Culling's parts only) and Tangle (as the card says).
- CHECKS (1 Dec 2026; each under `--fixed-fps 30 --phone=1266x585 --touch=1`, its own XDG_DATA_HOME):
  - `--only=tenmelds` (`scripts/check_ten_melds.gd`; it turns the switches itself and puts back what it found): 42 of 42. The texts
    (30 melds, on and off); 1, four uses nothing, the fifth erupts round A, B and C for 150% of the hit as dealt, D not, no pool; a fifth
    from 12 tiles off strikes nothing, the sixth erupts; behind no heat, its ground x2.00, A burning 40.68 a second against 20.34;
    off, the pool and heat by hits. 2, it Shocks, no stun, B splashed, the 4th claps A and C for 80% of the average hit, D not; four uses
    12 tiles off, the clap all the same; off, no Shock, a 0.5 s stun; behind, a beat of bolts Staggers A and B 0.5 s, the elite C 0.25
    s, not again for 2.0 and 1.75 s, again at 2.1 s; off none. 3, no venom; behind its spread. 4, two runes lying 1.5 s after three
    uses, reach 3.00 (Volatile's 2.00 x 1.5), 1.2 s, 228 against 304 (x0.75); off one, 4.00, 2.4 s. 5, sprays 0 (off 2). 6, nothing thrown
    above half life, B and C at 40%; behind [5, 5], two kills [7, 7], a hit at 7 [7, 7], 5 s on [5, 5], no roar; off [5, 5] and the
    roar. 7, A killed, no Might, one burst: C 105 (50% of the average hit, 105) and thrown, D 0; B killed by it bursts not again,
    souls 2; off Might 8. 8, Might [1, 2, 3, 4, 1], spent once, a dodge none; with Momentum, at the seventh; off the dodge's. 9, a
    poison blow of 100 as 125, a fire blow 156, B only Burned 125, a Burn tick of 40 as 50, no cloud; off 100, 40, the cloud. 10,
    Bedrock 0.75 s, again after 2.25, its ring; Anchor 1.00 s, again after 2.50, the elite 0.50, Bedrock's 0.75 on one Bound with
    Anchor's mark 1.00 (not 1.5); a boss none; Daze 0.25 s, again after 1.00, its stars; Burden's weight and fall, Mangle's tear;
    off, 0.5, 0.4, never. 11, all fourteen: what each leaves seen off on the Strike, none of it on; Glide's skate stays.
  - ALL ELEVEN OFF, THE GAME AS IT WAS: `--only=tenmeldsdump --dump=<file>` (`check_ten_melds_dump.gd`, which names none of them: the
    thirty melds' texts, every move's `resolve` with each in front and behind at 0 and 100 points, and a fight of each on the Strike,
    front and behind, and the Whirlwind's turn, stepped by hand), written before any rule was touched (ca9d21d3) and after: the same
    to the byte (5388 lines), after every change since, the last at 5cb6dc71.
  - THE CHECKS THAT HOLD TODAY'S NUMBERS, taught: under a switch on, a case it changes is held by `--only=tenmelds`
    (`check_ten_melds.gd held_by`) and says so, in `check_melds.gd` (`--cases=meld:`), `check_redo.gd`, `check_high.gd`,
    `check_melds52.gd`; `check_reap5.gd` holds Bone Burst itself. `--cases=reap5` 20 of 20 off and with `CHARNEL_NEW`.
  - ARTERY BEHIND'S BURST, the miss the last bring-in found in `--cases=high:`: a test setup, not the rule. A had 429 life left after
    the first Strike, and the second Strike's certain critical (Precise's mark spent) killed it; a dead one does not burst
    (`mh_bleed.gd struck` asks `H.ok(m)`). Mended in the check: its pack 4000 life, as Bloodboil's and Mangle's. `--cases=high:artery`
    9 of 9.
  - THE DAMAGE CHECK (`--only=dmg`, the Warrior's quick attack into the floor 20 elite, `WS_DMG_WORDS` holding the words, the gear chosen
    for them; `scratchpad/ten-melds/dmg/summary.txt`), all four words, today against new: ERUPTION behind (Power, Swift in front)
    1,061,323 to 794,222 (x0.75); DEMOLITION behind 815,908 to 1,279,803 (x1.57); FUMES in front (Swift, Haymaker behind) 1,184,450 to
    1,436,308 (x1.21); UPHEAVAL behind 786,990 to 878,635 (x1.12; the check never dodges, so today's surge never came). The rows with
    the same words move by a tenth from run to run (Power in front alone, 325,622 and 293,322).
- SWITCHED ON, READIED FOR THE MAIN LINE (1 Dec 2026, on `build/change-ten-melds-bring-in`), each check under `--fixed-fps 30
  --phone=1266x585 --touch=1`, its own XDG_DATA_HOME, with all twelve on as pushed (the eleven and `CHARNEL_BONE_LOOK`):
  `--only=tenmelds` 42 of 42 (its first line now wants all eleven ON); every held text of the thirty melds shown as the game loads
  its words (55 of 55, in words.json's table and melds52.json's own); `--only=words --cases=reap5` 20 of 20 (Charnel in front: no
  Might, its bone burst told); `--only=shapewords` 48 of 48 (the seven rules live since the night before); `--only=runebag` 17 of
  19, taught one line and two pictures (`r06d_card_ten`, `r06e_card_ten_end`): the longest held card of the thirty (Glide), its
  texts the Story chat's with its switch on, wrapped whole on the card; its two wrong (Scald forming in the hollow, and flying into
  the bag) as before. `--only=words --cases=high:` (all 110), 6 of 9: twelve cases say “held by --only=tenmelds”; wrong, in front
  Smite and Mercy, behind Artery and Deadeye, the same with all eleven off (`WS_<NAME>=0` each; off, Mangle in front missed too);
  on a monster Bloodprice once, seen when run again with all on, alone and with the eight cases before it: not this change's.
- A FILM FOR HIM: `--only=tenmeldsfilm --shots=<dir> --frames=1` (`film_ten_melds.gd`; the switches it shows on for the run): Eruption
  erupting every 5th attack, Thunder's Shock and Thunderclap in front, Demolition's runes on every attack, Bedrock's longer Stagger and
  its ring, Glide, Tangle and Inferno in front with nothing on the floor. Made 1 Dec 2026 at 1266x584, 18 s,
  `scratchpad/ten-melds/ten_melds_film.mp4` with its ten stills; looked at, frame by frame at its moments.

## Bosses hit harder, boss by boss (the Build agent, 1 Dec 2026; OFF: the design's numbers fell a whole hero, back to Design)

His words, 30 Nov 2026: “Bosses don’t really attack fast enough to get through barrier.  By the time they attack again it’s filled
back up.”; to a first fix that slowed his Barrier, “Thats a terrible fix.  My defenses get worse to fight the boss?”; asked how
bosses should get through, “They need to hit harder.  They basically can’t hit you now anyway if they it needs to be
substantial”. Shown the design, by pop-up: “Yes, build it (Recommended)”, told a test run of the quarry boss and the Headsman
comes back before it goes live. The design: `docs/gameplay/bosses_and_barrier.md` (the Design lane's, merged in), its part d.

- THE SWITCH: `hero.gd` `BOSS_HIT_HARDER`, OFF (a `static var`, so a check can turn it; `WS_BOSS_HIT_HARDER=1` on for a run). Off,
  every blow is as it was: the number is asked, then left at 1. `BOSS_HIT` beside it, by kind, the design's (x2 to x7.5).
- ON: `hurt_by` asks `_boss_own(src)`: the monster whose own blow, mark or shot it is (`_blow_src`), alive and of a kind in
  `BOSS_HIT`, and `harder_off` false; the blow multiplied by its number after `foe.harder` and before rounding, so his armour,
  resistances, wards, Guarding's shield, the Unbowed and the Barrier meet it as any blow. Poison, burning, a melded word's
  after-blow and Leech's heal are worked from the blow divided by it (today's). `hurt_by` is now a wrapper round `_hurt_by` that
  holds `harder_off` true while the blow is worked, so nothing that hurts him inside a blow (a melded word's, a unique's) is ever
  harder. `last_blow` keeps `barrier` (what his Barrier took), `hard` and `own` (the number, the switch on or off), for checks.
- AS TODAY (`harder_off` around it): Twin's echo (`monster.gd _twice`, `perils.gd _twin_step`); a melded word's ground
  (`foe_words.gd _hurt_from`); the Drowned Eye's bile pool and the siege's bolts (`act1/colossus.gd _handle`, `by` pool and rain);
  ground that hurts again and again, `perils.gd _hurt(..., tick)`: the Fleshmancer's fire stream and lanes, the Carrion Queen's
  eclipse dives, the Crier's burning letters, the Rat King's flood (and his swarm's bites, `act2/ratking.gd`), the Censor's ink,
  the Moth's settled dust, the Queen's poison cloud (floor 18), the King's marching decree (floor 19, struck once a second while
  he is among them), every Warped Wordsmith ground that ticks (`ws_marks.gd _tick`, the spore cloud, Scald's beams, Blight), and
  the ordinary floors' own (sigil fire, censer smoke, firepot fire, spit pools, oil, the Stoker's coals, the Drowned's slick, the
  deer's hedge). Nothing found hurting from the Physician's light. A blow after its boss died, adds, hazards: never a boss's own.
  NOT DONE: a Twin Warden's second shot, ring or rain (`monster.gd` lines of the old kind's moves, a fresh shot or mark of its own)
  would be harder; only an endless Warden with Twin has it.
- CHECKS (1 Dec 2026, `--fixed-fps 30 --phone=1266x585 --touch=1`, each its own XDG_DATA_HOME): `--only=defence` 17 of 17, the
  switch off; `--only=dmg` (`WS_DMG=warrior`, `WS_DMG_GEAR` from tools/godot_dmg_gear.ts) ran through, no error; `--only=bosshit`
  (`check_boss_hit.gd`) 31 checks, 25 right: off, the Unfinished's slam on the floor 6 test Mage 40 (its roll less her armour); on,
  x4.5 (179: all her 171 Barrier and 8 of her life), the boulder, the Fleshmancer's shard, the Stag's gore, the Troll Chieftain's
  smash, the Mist Wolf's bite, the Drowned Eye's snap, the Rat King's blow each its number; a Cultist, a fire-stream tick, both
  Twin echoes, the Leech heal, the poison, a mark after its boss died, the bile pool, the siege's bolts, a melded ground, the
  flood: as today; the Barrier after a boss's blow 3 s then full 2 s later (Quickglass, its own wait). THE SIX WRONG ARE THE
  DESIGN'S NUMBERS, not the build: the Headsman's whole flurry (three cuts, his Flame with it) fells the floor 2 test Mage and the
  test Warrior from whole at x2, at the middle of his roll and the top (today 99 of 182, 54%); by the table, struck with their
  element as the game strikes (Flame, Lightning, Frost cut by resistance, not armour; the design reckoned every blow plain), the
  biggest moves of the Headsman, the Chained One, the Fleshmancer, the Carrion Queen and the Censor take 101% to 111% of a whole
  test Mage; and plain, the Fleshmancer's 81%, over four fifths. So the switch stays OFF and the numbers go back to Design.
- THE TEST RUN FOR HIM (`--only=bosshitfight`: the level select's test heroes, a plain player in reach, no dodging, a flask under
  35%; `--only=bosshitmoves`: standing off, whole before each move): all eight fights won, today and on, in 46 to 57 s. The
  Unfinished today never broke the test Mage's Barrier; on, every landed blow broke it (6 times in 7), its slam up to 163 of her
  231 life, nothing from whole more than 59% of her. The Headsman's lunge on, from a broken Barrier, takes all of a test Mage's
  90 life (fire, 82 at the middle); his vault on a whole Mage 92%; his flurry never landed in the fights. Written:
  `scratchpad/boss-hits/bosshit_fight.txt`, `bosshit_moves.txt`.
- THE FILM: `--only=bosshitfilm`, the floor 6 test Mage standing in the Unfinished's reach, its fist slam (in the wall, `slamWall`)
  today and on, frames to `<shots>/frames_off`, `frames_on`; made into `unfinished_slam_today_and_harder.mp4` with ffmpeg (9.5 s).

## Bosses by their profiles: the FEAR table and the profile fight run (the Build agent, 1 Dec 2026; BOSS_FEAR OFF, not tuned)

His words, 1 Dec 2026: “It's not a barrier problem, and it's not really a damage problem, it's a fear problem.  Non of these are
particularly scary.  All the bosses are slow and lumbering and hit so infrequently that a player with half a brain can dodge
almost everything.  And get hit so little that it doesn't pose a challenge.” — “Then balance him.  Take damage speed and life into
account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”. His yes to the plan:
“Yes, every boss (Recommended)”. The design: `docs/gameplay/bosses_and_barrier.md` parts g and h (the Design lane's, merged in).
This builds the tool Design tunes with and the Chained One's levers at part g's starting numbers. Nothing is tuned here.

- THE SWITCH AND THE TABLE: `scripts/boss_fear.gd`. `BOSS_FEAR` OFF (`WS_BOSS_FEAR=1` on for a run; a check sets
  `BossFear.BOSS_FEAR`); off, nothing in it is read and every boss is as today. `TABLE[kind]`, one place for every boss's levers:
  `life` (multiplier, laid in `monster.gd setup` for a boss while the switch is on, so the floors' files do not change), `hit`
  (blow multiplier), `pace`, `stopAt`, `slack`, and each move by id: `rate`, `after`, `cooldown`, `first`, `chain`; and the
  boss's own (the Chained One's `crackMark`, `turnAtCrack`, `ballMark`, `whirlExtra`, `whirlChase`). (Part g named `monster.gd`
  for the switch; it sits with the table instead, so there is one place to read.)
- A RUN'S OWN NUMBERS, no code edited: `--fear=chained.life=0.8,chained.lash.rate=1.6,chained.whirl.chain=` or the same in
  `WS_FEAR` (spaces or commas); printed as the run starts (`BOSSFEAR ...`, and the profile run's first line).
- THE CHAINED ONE WIRED (`chained.gd`, part g): each move's clock and his pictures `rate` times as fast; what is timed in real
  seconds divided by it (every mark's length, the hook's hold, the crack's run, the whirl's chains no closer than 0.3 s); the
  crack's lane marked at `crackMark` and he turns to the hero as it is; the ball's spot at `ballMark`; his spin `whirlExtra`
  times round, his chase in it `whirlChase`; his walk `pace` times, nearer (`stopAt`) and sooner (`slack`); and as the lash, the
  whirl or the ball ends (not one chained on itself, no chain to tear loose first) the move its `chain` names (the hook) begun at
  once if ready, the hero 3 to 7.5 off and in sight, marked `chained`. Off: `rate` 1, the table's numbers unread, nothing chained.
  The other bosses: a table of theirs in `boss_fear.gd` and their script reading it the same way, one by one.
- THE BLOW (`hero.gd`): with `BOSS_FEAR` on, a kind in the table takes its `hit`, `BOSS_HIT_HARDER` on or off. Built with it,
  part d's two rules for any harder blow (either switch): THE CAP (`BOSS_HIT_CAP` 0.6, no harder blow past three fifths of a whole
  hero unless it was more today; what it leaves, poison and the rest, from today's blow) and THE BREATH (`BOSS_HIT_BREATH` 2.5 s:
  after a harder blow, that boss's blows as today until the hero's clock passes his `hard_until`). `last_blow` keeps `bo` (a
  living boss's own blow); `blow_log`, when a check sets it to an Array, keeps every blow as it lands, with `roll_k` (his roll's
  top over the roll it had; `monster.gd last_roll`).
- THE PROFILE FIGHT RUN (`check_boss_profile.gd`): `--only=bossprofile --boss=<kind>`. The boss of his floor against the floor's
  six test heroes, switch off then on, two players. CARELESS: bosshitfight's (in reach, quick attack and hold, never a dodge, a
  flask under 35%), out of a move of many blows after its fifth (part g), a melee one back in when its last blow is marked.
  GOOD: 0.25 s after a warning shows (a move's start for a blow in reach, a line, a lane, a mark), if he stands in what it will
  strike he stops attacking and walks out the shortest clear way (sixteen tried) at 4.6 tiles a second; his evade if he cannot be
  out in time (one every 4 s; not the Brawler's crouching jump: he lets his combo go, his R, and walks); no step toward it and,
  melee, no swing unless the boss is in reach until it has struck. The touch stick is put aside for the run (it held him still
  every frame). Measured, part h's: moves begun and to dodge a minute, each warning's length, the good player's hits a minute,
  flasks, falls and fight, the careless player's falls, flasks and fight, the basic and heaviest blow as a share of a hero whole,
  the worst move or chain and the worst harder blow at the top of the roll; one table, today, on, target (part h's table, every
  boss's in the file). `WS_PROFILE_CLS`, `_SIDES`, `_PLAYERS`, `_CAP` (150 s), `_REACT` narrow it; `WS_PROFILE_TRACE=1` tells
  every blow on the good player. Written `<shots>/bossprofile_<kind>.txt`. Runs headless (`godot --headless`): 8.2 minutes for
  the Chained One, all 24 fights. `--only=bossprofilefilm`: the good player, off then on, 20 s each, a line over it.
- THE CHAINED ONE, TODAY AGAINST PART G'S NUMBERS (the six floor 3 test heroes, means; his life 2025 both):

  | | today | BOSS_FEAR on (part g) | target (part h) |
  |---|---|---|---|
  | moves begun a minute | 12.6 | 18.7 | |
  | moves to dodge a minute (good) | 17.7 | 24.9 | 29 |
  | warnings, s | 0.50-0.87 | 0.36-0.80 | 0.6-0.7 |
  | good: hits taken a minute | 1.1 | 5.7 | 3.6 |
  | good: flasks, falls | 0.2, 0 | 1.0, 0.7 | 0-1, 1 in 10 |
  | good: fight, s | 82 | 78 | 50 |
  | careless: falls, flasks, fight | 3.2, 3, 59 s | 5.2, 3, 62 s | 1-2 falls |
  | basic blow (lash's first), heaviest | 11%, 16% (the crack) | 14%, 19% (the ball) | 16%, 32% |
  | worst move or chain, top of roll | 95% (the whirl, the Brawler) | 84% (whirl then hook, the Warlock: fell) | 80% at most |
  | worst one harder blow, top of roll | none | 25% (the lash) | 60% at most |

  Each warning on: lash 0.62, crack 0.52, whirl's chains 0.54, its ring 0.46, hook's line 0.62, the blow waiting 0.36, ball 0.63,
  a chain torn loose 0.80 (today 0.87, 0.60, 0.70, 0.60, 0.83, 0.50, 0.97, 0.80). Read with care: the GOOD BRAWLER is the
  model's weak player (his combo locks him as it plays: 13.7 hits a minute and 4 falls on, 5.7 a minute today; without him the
  good players take 0.2 a minute today and 4.2 on); the worst-chain line is a careless Brawler held in the whirl by his combo
  (today 95%, past the five chains rule 3c counts) and, on, a Warlock whirled and hooked who fell (84%). Poison apart.
- THE FILM (a first look, before tuning): `chained_one_today_then_fear_on.mp4`, the good player (the floor 3 test Warrior),
  20 s today then 20 s with `BOSS_FEAR` on, a line over each; frames looked at and deleted.
- CHECKS (1 Dec 2026, 17:56 UTC, `--fixed-fps 30 --phone=1266x585 --touch=1`, each its own XDG_DATA_HOME): `--only=bossprofile
  --boss=chained` (headless), all 24 fights won, the table above; `--only=bossprofilefilm` (xvfb, opengl3);
  `--only=bosshit` 32 checks, 30 right: the new line 25, BOSS_FEAR on, a Chained One's blow x1.25, the next 1 s later x1.00 (the
  breath), 2.6 s after x1.25, off x1.00; the shard and the bite (x7.5, x7) held to the cap, 241 of 402; the two wrong are the
  table's design numbers as before (27, 28). `--only=defence` 17 of 17. BOSS_FEAR and BOSS_HIT_HARDER OFF.

## The Chained One tuned: two more levers, the ball's blow and the hook's mark (the Build agent, 1 Dec 2026; BOSS_FEAR OFF)

His words, 1 Dec 2026: “Then balance him.  Take damage speed and life into account and balance him.  It’s not a giant blanket
“triple their damage” “halve their life”.  Balance it”. Design tuned him (`docs/gameplay/bosses_and_barrier.md` part i, branch
design/tune-the-chained-one 88564598); two of his targets wanted levers the table did not have. Built here, and set to those two
targets only; no other number changed.

- `<move>.hit` (`boss_fear.gd`): a move's own blow multiplier, on top of the boss's `hit`, for every blow of that move. His script
  names the move as it strikes (`monster.gd fear_move`, set round `harm_hero` in `chained.gd _blow`); `hero.gd _boss_own` takes
  `hit` times it, so the cap (three fifths of a whole hero) and the breath (2.5 s after a harder blow, as today) meet it as any
  harder blow. Unset, 1. SET: `chained.ball.hit` 1.2 (his blows x1.35, the ball's x1.62 in all).
- `hookMark` (`chained.gd _hook`): when the hook's blow waiting is marked in its clock (today 2.57 s; the blow at 3.07). Unset, as
  today. SET: 2.29, so at the hook's rate 1.2 its warning is 0.65 s (0.42 at Design's tune). A hero still being dragged in sees it
  laid while he is held: he is let go about 0.2 s after it shows (the hold is as it was), with about 0.45 s left to get out.
- THE BALL'S 32%: the run's "heaviest blow" is the mean of a move landed twice or more, and against these six heroes the ball lands
  0 to 3 times a run (the good players stay in, the ranged careless ones take it), so it was measured both ways. IN THE FIGHT (the
  run's own measure, as Design's 23% and the basic 16% were): careless ranged runs at x1.2 landed it at 36, 26, 31, 33 and 35%
  (mean 32%; the run's line 31% and 32%). ON A FRESH HERO standing in it, unshocked (`--only=bosshitmoves` with `WS_BOSS_FEAR=1`,
  `WS_BOSSHIT_BOSSES=3`, `WS_BOSSHIT_ONLY=ball`, the six floor 3 test heroes, 5 or 6 throws each): today 16.5%, Design's tune 21.9%,
  x1.45 31.8%, so at x1.2 about 26%. The difference is his Lightning (the trial's Chained One has it): a shocked hero takes a fifth
  more, and in the fight the ball mostly lands on a hero already shocked. x1.45 (32% on a fresh hero) was tried: in the fight it
  took 35 to 44% (mean 39%) and the ball then the hook came to 77% of a whole Ranger at the top of the roll, near the 80% limit.
- THE TABLE (the six floor 3 test heroes, careless and good; today and with the two levers from this branch's full run; Design's
  tune from part i's run):

  | | today | Design's tune | with the two levers | target |
  |---|---|---|---|---|
  | moves begun a minute | 12.9 | 18.2 | 18.0 | |
  | moves to dodge a minute (good) | 18.0 | 23.7 | 24.7 | 29 |
  | warnings, s | 0.50-0.87 | 0.42-0.80 | 0.60-0.80 (hook's blow waiting 0.65) | 0.6-0.7 |
  | good: hits taken a minute | 0.8 | 4.3 | 3.2 | 3.6 |
  | good: flasks, falls | 0.0, 0.0 | 0.7, 0.2 | 0.5, 0.0 | 0-1, 1 in 10 |
  | good: fight, s | 73 | 47 | 48 | 50 |
  | careless: falls, flasks, fight | 3.2, 3.0, 60 s | 1.3, 3, 34 s | 1.7, 3.0, 35 s | 1-2 falls |
  | basic blow, heaviest | 11%, 17% (lash #3) | 16%, 23% (ball) | 17%; the ball 32% in the fight (5 landings; this run's line 18%, lash #3: the ball landed once, 35%) | 16%, 32% |
  | worst move or chain, top of roll | 89% (whirl, Tinkerer: fell) | 53% | 55% (lash, Ranger) | 80% at most |
  | worst one harder blow, top of roll | none | 30% (ball) | 35% (ball) | 60% at most |
  | his life | 2025 | 1215 | 1215 | |

  Each warning with the levers: lash 0.60, crack 0.62, whirl chains 0.70, its ring 0.60, hook line 0.71, the blow waiting 0.65, ball
  0.63, a chain torn loose 0.80 (as today). The good players' hits differ run to run (3.2 to 4.3 a minute at the same numbers in
  the tries); the Brawler is still most of them (80 s, 3 flasks).
- THE FILM FOR HIS YES: `scratchpad/chained-tuned/chained_one_today_then_tuned.mp4` (40.7 s, 1266x584): the floor 3 test Warrior,
  the good player, 20 s today then 20 s tuned, a plain line over each and his life and Barrier and the boss's life under it, every
  frame; and five stills. `--only=bossprofilefilm` takes `WS_PROFILE_FILM_OFF`, `WS_PROFILE_FILM_ON` (its two lines, "|" between)
  and `WS_PROFILE_FILM_SEED` (4242; the film's 11), and tells each side's moves and the blows that landed. Today he is never
  touched; tuned his Barrier is broken to 9 of 68 by the whirl in 9 s, and the boss is at 810 of 1215 at 20 s (1662 of 2025 today).
  The ball and the hook do not come in these 20 s: a Warrior who stays in reach is lashed and whirled, not thrown at.
- THE BRAWLER'S LOCK (Design's finding, NOT changed): his combo is `heroes/brawler.gd`. A move being played (`mv`, `_play`) lets him
  walk only in its wind-up and wind-down (`_walkable`, at `TUNE.walk`, 0.6 of his pace); in its blow the art carries him
  (`_carry_at`), not the stick. Three globes in (`_full`) and the combo is locked: presses wait for its end. R (`change`, the check's
  `auto_change`) cancels it at once (`step`, "THE COMBO CANCELLED"), and the run's good Brawler presses it as a warning shows, but he
  stands nearest of all (0.86 tiles), has no evade he uses (his jump crouches first), and is struck mid-jab (the trace: `jab/q1`).
  A fix would touch `brawler.gd` (let a move's blow be broken off by a step as R does, or let his jump leave the floor at once when
  a warning shows) and its rules in `docs/gameplay/RULEBOOK.md` if the lock is his price: a Design question and his yes first.
- CHECKS (1 Dec 2026, by 19:57 UTC, `--fixed-fps 30 --phone=1266x585 --touch=1`, each its own XDG_DATA_HOME): `--only=bossprofile
  --boss=chained` (headless), all 24 fights won, the table above (7.0 minutes); careless ranged runs (`WS_PROFILE_SIDES=on`,
  `WS_PROFILE_PLAYERS=careless`, `WS_PROFILE_CLS="mage ranger warlock tinkerer"`) three at x1.2 and three at x1.45; the ball alone
  (`--only=bosshitmoves`, above) today, at Design's tune and at x1.45; `--only=bosshit` 32 checks, 30 right: its line 25 now reads
  the table's `hit` (it asked part g's 1.25, so it was wrong at Design's 1.35) and adds a ball's blow, x1.62 asked and struck; 27
  and 28 are the old design numbers, as before; `--only=bossprofilefilm` (xvfb, opengl3), frames looked at and deleted. BOSS_FEAR
  and BOSS_HIT_HARDER OFF.
- BOSS_FEAR ON, THE CHAINED ONE ONLY (the Build agent, 1 Dec 2026, build/update-2026-12-01b): his yes, 1 Dec 2026, by pop-up, to
  the film: “That’s fine, but he just looks sped up”; asked how to fix that: “Just keep it.  This is a rabbit hole I didn’t want
  to get into at this stage of the game”. `boss_fear.gd BOSS_FEAR` true; his is the only kind in its table, so every other boss is
  as before (its life, pace, moves; its blows never made harder, so no cap and no breath on them: `hero.gd _harder_on`);
  BOSS_HIT_HARDER stays OFF. His life is 2025 x0.6 = 1215 as he is made (`monster.gd setup`), in the story, hardcore and endless
  alike; floor 3's file is left at 2025 (the multiplier does it). `--only=bossfearlife` (`check_boss_fear_life.gd`, headless):
  floor 3 laid in the story, hardcore and as an endless level at delve depth 1 and 2, the switch on and off: 1215, 1215, 6075,
  8100 (off 2025, 2025, 10125, 13500), the Headsman 2002 with it on; 10 of 10.

## The Headsman wired for his profile (the Build agent, 2 Dec 2026; BOSS_FEAR ON for the Chained One only; NO ENTRY OF HIS, not tuned)

His words: “The headsman does flips and attacks quickly, he should be faster, deal more damage, but have less life.” — “He’s not
scary, you just run out of potions because he takes forever to kill.” — “Put the headsman back into the pool to be balanced
properly”. Second in part h's order; his profile QUICK at floor 2. This wires his levers; Design sets the numbers.

- HIS LEVERS (`scripts/headsman.gd`, read from `boss_fear.gd TABLE["headsman"]` as `chained.gd` reads the Chained One's): each
  move (`lunge`, `dashL`, `dashR`, `flurry`, `wheel`, `vault`) by its id: `rate` (its clock and his pictures so many times as fast),
  `after`, `cooldown`, `first`, `chain` (a move begun at once as it ends, if ready, the hero in its reach and in sight and its way
  clear; not one itself chained on), `hit` (that move's own blow multiplier: `monster.gd fear_move` set round `harm_hero`), and
  `near`, `far` (the hero's distance at which he may use it: new, for him, see below); his `life`, `hit`, `pace`, `stopAt`,
  `slack`; and his own: `vaultMark` (when the vault's spot is marked in its clock, 0.26 today; the slam at 1.44: its warning
  (1.44 - vaultMark) / rate), `flurryCut1`, `flurryCut2`, `flurryCut3` (each cut's share of his blow: 0.7, 0.7, 1.0 today: part
  h's “the flurry's cuts”), `wheelEvery` (the wheel's blows at most so often, real seconds, 11/30 today) and `dashShare` (the wait
  a dash lays on the other, 2.0 s today). What is timed in real seconds (the vault's mark, the wheel's gap) divided by `rate`.
- NO ENTRY OF HIS IN THE TABLE, so with BOSS_FEAR on as it is he is as today: every lever reads today's number (`--only=bossfearlife`
  line 11 lists them all), his life 2002, his blows never made harder. An entry, once Design gives one, acts at once: only at his yes.
  A run tries numbers without code: `--fear=headsman.life=0.35,headsman.lunge.rate=1.3,headsman.wheel.chain=lunge,headsman.vaultMark=0.5`
  (all tried: the life read as made, 1001 at x0.5; the warnings shorten by the rate; a chain on; the mark later).
- THE PROFILE RUN READS HIS MOVES (`check_boss_profile.gd`), as it reads the Chained One's: the lunge the half round before him to
  3.7 tiles from its start to its blow; the flurry's three cuts each a circle where it will fall, read as one, from its start to its
  first cut and on to its last; the wheel a lane before him from where it starts to where it stops; the vault from its mark
  (`vault_mark`); the dashes strike nothing. (Before, he was read as any other boss: a ring round him to each move's `far`, his
  dashes too, so its figures of 1 Dec, 28 moves a minute, are not these.) The table now also tells each move begun a minute and
  each blow as it landed (mean share, how many times), for every boss.
- HIM TODAY AGAINST PART H (`--only=bossprofile --boss=headsman`, the six floor 2 test heroes, careless and good, 12 fights, all won;
  in brackets a second run with the switch on and no entry, which is today: the run is not frame-for-frame repeatable, the same
  fight twice differs by a few seconds):

  | | today | target (part h, QUICK, floor 2) |
  |---|---|---|
  | moves begun a minute | 35.5 (lunge 13.9, dashL 7.5, dashR 7.1, wheel 4.2, flurry 2.7, vault 0.1) | |
  | moves to dodge a minute (good) | 17.6 (17.5) | 36 |
  | warnings, s | 0.60-1.18: lunge 0.60, wheel 0.80, the vault's mark 1.18 | 0.5-0.6 |
  | good: hits taken a minute | 5.2 (4.9); the Brawler 12.7 of it, the other five 1.7 to 6.8 | 4.5 |
  | good: flasks, falls | 1.0, 0.3 | 0-1, 1 in 10 |
  | good: fight, s | 83 (85) | 30 |
  | careless: falls, flasks, fight | 4.2, 3.0, 75 s | 1-2 falls |
  | basic blow (the lunge), heaviest | 23%, 23% (the lunge: 132 landings; the wheel 12% a turn, up to three turns) | 26%, 45% |
  | worst move or chain, top of roll | 45% (the wheel, the Ranger: fell) | 80% at most |
  | worst one harder blow | none harder | 60% at most |
  | his life | 2002 | (the fight's length) |

- WHAT DESIGN SHOULD KNOW BEFORE TUNING HIM: HIS FLURRY AND HIS VAULT NEVER LAND IN THE FIGHT (not once in 12 fights; a careless
  Mage traced). The flurry's cuts fall 3.4 to 5.5 tiles before him and the vault's slam 6.1, but he begins the flurry on a hero 2.2
  to 6.2 off and the vault 3.7 to 8.4, and he walks to stand 2.6 off (setting off again past 3.2), so the heroes, melee and ranged
  alike, are almost always too near: the flurry passes over them and the vault is begun 0.1 times a minute. So today his heaviest
  blow is his lunge, and the 42% part h's model gave the vault does not come. Tried for a run (`flurry.near=0, vault.near=0,
  vault.cooldown=5`): the vault 4.1 a minute, the flurry 3.8, still neither landed. The levers that bear on it: `near` (the flurry
  and the vault only on a hero far enough off for them to reach: about 3 and 4.5), `stopAt` and `slack` (where he stands), or
  `lunge.hit` and `wheel.hit` carrying his damage. Where the cuts and the slam fall is his pictures' (art), not a lever. His
  dashes are two fifths of the moves he begins and strike nothing: “moves begun” counts them, “moves to dodge” does not.
- CHECKS (2 Dec 2026, by 17:56 UTC, `--fixed-fps 30 --phone=1266x585 --touch=1`, each its own XDG_DATA_HOME): `--only=bossprofile
  --boss=headsman` (headless) twice, off then on (8.7 minutes) and off alone (4.5), all fights won, the table above; short runs
  with his numbers given (`--fear=`, the good and careless Mage and Ranger, 60 s): rate, chain, life, hit, near, vaultMark,
  wheelEvery, dashShare as asked; `--only=bossprofile --boss=chained` (headless, `WS_PROFILE_SIDES=on`, as live), all 12 won, his
  tuned figures: 24.6 to dodge a minute, warnings 0.60-0.80, a good player's hits 3.7 a minute, flasks 0.5, falls 0, fight 48 s;
  careless falls 1.7, fight 35 s; basic 16%, the ball 29%, worst move 52%, worst harder blow 37%, his life 1215;
  `--only=bossfearlife` (headless) 13 of 13 (three new: his levers as today with no entry, a run's numbers read as given, his
  life x0.5 1001); `--only=bosshit` (xvfb, opengl3) 32 checks, 30 right (25, BOSS_FEAR's x1.35 and the ball's x1.62, right; 27
  and 28 the old design numbers, as before); `--only=defence` (xvfb, opengl3) 17 of 17. BOSS_FEAR ON (the Chained One only),
  BOSS_HIT_HARDER OFF, as on main.

## The Headsman tuned, and his bound back (the Build agent, 2 Dec 2026; his entry ON at his yes to the film, 2 Dec 2026: brought in, see the update below)

His words: “The headsman does flips and attacks quickly, he should be faster, deal more damage, but have less life.” — “He’s not
scary, you just run out of potions because he takes forever to kill.” Design tuned him (part j: his entry in `boss_fear.gd`); his
flurry and his vault seldom or never landed (their cuts and slam fall 3.4 to 6.1 tiles before him; he begins his moves on heroes
1.5 to 2.1 off). NOT ON THE MAIN LINE UNTIL HIS YES (now given, and brought in: the update below): his entry acts at once wherever it is (BOSS_FEAR is on), so it waits for his yes to the film
(PICTURES FIRST: his wheel, flurry and vault play faster, and he bounds back before the last two).
- HIS BOUND BACK (`headsman.gd`; levers `flurry.backstep`, `vault.backstep`, tiles; unset, none: today): on a hero nearer than the
  move's `near`, picked only if the bounds bring the hero into its reach (`near` to `far`) and their way is clear; he turns side-on
  to the hero and makes HIS OWN BOUND ASIDE, the dash's picture as it is (dashL or dashR, whichever carries him away as he is
  drawn), 1.5 tiles a bound (so the tiles are taken in whole bounds), then the move at once, turned to the hero. NO NEW PICTURE:
  a hop straight back while facing the hero has none of its own (Art's, if he wants one). The bound is ACTS' "back", never picked
  on its own; it draws no random number as he wakes, so with no `backstep` every fight is as before it was added. The profile run
  counts it as "back" (a move begun, none to dodge; the bounds and the move after them are one chain in its counting).
- SET IN HIS ENTRY: 3 tiles (two bounds) before each, a fit of where they fall: a hero 1.5 to 2.1 off is then 4.5 to 5.1 off,
  inside the flurry's third cut (4.2 to 6.8) and the vault's slam (3.5 to 8.8); one bound leaves the flurry short and the vault
  at the slam's edge. Tried first by `--fear=headsman.flurry.backstep=3,headsman.vault.backstep=3` (the same figures within a run's
  wobble), then written in.
- THE TABLE (`--only=bossprofile --boss=headsman`, the six floor 2 test heroes, careless and good, 24 fights, all won; today and
  with the bound from this run, Design's tune from part j):

  | | today | Design's tune | with the bound | target (part h) |
  |---|---|---|---|---|
  | moves begun a minute | 34.7 | 37.2 | 40.6 (lunge 9.7, bounds back 11.7, vault 5.8, wheel 7.7, flurry 0.8, dashes 5.3) | |
  | moves to dodge a minute (good) | 18.4 | 27.8 | 21.2 | 36 |
  | warnings, s | 0.60-1.18 | 0.55-0.60 | 0.55-0.60 (the flurry 0.56) | 0.5-0.6 |
  | good: hits taken a minute | 5.5 | 7.7 | 5.0 | 4.5 |
  | good: flasks, falls | 1.3, 0.3 | 1.2, 0.3 | 0.8, 0 | 0-1, 1 in 10 at most |
  | good: fight, s | 83 | 34 | 32 | 30 |
  | careless: falls, flasks, fight | 3.0, 2.5, 75 s | 1.8, 2.8, 25 s | 1.3, 1.8, 28 s | 1-2 falls |
  | basic blow (the lunge) | 23% | 27% | 29% | 26% |
  | heaviest blow | 23% (the lunge) | 27% (the lunge; the vault too seldom to count) | 46% (the vault, 11 landings) | 45% |
  | worst move or chain, top of roll | 44% (the wheel) | 47% (the wheel) | 56% (two bounds then the vault, a Ranger) | 80% at most |
  | worst one harder blow, top of roll | none harder | 36% (the lunge) | 56% (the vault) | 60% at most |
  | his life | 2002 | 641 | 641 | |

  THE VAULT NOW STARTS AND LANDS: begun 5.8 a minute (Design's 1.2), its mark warned 0.55 s, it landed 11 times (46% of a hero, his
  heaviest, as part h asks). It lands on a hero who keeps off (traced in a try: the careless Mage and Ranger); a melee hero who
  follows him in as he bounds is under the slam again, and a good player steps out of the mark. THE FLURRY STARTS BUT DOES NOT
  LAND: begun 0.8 a minute (Design's none), warned 0.56 s with the hero standing in it, never struck: it is the third pick of his
  "biggest ready" order, behind the vault and the wheel (ready every 3.5 and 2.5 s), so it seldom comes, and when it does a hero
  following him in is under its cuts by the first (0.56 s) and a good one steps out. That is Design's (its order, its waits) or
  Art's (cuts nearer), not the bound's. No rule broken: the worst move or chain 56% (under 80%), the worst harder blow 56% (under
  60%), the careless player's falls 1.3 (one or two). What moved: MOVES TO DODGE 21.2 (Design's 27.8; target 36): the bounds are
  a second of nothing to dodge before each vault; the good player's hits 5.0 (7.7; target 4.5).
- `--only=bossfearlife` lines 10 and 11 now ask for his entry: his life 2002 x0.32 = 641, his levers as his entry has them (today's
  where it names none), each move's `backstep` with them; line 14 new: a run's `backstep` read in whole bounds (2 tiles one, 3 two).
  Line 12 reads his own row by its place after ACTS (one more act now).
- THE FILM FOR HIS YES (`--only=bossprofilefilm --boss=headsman`, the good player, 20 s today then 20 s tuned, a plain line over
  each, his life and Barrier and the boss's life under it), in the Build agent's scratchpad, `headsman-tuned/`:
  `headsman_mage_today_then_tuned.mp4` (40.2 s, 1266x584; tuned: two bounds back before each of his first two vaults, three
  vaults in all, one slam lands, her Barrier 92 to 12; the flurry does not come in these 20 s), `headsman_warrior_today_then_tuned.mp4` (40.8 s; tuned:
  two vaults, both passing over the Warrior, who follows him in), `headsman_flurry_alone.mp4` (14 s, tuned, his vault and wheel
  held back by `--fear=headsman.vault.first=999,headsman.wheel.first=999` so that the flurry comes, labelled so: two flurries after
  two bounds each, both on the Mage, who steps out); stills `still_1_bound_back.png` to `still_6_flurry_third_cut.png`. Frames
  looked at and deleted.
- CHECKS (2 Dec 2026, by 20:10 UTC, `--fixed-fps 30 --phone=1266x585 --touch=1`, each its own XDG_DATA_HOME): `--only=bossfearlife`
  (headless) 14 of 14; `--only=bossprofile --boss=headsman` (headless) off then on, all 24 fights won, the table above (6.6
  minutes), and on alone with the bound given by `--fear=` (2.3 minutes); `--only=bossprofilefilm --boss=headsman` (xvfb, opengl3)
  the Mage, the Warrior, and the flurry alone. Nothing else touched; BOSS_FEAR ON (the Chained One and, on this branch, the
  Headsman), BOSS_HIT_HARDER OFF.

## Each boss his own switch; the act1 bosses wired; the Hollow Stag, the Drowned Eye and the Ossuary Amalgamation tuned (the Design-and-Build lane, 4 Dec 2026; his switch OFF)

- EACH BOSS HIS OWN SWITCH (`boss_fear.gd LIVE`): a kind acts by his FEAR entry only while BOSS_FEAR and his own switch are on
  (`Fear.has`, `val`, `move`); the Chained One and the Headsman on (as they were), the Hollow Stag and the Drowned Eye OFF.
  `WS_FEAR_ON=stag,eye` / `WS_FEAR_OFF=...` for a run; `Fear.set_live(kind, on)` for a check. The profile run and its film turn
  the fought boss's switch with the side (off: today; on: his entry).
- EVERY ACT1 BOSS WIRED (`act1.gd`): each move's `rate` (its clock and pictures; a script's own rate set in `start` wins),
  `after`, `cooldown`, `first`, `near`, `far`, `chain` (begun at once as it ends, ready, the hero in reach and sight) and `hit`
  (`m.fear_move` while it acts), and the walk's `pace`, read from his entry by the move's id without his kind ("stag:gore" is
  `stag.gore`). Off, or no entry: every number his act's own, as before.
- THE HOLLOW STAG (`act1/stag.gd`): `pace` (his bounds as quick, each as long), `stareEvery` (6), `standFor` (0.25 s); his
  landing checks read his gore's `far` and his charge's `near`/`far`; his charge's lane is drawn by the charge's own clock (a
  rate). His entry: Design's tune, part k of docs/gameplay/bosses_and_barrier.md (life x1.25, blows x2.6, gore x1.65, the charge
  on a gore, every 2.5 s).
- THE DROWNED EYE (`act1/colossus.gd`, `colossus_fight.gd`): `slamRate`, `eyeRate`, `gazeRate` (his tentacles' slams, his eye's
  slam, his gazes: their clocks and pictures), each of his blows named for its own `hit` (`a1.lastBy`, `fear_move`).
- THE PROFILE RUN (`check_boss_profile.gd`) reads the Stag (his gore's sweep, his charge's lane, the wood's new edge) and the
  Drowned Eye (his fight's threats read every frame from `colossus_fight.gd`: slams, waves and the crash, the shovel's hooks and
  the snap, the gaze, the bile and its pools, the eye's slam, the siege's bolts; the player goes for the nearest tentacle his blows
  reach, his body in phase 3; the obelisks not lit, as in practice: `M.practice` on for his fights). Each fight line names the
  boss's words. `WS_PROFILE_FILEWORDS=1`: his file's words, not rolled for the visit (the run and the film).
- CHECKS: `--only=bossprofile --boss=stag` (headless, 11 minutes, 24 fights won: part k's table); with `WS_PROFILE_FILEWORDS=1`;
  `--only=bossprofilefilm --boss=stag` (xvfb). `--only=bossfearlife`: 12 of 14 right; lines 2 and 10 (the Chained One's and the
  Headsman's story life) read 1580 and 493 for 1215 and 641: the boss's words now rolled each visit (BOSS_WORDS_EACH_VISIT, Vast
  and the like) change his life after the multiplier; not of this branch (its levers lines all right).
- THE DROWNED EYE TUNED (his switch OFF): his entry (`boss_fear.gd`, "eye"), Build's tune, part l of
  docs/gameplay/bosses_and_barrier.md: blows x2, the snap x0.8 of it, `slamRate`, `eyeRate`, `gazeRate` 0.75 (warned 1.24 and
  1.20 s), his life held. The profile run for him: a hero whose first move is shorter than 4.5 tiles stands within it of a
  tentacle (none of the six today); `WS_PROFILE_FILM_FROM` (seconds): the film begins that far into the fight. CHECKS:
  `--only=bossprofile --boss=eye` (headless; his fights three to six minutes: an hour a side for the twelve; `WS_PROFILE_CLS`
  without the Warlock, whose hellbolts never reach his tentacles in the fight run: part l, for Build); `--only=bossprofilefilm
  --boss=eye` (xvfb); `--only=obelisks` with `WS_FEAR_ON=eye` (xvfb: headless it stands at its first line).
- THE OSSUARY AMALGAMATION TUNED (its switch OFF, `LIVE["amalgam"]`): its levers (`amalgam.gd`), each move's `rate` (its clock,
  its pictures, its marks on the floor, the rain's skulls and the floor's arms laid on that clock), `after`, `cooldown`, `hit`
  (`_blow` names the move: `m.fear_move`), and `armsRate` (the floor's arms after its slam); its entry, part m of
  docs/gameplay/bosses_and_barrier.md: life x1.07, blows x2.3, devour x0.67 of it, the fan x0.75, devour x0.65, the floor x0.75
  and its arms x0.6, the rain, the floor and devour every 8, 7 and 9 s. The profile run reads it (`check_boss_profile.gd`: its
  fan's dozen arm lines, devour's cone and maw, the rain's skulls and the floor's arms from their marks). CHECKS:
  `--only=bossprofile --boss=amalgam` (headless, about 25 minutes both sides; once it stood still at its fourteenth fight: a
  player at a time, `WS_PROFILE_PLAYERS`, is surer); `--only=bossprofilefilm --boss=amalgam` (xvfb).
- THE FLESHMANCER TUNED (build/tune-bosses-3, 5 Dec 2026; his switch ON at his yes to the film, 5 Dec 2026, `LIVE["fleshmancer"]`): his levers (`fleshmancer.gd`),
  each move's `rate` (its clock and his pictures, and what it sends out on that clock: `perils.gd` runs a mark tagged `fm_rate`
  that much faster), `after`, `cooldown`, `first`, `hit`; and `blinkEvery`, `crowd` (his teleport's clocks). While his switch is
  on his shards, rings, fire and rising are his own blows (`src`, named for their move: `fear_move`, perils.gd `_hurt`), so his
  blow multiplier, the cap and the breath meet them; off, they carry no source, as today. FOR THE CHECKS ONLY: each of them is
  marked his (`of`, `roll_k`), and a blow of a boss's mark is weighed as his (hero.gd `peril_by`: blow_log `bo`), his switch off
  or on; nothing in the game reads it. His entry, part n of docs/gameplay/bosses_and_barrier.md. The profile run reads him
  (`check_boss_profile.gd`): each fan of shards' lanes, the rings' hands (two warnings), the fire's reach all round him, where he
  rises. CHECKS: `--only=bossprofile --boss=fleshmancer` (headless, about 10 minutes a side); `--only=bossprofilefilm
  --boss=fleshmancer` (xvfb).
- THE WARDEN TUNED (build/tune-bosses-3, 5 Dec 2026; his switch ON at his yes to the film, 5 Dec 2026, `LIVE["warden"]`): MADE GENTLER than today (the fight run
  finds him more than “gentle” against the floor 1 heroes). A boss of the old kind (`monster_moves.gd`), so his levers are in
  `monster.gd`: each move's `rate` (`_mrate`: its wind-up, its recovery and his pictures, the lockdown's bars' wait), `after`,
  `cooldown`, `first`, `hit` (`_fear_mv`, by the move's id); each blow named for its move as it lands (`fear_move`, round
  `_land_move`), his bolts in flight too (`monsters.gd`). THE BREATH (hero.gd `hurt_by`) now follows only a blow made harder
  (`hard > 1.0`): a boss whose blows are made softer (his "hit" ×0.45) has none; every other tuned boss's are harder, so nothing
  changes for them. His entry, part o of docs/gameplay/bosses_and_barrier.md. The profile run reads him: his swing all round him
  from its wind-up to its end, his fan of bolts by its lanes (in flight `quiet`: dodged, not counted again), his lockdown's bars.
  CHECKS: `--only=bossprofile --boss=warden` (headless, a few minutes a side); `--only=bossprofilefilm --boss=warden` (xvfb).
- THE CARRION QUEEN AND THE CANTOR TUNED (build/tune-bosses-4, 5 Dec 2026; their switches OFF, `LIVE["queen"]`, `LIVE["cantor"]`):
  parts p and q of docs/gameplay/bosses_and_barrier.md. Both of the act1 kind (`act1.gd` reads each move's levers and `pace`).
  THE QUEEN's own (`act1/queen.gd`): `pace` (her hops), `roamEvery` (how long she stands before a hop, times today's 2 to 3.5 s),
  `roamAfter` (the chance of a hop after a move); `act1/queen_marks.gd`: `vdiveWarn`, `vdiveEvery` (her flock's dives in her
  Eclipse, each a blow of her move "eclipse"). A FIX, TODAY TOO (queen.gd, her hop onto her spot): a hero standing on her spot
  jostled her back every frame, so she hopped on the spot for good, never acted again, and at the last of her life never flew
  home, so she could not be killed; now, no nearer to it for half a second, her spot is where she is. THE CANTOR's own
  (`act1/cantor.gd`, `cantor_marks.gd`): `copyRate` (his copies' own clock and pictures once they begin his last move:
  `copy_t`); his rocks blows of his move "rockfall", his copies' (their rocks too: `rock(..., fm)`) of "copies", each its own
  blow multiplier (his copies' ×0.5 of his ×2: as today, part b rule 8). A peril carrying `fear_move` names its blow's move
  (perils.gd `_hurt`). The profile run reads them (`check_boss_profile.gd`: her rake, gust and dive, her flock's dives; his
  strike and its echo, his shout out and back, his rocks, his copies as they begin), wakes both as the fight begins, and ends a
  film as the boss falls (the Queen's, filmed on past her fall, never began its next side). CHECKS: `--only=bossprofile
  --boss=queen` / `--boss=cantor` (headless, 4 to 8 minutes a side); `--only=bossprofilefilm --boss=queen` / `cantor` (xvfb).
- FLOOR 9'S SIDE BOSSES TUNED, THE TROLL CHIEFTAIN AND THE MIST WOLF (build/tune-bosses-5, 6 Dec 2026; their switches OFF,
  `LIVE["warchief"]`, `LIVE["mistwolf"]`): parts r and s of docs/gameplay/bosses_and_barrier.md. Both of the act1 kind on
  `f9_boss.gd` (`act1.gd` reads each move's levers and `pace`). Elites in the floor's file, not bosses: their life multiplier is
  laid by kind (`boss_fear.gd SIDE`, `monster.gd setup`). In `f9_boss.gd`, both as today with the switch off: the Chieftain's rage
  (x1.3) now lays on his move's own rate (it set the rate to 1.3 over it), and the squaring up walks at the kind's `pace`. The
  profile run fights a side boss by kind (`check_boss_profile.gd _boss_of`, `SIDE`: the floor's own boss is the Stag): the hero set
  down by him in his lair, he woken, each move read in the frame it is squared to (the smash's ring and the line under the club,
  the slam's crack, the rush's and the lunge's lanes, the war cry's ring; the bite's ring and jaws, the claw's arc, the cloud). The
  film's line now sits below the game's word toast (`FILM_TOP`), which covered it. CHECKS: `--only=bossprofile --boss=warchief` /
  `--boss=mistwolf` (xvfb, 15 to 60 minutes a side: floor 9 is loaded for every fight); `--only=bossprofilefilm --boss=warchief`
  / `mistwolf`.

## The rune bag and the melding stone (a cloud chat, 24 Nov 2026)

His words, the evening of 23 Nov 2026 (Eastern): “I have a UI issue.  I'm getting to the point where I have too many word runes
for just a bag that pops out of the side of the inventory screen.  It needs groups, searchability, intuitive design for
navigating to the exact rune you are looking for.  And probably info about each word if you press and hold on the rune.” and
“They melt into cyan light pour down two tracks to a single empty slot where the new rune forms.” Shown the mock-up
(docs/mockups/rune_bag, https://claude.ai/artifact/J555pKppZBjxdhpCy9gMBH), his picks: “Change the melding”; “The stone looks
off, Too slow, Layout”; “Straight down”; then “Build both in the game (Recommended)”. ON (inventory.gd RUNE_BAG).
- **The rune bag** (`scripts/rune_bag.gd`): the LEXICON panel over the game's half is now the RUNE BAG, opened by RUNES under
  the gold and the level. A rail of groups (ALL, the Lexicon's five pages, MELDS, each with how many; a ranked rune in its
  rune's group); a search (a see-through LineEdit over the drawn box, so the phone's keyboard comes up) by name, by a rune a
  meld is made of (MADE WITH ...) and by what it does; SORT GROUP, A-Z, MOST, NEW; over the melds, MADE WITH, the base runes
  to narrow them by; a scroll bar to hold and draw through the whole bag, its bubble saying where; every rune a tile (its
  stone twice its size, its name, how many, II, a spark on one come by since). Pressed: in hand, as from the line over the
  bag; carried sideways: dragged out to a slot. Pressed and held: a ring fills, then its card (its stone large, name, kind,
  what it grows with, how many, what it is made of, each part opening its own card, and what it does in front, behind and
  on a monster), SHOW ITS MELDS on a base rune.
- **The melding stone** (`scripts/meld_stone.gd`; its picture `assets/ui/meld_stone.png` and where its things lie
  `assets/ui/meld_stone.json`, both taken from the mock-up's own drawing): at the wordsmith, MELD, his half is one block of
  his standing stones' slate, two hollows side by side, channels straight down, the hollow beneath in the ring's six
  standing stones; the bag stands on the gear screen's half beside it (DONE in its head), a rune pressed laid in his next
  hollow, and with one laid in the bag lights what melds with it (? for a meld not found, the rest dimmed). MELD: the rules
  at once as before (loot.gd meld_words); the stone plays it out in about 1.8 s (the two crack with light, melt, run down
  the channels, wheel round the hollow beneath, the flash, the new rune's pixels gathering, its name; the rare chime now as
  it forms), the new rune shown in the bag only once formed; pressed, it flies into its place there. Anything pressed
  mid-meld finishes it at once.
- `--only=runebag` (`scripts/check_rune_bag.gd`): 18 checks and 27 pictures (the bag, a search, MADE WITH, a card held, the
  scroll bar, a rune pressed then a slot, a rune carried to a slot; the stone, the hints, a meld frame by frame, taken, a
  rank up). `--only=meld` (its 15) and `--only=menus` (the LEXICON line now the bag's) pass on it.

## The town's cage comes up through a trap door (the Art agent, and the Build agent's wiring, 29 Nov 2026; ON at his yes, 29 Nov 2026, by 15:37: “Yes, put it in (Recommended)”)

His words, from the queue's drop box, 29 Nov 2026, 09:30: “i want the cage in town to appear when you ride the cage up from the
fleshmancer's lair.  have some sort of trap door slide open and the cage slides up then the character rides up and steps out.
until that time, i dont want a cage in the main town.” Shown the four-step picture and the film with sound of the real ride and asked “Is this right now?”, his answer,
29 Nov 2026, by 15:37: “Yes, put it in (Recommended)”: `town.gd` `CAGE_RISES` is on. The art, behind `town.gd` `CAGE_RISES` (off: the town as it was):
when the cage has come up, his arrival playing the film and the save are the Build lane's (docs/mockups/town_cage/README.md
says what Build gets and what is left to do).

- `scripts/town_cage.gd`, on the shaft's tile in the hall's near corner, in place of the look's shaft head (`look.gd` `_cage_out`):
  BEFORE, a hatch shut in the floor (a stone kerb, two iron-bound oak leaves, a bolt across them) and nothing over it, no
  cage and no cable (his word on the first pictures, 29 Nov 2026, by 14:18: “No cable before the ride”: the cage is driven up
  its guides from below, and no cable is drawn at any time); THE FILM (`play(hero)`, 120 frames at 30 a second and a tenth of a second held at the landing): the leaves knocked from
  below, unlatched, whipped apart; the cage up the shaft with him in it, onto its catches, its gate back; he steps out onto the
  hall's edge row and turns to look up the hall; AFTER, the cage standing there. The cage floor 5's own to the pixel
  (art/shaft.ts `paintCage`), its gate toward +y, the tile he may walk out onto; no posts round it.
- `scripts/hero.gd` `ride`, `ride_end`, `ride_lift`, `ride_way`: he is lifted with the cage's floor (the screen not following),
  what of him is under the hall's floor not drawn but for what is seen down the hatch's mouth (hide_clip.gd), no stick moving
  him while he rides; `shadows.gd`: no shadow of him on the floor while he is under it. Nothing of these without a ride.
- Checks: `--only=towncage --shots=<dir>` under `--fixed-fps 30` (13 of 13: off, the town as it is; on, before, the film at its
  moments, his step out, after; off again); `--only=towncage_film --shots=<dir>`, every frame kept for ffmpeg. Pictures and the
  film: docs/mockups/town_cage/.

THE WIRING (the Build agent, 29 Nov 2026; `CAGE_RISES` on at his yes; with it off the game plays as it did). `scripts/town_cage_ride.gd`:

- THE RULE: `loot.cage_up`, false for a new hero. Until it is set the town is laid with no cage, its hatch shut (main.gd `_build`:
  `town.cage_up = loot.cage_up`). Coming into town by the cage (ways.gd `_go`, the ride up from floor 5: main.gd `go_to("town",
  "cage")`, then `town_cage_ride.gd arrive`) sets it; the first time, as the town is laid under the drawn curtain, the film is
  begun (`town.cage.play(hero, CURTAIN)`: the curtain's 0.35 s on the shut hatch, then the film); when it is done the save is
  written at once. Every other coming in by the cage is as it was: he is set down in the standing cage. It is set as he arrives,
  not as the film ends (the app put away in the film's four seconds and closed must not leave a hero who has ridden up with no
  cage for good), and with the switch off too, so that a hero who rides up before the switch goes on has his cage after it.
- THE SAVE (`scripts/save.gd`): the run's `cageUp`. A SAVE FROM BEFORE IT has no such line and is read by what it holds
  (`cage_up_of`): up if its `morning` is true (the morning comes only with the ride up: ways.gd; saves since the night, 27 Nov
  2026), or, saying nothing of the morning or saying it has not come, if he has been out of the prison since (`way` 6 or more:
  the gate down the mountain unbarred or floor 6 on reached; `cleared` 5 or more: floor 6 or deeper come into), as the morning
  itself is read back; else not up. So a hero already up has his cage standing and never sees the film late, and one who has
  not been up has none. (A hero of a save from before the night who had ridden up and gone no further, the gate still barred,
  cannot be told from one who had not: he is read as not up, the town by night, and his next ride up plays the film.) A save
  written with the line is read by the line alone: a hero out of the prison who never rode the cage (home by the waypoint) has
  none until he does. The level select's heroes are read the same way: for floors 2 to 5 no cage, from floor 6 the cage standing.
- WHAT THE TOWN'S CAGE IS: never a way down (the stairs and the waypoint are), no service (no E by it), no name over it, no mark
  on the small map; the lair's own cage, its name CAGE over it and ways.gd are untouched. So nothing points at a cage that is
  not there yet. He may stand on the shut hatch: its tile is his, as the cage's is.
- THE FILM'S SOUND: town_cage.gd plays none and tells each jolt. Each is given a sound the game already has, none new, BY ITS
  KIND, read out of the words of its name (`KINDS`; a jolt of no kind known is silent), so the film can be drawn again, its jolts
  more, fewer, moved or told in other words, with no change here: a knock under the leaves `slam` at 0.3, the harder one `slam`
  at 0.45; the latch `trap_plate` at 0.5; the leaves striking their stops `slam` at 0.8; the catches thrown in `crank_gear` at
  0.45; the cage landing `gate_fall` at 1 and `f3_chains` at 0.3 (the bridle chains on its roof); its bounce `slam` at 0.45. Three
  recordings have their blow some way into them and are begun AHEAD of the jolt they belong to (`LEADS`), by the film's own
  list of its jolts (film.json, read as the film begins): `cage_up`, the lair's cage's own ride up, at 0.8, 63 frames before
  the landing (its rattle the rise, gone as the cage lands; in the film as first drawn its gate's slam falls on the harder
  knock and its lurch on the cage's first sight); `f5_winch`, the lair's winch, at 0.5, 58 frames before the landing (its drum
  spinning through the rise, its crash the landing, its lever the bounce); `portcullis` at 0.5, half a second before the gate
  strikes its stop (its chain the gate rattling back, its slam the stop). SILENT, the game having nothing for it: the two
  wooden leaves sliding (the Sound lane's, if wanted). No cable is drawn: the cage is driven up the shaft's guides from under
  the floor. In the lair, as before, only the thunder as
  the cage begins to come down (ways.gd): `cage_down` and `cage_up` are not played there in the Godot game.
- A RANGER'S COMPANIONS (`scripts/companions.gd`): none is out in the hall while the film has him (they came in beside him as
  the town was laid, on the shut hatch, he still under the floor); they are at his side again, coming in as they do, once he
  is out.
- Checks: `--only=cageride --shots=<dir>` under `--fixed-fps 30` (`scripts/check_cage_ride.gd`, 27 of 27; every ride in it the
  game's own, the Fleshmancer struck dead, the cage walked into): the switch off, the game as today, and the ride kept; on, a
  hero not up (the hatch shut, nothing naming or marking a cage); the first ride (the film begun under the curtain; each jolt
  told; each sound begun on its frame, the wanted list made from film.json and the wiring's tables, so the check holds for a
  film drawn again; every sound one the game has); done, the cage standing and kept in the save; into town another way; a
  second ride (no film); a Ranger's companion; nine kinds of save; a new hero; off again. `--only=save_write`, `--only=save_read`
  (11 things now: `cageUp` written false with floor 8 reached, read back false). `--only=towncage` still 13 of 13 (its own
  hands now set `loot.cage_up` for the states they show). Both checks set the switch themselves, off and on, and put back
  what they found, so they hold with it on in the game.
- THE FILM WITH ITS SOUND, for his yes (made, 29 Nov 2026, once Art's second look was in, at his answer on the first
  pictures, as the dispatcher passed it on, by 14:18: “No cable before the ride”: no cable is drawn at any time now, so the
  film has eight jolts, none of a cable snapping taut, and the landing's `f3_chains` stands for the cage's own bridle chains):
  one command, `python3 docs/mockups/town_cage/film_with_sound.py` (`--only=cageride_film` under Godot's movie writer for the
  sound; docs/mockups/town_cage/README.md says how).

## The Fleshmancer's runedust, and his first meld taught at the wordsmith (the Build agent, 1 Dec 2026; BOTH SWITCHES ON at his yes to the pictures, 1 Dec 2026, by pop-up: “Yes, switch them on (Recommended)”)

His words, from the queue's drop box, 30 Nov 2026: “The fleshmancer boss should drop at least 1 runedust.  Then there needs a be
a tutorial on how to meld your first words when you get back to town with the meld stone.” His pick, 1 Dec 2026, by pop-up: “3,
as the game had it (Recommended)”. Two lanes' docs, brought in with this (merged, `--no-ff`):
`docs/gameplay/fleshmancer_runedust.md` (the Design lane's, cf67f611; its part d) and `docs/story/first_meld_tutorial.md` (the
Story lane's, c301a6b6; its section 4). Built as they say; what is the Build lane's own is marked so below.
- **THE DROP** (`loot.gd` FLESH_DUST, ON; DUST_WAIT 2.75): in `on_kill`'s boss block (after the practice room's and a summoned
  one's returns), the kind `fleshmancer` (not `minifm`) leaves words.json `melds.tune.fleshmancerDust` (3) runedust by where he
  fell, every kill, Normal and Hardcore, on an endless level of floor 5 too. `act1/quest610.gd` `drop_dust(at, n, wait)`: the
  heap's age starts at -wait, its picture hidden and no glow while it is under 0; it cannot be taken till WAIT after it is out
  (as ever). The strongholds and the Bells pass no wait. Its look, sound and "+3 RUNEDUST" are the strongholds' own.
- **THE TUTORIAL** (`loot.gd` FIRST_MELD, ON; `meld_taught`, saved as `meldTaught`; `first_meld_due()`: the switch on, melding
  open, not taught, not a test hero, the practice room or an endless level). FIRST_MELD MUST NOT GO ON WITHOUT FLESH_DUST (said
  in the code): he would come back with no runedust and the tutorial would stop at its last press.
  - The hand-in (`loot.gd give_meldstone`): the two MELD_LESSON lines left out while it is due. `town.gd _first_meld`: 2.9 s on
    (GIVEN.settled), his line over his head, “With the MELDSTONE, A and B become one. Let me show you.” (QUEST TALK; once a
    visit; come back to town with it still waiting, as the hero first comes within FM_NEAR, 4 tiles, of him: the 4 is the Build
    lane's, the doc says only “near”).
  - `guide.gd`: step 1's banner in town with the screen closed (WORDSMITHING / “Meld at the WORDSMITH” / the game's own `_go_up`
    line), with a finger the tap's ghost on him (FM_TAP_UP, 16 game pixels up from his feet, the Build lane's, to lie on his
    body); the quest's line `meldFirst` “Meld two words at the wordsmith.”, `meldDust` “Find runedust. The cult drops it.” with
    none. The wordsmith is counted in `quest610.gd givers()` (his rune over him) but NOT in `guide.gd _givers_now()`: that list
    makes the “Speak to the WORDSMITH.” line at the top, which on a floor would break the doc's “nothing at the top” (found by
    the check; the doc listed both). His rune waits while his own words are in the box over his head (it lay on their last
    line; only while the tutorial is due).
  - The steps on his half, read from what it shows (`inventory.gd fm_now`): 2 on TRADE, “PRESS MELD AT THE TOP.” in cyan at
    its foot, the MELD tab's edge pulsing; 3 “PRESS A IN YOUR RUNES.” and 4 “NOW PRESS B.” in the stone's foot line, A's or B's
    tile in the bag pointed at (edge and arrow, `rune_bag.gd`; out of view, the bag put on ALL and scrolled to it once); 5
    “PRESS MELD. A MELD TAKES 1 RUNEDUST.” over MELD, the arrow on the button only (the line raised to y 230 so the arrow fits
    under it); 6 the game's “PRESS IT TO TAKE IT”, the arrow over the new rune; 7 “NOW SET M ON AN ATTACK.” till the screen is
    closed or another rune laid in; closed, his last words, “M does the work of both, and then some. Find more runedust with the
    cult, below.” (“M: one word, made stronger. ...” for two of one word). With no runedust, “NEEDS 1 RUNEDUST. THE CULT BELOW
    DROPS IT.” and nothing pointed at; with no two spare runes that meld, “YOU NEED TWO SPARE RUNES THAT MELD.”; off his pair or
    a pair word gone, the game's own lines.
  - THE POINTER (`guide.gd point_arrow`, `point_edge`): hud.gd's arrow, row for row, its cyan, its bob, the edge's three pulses a
    second. On the MELD tab it points UP from under the tab (the tab is at the screen's very top, with no room over it): the
    one place it is turned over, a Build lane choice he should see in the pictures.
  - An old save (the Meldstone given, no `meldTaught`): taught if a melded or ranked word is found (the meta's `known`) or held;
    else it waits (`save.gd melded_before`).
- CHECKS (1 Dec 2026, each under `--fixed-fps 30 --phone=1266x585 --touch=1`, its own XDG_DATA_HOME; both switches off in the
  game, the two new checks set them themselves and put them back): `--only=fleshdust` (`scripts/check_flesh_dust.gd`) 10 of 10:
  off, no runedust and the Meldstone; on, one heap of 3 by where he fell, hidden and not taken with the hero on it, first seen
  2.80 s after the kill, hidden still at 2.77 s (its picture a frame behind the heap's clock), taken (+3, “+3 RUNEDUST”); again with melding open, 3 and no
  Meldstone; an endless floor 5, 3; the practice room and a minifm, none; in town, his class's pair melded at once.
  `--only=firstmeld` (`scripts/check_first_meld.gd`) 95 of 95: off, the two lesson lines and no step; on, all six classes
  through all seven steps (each line as the doc writes it, what is pointed at, each press moving it on, done at the meld, his
  last words on closing, never again, `meldTaught` saved); then closed mid-way, left town, no runedust, a pair word sold, B
  laid first, off his pair, two of one word as the first meld, the flag read back and an old save both ways, the practice room,
  a test hero, an endless level. The checks of today's numbers the drop doc lists, both switches off: `--only=meld` 15 of 15;
  `--only=runebag` 16 of 18 (its two wrong, Scald forming in the hollow and flying into the bag, the same as on main);
  `--only=save_write` then `--only=save_read` 11 of 11; `--only=quests610` 41 of 41; `--only=descent` 13 of 19, the SAME 13 of
  19 on origin/main ecb4f773 run beside it (its step 12 on, the Meldstone's hand-in after the cage ride up, finds no
  “E: Wordsmith” prompt there: not this work's, and left for the Build lane to look at).
- THE UPDATE OF 1 DEC 2026 (build/update-2026-12-01: the ten melds, the checks' mend, these two switches ON; each check alone,
  its own data folder, `--fixed-fps 30 --phone=1266x585 --touch=1`): `--only=tenmelds` 42 of 42; `--only=shapewords` 48 of 48;
  `--only=runebag` 19 of 19 (the mend's two found again, and the ten melds' card); `--only=stairsrule --cavein=1` 72 of 72;
  `--only=fleshdust` 10 of 10; `--only=firstmeld` 95 of 95; `--only=meld` 15 of 15; `--only=quests610` 40 of 41, taught one
  line (`act1/check610.gd`: its hero, well past the first lessons, past the first meld too, `meld_taught`; with FIRST_MELD on
  and no meld made, the town's banner is “Meld at the WORDSMITH” in the mystic's place, its two town steps wrong before), its
  one wrong `f6_reward_taken` (the stronghold's runedust not yet flown into him at 0.4 s, its own WAIT; right in the first
  run and in `--part=holds` alone, 19 of 19); `--only=save_write` then `--only=save_read` 11 of 11, taught one line
  (`check_save.gd`: its hero's first meld made, else that banner is up as it is read back).
- THE UPDATE OF 1 DEC 2026, WITH THE CHAINED ONE (build/update-2026-12-01b: build/tune-the-chained-one 32d3305d brought in,
  BOSS_FEAR ON for him only; each check alone, its own data folder, `--fixed-fps 30 --phone=1266x585 --touch=1`):
  `--only=bossprofile --boss=chained` (headless, `WS_PROFILE_SIDES=on`) all 12 fights won, his life 1215: moves to dodge 24.0 a
  minute, warnings 0.60-0.80 s, a good player's hits 3.3 a minute, flasks 0.5, falls 0, fight 45 s; careless falls 1.7, fight
  36 s; basic blow 16%, heaviest 17% (lash #3: the run counts a move landed twice or more), worst move 53% (whirl, Brawler),
  worst harder blow 27% (the tuned table's: 24.7, 3.2, 48 s, 55%). `--only=bossfearlife` 10 of 10. `--only=bosshit` 32 checks, 30 right (its
  25, BOSS_FEAR's: x1.35, the breath x1.00, the ball x1.62; 27 and 28 the old design numbers, as before). `--only=defence` (xvfb,
  opengl3: it takes pictures) 17 of 17. The Headsman with the switch on (`--boss=headsman`, the good Warrior and Mage, off then
  on): his life 2002 both, 28.2 and 28.1 moves a minute, the same warnings, no blow of his made harder. `--only=tenmelds` 42 of
  42, `--only=firstmeld` 95 of 95, `--only=fleshdust` 10 of 10 (xvfb, opengl3).
- THE OBELISKS MENDED IN THE SWAMP COLOSSUS'S FIGHT (build/mend-the-obelisks-after-the-drowned-eye-ward-stone, 2 Dec 2026). His
  words, 1 Dec 2026: “I can't progress after I kill the drowned eye.  The obelisks are supposed to take ward stones but they
  don't.” THE CAUSE: the game lights the cult's three obelisks as the Colossus's third phase begins (game/act1_rules/colossus.ts
  tick, `g.pillarsLightAt`); the Godot fight never did (`act1/colossus.gd` kept `pillars` empty, "not here yet"), so on every
  build (ecb4f773 and cb41d113 alike, keys and fingers alike) none ever burned, `pillars.near()` was never anything, and "Set a
  ward-stone piece" never came up; his ward never held, so the Eye died without them, the way home opened on the stone all the
  same, and the quest log kept saying “Set them in the obelisks.” after he was dead and even home, till he came into floor 11.
  THE MEND: `act1/colossus.gd` tick lights them as phase 3 begins (the story's floor 10, the quest line on, not a practice) at
  EYE3.pillars on his stone, keeps `pillars` from them, holds his ward while one burns (`absorbs`: a blow at his body turned away,
  "Shielded" in the siege's pink, monster.gd), and plays the ward's three sounds as the game does (`_ward_sounds`: on, ping,
  break); `to_the_end` (the checks' kill) puts them out first. `guide.gd`: the ward-stone's line is gone once the way to floor 11
  is open (way 11), so a hero home from the Fen is not sent back. `act1/colossus_fight.gd`: a phase 2 whose three tentacles were
  all killed before his entrance ended never ended (arm_killed sees no fight; the game's own fault too) and left him out of
  reach for good: every one dying or dead in the fight is now `between`. HIS SAVE: nothing to mend; a save keeps no floor's boss
  dead, so a hero who left the Fen without its way meets the Eye again, the obelisks lighting now; one who took the way home has
  way 11 and is not sent back. NOT DRAWN YET (the game's, render/act1_fx/colossus_fx.ts drawColossusP3, `colossus_draw.gd` left
  them out): the obelisks' fire and siege lines into him, his ward round him, a broken one toppling; what shows is the game's
  stand-in under them (`pillars.gd`, render/pillars.ts): the siege's pink ring at a burning one's foot, cyan where a piece is set.
- CHECKS (2 Dec 2026, each under `--fixed-fps 30 --phone=1266x585`, its own XDG_DATA_HOME): `--only=obelisks`
  (`scripts/check_obelisks.gd`: a Normal level 17 with the three pieces, the fight played phase by phase, each obelisk's prompt
  pressed, the kill, the way home taken, the quest log at home) 20 of 20 with `--touch=1` (the HUD's button pressed as a finger
  presses it) and 20 of 20 with keys; `--part=unlit --touch=1` (his phone as it was: none lit) 11 of 11. Before the mend, keys:
  3 burning never came, no prompt, his kill unwarded.
- WHAT GOES FOR THE ENEMY ON ITS OWN GOES FOR THE DROWNED EYE'S TENTACLES (build/let-the-tinkerers-contraptions-shoot-the-drowned-e,
  2 Dec 2026). His words, 1 Dec 2026: “the contraptions from the tinkerer dont shoot at the drowned eyes tentacles”; then “i dont
  think the golem shoots at them either.  but if you tap and hold it will shoot the big shot at the tentacle”. THE CAUSE: his
  tentacles stand in the water off his stone's back edge, which the floor's grid holds as wall, and everything that picks its own
  enemy asked for a clear line to it (monsters.gd `sees`), so none was ever in sight: the Golem and its tesla coil, the Contraptions
  (bolts, bombs, their bolts' Cluster leaps), the Bound Demon, the Ranger's companions, the Fleshmancer's Brand's risen and the
  Mage's Stormcaller all let them be; her big shot, aimed where she points, was never asked. THE MEND: monsters.gd `friend_sees`
  (a clear line, or where the monster's own rules say it is seen from: `act1/colossus.gd sighted`, his tentacles and he seen from
  anywhere on his stone or its jetty) and `friend_hurts` (not a boss who waits, not out of reach by its own rules, not invulnerable,
  not behind the Eye's ward: `act1/colossus.gd ward_up`), asked by each of those (heroes/tinkerer.gd, heroes/warlock.gd, also the
  Damned Souls, companions.gd, uniques.gd, heroes/mage.gd), so that they go for his tentacles, and for him in his third phase once
  his ward is down, and spend nothing on what nothing can hurt (his body in phases 1 and 2, he behind his ward, one of the drowned
  under the water). Other bosses' parts and adds (the Queen's vultures, the Stag's and the Mist Wolf's wolves, the Amalgam's and the
  Fleshmancer's) stand on ground and were seen already: none had this fault. THE HERO'S OWN LOCK-ON AND AIM with fingers and a pad
  (touch.gd `_lock_update`, `_ahead`; pad.gd `_cone`) ask the same two, so on a phone his AUTO AIM locks onto a tentacle, takes
  nothing while the Eye's ward holds (not him behind it), and him once it is down.
- CHECKS (2 Dec 2026, each under `--fixed-fps 30 --phone=1266x585 --touch=1`, its own XDG_DATA_HOME): `--only=summontargets`
  (`scripts/check_summon_targets.gd`: a level 17 hero on the Eye's stone, striking nothing, the fight going on; with `--touch=1`
  his own lock-on with fingers too, three lines: a tentacle; nothing while the obelisks burn; him once they are out): `--cls=tinkerer`
  9 of 9 (her Golem's small shots 4 at the tentacles, none at him; her Contraptions' bolts and bombs, 18 bombs at the tentacles;
  phase 3, nothing at him while the obelisks burn, at his eye once they are out); `--cls=warlock` 7 of 7 (the Bound Demon's rakes,
  11 at the tentacles); `--cls=ranger` 7 of 7 (the hawk's and the bat's bites, 8 at the tentacles). Before the mend: tinkerer 1 of
  6 (nothing at the tentacles; in phase 3, 25 shots and bombs at him behind his ward), warlock 3 of 4 (no rake at the tentacles), ranger 2 of 4
  (no bite at the tentacles; 6 at him behind his ward); those runs had no lock-on lines yet.

## The vendors' new stock (the Build agent, 1 Dec 2026; VENDOR_REFRESH OFF until his yes)

His words, from the queue's drop box, 30 Nov 2026: “I don’t think vendor inventories are changing.  They need to get updated either
every player level or every game level completed”; 1 Dec 2026: “Fix the vendors”. His pick, 1 Dec 2026, by pop-up: “Each new
level”. The Design lane's `docs/gameplay/vendor_refresh.md` (122fff57, merged `--no-ff`) found the fault (the move to Godot kept one
day-one roll of the web game's `rollShop` as a file, so the Armourer's and the Mystic's shelves never changed, for any hero, at any
depth) and set the rule; built as its part d says, with his pick ("levels only").
- **THE SWITCH**, `loot.gd` `VENDOR_REFRESH` (a `static var`, OFF). Off: the file's shelves (`items.json` `shops`), the wordsmith's
  draw and the save exactly as before. `--vendors=on` sets it on for a run (a check's).
- **WHEN** (`loot.gd` `restock_due`, `main.gd` `_build`): as he comes into his town (the prison town, the camp or the Rim), if his
  level is above the level they were last stocked at (`loot.stocked`); several levels on one trip restock once; a level gained in
  town, or with a shelf open, waits for his next coming in. A floor completed with no new level changes nothing (his pick).
- **WHAT** (`loot.gd` `roll_shops`, `shelf_depth`, `_shop_rarity`, `_shop_piece`; game.ts rollShop, defs.ts VENDORS and vendorStock):
  each shelf ten: the vendor's plain weapons first (the Armourer's Iron Greatsword and Short Bow, the Mystic's Walking Staff and Twig
  Wand, items.ts plainWeapon at the shelf's item level), then one piece for each slot he sells (the Armourer two main hands, an off
  hand, helm, armour, gloves, belt, boots; the Mystic two main hands, two off hands, two rings, two amulets), a main hand or off hand
  only of his kinds (Greatsword or Bow and Quiver; Staff or Wand and Focus). The pieces are the game's own rolled pieces of that
  floor's table (`assets/loot/depth/<n>.json`, uniques never), the floor the deepest completed (`cleared`), never above his level,
  1 to 20, in endless mode floor 20's (never above his level either); the last two of each shelf one floor deeper (at most 20), so
  they may say NEEDS LEVEL one above his, as the design has it ("something to grow into"). Rarity: the floor's chances, magic x3 and
  rare x2 (TUNE.shopLuck), no magic find. A Warrior's greatswords made his weapon's kind (`for_him`).
- **THE EXPORT** (`tools/godot_loot.ts`): `items.json` `vendors`: each vendor's weapons and slots (vendorStock for a Warrior), the
  kinds of piece the game's own rollItem gives him for a main hand and an off hand, and his plain weapons at item levels 1 to 20.
  Run whole on this branch: only `vendors` was new in `items.json`; `icons.png`, `icons.json` and `imbue.json` came out differently
  (not of this change) and were put back as they were.
- **THE SAVE** (`save.gd`): with the switch on, `run_of` writes `shops` (both shelves as they stand, a piece bought gone) and
  `stocked`; `restore_run` reads them back (each piece kept only if it is a piece, ten at most) before the town is laid, so coming
  back into it is not a restock. A save without them (from before, or a test hero's) is stocked for where he is as he first comes in.
- **THE WORDSMITH** (`loot.gd` `roll_word_stock`): with the switch on his draw takes in the hero's level too (`(level - 1) x
  15485863`: at level 1 the draw as before), so a new level brings new words. A word bought comes back on the next visit, as before.
  The checks that hold his words at level 20 say the new ones with the switch on: `check_trade.gd` step 11 (TWIN, LEECH, FROST),
  `check_camp.gd` step 5 (LASTING, FLEETING, SWIFT); with it off, the game's own as before.
- **AS BEFORE:** buy-back (the visit's last 30 sold, emptied as he comes in); the stranger.
- **SEEN, NOT PART OF THIS:** every class's shelves are a Warrior's (no wraps, wrench or tome in Godot's tables; the design's own note).
- `--only=vendors` (`scripts/check_vendors.gd`), the design's eight cases with his pick, in 11 steps; with `--shots`, the Armourer's
  and the Mystic's shelves pictured at level 1, 8 and 15 (with none, 8 and 15 floors completed), the dearest piece's card open.
- CHECKS (1 Dec 2026 into 2 Dec 2026, by 00:05 UTC, each under `--fixed-fps 30 --phone=1266x585 --touch=1`, its own XDG_DATA_HOME;
  the switch off in the game): `--only=vendors` 11 of 11 as a Warrior and 11 of 11 as a Mage (`--cls=mage`; the check sets the
  switch itself, its first step with it off), pictured; with the switch OFF, `--only=trade` 11 of 11, `--only=camp` 9 of 9,
  `--only=menus` (`check_glows.gd`, the armourer's shelf, a piece sold and bought back) 5 of 5, `--only=tappick` (`check_safe.gd`)
  7 of 7, `--only=save_write` then `--only=save_read` 11 of 11; with it ON (`--vendors=on`), the same: trade 11 of 11, camp 9 of 9,
  menus 5 of 5, tappick 7 of 7, save 11 of 11 (the shelves written, 12455 bytes against 3538). `godot --check-only` on the changed
  scripts clean.

## The town seen in the Carrion Queen's film (the Build agent, 2 Dec 2026; a mend, no switch)

His words, 1 Dec 2026, on his iPhone (main ecb4f773): “Also when the cinematic played after I killed the carrion queen, I couldn't
see the town behind the mountain”. The town under the cult's dome is drawn for this film (the art chat's eyrie, his “Yes, this is
it (Recommended)” of 14 Oct 2026; `assets/looks/floor7v2_skytown.png`, in the Ledge Road's sky) and was never in sight, for two
faults, both mended; nothing is drawn anew:
- THE FILM NEVER WALKED HIM ON A PHONE (`touch.gd` `_playing`): with the touch controls on, the stick's way (nothing, with no
  finger on it) was written over his `auto_dir` every frame, so the film's walk to the eyrie's edge never moved him; he stood where
  she fell. Now the touch controls keep their hands off him while a film walks him (`scene_pace` above 0: the eyrie's, the cage's).
- THE PICTURE LEANED THE WRONG WAY, AND THE TOWN LAY BEHIND ROCK (`act1/quest610.gd` `_frame_town`, `scene_lean`; `look.gd`
  `sky_town`, `ground_painted`, `_Sky.town_x`): the game lays the town past the edge of the eyrie nearest her ground's middle, on
  the side of the screen that edge lies (holds.json `side` +1). On the Ledge Road as laid now that edge is the eyrie's far one, up
  the screen and only a little right, so the picture leaned right onto the mountain: on the phone the town lay behind the eyrie's
  own rock, walked to the edge behind the mountain. Now, as floor 7 is come into (again if the screen's size changes, never while
  the film plays), each way the picture can lean is tried from where the film stands him, the town's own picture laid along the
  sky at every place in reach, and where most of it is seen (the ground's own picture not painted there, between the film's bars,
  not behind him) is where it lies in the sky, in the middle of the open stretch, and the way the picture leans: on floor 7 left,
  out over the open drop, the whole town in sight (145 of its 145 cells, at 1266x585 and at 1280x720). About 12 to 18 ms, once.
  The town's picture, its height in the sky, the sky's half-pace slide and the film's timings are the game's own.
- Pictures for him: labelled stills before and after and the film after, in the scratchpad's `queen-film/` (the branch's report).
- CHECKS (2 Dec 2026, `--fixed-fps 30 --phone=1266x585 --touch=1`, each its own XDG_DATA_HOME): `--only=quests610` 41 of 41, its
  `f7_scene_pan` now asking that he was walked to the edge (0.16 tiles from it, with the touch controls on) and its
  `f7_scene_town` that 80% or more of the town is in sight at the hold (`quest610.gd town_seen_now`: 100%, 145 of 145);
  `--only=quests610 --part=queen --phone=1280x720` (keys, no touch) 6 of 6, 100% seen; `--only=cageride` 27 of 27 (the cage's
  film, also `scene_pace`, with the touch controls' hands off). Before the mend, on ecb4f773's code: `f7_scene_pan` found him
  8 tiles from the edge with touch, and the town at the hold lay behind the eyrie's rock (the before stills).
  `--film=1` with `--part=queen` keeps the film's frames (`film/NNNN.png`, every other frame) for pictures.

## A Normal hero fallen on floors 6 to 10, as in play (the Build agent, 1 Dec 2026)

His words, 1 Dec 2026: “The game crashed when I died”; asked by pop-up: on a normal floor (not a boss, not endless), on Normal,
on floors 6 to 10, on the iPhone build of main (ecb4f773). `--only=death610` (check_death_610.gd; main.gd wires it beside
fall_live): the game saving, and begun again from its save each time he wakes, as in play (run it with a data folder of its own,
`XDG_DATA_HOME=<a folder>`; its save deleted at the end). A hero made for floor 6 as the level select makes one; on each of floors
6 to 10, come into it from his town, he falls seven ways: a monster's blow carrying runedust, poison ticking, burning ticking, a
blow while his three moves are under way, and three times killed by the monsters themselves (set beside a monster with words, his
life held at 1, his moves pressed now and then). Each time: the screen (YOU FELL, "Back to town"), its button, the game begun again
from the save made as he fell, in his town, up, Normal, told what it cost. `--floors=7,8`, `--ways=blow,pack0` for some only;
`--cls=` for another hero. A crash shows as the run stopping (no DEATH610 sum) or SCRIPT ERROR lines in its log.

NOT REPRODUCED on a computer: no crash, no script error or engine error, on this branch's code nor on main's (ecb4f773). What
cannot be tried here: the phone's own sound (here the sound is the engine's dummy, so a death's cry and music are never played),
the phone's screen turning and its safe area, and his own save.

CHECKS, 1 Dec 2026: `--only=death610` on build/update-2026-12-01b's code, the Warrior, floors 6 to 10, all seven ways: all 35
falls, 70 of 70 (floor 6 in one run, floors 7 to 10 in another); on main's code (ecb4f773, the check copied in), the Warrior,
floors 6 to 10, all seven ways: all 35 falls, 82 of 82 (in two runs: the first stopped from outside the game, by a SIGTERM, not a
crash, on floor 8; floor 8 run again whole); the Warlock, the Tinkerer, the Ranger, the Mage and the Brawler, floors 7 and 9, a blow and two
packs, 12 of 12 each. Not one SCRIPT ERROR in any log.

## The death screen's button tapped on a phone: the game begun again after the tap, not in it (the Build agent, 2 Dec 2026)

FOUND: on a phone the death screen's button is TAPPED, and that is the one way the check above never pressed it (it called the
button's code itself). A tap goes: touch.gd (`_input`, the finger on the screen's own things) hands it on as a mouse's press
(`_mouse`, push_input) to minimap.gd (`_input`, `_press("death")`), which calls main.gd `death_done`, which began the game again
(`reload_current_scene`). Godot 4.7 takes the old game off the screen THE MOMENT that is asked (SceneTree.change_scene_to_node:
`root->remove_child(current_scene)`), so when the call came back, minimap.gd and then touch.gd, no longer on any screen, called
`get_viewport().set_input_as_handled()` on nothing (minimap.gd 166, touch.gd 184). On a computer Godot catches it: two SCRIPT
ERRORs, "Cannot call method 'set_input_as_handled' on a null value", and the game goes on. THE APP'S BUILD IS A RELEASE BUILD, and
there Godot's script runner checks no null before a call (modules/gdscript/gdscript_vm.cpp, OPCODE_CALL_METHOD_BIND_VALIDATED_*:
the check is DEBUG_ENABLED only), so the call runs on nothing and reads memory at an address near zero: a native crash, the app
closed. So every "Back to town" (and "New run") tapped on the death screen would close the iPhone app, and END RUN tapped on the
pause panel the same: the likeliest cause of his “The game crashed when I died” (1 Dec 2026: on floors 6 to 10, “The app closed”,
“On the death screen”). Not seen on a phone or in a release build here (running Godot's own release build on this machine was not
allowed), so: the likeliest cause, not a proven one.

MENDED: main.gd `_begin_again` (every one of the game's five ways of beginning again: the death screen's button, END RUN, a new
hero over a saved one, the practice room, the level select) asks for it once the press is over (`call_deferred`), once however
often it is asked; and minimap.gd and touch.gd set the press handled only while they are still on the screen.

`--only=death610 --tap=1` (check_death_610.gd): the button TOUCHED, as a finger does (an InputEventScreenTouch on its middle,
through touch.gd), not called; and, as he wakes, what the game holds (Godot's own memory, the pictures, its objects). The gear
screen, opened on him by a word offered while the monsters are at him, is closed before the check's own blow (nothing fells him
under it in play).

WHAT ELSE DIFFERS ON THE PHONE ON THIS PATH, and why none is the likelier: the death cry and the music through the phone's real
sound (here Godot's dummy driver, which still mixes; nothing is started or stopped at the screen but what plays in play anyway);
the screen drawn by GLES 3 there, desktop GL here (the death screen draws only rectangles and letters, no shader of its own; the
GLES driver could not be started here, no EGL library); the save written as he falls (user://, the app's own folder; no error
here); the screen held sideways again as the new game starts (`_turn`, the way it already is); MEMORY: what the game holds as he
wakes stays the same death after death (317 MB of Godot's own, 200 MB of pictures; 15 objects more each time), so a fall leaks
nothing that grows; the process at most 1.6 GB on this machine over 14 falls on floors 6 to 10 (its software drawing's pictures
counted in it).

TO SETTLE IT: (1) his phone's own report. The iPhone build goes to TestFlight, and when a TestFlight app crashes the phone offers
to share the report with the developer; one he shares is in App Store Connect, and the key the iPhone build already has (its
App Store Connect API key) reads it back. `.github/workflows/ios_crashes.yml` (a diagnostic; changes nothing at Apple) reads them
and prints only what crashed (when, the build, the phone's model and system, the exception and its address, the crashed thread's
first lines), nothing that names him (the repository is public). It runs by hand only (brought into the update of 2 Dec 2026 with
its trigger on `.github/crash_reports.txt` taken out and that file dropped, so nothing runs against Apple on its own). A crash at an address near zero (EXC_BAD_ACCESS, KERN_INVALID_ADDRESS at 0x0...) would be this one; a phone that closes an
app for want of memory makes no crash report at all. (2) A build with this mend, and a fall on his phone, the button tapped.

CHECKS, 2 Dec 2026: `--only=death610 --tap=1` on main's code (cb41d113, the check brought in), floor 7, a blow and the nearest
pack: 4 of 4, and the two SCRIPT ERRORs above at each tap (minimap.gd 166, touch.gd 184); with the mend, floors 6 to 10, a blow
and two packs each, every button tapped: 28 of 28 and floor 10's last pack (the gear screen left open by the check) 2 of 2 again
with it closed, not one SCRIPT ERROR; six falls on floor 7, 12 of 12, what is held as he wakes the same each time; on main 28d12d90 with the mend, floors 7 and 9, a blow and a pack, tapped, 8 of 8, and the game's other ways of beginning again,
`--only=fall_live` 1 of 1, `--only=title_live`, `--only=trial` and `--only=practice` (their Leave and the death screen's button
pressed), not one WRONG nor SCRIPT ERROR.

- THE UPDATE OF 2 DEC 2026 (build/update-2026-12-02 from main e0da06e6, the vendors already out; brought in `--no-ff`: the
  Carrion Queen's film 5903947c, the death screen's mend 3b1071fe with `ios_crashes.yml` run by hand only and
  `crash_reports.txt` dropped, the summons and lock-on at the Drowned Eye's tentacles 818e6d23; `touch.gd` keeps all three
  changes; each check alone, its own data folder, `--fixed-fps 30 --phone=1266x585 --touch=1`, xvfb, opengl3): `--only=quests610`
  40 of 41, `f7_scene_pan` (0.15 tiles from the edge) and `f7_scene_town` (145 of 145 cells) right, the one wrong
  `f6_reward_taken`, the timing wrong of 1 Dec (its runedust not yet flown into him at 0.4 s), and `--part=holds` alone 19 of 19;
  `--only=cageride` 27 of 27; `--only=death610 --tap=1 --floors=7,9 --ways=blow,pack0` 8 of 8; `--only=fall_live` 1 of 1;
  `--only=summontargets` tinkerer 9 of 9, warlock 7 of 7, ranger 7 of 7; `--only=obelisks` 20 of 20 (fingers). Not one SCRIPT
  ERROR.

## Gear's buttons: EQUIP, COMPARE, DROP (the Art agent's look, the Build agent's working, 2 Dec 2026; ON at his yes to the pictures)

His words, 30 Nov 2026: “Gear need a drop button and a compare button.  Change wear to equip”; and, 1 Dec 2026: “I’m staring at a
unique ring on the ground that I can’t pick up because my inventory is full.  And if I leave and come back the entire level
resets.” The look is Art's (art/add-drop-and-compare-to-gear-and-say-equip 5e22857d, brought in `--no-ff`); his picks by pop-up:
over the worn card “EQUIPPED (Recommended)”, nothing over the tapped one; for DROP, “I don’t want it to ask, just drop it.  And it
stays on the floor”. `inventory.gd` GEAR_BUTTONS_LOOK, ON.
- A PIECE TAPPED (with fingers; with a mouse, the right button on it, a vendor's right button still selling at once): its card,
  and under it EQUIP (WEAR's word; SELL FOR at a vendor's, STASH at the stash, TAKE OFF on one he wears), then COMPARE and DROP.
- EQUIP does what WEAR did. COMPARE lays the card of what he has on beside it (EQUIPPED over his), BACK where COMPARE was; a ring's
  LEFT RING and RIGHT RING tabs choose which of his rings it is laid beside, and EQUIP puts it in place of that one
  (`loot.gd equip_from_bag` `into`).
- DROP (`loot.gd drop_piece`, `drop_spot`): at once, no question, from the bag or off him (not into the bag), the words burned
  into it kept; laid on the floor where he stands, in town as on a floor, 1.45 to 2.1 tiles off (his pick-up reach is 1.1),
  apart from other gear lying there where it can be, so that it is not taken straight back up; a piece he dropped is not taken
  up again till he has once been out of its reach. From then on it is floor loot: walked onto, it is his again (worn at once in
  an empty slot it fits, else into the bag, else it stays: “Your bag is full”), as any piece lying there. No sound of its own.
- NOT SAVED: nothing lying on a floor is saved, nor was it before. The save is his gear, his bag and the rest; read back, he is
  in his town at its start, and a floor is laid afresh each time it is come into (`loot.gd enter_place`: what lay on the floor
  of the last place is gone with it), as the game has it. A piece dropped is gone once he leaves the place or the app is
  opened again: that is his “the entire level resets”.
- A MEND IN THE CARD'S BUTTONS (`inventory.gd _gb_hit`): the card lies beside its cell and can run over the seam between the
  screen's two halves; a button there was kept by its left part only, and a press on its right part fell on the bag's cells
  under it (a ring at the bag's last row: COMPARE picked another piece). Both parts are kept now.
- CHECKS (2 Dec 2026, by 04:33 UTC, on 5df15d08's code, each alone under `--fixed-fps 30 --phone=1266x585 --touch=1`, xvfb,
  opengl3, its own XDG_DATA_HOME): `--only=geardrop` (`check_gear_drop.gd`, new) 20 of 20: a full bag and a unique ring at his
  feet he cannot take up; a piece with two words dropped from the bag at once, no question; the ring taken up as the screen
  shuts, the piece 1.45 tiles off, not taken back; walked onto with the bag full it stays, with room it is his, its words in
  it; a worn ring dropped (off him, not into the bag, his life the less); COMPARE on a ring, Nothing on, the LEFT RING tab,
  EQUIP in place of the left; the mouse's right button and DROP clicked; in town, dropped on its floor and walked onto; saved
  and read back around a drop (the piece in neither the save's bag nor his gear; the same bag and gear back, words kept); the
  place come into again, nothing lying there. `--only=gearbuttons` 15 of 15 (taught the real actions: EQUIP by the right
  ring's tab, DROP from the bag and from his gear, both lying beyond his reach); `--only=tappick` 7 of 7; `--only=menus` 5 of
  5; `--only=save_write` then `--only=save_read` 11 of 11. Not one WRONG nor SCRIPT ERROR.

## Twin is not a damage word: a shape word's level 2 and a meld of two shape words take no damage-word place (the Build agent, 2 Dec 2026; a mend, no switch)

His words, 1 Dec 2026: “Twin is not a damage word”. FOUND: `words.gd is_damage` counted every word of kind "meld" or "rank" as a
damage word (melds.ts isDamageWord, from when the only melds and ranks were of damage words), so since the 52 melds and the level
2 runes came in, Twin II, Swift II and every shape word's level 2, and every meld of two shape words (Flurry, Implode, ...), took a
side's one damage-word place: TWIN II pressed beside FLAME on the gear screen was refused, "One damage word per side". NOW
(`is_damage`): a damage word (Power, Flame, Frost, Lightning, Poison; the rulebook's five, Bleeding not among them), its rank II, and
a melded word one of whose two words is a damage word: 5 of 5 damage words, 5 of 26 ranked words, 115 of 325 melded words, none
of the 28 shape words. His yes of 13 Oct 2026 to a melded word taking that place was asked of the ten melds of two damage words,
which still take it. A side filled under the old rule stays as it is (the rule only allows more). A SIDE MAY NOW HOLD TWO MELDED
WORDS (Flurry beside Eruption): each word on it is three quarters of itself and grows with the attribute of ITS OWN meld
(`meld_with`; before, of the first meld on the side, so Eruption behind Flurry gave Power and Flame whole); the melded word's own
twist is still the first one's alone on a side (`meld_in`), as with two melds under the Polyglot's Mantle. (Since 2 Dec 2026 each
meld's own twist works: the next section.)
- CHECKS (2 Dec 2026, each under `--fixed-fps 30 --phone=1266x585 --touch=1`, its own XDG_DATA_HOME): `--only=damagewordkind`
  (`check_damage_words.gd run_kind`: Twin, Twin II, Swift II, Bleeding and its II, Flurry, Implode, Onslaught, Eruption, Forking,
  Power, Power II, Flame II, Poison II each against the rule; every word the game knows against it, from the five alone; the side's
  rule; Twin II beside Flame through the gear screen; an old side made up anew; Flurry and Eruption either way round) 33 of 33;
  `--only=meld` 15 of 15; `--only=runebag` 19 of 19; `--only=wordsui` 61 of 61; `--only=doorwords` 16 of 17, the one wrong
  (16, the prompt beside a Siege gate's altar) the same with the old `words.gd`. Not one SCRIPT ERROR.

## Two melds on one side, both at work (the Build agent, 2 Dec 2026; no switch)

His pick, 1 Dec 2026, by pop-up: “Both melds fully work”. FOUND: since a meld of two shape words takes no damage-word place, one
side of a move may hold two melds (Flurry beside Eruption; the Polyglot's Mantle's two damage melds; the Ghostwriter's and the
Amalgam's Heart's words), and both melds' WORDS worked, but every rule of a meld's own part read the move's one `meld` (and one
`meld_behind`): only the first meld's twist ran. Eruption second: its “every 5th attack erupts” did nothing.
NOW a move carries every meld on each side, in its slots' order: `melds` and `melds_behind` (`words.gd resolve`, `melds_on`; `meld`
and `meld_behind` stay the first). Each meld's own part runs as it would alone, its numbers unchanged:
- THE MOVE PAGE: each meld's own line and its own figures (`words.gd resolve`'s twists for the ten, Volatile's five and the eight;
  `melds52.gd resolve` for the 302 and the level 2 runes), listed one after the other as one meld's always was (no new look).
- THE TEN, VOLATILE'S FIVE AND THE EIGHT (`melds.gd`): every rule asks whether ANY meld on the side is its own (`words.gd has_meld`,
  `has_meld_behind`). A telling of an arc, a Shock or a bolt (their look, and the twist on them) is marked with the first of these
  on the side (`melds.gd look_of`); a ground, cloud or rune left behind with the first of these behind (`ground_of`, `rune_of`), the
  others carried on it (`meld_also`: `wakes.gd _meld_zones` runs each one's twist where its kind is theirs, each with its own clock).
- THE 302 (the 52, the 46, the city's, the city's with the wilds', the redone, the High City's, Reaping's): each moment of a move (a
  use, a blow, a hit, a critical, how hard, a heal, a kill, a mark, an arc, what it leaves, a pull, a split, its shards, a hold) is
  run once for each meld on its fuller side, each pass seeing one meld a side as if it were alone (`words.gd each_meld`,
  `each_meld_v`, `lens`; `melds52_rules.gd _each`, `_each_v`; the city's own `pull_reach` ... `wake_city` too). With one meld a
  side, one pass, as it always was. What asks “has any of his moves this meld” asks every meld on every side (`any_has`, `fids`,
  `bids`; the redone's, the city's and the High City's `fs`, `bs`, `any`). A patch the move laid carries a second meld's mark beside
  the first's (`tag_patch`, `m52_also`): `_grounds` and a snare (`meldscity_rules.gd snared`) run each, with its own clock and end.
- WHERE TWO WOULD FIGHT OVER ONE THING, said plainly: a figure two change (how hard it lands, a heal, a share of speed, a count, how
  long a hold, how many copies) is changed by each in turn, the second on top of the first; two that each change the poison's or
  the burn's pace multiply. Two counters stay two (Thunder's every 4th and Eruption's every 5th, each its own count). One ground a
  move leaves, as one element behind always made (the first element's): the other meld's twist on it where its kind is theirs. One
  mark of Precise's on one enemy: the first meld's that marks. What is the hit's or the kill's, not a meld's (Duelist's mark taking
  more, Smoulder's coals from a marked one, a death in a redone meld's ground, Vendetta passed on, Quickdraw's rest): once. Might's
  most: Momentum's two more added, Upheaval's highest kept. Bedrock and Daze together: both their shares of the Stagger. A snare
  caught by two: spent as the first's says. His shell while his shield holds: the first Guarding meld's look.
- WHAT A HIGH CITY WORD MAKES ONCE A USE, each meld's own shape of it as it would be alone (his words, 2 Dec 2026: “Yeah obviously
  we want the melds to work / Why would we not want them to work?”; before, only the first High City meld shaped it, and before
  this card one second on a side shaped nothing). Where two shapes can sit on the one thing, both on it: PIERCING'S LINE, one line,
  each meld's way, length, width, fan of lines, share and certain critical on it in turn (`last_words.gd pierce_on`,
  `meldshigh_rules.gd each_v`), each one's own on those it goes through and at its end; ITS LANCE, one lance shaped by each (its
  width the wider), each one's own where it strikes and lands; SURGING'S SHOCKWAVE (`mh_surge.gd cast`, `dodge`), one ring,
  each meld's size and share multiplied in, each one's own on what it struck, and it comes when either meld says (a beam, a rolling
  wave or a breach cannot be the ring: each its own); its landing, each one's. Where two cannot be one thing, one of each:
  BLEEDING'S THORNS and CULLING'S REAPER'S MARK (`_one_of_each`: a second laid beside, as the word lays it, shaped by the second
  meld; a mark takes as the meld it was laid as, `mh_cull.gd mark_meld`); REAPING'S SPIRIT (`_raise_spirit`: each meld behind
  that shapes one raises its own, a Reaping damage meld's creature among them). A wound of Bleeding carries each meld in front
  that laid it (`bleed_also`), each one's own on its bites; a soul, a cull, a kill, a copy's hit and what a move leaves: each
  meld's own, what is the kill's counted once (`meldshigh_rules.gd each`, `first`).
- CHECKS (2 Dec 2026, each under `--fixed-fps 30 --phone=1266x585 --touch=1`, its own XDG_DATA_HOME):
  `--only=allmeldsdump --dump=<file>` (`check_all_melds_dump.gd`: the ten melds' dump, `check_ten_melds_dump.gd`, over every melded
  and ranked word, 351: its texts, every move's resolve with it alone in front and behind at 0 and 100 points, the Warrior's
  fight with it alone on his Strike, front and behind, and his Whirlwind's turn; `--ids=a,b` those alone), written before the change
  (ea7c0133) and after: 61046 lines, the same but for the lines of four cases that differ from one run to the next of the same game
  (Brimstone behind, Heartbeat behind's dodge and Wildfire behind's kill between runs of the unchanged game; Stillpoint on the
  Whirlwind between two runs of the changed one); those four written alone, before and after, the same to the byte; again after the
  High City's (the same four, the same to the byte alone). `--only=twomelds` (`check_two_melds.gd`) 40 of 40: Flurry + Eruption in front either way
  round (Flurry's blows growing to 4, Eruption's heat [1, 2, 3, 4, 0, 1]); Thunder + Eruption in front refused without the
  Polyglot's Mantle and with it each count its own ([1, 2, 3, 0, ...] and [1, 2, 3, 4, 0, ...]); Flurry + Eruption behind
  (Flurry's burst on each repeat, Eruption's ground 100% hotter and marked its own); Flurry + Tailwind, + Scatter, + Implode in
  front (two of the 52, one of the city's, one of the eight, each one's own seen); the move page listing both lines each time; and
  two High City melds on a side, each one's own told: Broadspear + Trident's line, Broadspear + Flicker's lance, Bramble + Papercut's
  thorns (one of each), Purge + Quietus's reaper's marks (one of each), Tombstone + Revenants' spirits (one of each), Spark +
  Crescendo's shockwave, Tsunami + Nova's dodge surge.
  `--only=damagewordkind` 33 of 33; `--only=meld` 15 of 15; `--only=runebag` 19 of 19; `--only=wordsui` 61 of 61. Not one SCRIPT
  ERROR.

## A hero level for every floor, and experience by the gap (the Build agent, 2 Dec 2026; the rule ON at his yes, the card's line ON at his answer to its picture)

His words, 1 Dec 2026: “There needs to be a player level in mind for each floor level.  And an xp bonus for underleveled
characters, as well as an xp penalty for overleveled characters.  I'm so wildly overleveled by floor level 15 I'm killing bosses in
3 seconds.” His picks, 2 Dec 2026, by pop-up: the rule “Yes, as set (Recommended)”; showing it “Only on the card”. The design is
Design's, `docs/gameplay/levels_and_experience.md` (design/set-a-level-for-each-floor-and-scale-xp-by-level-g ecd18849, brought
in `--no-ff`); built to its part d.
- THE RULE, `loot.gd XP_BY_LEVEL`, ON. Each floor's hero level (`level_target`): 1, 2, 5, 6, 8, 10, 11, 11, 13, 15, 16, 17, 18,
  19, 20, 21, 22, 23, 24, 25 on floors 1 to 20 (the test heroes' own to 16, then one a floor); an endless level its depth plus 6
  (27 at depth 21; with DELVE DEEPER 30 at depth 2). Its band (`level_band`) runs to the next floor's level, at least one wide
  (floor 9: 13 to 15; floor 20: 25 to 27); an endless level's two wide.
- WHAT A KILL PAYS (`kill_xp_scale`, by his level as the monster dies, against the band of the depth `power()` counts): in the band
  as before; under it 20% more a level, at most double; over its top 30% less a level, never less than a tenth; and on a story
  floor 16 to 20 (not an endless level made from one) times 0.7. `on_kill` pays `m.xp * kill_xp_scale()`: every kill, bosses,
  strongholds' waves, the Bells and the Hush's raised, the chained rare, endless. The door words' 10% each still on top
  (`gain_xp`, unchanged); the practice room pays nothing still; the checks' own `gain_xp` untouched. The curve stays. Nothing in
  the save changes.
- WHAT HE SEES, `loot.gd XP_BY_LEVEL_SHOWN`, ON at his answer to the card's picture, 2 Dec 2026: “It shows LV 13 which is fine.
  IF you really want to change it, it could be level 13.  But it doesn’t really matter”; the line kept as built. On the floor's name card and the endless level's card only, a
  line of its own under the floor's level, in the card's own small letters spaced out, its colour, no rules: “HERO LEVEL 13”
  (`XP_BY_LEVEL_SHOWN.line`, “Hero level %d”: the card already says the floor's own “Level 9”, so a bare “Level 13” would read
  against it). On an endless level the pink HARDCORE moves down a line under it. `main.gd` sets the card's `hero` as he comes
  in (after `loot.enter_place`, so the depth is the new floor's); `hud.gd _floor_card` draws it.
- FOR THE CHECKS: `--xpbylevel=1` / `=0` the rule on or off for a run, `--xplevelshown=1` / `=0` the card's line (unset, as the
  switch has it).
- NOT DONE HERE (part d 5, for the balance work later): the test heroes of floors 17 to 20 are still 21 (`trials.json`), under
  their floors' new levels 22 to 25.
- CHECKS (2 Dec 2026, by 12:28 UTC, on de4b93c8's code, each alone under `--fixed-fps 30 --phone=1266x585 --touch=1`, xvfb,
  opengl3, its own XDG_DATA_HOME): `--only=xplevel` (`check_xp_level.gd`, new) 13 of 13: the table of every floor's level and band
  and the endless depths'; the rule off, a floor 9 kill pays its experience at every level and the card has no hero level; floor
  9 levels 13, 14, 15 x1, 16 x0.7, 17 x0.4, 18 and 30 x0.1, 12 x1.2, 9 x1.8, 5 and 1 x2; two door words burned, x1.2 on top; the
  practice room pays nothing; floor 17 levels 21 x0.84, 22 and 23 x0.7, 24 x0.49, 25 x0.28, 27 x0.07; Endless 1 made from floor 17
  (depth 21) 27 to 29 x1, 30 x0.7, 31 x0.4, 25 x1.4, no 70%; delved to depth 2, depth 24, band 30 to 32; floor 1, a hero of level 1
  killing the Warden comes to level 2 with 89 over, the rule on as off; with the line shown, the cards of floors 9, 17, 1 and
  Endless 1 (“HERO LEVEL 13”, 22, 1, 27), pictured. `--only=practice` (the practice room's real kills): its “four of them killed:
  no experience (0.0)” OK, and every line OK but TITLE 81, the OPTIONS list, where the start screen has an ATTACKS item the check
  does not know (the start screen is not touched here; not run on main). `--only=save_write` then `--only=save_read` 11 of 11. Not one SCRIPT ERROR.
- THE UPDATE OF 2 DEC 2026, THE SECOND (build/update-2026-12-02b from main 880b66c9, gear's buttons already in it; brought in
  `--no-ff`: build/make-both-melds-on-one-side-fully-work baa605b4, its README beside gear's buttons, both kept; build/set-a-level-
  for-each-floor-and-scale-xp-by-level-g d2754f82; then XP_BY_LEVEL_SHOWN ON in a commit of its own; each check alone, its own
  data folder, `--fixed-fps 30 --phone=1266x585 --touch=1`, xvfb, opengl3): `--only=damagewordkind` 33 of 33; `--only=twomelds`
  40 of 40; `--only=meld` 15 of 15; `--only=runebag` 19 of 19; `--only=wordsui` 61 of 61; `--only=gearbuttons` 15 of 15;
  `--only=geardrop` 20 of 20; `--only=xplevel` 13 of 13; `--only=save_write` then `--only=save_read` 11 of 11. Not one WRONG nor
  SCRIPT ERROR.

## The Troll Chieftain redrawn: his club arm, and eight sides of his own (the Art agent, 2 Dec 2026; CHIEFTAIN_REDRAW ON at his word, 2 Dec 2026)

His words, 1 Dec 2026: “The chieftain in level 9 needs his arm placement adjusted, this club arm doesn't look right.  Also, he
needs more than 2 mirrored drawings.  Hes too big and his club switches hands.” The queue's
redraw-the-troll-chieftain-arm-and-more-facings.
- **HIS CLUB ARM** (art/f9_bosses_sculpt.ts ChiefLook `arm`, CHIEF_CARRIES, CHIEF_CARRY, chiefArmR; art/f9_bosses_moves.ts
  chiefRedrawn, CHIEF_ARM_INTO, CHIEF_ARM_OUT): as he stood, his fist was up at his shoulder, his elbow flung out and down to his
  belly (the arm folded into a lump) and the club held out from his chest, up and away to his right. The first try put his fist
  before his chest and the club back over his shoulder; his words to its pictures: “It does read that it’s resting on his shoulder.
  It looks weird.  All scrunched up.” The second carried it trailing down behind him, chosen as a still; his words to it: “It feels
  like you did the easiest possible job with the minimalist amount of effort.  Guaranteed if I pick trailing his wrist does a 180
  every time he attacks and it looks so stupid.” He was right: trailed, the club's head is out by his little finger, and in every
  blow it is out by his thumb. So THIS PASS IS MADE FROM HIS MOVES' GRIPS: each move's first and last grip written down (the smash
  begins, 0.3 s, with the club in both hands at his right hip, swung down and round behind him, and ends, 1.9 s, with its head in the
  ground before him; the slam begins, 0.3 s, squatting, the club across before him, its head out to his right, and ends, 1.5 s,
  driven into the ground before him; the war cry begins, 0.15 s, with his fist before his chest and the club up behind his shoulder,
  and ends, 1.85 s, with both arms flung up; the bull rush begins, 0.3 s, with the club tucked level before him like a ram, and
  ends, 1.52 s, swung up from under; his death goes to one knee on it, 0.62 s), all with the club's head out by his thumb. HIS
  CARRY (`low`): his arm hanging long and open at his side, his elbow back, his fist by his hip, the club slanting forward and out
  past his right foot, its head low over the ground, out by his thumb, the back of his hand to the outside: already as the rush's
  ram and as the smash's and slam's ends; into the rest his arm swings and his hand only travels (the club swung out round his right
  side and behind him, the smash; swung in across before him, the slam; lifted up beside him, the war cry). HIS HAND BUILT ON HIS
  FOREARM (chiefArmR): its knuckles carry on the line of his forearm, so his wrist never folds back on itself. THE CLUB TURNED, NEVER
  SLID (turnToward): its length holds and it never flips end for end. THE WAY INTO AND OUT OF EACH MOVE KEYED (CHIEF_ARM_INTO,
  CHIEF_ARM_OUT, eased once over the whole way, his fist carried with his chest's sway): the smash's over its first 0.45 s, the
  slam's 0.3 s, the rush's 0.3 s, the war cry's 0.9 s; out of the smash from 1.9 s, the slam from 1.5 s, the war cry from 1.85 s
  (through the crouch and the strides), the rush from 1.6 s; struck, his fist jolted back and the club kicked out; his death as it
  goes to one knee. ONE CHANGE TO A MOVE'S LOOK, FOR HIM TO SEE: in the war cry his club fist no longer beats his chest (beating it,
  his wrist would turn back and forth with every blow): it lifts the club up beside him while his other fist hammers, gathers at his
  right breast rather than his breastbone, and is thrown open to the roar as before. Every blow is where it always was, so his club
  lands where it always landed: no rule or number of his changes. MEASURED A FRAME AT A TIME (30 a second) THROUGH EVERY TRANSITION
  (tests/chieftain_motion.ts; tests/chieftain_redraw.test.ts): his stand and his walk (at four points of its stride) into each move,
  each move out to his stand and to his walk, struck, his death's going down: his hand turns at most 19.8 degrees in a frame, his
  wrist at most 63 degrees round his forearm from his carry to any wind-up and back (none past 90), the club at most 9.6
  degrees a frame, never back the way it came, never along his forearm, never further into his head or chest than the moves' own poses
  at either end; the club as long as it is in every frame.
- **HIS EIGHT SIDES** (art/f9_bosses_art.ts makeWarchiefArt8, CHIEF8_SIDES): each truly turned (art/sides_more.ts MORE_TURN), never
  mirrored, so his club stays in his right hand whichever way he faces. His moves are painted from the four ways his rules square
  him to for a move (f9_boss.gd begin; stoker.gd FRAMES); his stand, walk, struck and death from all eight. Drawn from the side
  nearest the way he faces (monster.gd, as the endless boss).
- **TAKEN IN A MOVE AT A TIME** (`warchief8.json` has `groups`; baked_figure.gd): 2,032 frames on 41 sheets (8.3 MB; re-baked
  with this carry, full size, 2 Dec 2026), where the game's figure is 849 on 12 and fetched whole. His stand, walk and struck of all
  sides are held while he is near (monsters.gd _fetch_lairs), each move asked for as he begins it (warchief.gd start), his death once
  he is under 35% of his life. In a 40 s fight, 7 of the 41 sheets were held.
- **THE SWITCH** (act1/warchief.gd CHIEFTAIN_REDRAW, off): off, he is drawn from the game's own `warchief` exactly as before (the
  same files, the same path). The painters refactored for the redraw paint his two sides byte for byte as before: all 882 frames,
  set beside the painters of before the redraw (cb41d113) in node, again with the new carry; and with this pass's carry, his two
  sides as `tools/godot_bake_chieftain.ts today` paints them now are byte for byte the bake of the commit before it (3393f92a): every
  sheet and the list the same. The game's own `warchief.*`, monster.gd and monsters.gd are untouched by this pass.
- **HIS SIZE**: kept as it is, his pick, 2 Dec 2026: “Keep his size (Recommended)”. (The 80% version, `tools/godot_bake_chieftain.ts
  small`, was for its pictures only and was never kept in the game.)
`--only=chieftain` (check_chieftain.gd; xvfb, opengl3): 7 of 7, and its pictures: each facing today and redrawn, the smash from
the four ways, a full turn walking (again with the new carry, 2 Dec 2026: 7 of 7).
`--only=chieftainfilm` (check_chieftain.gd `film`; `--way=`, `--move=` for one): HIS FILMS, in his camp at the phone's size, him
walking up, into each of his four moves and out of it to stand and walk on, from each of the four ways his moves face, today's and
redrawn: every frame the game shows of him pictured, 30 a second, where he stands on the screen each frame, his moves' steps carried
over the floor as his rules carry him (warchief.gd CARRY), and a still of his carry in his camp. Only his pictures: what his moves
leave on the floor is his rules' and is not made there.
- CHECKS (2 Dec 2026, the carry made from his moves' grips; `--fixed-fps 30 --phone=1266x585 --touch=1`, xvfb, opengl3, a data
  folder of its own): `tests/chieftain_redraw.test.ts` 4 of 4 (33 transitions, 759 frames measured: his hand at most 19.8 degrees
  a frame, his wrist at most 63 degrees round his forearm, the club at most 9.6 degrees a frame, never back the way it came, never
  nearer than 28 degrees to his forearm's line, never further into him than either end); `tests/f9_bosses.test.ts` 8 of 8;
  `tsc --noEmit` clean; `--only=chieftain` 7 of 7; `--only=chieftainfilm` 32 films of frames (4 ways, 4 moves, today and
  redrawn), each looked at; the switch off: the bake `today` byte for byte as 3393f92a's.
- BROUGHT IN, ON (the Build agent, 2 Dec 2026; build/bring-in-the-redrawn-chieftain from main 1b2b6d69, the art branch 37ce0eb6
  brought in `--no-ff`, main.gd's list of shot names that begin on floor 2 kept from both sides; then CHIEFTAIN_REDRAW true in a
  commit of its own), at his word, 2 Dec 2026: “Put the new chieftain in.  May as well after all that”. `--only=lairfetch`
  (check_glows.gd) taught the redraw: on, floor 9's chieftain drawn from `warchief8`, none of his sheets held as the Pinewood
  begins, come to his camp his stand, walk and struck held (8 of his 41 sheets), the wolf's as before. CHECKS (each alone, a data
  folder of its own, `--fixed-fps 30 --phone=1266x585 --touch=1`, xvfb, opengl3): `--only=chieftain` 7 of 7 (the switch on:
  drawn from `warchief8`, 8 sides, taken in a move at a time; a 40 s fight, 0 frames without a picture, 7 of 41 sheets held);
  `--only=lairfetch` 4 of 4; a probe of floor 9 with the switch as the game has it (not kept): the chieftain from `warchief8`, the
  Mist Wolf from its own `mistwolf` as before, each fighting the hero 20 s (the wolf's bite and claw, his smash), not a frame of
  either without its picture; `tests/chieftain_redraw.test.ts` 4 of 4. Not one SCRIPT ERROR.

## A new word slot's moment: how it looks (the Art agent, 2 Dec 2026; SLOT_MOMENT_LOOK ON at his yes to the films, below)

The card `open-the-second-word-slots-later-front-20-behind-30`. His pick, 2 Dec 2026, by pop-up, for a new slot to get its own
moment as a new move does: “Yes, make it a moment (Recommended)”; his words of 1 Dec: “i didnt even notice the third slot opening
up and finally noticed when the 4th opened.” The design `docs/gameplay/word_slots_later.md` (Design's branch), the words
`docs/story/slot_moment.md` (Story's, merged in). Art's part only, the LOOKS; the rule (the levels 20 and 30, `SLOTS_LATER`) and
when the moment is begun (`SLOT_MOMENT`) are Build's.

- THE SWITCH: `words.gd` `SLOT_MOMENT_LOOK`, OFF. Off, nothing of it is read or drawn: the film driver below, run with `--look=0` on
  this branch and on `main` (35135e5b) with only the driver added, made the same 486 pictures to the pixel, wide (1266x585) and
  upright (585x1266): every frame of the three moments and every still, the gear screen's included.
- WHAT BUILD CALLS: `main.gd slot_moment(side)` ("front" or "behind") as the attacks' own slots grow. It sets `main.slot_toast`
  ({side, k, n, t}: the new slot is the last on its side) and marks the empty new slot of each open move in `main.slot_fresh`
  ("<move>:<side>:<k>").
- (1) THE BOX (`hud.gd _slot_toast`), a new move's box (`_move_toast`) in all but its picture and words, its timing the same (3.4 s,
  after a new move's, never over it): NEW WORD SLOT; the picture of an attack's plate twice the HUD's size, his quick attack's own
  picture on it, the plain notches of that side and the new one, the last, opening out from its middle with a flash of white, then
  lit cyan and beating, a burst of rays as it opens (`_slot_pic`); IN FRONT or BEHIND large beside it, flashing white then cyan; and
  the line under it, “Set a word behind each attack.”, “Set two words in front of each attack.”, “Set two words behind each attack.”.
- (2) THE PLATES (`hud.gd _phrase`, `_empty_new`, `_new_notch`): on each attack's plate the new notch opens out from its middle at
  0.3 s over 0.35 s, the plate growing with it, with a new move's flourish (`_flourish`: the flash, the two rings, the rays, the
  sparks); lit cyan with a halo while the moment lasts, settling into the plain notch over its last 0.6 s. How the plates stand
  (side by side or stacked) and how tightly they are written is settled with the slot open in full, at once, as without the
  moment, so they never jump while it opens. The Lunge's button shows no empty slots, so nothing opens on it.
- (3) THE GEAR SCREEN (`inventory.gd`, ATTACKS): an empty slot in `slot_fresh` drawn with a cyan edge breathing, a cyan glow round
  it, its plus lit and a little lower under a small NEW; once a word is in it its mark is gone for good (erased as the page is
  drawn; Build may rather erase it where a word is set).
- THE FILM DRIVER: `--only=slotmoment --shots=<dir>` (`film_slot_moment.gd`), on floor 1, the Warrior: the look on for the run
  (`--look=0` off), the rule faked by the words' own table (`slotOpens` 1, 20 / 4, 30), `--levels=4,20,30`. Each: the hero at the
  level below with words set and one held that fits, the game's own level-up (`loot.gain_xp`: its news line, its offer), then
  `slot_moment`; every frame kept (`frames_<level>`), stills, and the gear screen marked, with the word in hand, and with it set.
- FOR BUILD: the level-up's offer of a held word opens the gear screen 0.9 s after the level (`loot.gd _offer`), which would cut the
  moment off; the driver holds it till the moment is over. Build should do the same (the offer waits while `slot_toast` is up).

## The attacks' second word slots later, front 20, behind 30, and a new slot's moment begun (the Build agent, 2 Dec 2026; SLOTS_LATER, SLOT_MOMENT and SLOT_MOMENT_LOOK ON at his word)

The card `open-the-second-word-slots-later-front-20-behind-30`; the design `docs/gameplay/word_slots_later.md` part d, the words
`docs/story/slot_moment.md`, the looks above. His picks, 2 Dec 2026, by pop-up: “Yes, 20 and 30 (Recommended)”; “Yes, make it a
moment (Recommended)”; to the moment's films: “Yes, looks good (Recommended)”.

- THE RULE (`words.gd` `SLOTS_LATER`, ON): one in front with the ring, one behind at 4, the second in front at 20, the second
  behind at 30. `slot_opens()` (its lists on, the words' own table off), `socket_count` counts it, `every_slot_level()` (30 on, 20
  off). `words.json` and `defs.ts` left alone. `--slotslater=1` / `=0` for the checks.
- A SLOT THAT CLOSES (`loadout.gd trim`): its word goes into an empty open slot on its side of the same move first, else back among
  his words; never lost. So for an old save (`save.gd restore_run`, after `set_level`) and for a unique taken off (the Dog-Eared
  Page). An old save's closed slot is told once as he comes into town, in the word colour (`main.slot_note`, `say_slot_note`):
  “The second word slot IN FRONT now opens at level 20.” (or BEHIND ... 30), then “Back with your words: SWIFT.” where any came
  back (a count, “x2”, where more than one). The feed shows the newest line on top.
- THE MOMENT (`words.gd` `SLOT_MOMENT`, ON): `loot.gd gain_xp` says the slot's line and calls `main.slot_moment(side)` only where his
  attacks' OWN slots grow (`loadout.slots_at`: not with the Dog-Eared Page worn, nor in the practice room), at 4 behind, 20 in front,
  30 behind. The level-up's offer of a held word waits while the moment is up (`loot.gd _offer`, `main.slot_moment_up`), then opens
  the gear screen 0.9 s after it, as ever. The new slots' marks are the hero's own (`loadout.gd fresh`; `main.slot_fresh` reads
  it), each move's own new slot; cleared where a word is set (`loadout.gd put`, `filled`: the gear screen's exact slot), no longer
  as the page is drawn; kept in the save (`slotFresh`, written only while there are any).
- THE CHECKS THAT WANTED A SECOND WORD BEHIND AT LEVEL 20: `check_words610.gd ui` (run by `--only=wordsui`) and `check_two_melds.gd`
  open every slot as the practice room has them (`L.practice`, put back after), their level unchanged. `--only=wordsui`'s second
  slot step is at the second in front's level (20). The others that set level 20 set no second word behind, or set the slots by
  hand (`check_bughunt.gd`), and are left alone.
- THE NEW CHECK, `--only=slotslater --shots=<dir>` (`check_slots_later.gd`): the count off and on, the ring dark, the practice room,
  the Dog-Eared Page, the Third Word; the levels gained 19 to 20 and 29 to 30 (line, offer, moment); 1 to 30 one by one, the
  moment at 4, 20 and 30 only; the offer waiting for the moment, the look on; the marks set, cleared, saved and put back; old saves
  at 17 and 25 (words moved, back, a meld back as itself, every word still his, the lines told once; off, as saved); the Dog-Eared
  Page taken off at 17; the level select's floor 10 and 15 heroes.

CHECKS, 2 Dec 2026, on this branch with all three switches on, one at a time, each its own XDG_DATA_HOME, `xvfb-run -a godot --path
godot --rendering-driver opengl3 --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `slotslater` 28 of 28;
`slotmoment` the three moments (4 behind, 20 in front, 30 behind) begun by the game's own level-up, the gear screen's marks gone
where a word is set; `wordsui` 61 lines, 0 wrong (its level 20 step and floors 6 to 10's nine words among them); `meld` 15 lines,
0 wrong; `twomelds` 40 of 40; `gearbuttons` 15 checks, 0 wrong; `save_write` then `save_read` 11 of 11; and `save_read` of that
save made an old one by hand (level 17, LIGHTNING and SWIFT in front of the Smash): back in town at 17, LIGHTNING kept, SWIFT among
his words, the two lines in the feed. Not one SCRIPT ERROR.

THE UPDATE OF 2 DEC 2026 (the Build agent; branch build/update-2026-12-02c from main 35135e5b): build/open-the-second-word-slots-later-
front-20-behind-30 (9e01637a) and build/tune-the-headsman (b67084bf) brought in, each `--no-ff`, no conflict. The Headsman's entry
in `boss_fear.gd`'s TABLE and his bound back go out with it, at his answer to his film, 2 Dec 2026: “Yes, put him in (Recommended)”.
CHECKS (each alone, a data folder of its own, `--fixed-fps 30 --phone=1266x585 --touch=1`; xvfb, opengl3, but the profile runs
headless): `slotslater` 28 of 28; `slotmoment` the three moments (4, 20, 30), the marks gone where a word is set; `wordsui` 61
lines, 0 wrong; `bossfearlife` 14 of 14 (his life 641, his levers and bounds as his entry has them); `bossprofile --boss=headsman`
(`WS_PROFILE_SIDES=on`, `WS_PROFILE_CLS="mage ranger"`) 4 fights won, 21 to 35 s, his life 641, the vault landing (5 times,
49%), warnings 0.55-0.60, the worst chain 56%; `bossprofile --boss=chained` (the same narrowing) 4 won, his life 1215, warnings
0.60-0.80, his tuned figures; `save_write` then `save_read` 11 of 11. Not one SCRIPT ERROR.

## Audio options: volume sliders (the Build agent, 2 Dec 2026; AUDIO_OPTIONS OFF until his yes to the pictures)

The card "Add audio options with volume sliders to the menu"; his words, 30 Nov 2026: “I’d like audio options with sliders”.
- THE BUSES (`audio_opts.gd ensure_buses`, called as `sfx.gd` and `music.gd` start): before, every sound played on Master. Now
  three buses, each sent on to Master and at 0 dB unless a slider moves it, so nothing sounds different at full volume: MUSIC
  (`music.gd`'s tracks: the title theme, each place's walk and fight), EFFECTS (`sfx.gd play`: every recorded sound, the monsters'
  growls and deaths among them, the place's sounds now and then, the clicks), VOICES (`sfx.gd voice`: the hero's shouts, grunts,
  lines and his death cry; `sfx.gd play_path`: what the hero and the town's people say, `speech.gd`, and a boss's called lines,
  `monsters.gd speak`). The buses and the routing are in whatever the switch says.
- THE SLIDERS (`audio_opts.gd`): MASTER, MUSIC, EFFECTS, VOICES, each 0 to 100%, the bus's loudness that share of full
  (`linear_to_db`: 50% is -6 dB), heard as it is dragged; under 3% the bus is muted and the slider says OFF. A press anywhere on a
  track puts the knob there and it follows the finger or the mouse while held; the arrow keys too (up and down a row, left and
  right 5%). Made from the game's own parts, as it has no slider: the track a dark slot rimmed as a button is, filled in the
  friendly cyan (`accentLo`, a line of `accent` on top) up to the knob; the knob a small button, lit and rimmed in cyan while held
  or under the pointer; the name and the level in the game's letters.
- WHERE: the start screen's OPTIONS, AUDIO in place of SOUND: ON or OFF (`title.gd`, page `audio`: over the picture put back into
  the dark as the level select's, the name, "Audio", the four rows 24 game pixels tall, BACK at the foot, Escape too); the pause
  panel's middle button "Audio" in place of "Sound on" (`minimap.gd`: the sliders in the panel, rows 22 tall with a finger, Back,
  or Esc, to the pause panel).
- KEPT WITH THE DEVICE, not with the hero: `user://touch.cfg` (where the aim's choice is kept), section `audio`, written as a
  slider is let go; read back as the game starts (`main.gd _ready`, `AudioOpts.restore`), with the switch on.
- THE SWITCH: `audio_opts.gd AUDIO_OPTIONS`, OFF: the options and the pause panel as they were, nothing read back. `--audio=1`
  turns it on for a run. Pictures for him: the start screen's options and audio page, a slider dragged, MUSIC and EFFECTS off,
  the pause panel and its audio, both ways of holding the phone (1266x585 and 585x1266).
- THE CHECK, `--only=audiooptions --shots=<dir>` (`check_audio_options.gd`), two runs of the game: the buses and the routing (a hit
  and a click on Effects, the death cry and a spoken line on Voices, the walk and the title theme on Music); the switch off and
  on; each slider half way moves its own bus only; a drag held and let go, kept; OFF at the far left and at 2%, on at 3%; a
  finger's touch and drag (through `touch.gd`), a mouse's, the arrow keys; BACK; the pause panel's four; kept in the settings file
  and not in the hero's save; begun again, the levels read back; the switch off, nothing read back.

CHECKS, 2 Dec 2026, by 22:12 UTC, on this branch, each alone with its own XDG_DATA_HOME, `xvfb-run -a godot --path godot
--rendering-driver opengl3 --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `audiooptions` 24 of 24
(and 24 of 24 again `--phone=585x1266 --upright=1`); `title_live` its 8 lines OK, done; `menus` 5 checks, 0 wrong. Not one
SCRIPT ERROR.

BROUGHT IN, 3 Dec 2026, ON (`AUDIO_OPTIONS` true), at his yes to the pictures, 2 Dec 2026, by pop-up: “Yes, put them in
(Recommended)”; `--audio=0` puts it off for a run. The check puts the switch off itself for its "switch off" step. Checks, 3 Dec
2026, by 00:49 UTC, the same way: `audiooptions` 24 of 24; `title_live` its 8 lines OK, done; `menus` 5 checks, 0 wrong. Not one
SCRIPT ERROR.

## Quest items in their own green (the Art lane, 3 Dec 2026; QUEST_ITEM_LOOK OFF until his yes to the pictures)

The card "Make enemy-dropped question items bright green or cyan, not white"; his words, 1 Dec 2026: “Question items dropped by
enemies need to be a bright color.  Green or cyan or something.  It’s hard to tell them apart from the white loot”. Read as the
quest items: what a quest asks for, lying where an enemy dropped it.
- WHAT THEY ARE, AND HOW THEY LOOKED: the ward-stone's pieces and the muster roll's pages (`act1/quest610.gd _thing`), the
  unstruck pages and the bell clapper (`act2/quest1115.gd _thing`), the songbird's key and spring (`act3/quest1620.gd _thing`), the
  Stoker's crank gear (`furnace.gd`, its name over `stoker.gd Gear`): each named over it in the small letters on the dark strip of
  gear's names (`loot.gd _Tag`), in #e8dcc0, a near-white a step off plain gear's #cfc6bc; those of floors 11 to 20 with a few
  motes of #7fe8ff now and then. The temple door's keys (`keybearers.gd TempleKey`): no name, a soft brass light on the floor. Not
  touched, as none is white: the Meldstone (named in cyan, its own film), the Tablet Shards (the uniques' orange, his pick), the
  royals' cards (their royals' colours), runedust (no name; its cyan heap).
- THE LOOK (`scripts/quest_look.gd`, `QuestLook.mark(node, label, look)` where each is laid): its name in the quests' GREEN,
  #5cff8a, on the same strip; under it a light of the green on the floor, three bands of an oval (16, 11 and 5 game pixels across
  its half), row by row in whole game pixels, breathing, in the place's floor layer under every figure, the dark lifted round it
  (`look.gd spot`); standing on it a slim shaft of the green, 7 game pixels wide and 48 tall (half a unique's beam), its core
  white, thinning upward, breathing, three motes rising; as it lands, a ring of the green running out on the floor once (0.5 s).
  The temple key named "Temple key", its brass light given up for the green one. The Stoker's gear lit so once it lies
  (`stoker.gd Gear`), and named in green where `furnace.gd`'s steps name it (FURNACE_STEPS, off: nameless, as today). Their motes (floors 11 to 20) green, and the
  counts that rise over him as one is taken (WARD-STONE k / 3, MUSTER ROLL, UNSTRUCK PAGE, CLAPPER, SONGBIRD) and "A PIECE OF THE
  WARD-STONE" over the beast that dropped it, green too (`QuestLook.name_color`).
- WHY GREEN, NOT CYAN: every other colour lying on a floor is taken: plain white, magic blue, rare yellow, unique orange
  (`loot.gd RARITY_COLOR`); the friend's cyan glows on the heroes, friendly magic, runedust and the Meldstone, and the art rulebook
  keeps glowing cyan to the hero's side (Colour 3); pink and gold glow on the enemy. A bright, full green is no one's; the words'
  own greens (Swift #84c84c, Poison #b4cc24) are duller, and a word lies in a shaft of its own with a framed plate.
- THE SWITCH: `quest_look.gd QUEST_ITEM_LOOK`, OFF: nothing of it made, everything drawn as before. `--questlook=1` turns it on
  for a run.
- THE CHECK, `--only=questitems --shots=<dir>` (`check_quest_items.gd`; `--floors=` to choose, default floor1, floor7, floor9):
  the floor's monsters stood still out of the picture, the hero on open floor, a pile to his right (plain, magic, rare, gold, a
  ward-stone piece, a muster roll page), today and new from the same luck; then every quest item side by side, today and new. Off,
  each named in #e8dcc0 with no shaft; on, each in green in its shaft. Then, the look on, the real thing: floor 3's Stoker and a
  floor 5 keybearer struck dead, what they drop lit and named by the game's own code (`--real=0` leaves it out). THE PROOF THAT OFF IS TODAY: the same check run on origin/main
  as it was (no quest_look.gd; it goes through the same steps in the same time) gives its six TODAY pictures, and they and this
  branch's are the same, pixel for pixel.

CHECKS, 3 Dec 2026, on this branch, `xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=questitems
--shots=<dir> --phone=1266x585 --touch=1`: 21 checks, 0 wrong (and `--floors=none --furnacesteps=1`: 3 of 3, the gear named
green); on origin/main (7292a861) with the check alone added, 13 checks, 0 wrong, and its six TODAY pictures identical to this
branch's, pixel for pixel. `gates --floor=3`, `--floor=4`, `--floor=5` with `--questlook=1`: as before (keys held 2, the gear
taken and set in). Not one SCRIPT ERROR.

## Floor 5's two keybearers fought together at the temple door (the Build agent, 2 Dec 2026; both switches OFF until his yes to the pictures)

His words, 30 Nov 2026: “I want to fight both of the key holders outside of the cultist chained gate in floor 5.” The plan is the
Story lane's, `docs/story/key_holders_at_the_gate.md`; the rules and numbers Design's, `docs/gameplay/key_holders_together.md`
(design/place-a-fight-with-both-key-holders-at-floor-5s-gate d897abdd, brought in `--no-ff`); built to its part d.
- **THE SWITCH** (main.gd `KEY_HOLDERS_AT_GATE`, off; `key_holders_on()`, `--keyholders=1` / `=0` for a run): on only in story mode
  on floor 5 (`map.temple`). Off, the floor is as before; on an endless level, as before (no keybearers, the door open), on or off.
- **THEIR WORDS** (main.gd `KEY_HOLDERS_LINES`, off; `key_holder_lines_on()`, `--keyholderlines=1` / `=0`): the Story lane's six,
  not yet his yes: the Knife's “Far enough, thief.”, the Flame's “The door stays shut.”, the name “The Keybearers” across the screen,
  the one left's “One chain still holds.”, the last's “He will raise me.” over him fallen, and the door's first line with no key
  “Two chains bar the temple's door. Its keepers hold the keys.” (temple.gd `keepers`, set only with both switches on). With the
  fight on and the words off, the fight is the same and nothing is said (the door's old line).
- **THE FIGHT** (`scripts/key_gate.gd`, every number Design's, made in main.gd's floor set-up after the floor's monsters): the Knife
  at (122.5, 116.5) and the Flame at (125.5, 114.5) before the door, facing west, asleep and waiting; room 10's packs (the five
  shades, pack 20) off the floor; room 16 (its five daggers, its two chests) and room 9 left as they are. Both woken in the same
  step when he comes within 9 tiles of either in its sight, or a blow lands on either; then 3.2 s unharmed (“Not yet”), the Knife's
  line at once, the Flame's 1.0 s after, each up 1.9 s, the name for 3.2 s; then they fight as keybearers.gd has them, and follow
  him if he backs off. The first to fall: the other's line, and his waits between moves and his moves' cooldowns 1.35 times as fast
  (keybearers.gd `Bearer.hurry`, 1 as ever otherwise). He falls: those standing back on their spots with the life they had; both,
  the meeting again as he comes near; one, no wait and no words, woken by the game's own rule, his hurry kept. Their life, blows,
  experience and keys as today.
- **FOR THE CHECKS**: `--only=keygate` (`check_key_gate.gd`), its last line `KEYGATE:`; `--only=keygatefilm` (the same file, `film`,
  both switches on): his pictures, phone-size stills and the frames of a film (every second frame, `captions.txt`) in
  `<shots>/film`, walked as a film of the game's walks him (`scene_pace`), room 9's packs taken off as if killed on the way in, the
  fight sped along by the check's own blows.
- CHECKS (2 Dec 2026, by 21:23 UTC, on 7f2cacde's code, each alone under `--fixed-fps 30 --phone=1266x585 --touch=1` (the autopilot
  without `--touch`: with it the touch stick holds him still), xvfb, opengl3, its own XDG_DATA_HOME): `--only=keygate` both off 3 of
  3, the fight off and the words on 3 of 3, the fight on and the words off 20 of 20, both on 20 of 20 (off: the Knife in room 16, the
  Flame by the door, room 10's five shades, the door's old line; on: the two on their spots, waiting, room 16 and room 9 as they were,
  room 10's packs off, their numbers and acts as today; 9.1 tiles nothing, 8.9 both in the same step and none of room 9; the lines
  at the meeting's step and 30 frames after, the name once; a blow in the wait nothing, after it lands; he falls, both back and
  waiting, the meeting again; a blow from 12 tiles begins it; each killed first, the other 1.35 and his line, the last's line; both
  keys on floor walked to from where he comes in, both taken, the door open; a fresh floor's door line; he falls with one left; an
  endless level's floor 5: neither there, the door open). The four the design names, the switch off, as on main (35135e5b, run
  beside): `--only=endless` its line 10 “Endless 2 on floor 5: the temple open (true), no key-bearers (0)” OK (its lines 07 and 08
  WRONG on main too, not this card's); `--only=autorun --cls=warrior` with WS_AUTORUN_FROM=5: 178 of 178, boss dead, 0 stalls (on:
  173 of 173, 0 stalls); `--only=kind --floor=5 --kind=keyblade` and `keyflame`: the same moves, pictures, key and death as main's
  (the frame the Flame first strikes him 77 or 81, as main's own runs differ); `--only=gates --floor=5`: the same line as main's (on:
  keys held 0 where the shot strikes them dead in their wait, then given). `--only=keygatefilm`: 10 stills and 442 frames, looked
  at. Not one SCRIPT ERROR.
- MENDED BEFORE HE SEES IT (3 Dec 2026, what the first pictures showed; monster.gd `pair`, set by key_gate.gd on the two, null
  on every other monster, so nothing else is drawn otherwise): THEIR NAMES, side by side on their spots, overlapped: the game has
  no way of its own to set two names apart, so while the two would overlap, the name of the one nearer the eye (the lower on the
  screen) is lifted over the other's, a game pixel clear (`name_lift`; its bar stays at its head; it follows them in the fight).
  THEIR LINES overlapped each other and a pillar was drawn over the Knife's: both are now drawn by key_gate.gd `_Lines` over the
  dark and over everything in front of them (as their names are), the later said set over the earlier and kept there while it is
  up (`slip_box`), and kept on the screen as a wide floating line is (fx.gd `_paint_text`), shown though the one who says it is
  past his sight: stopped at the 9-tile edge, the Flame (12 tiles off, sight.gd RADIUS 11) is not drawn, and before, neither was
  his line. THE WAIT WITH THE WORDS OFF: the 3.2 s were for their lines and their name, and with the words off neither shows, so
  they wait 1.0 s (`WAIT_SILENT`, the time a name card takes to come up, hud.gd NAME_AT), then fight; with the words on, 3.2 s as
  before. Their spots are Design's, unmoved. Not changed: "The Keybearers" card's band (the game's own boss card, across the
  screen at 0.62 of its height for its 3.2 s) passes over whatever stands under it, the Knife's name among it when he stands low
  on the screen.
- CHECKS (3 Dec 2026, by 01:45 UTC, merged with main 7292a861, each alone under `--fixed-fps 30 --phone=1266x585 --touch=1`,
  xvfb, opengl3, its own XDG_DATA_HOME): `--only=keygate` both off 3 of 3; the fight off and the words on 3 of 3; the fight on and
  the words off 22 of 22 (the fight 30 frames after the meeting); both on 22 of 22 (two new lines: with him at the 9-tile edge
  both lines up, on the screen, over nothing, the Flame not drawn; stepped up, both in sight, their names apart, the Flame's lifted
  10). `--only=keygatefilm` both on: 10 stills and 442 frames, every still and the frames looked at: names and lines over nothing.
  Not one SCRIPT ERROR.

## The Muster Roll: the mystic's quest that teaches the first stronghold, and the altar for every player (the Build agent, 3 Dec 2026; MUSTER_QUEST and ALTAR_FIXES OFF until his yes to the pictures)

The plan: `docs/story/muster_roll_quest.md` (branch story/the-muster-roll-teaches-the-altar, merged here). His words: “Use the
mystic Muster Roll quest to introduce the stronghold altar mechanics and then we can be done with the stronghold quest”.
- THE SWITCHES are static vars in `act1/quest610.gd` (not in `quest610.json`: that file is made by `tools/godot_holds.ts` from the
  web game): `MUSTER_QUEST` and `ALTAR_FIXES`, both false. The Godot-only words are in a file of their own,
  `assets/act1/muster_quest.json` (her ask, its "found" form, her given line, the top lines, the left lines' numbers, the
  hollow's line by device, the teaching line, her pick's numbers).
- MUSTER_QUEST: on floors 6 and on (`way_depth` >= 6) the mystic asks for the roll before her feather (`mystic_due`: featherGive,
  then `roll_due`'s rollGive or rollAsk, then featherAsk); not for a test hero, nor in the practice room, nor on an endless level.
  On floors 6 to 10, at his first sight of a guard or within 10 tiles of a stronghold's gate, the quest starts itself ("A cult
  STRONGHOLD."), and her ask then has its own words. Each step has its line on the left (`guide.gd` QUEST_LOG) and, until his
  first stronghold falls, a top line for 6 s counted only while seen (`roll_banner`): find, guards, take the guard's word, give
  the altar a word (Tap the altar / press E / press B, as he plays), the door, the waves ("Defeat 5 WAVES." and wave n of 5 on the
  left), the fall, the page, n of 3 PAGES. At the altar: his word pointed at, then the hollow, then OPEN THE DOOR with "ONE WORD
  OPENS IT. MORE MAKE IT HARDER, AND RICHER." in cyan over it (the guide's cyan pointer, `inventory.gd altar_teach`); the tap's
  ghost over the altar with a finger. The hero's line 1 s after the fall (`voices.json holdFalls`, six classes: TEXT ONLY, no
  takes yet: Sound's later). Taught once a page is taken; a page in an old save counts as taught. Three pages: "Return to the
  MYSTIC.", her rune over the waypoint; brought, her line and her pick laid before her: a belt, an amulet and a ring at his level
  (the deepest floor reached or cleared, 6 to 20), one to take, the others taken back; kept in the save (`roll`, `rollTaught`,
  `laidOut.mystic`) and laid out again on coming into town. The rares of levels 6 to 9 are baked (`tools/godot_loot.ts`, seed 610;
  `items.json fullRares` "6" to "9"; 10 to 20 as before). MUSTER_QUEST brings the altar's tap and its hollow's line with it.
- ALTAR_FIXES, for every player: the altar promises what the hall pays (3 / 6 / 9 runedust, a melded word as two: `holds.gd
  dust_for`, one reckoning for both); it can be tapped on a phone as a town service is (`touch.gd`, walked to and opened); its empty
  hollow says Tap, Click or Press A as he plays; a page drops only on a story floor, never on an endless level.
- Off, the game is as today: her feather first, no roll, the altar's 2 / 4 / 6 and its mouse line, no tap, a page on an endless
  level. Two mends with the switches either way: the altar's half lets go of its stronghold as the screen closes
  (`inventory.gd toggle`, `altar_holds`), and `_holds_dust` never reads a stronghold of a floor already left.
- THE CHECK, `--only=musterquest --shots=<dir>` (`check_muster_quest.gd`): off; ALTAR_FIXES alone; both on, the quest through
  (her ask, every step's left and top lines in order, the pointers, the tap, the five waves, the fall and his line a second
  after it, the page, taught, floor 7 with no top lines, three pages, the return, her pick, saved and read back, laid out again,
  one taken); then the cases (the self-start, leaving mid-way, a fall, no spare word, floor 7 first, an old save with a page,
  endless, the practice room, a test hero, the six hero lines, the lines by device). A fall is checked through the save, not
  played. Pictures for him: m_NN_<what>.png.

CHECKS, 3 Dec 2026, by 02:10 UTC, on this branch, each alone with its own XDG_DATA_HOME, `xvfb-run -a godot --path godot
--rendering-driver opengl3 --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `musterquest` 45 checks,
0 wrong (the switches off, on alone and both on, in the one run); `quests610` 41 of 41; `save_write` then `save_read` 11 of 11;
`holdfronts` done; `doorwords` 17 checks, 1 wrong [16] and `altarrooms` 12 checks, 1 wrong [5]: both only their old
expectation "E: Altar", the prompt "E: Give words to open the door" since 61ff7cee, the line seen in both logs; the two
expectations put right here, not run again. Not one SCRIPT ERROR.

## THE UPDATE OF 3 DEC 2026: quest items in green, the keybearers at the temple door, the Muster Roll (all three ON)

At his picks, 3 Dec 2026, by pop-up: “Yes, put them in (Recommended)” (the green quest items), “Yes, put it in (Recommended)” (the
keybearers at the temple door), “Yes, put it in (Recommended)” (the Muster Roll quest with the altar fixes); “This evening”.
release/dec3-update from main 7292a861, the three brought in `--no-ff`: art/make-enemy-dropped-question-items-bright-green-o
e1831c7b, build/place-a-fight-with-both-key-holders-at-floor-5s-gate 714ea571, build/the-muster-roll-quest 7bad9c55; the README's
three sections side by side; main.gd's `questitems` and `musterquest` checks both kept; quest610.gd's muster roll count in the
quests' green (`QuestLook.name_color`) with the Muster Roll's teaching after it. Then one commit putting the five switches on:
`quest_look.gd QUEST_ITEM_LOOK`, main.gd `KEY_HOLDERS_AT_GATE` and `KEY_HOLDERS_LINES`, act1/quest610.gd `MUSTER_QUEST` and
`ALTAR_FIXES`. Each check still sets its switch off for its off steps (`questitems` and `musterquest` put the static vars off
themselves; `keygate` by `--keyholders=0` / `--keyholderlines=0`).
- MENDED, three checks, each to the game as it now is, none weakened: `check_quest_items.gd`, its first line now that the switch is
  on in the game; and its floor 5 keybearer, struck in the temple door's wait ("Not yet", key_gate.gd), struck again once the wait
  is over, so that his key falls (the green key and its shaft, seen in the picture). `act1/check610.gd`: from floor 6 the mystic's
  first use is her ask for the roll (a new line, `town_mystic_roll`: the roll asked, her words), then her feather's, as before.
  `check_save.gd`: the save written has the muster roll asked with one page (so the mystic has no task in town and no top line
  shows, as the check wants), and they are read back (line 08).
- CHECKS, 3 Dec 2026, by 03:10 UTC, on this branch, each alone with its own XDG_DATA_HOME, `xvfb-run -a godot --path godot
  --rendering-driver opengl3 --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `questitems` 21 checks, 0
  wrong (first 19 of 21: the two mended above); `keygate` both on (the game) 22 of 22, both off 3 of 3, the fight off and the words
  on 3 of 3, the fight on and the words off 22 of 22; `musterquest` 45 checks, 0 wrong; `quests610` 42 of 42 (first 40 of 41: the
  mystic's ask, mended above); `doorwords` 17 checks, 0 wrong; `altarrooms` 12 checks, 0 wrong; `save_write` then `save_read` 11
  of 11 (first 10 of 11: the top line "Speak to the MYSTIC.", mended above); a new game on floor 1, `--place=floor1` for 1800
  frames, and floor 1's pictures (`--shots` alone, SHOTS DONE). Not one SCRIPT ERROR.

## Floors 7, 8 and 10 longer, and the floor's pay held (the Build agent, 3 Dec 2026; LONGER and PAY_HELD OFF until his yes to the pictures)

The plan: `docs/gameplay/floors_1_to_10.md` cards 1, 3, 4 and 5 (branch design/bring-floors-1-to-10-up-to-floor-9s-fun, merged
here) and `docs/gameplay/levels_and_experience.md` part f (branch design/hold-each-floors-experience-as-the-floors-grow, merged
here). His words, 30 Nov 2026: “The quarry is way too small of a level.  You aren’t in it long enough.  I could say that about
most levels besides maybe the first”; “I just like being in the levels for a while and getting a feel for them.  XP might have to
be adjusted if we're in levels for more time.” His picks: “13–15 minutes (Recommended)”, “Keep levels on track (Recommended)”,
“Longer floors 1–10”.
- THE SWITCHES: main.gd `LONGER` {7, 8, 10}, each floor its own, all false (`--longer=7,8,10` for a run); loot.gd `PAY_HELD`,
  false, and on with any longer floor (`any_longer`; `--payheld=1` or `=0` over both). Off, each floor is exactly as today (the
  remade floor, `floor<N>v2`, with LEVELS2 on), and every laid monster pays as today. On, the floor is laid from
  `assets/floor<N>v3/` and its look `looks/floor<N>v3*` (`files_of`: v3 before v2, only with the floor's switch on).
- THE FLOORS (`src/game/longer_floors.ts` LONGER, its map-maker `src/game/act1_layout.ts`; each the remade floor made longer):
  - MORE PACKS OF TODAY'S SIZE ALONG MORE ROAD, NOT BIGGER PACKS (the plan's word): every area holds the packs its remade floor's
    would (one, mostly), the longer way brings the rest, and no pack is bigger than the remade floor's biggest once grown with the
    levels (`LONGER.most`: 9 on the Ledge Road, 10 in the canyon and the fen; a pack drawn bigger comes as the biggest that grows
    to no more, `PackSpot.most` holding it in `Game.fillPack`, Twin at the gate still half as big again on top).
  - 7, THE LEDGE ROAD: its trail 15 legs to 31, its two strongholds; and THREE LOOKOUTS at turns of the trail (a turn of more than
    half a radian, spread along it): a wider ledge on the drop side (5.4 by 4.4 tiles against the outcrops' 3.4 to 4.6 by 2.6 to
    3.4), one chest, and QUIET: no monster within 12 tiles of its middle (`LONGER.quiet`; a pack is kept off where the ground its
    monsters are scattered over, as `nav.ts scatter` takes it, comes within 12 and 2 to spare, and a cliff crawler's 5 more, as
    it waits under the lip nearest it). The quiet takes the packs of about three legs round each lookout, so the trail runs nine
    legs past the card's 22 to bring its packs. Card 3 gave "a chest or a shrine of flasks": the game has no shrine of flasks, so
    each has a chest.
  - 8, ECHO CANYON: its way 14 areas to 23, its one stronghold; and A SECOND HOLLOW (as the side cave, 4.6 by 4) off an area the
    canyon reaches across, a champion's pack in it. The side cave, the high and low ways, the lairs and the Cantor's hall as they
    are.
  - 10, THE SUNKEN FEN: its way 16 islands to 26, its boardwalks 6 to 10 tiles between islands (2 to 5 today: more road between
    fights, not islands crowded closer) and no pack on them (two tiles wide: a pack there stands in a line), its two strongholds;
    the second way and the sunken shrine as they are; the Colossus's stone, his jetty and his fight untouched (the same boss.json
    ground).
- THE FLOOR'S PAY HELD (card 1, part f): each laid monster of a longer floor pays its pay × min(1, 1.15 × old ÷ new), `old` the
  remade floor's pay and `new` the longer's, the boss left out of both (monsters.json `payHeld`, written by
  `tools/godot_export.ts` for `WS_OUT_SUFFIX=v3`; `main.gd` hands the factor to `monsters.gd load_floor`, which puts it only on
  the file's own records). Strongholds' waves, the bosses, the chained rare, what is called up or split off, the Bells and endless
  levels pay as they did. The factors: floor 7 0.8655, floor 8 0.7324, floor 10 0.9670: each floor together pays 15% more than
  today's for the longer stay, never more than today's each, and his level coming into floors 2 to 11 stays in its band (3, 5, 7,
  8, 10, 11, 13, 14, 16, 17, with or without the longer floors).
- HOW THEY ARE MADE: `WS_LONGER=7,8,10 WS_OUT_SUFFIX=v3` on `tools/godot_export.ts <N>`, `tools/godot_holds.ts` (with `WS_FLOORS`)
  and `tools/godot_boss_ground.ts <N>` (floors 7 and 10 have no land.json, as their v2); the look with `node tools/godot_record.mjs
  <N> [--hold n] --suffix v3 --page <page>`, the page built (`tools/build_to.mjs`) with `LEVELS2.on` and `LONGER.floors` true in
  the sources for the build alone. Off, the v2 floors made again come out the same (no change in git). Today beside longer:
  `python3 tools/level_compare.py <N> <out.png> "<title>" <ids> v2 v3` (the lookouts ringed green).
- THE MEASURES (the plan's own model: walking the way to clear it at 4.6 tiles a second × 1.3, the fights by life and damage, the
  strongholds, the boss's good fight), remade → longer:
  - 7: ground 1653 → 2859 tiles, the walk to clear it 304 → 541, packs 34 → 51 (the biggest 9 → 8), monsters 181 → 280 (the
    card's about 270), chests 3 → 5, 10.2 → 13.6 minutes; the most monsters within 8 tiles of one 24 → 27.
  - 8: ground 2168 → 3098, walk 476 → 784, packs 26 → 36 (the biggest 10 → 10), monsters 139 → 201 (about 210), named 17 → 27,
    9.5 → 13.4 minutes; the most within 8 tiles 13 → 12.
  - 10: ground 1745 → 2426, walk 448 → 720, packs 24 → 33 (the biggest 10 → 9), monsters 146 → 227 (about 220), 10.6 → 13.1
    minutes; the most within 8 tiles 13 → 10.
  (Mended, 3 Dec 2026: first laid, its packs came half as many again inside the same areas, two to an island or outcrop, and
  larger: 319, 236 and 282 monsters, a wall of 25 drowned on one of the fen's islands, a cultist pack on the trail beside the
  first lookout. Now as above.)
- FOR ART, THE LOOKOUTS' LOOK (`longer_floors.ts LOOKOUT_ART`, off; the hook `act1_dress.ts dressAct1`, its LOOKOUT_ART block,
  over `Land.lookouts`, and `assets/floor7v3/layout.json lookouts`: each its centre, half-widths, turn and room): a railing or
  cairn at the lip over the drop, a viewing stone, its own small pieces, and the sky opening beyond it with the city far below.
  Until then each is the road's own ledge ground and pieces, and the Godot sky as it is.
- THE CHECKS: `--only=payheld` (`check_pay_held.gd`: the rule, the files, off, floors 7, 8 and 10 laid and a stronghold's wave
  on each, an endless floor 8, floor 2 with a factor given and its chained rare, the door words, the levels' model);
  `--only=longer --longer=<N>` (`check_longer.gd`: the files, the packs and monsters against the remade floor's and the card's
  figure (within 5.5%), no pack bigger than the remade floor's biggest and no crowd (monsters within 8 tiles of one) past its by
  more than 15%, its strongholds, every monster on walkable ground and reached on foot from the start, every chest, area, gate,
  the waypoint and the boss's ground reached; the boss; no monster within 12 tiles of a lookout's middle; pictures of the start,
  the new ground (each lookout, the second hollow, the fen's new islands), its busiest spot and the large map; `--at=x,y;x,y` for
  more).

- MENDED, two checks, neither weakened: `act1/check610.gd` f6_reward_taken gave the stronghold's runedust exactly its 0.4 s lie
  before it may be taken (quest610.gd WAIT), to the frame; with the longer floors on, the drops roll otherwise and it fell a frame
  short, every time (41 of 42): it now waits up to a second more for it. `check_longer.gd`'s own monsters-in-a-wall test reads each
  monster where its file lays it, and as it stands once laid but for the vultures, which circle over the drop as they come for him. Its pictures now close the gear
  screen first, which a chest's word opens on its own as he walks.
- CHECKS, 3 Dec 2026, by 05:43 UTC, on this branch, after the mending, each alone with its own XDG_DATA_HOME, `xvfb-run -a
  godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`:
  `payheld` 15 checks, all OK (the levels coming into floors 2 to 11 the same with the floors on or off); `longer --longer=7` 12
  checks, all OK (its lookouts' nearest monsters 14.9, 15.1 and 16.3 tiles off); `longer --longer=8` 9 checks, all OK;
  `longer --longer=10` 9 checks, all OK; `quests610 --longer=7,8,10` 42 of 42; `boss --floor=8 --longer=8` every move made and
  every moment, 15 of 15; `boss --floor=10 --longer=10` (the Colossus) 10 of 13, the same three wrong as with the floor off
  (phase 3: his eye struck at rest does not flinch, so no death and no way home in the check): the fight as it is today, not
  this branch's. `tsc --noEmit` clean. The looks re-recorded, "the same level" as each floor's layout.json and its strongholds'
  halls. Not one SCRIPT ERROR.

## Floor 2's cell row: its place, the dead in irons, the turnkey and his irons (the Art lane, 3 Dec 2026; CELL_ROW_LOOK OFF until his yes to the films)

Card 6 of the plan, `docs/gameplay/cell_row_and_diggers_breach.md`, part 1h, "What Art must draw": the row's pieces, its two
figures and the irons, in floor 2's night (the grounds' stone, iron, timber and straw), drawn here and laid in a test room for the
films. Nothing of it is in floor 2 as the game lays it: where the row goes in the floor, and the figures as the game's own monsters
(their life, their blows, the pay), are the main chat's, from the plan.
- THE PLACE (`src/art/cell_row.ts`, baked by `tools/godot_bake_cell_row.ts` to `assets/cellrow/place-0.png` and `place.json`, 845
  pictures): the gaoler's room's walls, 80 high, with their bays (bare, a torch in its bracket in four frames, empty irons on a ring,
  a barred hatch on the night, tallies scratched in fives, shackles, a rack of cudgels and irons, a board of empty pegs, the cell
  door's doorway under its lintel), along x and along y; the floors (flags, straw, a drift of straw, the gutter along x and along y),
  16 of each. THE CELL DOOR, along x and along y: a low oak leaf, three straps from big hinges, studs, a lock plate with a hasp and
  ring, a grille of four bars at head height; shut; its rattle in four frames (the leaf jolting, the ring swinging, dust from its
  head in four frames), played unevenly at about 8 a second; banging open in six (flung out past square in a frame, back flat
  against the wall, a rebound and the settle, over 0.33 s; `BANG_AT`) with a burst of dust in nine; open, flat against the wall
  beside the doorway. THE EYES in a full door's grille: one to four pairs, the enemy's pink burning to gold, each pair blinking out
  of step every 2 to 4 s (`cell_row.gd _draw_air`). THE PIECES: the guard room's long table with the cult's black candles lit
  (four frames), two benches (one kicked over), a stool, a pail, the grounds' brazier of irons; his high desk with the great ledger
  open (grey rules, no letters) and his stool, a brazier, a barrel; in the cells pallets, slop buckets, an urn, and in the empty
  one THE SLUMPED ONE, a dead in irons against its back wall (it never rises). HIS GATE: the grounds' gatehouse, its way open, and
  its portcullis in 29 heights, rising in 1.1 s (34 frames at 30 a second) in heaves, each settling back a little, up into the arch's
  head with a last jolt.
- THE DEAD IN IRONS, `irons8`, and THE TURNKEY, `turnkey8` (`src/art/cell_row_figs.ts`, baked by
  `tools/godot_bake_cell_row_figs.ts` to `assets/monsters/irons8*` and `turnkey8*`, their lists' speeds in `assets/cellrow/lists.json`):
  each painted truly from all eight sides (`monster.gd CELL_ROW_FIGURES`). The dead: the skeleton's bones, cuffs joined by a short
  chain, a collar, a fetter trailing its chain; idle 12, walk 10 (the fettered leg dragged, 2.2 tiles a second), the blow 22 (both
  fists raised and held, down in a flash with the chain between them), reel 10, the death 32 (the crumble, the irons last with a
  clank), out of a cell 25 (stumbling out, its hands on the door's frame). The turnkey: hood, apron over rusted mail, the great
  ring of keys at his hip, the irons on a hook, an iron-shod club; idle 24 (a key turned over on the ring), walk 8, the cosh 44,
  reel 10, the death 49 (the ring striking last, a key skidding out), the irons 54 (unhooked, whirled overhead, flung: the throw a
  flash, his arm following through).
- THE IRONS (`assets/cellrow/irons_fly.png`, `irons_lie.png`, `irons_ankles.png`): spinning end over end on their chain in 16
  frames, five turns a second, speed lines behind them as they leave his hand and their shadow on the floor, coming down from his
  hand to the hero's ankles over the way to where he stood; on the ankles in four frames (the chain swinging as he walks), in plain
  iron with no glow (the plan's part 1f), a clank of gold sparks the moment they wrap him; held 2.5 s, 40% slower (`hero.chill`); missed, lying where they fell and fading. Shown at twice the figures' measure (`IRONS_SHOW`), so that they can be
  followed on a phone. THE WARNING: his line of throw on the floor, the bone marksman's (`perils.gd _aim_line`), pink turning to gold,
  following the hero and still its last 0.2 s.
- THE SWITCH: `scripts/cell_row.gd CELL_ROW_LOOK`, OFF: floor 2 is laid as it is today; nothing of the row is made but in its check.
- THE CHECK, `--only=cellrow --shots=<dir>` (`check_cell_row.gd`; `--part=` to film only some of `stills,door_y,hall,irons,gate,
  fig_irons,fig_turnkey`): the row laid as a test room in empty rock of floor 2's map (at 76, 10) (the hall of three cells, a door
  along y off the guard room, his room, his gate), floor 2's own look hidden; the pictures each on its sheet; seven stills; the
  door along y waking, rattling, banging open as he comes within 4 tiles and its two dead coming out (a third of speed); the
  hall walked, the row waking, the doors rattling within 6 and banging open within 4, five dead following him; the irons thrown and
  hitting (at speed and a third), him slowed, and missed; the gate rising (at speed and a third); each figure from its eight sides,
  every clip, at speed and a third, and walking a circle.

CHECKS, 3 Dec 2026, by 06:30 UTC, on this branch, each alone with its own XDG_DATA_HOME, `xvfb-run -a godot --path godot
--rendering-driver opengl3 --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `cellrow` 44 checks, 0 wrong
(and `--part=irons` again after the last change to the irons: 34 of 34); floor 2's own, the switch off: `floor2` its six pictures,
`f2moves` the Headsman's every move seen, `f2ways` the waypoint, the spikes, the darts and the sealed door as before, `yardgate` 7
checks, 0 wrong. Not one SCRIPT ERROR.

THE CLOSE FILMS (the Art lane, 3 Dec 2026): at the game's camera the turnkey and the dead in irons are small and dark on a phone,
and he judges motion, so `check_cell_row_close.gd` films them close, the camera nearer (a camera of the check's own, never the
game's; nothing of the figures changed: they stand in the hero's own pool of light, the hero hidden), a caption on each saying what
is playing. Only when asked for: `--part=close` (all of them) or `close_turnkey`, `close_dead`, `close_door`, `close_irons`.
- `close_turnkey_turning`, `close_dead_turning`: the figure half the screen's height, standing, then walking on the spot, facing
  each of the eight ways in turn; `close_<figure>_clips_1x` and `_clips_third`: every clip in turn (the turnkey: standing, walking,
  the cosh, the irons, reeling, his death; the dead: standing, walking, the blow, out of a cell, reeling, its death), seen from the
  front and from the side at once, at the game's speed and at a third, the caption counting the pictures.
- `close_door`: a cell door along x, shut, its eyes lit, rattling, banging open at speed and again at a third, open, its two dead
  coming out. `close_irons_1x`, `close_irons_third`: the turnkey's reach for his irons, the whirl and his line of throw, the line
  still, the throw and flight, the hit on the hero's ankles and his walk in them.
WHAT THE CLOSE FILMS SHOWED, AND WAS MENDED: (1) a dead in irons coming out of its cell was hidden behind the way's side wall
seen through the doorway, all but its feet, till it was out (`cell_row.gd _come_out`: sorted behind the wall's face at d0; now
between that face and the doorway's frame, d0 + 0.9: it is seen in the doorway, its hands on the frame); (2) a door banging open
never showed its first picture, the leaf flung out past square, at the game's speed (`_step_doors`: its time was counted on before
its picture was chosen; now after); (3) the turnkey, standing, took his ring of keys from his hip into his hand in one picture of
ten a second (`art/cell_row_figs.ts tkStandKey`: taken up over a third of a second as his hand rises, not 0.15 s; `turnkey8`
baked again, only its first sheet changed).
CHECKS (3 Dec 2026, after the mending): `--only=cellrow` with every part of its own and `close_irons`, 46 checked, all ok;
`close_turnkey,close_dead`, 30 checked, all ok; `close_door,close_irons`, 30 checked, all ok. Not one SCRIPT ERROR.

## Floor 2 longer, with the cell row (the Build agent, 3 Dec 2026; LONGER 2 OFF until his yes to the pictures)

The plan: `docs/gameplay/cell_row_and_diggers_breach.md` card 6 and `docs/gameplay/floors_1_to_10.md` card 1 (branch
design/cell-row-and-diggers-breach, 17e04e81), with the Art lane's row (art/cell-row-and-turnkey, e8cd24cc, the section above),
both merged here. His words, 30 Nov 2026: “Level 9 is absolutely the best level.  It's really big”; “I just like being in the
levels for a while and getting a feel for them.”; his pick, floors “13–15 minutes (Recommended)”; and to the plan's films of the
cell row: “Yes, build it in (Recommended)”.
- THE SWITCH: main.gd `LONGER` 2, false (`--longer=2` for a run). Off, floor 2 is exactly as today (`assets/floor2`, its look
  `looks/floor2*`), and the row's look switch, `cell_row.gd CELL_ROW_LOOK`, stays off with it. On, floor 2 is laid from
  `assets/floor2v3/` and its look `looks/floor2v3*` (`files_of`), the row laid on it (`cell_row.gd look_on`: CELL_ROW_LOOK or
  LONGER 2), and PAY_HELD on with it (`any_longer`), as floors 7, 8 and 10 have it.
- THE FLOOR (`src/game/cell_row_way.ts`, `dungeon.ts` planRow and layRow, exported with `WS_CELL_ROW=1 WS_OUT_SUFFIX=v3
  npx tsx tools/godot_export.ts 3 2`; seed 3, below): the grounds five courtyards across and three deep (15, from 12), he comes in
  at one corner and the Headsman's yard is at the far one, as today 13 by 13; four branches (the vault off the last row, two lairs,
  a side room); three rooms of elites; the budget a quarter more. THE HEADSMAN AS TODAY (1i, “not touched”): the exporter keeps
  floor 2's own Headsman's words, life and blows on the longer floor whatever its seed rolls (Power Flame, 2,002 life, 34.16 to
  47.82), only where he stands its own. NOTHING OF THE FLOOR'S OWN IN THE ROW: `level.ts clearRow` takes out of the row what the
  floor's dress and the grounds laid in it after the row was (a gibbet in an empty cell, braziers in the guard room and the
  turnkey's room, bones; its floor walked again), last, so nothing else of the floor changes.
- ITS LOOK, recorded again for floor2v3 (`WS_CELL_ROW=1 WS_OUT_SUFFIX=v3 WS_SEED=3 npx tsx tools/godot_looks.ts floor2`), and floor 2's
  own companions made for it, each now taking `WS_PLACE` (and the yard's gate `WS_SEED`), in this order: `tools/f2_keep.py`,
  `godot_f2_night.py`, `godot_f2_cliff.ts`, `godot_f2_night.py` again, `f2_rock.py`, `wall_tops.py floor2v3`,
  `godot_yard_gate.ts`, then `godot --headless --import`. From outside, the row is a block under its roof like the others (the
  look's); `look.gd hide_block` takes the look's block away while he is inside, where the row draws itself, and puts it back as he
  comes out. `look.gd is_floor2()`: floor2v3 is floor 2's look in everything it does.
- THE ROW ON THE FLOOR (`cell_row.gd lay_floor`, the Art lane's place and pieces, its tiles the floor's own): in by an ordinary
  door in the first courtyard's back wall, up a way into HALL A, through THE GUARD ROOM (the keepers, five cultists, at their
  table), HALL B, to THE TURNKEY'S ROOM, and out by HIS GATE into the fifth courtyard. Inside, the row's walls, floors, bays,
  torches, dark and pieces; outside, while he is not in it, nothing of it drawn and its monsters out of sight (`row_hidden`,
  `sight.gd`).
- THE CELL DOORS: eight, a fixed table of who is in which (the plan's 1d: hall A irons 2, shades 3, irons 3, empty; hall B irons
  4 in the deep cell, empty, irons 2, shades 3: 11 dead in irons, 6 shades). Each shut on its prisoners, who are held in it
  (`monster.gd held_in`: asleep, out of everything's reach, `monsters.gd shut_in`), till he comes: the hall wakes as he enters it
  (its full doors' grilles lit with eyes, the nearest first), a full door rattles within 6 tiles and bangs open within 4, only at
  his coming, and its prisoners come out one by one, 0.55 s apart, each by its "out of a cell" picture, then awake. The empty cells
  hold the slumped one, who never rises.
- THE DEAD IN IRONS (`irons8`): the skeleton's numbers, named "Skeleton" as the floor's own, their pace 2.2, their pay held.
- THE TURNKEY (`turnkey.gd`, a keybearer's script; `monster.gd` takes him by his `row`): a champion, his four warders with him,
  his name shown "THE TURNKEY" (`cell_row.gd TURNKEY_NAME_SHOWN`; Story's to write); his cosh (reach 1.6, his blow) and HIS IRONS
  (2.5 to 7 tiles, every 8 s): the mark on the floor follows him till the throw, the irons fly, and where they catch him they do 0.6
  of his blow and slow him 40% for 2.5 s (`hero.chill`: the most of what slows him, a Shade's rime not added to it). As he dies he
  drops THE VAULT KEY (a key of `keybearers.gd`, "Vault key") and his gate rises.
- THE VAULT KEY: taken as he walks over it ("The vault key.", the key on the map's bar till it is used). THE VAULT, in the floor's
  last third, opens to it: within 2.6 tiles of the sealed door with the key, it turns (0.6 s, `cell_row.gd VAULT_LINE`, "The key
  turns in its lock.", Story's to write), the door opens as a sealed door does and the key is gone. A Strike with POWER opens it as
  today.
- THE PAY HELD (part f, as the other longer floors): floor 2's kills 1,834 today, floor2v3's 2,510, the factor min(1, 1.15 x 1,834
  / 2,510) = 0.840; the Headsman's 238 unheld.
- SEED 3: seed 1 came out at 15.75 minutes by the plan's model; seed 3 at about 14.2.
- ITS MINUTES by the plan's model (1j; the test hero, 35 damage a second; walking at 4.6 tiles a second x 1.3; a pack's common
  monsters' life over twice that, named over once, 6 s a pack; the vault and the Headsman 0.6): today's floor 2 4.0 walking, 4.9
  fighting, 9.5 in all; floor2v3 6.7 walking (to clear 1,428 tiles, 1.70 times today's 840), 6.9 fighting, about 14.2 in all.
  Its ground 5,235 tiles, its straight way 175, 127 across, 44 packs, 248 monsters.
- `--only=cellrowfloor --longer=2 --shots=<dir>` (`check_cell_row_floor.gd`): the switches; floor 2's files with them off and on;
  the row laid; every cell reached on foot; the row's table; each cell's prisoners held; the turnkey's numbers; the Headsman and
  his yard as today; the vault's door wanting POWER; the pay held; then the walk through at a phone's size, filmed (15 a second,
  `<dir>/film`): the doors opening as he passes, the halls waking, every prisoner out, the irons thrown, no monster of the row in a
  wall or a shut door, the turnkey fought, his key, his gate; the key at the vault (`<dir>/vault`); the floor laid again and POWER
  opening the vault; the yard reached.
- CHECKS (3 Dec 2026, by 16:11 UTC, each alone under `--fixed-fps 30 --phone=1266x585 --touch=1`, xvfb, opengl3, a data folder of
  its own; the words walk and the whole suite not run, as asked): `--only=cellrowfloor --longer=2` 25 checks, 0 wrong (the row
  laid, every cell reached, the table, the turnkey, the Headsman and yard as today, the pay held, the doors banging open each within
  4 tiles, every prisoner out, the irons thrown, no monster in a wall or a shut door, at most 5 of the row within 3 tiles of him at
  once, his key, his gate, the key opening the vault, POWER opening it, the yard reached); with the switch off, `--only=floor2`
  (its pictures as today), `f2moves`, `f2ways`, `yardgate` 7 of 7, `payheld` 15 of 15, `save_write` then `save_read` 11 of 11.
  Not one SCRIPT ERROR. `tsc --noEmit` clean.

## Floor 2's cell row: beyond its walls plain dark (the Build agent, 3 Dec 2026; branch build/cell-row-floor-2-glows; LONGER 2 OFF)

The film of the row laid on the floor showed, while he was inside it, the courtyards' torch glows as orange blobs floating in the
black beyond the row's walls, all over the screen (the Art lane had the same in its test room, and hid them there,
`check_cell_row.gd _hide_floor2`). Mended, inside the row only; outside it and with the switch off nothing changes:
- THE GLOWS HIDDEN: `look.gd hide_glows` (called from `cell_row.gd _set_inside`): every glow of the place (its torches' and
  fires', the main building's, the yard gate's mark; `_glows1`, `_glow_root`) hidden while he is inside the row, where it has its
  own dark and its own glows; shown again as he comes out (314 on floor2v3).
- BEYOND ITS WALLS PLAIN DARK: `cell_row.gd ROW_SEAL`, in the row's dark and its glow: on the floor, a point is the row's where
  it, or a point up to `SEAL_RISE` (72 screen px, its walls' pictures standing 63 over a tile's top corner) under it, is over the
  row's own ground or the tiles its walls stand on (`_foot_tex`, a tile a texel); elsewhere the dark is whole, whatever light reaches
  there, and the row's own glows are kept off it: the courtyards, their buildings, the sky and its moon, their torches not seen.
- WHAT IS OUTSIDE ITS BLOCK NOT DRAWN while he is inside it (`_step_floor`, `row_hidden`, as the row's own are while he is outside):
  no monster's name or bar floating in the black (a champion's pack beyond his gate showed so).
- ITS OWN LIGHT left as it was: on the phone's screen the figures read in the halls, the guard room and the turnkey's room
  (looked at frame by frame in the film).
- THE CHECK: `check_cell_row_floor.gd` line 17, the glows hidden every frame he is inside (1,656 frames), all shown again once he
  is out, and no monster outside its block shown while he is in it. Its line "his key lies where he fell" also passes where he
  took it up already, standing where the turnkey fell (it failed so once, in 1 run of 6, the key held).
- THE BOSS AS TODAY: this branch has build/longer-floors-bosses-kept merged (the exporter's fix made for every longer floor, above);
  floor2v3 exported again with it is the same, byte for byte (the Headsman's own `a1` kept).
- CHECKS, 3 Dec 2026, each alone with its own XDG_DATA_HOME, `xvfb-run -a godot --path godot --rendering-driver opengl3
  --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `cellrowfloor --longer=2` 26 checks, 0 wrong (its
  film 915 frames at 15 a second, 58 s); `floor2` with the switch off, its six pictures as today, the courtyards' glows as they
  were. Not one SCRIPT ERROR.

## The Ledge Road's three lookouts drawn (the Art lane, 3 Dec 2026; LOOKOUT_ART OFF until his yes to the pictures)

Floor 7 laid longer (above) has three lookouts at turns of its trail, his pick for the Ledge Road “Mostly one way, views at turns
(Recommended)”: a wider ledge on the drop side, a chest, quiet. Until now each was the road's own ground. Now, with the switch
on, each is a place to stop and look out.
- THE SWITCH: `src/game/longer_floors.ts LOOKOUT_ART` and main.gd `LOOKOUT_ART`, both false (`--lookouts=1` for a run). Off, the
  floor is exactly as Build left it: the same dressing, the same look `floor7v3`, the same sky. On (and floor 7 longer), the
  look is `floor7v3_lookouts` (main.gd `look_of`): only its pictures that differ are its own (the sheet, 21 ground blocks, the
  three views and their three mists); the rest are floor7v3's.
- WHAT STANDS AT EACH (`src/art/lookouts.ts`, laid by `src/game/act1_dress.ts dressLookouts`, last of all and with its own
  numbers, so nothing else on the floor moves): A RAIL along the lip over the drop, posts of bleached timber wedged in stones
  every 1.3 tiles, a pole lashed between their heads and a rope sagging under it, each run turned as the lip turns; a CAIRN at
  its first end; A VIEWING STONE set back from the lip's middle, facing out, kept clear of the chest on the screen as well as on
  the ground. Then each its own: the first, a wind-bent pine at the rail's far end and flowers in the rock; the second, a cold
  hearth (a ring of blackened stones, a kettle on its side), a climber's coil of rope and pitons, stones stacked small; the
  third, a streamer of old red cloth on a pole at the lip, waving (8 frames), its rail broken in the middle (a post leaning out,
  the pole snapped and hanging), stones stacked small, a feather caught on the rock. The viewing stone is each its own too: a
  long slab on rubble; a slab with an upright to lean on; two slabs stepped. Every piece is walked through: the walkable ground
  is Build's to the tile, and nothing is laid on or before the chest or the barrels. (The third lookout also holds the cult's
  camp that Build's dressing put there: tent, skull standard, watchfire; left as it is.)
- THE VIEW OUT (redone 3 Dec 2026, the same day, on the art lead's notes to the first: the view sat in a hard-edged box cut into
  the cliff; the town was a pink grid dome, which on this game's palette reads as the enemy's magic; the cloud under the lip was
  a bright white scalloped band that read as snow or foam; a pale streak ran through the first view; the three views were alike):
  - THE LAND FALLS AWAY: under each lookout's lip the cliff's face, which elsewhere hangs down past the screen, sinks into the haze
    of the depth below, a step paler the further down, its foot ragged (each rib of the rock going down to its own depth) and lost
    in the dither, never cut (`art/terrain.ts hangCut`, `art/ledge.ts LOOKOUT_DROP`, `lookoutFoot`, `lookoutPaint`). How far an
    edge is a lookout's lip is by how far across the screen it is from the lip's middle (whole within 250 picture pixels, nothing
    past 720: `render/outdoor.ts LOOKOUT_OPEN`), along the lookout's own stretch of the road, so that however the lip turns the
    face reaches down further and further to either side until it is the face as it is everywhere: no sides to the opening, the
    drop going on along the ledge. Across the face under the lookout, two drifts of mist, broken along their length, whole in
    their middles and thinning out at their edges, lit along their tops (`lookoutWisp`).
  - THE LAND FAR BELOW AND THE TOWN IN IT (`art/lookout_view.ts paintLookoutView`, the view's picture, 2200 by 420 picture
    pixels, its middle under the lip's middle, sliding with the sky): fields and hedges in two lays turned to each other, woods
    lit on the upper left, a river and its banks, roads out of the gates, all crowding toward the horizon and lost in its haze,
    meeting the sky's own far land at the horizon unseen; the town small with distance, painted a game pixel at a time: roofs of
    tile, slate and thatch lit on the left, their walls under them, packed inside a wall that bulges and draws in, its towers
    capped in slate, its gate, a keep with its great tower, a temple and its spire, houses along the roads out, each throwing its
    shadow to the lower right, smoke going up off a few chimneys and leaning off on the wind. No glow of either side's colours,
    no dome: a town, in the land's own far-off colours; a warm lamp in a window or two. Lower down, mist lies over the land, more
    and more of it, its foot the sky's own haze (`VIEW_FOOT`, the look's `haze`), so that no edge of the sky's picture shows.
    The sky's own pale streak and its puffs of cloud under the ledge are covered where the view shows.
  - THE MIST DRIFTS (`paintLookoutMist`, 1280 by 240, coming round across): three banks of it broken into drifts, whole in their
    middles and thinning out in the dither at their fringes, the land showing between; their tops catching the light, brightest
    where a heap faces up and left, their undersides in shade. Laid over the view twice (`lookoutMistAt`): its first bank above
    the town and the rest under it, then again lower down; drifting slowly to the right, the second a little quicker (4 and 7
    picture pixels a second, whole game pixels at a time: look.gd `_Sky.MIST`, render/outdoor.ts `MIST_LAYERS`).
  - EACH ITS OWN (`VIEWS`): the first, furthest off, early in the day: cool hazy air, a low pale sun, long shadows, thick mist, the
    town seen across its wide side, two lamps still lit; the second, at midday: the clearest air, short shadows, thin mist, nearer,
    from the town's other side, the river past it; the third, nearest and steepest, late in the day: warm air, a golden-grey light,
    the longest shadows, warm lit tops to the mist, six lamps lit. Each its own fields, river and roads.
  - Whole within 640 picture pixels of the lip's middle and gone by 1000 (`VIEW_FADE`, wider than before, so that the sky behind
    never shows through the opening), the eyrie's town hidden while it shows. In the app, a few birds wheel slowly over the town
    below (look.gd `_Sky._birds`, round the town where the view says it is: `tx`, `ty`).
- HOW IT IS MADE: the look recorded as floor 7's v3 (`node tools/godot_record.mjs 7 --suffix v3 --page <page>`), the page built
  with `LEVELS2.on`, `LONGER.floors[7]` and `LOOKOUT_ART.on` true in the sources for the build alone; the pictures that are the
  same as floor7v3's, byte for byte, are dropped and the rest renamed `floor7v3_lookouts*`. "the same level as
  godot/assets/floor7v3/layout.json". The recorder writes each view as `<name>_skyview<k>.png`, its mist as `<name>_skymist<k>.png`,
  and `sky.views` in the look (each with `mist`, `my`, `tx`, `ty`).
- THE PICTURES: `--only=lookouts --longer=7 --lookouts=1` (`check_lookouts.gd`): the look in use, the three views, at each
  lookout the hero at its lip (f7_lookout_<k>.png, its view shown whole), the second seen wider (f7_lookout_wide.png), and a film
  of him walking up to it off to the side of its chest and standing at its lip (film/f<nnnn>.png, 15 a second).
- CHECKS, 3 Dec 2026, each alone with its own XDG_DATA_HOME, `xvfb-run -a godot --path godot --rendering-driver opengl3
  --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `lookouts --longer=7 --lookouts=1` 7 checks, all
  OK; `longer --longer=7` (off) 13 checks, all OK (its look floor7v3); `longer --longer=7 --lookouts=1` 13 checks, all OK (its
  look floor7v3_lookouts; the lookouts' nearest monsters 14.9, 15.1 and 16.3 tiles off, as off); `quests610 --longer=7,8,10` 42
  of 42. `tsc --noEmit` clean. Not one SCRIPT ERROR.
  Again 3 Dec 2026, with the view out redrawn (the land falling away, the town, the mist): `lookouts --longer=7 --lookouts=1` 7
  checks, all OK; `longer --longer=7` (off) 13 checks, all OK (its look floor7v3); `longer --longer=7 --lookouts=1` 13 checks,
  all OK (its look floor7v3_lookouts; the nearest monsters 14.9, 15.1 and 16.3 tiles off, as off). `tsc --noEmit` clean. Not
  one SCRIPT ERROR.

## The longer floors keep today's bosses (the Build agent, 3 Dec 2026; branch build/longer-floors-bosses-kept)

The build of floor 2's cell row (branch build/cell-row-floor-2) found that laying a floor longer rolled its monsters afresh, its
boss with them: other words, other life, other blows. The plan has the bosses “as now (they do not grow)”
(`docs/gameplay/floors_1_to_10.md`). Floors 7, 8 and 10 had been laid longer before that was found, and all three bosses differed:
- FLOOR 7: The Power Lasting Carrion Queen, life 2,785, blows 58.5 to 84.4, where today's is The Lightning Poison Carrion Queen,
  life 2,142, blows 41.8 to 60.3 (carrying lightning, not power).
- FLOOR 8: The Precise Swift Cantor, life 5,016, blows 48.3 to 68.6, speed 1.89, where today's is The Power Twin Cantor, life
  6,521, blows 67.6 to 96.0, speed 1.4 (carrying power and lightning, not precise and swift).
- FLOOR 10: The Guarding Twin Lasting Drowned Eye, with a ward of 1,104, where today's is The Frost Twin Swift Drowned Eye, no
  ward (carrying frost and lasting, not guarding and lasting); his life (5,520) and blows the same.
- Each paid as today's (850, 963, 2,925) either way.
- MENDED: `tools/godot_export.ts` THE BOSS AS TODAY (the cell row branch's fix, made for every longer floor: `WS_LONGER` or
  `WS_CELL_ROW=1`, with `WS_OUT_SUFFIX=v3`): the boss is the one of the floor the game lays with the switch off (`floor<N>v2`
  where there is one, else `floor<N>`, as the pay held's `from`), every bit of his record but where he stands (his number, where
  he is, the way he faces, and his rules' own `a1`, which keeps the queen's perch). Floors 7, 8 and 10 exported again (`WS_LONGER=7,8,10
  WS_OUT_SUFFIX=v3 npx tsx tools/godot_export.ts 1 <N>`, the same seed 1): only the boss's record changed in each monsters.json;
  layout, ground and the pay held the same, so the looks were not recorded again (the land.json the exporter also writes was
  left out for floors 7 and 10, as before).
- THE CHECK: `check_longer.gd` "its boss as today's": his kind, name, words, life, blows, speed, size, pay, ward and what he
  carries in the file the same as the remade floor's, and as laid.
- CHECKS, 3 Dec 2026, each alone with its own XDG_DATA_HOME, `xvfb-run -a godot --path godot --rendering-driver opengl3
  --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `longer --longer=7` 14 checks, all OK; `longer
  --longer=8` 10, all OK; `longer --longer=10` 10, all OK (each "its boss as today's" among them); `lookouts --longer=7
  --lookouts=1` 7, all OK; `boss --floor=7 --longer=7` (The Lightning Poison Carrion Queen) every move made, dead, the way on
  opening; `boss --floor=8 --longer=8` (The Power Twin Cantor) 15 of 15 moments, dead, the way on opening; `boss --floor=10
  --longer=10` (The Frost Twin Swift Drowned Eye) 10 of 13, the same three wrong as with the floor off (phase 3, above);
  `quests610 --longer=7,8,10` 42 of 42; `payheld` 15, all OK. Not one SCRIPT ERROR.

## Floors 3 and 5 longer (the Build agent, 3 Dec 2026; LONGER 3 and 5 OFF until his yes to the pictures)

The plan: `docs/gameplay/floors_1_to_10.md` card 7 (the main way's rooms half as many again, the monster budget half as much again,
`SPAN_MAX` raised, more side ways on floor 5; about 13.5 minutes each). His steer, 4 Dec 2026: “3 and 5 are easy.  Extend the
stoker area, and the cultist area in floor 5”; and, of floor 5, “No more cultists room after the door”, asked whether the extra
rooms go after the door, his pick: “Yes, after the door (Recommended)”. So the length comes from those two places, and no plain
rooms are added (each floor reaches 13 minutes without them).
- THE SWITCHES: main.gd `LONGER` gains 3 and 5, false (`--longer=3,5` for a run); `src/game/longer_floors.ts` `LONGER.floors[3]`,
  `[5]` and `PRISON`. Off, each floor is exactly as today (exported again with the switches off: every key and every monster as
  in `assets/floor3/` and `assets/floor5/`). On, the floor is laid from `assets/floor<N>v3/` and its look `looks/floor<N>v3*`;
  THE FLOOR'S PAY HELD comes on with it (floor 3 0.9065, floor 5 0.7297).
- 3, THE STOKER'S WAY (`dungeon.ts growStokerWay`): the Stoker's arena (`furnace_arena.ts`, as it is: 11 tiles a side, its
  hallway, furnace, crank, his fight) is come to along a way of its own, nine rooms one after another off the main way, the arena's
  hallway out of the last (layout.json rooms `stoker`; `floor.stokerWay`). Its packs are floor 3's own, drawn as the floor draws
  them: there is no monster of the Stoker's own and no look of a forge way to give it, so its rooms are the pit's look, the
  furnace's grates in their floors as the floor lays them. (For Art and Design, if he wants it in a look and monsters of its own.)
- 5, THE CULT'S TEMPLE AFTER THE DOOR (`dungeon.ts planLevel`, `lair_way.ts partsOf`): the temple (today the room the chained door
  opens into and his hall) is five rooms more of the main way after the door, before his hall, with three side ways more off them
  (vaults); everything there the temple's look (`layLair`) and every pack in it the cult's own (dagger cultists and cultists, as
  floor 5 draws them; a guardian's lair and an elite room's leader as ever). The way up to the door, the keybearers at the gate
  and his hall as today: the mine has today's rooms, side ways, lever gate and elite rooms, and the door faces as today's, its
  ground before it as Design's (`temple_door.ts keyGateGround`), with no way round it (`templeSealed`: a first lay had two rooms
  so near the whole wall between them was open, a way round the door to his hall), else the floor is laid again (`level.ts`).
  Key_gate.gd stands the two where the floor's own ground before the door is (layout.json `keyGate`; today's spots on today's
  floor).
- THE BOSS AND THE FLOOR'S OWN AS TODAY (`tools/godot_export.ts`, as the floor 2 longer's exporter does for the Headsman): the
  Chained One, the Fleshmancer, the Stoker and both keybearers keep today's words, life and blows; only where they stand is new.
- HOW THEY ARE MADE: `WS_LONGER=3` (or 5) `WS_OUT_SUFFIX=v3` on `tools/godot_export.ts 1 <N>`; the look with `node
  tools/godot_record.mjs <N> --suffix v3 --page <page>`, the page built (`tools/build_to.mjs`) with `LONGER.floors` 3 and 5 true in
  the sources for the build alone ("the same level" as each layout.json). Today beside longer: `python3 tools/level_compare.py <N>
  <out.png> "<title>" "" "" v3` (the Stoker's way orange, his arena red; the temple purple, its door magenta).
- THE MEASURES (the plan's model), today → longer:
  - 3: map 139 → 202 tiles a side, ground 2893 → 4298, the walk to clear it 817 → 1236, packs 30 → 44 (the biggest 11 → 11),
    monsters 162 → 252 (78 of them on the Stoker's way), the most within 8 tiles of one 20 → 22, chests 7 → 6, 9.6 → 13.3 minutes.
  - 5: map 159 → 189, ground 3203 → 5136, walk 597 → 1175, off the way 14% → 33%, packs 32 → 45 (the biggest 12 → 10), monsters
    177 → 279 (before the door 157 → 165; the temple 20 → 114: 85 dagger cultists, 25 cultists, 3 mini fleshmancers, a high
    priest), the most within 8 tiles 21 → 18, chests 6 → 8, 9.5 → 14.2 minutes. The keybearers take 6 off the room before the
    door (today 5).
- THE CHECKS: `--only=longer --longer=3` and `--longer=5` (`check_longer.gd`, as for 7, 8 and 10, against today's floor, every
  door opened as he opens them; the boss and the floor's own against today's floor laid in the same run; floor 3: the Stoker's way
  reached, his arena off its last room, the Stoker in it; floor 5: the temple not reached with the door shut and reached with it
  open, its monsters the cult's, the keybearers' ground; pictures of the new rooms and the busiest spot); `--only=keygate
  --longer=5` (`check_key_gate.gd`, its spots carried to the floor's door); `--only=payheld` (floors 3 and 5 too).
- CHECKS, 3 Dec 2026, by 17:10 UTC, on this branch, each alone with its own XDG_DATA_HOME, `xvfb-run -a godot --path godot
  --rendering-driver opengl3 --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `longer --longer=3` 10
  checks, all OK; `longer --longer=5` 11 checks, all OK; `keygate --longer=5` 22 of 22; `keygate` (today's floor) 22 of 22;
  `keygate --longer=5 --keyholders=0` 3 of 3; `payheld` 19 checks, all OK; `boss --floor=5` with `--longer=5` and without, the
  Fleshmancer the same (Poison Flame Power, 5577 life, struck dead with 3 of his marks out, the hero harmed 5 frames after, both
  ways); `boss --floor=3` with `--longer=3` and without, the Chained One the same (Lightning Poison, 1215 life); `furnacesteps
  --furnacesteps=1` with `--longer=3` and without, 6 of 6; `gates --floor=3` and `--floor=5`, each with the floor longer and
  without, every gate, the furnace and its crank, the room that locks and the temple door working and his hall reached;
  `questitems` with `--longer=3,5` and without, 21 checks, 0 wrong; `save_write` then `save_read` with `--longer=3,5`, 11 of 11.
  `tsc --noEmit` clean. Both looks recorded, "the same level" as each layout.json. Not one SCRIPT ERROR. (The words walk and the
  whole suite not run, as asked.)

## Two mends after the Muster Roll (the Build agent, 3 Dec 2026; build/altar-word-card-and-armourer-pick)

- THE ALTAR'S WORD CARD: with a word in hand at the Altar of the Words, the card's hint was the gear's ("Click a piece of gear to
  burn it in"), wrong there. At the altar it is now the altar's own hollow line, as he plays (Tap, Click or Press A: act1/quest610.gd
  `hollow_line`); off the altar, the gear's as before (`inventory.gd hand_hint`, `_hollow_line`). No new words.
- THE ARMOURER'S PICK: laid out as the mystic's, it put a piece under his feet as he brought the clapper (0.0 tiles from him, seen
  in the check with the old layout); it now skips spots within his reach as hers does (`act2/quest1115.gd _lay_out`).
- CHECKS, 3 Dec 2026, on this branch, each alone with its own XDG_DATA_HOME, `xvfb-run -a godot --path godot --rendering-driver
  opengl3 --fixed-fps 30 -- --only=<name> --shots=<dir> --phone=1266x585 --touch=1`: `musterquest` 46 checks, 0 wrong (line 23 new:
  the card at the altar, "Tap one of your words, then here. Or drag it here.", and off it the gear's); `altarrooms` 12 checks, 0
  wrong; `doorwords` 17 checks, 0 wrong; `quests1115` 20 checks, 0 wrong (line 14 new: the three laid 2.0, 2.0 and 2.8 tiles from
  where he stood; with the old layout, 0.0, wrong). `quests1115` first had 3 wrong [1, 2, 3] since the Muster Roll went on: from floor
  6 on the mystic's first use asks for the roll; the check now has the roll given (as the feather), as `quests610` was mended. Not
  one SCRIPT ERROR.

## Not in it yet

Nothing of the game's own: every talent of every tree is in.
(The monsters' pictures are the final release 25.3.22's bake, a9b22fa26169: the Chained One's sheets laid afresh, and the rest as
25.3.21's b982b7f72ca4 but for rounding.)

## How it is made

| Part | From |
| --- | --- |
| `assets/heroes`, `assets/monsters`, `assets/colossus`, `assets/townsfolk` | the released game's baked folders on `gh-pages` (marks in `assets/MARKS.txt`) |
| `assets/sound` | `assets/sound` on `main` |
| `assets/floor1` to `assets/floor5` | `npx tsx tools/godot_export.ts 1 1` ... `1 5` (from the repository's root, with `npm install` done; seed, then depth): the game's own painter, a new Warrior's game into that dungeon (its layout, its ways on, its waypoint and traps, its doors, gates and levers, each pack's room, floor 3's furnace and arena, floor 5's temple door and bone heaps, and its monsters) |
| `assets/looks/floor3` to `floor10` | `node tools/godot_record.mjs 3` (4 ... 10; under the open sky, floors 6 to 10, only what a view from where he can stand reaches, and the Ledge Road's sky as `floor7_sky.png` and `floor7_skytown.png`): the floor's look taken from the game itself in a headless browser (needs the Playwright the repository's playtests use; it builds `dist/godot_rec.html` if it is not there), with its states and what is seen when; it says whether the level it drew is the level in `assets/floor<N>/layout.json` |
| `assets/monsters/*.json`, `*-N.png` | the packs unpacked: `node tools/godot_unpack_monsters.mjs` |
| `assets/monsters/lists.json` | each figure's lists named, from the game's art: `npx tsx tools/godot_monster_lists.ts` |
| `assets/loot` | the game's own gear rolled on floor 1, the vendors' shelves, prices, its pictures, the fallen wordsmith, every word (the 28 melding makes among them) on gear and its rune stone: `npx tsx tools/godot_loot.ts 1` (which ends by splitting items.json so that Godot reads each part only when it is wanted: `tools/godot_loot_split.mjs`) |
| `assets/words` | the words' tables and numbers, the made words' among them: `npx tsx tools/godot_words.ts` (`check` also writes check.json, not kept, for `checks/words_check.gd`) |
| `assets/town` | the town a new game begins in, its pictures, floor 1's gate up: `npx tsx tools/godot_town.ts 1` |
| `assets/town/stairs_blocked.*` | the town's stairs blocked: the look's own picture “stairs down” with the well filled by floor 1's fall (cave_in.gd's stone, solids of flat faces laid and lit from the upper left), the flat picture and the pieces that stand, each with its foot: `python3 tools/godot_town_stairs_blocked.py` (numpy and Pillow; about two seconds) |
| `assets/camp` | the camp inside Vellum's gate, his town from floor 10 on (game/camp.ts makeCamp, as he comes in from the Fen): `npx tsx tools/godot_town.ts 1` too; its look `assets/looks/camp*`: `node tools/godot_record.mjs camp` |
| `assets/looks` | floor 1 as THE KING'S TOMB, floor 2 as THE PRISON'S GROUNDS AT NIGHT and the town as THE CASTLE'S HALL, recorded from the game's own renderer and painters with its startup switches on (every picture, where, how deep, its light; the stairwell's opening film in `<place>_stair.png`; floor 2's skies and dark by where he is; the traps' and the waypoint's pictures): `npx tsx tools/godot_looks.ts town`, `... floor1`, `... floor2` (all the tools put the game's startup switches on first: tools/godot_switches.ts); the Headsman's yard's gate as it falls (its portcullis frame by frame, its arch with the mark alight, its slam), `floor2_gate.*`: `npx tsx tools/godot_yard_gate.ts` |
| `assets/music` | the town's and the floors' tracks and the title theme from `assets/sound` made into `.ogg` (Godot does not play `.mp4`), each cut where the game loops it, and the game's table of them: `node tools/godot_music.mjs` (needs ffmpeg) |
| `assets/words/melds3.json` | the ten melds' colours, beats and runes (render/melds3.ts): `npx tsx tools/godot_melds3.ts`; with `check`, the game's own painter on its moments, for `godot --headless --path godot -s res://checks/melds3_check.gd` (not kept) |
| `assets/words/vmelds.json` | Volatile's five melds' and the eight's colours, times and runes (render/volatile3.ts, melds8.ts): `npx tsx tools/godot_vmelds.ts`; with `check`, the game's own painters on 42 scenes, for `godot --headless --path godot -s res://checks/vmelds_check.gd` (not kept) |
| `assets/words/looks10.json` | Lasting's, Fleeting's and Vast's colours, beats and numbers (render/words10.ts): `npx tsx tools/godot_words10.ts`; with `check`, the game's own painter on 60 moments and 8 s of its clock, for `godot --headless --path godot -s res://checks/looks10_check.gd` (not kept) |
| `assets/fx` | the films of what the moves mark and throw up, painted by the game's own painters: `npx tsx tools/godot_fx.ts` (about a minute) |
| `assets/monsters/moth.json`, `moth-N.png` | the Moth's pictures, baked a move at a time with the sheets each move lies on: `node tools/godot_bake_moth.mjs` (about six minutes) |
| `assets/monsters/warchief8.json`, `warchief8-N.png`, `warchief8s.*` | the Troll Chieftain redrawn (his club arm, his eight sides; behind act1/warchief.gd CHIEFTAIN_REDRAW), and at 80% of his size: `node node_modules/tsx/dist/cli.mjs tools/godot_bake_chieftain.ts redraw` (`small`), in node, the sheets each move lies on (about a quarter of an hour each) |
| `assets/act3/moth.json` | the Moth's numbers, her wings' outlines, her colours, where her death's motes and words leave her: `npx tsx tools/godot_moth.ts`; with `check`, the game's own painters on 68 moments, for `godot --headless --path godot -s res://checks/moth_check.gd` (not kept) |
| `assets/floor6/holds.json` ... `floor10/holds.json`, `assets/act1/quest610.json` | the strongholds (their places, guards, halls and each one's five waves as the game spawns them), the eyrie's edge (floor 7), the cult's obelisks (floor 10), and the words and numbers of the quest line: `npx tsx tools/godot_holds.ts` |
| `assets/looks/floor<N>_hold<n>` | a stronghold's hall as it is drawn from in it: `node tools/godot_record.mjs <N> --hold <n>` |
| `assets/floor6/boss.json`, `floor7/boss.json` | a boss's ground out on the open floors (his area and what is well inside it, where his rules stand him, the drop round him), from the game's own map-maker: `npx tsx tools/godot_boss_ground.ts 1 6` (`1 7`) |
| `assets/heroes/clips.json` | every hero's pictures' own times, his moves' lists as the bake numbers them, the cards' and the tails' numbers: `npx tsx tools/godot_hero_clips.ts` |
| `assets/title` | the ring on the hill: its still (`ring.png`, under the cards in `--only=cards`), the layers it is laid up from and what its life is drawn with (`ring_*.png`, `ring.json`), painted by the game in a headless browser: `node tools/godot_title.mjs` |
| `assets/heroes/spells.*` | the Mage's orb in each element's colours, her tones and her power's crackle: `npx tsx tools/godot_spells.ts` |
| `assets/heroes/warlock_fx.*` | the Warlock's effects' pieces (render/warlock_fx.ts): `npx tsx tools/godot_warlock_fx.ts` |
| `assets/heroes/golem*`, `tinkerer_fx*` | the Tinkerer's Golem (its moves, run, rocket jump and everything at it) and her effects' pieces, with her tune: `npx tsx tools/godot_tinkerer.ts` (about half a minute) |
| `assets/heroes/veteran*` | the Brawler's moves' numbers and the art's places frame by frame, his bursts, rings and stars: `npx tsx tools/godot_veteran.ts` |
| `assets/ui/meld_stone.*` | the wordsmith's melding stone's picture and where its things lie, from the mock-up's own drawing: `node docs/mockups/rune_bag/build.mjs`, then in the page `mock.slabURL()` and `mock.geo()` (docs/mockups/rune_bag/README.md) |
| `assets/town/cage` | the town's cage coming up through its trap door, painted by the game's painters (src/art/town_trap.ts; the cage art/shaft.ts's own): the hatch before and the cage after (`stills.*`), every frame of the film in three layers with its lift and its jolts (`film.*`): `npx tsx tools/godot_town_trap.ts` (a few seconds) |
| `assets/font`, `assets/hud` | the game's two pixel fonts, `npx tsx tools/godot_font.ts`; the HUD's pictures, colours and names, `npx tsx tools/godot_hud.ts` |
| `scripts/` | GDScript, each file saying which TypeScript it follows |

Checking it without hands on the keys: `godot --path godot -- --shots=<folder>` sets the hero down, unharmed, in sight
of each monster that has moves and pictures each move the moment it shows (the troll's charge line, run and slam; the
rain's ring and its arrows; the marksman's aim and great arrow; the Warden's bolts, the Lockdown's shadows and bars, the
dead he calls), says which moves were made, and quits. `--only=props` pictures a coffer shut and open, an urn whole and broken, and a Whirlwind through a row of them.
`--only=doors` pictures a door shut, swinging and open, and the Warden's gate up, falling, his line and name, and rising
once he is dead. `--only=stairs` pictures the floor of the Warden's hall breaking open as he falls, the stairwell open, and
the way down to floor 2. `--only=floor2` pictures floor 2 where he comes in, a courtyard, the sky over a far wall, the yard
and the Headsman; `--only=f2moves` a cultist's sigil, a Shade's rime and every one of the Headsman's acts; `--only=f2ways`
the floor's name, the waypoint's warp to town and back, the spikes, the darts and the sealed door. `--only=music` says what music plays as he goes from the town to
floor 1, up to a skeleton and away when the fight is over. (Neither lair on this floor leaves the troll a clear run, so for
the charge he is set down in the floor's biggest hall.)
The cloud chat's checks, each `--only=<name> --floor=N`: `floors` (each floor where he comes in, a room on, the boss's
hall), `ways` (a door, a chest, a barrel; the boss struck dead, the way on opening, taken, and where he comes out),
`boss` (`--secs=40`: the boss's moves pictured as he makes them, and which he made), `kind` (`--kind=brute`, `boneward`,
`priest`, `dagger`, `stoker`, `keyblade`, `keyflame`: one such monster alone with the hero, each move pictured, and what
it throws and leaves pictured in flight and burning; one with rules of its own struck dead and what it leaves taken up;
the Stoker put under a third of his life so that his furnace bursts), `gates` (the lever and its gate, the room that
locks, the temple door with the keybearers' own keys, the furnace with the Stoker's own gear; and whether the boss's hall
can be walked to before and after), `waypoint`, `heights`, `traps`,
`map` (the small map, the large one and the pause panel, by the keys and the pointer too).

## Floor 4's diggers' breach: its place, the tide's dead, the lesser fleshmancer's new clips (the Art lane, 4 Dec 2026; BREACH_LOOK OFF until his yes to the films)

Card 8 of the plan, `docs/gameplay/cell_row_and_diggers_breach.md`, parts 2c to 2f, "What Art must draw": the sixteen pieces of
part 2f, in floor 4's colours (look A's chapel, `art/chapel.ts`, where it is the chapel; the mine's brown rock, look B's break-in,
where it is the miners'), drawn here and laid in a test room for the films. Nothing of it is in floor 4 as the game lays it: where
the breach goes in the floor, the tide and the heap as the game's own rules (who comes out, how often, his life, the pay), are the
main chat's, from the plan.
- THE PLACE (`src/art/diggers_breach.ts`, baked by `tools/godot_bake_breach.ts` to `assets/breach/place-0.png`, `place-1.png` and
  `place.json`, 1340 pictures): 1. THE BREACH, along x and along y: three tiles of the chapel's wall broken open in a jagged arch,
  the dressed stone cracked back from it, the mine's rock in the break, two props and a cap beam, a miner's lantern on the near prop
  (four frames); dark, and lit (the pulse: the rock inside and the timbers' and rubble's edges pink burning to gold, laid over the
  dark one, up in 0.3 s, down over a second, with a glow on the chapel's floor before it); the puff of bone dust rolling out as it
  goes dark (18 frames, 0.6 s); rubble either side of the way, never on it. 2. THE DRIFT'S WALLS: raw rock in three kinds, drill-holes
  in rows, a lantern on its hook (four frames) with its soot, an empty hook and its soot. 3. THE TIMBER SET every three tiles: two
  posts and a cap across the drift; one split and sagging; grit running from the cap as he passes (four frames); one fallen across
  the pass-by's corner. 4. THE RAILS: along x and y, the bend at the pass-by, the end-stops. 5. THE PASS-BY: the rack of picks,
  shovels and a sledge, sacks, a water barrel, a dropped helmet, a pick. 6. THE GALLERY'S FLOOR: raked earth, spilled ore, and the
  bone dust thickening to white at the heap's foot (one field round the heap, `heapDustTiles`, so that it has no tile's edge).
  7. THE CUT: five tiles of the far wall, the charnel's niches broken open in section, long bones end-on, skulls in rows, bones
  pouring out. 8. THE HEAP (3 by 2): three sizes, its shake (six frames), his fire running over it as he raises (six), still.
  9. THE SLIDE'S MARK: the fan (100 degrees, 5 tiles) drawn on the floor, edge and arc bright from the first frame, its inside
  filling over 0.9 s; the heap's face cracking pink to gold (six frames). 10. THE SLIDE: the wave of bones over the fan in three
  frames, skulls rolling past its edge and stopping (twelve), dust, the screen's kick and a tenth of a second's stop; THE SCREE over
  the fan, plain, fading over its last second. 11. THE SHAFT AND WINDLASS (eight frames: the rope swaying, the drum a quarter turn;
  a stone now and then). 12. THE CART on the rails' end, heaped with bones. 13. THE STRONGBOX: shut, opening, open. 14. THE TALLY:
  strokes in fives, never letters.
- 15. THE TIDE'S DEAD, `breachdead`, and 16. THE LESSER FLESHMANCER, `breachfm` (`src/art/diggers_breach_figs.ts`, baked by
  `tools/godot_bake_breach_figs.ts` to `assets/monsters/breachdead*` and `breachfm*`, their lists' speeds in `assets/breach/
  lists.json`): the dead, the floor's skeleton with a skin of white bone dust, shedding it as it goes (idle 12, walk 8, its blow 22,
  its death 21, the crawl 29) and two moves of its own: out of the breach 31 (head down, a hand braced on the prop, two staggering
  steps, a stumble caught, its skull coming up), up out of the heap's side 29 (the bones it comes up through sliding off it). Him:
  the mini fleshmancer, his hem grey with bone dust, and three new clips: AT THE HEAP 30 (3 s round: kneading his fire, a drop let
  fall twice, and the heap answering with a slip of bones), THE RAISING FROM THE HEAP 67 (2.2 s: claws thrown at it, his fire
  poured down onto it, the shriek, borne up), THE SLIDE 43 (1.4 s: arms flung up and wide and held shaking to 0.9 s, the warning;
  dragged down in two frames with after-images of his fire; bent and spent; straightening).
- THE SWITCH: `scripts/diggers_breach.gd BREACH_LOOK`, OFF: floor 4 is laid as it is today; nothing of the breach is made but in
  its check.
- THE CHECK, `--only=breach --shots=<dir>` (`check_breach.gd`; `--part=` any of `stills,walk,fm,fall,close`): the place laid as a
  test room in empty rock of floor 4's map (at 108, 22): the chapel's host room, the breach, the drift, the pass-by, the drift on,
  the gallery with the cut, the heap and the shaft; floor 4's own look hidden. Its pictures each on its sheet; a still of every
  piece; `walk`, the walk from the host room through the breach (its pulse, one of the tide stumbling out), down the drift past the
  pass-by into the gallery, him raising from the heap and sliding it at the hero; `fm_phone`, `fm_phone_third`, him at the heap at
  the game's camera, the raising and the slide, at speed and at a third; `fall_gallery`, `fall_breach`, his fall (the heap stilled,
  the strongbox opening) and the breach going dark with its puff. `close` (`check_breach_close.gd`, a camera of its own, never the
  game's): the stills close, captioned; `close_fm_1x`, `_third` (every clip of his from the front and the back beside the Brawler);
  `close_heap_*` (at the heap, the raising, the dead clawing up out of it); `close_slide_*` (the fan marked, the strike, the Brawler
  in it knocked back, the scree); `close_dead_*` (every clip of the dead); `close_breach` (dark, the pulse, the tide out, going dark).
WHAT THE FILMS SHOWED, AND WAS MENDED (the Art lane, 4 Dec 2026): (1) the gallery's bone dust was laid tile by tile from a noise
that did not repeat with the tile, so its tiles met in seams and a lattice (`art/diggers_breach.ts fbmT`, a noise that repeats every
four tiles at any scale; the dust round the heap one field, `heapDustTiles`, thinning out to ore and earth within six tiles); (2) the
slide's wave was a flat pale sheet with a drawn arc for its edge (`slideWave`: now a tumbling mass of bones, its front ragged and
breaking unevenly, dust thrown up off it, its first frame already six tenths of the fan); (3) between the mark going and the wave
coming there was a frame of neither (`diggers_breach.gd _strike` shows the wave in the strike's own frame); (4) in the stills and the
close films the figures stood behind the Brawler or behind a cart and the drift's timbers (placed apart on the gallery's floor);
(5) the walk film ran on idle for twenty seconds after the slide (600 frames now).
THE OSSUARY GOLEM OUT OF THE HEAP (the Art lane, 4 Dec 2026; his words: “Isn't there a bigger ossuary golem type guy we can put
there?  Two skeletons isn't really substantial”; “In the original game we had a larger skeletal bone giant.  If that is gone, then
yeah we want him to summon something bigger out of the bones”):
- 17. THE GOLEM, `breachgolem` (`src/art/breach_golem.ts`, baked by `tools/godot_bake_breach_figs.ts golem`): the game's Ossuary
  Golem as floor 5 has it (`art/action_f4_fx.ts makeHurlGolemArt`, at its pace, 1.3 tiles a second, the same size), white with the
  heap's bone dust and shedding it as it goes, with all its lists (idle, walk, its swing, its death, reel, its hurl, its slam, the
  skeleton it hurls) and one new clip, UP OUT OF THE HEAP 61 (2.0 s): a mound of the heap's bones heaving at the heap's foot, his
  fire licking over it; the golem's hand clawing out of it first, then its skull and shoulders, bowed over the mound; the heap's
  bones flying in onto it, each flaring in his fire as it binds, his fire running up over the binding bones pink to gold; hauled up
  in two heaves, bones sliding off it; standing, rearing back, shaking itself so that the bone dust flies off it in a cloud.
- In his raising (`diggers_breach.gd raise_from_heap`) he now calls ONE golem up out of the heap's foot (0.8 s in, when his fire
  pours; its hand out at his shriek), the heap a step smaller 0.72 s into its rise; standing (2.8 s after he began) it comes for
  the hero and stops a tile and a half off, with the game's golem's life (100) and moves: `golem_swing` (its club) and
  `golem_throw` (its hurl: the game's golem hurls a whole skeleton, his pick of 31 Oct, not a skull: the skeleton flies on a low
  arc and bursts in the breach's bone dust where it lands, the screen kicked). The tide's small dead still stumble out of the
  breach. All behind `BREACH_LOOK`, off.
- THE CHECK: `--part=golem` (the rise's clip, from the front and the back; his raising filmed at the game's camera, `golem_phone`,
  `golem_phone_third`: the rise played through, standing 2.6 to 3.1 s after he began; ONE golem and none of the small dead; it
  stood at the heap's foot inside the heap; its life, moves and pace; the heap a step smaller; it came for the Brawler);
  `--part=close_golem` (`check_breach_close.gd`: the rise close beside the Brawler, `close_golem_1x`, `_third`; stills
  `close_stills/close_golem_01` to `09`, the mound, the hand, the skull and shoulders, the bones binding, hauled up, standing,
  shaking off the dust, coming for him; its swing and its hurl in the gallery, `close_golem_moves_1x`, `_third`, stills `10` to `16`).
WHAT THE FILMS SHOWED, AND WAS MENDED: (1) its club arm jumped up overhead as the rise ended (its hands now held as at rest all
through); (2) from the front its shoulder came out of the mound before its hand (it reaches up upright first now, then bows); (3)
his fire on it was a flat stripe (its front ragged now, column by column); (4) he stood over the golem as it rose (it comes up a
tile further along the heap's foot now); (5) the mound was a flat slab with straight edges and bricks of bone (its foot round on the
floor now, its top broken by bones, the bones of every length); (6) the Brawler stood in front of the golem in the films, hiding it
(placed to its left now, so that it comes to his side); the close shot cut the golem's head under its caption (lowered); (7) the
hurled skeleton's burst rolled off to one side, at the breach's size (both ways now, at half size), and it landed behind him, out of
sight (beside him now), and off the foot of the screen (the shot moved in).
The three purple rings over the Brawler in the films are his own combo globes, the game's.

## Floor 4 longer, with the diggers' breach laid in it (the Build agent, 4 Dec 2026; branch build/ossuary-longer; LONGER 4 OFF until his yes)

The plan: `docs/gameplay/floors_1_to_10.md` card 8, “Bigger as card 7 (rooms, budget, span)”, his pick “13–15 minutes
(Recommended)”; the diggers' breach a place of its own on the floor (`docs/gameplay/cell_row_and_diggers_breach.md`), with the Art
lane's breach and its golem (art/breach-golem, db5a4706, the section above: nothing redrawn). His words, 4 Dec 2026: “Isn't there a
bigger ossuary golem type guy we can put there?  Two skeletons isn't really substantial”.
- THE SWITCH: main.gd `LONGER` 4, false (`--longer=4` for a run), and `src/game/longer_floors.ts` `LONGER.floors[4]`, false.
  Off, floor 4 is exactly as main has it (`assets/floor4`, its look `looks/floor4*`; the floor4 export made again with the switch
  off is the same, file for file). On, floor 4 is laid from `assets/floor4v3/` and its look `looks/floor4v3*` (`files_of`), the
  breach laid on it (`diggers_breach.gd look_on`: BREACH_LOOK or LONGER 4; BREACH_LOOK stays false), and PAY_HELD with it.
- THE FLOOR (`longer_floors.ts` OSSUARY, `dungeon.ts` growBreach, `src/game/diggers_breach_way.ts` carveBreach and clearBreach;
  exported with `WS_LONGER=4 WS_OUT_SUFFIX=v3 npx tsx tools/godot_export.ts 1 4`): the main way six rooms longer (17 rooms to the
  boss's hall, today 11), the budget 1.6 times, the span 220, one side way more, packs at most 12. Today: 23 rooms, 31 packs, 197
  monsters, 4 chests, pay 3,044; longer: 29 rooms, 47 packs, 287 monsters, 5 chests (the strongbox one of them), pay 5,127, held by
  0.683 (min(1, 1.15 x 3,044 / 5,127)). By the plan's model, 9.5 minutes today, about 13.5 longer. The boss (the Amalgamation, his
  file as today's) and the lever gates as today.
- THE BREACH ON THE FLOOR: carved into the north wall of room 11 of the main way (`layout.json` `breach`: `o` the host room's corner
  as the test room has it, the pass-by and the gallery two side rooms of the floor's, the mouth, the watch's pack, his pack, the
  strongbox), its shape the test room's tile for tile; what the floor's look stands on its tiles hidden (`look.gd hide_tiles`), its
  own pictures drawn as each tile is seen, its lights cut in the floor's dark (`look.spot`). THE WATCH: four dagger cultists at the
  pass-by (`game.ts fillPack` unled: never a minifm at their head). THE LESSER FLESHMANCER: the game's minifm, drawn as `breachfm`,
  his four daggers with him, at the heap; by his rules at the breach (`minifm.gd` `breach`): leashed to the gallery; at the heap
  while the hero is out of his sight; HIS RAISING (`heapRaise`): one Ossuary Golem (the game's golem, drawn as `breachgolem`, his
  pack's, worth nothing) up out of the heap's foot by its own clip, while none of his stands; THE SLIDE (`slide`): the fan marked,
  0.9 of his blow to the hero in it, thrown back 1.2 tiles away from the heap, the scree 30% slower to cross.
- THE TIDE (`diggers_breach.gd _step_tide`): from the mouth first in the hero's sight, or he within 24 tiles of it by the floor's
  ways: every 8 s the breach pulses and one skeleton (drawn as `breachdead`, worth nothing) stumbles out of it a second later and
  comes down the main way for him; never more than 3 standing; paused while he is more than 40 tiles from it or in the boss's hall.
- HIS FALL: everything he raised falls, the heap stills and the breach goes dark, and the miners' strongbox (a chest of the
  floor's, held shut till then) opens: a vault's chest's gear and gold.
- THE SHUFFLE (`shuffle_visit.gd`): the breach's rooms are set (`SET_FLAGS` "breach"), no pack dealt into them or out of them.
- `--only=breachfloor --longer=4 --shots=<dir>` (`check_breach_floor.gd`): the switches; the files; the breach laid, its look
  hidden under it, its ground reached and its solids not walked on; the watch and his pack; the strongbox held; then the walk at a
  phone's size, filmed (15 a second, `<dir>/film`): the host room, the tide out of the mouth, into the breach, down the drift, the
  gallery, the golem risen, the slide and its knock, his fall, the strongbox open, the tide never more than 3, none stuck.
  `--only=longer --longer=4` (`check_longer.gd`, floor 4's lines: the breach laid, its side rooms off the main way reached on foot,
  the watch and his pack, the strongbox, the main way longer). `--only=payheld --payfloors=4` (`check_pay_held.gd`, floor 4 among
  FLOORS; `--payfloors` names the floors its parts 2 and 4 check).
- CHECKS (4 to 5 Dec 2026, each alone under `--fixed-fps 30 --phone=1266x585 --touch=1`, xvfb, opengl3; the whole suite not run, as
  asked): `breachfloor --longer=4` 23 checks, all OK; `longer --longer=4` 15 checks, 13 OK, the two wrong the boss's words and life
  rolled anew on each visit (`BOSS_WORDS_EACH_VISIT`, on since these lines were written; his file as today's, the same in
  floor4 and floor4v3); `payheld --payfloors=4` 8 checks, floor 4's payHeld OK (old 3,044, new 5,127, 0.6828), the model OK, five
  wrong as they are on floor 3 too, unchanged by this work (PAY_HELD on now, and the packs and words made anew each visit:
  `NEW_EACH_VISIT`); `breach` (the test room) 68 checks, one wrong, in what this work leaves as art/breach-golem has it (the heap 2 steps smaller after the
  golem's raising and the slide, the check wanting 1). `tsc --noEmit` clean. Not one SCRIPT ERROR.

## Floor 2's black holes, and one way to see through on every floor (the Build agent, 6 to 7 Dec 2026; branch build/floor2-holes-and-see-through; ROW_MEND and SEE_ONE OFF)

His words, 6 Dec 2026: “There are still black holes in floor 2” and “And the walls go transparent differently in different levels”.

- THE HOLES, FOUND: `--only=floor2holes` (`check_floor2_holes.gd`) walks the whole of floor 2 (LONGER 2, the cell row) at a phone's
  size, 330 stops on a grid of 5 tiles, each drawn twice: over the game's black and over magenta (what shows magenta is bare: nothing
  drawn there), and inside the cell row the row's dark (`cell_row.gd seal_at`, the shader's own sum) told from black by mistake. A
  hole is black or bare where a floor tile (at its ground) or a wall tile (up to 56 px up its face) is, 16 by 16 px and more. Every
  hole was in the cell row: its near sides (the halls, the guard room, the turnkey's room, each cell's near wall) and the courtyard
  beyond its west door and beyond his gate. Outside the row, none. WHY: the row stands only its far walls (`_lay_walls`), and its
  dark (ROW_SEAL, 825ca919) is whole beyond them, so the near walls the look would stand there, and the ground through its ways out,
  are dark. Today 50 of 330 stops with a hole, 349 holes.
- THE MEND, `cell_row.gd ROW_MEND` (OFF; `--rowmend=1` for a look): the row's near walls stand (the floor's own wall art, faded by
  `stands.gd` as every wall is), and an apron of APRON (5) tiles through its ways out shows the ground beyond, fading into the dark;
  its back walls stay (`look.hide_block` keep), and monsters on the apron stay seen. With it: 0 holes of 330 stops.
- ONE WAY TO SEE THROUGH, `look.gd SEE_ONE` (OFF; `--seeone=1` for a look): today floors 1 to 5 and the castle hall fade whole wall
  faces in a band (`stands.gd`, the veil), and floor 6 down and the camp snap whole cliffs and houses to 0.38 (seeThrough). With
  SEE_ONE every floor does what the camp's walls do (his 20 Oct 2026 words, “I just want that wall piece to go transparent when you
  walk behind it.”): every wall and every tall thing in front of him gets one soft window round him (`win_shader`, the camp's oval),
  eased open and shut, and a second, smaller one round the nearest monster seen behind something. No band, no whole picture gone.
  On recorded floors (6 down) a window is still clipped to the edge of the piece of picture it is cut in.
- `--only=seeone --floor=N [--seeone=1] [--route=ax,ay,bx,by] --shots=<dir>` (`check_see_one.gd`): with the switch on it finds a
  stretch of 9 tiles that most things stand in front of, prints it, walks it there and back and films it (15 a second,
  `<dir>/f<N>_one`); with `--route` and no switch, the same walk today (`<dir>/f<N>_today`).
- CHECKS (6 to 7 Dec 2026, each alone, xvfb, opengl3, `--fixed-fps 30 --phone=1266x585 --touch=1`; the whole suite not run, as
  asked): `floor2holes` today 349 holes at 50 of 330 stops (WRONG, as found), `--rowmend=1` 0 holes (OK); `seeone` on floors 2, 4, 7
  and 12, today and with the switch on, filmed. Not one SCRIPT ERROR.

## One soft window, and one way for the front walls, on every floor (the Build agent, 7 Dec 2026; branch build/see-one-soft; SEE_ONE OFF)

His words, 6 Dec 2026: “And the walls go transparent differently in different levels”; and 7 Dec 2026: “I also need the walls
looked at for early levels vs later levels.  The front wall is mostly gone in the first 5 levels but all the later city levels
have that front wall.  So we need to come up with a solution that is the same across all the indoor levels”.

- WHY THE FRONT WALL WAS “MOSTLY GONE” ON FLOORS 1 TO 5: their front walls are drawn (lower walls, by their art), but stands.gd
  fades every wall between the eye and him to 0.2 across a wide band (192 px either side), so near him they are gone; from floor 6
  down they stand whole and only a picture piece that covers him goes to 0.38.
- ONE WAY, `look.gd SEE_ONE` (OFF; `--seeone=1` for a look): on every floor the front walls stand as their art draws them, and one
  soft round window opens round him in everything of the place drawn in front of him (after him among the figures): ONE_RX 250 px
  either side of his feet, ONE_UP 140 over them and ONE_DOWN 240 below (over him and over the ground before him, where the band
  faded the near walls), faint ONE_FAINT 0.15 over its inner half, soft (smoothstep) to its edge; and a smaller one (62 by 80)
  round the nearest monster in sight that is behind something, opened and shut over ONE_SECS 0.2. The band is put by.
- THE SQUARE, MENDED: from floor 6 down a wall is drawn in narrow slices (floor 12: 33 and 63 px wide, many under SEE_TALL high),
  and the first SEE_ONE cut only the tall ones, each with its own window, so the window stopped at a slice's edge. Now every thing
  of the place in front of him that meets the window is cut, each by the same window (its middle and size the same for all, its
  shader asking where on the screen each pixel is), so it is one oval across all of them. A thing coming into it is cut at once
  (the oval's soft edge eases it in); one that comes to stand behind him or in front of him (crossing his depth) eases over 0.2 s.
- WHAT IS NOT CUT: what stands behind him; a back wall to him (stands.gd's BACK_STAND); and a small thing that is not solid (under
  SEE_TALL high and under ONE_SOLID 0.8 of its picture solid: a brazier, candles, a jar stay whole, as today; a wall's slice, solid,
  is cut; and what is part of a wall or hangs on it is cut with it, however small: a door, a door's post or lintel, a torch, on
  floors 1 and 2 the look's `strip` and `wallpiece`, `wallish`). A piece cut off behind raised ground (HideClip) keeps that cut
  inside the window's shader.
- THE BLOCK ON FLOOR 4, MENDED: the near wall in front of him on floor 4 stood whole under the first SEE_ONE (its window ended above
  it, and the band is as wide as 224 px either side); the window now reaches 250 px either side and 240 below his feet, so the
  near wall before him opens about as the band opened it.
- What still shows a straight edge inside the window is the place's own: from floor 6 down a wall's dark top is drawn in the ground
  (never in front of him, never cut), and a wall corner that stands behind him stays whole.
- FILMS (`--only=seeone --floor=N [--seeone=1] --route=...`, the walks of the first SEE_ONE; floors 14, 15 and 19 found with the
  switch on): floors 2, 4, 7, 12, 14, 15 and 19, today and with SEE_ONE, side by side, and a contact sheet. Not one SCRIPT ERROR.

## Full walls on floors 1 to 5, as the city's (the Build agent, 7 to 8 Dec 2026; branch build/full-walls; FULL_WALLS OFF)

His words, 7 Dec 2026: “I also need the walls looked at for early levels vs later levels.  The front wall is mostly gone in the
first 5 levels but all the later city levels have that front wall.  So we need to come up with a solution that is the same across
all the indoor levels”; shown films, his pick, 7 Dec 2026, 18:42 ET: “Full walls everywhere (Recommended)”.

- WHAT WAS DIFFERENT: on floors 1 to 5 a wall is its faces alone, as high as the city's, but the top 24 px of each face fades out
  and no wall has a top: a wall toward the eye shows the floor behind it through its top and reads as a low wall (and today the band
  fades it besides). The city's walls stand solid to their full height, a dark top over each.
- `look.gd FULL_WALLS` (OFF; `--fullwalls=1` for a look; it brings SEE_ONE with it, main.gd): on floors 1 to 5 every wall face is
  made solid to its full height (its fading top laid over its own stone from 24 px below, so what is carved there stays) and every
  wall block gets a dark top at that height (the floor's own stone darkened, grained a little, a lit line along the top of each face;
  the flat walls across cut corners a band along their top). Painted in code into the floor's own picture sheet once, as the look
  is laid out (25 to 50 ms on this machine; nothing more drawn, nothing more each frame). Floor 2's high walls, battlements and all,
  are whole already; only its few low faces change. ROW_MEND's cell row is untouched.
- WHAT HE MUST SEE BEHIND A WALL: SEE_ONE's window round him and round the nearest monster behind a wall stay as they are; and what
  lies dropped (a word, an item, gold, a stone) and an unopened chest get a small window of their own (look.gd THING_*, the four
  nearest within 900 px of him), so that a full wall never hides them.
- CHECK, its films (`--only=seeone --floor=N --fullwalls=1`, then `--route=... --foe=... --thing=...` for today): one monster kept
  waiting behind a wall and a heap of gold dropped behind one out of his reach; prints FULLWALLS floor N (pictures made full, how
  long) and how far the monster's window and the things' windows opened.

## Floor 6 longer, the bigger quarry (the Build agent, 8 Dec 2026; branch build/quarry-bigger; LONGER 6 OFF until his yes to the pictures)

The plan: `docs/gameplay/quarry_bigger.md` (and the foreman's own, `docs/gameplay/quarry_foreman.md`). His words, 30 Nov 2026: “The
quarry is way too small of a level.  You aren’t in it long enough.”; 7 Dec 2026: “Quarry back on (Recommended)”; his picks “13–15
minutes (Recommended)”, “Keep levels on track (Recommended)”; of the foreman's mallet, 7 Dec 2026: “Just loot”.
- THE SWITCH: main.gd `LONGER[6]` (false; `--longer=6` for a run), and `src/game/longer_floors.ts LONGER.floors[6]` (false) for the
  map-maker. The design calls it LEVELS3; LONGER, made after the design was written, is the same switch for every longer floor, so it
  is used here. Off, floor 6 is exactly today's (its files made again with it off come out the same). On, floor 6 is laid from
  `assets/floor6v3/` and its look `looks/floor6v3*` (the stronghold's hall `looks/floor6v3_hold0*`).
- THE FLOOR (`longer_floors.ts QUARRY`, `act1_layout.ts planWinding`, `quarryPacks`, `carversOf`; `act1_dress.ts dressCarvers`): the
  Unfinished Cut laid as THREE REACHES joined by TWO BENDS, an S, the boss's terrace beyond the third reach through a cut; the
  waypoint where he comes in; the SPOIL PIT off the first reach (its chests, a pack); THE STRONGHOLD's yard as today (one, its five
  waves); THE CARVERS' FLOOR off the second bend; A LOOKOUT before the boss's cut (no monster within 12 tiles, a chest); the 35 packs
  of the design's table along the reaches (`QUARRY.packs`), the drill-hole traps (6) and the scenes. Seed 1, in all the design's
  windows: ground 4,558 tiles (today 2,162), the straight way 169 steps (today 90), the walk to clear 1,001, 40 packs, 244 monsters,
  12 named, 4 chests, about 14.0 minutes by the plan's model (`WS_LONGER=6 npx tsx tools/quarry_measure.ts 1 1`).
- THE CARVERS' FLOOR (`act1/quarry_carvers.gd`; the map-maker's `game.ts carversPack`): a pit off the second bend, dressed as where
  the cult cuts its golems (ladders, ropes and buckets against its faces, the great hand half carved, scaffolding, blocks marked to
  split, stacked and cut blocks, splitting tools and chippings). Eight HALF-CUT GOLEMS at its walls' foot, every other one HELD in
  the rock (no pace, never sets off, gives way to nothing: `act1.gd`, `monsters.gd _part`) and the rest LOOSE (0.8 of a golem's
  pace); both 0.6 of a golem's life and pay and no boulder (`qgolem.gd can`). At the back THE FOREMAN, the pack's champion, named
  The Foreman, life about 1,266, carrying a word always; the eight rubblings of the cutting bed at his feet; his strongbox behind him.
  THE PIT RINGS as he falls below half his life (and as he falls): every held one tears free. THE MASTER MASON'S MALLET: the first
  time he falls for this hero, a plain piece of loot where he fell (“Just loot”): a rare of floor 6's own warriors' pieces made a
  maul and named for the mallet (`quarry_carvers.gd mallet_piece`), once for each hero (`loot.gd mallet_taken`, saved as
  `malletTaken`). (A Warrior finds it as his own weapon's kind, by the game's own rule, `loot.gd for_him`; it keeps its name.)
- THE HOOKS FOR THE LANES STILL AT WORK, both in `act1/quarry_carvers.gd`, applied as the floor's file is laid (`monsters.gd
  load_floor`, `QuarryCarvers.dress`): `FOREMAN` {kind, figure}: the art lane's foreman (branch art/quarry-foreman) drops in by
  naming his kind (its rules in monster.gd ACT1, its def in the file's `defs`) and his baked figure; until then the quarry golem's
  figure stands in. On the map-maker's side his record is `QUARRY.foreman` (kind, name, life, pay). `TERRACE_BOSS` {kind, figure}:
  THE ONE PLACE THAT NAMES WHO STANDS ON THE TERRACE; "" keeps what the file lays, the Unfinished as today (the exporter's “boss as
  today”, his fight untouched). His spot: `floor6v3/layout.json boss` and `floor6v3/boss.json perch`. A new boss for the quarry
  goes there by naming his kind and figure.
- THE PAY HELD (loot.gd PAY_HELD, part f): floor6v3's `payHeld` {from floor6, old 3,961, new 7,508}: factor 0.607; the floor's
  monsters as laid pay 4,555, 15% more than today's; the boss his own. With every longer floor on, the model brings him into floor 7
  at level 12 (its band 11 to 12; 11 with them off).
- HOW IT IS MADE: `WS_LONGER=6 WS_OUT_SUFFIX=v3 npx tsx tools/godot_export.ts 1 6`, `tools/godot_holds.ts 1` (with `WS_FLOORS=6`),
  `tools/godot_boss_ground.ts 1 6`; the look by `node tools/godot_record.mjs 6 [--hold 0] --suffix v3 --page <page>`, the page built
  (`tools/build_to.mjs`) with `LONGER.floors[6]` true in the sources for the build alone. `land.json` now carries `quarry` (the
  carvers', lookout's and spoil pit's rooms) and each area's `stretch` (0 to 4: reach 1, bend 1, reach 2, bend 2, reach 3).
- THE CHECKS: `--only=quarrybig --longer=6 [--film=1]` (`check_quarry_big.gd`: today's floor and the bigger one in numbers, every
  monster on ground and reached, every pack, chest, area, the gate, the waypoint and the boss's ground reached; the walk from the
  waypoint to the boss; the pay held; the boss as today's on his perch; the carvers' floor, its held ones standing, no boulder, the
  pit ringing, the mallet once and saved; the lookout's quiet; the stronghold opened, entered, its first wave come; pictures; with
  `--film=1` a walk through it, frames in `<dir>/film`); `--only=payheld` (floor 6 among its floors); `--only=floor2holes --floor=6
  --longer=6` (the black-holes walk, now for any floor).

## The first burn, taught at the armourer (build/burn-it-tutorial, 11 Dec 2026; SWITCH OFF till his yes to the pictures)

His words, 10 Dec 2026, 22:17: “I’d like one of the earlier quests, maybe the armorer’s first quest with the stoker, to give a
crafting tutorial.  I don’t want to force the player to burn the word they get for completing the task, but I do want the game to
show the player that you can burn a word onto an item.  So maybe give the player a white version of their main weapon along with
the word.  Go into the inventory, select a word, select a piece of gear, point out the crafting possibilities, show the burn it
button, then the tutorial ends, not forcing them to actually press the button if they don’t want to.”
- THE SWITCH: `loot.gd` BURN_TUT, OFF (pictures first). `--burntut=1` (or `0`) for a run. Off, the armourer's reward is as before.
- THE REWARD (`loot.gd armourer_hand_in`, `burn_tut_give`): his word as ever, and a plain (white) weapon of his own kind
  (`burn_tut_piece`: a white main-hand piece of `own_kind()` from what the game rolls at floor 3 or where he is, if deeper; the
  Warrior's made his axe or hammer by `for_him`; his starting weapon if none). Into the bag (full: laid at his feet), “You receive
  a plain ...” in the feed. The piece is marked `tutor` (kept with it in the save) so the lesson can find it again.
- THE STEPS (`burn_tut.gd`, read from what the gear screen shows, as the first meld's are):
  1. In town, the screen closed, once the armourer has said “Take this plain weapon too. A word can be burned onto gear: let me
     show you.” (`town.gd _first_burn`, after his reward's words have had their time): the banner WORDSMITHING / “Burn a word onto
     gear” / how to open the inventory (`guide.gd _burn_banner`), the INVENTORY button's edge pulsing and the guide's arrow under it
     pointing up (`hud.gd`, guide point 4), SKIP under the banner.
  2. The gear screen: “PRESS SWIFT IN YOUR WORDS.” (his word; on another page first, “PRESS GEAR AT THE TOP.”), its tile pointed at.
  3. “NOW PRESS YOUR PLAIN IRON GREATSWORD.”, the plain weapon in the bag pointed at.
  4. The game's own question (BURN IT, CANCEL): “IT COULD BECOME ONE OF THESE. WHICH ONE, AND HOW STRONG, IS ROLLED.”, the card's
     “It could become” lines marked by a pulsing bar at their left and pointed at; NEXT.
  5. “PRESS BURN IT TO BURN THE WORD ON, OR KEEP THE WORD FOR LATER.”, the arrow at BURN IT (its own pink kept); GOT IT.
  Steps 2 to 5 are in a box at the top of the game's half (STEP N OF 5), with SKIP. Everything pointing is the guide's own cyan.
- IT ENDS at step 5 whatever he does there: GOT IT, BURN IT, CANCEL, or the screen closed. BURN IT is never pressed for him. SKIP at
  any step ends it. Closed before step 5, it waits: the banner again in town, the steps again from wherever the screen is.
  With no spare word that will burn onto anything, its line says so and GOT IT ends it.
- ONCE A SAVE: `loot.gd burn_tut` ("" / "due" / "done"), saved as `burnTut`. Never for a test hero, the practice room or an endless
  level.
- THE CHECK: `--only=burntut` (`scripts/check_burn_tut.gd`), with `--fixed-fps 30 --phone=1266x585 --touch=1 --shots=<dir>`; it
  puts the switch on for itself and back. `--burnfilm=1` instead films the Warrior's walk through it (`<dir>/burn_tut.mp4`).
