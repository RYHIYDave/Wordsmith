# WHAT EVERY ATTACK IS MADE OF

Made by `python3 tools/materials_table.py` from the game's own lists (`godot/assets/words/*.json`): change the script, not this page. **Pictures only: what a word or a meld does (its harm,
its reach, its times) stays exactly as it is.** How a material is made: `KIT.md`. Which are made: the rows of `godot/scripts/attack_materials.gd`.

- **31 words, 378 melds, twelve materials, twelve ways.** 197 melds are of two materials that meet (66 meetings, all there can be), 160 of one, 21 of none.
- **A material says what it is by its shape; the way says what is done with it.** A word gives its material, or its way, or both. Of one material and a word that is only a way, the meld is
  that material done that way (Sleet: ice, split).
- **Where two materials meet they make a third thing**, never one laid over the other. The blade's own edge stays cyan through all of it.
- The way is read out of what the meld says of itself, without the sentences that only say its two words over again; the script's `WAYS` are the words it looks for. A machine read them:
  before a meld is drawn, its line is held against its text.

- How many melds a meeting covers: 12: 1 meeting; 8: 4 meetings; 6: 4 meetings; 4: 12 meetings; 3: 6 meetings; 2: 24 meetings; 1: 15 meetings.

## Changed from the first proposal, because the lists say otherwise

- **Stilling is glass, not shadow**: it leaves a Time Bubble, a clear thing that stands still. So glass is what doubles (Mirroring, Twin) and what stops.
- **Volatile, Vast, Pulling, Splitting, Binding, Lasting, Fleeting and Finisher bring no material, only a way**: they say how, not what. So a Volatile Flame is fire that goes off.
- **Two ways more than proposed**: *goes off* (Volatile and all that bursts) and *narrower* (Precise, Culling: all of it on one point). *Quicker* and *hangs longer* are Fleeting and Lasting.
- **Surging is wind**, thrown out in a ring. **Plundering brings nothing** to a blow: gold falls after it; it and Finisher meld with nobody.

## 1. The words

| word | made of | what it does with it |
|---|---|---|
| Power | stone | broader |
| Poison | venom | as it is |
| Frost | ice | as it is |
| Flame | fire | as it is |
| Lightning | lightning | as it is |
| Swift | wind | quicker |
| Heavy | stone | held |
| Twin | glass | twice |
| Leech | blood | drawn in |
| Volatile | - | goes off |
| Precise | steel | narrower |
| Frenzied | wind | quicker |
| Guarding | light | held |
| Lasting | - | hangs longer |
| Fleeting | - | quicker |
| Vast | - | broader |
| Pulling | - | drawn in |
| Splitting | - | split |
| Hexing | shadow | held |
| Stilling | glass | held |
| Binding | - | held |
| Piercing | steel | longer |
| Bleeding | blood | held |
| Reaping | shadow | drawn in |
| Culling | shadow | narrower |
| Surging | wind | thrown out |
| Plundering | - | nothing in the blow |
| Mirroring | glass | twice |
| Smoking | smoke | held |
| Charging | wind | longer |
| Finisher | - | twice |

The ranked words (Flame II and the like) are their word, stronger: the same line, half as much again of it.

## 2. Where two materials meet

