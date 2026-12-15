# The phone's words (the audit's `his-ring`): for his yes

Branch `fix/phone-words`, from d7941b6c. Everything here sits behind the switch PHONE_WORDS (`godot/scripts/phone_words.gd`),
which is OFF; with it off, every word is as today. The words are his: each one changed is in the table below, the old words beside
the new. The same table is in `phone_words.gd`, so his changes to the words mean changing that one file. No rulebook changed.

## The pictures (the phone's size, 1266x585, touch; `_off` today, `_on` with the switch)

| Picture | What it shows |
|---|---|
| `00_before_first_touch_today.png` | Today, on a phone before its first touch: "W A S D to MOVE", "INVENTORY (I)", LEFT CLICK, HOLD RIGHT CLICK, SPACE, the map's "M". The game only switches to the phone's words once a finger has touched the screen. With the switch on, a phone counts as touched from the start, so it shows the `_on` pictures' words from the first screen. |
| `01_title_and_map_off/on.png` | A floor's card and the place's name at the top left: "Prison Level 2" becomes "Prison Floor 2". |
| `01b_small_map_off/on.png` | The small map's "M" (the computer's key for the big map) is gone with touch on. |
| `02_words_box_off/on.png` | The told-words box: "E: ON" becomes "TAP TO GO ON". (Today's game shows this box only with QUEST_TALK off.) |
| `03_welcome_off/on.png` | The welcome line: "...leads to dungeon 2." becomes "...leads to floor 2." |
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

**3. One name for a place.** The four names were floor, level, dungeon and depth.
- **floor**: quests and the Boss Door ("FLOOR %d").
- **level**: the floors' titles ("Prison Level 2", "The Undercity, Level 12"), but also the hero's level and endless mode's levels.
- **dungeon**: the welcome line, the start screen's save line, the death screen, the endless gate.
- **depth**: a delve's tier at the Shaft's Rim, which is not a place.

To keep: **floor**. It is what the quests and the Boss Door already say, and his rulebook speaks of floors. "Level" stays for the hero's level and for an endless level (the endless card's own word: "Each level is one of the floors"); "depth" stays a delve's tier.
| Old | New | Where |
|---|---|---|
| Prison Level N / ..., Level N (every floor's title) | Prison Floor N / ..., Floor N | the floor's card as he comes in, the place's name at the top left, "... cleared." lines |
| Welcome back. The gate leads to dungeon %d. | Welcome back. The gate leads to floor %d. | the welcome line |
| Welcome back. The waypoint leads to dungeon %d. | Welcome back. The waypoint leads to floor %d. | the welcome line |
| Welcome back. The stairs lead to dungeon 1. | Welcome back. The stairs lead to floor 1. | the welcome line |
| %s, level %d, dungeon %d%s | %s, level %d, floor %d%s | the start screen, CONTINUE |
| level %d, dungeon %d%s | level %d, floor %d%s | the start screen, a saved hero's line |
| Fell in dungeon %d | Fell on floor %d | the death screen |
| %d dungeon%s cleared, %d monsters slain | %d floor%s cleared, %d monsters slain | the death screen |
| You wake in dungeon 1. | You wake on floor 1. | the death screen |
| Back to dungeon 1 | Back to floor 1 | the death screen's button |
| You wake in dungeon 1. (with what follows) | You wake on floor 1. | the death note |
| RESPAWN IN DUNGEON 1 | RESPAWN ON FLOOR 1 | the ad revive's button (the ad revive is off) |
| No word found yet. The first lies in a satchel, half way through the first dungeon. | ... half way through the first floor. | the Lexicon, the gear screen and the start screen |
| ON A DUNGEON | ON A LEVEL | a gate word's card (endless gate) |
| Burn up to three spare words into this dungeon. They are used up. | ... into this level. ... | the endless gate |
| BURNED INTO THE DUNGEON | BURNED INTO THE LEVEL | the endless gate |
| "Every level past this gate is a dungeon of its own, and each goes deeper than the last. ..." | "Every level past this gate is a floor of its own, and each goes deeper than the last. ..." | the endless gate, the wordsmith's help |
| "... Chains, Siege, Toll and Crown change the dungeon itself." | "... change the level itself." | the endless gate, the wordsmith's help |

## Not sure / not done
- **On a real phone.** "A phone counts as touched from the start" uses Godot's "mobile" feature (Android and iOS builds). This
  machine is not a phone, so the check can only test that it is false here. A real phone has not been tried.
- **A phone with a mouse or keyboard plugged in.** The game goes back to the computer's words as today, on the first real mouse
  click.
- **Not pictured:** the death screen, the start screen's CONTINUE line and the endless gate lines. The check tests their strings
  only.
- **The table and the floors.** The table changes only strings whose words name a floor. Endless mode's "each level harder"
  lines keep "level" by design.
