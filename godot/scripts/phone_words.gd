## THE PHONE'S WORDS (the launch audit's finding `his-ring`, "Computer wording is left on the phone"; the dispatcher's job of 15 Dec
## 2026, at his pick "Yes, small fixes (Recommended)"). OFF (PHONE_WORDS) until his yes to the words and their pictures; off, every
## text is as before, to the letter. `--phonewords=1` turns it on for a run (main.gd _ready, through main._arg: no game script reads
## the command line). The words are his: every one changed is in the table below and in docs/audit/2026-12-15/phone-words/README.md.
##   1. NO KEY OR MOUSE BUTTON NAMED ON A PHONE. The game already says the phone's way once a finger has touched the screen
##      (touch.gd `on`); before the first touch a phone showed the computer's words (LEFT CLICK, HOLD RIGHT CLICK, SPACE, "click
##      or M to close", "Press I"). On, a phone (the "mobile" feature: Android, iOS) counts as touched from the start (main.gd).
##      The small map's "M" is not drawn with touch on (minimap.gd); the told-words box's "E: ON" reads "TAP TO GO ON" (hud.gd).
##   2. THE RING LINE: the ring is the wordsmith's, not the hero's, so it says so (inventory.gd).
##   3. ONE NAME FOR A PLACE: floor. "Dungeon" is gone (FLOOR_WORDS, at each line that shows it), and a floor's title says "Floor N"
##      where it said "Level N" (floor_map.gd). "Level" stays the hero's level and an endless level's; "depth" stays a delve's.
extends RefCounted

static var PHONE_WORDS := false

## (2) the ring's line, old -> new
const RING := {"No word slots until his ring is lit.": "No word slots until the wordsmith's ring is lit."}

## (3) every line that named a floor "dungeon", old -> new (each format string whole, before its numbers are put in)
const FLOOR_WORDS := {
	"RESPAWN IN DUNGEON 1": "RESPAWN ON FLOOR 1",
	"ON A DUNGEON": "ON A LEVEL",
	"Burn up to three spare words into this dungeon. They are used up.": "Burn up to three spare words into this level. They are used up.",
	"BURNED INTO THE DUNGEON": "BURNED INTO THE LEVEL",
	"\"Every level past this gate is a dungeon of its own, and each goes deeper than the last. Its boss waits at the end.\"": "\"Every level past this gate is a floor of its own, and each goes deeper than the last. Its boss waits at the end.\"",
	"\"Some words are only for the gate. Chains, Siege, Toll and Crown change the dungeon itself.\"": "\"Some words are only for the gate. Chains, Siege, Toll and Crown change the level itself.\"",
	"No word found yet. The first lies in a satchel, half way through the first dungeon.": "No word found yet. The first lies in a satchel, half way through the first floor.",
	"%s, level %d, dungeon %d%s": "%s, level %d, floor %d%s",
	"level %d, dungeon %d%s": "level %d, floor %d%s",
	"Welcome back. The gate leads to dungeon %d.": "Welcome back. The gate leads to floor %d.",
	"Welcome back. The waypoint leads to dungeon %d.": "Welcome back. The waypoint leads to floor %d.",
	"Welcome back. The stairs lead to dungeon 1.": "Welcome back. The stairs lead to floor 1.",
	"Fell in dungeon %d": "Fell on floor %d",
	"%d dungeon%s cleared, %d monsters slain": "%d floor%s cleared, %d monsters slain",
	"You wake in dungeon 1.": "You wake on floor 1.",
	"Back to dungeon 1": "Back to floor 1",
	"You wake in dungeon 1. ": "You wake on floor 1. ",
}

## (1) the told-words box's last line
const GO_ON := {"E: ON": "TAP TO GO ON"}


static func on() -> bool:
	return PHONE_WORDS


## A line as the game shows it: with the switch on, its new words if it is in one of the tables; else as it is, to the letter.
static func t(s: String) -> String:
	if not PHONE_WORDS:
		return s
	if FLOOR_WORDS.has(s):
		return FLOOR_WORDS[s]
	if RING.has(s):
		return RING[s]
	return s


## (3) A floor's title ({name, level}) with "Level N" said "Floor N"; else as it is.
static func title(tt: Dictionary) -> Dictionary:
	if not PHONE_WORDS or not tt.has("level"):
		return tt
	var out := tt.duplicate()
	out["level"] = place(str(tt["level"]))
	return out


## (3) A place's name with "Level N" said "Floor N" ("Prison Level 2", "The Undercity, Level 12"); else as it is.
static func place(s: String) -> String:
	if not PHONE_WORDS:
		return s
	return RegEx.create_from_string("\\bLevel (\\d+)").sub(s, "Floor $1", true)


## (1) Whether a phone counts as touched from the start (main.gd): on, and a phone.
static func phone_from_start() -> bool:
	return PHONE_WORDS and OS.has_feature("mobile")