| the two | melds | what they make |
|---|---|---|
| shadow + wind | 12 | long black rags torn off along the blow |
| blood + wind | 8 | a long fine spray, drawn out by the blow |
| glass + wind | 8 | the gust stands still, a moment: dust hung in lines, then it goes |
| steel + wind | 8 | a cut of air: one hard, very thin line, and the dust parting a moment after |
| stone + wind | 8 | grit and small stones all driven one way, a long scrape in the floor |
| blood + shadow | 6 | blood that runs the wrong way: into the shadow, and is gone |
| glass + shadow | 6 | his shadow strikes with him, a blow behind |
| shadow + steel | 6 | a black needle with a bright edge: it is there only where it cuts |
| shadow + stone | 6 | slabs that go down, not up: the floor gives way into black |
| blood + glass | 4 | each drop has its double: two sprays, the second the first turned about |
| blood + steel | 4 | one thin cut and after it one clean spray along the blade |
| blood + stone | 4 | red in the cracks: the slab is flung and what is under it runs |
| fire + wind | 4 | fire driven flat: long, torn tongues lying along the way of the blow |
| glass + steel | 4 | one line, and the same line beside it |
| glass + stone | 4 | the slab stands still in the air, turned, before it comes down a second time |
| ice + wind | 4 | a flurry: small splinters all lying one way, driven past |
| light + wind | 4 | a gust that turns round him and keeps off |
| lightning + wind | 4 | a storm's gust: the fork lies flat along the blow, bits flung after it |
| smoke + wind | 4 | the smoke torn open along the blow and closing after it |
| steel + stone | 4 | one slab cut clean through, its cut faces bright |
| venom + wind | 4 | a spray: drops drawn out into dashes along the blow |
| fire + shadow | 3 | a black flame with a burning rim: it gives light only at its edge |
| ice + shadow | 3 | black ice: no light in it but one pale edge; frost creeps out of a shadow |
| light + shadow | 3 | a ring of light with the dark pressed against it from outside |
| lightning + shadow | 3 | a dark bolt with a lit rim: it is seen by what it leaves out |
| shadow + smoke | 3 | smoke that does not rise: it lies down and has eyes of nothing in it |
| shadow + venom | 3 | rot: dark, spreading from the edges in, threads that hang from nothing |
| blood + fire | 2 | blood that boils off: it leaves the blade red and is a dark crust before it falls |
| blood + ice | 2 | red ice: the drops freeze as they fly and lie as beads |
| blood + light | 2 | drops that come back to him and close into a ring |
| blood + lightning | 2 | a red fork, thin as a vein, that beats once and is gone |
| blood + smoke | 2 | a red mist that sinks |
| blood + venom | 2 | black blood: it falls in threads, thick, and the drops eat where they lie |
| fire + glass | 2 | flame behind a pane: the second blow is the same flame turned about, in one hard piece |
| fire + steel | 2 | white hot metal: a thin edge that throws sparks and goes through red to grey |
| fire + stone | 2 | molten rock: black slabs, their joints aglow |
| glass + ice | 2 | the same splinter twice, one clear, one mirrored; both break at once |
| glass + light | 2 | panes standing round him, each showing him |
| glass + lightning | 2 | the fork breaks at a pane and goes on from it another way |
| glass + smoke | 2 | the smoke keeps his shape after he has gone |
| glass + venom | 2 | drops that hang still, each with its double beside it |
| ice + steel | 2 | one long needle, clear as glass, that goes in and stays |
| ice + stone | 2 | the floor lifted by ice: slabs on edge with frost in their cracks |
| light + steel | 2 | a fence of bright points round him |
| light + stone | 2 | slabs that rise and stand round him as a wall |
| lightning + steel | 2 | a needle and a spark along it, from hilt to point and off the end |
| lightning + stone | 2 | the bolt goes into the ground: a black star burnt into cracked slabs |
| smoke + steel | 2 | the blade is only seen where it has cut the smoke open |
| smoke + stone | 2 | dust: a low rolling wave of it with stones tumbling in its front |
| steel + venom | 2 | a wet needle: one bright line, drops running off its point |
| stone + venom | 2 | the cracks fill with it: slabs that sink in green, bubbling at their joints |
| fire + ice | 1 | steam and wet stone: the splinters crack, white steam rolls off them, the floor is left dark and shining |
| fire + light | 1 | a clean, still flame round him: a hearth, no rents in it |
| fire + lightning | 1 | the fork burns on: its line stays as a thread of flame and sparks run along it |
| fire + smoke | 1 | dark torn banks of smoke whose gaps glow: no embers, no lumps |
| fire + venom | 1 | a green flame that creeps low along the floor, and bubbles |
| ice + light | 1 | a wall of clear ice round him that the light stands in |
| ice + lightning | 1 | a shard that rings and leaps on: the spark runs inside the ice, jumps from splinter to splinter |
| ice + smoke | 1 | freezing fog: low, heavy, it leaves rime where it has lain |
| ice + venom | 1 | sick ice: green in its heart, it weeps from its points and what drips eats the floor |
| light + lightning | 1 | a ring of short sparks standing round him, each to the next |
| light + smoke | 1 | a clear ring in the smoke, where he stands |
| light + venom | 1 | thorns with a wet point standing round him |
| lightning + smoke | 1 | a thunderhead: the smoke is dark, the bolt lights it from inside, twice |
| lightning + venom | 1 | the fork goes from drop to drop; each it touches spits |
| smoke + venom | 1 | a thin fog that lies along the floor, hardly green |

## 3. Of one material, or of none

| made of | melds |
|---|---|
| wind | 34 |
| shadow | 24 |
| none: the blade's own light, its two ways alone | 21 |
| glass | 15 |
| steel | 15 |
| stone | 15 |
| blood | 15 |
| light | 7 |
| venom | 7 |
| lightning | 7 |
| ice | 7 |
| smoke | 7 |
| fire | 7 |

## 4. What this table does not cover

