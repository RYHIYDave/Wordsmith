# Launch audit, 13 Dec 2026: SOUND AND MUSIC

His words, 13 Dec 2026: “Weak things, missing assets, missing items, missing sounds, missing music, bad mechanics, bad
animations, inconsistent framerates. What else would make for a bad launch?” and “I know we're missing some music”.

This part covers the Godot game (godot/, base origin/main 88f6d436) with tonight's 53 class melds (build/class-melds) treated as
in the game. Nothing in the game was changed. Every number below was measured or counted on this branch; the commands are in
part 5. The data files beside this report are in `docs/audit/2026-12-13/sound-music/`.

Grades: BLOCKER (a store would reject it, or it crashes, loses a save, stops progress, or looks broken to every player in the
first hour) / BAD (most players would notice and think less of the game) / WEAK (below the game's own best; some would notice) /
POLISH. Fix size: S under an hour, M a few hours, L a day or more. Needs: Build, Art, Sound, Words, his decision, him.

---

## 1. THE TEN WORST

| # | What is wrong | Grade | Fix | Needs |
|---|---|---|---|---|
| 1 | **Floors 16 to 20 (the High City) play no music at all, and no place sounds either.** Five whole floors, their bosses, and every endless level that lands on them, are silent but for blows and footsteps. (Known that the music is missing; measured: nothing plays.) | BAD | L | Sound (10 pieces of music), his decision |
| 2 | **Most of what the heroes and the town's people "say" is silent.** 1,216 of the 1,276 recorded line files are 0.05 s of pure silence, empty since they were added on 21 Nov 2026: the voice tool makes every batch after its first silent (6.2; mended in a few lines, a 10 to 15 minute run). The text slip comes up, no voice. The Brawler and all four town people (armourer, mystic, wordsmith, stranger) have no line that makes a sound; the others have 8 to 16 lines of 200 or more. | BAD | S | Build (mend the tool, run it once), his decision (made voices or real ones) |
| 3 | **The Shaft's Rim, endless mode's town, has no music.** The only sound there is a brazier's pop when he stands beside one. The endless mode's big opening splash ("ENDLESS falls onto the top of the shaft with its whole weight") is silent too. | BAD | M | Sound (1 piece of music, a few effects), Build (wire) |
| 4 | **A crowded fight clips and cuts its own sounds off.** Filmed with the game's own mix: on floor 2 a crowd woken round the hero started 41 sounds in one second on 12 players and hit full scale 471 times in 27 s; on floor 12 the rats, 52 in one second and 1,105 clipped samples (774 in one second). The web game, which the port copies, had three guards the Godot port dropped: a limiter on everything (src/engine/audio.ts 144), a 40 ms gap before the same sound again (MIN_REPEAT_MS) and new sounds refused, not old ones cut, past 16 at once (MAX_VOICES); and every take played 4% higher or lower at random (PITCH_SPREAD). Godot has no bus effect at all, cuts the oldest of 12, and plays every take at one pitch. MENDED on fix/crowd-sound for tonight (the limiter, the 40 ms gap and the lines' own players live; the pitch spread behind a switch): floor 12's crowd 597 → 0 clipped samples, floor 2's 2,160 → 0 (docs/mockups/crowd_sound on that branch). | BAD | S | Build (done) |
| 5 | **Where the sounds and the songs came from, and the right to sell them in a game, is not written down.** The 11 songs and the title theme were made by him in Suno; the 28 newest sounds and every real voice by ElevenLabs; the first twelve batches (about 950 files) say only "the same chain as the combat sounds". No plan, licence or terms are recorded anywhere in the repo. | BAD (a takedown risk after launch) | S | him (say which Suno and ElevenLabs plans they were made on), Sound (write it down) |
| 6 | **No boss has music of its own, and nothing marks the big moments.** Every boss fight plays its floor's ordinary fight loop; a boss's fall, the hero's death, the last floor beaten and endless opening have no sting or change of music. | WEAK | L | his decision, Sound |
| 7 | **Hundreds of melds make no sound of their own.** The rules of the 302 designed melds, the city's, the High City's, the redone ones and the floor 1 to 10 ones (9 files, about 7,000 lines) have not one sound call; only the 8 melds of the twelfth batch, the reaping creatures and 22 of tonight's 53 class melds sound, and every class meld sound is borrowed from another thing. | WEAK | L | Sound, Build |
| 8 | **The title theme is still the stand-in.** It went in on 6 Nov 2026 as "a stand-in until he picks the final take" (his “Throw it in for now”); no later word replaces it, and it is also the Twisted Wordsmith's fight music. | WEAK | S to L | his decision |
| 9 | **Some monsters attack in silence or with the wrong sound; most bosses share one roar.** Measured, each kind woken beside the hero (6.1): the Silent Order (floors 17, 19, 20) and Hush (floor 20) have no attack sound at all; the Warden and the Mini Fleshmancer strike with the skeletons' bone rattle (`atkBones`); the Mute Hound, Dredger, Night Carter, Silent Scribe, Orderly, Hushed Reaper and Masked Dancer have only the plain `swing`/`hit`/`whirl`. Seven bosses wake and die to the common `boss_roar` (the Warden, the Headsman, the Cantor, the Physician, the Prince, the Queen, the King), and the Unfinished and the Carrion Queen mix it with their own. | WEAK | M | Sound, Build |
| 10 | **Two floors' walking music loops very short.** Floor 13's walk goes round every 40 s and floor 12's every 46 s (the others 49 to 80 s); his words of 14 Nov 2026: “there is a lot of repetition in the audio”. The heroes' rare hurt lines have only two takes each and come back every 25 s or so in a long fight. | WEAK | M | Sound |

Outside my area, tripped over (one line each): `godot/scripts/class_words.gd` has no Momentum stagger any more, so the README's
"`stagger_hit` wired" is stale (Build, docs); the Swamp Colossus has 18 recorded sounds never played (Build, if he is to be in
the game).

---

## 2. EVERY FINDING

### 2.1 Music: what plays where

Measured in the game (`--only=auditsound --part=places`, each place entered and the music player read: data
`places.txt`) and from `godot/scripts/music.gd`, `godot/assets/music/music.json` and `godot/scripts/main.gd` `_music_place`.

| Place or moment | What plays | File | Verdict |
|---|---|---|---|
| Start screen, and the hero cards on it | the title theme, at 0.8 | music_title.ogg | its own (a stand-in, finding M3) |
| The prison town | the town's walk | music_town_walk_long.ogg | own |
| Floors 1 to 10 | each its walk, its fight on top in a fight | music_fN_walk_long.ogg, music_fN_fight_long.ogg | own |
| The Vellum camp (the city town, floors 11 to 15) | the Vellum song | music_vellum_walk.ogg | own |
| Floors 11 to 15 | each its walk and fight | music_fN_walk.ogg, music_fN_fight.ogg | own |
| **Floors 16 to 20** | **nothing** (measured: walk none, fight none, on each of the five) | none | **missing** (M1) |
| **The Shaft's Rim (endless town)** | **nothing** (measured) | none | **missing** (M2) |
| Endless levels | the music of the floor the level is made from | as the floor | own; silent when the level is a floor 16 to 20 |
| The strongholds and their waves | the floor's fight | as the floor | shared with the floor |
| Every boss fight (Warden to the King) | the floor's own fight loop | as the floor | borrowed: no boss music (M4) |
| The Twisted Wordsmith (the bottom of the shaft) | the title theme, at the level music's 0.6 | music_title.ogg | borrowed, his choice of 14 Nov 2026 (“i want to use the main theme for the fight with the twisted wordsmith”) |
| A boss's fall | his death roar; the fight loop fades out 4 s after the last enemy | — | no sting (M4) |
| The hero's death, YOU DIED / YOU FELL | his cry and `death`; the music goes on as it was | — | no sting (M4) |
| Level up | `level_up` (an effect) | — | no music needed |
| The shop, the hero cards bought in game | whatever the place plays | — | fine |
| The endless opening splash ("ENDLESS", "THE WAY GOES ON") | nothing, music or effect (`endless_splash.gd` declares `sfx` and never uses it) | — | **silent** (S9) |
| An ending after floor 20 | there is none: endless opens | — | (not mine) |

| # | Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| M1 | Floors 16 to 20 have no music: `music.json` has places town, f1 to f15, final, vellum; `level_music` with a place not in the table stops all music (music.gd 75 to 86). | places.txt: floor16 to floor20 "walk none fight none" | BAD | L | Sound, his decision |
| M2 | The Shaft's Rim has no music: `_music_place` gives "f0" for "rim" (main.gd `_music_place`, `depth_of("rim")` is 0), not in the table. | places.txt: rim "walk none fight none" | BAD | M | Sound, Build (one line in `_music_place`) |
| M3 | The title theme is the stand-in of 6 Nov 2026 (assets/sound/README.md line 21: "a stand-in until he picks the final take"). | no later record of a final take in the READMEs | WEAK | S (keep) to L | his decision |
| M4 | No boss music, no stings for a boss's fall, the hero's death, or endless opening. `music.gd` knows only walk, fight, title and `final`. | music.gd, music.json | WEAK | L | his decision, Sound |
| M5 | Floor 13's walk loop is 40.1 s, floor 12's 45.6 s; the rest 49 to 80 s (music_tracks.tsv). | music_tracks.tsv | WEAK | M | Sound |
| M6 | Floor 3's walk is 6 dB louder just after its loop point than just before it (-26.6 dB then -20.3 dB, 0.25 s each side); floor 2's and floor 8's walks jump 3 to 3.6 dB. May be the music itself (its main part coming back), but it is heard every time round. | music_tracks.tsv `lvl_before_db`, `lvl_after_db` | POLISH | S | Sound (listen) |
| M7 | Silence at the head of floor 5's walk 0.79 s, floor 14's 0.40 s, floors 8 and 9's 0.17 s. Each walk is faded up over 0.6 s, so it is heard late, not cut. | music_tracks.tsv `head_silence_s` | POLISH | S | Sound |

