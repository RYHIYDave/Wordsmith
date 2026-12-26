# The Last Mooring: the sounds it has not got

**As it is now (26 Dec, midday):** 123 files `moor_*` are in the game: his arrival, his fight and his end with the anchor (the table below), the four that live there, the way.
What stands in this file under "stands in now" is what was heard before them. NOTHING OF THE WAY OR OF THE FOUR IS A STAND-IN ANY MORE.

No air that goes round for ever is asked for any more: the sea's single waves and the quiet between them do it.

What is heard, how long, how deep, how it should feel; and what stands in for it in the films. The times are the game's own.
The stand-ins are files made for other things: none of them is right, some are near.

## His arrival, his fight and his end, with the anchor (26 Dec, midday)

What was here before (two masts, the furrow, the dark, the pull into the sea) is out of the game, and its files with it. Each thing has one file now, all of them in the game, none of them listened to by
anybody yet; at which second of each what happens stands in docs/audit/2026-12-26/sounds/moor_air/HOW.md and moor_anchor/HOW.md. Asked for in godot/scripts/shore/anchor_fight.gd HEARD.

| what happens | file | when it is asked for |
|---|---|---|
| three hauls on the chain, each harder | `moor_heave_1` to `_3` | 0.16, 0.64 and 1.19 s into it |
| the anchor comes out of the sand; what runs off it | `moor_torn_out` | 0.12 s before it moves |
| it is home, in his palm and on his shoulder | `moor_air_caught` | 0.05 s before |
| let out of his fists | `moor_air_out` | as the move begins |
| once round his head; once round him | `moor_air_round`; `moor_air_spin` | 0.4 s before it passes the hero, a little higher from turn to turn |
| up from behind and over, in the smash and at the end of his turns | `moor_air_over` | 0.5 s before it strikes |
| buried to the crown at the end of his turns; torn out again in two heaves | `moor_anchor_land` (2 dB up) with `moor_torn_out` (3 dB down) under it; `moor_heave_2`, `_3` | at the blow; 0.94 and 1.26 s after it |
| it comes down; the plain blow | `moor_anchor_land`; `moor_chop` | at the blow |
| through a rib of the hull; the rib falls | `moor_anchor_rib`; `moor_mast_fall` | at once |
| jerked out of the sand | `moor_air_jerk` | as it lets go |
| dizzy | `moor_reels` | as he stops |
| his end: the anchor falls, the chain lies down, down on one knee, the iron springs off his mouth, one breath, he goes over | `moor_slips`, `moor_runs_out`, `moor_body` (softly), `moor_muzzle`, `moor_last_breath`, `moor_body` | at each |

## The place

| what | how long | how it should feel | stands in now |
|---|---|---|---|
| The sea's last wave on the sand, and back: it comes about every 9 s | 4 to 5 s, three of them | far, slow, tired; never a holiday beach | `eyf_wavelow`, seldom |
| Air for the place: wind in torn rigging, a rope knocking on wood, now and then a hull that settles | round, 30 s | nobody has been here for years | nothing |
| The hero's step on wet sand | 0.2 s, four of them | soft, wet, no grit | `step_earth` |
| The lightning far off | silent, on purpose | | |

## The four new monsters, as they now fight (godot/scripts/shorefolk/)

The moment is counted from the beginning of the move, at 30 pictures a second; every sound is asked for at that moment and nowhere else. "At most" = how often a pack may ask for it.

### Sand eel (small; five at once is usual)
| piece | moment | how long | how it should feel | at most | stands in now |
|---|---|---|---|---|---|
| runs under the sand | while it runs | 0.8 s, may go round | something fast just under the skin of the shore; wet grit parting | one for the pack | nothing |
| stops, the sand sinks in | bite, 0.0 s | 0.5 s | sand running down a hole; this is the warning, it must be heard | every 0.12 s | `step_gravel`, then `bog_step` at 0.23 |
| shoots up | bite, 0.57 s | 0.25 s | wet, tearing upward | 0.12 | `leech_aggro` |
| the bite | bite, 0.80 s | 0.15 s | a snap of thin teeth, wet | 0.05 | `eyf_bite` |
| falls over, burrows | 0.3 s after it lets go | 0.6 s | a wet slap, then sand closing | - | `step_water` |
| struck | | 0.2 s | rubbery | 0.7 | `leech_hurt` |
| dies: stiff as a mast, and over | 0 and 0.6 s | 0.9 s | one hiss, a breath, a slap on wet sand | - | `leech_death`, `slam` very soft |

