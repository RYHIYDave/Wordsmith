# Boss intros: the survey (20 Dec 2026)

From the code only (no runs), on tonight's release (eb95494d). For each boss: his floor, where he is and what he does as the
hero comes in, how his fight starts and what plays then, which of his drawn moves could carry an entrance, and a proposed
entrance. "His drawn moves" are his figure's lists in `godot/assets/monsters/lists.json` (frames at their own pace). Where I
did not open a move's frames, the proposal is marked "(not looked at)".

## How a boss's fight starts today (doors.gd)

- **Behind a gate (floors 1 to 5).** The boss stands at the back of his hall, idle, turned to the hero once he sees him, and
  nothing harms him ("Not yet"). When the hero is 2.2 tiles inside the hall, the gate falls behind him (0.22 s, the screen shaken;
  floor 2 has its own yard gate, look.gd `yard_gate_fall`). Then `_intro`: his line over his head and in his own voice (1.9 s),
  his name across the screen from 1 s in (hud.gd card), a 3.2 s wait (INTRO), then he is woken (his roar) and fights. No camera
  move, no bars, the hero not held.
- **Out on his ground (floors 6 to 9, 11 to 20).** There is no gate. The boss stands asleep at his place until the hero comes into
  his ground (into its area, or within 6 tiles of him). Then the same `_intro`: line, name, 3.2 s wait.
- **Floor 10, the Drowned Eye.** His own rule (act1/stone.gd `_meet`): into his room or within 6 tiles: he is woken, his line
  (act1/colossus.gd LINES), his name for 3.2 s.
- **The side fights.** Floor 9's Troll Chieftain and Mist Wolf are elites in their lairs: no gate, no line, no name; they wake by
  the ordinary rule (in sight within 9 tiles). Floor 3's Stoker wakes the same way; the floor's step line "Defeat the STOKER." comes
  up as he is come near (furnace.gd). Floor 5's Keybearers (key_gate.gd, story mode): both woken together, the Knife's line, the
  Flame's 1 s after, "The Keybearers" across the screen, a 3.2 s wait.
- **The Warped Wordsmith** (final_arena.gd): waits on his boar across the floor; he wakes as the hero comes near, or 2.5 s after the
  hero has come down. No line, no name card from doors.gd.
- **The Unfinished** (floor 6) is the only boss with an opening of his own (below).

## One row a boss