- **A creature** (8): it raises somebody, or somebody rises, acts or stands in: a figure must be drawn, no material is one. Bloodharvest, Bogborn, Charnel, Cinderbrood, Delirium, Macabre, Stormwake, Wintergrave.
- **Something falls** (1): gold, an item, an orb of life: it lies on the floor when the blow is over, and the game draws it already. Bloodlance.
- **Worn** (14): it is on him between the blows (a shield, a pace, a cooldown): the blow itself shows only its two words. Aegis, Bulwark, Cinderward, Fortress, Haven, Parry, Phalanx, Redoubt, Shieldwall, Shroud, Stockade, Tailwind, Thornshield, Windward.
- **Only a number** (20): more harm to this one or that one, nothing that could be seen: such a meld looks like its two materials meeting and no more. Blackout, Blight, Censer, Dusk, Feeding Frenzy, Flue, Fumes, Gravewarden, Harvest, Jolt, Legion, Massacre, Momentum, Purge, Rasp, Rekindle, Scald, Torpor, Whisper, Whiteout.
- **No material** (21): two words that both say only how: the blade's own cyan sheet, done those two ways. Aftermath, Blastwave, Confluence, Dragnet, Eddy, Flechette, Hair Trigger, Hourglass, Implode, Maelstrom, Manacle, Rebound, Reel, Shellburst, Snag, Starburst, Timebomb, Tripwire, Web, Whipcrack, Whiplash.

Their line below still says what their blow is made of; only what is named here needs something drawn besides, or nothing.

## 5. Every meld