### Wreck gull (small; four to six at once)
| piece | moment | how long | how it should feel | at most | stands in now |
|---|---|---|---|---|---|
| goes up | as he comes | 0.4 s, three of them | big ragged wings, a rope end dragging | 0.12 | `cq_birdup` |
| hangs and screams: its turn | stoop, 0.0 s | 0.5 s, three of them | hoarse, a rope round its throat; the warning | 0.12 | `cq_birdcry` |
| falls | stoop, 0.43 s | 0.35 s | air only, rising | 0.12 | `cq_birddive` |
| the beak | stoop, 0.80 s | 0.15 s | bone on mail; beside him: a stab in sand | 0.12 | `atkVulture`, `step_gravel` |
| struck in the air, tumbles | at the blow | 0.5 s | the scream breaks off, wings beating wrong | 0.12 | `vulture_hurt` |
| comes down | 0.5 s later | 0.2 s | a soft heavy thing on sand | - | `step_earth` |
| dies | | 0.5 s | feathers, no scream | 0.12 | `vulture_death` |

### Figurehead (medium; two or three)
| piece | moment | how long | how it should feel | at most | stands in now |
|---|---|---|---|---|---|
| digs its claws in | each heave, 0.37 s | 0.2 s | oak nails in wet sand | 0.12 | `step_gravel` |
| hauls itself and the beam | each heave, 0.44 s | 0.5 s | a heavy timber dragged, a bit of chain behind it, one creak | 0.4 | `stag_creak` |
| draws back, its mane on end | lunge, 0.0 s | 0.6 s | wood bent as far as it goes; the warning | 0.2 | `stag_creak` |
| leaps | lunge, 0.67 s | 0.3 s | a roar out of a hollow log | 0.12 | `stag_roar` |
| lands, jaws shut | lunge, 0.90 s | 0.6 s | two planks slammed together, the ground under them | 0.12 | `slam`, `chief_wood_breaks` |
| the beam comes round behind it | lunge, 1.07 s; alone 0.60 s | 0.5 s | a low heavy swing, chain in it | 0.12 | `chained_swing` |
| the beam hits him | when it does | 0.3 s | a yard across the shins | 0.12 | `slam` |
| struck | | 0.15 s, three of them | a blade in oak; never flesh | 0.15 | `chained_chip` |
| dies: splits, its head comes off and rolls | 0 and 0.57 s | 0.9 s and 0.4 s | along the grain, then one hollow knock | - | `chief_wood_breaks`, `break_wood`, `eyf_timber` |

### Hulkback (large; one)
| piece | moment | how long | how it should feel | at most | stands in now |
|---|---|---|---|---|---|
| wakes: eyes in the dark of the hull | rising, 0.0 s | 0.7 s | one long creak where nothing should creak | - | `stag_creak` |
| its six feet, one by one | rising, 0.47, 0.70, 0.90, 1.07, 1.20, 1.30 s | 0.2 s each, six unlike | a point driven into sand by great weight, each a little quicker | 0.05 | `slam`, soft |
| the ship comes off the sand | rising, 1.27 s | 1.4 s | the great one: timber that has lain for years, sand pouring off it | - | `eyf_timber` |
| claws up, it threatens | rising, 1.9 s | 0.7 s | deep, wet, out of a cellar | - | `colossus_growl` |
| walks | each half of 1.2 s | 0.4 s | three points in sand, a whole house creaking on top | - | `step_wood`, `stag_creak` |
| the lamp swings | while it walks | 0.3 s, soft | an iron ring on its hook | 0.6 | nothing |
| the slim claw | 0.63 s | 0.25 s | quick, dry, shell on mail | 0.12 | `scraper_claw` |
| the sweep: wound up, goes round | 0.0 and 0.77 s | 0.6 s and 0.5 s | a boom going over | 0.12 | `chained_wind`, `chained_swing` |
| the slam: lifted, falls, down | 0.0, 1.0 and 1.13 s | 0.8, 0.2 and 0.9 s | a creak upward, air, then the ground itself; wet | 0.12 | `stag_creak`, `swing`, `chief_slam`+`slam` |
| shuts itself in | 0.0 and 0.53 s | 0.5 s and 0.5 s | legs folding, then a door as heavy as a gate | - | `stag_creak`, `eyf_timber`+`slam` |
| struck on the cabin | each blow | 0.15 s, three of them | a hollow house; higher the nearer it is to breaking | 0.08 | `chained_chip`, `break_wood` |
| broken open | 0.1 s | 0.8 s | planks and a cry under them | - | `chief_wood_breaks`, `colossus_growl` |
| dies: its legs give way one by one | 0.47, 0.67, 0.83, 1.0, 1.13, 1.23 s | 0.2 s each | joints, not shots | 0.02 | `break_bone` |
| the ship comes down | 1.37 s | 1.6 s | timber, a pane of glass, sand | - | `chief_slam`, `chief_wood_breaks` |
| the lamp goes out, last | 2.93 s | 0.3 s | small: a wick drawing its breath | - | `fire_pop`, soft |

