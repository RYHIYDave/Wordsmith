# New sound batch: the list (part 1), 12 Dec 2026

His words, 12 Dec 2026: “I need sounds for anything that needs new sounds”. Read from the code of the Godot game (main, and the
class words on build/class-words). WIRE = a recorded file already exists and is never played there: no sound to make.
NEW = a sound to make. Lengths are for the generator. Real where the world is, retro where the game speaks.

## MUST HAVE (a player does or sees it often)

1. WIRE `level_up`: loot.gd gain_xp (the "Level N!" line) plays `levelup`, which has no file, so every level up is SILENT
   (ad_revive.gd plays the right name, `level_up`). A one-word fix.
2. WIRE `crit`: the hero's critical hits, hero.gd _strike (`hit`/`power` today); crit_1/2 (approved 6 Nov) are never played.
3. WIRE `death`: the hero falls, hero.gd _fall: only his voice's death cry today; death_1/2 (“the hero falls”) never played.
4. WIRE footsteps by ground: hero.gd walking plays `step_stone` on every floor. step_wood, step_earth, step_gravel,
   step_water, step_carpet and bog_step exist, unplayed. FLOOR 10's WALKWAYS: `step_wood` on the boards (act1/f10_walkways.gd
   decks), `bog_step` in the bog, `step_water` in shallows; the others by floor as the README's fourth batch says.
5. WIRE the eight melds' sounds: meld_siphon, meld_cauterize, meld_forking, meld_shiver, meld_sunder, meld_sunder_hit,
   meld_fervor, meld_fervor_flare, meld_rimeward, meld_implode. melds.gd and monster.gd send every `meld8` event; nothing
   plays (README twelfth batch has the table, loudness and rate caps).
6. WIRE `word_vast`: Vast's splash, hero.gd hit_monster (the VAST behind block): silent.
7. NEW `roll_tumble`: the plain roll on a swipe, every class, roll.gd _begin: the old dodge whoosh (`dodge`) today. “A body
   tumbling across a stone floor: quick cloth rustle, a shoulder thump, a leather scuff, 0.4 s.”
8. NEW `lunge_charge`: CHARGING in front (the Brawler's word), class_words.gd begin: `dodge` today. “Heavy boots pounding two
   quick strides with a burst of rushing air, 0.45 s.”
9. NEW `momentum_on`: CHARGING behind, Momentum, class_words.gd used: silent. “A short rising whoosh over a single heavy
   heartbeat thump, 0.5 s.”
10. NEW `stagger_hit`: Momentum's Stagger spent on a monster, class_words.gd struck (monster.gd stagger_from): silent. “A dull
    heavy body thud with armor and gear rattling as it reels, 0.4 s.”
11. NEW `smoke_puff`: SMOKING in front, a monster smoked, class_words.gd struck: silent. “A soft puff of thick smoke from a small
    bellows, airy hiss, 0.5 s.”
12. NEW `smoke_cloud`: SMOKING behind, the Smoke Cloud, class_words.gd wake: silent. “A smoke bomb: a muffled pop, then billowing
    hiss of smoke spreading out, 1.2 s.”
13. NEW `smoke_miss`: a smoked monster's blow misses him, hero.gd _hurt_by: `swing` at 0.35 today. “A blade swishing through
    thick smoke and hitting nothing, airy hiss, 0.35 s.”
14. NEW `hex_on`: HEXING lands its curse (the Warlock's word; the city's word for all), hero.gd hexOn, meldscity_rules.gd:
    silent (six signs come down in the picture). “Six quick dark chimes tumbling down in a falling run under a low whisper, 0.8 s.”
15. NEW `hex_flare`: a hexed monster struck, its sigil flaring, hero.gd hexFlare: silent. “A dry ashy crackle with a short low
    bell tone, 0.4 s.”

## THE REST

### The newest work
16. NEW `blinded`: SMOKING on a monster blinds him (dark vignette), class_words.gd on_blow: silent. “A sharp cough-hiss of smoke
    in the face, a muffled ringing in the ears fading out, 0.8 s.”
17. NEW `foe_lunge`: a monster with CHARGING lunges at him, class_words.gd monster_lunge: silent. “Heavy feet scrabbling forward
    on stone with a rush of air, 0.4 s.”
18. NEW `hexed`: a monster's HEXING curses him, hero.gd heroHexed: silent. “A low ominous drone swelling under whispering, 0.9 s.”
19. NEW `word_gift`: “The X's word is yours: Y.” (class_words.gd settle): silent (the wordsmith's gift plays `rare`). Retro: “A
    bright rising three-note chime with a page flutter, 1.2 s.”
