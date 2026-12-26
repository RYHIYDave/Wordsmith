# Wind, fog and dark: two finished fights get theirs painted

Branch: `art/wind-and-fog` (new), from `feat/join-26-dec` e8e9063a27 (all finished fights are in it). Read HELPERS.md first (sections 11 "fire, water, fog",
8 "the signs of his blows", 7 "a boss's fight").

## Why

The owner about two films of the last evening: “The sheer over the screen is really bad.” and “Most of the wind and fog isn't great either”.
I went through all nineteen finished fights with these two sentences in hand. Seventeen hold. Two do not:

1. **The Carrion Queen's Eclipse** (`godot/scripts/act1/queen_marks.gd`, `class Dark`, `_dark()`): one dark sheet at 0.72 over the whole picture, the boss and
   the hero under it, and three soft white smears for the pools of light. Picture: `docs/audit/2026-12-26/briefs/wind_fog/now_queen.jpg` (below).
2. **The end boss's four clouds** (`godot/scripts/act3/ws_anew_base.gd`, `ws_anew_mats.gd`, `ws_anew_kit.gd`): the gale of FROSTBITE is smooth white smears, the steam of
   SCALD is cotton wool, the fumes of FUMES are a soft green blur, the rim of AVALANCHE is popcorn. Beside them everything else in that fight is crisp.
   Picture: `now_end_boss.jpg`.

Both fights have his yes. So NOTHING ELSE CHANGES: no time, no reach, no hit, no move, no sound, no figure. Only how these five things are painted.

## What it is to be

**The Eclipse: one must be able to say "she puts out the sun".** She spreads her wings, and behind her, over the mountains, a black disc slides before the sun: a thin
burning rim round a black round, crisp, in three or four tones. Sky, mountains, clouds and the far rock go into their night colours (a colder, darker set of tones with
clear steps, not a grey veil: dark at most as in the Stoker's hall). THE BOSS AND THE HERO STAY LIT: she by the burning rim behind her (a warm edge of light along her
wings and neck), he by his own cyan edge; what flies at him stays lit too. The three pools become what they are: the last sunlight falling through gaps in her flock, each a
clear patch on the rock with a stepped edge (three tones, the game's own size of dot, no blur), a slanting shaft above it as thin as the shafts in the jungle's hall, and
the shadows of birds crossing it. They open and close as today, at the same places. When the light comes back it comes from one side over the ledge, a clear edge that runs,
half a second.
Not over the whole picture, never a sheet over figures (rule 44 of the page: nothing is ever laid over the whole picture).

**The gale:** driven snow has a body: long flat ribbons with torn ends, each in three clear tones (white, pale blue, blue shade under it), with gaps between them through
which one sees the floor; they run outward along the ground and pile up in a crisp drift at the curb. The calm round him is as clear as today, its edge a low bank of snow.
**The steam:** few large billows, each with a lit top, a middle tone and a shade, clear stepped rims, blue on the cold side and warm where the beam of fire goes through; it is
thrown out by the beams, not a ball of cotton. Boss and shade stay visible over it.
**The fumes:** a heavy pool that creeps: a flat dark green body with a lighter rim, two or three folds, bubbles that rise and burst; low, never over the hero's chest.
**The avalanche:** the front is one breaking wave of snow with a lip and blocks of ice in it, behind it a smooth swept field with a few long furrows; no popcorn.

How others did it well: the mist of the wolf's new ice (`art/wolf-seen` b443c5d99, `godot/scripts/snow/wolf_mist.gd`), the snow of `art/snow-floor`'s place, the light shafts of
the jungle's hall (in your base), the portal's wheel. What fog may not be: HELPERS.md section 11.

## What I want to see

One page `docs/audit/2026-12-26/wind-and-fog/before_now.jpg`: left today, right new, at the phone's size and once twice as large: the Eclipse (three moments: the disc slides in;
the dark with a dive of her flock; the light comes back), the gale, the steam, the fumes, the avalanche. Then a film of 20 to 24 seconds, bare (`--barefilm=1`, `--bossclean=1`), real
fight with a hero who keeps moving: the Eclipse once whole, then the four of the end boss in turn, with their sounds. Count before you believe it: the picture's middle in the dark at
least 60 of 255 where the two fight; the boss's body at least 50 from the floor.
Cost: no more than today's (they are looked up once a frame today: `docs/audit/2026-12-26/great-join/HEAVY.md`); say the numbers.
Off with `--windanew=0`, on with the fights' own switches. Check: `check_queen*.gd` and the end boss's check once each, everything else is untouched.

Report, first line in capitals: "WIND AND FOG: PAINTED" (aim: before 07:00 Eastern). If the Eclipse is ready first, push it with a report of its own ("ECLIPSE: PAINTED").
