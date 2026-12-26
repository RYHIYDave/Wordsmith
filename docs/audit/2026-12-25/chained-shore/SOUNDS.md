# The Last Mooring: the sounds it has not got

**As it is now (26 Dec):** the 61 files `moor_*` are in the game and asked for at the moments below, his arrival, his fight, his end, the four, the way. What stands in this file under "stands in now" is what was
heard before them. STILL A STAND-IN, with its seconds:

| what | seconds | heard now |
|---|---|---|
| the sand sinks in where an eel will come up (the warning, the most needed of these) | 0.5 | `step_gravel` |
| a gull goes up to stoop | 0.4 | `cq_birdup` |
| a figurehead draws back before it leaps | 0.6 | `stag_creak` |
| the wreck wakes, before its first foot | 0.7 | `stag_creak` |
| the ship comes off the sand | 1.4 | `eyf_timber` |
| the wreck, up, threatens | 0.7 | `colossus_growl` |
| its slim claw | 0.25 | `scraper_claw` |
| the wave that runs along the chain, sand falling off the links | 0.5 | `chained_sweep` |
| the ship's boat goes over | 0.9 | `eyf_timber` |
| her hold groans as the lamp swings out | 1.0 | `stag_creak` |
| casks roll across the deck; a cask strikes a man | 1.45; 0.4 | `stag_creak`, `slam` |
| the capstan goes round | 1.6 | `stag_creak` |
| the tide comes over the bank | 2.2 | `moor_wave`, one of the sea's |

No air that goes round for ever is asked for any more: the sea's single waves and the quiet between them do it.

What is heard, how long, how deep, how it should feel; and what stands in for it in the films. The times are the game's own.
The stand-ins are files made for other things: none of them is right, some are near.

## His arrival (8 s)

| what happens | how long | how deep | how it should feel | stands in now |
|---|---|---|---|---|
| Two old ship's masts bend as he hauls on them: three jerks, at 0.98, 1.24 and 1.5 s, each a longer groan | 0.9 s in all, one sound | low, 100 to 400 Hz, no squeak | wet wood under far too much weight; one wants to step back | `stag_creak_a`, `stag_creak_b` |
| Both masts break at once, and the hull over him goes with them | 0.5 s | a hard crack on top of a low blow | a tree trunk snapped over a knee, twice, a hair apart | `chief_wood_breaks` |
| The masts come down on wet sand, planks after them | 1.2 s | the blow under 150 Hz, the planks above it, short | heavy and dull: sand swallows it, nothing rings | `chief_tree_lands`, `eyf_timber` |
| The great chain comes tight at his neck, just after "FREE..." | 0.6 s | low iron, one note, no jingle | the answer to his word: no | `chained_taut` |

## The fight

| what happens | how long | how deep | how it should feel | stands in now |
|---|---|---|---|---|
| The anchor gives half a tile: its arm ploughs through wet sand | 0.7 s | very low, a wet suck at its end | a boot pulled out of mud, a hundred times as big | nothing of its own |
| He tears the anchor out: the sand holds it, holds it, lets go; water runs into the hole after it | 1.6 s, the letting go at 0.9 | deep, the suck loudest, then trickling | the shore gives up something it had for a hundred years | `chained_post` |
| The anchor swung round over his head | 0.8 s a round | a broad low whoosh, iron in it | one hears how much it weighs before it lands | `chained_whirl` |
| The anchor comes down flat on wet sand | 0.6 s | under 120 Hz, then spray | a slap and a thump in one; no stone in it | `chained_stone` |
| The anchor dragged over sand behind him | 1.5 s, may go round | low, grainy, wet | a boat hauled up a beach | nothing of its own |
| A mast stump or a rib of a hull splinters, in three steps | 0.5 s each, the last 0.9 | wood, dry inside, wet outside | the last one with pieces that fall on sand | `chained_chip` and the column's own |
| The driftwood fires blown out by his roar, all four | 0.7 s | a hiss, soft | the light goes, and one hears the sea | the prison's fires |

## His end (13 s)

| what happens | how long | how deep | how it should feel | stands in now |
|---|---|---|---|---|
| The anchor goes into the deep | 1.4 s | a deep swallow, little spray | the sea takes it at once and closes | `colossus_water_slam` |
| His chain runs out after it over the edge, link by link, faster and faster, till it is all gone | 2.4 s | iron on iron, low, the beats running together | the most important one: one hears before he does what it means | `chained_sweep` |
| It takes him: three jerks 0.5 s apart, he digs his nails into the sand | 1.6 s, one sound | low iron, sand torn | each one stronger; a breath of quiet before the last | `chained_taut` |
| He goes under, a wave closes over him | 2.5 s | broad and low, then drawing back over sand | not a splash of victory: a door shut | `endless_splash` |
| One last bubble comes up, stands, breaks | 1.2 s, the break at the end | small, round | alone, in the quiet | nothing |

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