#### The music still to make, piece by piece

Lengths to match the others: the floors' walk files are 48 to 139 s (median 93 s), their loops 40 to 80 s (median 58 s); the
fight files 39 to 75 s (median 53 s), each from its start; the towns' songs 121 s and 153 s with 65 s and 70 s loops. Each walk
opens with its song's intro (his words, 22 Nov 2026: “I want the intros in there when you load into a level”).

| Piece | For | Length to match |
|---|---|---|
| 1 to 5 | Walk, floors 16, 17, 18, 19, 20 (the Swan Gardens, the masked ball, the Queen's hall, the King's armoury floor, the Hush's last floor) | about 90 s each, the loop about 60 s |
| 6 to 10 | Fight, floors 16 to 20 | about 50 to 60 s each, a loop from its start, a first big hit early (its "fight in at") |
| 11 | The Shaft's Rim, endless town | about 120 to 150 s, the loop about 65 to 70 s, as the town and the Vellum song |
| 12 (his decision) | A boss theme, or one per act | about 60 to 75 s loop |
| 13 (his decision) | Stings: a boss falls, the hero dies, endless opens | 3 to 8 s each |
| 14 (his decision) | The final title theme, if the stand-in is to be replaced | as now, 162 s with a 68 s loop |
| (optional) | Floors 12 and 13's walks made longer | to about 60 s loops |

### 2.2 Sounds asked for and the files on disk

Counted by `tools/audit/sound-music/` (every literal sound name in the game's 327 scripts that are not checks or films, every
name the code builds: a family + `_aggro`/`_hurt`/`_death`, a boss + `_roar`/`_hurt`/`_death`, a hero + his cries, `meld_` + a
meld, `amb_fN`, `colossus_` + a beat), against the 455 names (1,063 files) in `godot/assets/sound`.

**Asked for, no file (silent):**

| # | Sound | Where | What is silent | Grade | Fix | Needs |
|---|---|---|---|---|---|---|
| A1 | `quake` | act1/foreman.gd 363, the Quarry Foreman's "prise" | the ground's shudder under his slab; only `hit` plays | WEAK | S | Sound (or Build: an existing rumble, `f1_stone`) |
| A2 | `rshade` (as an attack) | monster.gd ATK `"rshade": "rshade"` | nothing today: the Rime Shade attacks only by its breath (act3/rshade.gd, `frost`), never by `_blow`; silent by design (docs/sound/new_batch_list.md 39) | POLISH | S | Build (tidy) |

No other name the game plays is missing a file: `sfx.play` with an unknown name does nothing and says nothing (sfx.gd `play`:
`if takes.is_empty(): return`), so a typo would be silent; none was found.

**Files never played** (53 names, 106 files, 3.98 MB in the app; list in `files_never_played.txt`):

| Group | Names | Why (docs/sound/new_batch_list.md 39 and the READMEs) |
|---|---|---|
| The old floor scenes | `f1_candles`, `f1_rats`, `f2_bell`, `f2_gibbet`, `f2_ravens`, `f3_ball`, `f3_bars`, `f4_bones`, `f4_wall`, `f5_rift`, `f5_roof`, `f11_pigeons`, `f12_surge`, `f13_whirl`, `f14_screen`, `f15_chandelier`, `singing_stones`, `skylight`, `trophy_hang`, `cage_down` | scenes of the web game not made in Godot |
| The Swamp Colossus's parts | 18 `colossus_*` (bile_pool, bile_splash, boil, death_burst/melt/seize/sink, eye_slam, gaze_beam/charge, glow, grip, lunge, pillar_kindle, retch, rise, slime, smash) | "no longer played" (his set moves are whole files) |
| No thing in Godot to play them | `familiar`, `familiarShot`, `owl_hoot`, `owl_ruffle`, `break_bone`, `mortar` | no familiar, no owl, only barrels and urns break; `mortar` could be the Tinkerer's Contraption's |
| Voices with no monster | `flesh_aggro/_hurt/_death`, `palimpsest_roar/_hurt/_death` | the Fleshmancer's minions use the common sounds; the Palimpsest has no BOSS_VOICE |
| Places not on | `amb_camp`, `amb_hall` | the castle hall is off; the camp has the breeze |
| Made 12 Dec, nothing to play it | `stagger_hit` | README line 640 says it is wired in class_words.gd; it is not (no Momentum stagger there now). Tonight's Trample class meld plays it. |

Also never played: the 88 old retro boss line files in `godot/assets/voices/*.ogg` (0.65 MB): every kind in them has its real
voice in `voices/real`, which `monsters.gd voices()` lays over them; 28 of them are 0.05 s of silence anyway.

| # | Finding | Grade | Fix | Needs |
|---|---|---|---|---|
| A3 | 3.98 MB of sound files and 0.65 MB of voices go into the app and are never played (above). | POLISH | S | Build (leave out of the export) |

**Played, but a stand-in or shared where the thing deserves its own:**

| # | What | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| A4 | The skeletons' `atkBones` is the attack sound of every kind not in monster.gd ATK that strikes by the plain blow (`_blow`): measured, the Warden and the Mini Fleshmancer (6.1). Kinds with scripts of their own play what the script asks (often only `swing`/`hit`), and the Silent Order and Hush nothing. | monster.gd 1081 `ATK.get(kind, "atkBones")`; 6.1 | WEAK | M | Sound, Build |
| A5 | `boss_roar` is the roar (wake, death, big moves) of every boss without a voice of his own: measured, the Warden, the Headsman, the Cantor, the Physician, the Prince, the Queen and the King wake and die to it, and the Unfinished and the Carrion Queen mix it with their own (6.1); by the code also the Fleshmancer, the Troll Chieftain, the Mist Wolf and the Twisted Wordsmith. By design in 2026 Nov ("the common roar", new_batch_list.md 35). | runs: 2.4 | WEAK | M | Sound, his decision |
| A6 | Every gear drop is silent and every gear pick-up is the same `pickup` (or `equip`), whatever its rarity; only a unique plays `rare`. | loot.gd 1296, 1803, 1808 | WEAK | S | Sound, Build |
| A7 | The class melds' sounds are all borrowed (`smoke_puff`, `explode`, `thunder`, `frost`, `chain_snap` ...; class_melds_rules.gd `sound()`: "A sound already in the game"). | build/class-melds | WEAK | M | Sound |
| A8 | Footsteps by ground stop at floor 18: town, camp, the Rim, floors 1 to 5, 11 to 15, 19 and 20 are all `step_stone` (hero.gd STEP_GROUND), the city's fields and sewers (floors 12, 13) included. | hero.gd 911 | POLISH | S | Build |

### 2.3 Every event that should sound: which are silent

From the code (each event's handler read for a sound call) and the runs of 2.4. "Silent" means no sound call on that path.

| # | Event | What plays | Grade | Fix | Needs |
|---|---|---|---|---|---|
| S1 | The heroes' kill lines, arrival lines, cave-in lines; the town people's lines | the slip shows; the voice file is silence for 1,216 of 1,276 (2.6) | BAD | M | Sound |
| S2 | Floors 5, 9, 11, 12, 13, 15 and 16 to 20, and the final arena: no place sounds now and then | sfx.gd AMBIENT_FLOORS has only floors 1, 2, 3, 4, 6, 7, 8, 10, 14 (his rule: no constant sound but the music) | WEAK (16 to 20: part of 1) | M | Sound |
| S3 | A meld's own twist (its extra blast, chain, cloud) for the 302 + city + High City + redone + floor 1 to 10 melds | 0 sound calls in melds46_rules.gd (925 lines), melds52.gd (463), melds52_rules.gd (1,468), meldscity_rules.gd (1,115), meldscity2_rules.gd (866), meldshigh_rules.gd (478), meldsredo_rules.gd (682), meldsredo2.gd (414), meldsredo3.gd (418); the hero's move still makes its own sound | WEAK | L | Sound, Build |
| S4 | 31 of tonight's 53 class melds have no sound call near them in class_melds_rules.gd (the nearest meld named above each `sound()`; list in `class_melds_sounds.txt`). Many are steady effects (more Might in the smoke), which need none. | build/class-melds | POLISH | M | Sound |
| S5 | A monster staggered (Smash, Heavy's cracks, 40 meld calls of `stagger_from`) | monster.gd `stagger_from`: no sound | POLISH | S | Build (`stagger_hit` exists) |
| S6 | The inventory screen's own presses: a slot picked, yes and no, close, an attribute point, a talent undone, the Lexicon | inventory.gd `_press` plays only `page_turn` and `talent_take`; sounds come only where gear, gold or a word changes hands (loot.gd) | WEAK | S | Build |
| S7 | "Your bag is full" | loot.gd 1810: a message, no sound | POLISH | S | Build |
| S8 | The app's opening splash and the rune bag | splash.gd, rune_bag.gd: no sound calls | POLISH | S | Sound, his decision |
| S9 | The endless opening splash: the shaft's storeys waking with a flash and a kick, ENDLESS falling | endless_splash.gd 55 `var sfx`, never used | BAD (part of 3) | S | Sound, Build |
| S10 | Monsters' footsteps | none anywhere (no `step` sound in monster.gd) | POLISH | M | his decision |

Checked and sounding (2.4 and the code): each hero's attack shouts, grunts, rare lines and death cry (all six heroes have their
7 cries, 2 takes each); his hits, crits, the hero's fall; footsteps; the roll; level up; gold, words, potions, orbs, gear taken;
the vendors' buy and the stranger's coin; doors, gates, sealed doors; traps (darts, plate, spikes); barrels and urns breaking,
chests; waypoints and portals; the burn and the furnace's crank; quest pieces (quest610, quest1115, quest1620 each 7 or 8 sound
calls); the town people at work (anvil, crystal, rune writing, coin); the title's and pause panel's clicks; the ad revive's three;
the hero bought and the store's blip; the bench.

### 2.4 Every kind of monster and boss: what it really plays

Measured in the game: see the second pass, 6.1 (every kind of floors 1 to 20 woken beside the hero, struck and killed).

### 2.5 Quality of every file

All 2,622 audio files measured (`every_audio_file.tsv`; summary `summary.txt`): length, whole RMS, the level of only their
sounding parts ("active", above -50 dBFS), peak, samples at full scale, silence before the first sound, the last 20 ms.

| Group | Files | Format | Active level (median, range) | Notes |
|---|---|---|---|---|
| Effects, assets/sound | 1,063 | MP3, 48 kHz, mono, all | -18.2 dB (-34.1 to -11.7) | on the -18 dB aim; every name has 2 or more takes |
| Music | 33 | Ogg Vorbis, 48 kHz, stereo | -21.4 dB (-23.1 to -18.4) | no clipping; peaks -4.6 to -10.3 dB |
| Boss lines, real voices | 126 | Ogg, 44.1 kHz, mono | -18.6 dB (-23.9 to -14.7) | none beyond 6 dB of the rest |
| The Twisted Wordsmith's lines | 36 | Ogg, 44.1 kHz, mono | -18.6 dB | one take 6 dB quiet (`avalanche_2`) |
| Hero lines | 1,252 | Ogg, 24 kHz, mono | the 60 with sound: -18.1 to -25.3 dB | **1,192 are silence** |
| Town lines | 24 | Ogg, 24 kHz, mono | — | **all 24 are silence** |
| Old boss lines (unused) | 88 | Ogg, 24 kHz, mono | -22.1 dB | 28 are silence |

| # | Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| Q1 | 1,216 voice files are 0.05 s of digital silence (3,455 bytes each, every sample 0): Brawler 206 of 206, Warrior 210 of 222, Mage 201 of 214, Ranger 195 of 206, Tinkerer 192 of 200, Warlock 188 of 204, the town's 24 of 24. The lines with sound are the same few for all (“End of the line.”, “Done and dusted.”, “Tapped out.”, “Too late.”, “Silence suits you.”, “Back where you belong.”, “Case closed.”, “Not a word.”, “Mark my words.”) and a handful of each class's own. They have been empty since the day they were added: the only commit ever to touch them, 381ff59b8 of 21 Nov 2026, put them in at 3,455 bytes (the dispatcher's check on GitHub), though the README (godot/README.md 1067) says they are heard. Why: second pass, 6.2. | every_audio_file.tsv; `hero_lines_voiced.txt` | BAD | S | Build (a two-line mend to the voice tool, then one 10 to 15 minute run: 6.2), or his decision on real voices |
| Q2 | Hero lines that do sound are not level: the Warrior's and the Tinkerer's sit near -24.5 dB, the Ranger's near -18.4 dB. | every_audio_file.tsv | POLISH | S | Sound |
| Q3 | 51 effect files have samples at full scale (clipping), 1 to 50 samples each. Played ones: `f1_stone_2` (20, the cave-in), `cage_up_1` (11), `rshade_hurt_1` (8) and `_3`, `songbird_1/2`, `meld_shiver_1/2`, `bug_hurt_1/3`, `bug_death_1/2`, `order_aggro_3`, `pitch_pour_1/2`, `vial_1`, `bleed_cut_1`, `break_glass_2` and others (summary.txt). Each is a click of a few samples at most. | summary.txt | POLISH | S | Sound |
| Q4 | `talent_take_1` ends at -2.1 dB (its last 20 ms still loud: cut off, a click at its end); `beamHum_1/2` end at -6.6 and -11 dB, `trapBoom_2` -13 dB. | summary.txt | POLISH | S | Sound |
| Q5 | Late starts: `lunge_charge_1/2` begin 0.15 s late (a 0.38 to 0.79 s sound: the Brawler's Charging stride heard after his move starts); `pierce_lance_1/2` 0.14 s. The others late by 0.1 s or more are long scene sounds (most never played). | summary.txt | POLISH | S | Sound |
| Q6 | Families far from the rest: `breeze` (the camp's gust) -33.4 dB and `amb_camp` -30 dB, played at 0.9; `eye_roar` -11.9 dB (the Drowned Eye's, and the Swamp Colossus's first roar) 6 dB over the rest. `order_aggro`'s 4 takes span 7 dB, `amb_hall`'s 2 span 7 dB. | summary.txt | POLISH | S | Sound |

### 2.6 Voices

| Who | Speaks | Evidence |
|---|---|---|
| The Warden, the Headsman, the Chained One, the Ossuary Amalgamation, the Fleshmancer, the Unfinished, the Cantor, the Drowned Eye, the Rat King, the Physician, the Prince, the Queen (and her mirror), the King | yes, every line of `voices.json calls`, two takes, real voices (`voices/real`) | 0 lines without a file (`voice_lines.txt`) |
| The Twisted Wordsmith | yes, 18 lines, two takes | voices/wsboss |
| The cult (5 kinds and the wall climbers), the city watch and the High City's soldiers | wordless voices (shout, grunt, death), no words | monster.gd VOICE: `cult`, `watch` |
| The heroes, kill lines and arrival lines | text only for nearly all (Q1) | |
| The town people's passing lines | text only (Q1) | |
| The quest givers' talk (speech.gd `talk`) | text only, by design: no voice file is asked for | speech.gd 92 |
| Bosses that roar but say nothing: the Stoker, the Hollow Stag, the Carrion Queen, the Crier, the Quill, the Scraper, the Censor, the Princess, the Silent Order, the Moth | no lines written for them | voices.json |

| # | Finding | Grade | Fix | Needs |
|---|---|---|---|---|
| V1 | Q1 above. | BAD | M | Sound |
| V2 | Each hero's hurt line (`_hurt_b`) has two takes and comes one hurt in eight, never within 25 s: in a long fight the same two lines come round about every 25 to 50 s (seen in the runs: the Warrior's `hurt_b_1` four times in floor 1's six short fights). | WEAK | S | Sound (more takes) |
| V3 | The 2 handover items of 21 Nov are done: the bosses that talk have real voices; the human enemies have the watch's and the cult's. | (checked fine) | | |

### 2.7 The mix in play

Two crowds filmed with Godot's movie writer and the game's own mix (`mix_film.sh`; the sound kept beside this report as
`crowd_floor2_game_mix.mp3` and `crowd_floor12_game_mix.mp3`, the players started each second in `crowd_*_players.txt`, the
level each second in `crowd_*_levels.txt`; a picture: `crowd_floor2_frame.png`, the waveform `crowd_floor2_waveform.png`).
The hero (a Warrior, unharmed) strikes and whirls at the nearest; 25 (floor 2) and 22 (floor 12) monsters are woken round him.

| Crowd | Starts in 25 s | Most in one second | Players busy | Samples at full scale | Loudest second (RMS) |
|---|---|---|---|---|---|
| Floor 2 (skeletons, bats, shades, cultists) | 163 | 41 (9 wake cries at once: `bat_aggro` x7, `spirit_aggro` x5) | 12 of 12 | 471 (261 in one second) | -9.8 dBFS |
| Floor 12 (the King's rats) | 246 | 52 (`swing` x15, `hurt` x12, `hit` x8 ...) | 12 of 12 | 1,105 (774 in one second) | -9.2 dBFS |

In both, the 12 players are all busy within the first second, so for that second about 30 to 40 sounds each cut one off. A
hero line was started in the floor 2 crowd (`warrior_215`): one of the silent files (Q1), so nothing was heard. The music, about
-26 dB in play, sits 15 dB under the fight at its loudest.


| # | Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| X1 | (BAD, the ten worst's 4.) 12 players for every effect and voice, taken in turn (sfx.gd `VOICES := 12`, `_next = (_next + 1) % VOICES`), no priority and no rate cap but a few named ones (`play_new_gap`, the enemies' `voice` gaps, the Amalgam's `family_sound`). The 13th start cuts the oldest, whatever it is: a boss's 2 to 3 s spoken line (`play_path` uses the same 12) can be cut by 12 blows after it. | sfx.gd; the films above; src/engine/audio.ts 33 to 37, 144, 690 | BAD | S | Build (a limiter on Master, a repeat gap, voices kept from being cut, the pitch spread back) |
| X2 | The levels as shipped: music at 0.6 (-4.4 dB, measured) of files at about -21.4 dB active, so about -26 dB in play; effects at -18 dB played at -4 to -10 dB (blows) and 0 dB (roars); voices at 0.9. The title at 0.8. The fight music is about 3 dB louder than the walk (-19.4 against -22.6 dB, median), by design. Walk and fight do not clash at the cross-fade: the walk is faded to nothing in 0.6 s while the fight comes in at full. | music_tracks.tsv; places.txt | (fine) | | |
| X3 | The app put away: the game shows the pause panel (main.gd `_notification`), effects pause with the game, the music players run always (`PROCESS_MODE_ALWAYS`), so on Windows the music goes on under the pause panel while the window is in the background. | main.gd, music.gd | POLISH | S | Build |
| X4 | The audio options: MASTER, MUSIC, EFFECTS, VOICES sliders, kept in user://touch.cfg and read back at start (audio_opts.gd). Fine. | audio_opts.gd | (fine) | | |

---

## 3. CHECKED AND FINE

- Every sound name the game plays has its files (but `quake`, A1); every name on disk has at least two takes; the takes
  are picked so that one with three or more never repeats at once (sfx.gd `_pick`).
- Every music track: its file length equals the table's loop end to the millisecond; the seam where Godot loops it (file end
  back to `loopStart`) has no click: the jump across it is at most 0.4 of the song's own 99.9th-percentile sample step (most
  0.0 to 0.2; table `seam_jump_x_typical`); no music file clips.
- Walk against fight at the cross-fade: no clash (X2).
- The boss lines: all 13 talking bosses' 44 lines voiced (two takes), and the Twisted Wordsmith's 18; levels even (-18.6 dB).
- The six heroes' cries: 7 each, two takes, all sounding (-18 dB family).
- All effects are 48 kHz mono MP3, near the -18 dB aim (median -18.2 dB); every name has 2 or more takes.
- The new batch of 12 Dec 2026: all 28 new sounds and 13 wired files are played where docs/sound/new_batch_list.md says
  (but `stagger_hit`).
- Music in the prison town, the Vellum camp, floors 1 to 15 and the final arena plays (measured, places.txt).
- The audio options and their keeping (audio_opts.gd).
- Every monster kind of floors 1 to 20 that has a voice family has its wake, hurt and death files (`monster_sound_wiring.tsv`).

## 4. COULD NOT CHECK

| What | Why |
|---|---|
| The iPhone's silent switch, and other apps' music playing under the game | needs a phone. project.godot sets no audio setting, so Godot's own default for the iOS audio session is used; whether it obeys the silent switch and lets other apps' music on must be heard on an iPhone. |
| What happens to sound when the app is put away and brought back on a phone | Godot's Android and iOS layers decide; the game's own part is X3. Needs a phone. |
| Whether the music sounds good, whether the loops' level steps (M6) are music or faults, whether the sounds fit | nobody here can listen; measured only. |
| Loudness on a phone speaker | the README notes floor 3 loses about 9 dB on a phone speaker (assets/sound/README.md 488); not measured here. |
| Every meld's sound in play | about 380 melds; only counted in the code (S3, S4). |
| The rights to sell the sounds and songs | nothing written to check against (finding 4 of the ten). |
| The 53 class melds in play | read from build/class-melds' code only; not run. |

## 5. HOW IT WAS CHECKED

Everything is on the branch `audit/sound-music` (never to be merged). The game is unchanged but for a check of its own,
`godot/scripts/check_audit_sound.gd`, reached by `--only=auditsound` (5 lines in main.gd beside `newsounds`).

```
# every audio file measured (python3 + numpy + ffmpeg); run it serially, or one output file per process
cd godot && find assets/sound assets/voices assets/music -type f \( -name '*.mp3' -o -name '*.ogg' \) | sort \
  | xargs python3 ../tools/audit/sound-music/measure.py > ../docs/audit/2026-12-13/sound-music/every_audio_file.tsv
python3 tools/audit/sound-music/summarize.py docs/audit/2026-12-13/sound-music/every_audio_file.tsv
# the music: loop seams, levels, fight against walk
python3 tools/audit/sound-music/music_loops.py
# each monster kind's sounds as wired, against the files (kinds from godot/assets/floorN/monsters.json)
python3 tools/audit/sound-music/monster_sounds.py <kinds.tsv>
# the heroes' lines against their recordings
python3 tools/audit/sound-music/hero_lines.py
# the game run: what each place plays; each monster kind of a floor woken beside the hero and killed; a crowd
godot --headless --path godot --import
tools/audit/sound-music/run.sh <work dir> p_floor16 places floor16
tools/audit/sound-music/run.sh <work dir> f_floor7 foes floor7
tools/audit/sound-music/mix_film.sh <work dir> mix_floor2 floor2 25
```

The names asked for against the files: every string literal in the scripts that are not `check_*`/`film_*` (grep), the
helper functions that take a sound name (`sound`, `_sound`, `_play`, `_once`, `rec`, `_sfx`, `voice`, `play_new*`), the names
built in code (monster.gd VOICE/BOSS_VOICE/ATK, sfx.gd CRIES, melds.gd `meld_`, colossus.gd `rec`), and the README batch lists.

---

# SECOND PASS (13 Dec 2026, at the dispatcher's ask)

Six more questions, on the same branch; nothing in the game changed. New tools: `tools/audit/sound-music/voices_try.mjs`,
`phone_share.py`, `phone_summary.py`, `film.sh`, and the parts `joins` and `first` of `check_audit_sound.gd`.

## 6.1 Every monster and boss: what it plays

Measured in the game (`run.sh <dir> f_floorN foes floorN`, every floor 1 to 20; the raw lines in `foes_runs/`): each kind on the
floor, one at a time, set 1.6 tiles from a Warrior who cannot be hurt, the others stopped; woken; 12 s awake; struck six times
(the first a critical); killed; every sound the players started read off them. Below, each kind's own sounds only: the hero's
(his hurt, his voice, his blows, `hit`, `swing`, `whirl`, `crit`), the place's and loot's are taken out, and so are names that
belong to neither the kind's wiring (monster.gd VOICE, ATK, BOSS_VOICE) nor its own script, nor the plain shared sounds (`fire`,
`frost`, `zap`, `shot`, `thunder`, `slam`, `gust`, `shatter`, `echo`): sounds left over from the kind before can still show.
"Plain death" is by design: two in three of a family die with `monster_die` (sfx.gd's fourteenth batch, ENEMY_KEEP); a champion
always cries. A kind "with no attack sound of its own" may also simply not have struck in its 12 s; where so its script was read
(below the table). Not reached (floor 4's run ran out of time after 10 of its 14 kinds; floor 5's last one was cut short): floor 4's golem, chieftain,
Mini Fleshmancer and the Ossuary Amalgamation, floor 5's Fleshmancer (and its Dagger Cultist, killed before it was named: the
"?" row), the endless bosses, and the Twisted Wordsmith (the final arena is entered by its own door: by the code, he wakes and falls to `boss_roar`, act3/wsboss.gd).

| Floor | Kind | Boss | Wakes | Attacks (its own sounds while awake) | Struck | Dies | Verdict |
|---|---|---|---|---|---|---|---|
| 1 | Cave Bat (`bat`) |  | `bat_aggro`, `atkBat` | `atkBat` | `bat_hurt`, `atkBat` | `bat_death`, `atkBat` | own |
| 1 | Skeleton Champion (`champion`) |  | `bones_aggro` | `atkBones` | `bones_hurt`, `atkBones` | `bones_death`, `atkBones` | own |
| 1 | Skeleton (`skeleton`) |  | `bones_aggro` | `atkBones` | `atkBones`, `bones_hurt` | `monster_die`, `atkBones` | plain death (2 of 3 of a family, by design) |
| 1 | Bone Archer (`archer`) |  | `bones_aggro`, `shot` | `shot` | `shot` | `monster_die`, `shot` | plain death (2 of 3 of a family, by design) |
| 1 | Brute (`brute`) |  | `troll_aggro`, `shot` | `atkTroll`, `slam` | `troll_hurt`, `atkTroll` | `troll_death` | own |
| 1 | Warden (`warden`) | yes | `boss_roar` | `atkBones`, `warden_0`, `boss_roar`, `slam` | `atkBones` | `boss_roar`, `slam` | common roar; bone rattle (atkBones) for its blow |
| 2 | Cultist (`cultist`) |  | `cult_aggro`, `fire` | `fire` | `cult_hurt`, `fire` | `cult_death`, `fire` | own |
| 2 | Shade (`shade`) |  | `spirit_aggro` | `atkSpirit`, `fire` | `spirit_hurt`, `fire`, `atkSpirit` | `spirit_death`, `atkSpirit`, `fire` | own |
| 2 | Headsman (`headsman`) | yes | `boss_roar` | `headsman_1`, `boss_roar`, `slam`, `explode` | `boss_roar`, `headsman_2` | `boss_roar`, `slam` | common roar |
| 2 | Wall Climber (`climber`) |  | `cult_aggro` | `slam`, `shot`, `atkDagger`, `fire` | `fire`, `shot`, `atkDagger`, `cult_hurt` | `monster_die`, `fire`, `shot`, `atkDagger` | plain death (2 of 3 of a family, by design) |
| 3 | Boneward (`boneward`) |  | `bones_aggro`, `atkBones`, `atkShield` | `atkShield` | `atkShield` | `monster_die`, `atkShield` | plain death (2 of 3 of a family, by design) |
| 3 | Bone Marksman (`marksman`) |  | `bones_aggro`, `fire`, `shot` | `shot` | `shot`, `bones_hurt` | `monster_die`, `shot` | plain death (2 of 3 of a family, by design) |
| 3 | Chained One (`chained`) | yes | `chained_roar` | `chained_m1`, `slam`, `chained_1` | `chained_hurt`, `slam` | `chained_death`, `thunder` | own |
| 4 | High Priest (`priest`) |  | `cult_aggro`, `fire` | `fire` | `fire`, `cult_hurt` | `monster_die`, `fire` | plain death (2 of 3 of a family, by design) |
| 4 | Dagger Cultist (`dagger`) |  | `cult_aggro` | — | — | `monster_die` | plain death (2 of 3 of a family, by design); no attack sound of its own heard |
| 5 |  (`?`) |  | `cult_aggro` | `fire` | `fire` | `boss_roar` | common roar |
| 5 | Mini Fleshmancer (`minifm`) |  | — | `atkBones`, `fire` | `atkBones`, `fire` | `monster_die`, `atkBones` | bone rattle (atkBones) for its blow; plain death (2 of 3 of a family, by design); wakes silent |
| 5 | The Keybearer of the Knife (`keyblade`) |  | `shot` | `fire`, `slam` | `fire` | `monster_die`, `fire` | plain death (2 of 3 of a family, by design) |
| 5 | The Keybearer of the Flame (`keyflame`) |  | `fire`, `slam` | `fire`, `slam` | `fire` | `monster_die` | plain death (2 of 3 of a family, by design) |
| 6 | Quarry Golem (`qgolem`) |  | `stone_aggro`, `fire`, `atkStone` | `fire`, `slam`, `golem_hammer`, `atkStone`, `golem_boulder`, `stone_aggro` | `stone_hurt`, `slam`, `fire`, `atkStone`, `golem_hammer`, `golem_boulder` | `stone_death`, `fire`, `atkStone`, `slam`, `golem_hammer`, `golem_boulder` | own |
| 6 | Firepot Thrower (`firepot`) |  | `cult_aggro`, `atkFirepot`, `fire`, `golem_boulder` | `fire`, `slam`, `atkFirepot` | `fire`, `slam`, `atkFirepot` | `monster_die`, `fire`, `slam` | plain death (2 of 3 of a family, by design) |
| 6 | Rubbling (`rubbling`) |  | `atkStone`, `stone_aggro`, `fire` | `fire`, `slam`, `atkStone` | `fire`, `atkStone`, `stone_hurt` | `monster_die`, `atkStone`, `fire` | plain death (2 of 3 of a family, by design) |
| 6 | The Unfinished (`unfinished`) | yes | `unfinished_roar`, `fire`, `boss_roar` | `fire`, `boss_roar`, `unfinished_m2`, `slam`, `explode`, `unfinished_1` | `slam`, `unfinished_hurt`, `boss_roar` | `unfinished_death` | common roar |
| 6 | The Foreman (`foreman`) |  | `stone_aggro`, `atkStone` | `slam` | `slam` | `monster_die` | plain death (2 of 3 of a family, by design) |
| 7 | Cliff Crawler (`crawler`) |  | `bug_aggro`, `atkSting`, `fire` | `fire`, `atkSting`, `gust`, `slam` | `bug_hurt`, `fire`, `atkSting`, `slam`, `gust` | `bug_death`, `fire`, `atkSting`, `slam`, `gust` | own |
| 7 | Vulture (`vulture`) |  | `vulture_aggro` | `atkVulture`, `gust` | `gust`, `atkVulture` | `vulture_death`, `atkVulture`, `gust` | own |
| 7 | Chanter (`chanter`) |  | `cult_aggro`, `fire`, `gust`, `atkHex`, `atkSting` | `zap`, `fire`, `thunder`, `gust`, `atkHex` | `atkHex`, `zap`, `gust`, `thunder` | `monster_die`, `gust`, `atkHex`, `zap`, `thunder` | plain death (2 of 3 of a family, by design) |
| 7 | The Carrion Queen (`queen`) | yes | `cqueen_roar`, `fire`, `slam` | `fire`, `atkVulture`, `boss_roar`, `slam`, `gust` | `cqueen_hurt`, `atkVulture`, `gust`, `boss_roar`, `slam` | `cqueen_hurt`, `gust`, `atkVulture`, `boss_roar`, `slam` | common roar |
| 8 | Dust Devil (`devil`) |  | `devil_aggro`, `gust` | `gust`, `fire`, `thunder`, `zap` | `devil_hurt`, `zap` | `devil_death` | own |
| 8 | Canyon Scorpion (`scorpion`) |  | `bug_aggro`, `atkSting`, `thunder` | `thunder`, `atkSting`, `zap`, `gust`, `fire` | `bug_hurt`, `atkSting`, `zap`, `fire` | `bug_death`, `zap`, `atkSting` | own |
| 8 | The Cantor (`cantor`) | yes | `boss_roar`, `slam` | `fire`, `slam`, `echo`, `cantor_0`, `wave`, `boss_roar` | `echo`, `slam`, `cantor_2` | `boss_roar` | common roar |
| 9 | Twisted Deer (`deer`) |  | `deer_aggro`, `fire`, `atkAntler` | `atkAntler`, `gust`, `fire`, `slam`, `zap`, `thunder` | `deer_hurt`, `atkAntler`, `fire`, `thunder`, `zap`, `slam` | `deer_death`, `thunder`, `slam`, `zap`, `fire`, `gust` | own |
| 9 | Fog Wolf (`wolf`) |  | `wolf_aggro`, `atkBite`, `atkFirepot`, `fire`, `gust` | `fire`, `gust`, `atkBite`, `slam`, `zap`, `thunder` | `wolf_hurt`, `fire`, `zap`, `thunder`, `slam`, `atkBite` | `wolf_death`, `thunder`, `slam`, `fire`, `atkBite`, `zap` | own |
| 9 | The Hollow Stag (`stag`) | yes | `stag_roar` | `slam`, `stag_roar`, `gust` | `stag_hurt`, `slam`, `stag_roar` | `stag_death`, `gust` | own |
| 9 | The Troll Chieftain (`warchief`) |  | `troll_aggro`, `slam` | `slam`, `boss_roar`, `gust`, `atkTroll` | `troll_hurt`, `slam`, `atkTroll` | `troll_death`, `atkTroll`, `gust` | own |
| 9 | The Mist Wolf (`mistwolf`) |  | `wolf_aggro`, `atkBite` | `atkBite`, `boss_roar`, `gust` | `atkBite`, `wolf_hurt`, `gust` | `monster_die`, `atkBite`, `gust` | plain death (2 of 3 of a family, by design) |
| 10 | Drowned (`drowned`) |  | `spirit_aggro` | `atkSpirit`, `frost`, `wave` | `spirit_hurt`, `frost`, `atkSpirit`, `wave` | `spirit_death`, `frost`, `wave`, `atkSpirit` | own |
| 10 | Bog Leech (`leech`) |  | `leech_aggro`, `atkLeech`, `frost` | `leech`, `atkLeech` | `leech_hurt`, `leech`, `atkLeech` | `leech`, `leech_death` | own |
| 10 | Eyespawn (`spawn`) |  | `leech_aggro`, `atkLeech` | `atkLeech`, `beam` | `atkLeech`, `beam`, `leech_hurt` | `monster_die`, `atkLeech` | plain death (2 of 3 of a family, by design) |
| 10 | The Drowned Eye (`eye`) | yes | `eye_roar` | `colossus_wake`, `colossus_tentacle_coil`, `colossus_tentacle_slam`, `colossus_tentacle_drag` | `colossus_tentacle_slam`, `colossus_tentacle_drag`, `colossus_tentacle_coil` | `colossus_tentacle_slam`, `colossus_tentacle_drag` | own |
| 11 | Mute Hound (`hound`) |  | `hound_aggro` | — | `hound_hurt` | `hound_death` | no attack sound of its own heard |
| 11 | Hushed Watchman (`watch`) |  | `watch_aggro`, `trap_spikes`, `atkClub` | `atkClub`, `slam`, `watch_aggro`, `fire` | `watch_hurt`, `slam`, `atkClub`, `fire` | `watch_death`, `fire`, `atkClub` | own |
| 11 | Hushed (`hushed`) |  | `hushed_aggro`, `atkClub`, `slam` | `atkClub`, `fire` | `hushed_hurt`, `atkClub`, `fire` | `hushed_death`, `atkClub`, `fire`, `slam` | own |
| 11 | Silent Scribe (`scribe`) |  | `fire`, `atkClub` | `fire`, `slam` | `fire`, `slam` | `monster_die`, `fire`, `slam` | plain death (2 of 3 of a family, by design) |
| 11 | The Crier (`crier`) | yes | `crier_roar`, `fire`, `slam` | `fire`, `crier_toll`, `echo`, `thunder`, `gust`, `crier_shout` | `crier_hurt`, `crier_toll`, `echo` | `crier_death`, `thunder` | own |
| 12 | King's Rat (`rat`) |  | `rat_aggro`, `atkRat` | `atkRat` | `atkRat` | `rat_death`, `atkRat` | own |
| 12 | Dredger (`dredger`) |  | `trap_spikes` | — | — | `monster_die` | plain death (2 of 3 of a family, by design); no attack sound of its own heard |
| 12 | The Rat King (`ratking`) | yes | `ratking_roar` | `atkRat`, `ratking_roar`, `ratking_2` | `ratking_hurt`, `atkRat`, `ratking_roar`, `ratking_2` | `atkRat`, `ratking_roar`, `ratking_1` | own |
| 13 | Hushed Reaper (`fieldhand`) |  | `hushed_aggro` | — | `hushed_hurt` | `hushed_death` | no attack sound of its own heard |
| 13 | Night Carter (`carter`) |  | — | — | — | `monster_die` | plain death (2 of 3 of a family, by design); wakes silent; no attack sound of its own heard |
| 13 | The Scraper (`scraper`) | yes | `scraper_roar` | `scraper_claw`, `quill_nib`, `slam`, `gust` | `scraper_hurt`, `scraper_claw`, `quill_nib`, `slam` | `scraper_death`, `quill_nib` | own |
| 13 | The Quill (`quill`) | yes | `quill_roar` | `quill_nib` | `quill_hurt`, `quill_nib` | `quill_death`, `slam` | own |
| 14 | Orderly (`orderly`) |  | — | `slam` | `slam` | `monster_die`, `slam` | plain death (2 of 3 of a family, by design); wakes silent |
| 14 | Hushed Patient (`patient`) |  | `hushed_aggro` | `patient_scream` | `hushed_hurt`, `patient_scream` | `hushed_death`, `patient_scream` | own |
| 14 | The Physician (`physician`) | yes | `boss_roar` | `slam`, `gust`, `boss_roar`, `physician_0`, `physician_2` | `slam`, `patient_rise` | `boss_roar` | common roar |
| 15 | Bookwarden (`bookwarden`) |  | `book_aggro`, `atkBook` | `atkBook`, `slam`, `gust` | `book_hurt`, `atkBook`, `slam` | `book_death`, `atkBook`, `slam` | own |
| 15 | Inkling (`inkling`) |  | `ink_aggro` | `atkInk` | `ink_hurt`, `atkInk` | `ink_death`, `atkInk` | own |
| 15 | The Censor (`censor`) | yes | `censor_roar` | `censor_line`, `slam`, `censor_stamp` | `censor_hurt`, `slam`, `censor_line` | `censor_death`, `explode` | own |
| 16 | Palace Guard (`pguard`) |  | `watch_aggro`, `atkSpear` | `gust`, `atkSpear`, `watch_aggro`, `slam` | `watch_hurt`, `atkSpear`, `gust`, `slam` | `watch_death`, `atkSpear`, `gust`, `slam` | own |
| 16 | Hushed Groom (`groom`) |  | `hushed_aggro`, `slam`, `atkSpear`, `gust` | `gust`, `slam` | `hushed_hurt`, `gust`, `slam` | `hushed_death`, `gust`, `slam` | own |
| 16 | Hushed Gardener (`gardener`) |  | `hushed_aggro`, `slam`, `gust`, `atkSpear`, `atkSwan` | `slam`, `gust` | `slam`, `gust`, `hushed_hurt` | `monster_die`, `gust`, `slam` | plain death (2 of 3 of a family, by design) |
| 16 | Wild Swan (`swan`) |  | `swan_aggro`, `gust`, `atkSwan`, `slam` | `gust`, `atkSwan` | `swan_hurt`, `atkSwan`, `gust`, `slam` | `swan_death`, `gust`, `slam`, `atkSwan` | own |
| 16 | The Princess (`princess`) | yes | `princess_roar`, `slam` | `slam`, `princess_vine`, `gust` | `princess_hurt`, `gust`, `princess_vine` | `princess_death` | own |
| 17 | Masked Dancer (`dancer`) |  | — | — | — | `monster_die` | plain death (2 of 3 of a family, by design); wakes silent; no attack sound of its own heard |
| 17 | The Silent Order (`order`) |  | `order_aggro` | — | `order_hurt` | `order_death` | no attack sound of its own heard |
| 17 | Footman (`footman`) |  | `watch_aggro` | `atkSteel`, `fire` | `watch_hurt`, `atkSteel` | `watch_death`, `atkSteel`, `fire` | own |
| 17 | The Prince (`prince`) | yes | `boss_roar` | `dodge`, `prince_2`, `echo`, `prince_1` | `echo`, `dodge`, `prince_0` | `boss_roar` | common roar |
| 18 | Lady-in-Waiting (`lady`) |  | `zap` | `shatter`, `zap` | `zap`, `shatter` | `monster_die`, `shatter`, `zap` | plain death (2 of 3 of a family, by design) |
| 18 | Your Reflection (`reflection`) |  | `spirit_aggro`, `zap`, `atkSpirit` | `atkSpirit`, `shatter`, `zap`, `slam` | `spirit_hurt`, `atkSpirit`, `shatter` | `spirit_death`, `shatter`, `atkSpirit`, `zap` | own |
| 18 | Queen's Guard (`qguard`) |  | `watch_aggro`, `atkShield` | `atkShield`, `shatter`, `zap` | `watch_hurt`, `atkShield`, `shatter`, `zap` | `watch_death`, `shatter`, `zap`, `atkShield` | own |
| 18 | The Queen (`gqueen`) | yes | `boss_roar`, `zap` | `shatter`, `gqueen_0`, `mirror_0`, `gqueen_2`, `trapSet` | `shatter`, `slam`, `mirror_1` | `boss_roar`, `mirror_4`, `shatter`, `zap`, `slam` | common roar |
| 19 | Crossbowman (`xbow`) |  | `watch_aggro`, `click` | `shot`, `atkCrossbow`, `click`, `fire` | `click`, `watch_hurt`, `shot`, `atkCrossbow` | `monster_die`, `click`, `slam`, `atkCrossbow` | plain death (2 of 3 of a family, by design) |
| 19 | King's Knight (`kknight`) |  | `watch_aggro`, `atkSteel`, `fire` | `slam`, `atkSteel` | `atkSteel`, `watch_hurt`, `slam`, `fire` | `monster_die`, `atkSteel`, `fire`, `slam` | plain death (2 of 3 of a family, by design) |
| 19 | The King (`gking`) | yes | `boss_roar`, `fire`, `slam` | `slam`, `gking_0`, `fire`, `gking_2`, `echo`, `explode` | `slam` | `boss_roar`, `songbird` | common roar |
| 20 | Rime Shade (`rshade`) |  | `rshade_aggro` | `frost`, `shatter`, `slam` | `rshade_hurt`, `frost`, `slam` | `rshade_death` | own |
| 20 | Hush (`hshape`) |  | `hshape_aggro`, `slam`, `frost` | `frost`, `slam` | `hshape_hurt`, `frost` | `hshape_death`, `frost` | own |
| 20 | Royal Shadow (`rshadow`) |  | `spirit_aggro`, `atkSpirit` | `atkSpirit`, `slam`, `frost` | `atkSpirit`, `spirit_hurt`, `frost`, `slam` | `spirit_death`, `frost`, `atkSpirit` | own |
| 20 | The Moth (`moth`) | yes | `moth_aggro` | `atkMoth`, `gust` | `atkMoth`, `gust` | `door` | own |

What the table and the scripts show:

| # | Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| F1 | The Silent Order (floors 17, 19, 20) and Hush (floor 20) attack in silence: their scripts (act3/order.gd, act3/hshape.gd) play nothing, and they strike through their own acts, not monster.gd's `_blow`. Their voices (`order_*`, `hshape_*`) are there. | the table; the two scripts have no sound call | WEAK | S | Sound, Build |
| F2 | Only the plain `swing`/`hit`/`whirl` for the Mute Hound (act2/hound.gd: one `swing`), the Dredger (`swing`, `hit`), the Night Carter (`swing`, `hit`), the Silent Scribe (`swing`), the Hushed Reaper (`whirl`), the Masked Dancer (`whirl`), the Orderly (`slam`, `swing`). The Dagger Cultist strikes by the plain blow with `atkDagger`, not heard in its 12 s. | their scripts | WEAK | M | Sound |
| F3 | The bone rattle `atkBones` for the Warden's club and the Mini Fleshmancer's blows. | the table | WEAK | S | Sound, Build |
| F4 | The common `boss_roar` for the Warden, the Headsman, the Cantor, the Physician, the Prince, the Queen and the King (wake and death), and in the big moves of the Unfinished, the Carrion Queen, the Troll Chieftain and the Mist Wolf beside their own. | the table | WEAK | M | Sound, his decision |
| F5 | The Mist Wolf, a named foe of floor 9, died with the plain `monster_die`: he is not a boss by the game's flag and is in the wolves' family, two in three of whom die plain. | the table | POLISH | S | Build |
| F6 | The Night Carter, the Masked Dancer and the Mini Fleshmancer woke without a sound; the Orderly too. | the table | POLISH | S | Sound |



## 6.2 Why the voice tool makes empty files

**The files sound when the tool is run small, and go silent after its first batch.** `tools/godot_voices.mjs` hands its lines to
a page (`tools/godot_voices_page.ts`) 60 at a time; for each batch the page makes a fresh offline audio context, but it sets the
game's audio up only once (`if (!ready) { ... initAudio(); ready = true; }`), on the first batch's context. The game's sound bus
and its noise are built on that first context; every later batch is rendered by a new context that nothing of the game is wired
to, so it renders silence, and the tool cuts each take to its last sound plus 0.05 s: 0.05 s of nothing, 3,455 bytes.

Proved here, into a scratch folder (never into the game), with a copy of the tool that writes elsewhere
(`tools/audit/sound-music/voices_try.mjs`, `WS_VOICE_OUT`):

| Run | Takes | Batches | Files with sound |
|---|---|---|---|
| 5 lines, all six heroes | 20 | 1 | 20 of 20 (the Brawler's too, and the Warrior's arrival line, both silent in the game) |
| the Warrior's first 25 lines, all six heroes | 110 | 2 of 60 | 60 of 110: the first batch; all 50 of the second silent |
| the same 110, `WS_VOICE_BATCH=2000` | 110 | 1 | 110 of 110 (69 s) |

The levels of the remade takes match the 60 good ones (the Ranger about -18.4 dB, the Warrior -24.5, the Tinkerer -25; the
Brawler -23.6). **What the 60 that sound have in common:** each was made in a run small enough to be one batch (lines said afresh
with `WS_VOICE_LINES`); in the full run the first batch of 60 is the bosses' lines, so every hero and town line after it came out
empty. (The bosses' own old lines are the same: the last 28, the Physician's, the Prince's, the Queen's and the King's, are in the
second batch and empty; they are not played, the real voices are.)

**The mend:** in the page, set the game's audio up again for each batch's context (or give each batch its own page); a few
lines. Then one whole run of the 1,370 takes (1,252 hero lines, 24 town, 88 boss calls, or only the 1,276 empty ones by
`WS_VOICE_LINES`): about 10 to 15 minutes here, by the rate measured (110 takes in 69 s, most of it start-up; estimated, not
run). Then check every file has sound (`measure.py`: peak over -60 dB). Fix size S; needs Build. Whether these made voices
(a pitched mumble, not words) are what he wants for the heroes, beside the bosses' real voices, is his decision.

## 6.3 The phone speaker

A phone's speaker gives little below about 300 Hz. For every played effect (403 names, their takes averaged), every music
track and every boss line: the share of its energy above 300 Hz and above 500 Hz (`phone_speaker_share.tsv`, summed up in
`phone_speaker_summary.txt`). "Left" is that share in dB: -9 dB means about an eighth of its energy is left.

**Music, worst first** (above 300 Hz / above 500 Hz):

| Track | Left above 300 Hz | Above 500 Hz |
|---|---|---|
| Floor 3 fight | -9.1 dB (12% of it) | -10.0 |
| Floor 3 walk | -9.0 (12%) | -10.0 |
| Floor 14 fight | -8.1 | -8.4 |
| Floor 10 fight | -7.5 | -7.7 |
| Floor 11 fight | -7.2 | -7.6 |
| Floor 6 fight | -6.9 | -7.0 |
| Floor 5 fight | -6.5 | -6.9 |
| Floor 2 walk, floor 11 walk, floor 10 walk, the Vellum song, floor 2 fight, the town | -6.0 to -6.4 | -6.5 to -9.4 (the town -9.4) |
| the rest (19 tracks) | -2.3 to -5.9 | |
| best: floor 7 walk | -2.3 | -2.5 |

So on a phone floor 3's music loses about 9 dB against the others' 3 to 6 (the README's "about 9 dB", confirmed), and seven
tracks lose 6.5 dB or more, most of them fights: the fight music is the bass-heaviest. The title theme loses 3.7 dB.

**Effects that would nearly vanish** (left above 300 Hz, worst first; median of all played effects -0.4 dB):

| Sound | Where | Left above 300 Hz | Above 500 Hz |
|---|---|---|---|
| `store_fail` | the store not reached, nothing to restore | -33.2 dB | -42.5 |
| `revive_offer` | "Watch an ad to get back up?" | -32.9 | -41.1 |
| `revive_rise` | the ad revive's burst | -22.1 | -32.5 |
| `golem_boulder` | the Quarry Golem's boulder | -17.9 | -20.0 |
| `hshape_aggro` | Hush wakes (floor 20) | -17.3 | -20.1 |
| `foe_lunge` | a monster's Charging lunge | -15.9 | -17.2 |
| `momentum_on` | Charging behind, the Unstoppable | -15.4 | -16.4 |
| `atkShield` | the Boneward's and Queen's Guard's blow | -13.6 | -20.6 |
| `haymaker` | the Brawler's haymaker | -13.2 | -19.8 |
| `power` | a power word, waypoints, many moments | -11.0 | -17.7 |
| `explode` | every explosion, the champions' deaths | -10.4 | -13.8 |
| `step_carpet` | footsteps, floors 17 and 18 | -10.4 | -14.2 |
| `shot` | every arrow, the archers | -10.0 | -10.9 |

52 played effects lose more than 6 dB; 12 more than 10 dB (the list in full: `phone_speaker_summary.txt`). The two ad-revive and
store sounds of the 12 Dec batch are nearly all below 300 Hz: on a phone they are close to silent. The boss lines keep most of
theirs (median -1.3 dB); worst the Amalgam's third line's second take (-10.6), the Prince's first (-8.4 to -8.8), the
Fleshmancer's (-5.9 to -6.8).

| # | Finding | Grade | Fix | Needs |
|---|---|---|---|---|
| P1 | `store_fail` and `revive_offer` nearly vanish on a phone (-33 dB above 300 Hz), `revive_rise` too (-22): the shop's and the ad revive's own sounds. | WEAK | S | Sound |
| P2 | Floor 3's music, walk and fight, loses about 9 dB on a phone speaker against 2 to 6 for most; seven fights lose 6.5 or more. | WEAK | M | Sound |
| P3 | Hard-hitting common sounds lean on their bass: `explode`, `power`, `shot`, `hurt` (-7.5), `hit` (-6.9) lose 7 to 11 dB, so a fight on a phone is thinner than on headphones. | POLISH | M | Sound (on a phone, by ear) |

## 6.4 The music's joins in play

Measured in the game with its own mix filmed (`film.sh <dir> joins floor1 joins`, 92.6 s): every music player's start, stop and
position read each frame (`joins_music.txt`), every effect and voice started (`joins_sounds.txt`), and the film's level
(`joins_levels.txt`). Times are the film's.

| Join | What happens | Gap of silence | Verdict |
|---|---|---|---|
| Title to the game (a new Warrior picked) | the title theme (started 3.07 s) let go over 0.6 s; the town's walk from its top, faded up over 0.6 s; the warp-in `portal` over it | none | fine for a player. In this film the pick was made by the check from a script (a coroutine), and so the title theme was started again and played on under the rest of the film at 0.8: a fault of a script-made pick only (T1 below) |
| Town to floor 1 | floor 1's walk from its top under the curtain (17.83), the town's let go (18.10) | none | fine |
| A fight on floor 1 | the fight from its first hit at full (25.87), the walk down under it; 9.5 s later, 4 s after the last foe, faded out (35.40) | none | fine |
| Floor 1 to floor 2 | floor 2's walk from its top (39.63), floor 1's let go (39.90) | none | fine |
| Floor 2 to its boss (the Headsman) | floor 2's fight loop from its fight-in point (47.67); no boss music | none | as designed; no music of his own |
| The boss falls | the fight faded out 4 s after (61.20), the walk back where it was | none | fine; no sting |
| The hero's death and up again | the music goes on as it was, no change; in a check he is up again where he fell (main.gd `death_done`), so the real game's reload from his save (`_begin_again`) could not be run here | none | could not check the real reload |
| The app put away (the pause panel) and back | the music goes on under the pause panel, nothing stops or restarts | none | the music does not pause (X3) |
| Floor 2 to town | the town's walk from its top (86.57), floor 2's let go (86.83) | none | fine |

No join had a gap of silence, two songs at once, or a song going back to its top where it should carry on, for a player.

| # | Finding | Evidence | Grade | Fix | Needs |
|---|---|---|---|---|---|
| T1 | The title theme is started again and never stopped when the game is begun from a script rather than by a press: main.gd `_title_down` lets it go, the start screen lives to the frame's end, and its `_process` (title.gd 293, `title_music(true)` each frame) starts it once more at 0.8. A player's tap and the Enter key do not do it (both run inside the screen's own frame): measured with real input events, `check_title_theme.gd` on fix/title-theme, THEME GONE for both, THEME PLAYING for a script's emit. It touches the checks and films that begin the game by a call (this audit's joins and first-minutes films did; see below). Mended on fix/title-theme (38258e46: `_title_down` takes the screen's music from it), 6 checks OK. | `title_theme_found_in_films.txt` (gain 0.78 to 0.80 in the joins film); fix/title-theme | POLISH (a check's fault, not a player's) | S | Build (done, for tomorrow) |

Measures taken with the title theme under them, to be read with that in mind: the joins film (`joins_levels.txt`, and the clipping
counted in it at the Headsman's wake and fall: the theme adds about -20 dB of music); the first two first-minutes tries
(`title_theme_left_playing_run.txt`, kept only as the evidence). Not touched: the crowd films (no title), the places runs, every
monster run, every file measure, and the last first-minutes film (begun straight on floor 1). Every place
change starts the new place's walk from its top (with its intro), as he asked on 22 Nov 2026.

**What the joins film also showed:** the Headsman's wake (47.67) starts his spoken line, `boss_roar` and the gate falling in the same
frame: 1,265 samples at full scale in that second. And 2,851 more as he fell (56 s), when `level_up`, `boss_roar`, `gate_rise`,
gold, two `equip` and the hero's line came at once with 14 `slam`s in 1.8 s (not traced to their source; the same burst followed the
Warden's death in the floor 1 run, so it may be part of a boss's fall, or of the check: to look at). The ten worst's 4 again.

## 6.5 The first ten minutes, by the numbers

A Warrior played straight onto floor 1 by the game's own autopilot (check_autorun.gd's player: the nearest monster, his quick attack
and his hold as each is ready), filmed with the game's own mix (`film.sh <dir> first floor1 first --notitle=1`, run with
`AUDIT_TOUCH=0`: under `--touch=1` the autopilot's hero stood still). He cleared the floor, all 102 monsters and the Warden, in
238 s: four minutes, not ten. The start screen to the game is the joins film's (6.4). Every sound started, in order, with its
time: `first_floor1_sounds.txt`; the music's changes: `first_floor1_music.txt`; the level each second: `first_floor1_levels.txt`;
the film's sound: `first_floor1_game_mix.mp3`. All of it is on tonight's update as it was before the crowd fix.

| Question | Measured |
|---|---|
| Sounds started | 1,520 in 244 s. Most: `step_stone` 657 (43% of all, one every 0.27 s while he walks), `hit` 176, `whirl` 139, `hurt` 88, `swing` 83, `monster_die` 66, `shot` 39, `atkBones` 39, `bones_death` 29, `gold` 27, `bones_aggro` 26. |
| Any stretch over 5 s with nothing but music | none. The longest gap between two starts is under 5 s: his footsteps fill every walk. |
| A sound starting more than 0.15 s after its moment | none of the 1,520: no played file has more than 0.15 s of silence at its head (`lunge_charge`, 0.15 s, the Brawler's, was not played). The game starts each sound on its moment's frame. |
| The same sound twice at once (same name within 50 ms) | 49 times: `hurt` 14, `monster_die` 13, `shot` 7, `swing` 5, `slam` 5, `atkBones` 4, `bones_aggro` 1. Mended tonight by the 40 ms gap (fix/crowd-sound). |
| Clipping | 2,270 samples at full scale in 55 of the 248 seconds, in an ordinary floor 1 clear, not a staged crowd. Mended tonight by the limiter. |
| Music | floor 1's walk throughout (round its loop at 93 s); its fight ten times in 244 s, each from its first hit, faded 4 s after the last foe; no gap, no second song. A fight begun while the last one's music is still fading (14.97 s, 1.4 s after it ended) starts the fight loop from its top again over the fading copy: every fight opens on the same bars. |

| # | Finding | Grade | Fix | Needs |
|---|---|---|---|---|
| N1 | Footsteps are 43% of every sound started on floor 1, one every 0.27 s at -8 dB (`step_stone`, 4 takes): the most heard sound in the game by far. Worth his ear on a phone. | POLISH | S | his decision, Sound |
| N2 | Every fight opens its loop from the same first hit (music.gd `_start` at `fightIn`), however short the gap since the last: in a floor of 30 small fights the same 2 to 5 s of the fight music begin every time. | POLISH | S | Build (carry on where it left off within a minute or so), his decision |


## 6.6 What is still to make: one list for the sound work

Ranked by what a first-time player meets first and most (my ranking). Lengths match the game's own (2.1 and the README's batch
tables).

| Rank | What | One line | Length | Where it goes |
|---|---|---|---|---|
| 1 | The heroes' and town's lines (1,216 files) | not new sound: the voice tool mended and run once (6.2) | 0.4 to 2 s each | assets/voices/hero, /town |
| 2 | A limiter and the web game's guards | not a sound: a limiter on the Master bus, a 40 ms gap for the same sound, voices kept from being cut, ±4% pitch | — | sfx.gd, the bus layout |
| 3 | Floors 16 to 20 walks (5) | the High City's court: the Swan Gardens, the masked ball, the Queen's hall, the King's armoury, the Hush's last floor; light and airy | about 90 s, loop about 60 s, an intro first | music.json f16 to f20 `walk` |
| 4 | Floors 16 to 20 fights (5) | the same, punched up, a first big hit early | about 50 to 60 s, a loop from its start | music.json f16 to f20 `fight` |
| 5 | The Shaft's Rim song | endless mode's town: a shaft with no bottom, torches, a far fire | about 120 to 150 s, loop 65 to 70 s | music.json a `rim` place; main.gd `_music_place` |
| 6 | The endless opening splash | a deep rising boom as each storey wakes (x6 or so), a heavy impact as ENDLESS lands, a sting under THE WAY GOES ON | 3.2 s in all (its splash time), the impact 1 to 1.5 s | endless_splash.gd |
| 7 | Place sounds now and then for floors 5, 9, 11, 12, 13, 15, 16 to 20 | as the others: one standout sound each, two takes (the eighth batch's beds describe each floor) | 2 to 5 s | sfx.gd AMBIENT_FLOORS |
| 8 | Attack sounds of their own | the Silent Order (a knife's hiss and stab) and Hush (a cold grip), which have none; the Warden (a jailer's club) and the Mini Fleshmancer, on the bone rattle; the Mute Hound (a bite), the Dredger (a hook), the Night Carter, the Silent Scribe (a quill's slash), the Orderly, the Hushed Reaper (a scythe), the Masked Dancer, on the plain swing | 0.3 to 0.6 s, two takes | monster.gd ATK and their scripts (act2, act3) |
| 9 | Roars of their own for the bosses on the common roar | the Warden, the Headsman, the Cantor, the Physician, the Prince, the Queen, the King (measured), and the Fleshmancer, the Troll Chieftain, the Mist Wolf, the Twisted Wordsmith (by the code) | wake 1.5 to 2.5 s, hurt 0.5 s, death 2 to 3 s | monster.gd BOSS_VOICE |
| 10 | Two phone-proof remakes | `store_fail` and `revive_offer` (and `revive_rise`) with their body above 300 Hz | 0.4, 0.8, 1.6 s | the same names |
| 11 | Stings (his decision) | a boss falls; the hero dies; | 3 to 6 s each | music.gd |
| 12 | A boss theme, or one per act (his decision) | for boss fights in place of the floor's fight | 60 to 75 s loop | music.json |
| 13 | Gear drops by rarity | a soft drop for common and magic, a bright one for rare, a set's | 0.3 to 0.8 s | loot.gd `_drop` |
| 14 | Meld twists | for the most seen of the 302 designed melds' twists (their extra blasts, chains, clouds), each a short layer | 0.3 to 1 s | melds52_rules.gd and the others |
| 15 | Class melds of their own | the 31 with none, and the 22 on borrowed sounds | 0.3 to 1 s | class_melds_rules.gd |
| 16 | The inventory's own clicks | a page, a slot picked, yes, no, close, an attribute point | 0.1 to 0.3 s | inventory.gd `_press` |
| 17 | More takes for the heroes' hurt lines | 4 in place of 2 | as now | assets/sound `<hero>_hurt_b` |
| 18 | Floors 12 and 13's walks lengthened | loops of about 60 s | as now | music.json |
| 19 | The title theme's final take (his decision) | the stand-in of 6 Nov replaced, or kept by his word | 162 s, 68 s loop | music_title.ogg |
| 20 | The Quarry Foreman's `quake` | the ground shuddering under his slab | 1 to 1.5 s | act1/foreman.gd 363 |