| Floor | Boss (kind) | Where he is, what he does as the hero comes in | How the fight starts, what plays | Drawn moves that could carry an entrance | Proposed entrance |
|---|---|---|---|---|---|
| 1 | The Warden (`warden`) | At the back of his hall, standing idle | Gate falls; line ("None leave my halls." and two more), name, 3.2 s | `heavy` (maul), `lockdown`, `summon`, `swing` | He brings his maul down on the floor as the gate locks (`heavy`). From what is drawn, but he is to be drawn again, so wait for that. |
| 2 | The Headsman (`headsman`) | At the back of the yard, standing idle | The yard's gate drops (its own fall, the screen shaken); line ("Kneel.", "The block is waiting.", "Your name is on my list."), name, 3.2 s | `vault` (76 frames, 2.53 s: leaps and slams the axe down), `wheel` (72), `flurry` (72), `attack` (46) | **THE SAMPLE (built):** "Kneel."; then his vault, the axe brought down on the flags between them, the yard shaken, his name as the stone cracks. From what is drawn. |
| 3 | The Chained One (`chained`) | In his hall, standing idle | Gate falls; line ("HRRRNNGH!" and two more), name, 3.2 s | `breakL` (a chain broken), `hook`, `whirl`, `ball` | He tears a chain out of the wall and roars (`breakL`), then whirls his ball (`whirl`). From what is drawn (not looked at). |
| 3 | The Stoker (`stoker`, side fight) | In his arena at the end of a short hallway; asleep | Wakes by sight (9 tiles); his roar; the floor's line "Defeat the STOKER." | `burst` (his furnace), `rake` | His furnace flares (`burst`) as he turns. From what is drawn (not looked at). |
| 4 | The Ossuary Amalgamation (`amalgam`) | In his hall, standing idle | Gate falls; line ("Join us." and two more), name, 3.2 s | `floorArms`, `burst`, `devour`, `rain` | Arms of bone burst up from the floor round him (`floorArms`). From what is drawn (not looked at). |
| 5 | The Fleshmancer (`fleshmancer`) | In his hall, standing idle | Gate falls; line ("Your bones will serve." and two more), name, 3.2 s | `rise` (42 frames, up out of the floor), `sink`, `raise`, `rings` | He comes up out of the floor (`rise`) and raises his hands (`raise`). From what is drawn. |
| 5 | The Keybearers (`keyblade`, `keyflame`, side fight, story mode) | Before the temple door, both asleep facing the way he comes | Both woken together; the Knife's line, the Flame's 1 s after; "The Keybearers"; 3.2 s | Knife: `leap` (a flip), `throw`. Flame: `ring`, `fan` | The Knife flips down beside the Flame (`leap`) as the Flame's ring flares (`ring`). From what is drawn. |
| 6 | The Unfinished (`unfinished`) | Asleep in the quarry wall | **His own opening** (act1/unfinished.gd `cine_intro`): tears himself out (5.7 s), camera, bars, the hero held, his line and roars, his name | `tearFree` | Has one. |
| 7 | The Carrion Queen (`queen`) | On her perch over the drop (boss.json `perch`), asleep | Hero comes into her ground; line ("SKRAAAAA!" and two more), name, 3.2 s | `call`, `gust`, `dive`, `eclipse` | She screams from her perch (`call`) and beats a gust off it (`gust`). From what is drawn (not looked at). |
| 8 | The Cantor (`cantor`) | At his place on open ground, asleep | Hero comes into his ground; line ("Hear the hymn." and two more), name, 3.2 s | `shout`, `copies`, `rockfall` | He sings out (`shout`), stones shaken off the walls (`rockfall`). From what is drawn (not looked at). |
| 9 | The Hollow Stag (`stag`) | In his clearing, asleep; his wood closes round it as he is met (act1/stag.gd) | Hero comes into his ground; the wood closes; line (bellows), name, 3.2 s | `bellow`, `stare`, `close` | He stares, then bellows as the wood closes in (`stare`, `bellow`, `close`). From what is drawn. |
| 9 | The Troll Chieftain (`warchief`, side fight) | In his lair, asleep | Wakes by sight; no line, no name | `warcry`, `slam`, `rush` | His war cry (`warcry`). From what is drawn. His redrawn figure is behind its own switch. |
| 9 | The Mist Wolf (`mistwolf`, side fight) | In its glade, asleep | Wakes by sight; no line, no name | `howl`, `cloud` | It howls in its mist (`howl`, `cloud`). From what is drawn (not looked at). |
| 10 | The Drowned Eye (`eye`) | Out in the water off his stone | The stone's own rule; line ("You are seen." and two more), name, 3.2 s | Painted in code (act1/colossus_draw.gd), no baked lists | Needs new drawing: his rising out of the water. |
| 11 | The Crier (`crier`) | At his place, asleep | Hero comes into his ground; line "..." (the Hush took his voice), name, 3.2 s | `proclaim`, `shout`, `crowd` | He raises his bell and cries without a sound (`proclaim`). From what is drawn (not looked at). |
| 12 | The Rat King (`ratking`) | At his place, asleep | Hero comes into his ground; line ("Hear ye! Hear ye! ...Squeak!" and two more), name, 3.2 s | `knot`, `unknot`, `roll`, `words` | The rats knot tight into the King (`knot`). From what is drawn (not looked at). |
| 13 | The Scraper and the Quill (`scraper`, `quill`) | Together at their place, asleep | Both woken; the Scraper's line ("Klak. Klak. Skrrrrrrtch..." and two more), both names, 3.2 s | Quill: `land`, `takeoff`, `write`. Scraper: `scour` | The Quill lands beside the Scraper (`land`) as he scours the floor (`scour`). From what is drawn. Two at once: the shared script skips pairs for now. |
| 14 | The Physician (`physician`) | At his place, asleep | Hero comes into his ground; line ("Say ah." and two more), name, 3.2 s | `draw`, `diagnose`, `operate`, `rounds` | He draws his blade and looks the hero over (`draw`, `diagnose`). From what is drawn (not looked at). |
| 15 | The Censor (`censor`) | At his place, asleep | Hero comes into his ground; line "...", name, 3.2 s | `redact`, `hush`, `strike` | He draws a bar of ink across the air (`redact`). From what is drawn (not looked at). |
| 16 | The Princess (`princess`) | At her place, her swans round her | Hero comes into her ground; **no line** (doors.gd has none for her), name, 3.2 s | `vow`, `rideForm`, `eleven`, `snare` | Her vow, the swans rising (`vow`). From what is drawn (not looked at). |
| 17 | The Prince (`prince`) | At his place, asleep | Hero comes into his ground; line "No mask? Then wear mine.", name, 3.2 s | `masks`, `waltz`, `dance`, `midnight` | He throws up his masks (`masks`). From what is drawn (not looked at). |
| 18 | The Queen (`gqueen`) | In her hall of pier glasses, asleep | Hero comes into her ground; line ("Looking-glass, Looking-glass, ..."), name, 3.2 s | `glassOut`, `glassIn`, `reflect`, `shatter` | She steps out of her mirror (`glassOut`). From what is drawn. |
| 19 | The King (`gking`) | At his place, asleep | Hero comes into his ground; line "Music! Music!", name, 3.2 s | `curtains`, `decree`, `weight`, `climbOff` | The curtains drawn back, then his decree (`curtains`, `decree`). From what is drawn (not looked at). |
| 20 | The Moth (`moth`) | At her place, asleep | Hero comes into her ground; no line, name, 3.2 s | `perch`, `beat`, `land`, `eyes`, `dust` | She opens the eyes on her wings (`eyes`) and comes down with a wing beat (`beat`, `land`). From what is drawn (not looked at). |
| Endless | The Warped Wordsmith (`wsboss`) | On his boar across the arena, facing the hero | Wakes as the hero comes near, or 2.5 s after he has come down; no gate, no doors.gd line | `power`, `stomp`, `charge`, `wheel` | He rears and stamps (`stomp`), the boar facing the hero. From what is drawn (not looked at). Not through doors.gd: it would need its own hook in final_arena.gd. |

## The two questions

**What happens to the Unfinished's opening when the hero dies and comes back to him?** The boss is made again as the floor laid
him (main.gd `_retry_wake`: the boss taken off and `monsters.remake`), so his own rules start fresh: asleep in the wall. Then
`doors.reset()` sets `_met` back to false. When the hero walks into his ground again, `_intro` → `cine_intro` runs again, and
**the whole opening plays again** (5.7 s of tearing out, then the hold and the ease back).

**Can it be skipped?** **No.** Nothing in act1/unfinished_cine.gd or act1/unfinished.gd reads a press. The hero is held
(`hero.held`) while the boss tears out. The hero can still swing, but the Unfinished cannot be reached in the wall nor as he
tears out (`reachable`).
