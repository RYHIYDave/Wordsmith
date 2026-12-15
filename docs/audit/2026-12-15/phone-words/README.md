# The phone's words (the audit's `his-ring`): for his yes

Branch `fix/phone-words`, from d7941b6c. Everything here sits behind the switch PHONE_WORDS (`godot/scripts/phone_words.gd`),
which is OFF; with it off, every word is as today. The words are his: each one changed is in the table below, the old words beside
the new. The same table is in `phone_words.gd`, so his changes to the words mean changing that one file. No rulebook changed.

## The pictures (the phone's size, 1266x585, touch; `_off` today, `_on` with the switch)

| Picture | What it shows |
|---|---|
| `00_before_first_touch_today.png` | Today, on a phone before its first touch: "W A S D to MOVE", "INVENTORY (I)", LEFT CLICK, HOLD RIGHT CLICK, SPACE, the map's "M". The game only switches to the phone's words once a finger has touched the screen. With the switch on, a phone counts as touched from the start, so it shows the `_on` pictures' words from the first screen. |
| `01_title_and_map_off/on.png` | Floor 2: the place's name at the top left ("Prison Level 2" becomes "The Headsman's Yard"); the card, its name alone, HERO LEVEL under it. |
| `08_waypoint_line_off/on.png` | The waypoint's line in town: "Waypoint: to dungeon 5" becomes "Waypoint: to the Fleshmancer's Lair". |
| `01b_small_map_off/on.png` | The small map's "M" (the computer's key for the big map) is gone with touch on. |
| `02_words_box_off/on.png` | The told-words box: "E: ON" becomes "TAP TO GO ON". (Today's game shows this box only with QUEST_TALK off.) |
| `03_welcome_off/on.png` | The welcome line: "...leads to dungeon 2." becomes "...leads to the Headsman's Yard." |
| `05_longest_name_banner_off/on.png` | Floor 14, the longest name at the top left, a banner up, THUMBS_CLEAR on. |
| `06_death_screen_off/on.png` | The death screen, fallen on floor 14. |
| `07_start_screen_off/on.png` | The start screen, CONTINUE, a saved hero on floor 14, Hardcore. |
| `04_ring_line_off/on.png` | The gear screen before the ring is lit: the ring line. |

## The words (old, new, where they show)

**1. No key on a phone**
| Old | New | Where |
|---|---|---|
| (before the first touch, on a phone) LEFT CLICK, HOLD RIGHT CLICK, SPACE, "W A S D to MOVE", "INVENTORY (I)", "Press I to open your INVENTORY.", "click or M to close" | the phone's words the game already has: TAP, HOLD, SWIPE, "LEFT THUMB to MOVE", "Tap INVENTORY at the top left.", "tap to close" | everywhere, from the first screen (main.gd: a phone, the "mobile" feature, counts as touched) |
| M | (nothing, with touch on) | the small map's corner, on a floor |
| E: ON | TAP TO GO ON | the told-words box (hud.gd) |

**2. The ring line.** The ring is the wordsmith's (his ring of stones in town), not the hero's, so the line says whose.
| Old | New | Where |
|---|---|---|
| No word slots until his ring is lit. | No word slots until the wordsmith's ring is lit. | the gear screen, YOUR WORDS, before the ring is lit |

**3. A place by its own name.** His words, 15 Dec 2026: “Change the floor name to the actual in game name of the area”. Where a
line names ONE floor by its number, it now names it as the floor's card does. The names come from the one table the cards are
drawn from (`hud.json` floor_cards for floors 1 to 5, else the floor's own layout title, as `hud.gd floor_card_for` does). There
is no second list. Inside a sentence a name that begins with "The" is said "the", the game's own way ("the Ledge Road", "the
Pinewood"). At the start of a line it keeps its "The".

| Old | New | Where |
|---|---|---|
| Prison Level 2 (each floor's "level" title) | The Headsman's Yard (its name) | the place's name at the top left |
| Prison Level 2 cleared. / The Sunken Fen, Level 10 cleared. | The Headsman's Yard cleared. / The Drowned Eye cleared. | the "cleared" lines as the way is taken |
| PRISON LEVEL 2 (the card's small line, above HERO LEVEL 2) | (gone: the card is the name alone; HERO LEVEL N moves up into its place) | the floor's card as he comes in |
| Waypoint: to dungeon %d | Waypoint: to the Fleshmancer's Lair | the waypoint's line in town |
| Lost: what you found in dungeon %d (...) | Lost: what you found in the Fleshmancer's Lair (...) | the death note, Hardcore's losses |
| Welcome back. The gate leads to dungeon %d. | Welcome back. The gate leads to the Headsman's Yard. | the welcome line |
| Welcome back. The waypoint leads to dungeon %d. | Welcome back. The waypoint leads to the Crier's Square. | the welcome line |
| Welcome back. The stairs lead to dungeon 1. | Welcome back. The stairs lead to the Warden's Tomb. | the welcome line |
| %s, level %d, dungeon %d%s | Warrior, level 3, the Physician's Theatre, Hardcore | the start screen, CONTINUE |
| level %d, dungeon %d%s | level 3, the Physician's Theatre, Hardcore | a saved hero's line |
| Fell in dungeon %d | Fell in the Physician's Theatre | the death screen |
| You wake in dungeon 1. | You wake in the Warden's Tomb. | the death screen, the death note |
| Back to dungeon 1 | Back to the Warden's Tomb | the death screen's button |
| RESPAWN IN DUNGEON 1 | RESPAWN IN THE WARDEN'S TOMB | the ad revive's button (the ad revive is off) |
| No word found yet. The first lies in a satchel, half way through the first dungeon. | ... half way through the Warden's Tomb. | the Lexicon, the gear screen, the start screen |

**The card's small line.** It is gone with the switch on. His words, shown "PRISON, FLOOR 2": “No, I don't want anything to say
floor 2, prison yard 2. No, just name it the fucking name.” The card is the floor's name alone. Under it stands HERO LEVEL N, the
hero's level, not the place's. Endless levels still put their counter ("Endless 3") on the card, as below.

**The quests.** No quest line, banner, quest-list line or giver's words names a floor by its number. All of them already name
places ("the Ledge Road", "the Sunken Fen"), so none is changed.

**What may keep a number** (not a place with a name, or not the launch game):
- lines that count: "%d dungeons cleared, %d monsters slain" (the death screen)
- the hero's own level: HERO LEVEL N, LV N, "Level %d!", "Needs level %d"
- endless mode's own counter and depth: "Endless %d" (on its card, the waypoint, the death screen), "Depth %d" / "DEPTH %d" / "CONFIRM DEPTH %d" (the Rim's delve)
- the testers' hidden pages, tools not the game: the Boss Door's list "FLOOR %d", LEVEL SELECT
- two lines that can no longer show, every floor 1 to 20 being in the game: "(Floor %d is not in the Godot version yet.)" (main.gd)
  and "(Floor 16 is not in the Godot version yet.)" (city_stair.gd). Both are left.

**Lines that count places or need a bare number, as they are today. None changed.** Proposals only:
| Today | Where | Proposal |
|---|---|---|
| "%d dungeons cleared, %d monsters slain" | the death screen | It meets "Fell in the Physician's Theatre" on the same screen, so "dungeon" stands beside a name. "%d floors cleared" would agree with the Boss Door. |
| "FLOOR %d" | the Boss Door's list, under each boss | keep |
| "Endless %d", "each level harder", "Each level is one of the floors, chosen at random" | endless mode's levels, its card, its line | keep: an endless level is its own thing |
| "Depth %d", "DEPTH %d", "CONFIRM DEPTH %d" | the Shaft's Rim's delve | keep: a tier, not a place |
| "HERO LEVEL %d", "LEVEL %d", "Level %d!" | the hero's level | keep |
| "ON A DUNGEON", "Burn up to three spare words into this dungeon.", "BURNED INTO THE DUNGEON", "...a dungeon of its own...", "...change the dungeon itself." | the endless gate (an endless level) | It meets "Every level past this gate" in one line. Propose "level" for these five. |
| "%d%% increased gold found on this level." / "...magic find on this level." | gate words | keep |

**What fits (the pictures).**
- The longest name, "The Physician's Theatre", fits at the top left with the move lesson's banner up beside it and THUMBS_CLEAR
  on (the flask under it): `05_longest_name_banner_on.png`. It is shorter than today's "The House of Quiet, Level 14".
- The start screen's CONTINUE line with the longest name and Hardcore fits on one line: `07_start_screen_on.png`.
- The death screen fits: `06_death_screen_on.png`.
- The welcome line takes two rows: `03_welcome_on.png`.

## Not sure / not done
- **On a real phone.** "A phone counts as touched from the start" uses Godot's "mobile" feature (Android and iOS builds). This
  machine is not a phone, so the check can only test that it is false here. A real phone has not been tried.
- **A phone with a mouse or keyboard plugged in.** The game goes back to the computer's words as today, on the first real mouse
  click.
- **Final arena.** A fall in the final arena (floor 0) has no name in the table, so its line stays as today.
- **Endless levels.** "... cleared." lines in endless mode use the floor's own name, as its card does there too. Not pictured.