20. NEW `hero_unlock`: a hero bought, and each hero brought back by RESTORE, class_cards.gd _on_bought: `rare` (the loot drop)
    today. Retro: “A heavy lock clicking open, then a short bright rising fanfare sting, 1.5 s.”
21. NEW `store_fail`: RESTORE with nothing to bring back, the store unreachable, a purchase let go, shop.gd _restored/let_go:
    silent. Retro: “A soft low two-note downward blip, 0.4 s.”
22. NEW `revive_rise`: the ad revive, up again, ad_revive.gd _burst: `nova` + `level_up` today. “A deep inward whoosh, one
    heartbeat, then a bright shimmering burst thrown outward, 1.6 s.”
23. NEW `ward_tick`: the revive shield's wards going out one by one, ad_revive.gd _process: silent. “A small glassy tick of a
    ward fading, 0.2 s.” (and its end: the last tick louder)
24. NEW `revive_offer`: “Watch an ad to get back up?” coming up, ad_revive.gd: silent. Retro: “A low hopeful two-note chime,
    0.8 s.”
25. NEW `tut_step`: the burn lesson's steps 2 to 5 coming up, burn_tut.gd (via inventory.gd): silent (the screen's own taps
    are heard). Retro: “A soft bright tick-chime, 0.3 s.”
26. NEW `choir_rise`: the Cantor's choir rises, boss_shapes.gd _cn_rise: `boss_roar` + `echo` today. “Four voices of a dark
    choir swelling into one sustained minor chord, echoing in a stone canyon, 2.5 s.”
27. NEW `choir_copy`: two copies torn out of the song, boss_shapes.gd _cn_copies: `echo` today. “A choral gasp torn short with a
    ghostly whoosh, 0.8 s.”
28. NEW `choir_silent`: a singer struck down, boss_shapes.gd _cn_step: `echo` today. “A single sung note choking off and dying
    away, 0.9 s.”
29. NEW `golem_hammer`: the Quarry Golem's hammer comes down, act1/qgolem.gd acting (qgolem:hammer, its hit): silent (only
    `atkStone` as the act begins). “Two stone fists slamming the ground, a crack of splitting rock, 0.7 s.”
30. NEW `golem_boulder`: its boulder roll, act1/qgolem.gd (qgolem:boulder): silent but for `atkStone` at the start. “A boulder
    wrenched out of rock, then rumbling and bouncing as it rolls over stone, 2.5 s.”
31. WIRE `troll_aggro` (or NEW `troll_bellow`): the Brute's bull rush, monster.gd _start (charge): `boss_roar` at -8 today.
    New if wanted: “A big troll bellowing as it starts to charge, 1.2 s.”
    (The Cave Bat, redrawn: its bite `atkBat` and its voices are there; nothing missing. The Brute's rampage: `atkTroll`, `slam`.)

### Bosses: their own files unplayed, or the common roar in their place
32. WIRE `stag_roar`: the Hollow Stag's bellow, his charge's hit and his close, act1/stag.gd: `boss_roar` today.
33. WIRE `chained_roar` + NEW `chain_snap`: the Chained One tears a chain loose, tears free of the ball, chained.gd: `boss_roar`.
    “A heavy iron chain snapping and its links clattering on stone, 1.0 s.”
34. WIRE `stoker_roar`/`_hurt`/`_death`: made, never heard (he is an elite and those wait on a boss: monster.gd BOSS_VOICE).
35. The voiceless bosses on the common roar (`boss_roar`): the Headsman's vault (headsman.gd), the Fleshmancer's raise
    (fleshmancer.gd), the Physician (act2/physician.gd), the Cantor. By design today; new roars only if he wants them.

### The whole game
36. NEW `patient_rise` and `patient_scream`: floor 14's patients, act2/patient.gd (patient:rise, patient:scream): the only
    common monster with no sound at all. “Bedsprings creaking and a body sitting up stiffly, 1.0 s.” / “A hoarse scream
    muffled through cloth, rolling out, 1.2 s.”
37. NEW `talent_take`: a talent taken, inventory.gd _tal_press (the skill trees): `equip` (an armour clunk) today. “A stone pressed into
    a socket with a bright rune chime, 0.5 s.”
38. WIRE `page_turn`: the inventory's tabs: `click` today (the README's sixth batch made it for the Lexicon's tabs).
39. Unplayed, nothing to wire to in Godot (left as they are): `familiar`, `familiarShot` (no familiar in Godot), `break_bone`
    (only barrels and urns break), `owl_hoot`/`owl_ruffle` (no owl in the Godot town), the old floor scene sounds `f1_` to `f15_`
    of scenes not made in Godot, and the Colossus parts the README says are no longer played. `mortar`: the Tinkerer's
    Contraption could take it (check what it plays). The Rime Shade's blow: monster.gd ATK names `rshade`, which has no file
    (silent by design, README).