## The way to him, room by room (godot/scripts/shore/shore_way.gd)

| what happens | when | how long | how it should feel | at most | stands in now |
|---|---|---|---|---|---|
| THE CHAIN JERKS: somebody far off has pulled at the other end | as he first comes near it, then every 24 s, near the hall every 11 s | 0.7 s, three of them | iron coming tight a long way off, louder each time he hears it; the sound the whole way hangs on | one at a time | `chained_taut` |
| the wave of it runs past his feet | 0.5 to 1.2 s after | 0.5 s | heavy links lifted and dropped on wet sand, one after another | with it | `chained_sweep` |
| the ship's boat turned over | 0.0 s after his blow | 0.9 s | a hull that has lain there for years rocks, goes over, a dull wooden slap | once | `eyf_timber` |
| THE TIDE COMES over the sandbank | the chest there opened | 2.2 s | broad, low, no splash: water that takes its time and is already behind him | once | `wave` |
| stands and drags at him | after it | 8 s, round | knee-deep, sucking, two eels in it | once | nothing |
| goes | after that | 3.0 s | drawn back over sand, thinner and thinner | once | nothing |
| his step in it | each step | 0.25 s, four of them | shins against water | as he walks | `step_water` |
| the hull groans, she is about to roll | 1.05 s before the casks | 1.0 s, three of them | the whole ship leaning; the warning, it must be heard over a fight | every 8 to 10.5 s | `stag_creak` |
| the lamp on its chain swings over | with it | 0.4 s, soft | a ring on a hook | - | nothing |
| THE CASKS go across | 1.05 s | 1.45 s, round | full barrels on old planks; it goes from one side to the other | two at once | nothing of its own |
| a cask against her side | 2.5 s | 0.4 s, three of them | staves, a hoop | two at once | `slam` |
| THE CAPSTAN goes round by itself, the stern door goes up on its chain | the lever drawn | 1.6 s | pawls knocking, slower and slower, a wet gate behind it | once | `stag_creak`, `eyf_timber` |
| the boards before the captain's cabin | at his blow | 0.5 s | three nailed planks, one after another | once | `chief_wood_breaks` |
| THE HEADS TURN: the wreckers' row of figureheads looks after him | whenever he has looked away | 0.35 s, very soft, four of them | wood turning in a dry socket, behind his back; he should not be sure he heard it | 0.8 s | nothing (on purpose, till it is the right one) |
| one of them is alive | he is within 3 tiles | 0.6 s | the others were quiet; this one is not | 0.2 | `break_wood` |
| the signal fire | near it | round, 12 s | a big fire of wet wood in wind | - | the prison's fires |
| THE CHAIN SHUTS HIS HALL behind him | he is well inside | 0.8 s | the same iron as the jerk, now right behind him, and no end to it | once | `chained_taut`, `chained_sweep` |
| falls slack | the sea has him | 1.2 s | link on link into sand, then nothing | once | `chained_sweep` |
| rats out of the wrecks | a crowd comes | 0.8 s, three of them | very many small claws on wood, then on sand | one a surge | the crowd's own |