| meld | its words | made of | what it does with it | not covered |
|---|---|---|---|---|
| Adder | Charging, Poison | venom + wind | longer |  |
| Aegis | Guarding, Vast | light | held, broader | worn |
| Aftermath | Lasting, Vast | the blade | broader, hangs longer |  |
| Aftershock | Twin, Heavy | glass + stone | held |  |
| Amber | Stilling, Binding | glass | held |  |
| Ambuscade | Smoking, Charging | smoke + wind | longer |  |
| Ambush | Precise, Fleeting | steel | narrower, quicker |  |
| Anchor | Binding, Heavy | stone | held |  |
| Anvil | Heavy, Flame | fire + stone | held |  |
| Artery | Bleeding, Precise | blood + steel | narrower |  |
| Avalanche | Power, Frost | ice + stone | thrown out |  |
| Backwash | Pulling, Twin | glass | twice, drawn in |  |
| Barrage | Piercing, Frenzied | steel + wind | longer |  |
| Bastion | Surging, Guarding | light + wind | thrown out |  |
| Battering Ram | Piercing, Heavy | steel + stone | longer |  |
| Beckon | Pulling, Hexing | shadow | drawn in |  |
| Bedrock | Lasting, Heavy | stone | held, hangs longer |  |
| Berserk | Frenzied, Power | stone + wind | quicker |  |
| Billow | Smoking, Surging | smoke + wind | thrown out |  |
| Blackjack | Smoking, Power | smoke + stone | held |  |
| Blackout | Smoking, Frenzied | smoke + wind | held | only a number |
| Blastwave | Volatile, Vast | the blade | goes off, broader |  |
| Blight | Power, Poison | stone + venom | broader | only a number |
| Blink | Fleeting, Swift | wind | quicker |  |
| Blitz | Charging, Fleeting | wind | longer, quicker |  |
| Blizzard | Surging, Frost | ice + wind | thrown out |  |
| Bloat | Fleeting, Poison | venom | quicker |  |
| Bloodbloom | Leech, Volatile | blood | goes off |  |
| Bloodboil | Bleeding, Flame | blood + fire | chained on |  |
| Bloodburst | Bleeding, Volatile | blood | goes off |  |
| Bloodcharge | Charging, Leech | blood + wind | longer |  |
| Bloodcurse | Hexing, Leech | blood + shadow | drawn in |  |
| Bloodfeast | Bleeding, Leech | blood | drawn in |  |
| Bloodharvest | Bleeding, Reaping | blood + shadow | held | a creature |
| Bloodhex | Bleeding, Hexing | blood + shadow | held |  |
| Bloodlance | Piercing, Leech | blood + steel | longer | something falls |
| Bloodlust | Leech, Power | blood + stone | drawn in |  |
| Bloodprice | Culling, Leech | blood + shadow | drawn in |  |
| Bloodrage | Bleeding, Frenzied | blood + wind | chained on |  |
| Bloodtide | Leech, Vast | blood | drawn in, broader |  |
| Bloodwave | Bleeding, Surging | blood + wind | thrown out |  |
| Blur | Frenzied, Swift | wind | quicker |  |
| Bodkin | Piercing, Precise | steel | longer |  |
| Bogborn | Reaping, Poison | shadow + venom | chained on | a creature |
| Bramble | Bleeding, Vast | blood | chained on, broader |  |
| Brand | Precise, Flame | fire + steel | narrower |  |
| Breaker | Charging, Surging | wind | longer |  |
| Breakthrough | Piercing, Surging | steel + wind | thrown out |  |
| Briar | Bleeding, Binding | blood | held |  |
| Brimstone | Hexing, Flame | fire + shadow | chained on |  |
| Broadside | Charging, Vast | wind | longer, broader |  |
| Broadspear | Piercing, Vast | steel | longer, broader |  |
| Bullrush | Charging, Power | stone + wind | longer |  |
| Bullseye | Precise, Vast | steel | narrower, broader |  |
| Bulwark | Guarding, Power | light + stone | held | worn |
| Burden | Hexing, Heavy | shadow + stone | held |  |
| Butcher | Bleeding, Culling | blood + shadow | chained on |  |
| Canker | Lasting, Poison | venom | hangs longer |  |
| Cannonball | Charging, Volatile | wind | goes off |  |
| Carapace | Leech, Guarding | blood + light | held |  |
| Cataclysm | Vast, Power | stone | thrown out, broader |  |
| Cauterize | Leech, Flame | blood + fire | drawn in |  |
| Censer | Smoking, Reaping | shadow + smoke | held | only a number |
| Chain Reaction | Lightning, Volatile | lightning | goes off |  |
| Charge | Swift, Heavy | stone + wind | held |  |
| Charnel | Reaping, Power | shadow + stone | drawn in | a creature |
| Chokedamp | Smoking, Poison | smoke + venom | broader |  |
| Cinderbrood | Reaping, Flame | fire + shadow | chained on | a creature |
| Cinderhaze | Smoking, Flame | fire + smoke | goes off |  |
| Cinderward | Guarding, Flame | fire + light | held | worn |
| Clot | Bleeding, Stilling | blood + glass | held |  |
| Cluster | Twin, Volatile | glass | goes off |  |
| Cold Snap | Fleeting, Frost | ice | quicker |  |
| Coldblood | Leech, Frost | blood + ice | drawn in |  |
| Coldcut | Culling, Frost | ice + shadow | chained on |  |
| Comet | Charging, Flame | fire + wind | longer |  |
| Concussion | Volatile, Heavy | stone | goes off |  |
| Condemn | Culling, Hexing | shadow | chained on |  |
| Conduit | Leech, Lightning | blood + lightning | drawn in |  |
| Confluence | Pulling, Splitting | the blade | drawn in, split |  |
| Constellation | Splitting, Stilling | glass | held, split |  |
| Contagion | Lightning, Poison | lightning + venom | chained on |  |
| Coup | Culling, Swift | shadow + wind | chained on |  |
| Coven | Splitting, Hexing | shadow | split |  |
| Cremate | Culling, Flame | fire + shadow | chained on |  |
| Crescendo | Surging, Frenzied | wind | thrown out |  |
| Crusher | Culling, Heavy | shadow + stone | held |  |
| Dart | Piercing, Swift | steel + wind | longer |  |
| Daze | Fleeting, Heavy | stone | held, quicker |  |
| Deadeye | Reaping, Precise | shadow + steel | narrower |  |
| Deathblow | Piercing, Culling | shadow + steel | longer |  |
| Deathburst | Culling, Volatile | shadow | goes off |  |
| Deathknell | Culling, Surging | shadow + wind | thrown out |  |
| Deathwatch | Culling, Lasting | shadow | hangs longer |  |
| Decimate | Culling, Splitting | shadow | split |  |
| Delirium | Hexing, Frenzied | shadow + wind | held | a creature |
| Demolition | Power, Volatile | stone | goes off |  |
| Detonator | Volatile, Precise | steel | goes off |  |
| Doldrums | Stilling, Vast | glass | held, broader |  |
| Doom | Hexing, Power | shadow + stone | broader |  |
| Doubletap | Twin, Precise | glass + steel | narrower |  |
| Downdraft | Smoking, Pulling | smoke | drawn in |  |
| Dragnet | Binding, Vast | the blade | held, broader |  |
| Drift | Pulling, Frost | ice | drawn in |  |
| Duelist | Precise, Power | steel + stone | narrower |  |
| Dusk | Smoking, Stilling | glass + smoke | held | only a number |
| Earthquake | Vast, Heavy | stone | held, broader |  |
| Eddy | Pulling, Lasting | the blade | drawn in, hangs longer |  |
| Embers | Splitting, Flame | fire | split |  |
| Eruption | Power, Flame | fire + stone | goes off |  |
| Eternity | Stilling, Lasting | glass | held, hangs longer |  |
| Evil Eye | Hexing, Precise | shadow + steel | narrower |  |
| Fangs | Bleeding, Twin | blood + glass | twice |  |
| Feeding Frenzy | Leech, Frenzied | blood + wind | drawn in | only a number |
| Fervor | Frenzied, Flame | fire + wind | quicker |  |
| Fetch | Reaping, Fleeting | shadow | hangs longer, quicker |  |
| Fetters | Binding, Twin | glass | held |  |
| Fever | Frenzied, Poison | venom + wind | chained on |  |
| Final Hour | Culling, Stilling | glass + shadow | held |  |
| Firetrap | Binding, Flame | fire | held |  |
| Firewalk | Swift, Flame | fire + wind | goes off |  |
| Firewhirl | Pulling, Flame | fire | drawn in |  |
| Fishhook | Bleeding, Pulling | blood | drawn in |  |
| Flash Freeze | Twin, Frost | glass + ice | held |  |
| Flashfire | Fleeting, Flame | fire | quicker |  |
| Flashpowder | Smoking, Volatile | smoke | goes off |  |
| Flechette | Splitting, Fleeting | the blade | split, quicker |  |
| Flicker | Piercing, Fleeting | steel | twice, quicker |  |
| Floe | Charging, Frost | ice + wind | longer |  |
| Flue | Smoking, Piercing | smoke + steel | held | only a number |
| Flurry | Twin, Swift | glass + wind | hangs longer |  |
| Fogbound | Smoking, Binding | smoke | held |  |
| Forking | Twin, Lightning | glass + lightning | chained on |  |
| Fortress | Guarding, Heavy | light + stone | held | worn |
| Fractal | Splitting, Lightning | lightning | split |  |
| Frostbite | Frost, Poison | ice + venom | chained on |  |
| Frostlock | Stilling, Frost | glass + ice | held |  |
| Fulgurite | Heavy, Lightning | lightning + stone | held |  |
| Fumes | Flame, Poison | fire + venom | as it is | only a number |
| Fury | Frenzied, Lasting | wind | broader, hangs longer |  |
| Fuse | Piercing, Volatile | steel | longer, goes off |  |
| Gaff | Piercing, Pulling | steel | longer, drawn in |  |
| Gale | Vast, Swift | wind | broader |  |
| Gallop | Charging, Swift | wind | longer |  |
| Gallows | Culling, Pulling | shadow | drawn in |  |
| Galvanic | Bleeding, Lightning | blood + lightning | chained on |  |
| Gangrene | Bleeding, Poison | blood + venom | goes off |  |
| Garrote | Smoking, Culling | shadow + smoke | narrower |  |
| Ghoul | Reaping, Leech | blood + shadow | drawn in |  |
| Glacier | Vast, Frost | ice | broader |  |
| Glide | Swift, Frost | ice + wind | quicker |  |
| Gore | Bleeding, Power | blood + stone | thrown out |  |
| Gravebind | Reaping, Binding | shadow | held |  |
| Gravewarden | Reaping, Guarding | light + shadow | drawn in | only a number |
| Gravewell | Reaping, Pulling | shadow | drawn in |  |
| Gravity | Pulling, Heavy | stone | held, drawn in |  |
| Grudge | Hexing, Lasting | shadow | hangs longer |  |
| Guillotine | Culling, Power | shadow + stone | thrown out |  |
| Gullet | Pulling, Leech | blood | drawn in |  |
| Hailstorm | Frost, Lightning | ice + lightning | chained on |  |
| Hair Trigger | Volatile, Fleeting | the blade | goes off, quicker |  |
| Hamstring | Charging, Bleeding | blood + wind | longer |  |
| Harpoon | Pulling, Precise | steel | drawn in |  |
| Harrow | Piercing, Bleeding | blood + steel | longer |  |
| Harvest | Reaping, Culling | shadow | drawn in | only a number |
| Haul | Charging, Pulling | wind | drawn in |  |
| Haunting | Reaping, Hexing | shadow | chained on |  |
| Haven | Pulling, Guarding | light | drawn in | worn |
| Haymaker | Fleeting, Power | stone | quicker |  |
| Haze | Smoking, Lasting | smoke | chained on, hangs longer |  |
| Headlong | Charging, Culling | shadow + wind | longer |  |
| Heartbeat | Surging, Leech | blood + wind | thrown out |  |
| Hemlock | Guarding, Poison | light + venom | held |  |
| Hemorrhage | Bleeding, Lasting | blood | hangs longer |  |
| Hexblast | Hexing, Volatile | shadow | goes off |  |
| Hexwave | Surging, Hexing | shadow + wind | thrown out |  |
| Hoarfrost | Hexing, Frost | ice + shadow | held |  |
| Horizon | Pulling, Stilling | glass | drawn in |  |
| Hornet | Swift, Poison | venom + wind | hangs longer |  |
| Hounding | Charging, Hexing | shadow + wind | longer |  |
| Hourglass | Lasting, Fleeting | the blade | hangs longer, quicker |  |
| Hydra | Splitting, Twin | glass | split |  |
| Icebound | Binding, Frost | ice | held |  |
| Icebreaker | Heavy, Frost | ice + stone | held |  |
| Icelance | Piercing, Frost | ice + steel | longer |  |
| Impaler | Piercing, Power | steel + stone | longer |  |
| Implode | Pulling, Volatile | the blade | goes off, drawn in |  |
| Inexorable | Charging, Stilling | glass + wind | longer |  |
| Inferno | Vast, Flame | fire | broader |  |
| Jinx | Hexing, Lightning | lightning + shadow | chained on |  |
| Jolt | Fleeting, Lightning | lightning | quicker | only a number |
| Juggernaut | Frenzied, Heavy | stone + wind | quicker |  |
| Lacerate | Bleeding, Swift | blood + wind | chained on |  |
| Lamprey | Twin, Leech | blood + glass | twice |  |
| Lancer | Charging, Precise | steel + wind | longer |  |
| Lancet | Leech, Precise | blood + steel | drawn in |  |
| Lasso | Binding, Swift | wind | hangs longer, held |  |
| Last Rites | Culling, Guarding | light + shadow | held |  |
| Legion | Reaping, Vast | shadow | broader | only a number |
| Lens | Surging, Precise | steel + wind | thrown out |  |
| Lifeline | Leech, Fleeting | blood | drawn in, quicker |  |
| Limbo | Reaping, Stilling | glass + shadow | broader |  |
| Lodestone | Pulling, Lightning | lightning | drawn in |  |
| Longspear | Piercing, Lasting | steel | longer, hangs longer |  |
| Lull | Surging, Stilling | glass + wind | thrown out |  |
| Macabre | Reaping, Frenzied | shadow + wind | drawn in | a creature |
| Maelstrom | Pulling, Vast | the blade | drawn in, broader |  |
| Manacle | Binding, Lasting | the blade | hangs longer, held |  |
| Mangle | Bleeding, Heavy | blood + stone | held |  |
| Marrow | Leech, Heavy | blood + stone | held |  |
| Massacre | Culling, Frenzied | shadow + wind | narrower | only a number |
| Mauler | Binding, Frenzied | wind | held |  |
| Maw | Pulling, Power | stone | drawn in |  |
| Mayhem | Volatile, Frenzied | wind | goes off |  |
| Mercy | Culling, Precise | shadow + steel | narrower |  |
| Miasma | Vast, Poison | venom | broader |  |
| Minefield | Volatile, Guarding | light | goes off |  |
| Mirage | Smoking, Twin | glass + smoke | twice |  |
| Mire | Heavy, Poison | stone + venom | held |  |
| Momentum | Lasting, Power | stone | hangs longer | only a number |
| Needle | Precise, Poison | steel + venom | narrower |  |
| Nightshade | Culling, Poison | shadow + venom | quicker |  |
| Noose | Culling, Binding | shadow | held |  |
| Nova | Surging, Flame | fire + wind | thrown out |  |
| Omen | Hexing, Fleeting | shadow | quicker |  |
| Onrush | Swift, Power | stone + wind | quicker |  |
| Onslaught | Twin, Power | glass + stone | twice |  |
| Onward | Charging, Lasting | wind | longer, hangs longer |  |
| Outrider | Charging, Splitting | wind | longer, split |  |
| Overcharge | Frenzied, Lightning | lightning + wind | chained on |  |
| Overload | Surging, Volatile | wind | goes off |  |
| Pall | Hexing, Vast | shadow | broader |  |
| Papercut | Bleeding, Fleeting | blood | quicker |  |
| Parry | Guarding, Fleeting | light | held, quicker | worn |
| Permafrost | Lasting, Frost | ice | hangs longer |  |
| Pestilence | Surging, Poison | venom + wind | thrown out |  |
| Phalanx | Splitting, Guarding | light | split | worn |
| Pin | Binding, Precise | steel | held |  |
| Pincer | Charging, Twin | glass + wind | longer |  |
| Pinpoint | Splitting, Precise | steel | split |  |
| Pitchfork | Piercing, Twin | glass + steel | longer |  |
| Plague | Hexing, Poison | shadow + venom | chained on |  |
| Plume | Smoking, Splitting | smoke | split |  |
| Poltergeist | Reaping, Splitting | shadow | split |  |
| Powderkeg | Flame, Volatile | fire | goes off |  |
| Pressure Point | Precise, Heavy | steel + stone | held |  |
| Purge | Culling, Vast | shadow | broader | only a number |
| Quickdraw | Precise, Swift | steel + wind | narrower |  |
| Quickening | Stilling, Frenzied | glass + wind | held |  |
| Quickfuse | Volatile, Swift | wind | goes off |  |
| Quicksilver | Swift, Lightning | lightning + wind | quicker |  |
| Quietus | Culling, Fleeting | shadow | narrower, quicker |  |
| Rampage | Frenzied, Vast | wind | broader |  |
| Rampart | Charging, Guarding | light + wind | longer |  |
| Rapier | Precise, Frenzied | steel + wind | narrower |  |
| Rasp | Smoking, Bleeding | blood + smoke | held | only a number |
| Rebound | Splitting, Lasting | the blade | split, hangs longer |  |
| Redoubt | Twin, Guarding | glass + light | held | worn |
| Reel | Pulling, Binding | the blade | drawn in, held |  |
| Refrain | Hexing, Twin | glass + shadow | twice |  |
| Rekindle | Twin, Flame | fire + glass | twice | only a number |
| Resonance | Surging, Lasting | wind | thrown out, hangs longer |  |
| Respite | Stilling, Guarding | glass + light | held |  |
| Revenants | Reaping, Twin | glass + shadow | twice |  |
| Reverb | Twin, Lasting | glass | hangs longer |  |
| Rewind | Stilling, Twin | glass | hangs longer |  |
| Ricochet | Surging, Splitting | wind | thrown out, split |  |
| Ridedown | Charging, Reaping | shadow + wind | longer |  |
| Rime Ward | Guarding, Frost | ice + light | quicker |  |
| Rimeblood | Bleeding, Frost | blood + ice | held |  |
| Rimefog | Smoking, Frost | ice + smoke | held |  |
| Riot | Splitting, Frenzied | wind | split |  |
| Riposte | Precise, Guarding | light + steel | held |  |
| Ripple | Twin, Vast | glass | twice, broader |  |
| Riptide | Pulling, Swift | wind | drawn in |  |
| Rubble | Splitting, Heavy | stone | split |  |
| Runthrough | Charging, Piercing | steel + wind | longer |  |
| Rupture | Poison, Volatile | venom | chained on, goes off |  |
| Rush | Surging, Swift | wind | thrown out |  |
| Sanctuary | Guarding, Lasting | light | hangs longer |  |
| Sap | Stilling, Leech | blood + glass | drawn in |  |
| Scald | Flame, Frost | fire + ice | as it is | only a number |
| Scatter | Splitting, Swift | wind | split |  |
| Scissors | Culling, Twin | glass + shadow | broader |  |
| Second Wind | Leech, Swift | blood + wind | drawn in |  |
| Seeker | Precise, Lightning | lightning + steel | narrower |  |
| Seismic | Surging, Heavy | stone + wind | thrown out |  |
| Shackle | Binding, Power | stone | held |  |
| Shatter | Frost, Volatile | ice | goes off |  |
| Shellburst | Splitting, Volatile | the blade | split, goes off |  |
| Shieldwall | Frenzied, Guarding | light + wind | held | worn |
| Shiver | Precise, Frost | ice + steel | narrower |  |
| Shroud | Smoking, Guarding | light + smoke | held | worn |
| Siphon | Leech, Poison | blood + venom | drawn in |  |
| Skewer | Piercing, Binding | steel | hangs longer, held |  |
| Sleet | Splitting, Frost | ice | split |  |
| Slipstream | Smoking, Swift | smoke + wind | quicker |  |
| Slow Burn | Stilling, Flame | fire + glass | hangs longer |  |
| Slow Fuse | Stilling, Volatile | glass | goes off |  |
| Smite | Culling, Lightning | lightning + shadow | chained on |  |
| Smogbank | Smoking, Vast | smoke | broader |  |
| Smokestack | Smoking, Heavy | smoke + stone | thrown out |  |
| Smother | Smoking, Leech | blood + smoke | drawn in |  |
| Smoulder | Lasting, Flame | fire | hangs longer |  |
| Snag | Binding, Fleeting | the blade | held, quicker |  |
| Soulburst | Reaping, Volatile | shadow | goes off |  |
| Soulstorm | Reaping, Surging | shadow + wind | thrown out |  |
| Spark | Surging, Fleeting | wind | thrown out, quicker |  |
| Spearwall | Piercing, Guarding | light + steel | longer |  |
| Splinter | Splitting, Power | stone | split |  |
| Spore | Splitting, Poison | venom | split |  |
| Spree | Frenzied, Fleeting | wind | quicker |  |
| Staccato | Twin, Fleeting | glass | twice, quicker |  |
| Stagnation | Stilling, Poison | glass + venom | held |  |
| Stampede | Charging, Frenzied | wind | longer |  |
| Standstill | Stilling, Heavy | glass + stone | held |  |
| Starburst | Splitting, Vast | the blade | split, broader |  |
| Stasis | Stilling, Power | glass + stone | held |  |
| Static | Guarding, Lightning | light + lightning | held |  |
| Stillpoint | Stilling, Precise | glass + steel | narrower |  |
| Stinger | Piercing, Poison | steel + venom | hangs longer |  |
| Stockade | Binding, Guarding | light | held | worn |
| Stormfront | Vast, Lightning | lightning | broader |  |
| Stormglass | Stilling, Lightning | glass + lightning | held |  |
| Stormlance | Piercing, Lightning | lightning + steel | longer |  |
| Stormwake | Reaping, Lightning | lightning + shadow | chained on | a creature |
| Strangler | Binding, Poison | venom | held |  |
| Stutter | Stilling, Fleeting | glass | held, quicker |  |
| Sump | Pulling, Poison | venom | drawn in |  |
| Sunder | Heavy, Power | stone | held |  |
| Sundial | Piercing, Stilling | glass + steel | longer |  |
| Sunspear | Piercing, Flame | fire + steel | longer |  |
| Swarm | Splitting, Leech | blood | split |  |
| Tackle | Charging, Binding | wind | longer, held |  |
| Tailwind | Lasting, Swift | wind | quicker, hangs longer | worn |
| Talisman | Hexing, Guarding | light + shadow | held |  |
| Tangle | Surging, Binding | wind | thrown out, held |  |
| Tempest | Lasting, Lightning | lightning | hangs longer |  |
| Tempo | Twin, Frenzied | glass + wind | thrown out |  |
| Tether | Binding, Lightning | lightning | held |  |
| Thornshield | Bleeding, Guarding | blood + light | held | worn |
| Thornspray | Bleeding, Splitting | blood | split |  |
| Thrall | Binding, Leech | blood | drawn in, held |  |
| Thunder | Power, Lightning | lightning + stone | chained on |  |
| Thunderclap | Surging, Lightning | lightning + wind | thrown out |  |
| Thunderhead | Smoking, Lightning | lightning + smoke | chained on |  |
| Thunderstride | Charging, Lightning | lightning + wind | longer |  |
| Timebomb | Volatile, Lasting | the blade | goes off, hangs longer |  |
| Timeslip | Stilling, Swift | glass + wind | broader |  |
| Tombstone | Reaping, Heavy | shadow + stone | held |  |
| Torpor | Hexing, Stilling | glass + shadow | held | only a number |
| Trample | Charging, Heavy | stone + wind | longer |  |
| Transfusion | Leech, Lasting | blood | drawn in, hangs longer |  |
| Tremor | Surging, Twin | glass + wind | thrown out |  |
| Trident | Piercing, Splitting | steel | split |  |
| Tripwire | Binding, Volatile | the blade | goes off, held |  |
| Tsunami | Surging, Vast | wind | thrown out, broader |  |
| Undertow | Surging, Pulling | wind | thrown out, drawn in |  |
| Undying | Reaping, Lasting | shadow | hangs longer |  |
| Upheaval | Surging, Power | stone + wind | thrown out |  |
| Veilshot | Smoking, Precise | smoke + steel | narrower |  |
| Vendetta | Precise, Lasting | steel | narrower, hangs longer |  |
| Viper | Twin, Poison | glass + venom | quicker |  |
| Web | Splitting, Binding | the blade | held, split |  |
| Whipcrack | Fleeting, Vast | the blade | quicker, broader |  |
| Whiplash | Pulling, Fleeting | the blade | drawn in, quicker |  |
| Whirlpool | Pulling, Frenzied | wind | drawn in |  |
| Whisper | Hexing, Swift | shadow + wind | held | only a number |
| Whiteout | Frenzied, Frost | ice + wind | quicker | only a number |
| Wildfire | Flame, Lightning | fire + lightning | chained on |  |
| Windward | Guarding, Swift | light + wind | held | worn |
| Wintergrave | Reaping, Frost | ice + shadow | chained on | a creature |
| Wisp | Smoking, Fleeting | smoke | quicker |  |
| Witchknot | Hexing, Binding | shadow | held |  |
| Witchpin | Piercing, Hexing | shadow + steel | longer |  |
| Witchsmoke | Smoking, Hexing | shadow + smoke | held |  |
| Wraithspear | Piercing, Reaping | shadow + steel | longer |  |
| Wraithstep | Reaping, Swift | shadow + wind | quicker |  |

## Sent back once and made again (24 Dec 2026)

- **Shadow** is ONE long torn rag along the blade's way: thin, long holes in it, frayed on its outer side in threads that run the way it runs (never teeth), a cold violet edge toward the light, gone in 0.25 s.
- **Smoke** is flat torn banks, one veil over the other, two greys and one lit rim. What burns in it is seen only through the gaps between the veils (tone 8: nothing in plain smoke). With poison: a fog that lies.
- **Lightning + stone** is the floor's own stone, white at the break; the lightning is in the joints for the first two pictures of the plate and in the thin bolt that goes on to the next; nothing yellow is left.
- **Wind and light** along a blade are open strokes drawn from inside outward, bare air between: a whole turn never closes to a ring. Light + steel (Spearwall) the same.
- **Fire + stone**: only its dust is new (flat, not yellow heads).
- **Doom's thorns** (the V-shaped sticks over a cursed head, one to a stack: the meld's look of before the kit) are not drawn while the kit is on.
