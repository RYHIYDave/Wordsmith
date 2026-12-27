## THE PHONE'S WORDS (the launch audit's finding `his-ring`, "Computer wording is left on the phone"; the dispatcher's job of 15 Dec
## 2026, at his pick "Yes, small fixes (Recommended)"). ON (PHONE_WORDS) since 15 Dec 2026: shown the words' pictures twice; of
## the one name for a place, “Change the floor name to the actual in game name of the area”, and, shown the names with a numbered
## line on the card, “No, I don't want anything to say floor 2, prison yard 2.”, the name alone wanted; told then that the
## card is the name alone and that the two smaller fixes go out with it that evening. Off, every text is as before, to the
## letter. `--phonewords=1` (or `0`) for a run (main.gd _ready, through main._arg: no game script reads the command line).
## The words are his: every one changed is in the table below and in docs/audit/2026-12-15/phone-words/README.md.
##   1. NO KEY OR MOUSE BUTTON NAMED ON A PHONE. The game already says the phone's way once a finger has touched the screen
##      (touch.gd `on`); before the first touch a phone showed the computer's words (LEFT CLICK, HOLD RIGHT CLICK, SPACE, "click
##      or M to close", "Press I"). On, a phone (the "mobile" feature: Android, iOS) counts as touched from the start (main.gd).
##      The small map's "M" is not drawn with touch on (minimap.gd); the told-words box's "E: ON" reads "TAP TO GO ON" (hud.gd).
##   2. THE RING LINE: the ring is the wordsmith's, not the hero's, so it says so (inventory.gd).
##   3. A PLACE BY ITS OWN NAME (his words, 15 Dec 2026: “Change the floor name to the actual in game name of the area”): where a
##      line names one floor by its number, it names it as its card does ("The Headsman's Yard"): NAMED, place_of, card_line.
##      Lines that count floors or need a bare number are left as they are.
extends RefCounted

static var PHONE_WORDS := true

## (2) the ring's line, old -> new
const RING := {"No word slots until his ring is lit.": "Rune slots open once the wordsmith's ring of stones is lit."}

## (3) every line that names ONE floor by its number, old -> {new, arg, floor, form}: said with that floor's own name, as its card has
## it (name_of: hud.json floor_cards, else the floor's layout title, the same two the card itself is drawn from: hud.gd floor_card_for).
## `arg`: which of the line's values is the floor's number (-1: the line names floor `floor`). `form`: "running" puts a name that
## begins with "The" as "the" (the game's own way inside a sentence: "the Ledge Road"), "upper" all in capitals.
const NAMED := {
	"%s, level %d, dungeon %d%s": {"new": "%s, level %d, %s%s", "arg": 2, "form": "running"},
	"level %d, dungeon %d%s": {"new": "level %d, %s%s", "arg": 1, "form": "running"},
	"Welcome back. The gate leads to dungeon %d.": {"new": "Welcome back. The gate leads to %s.", "arg": 0, "form": "running"},
	"Welcome back. The waypoint leads to dungeon %d.": {"new": "Welcome back. The waypoint leads to %s.", "arg": 0, "form": "running"},
	"Welcome back. The stairs lead to dungeon 1.": {"new": "Welcome back. The stairs lead to %s.", "arg": -1, "floor": 1, "form": "running"},
	"Fell in dungeon %d": {"new": "Fell in %s", "arg": 0, "form": "running"},
	"You wake in dungeon 1.": {"new": "You wake in %s.", "arg": -1, "floor": 1, "form": "running"},
	"You wake in dungeon 1. ": {"new": "You wake in %s. ", "arg": -1, "floor": 1, "form": "running"},
	"Back to dungeon 1": {"new": "Back to %s", "arg": -1, "floor": 1, "form": "running"},
	"RESPAWN IN DUNGEON 1": {"new": "RESPAWN IN %s", "arg": -1, "floor": 1, "form": "upper"},
	"E: Waypoint: to dungeon %d": {"new": "E: Waypoint: to %s", "arg": 0, "form": "running"},
	"what you found in dungeon %d (%s)": {"new": "what you found in %s (%s)", "arg": 0, "form": "running"},
	"No word found yet. The first lies in a satchel, half way through the first dungeon.": {"new": "No word found yet. The first lies in a satchel, half way through %s.", "arg": -1, "floor": 1, "form": "running"},
}

static var _names := {}


## Floor `n`'s own name, as its card has it ("The Headsman's Yard"); "" if it has none.
static func name_of(n: int) -> String:
	if _names.has(n):
		return _names[n]
	var nm := ""
	var H = JSON.parse_string(FileAccess.get_file_as_string("res://assets/hud/hud.json")) if FileAccess.file_exists("res://assets/hud/hud.json") else null
	var c = H.get("floor_cards", {}).get("floor%d" % n) if H is Dictionary else null
	if c is Dictionary:
		nm = str(c.get("name", ""))
	else:
		var path := "res://assets/floor%d/layout.json" % n
		if FileAccess.file_exists(path):
			var d = JSON.parse_string(FileAccess.get_file_as_string(path))
			if d is Dictionary and d.get("title") is Dictionary:
				nm = str(d["title"].get("name", ""))
	_names[n] = nm
	return nm


## A name in running text: "The Headsman's Yard" as "the Headsman's Yard".
static func running(nm: String) -> String:
	return "the " + nm.substr(4) if nm.begins_with("The ") else nm


## A line that names one floor by its number, `args` its values: with the switch on and a name to be had, the floor's own name in
## the number's place; else the line as it was, to the letter.
static func f(old: String, args: Array = []) -> String:
	var today: String = old % args if not args.is_empty() else old
	if not PHONE_WORDS or not NAMED.has(old):
		return today
	var e: Dictionary = NAMED[old]
	var n: int = int(e.get("floor", 1)) if int(e["arg"]) < 0 else int(args[int(e["arg"])])
	var nm := name_of(n)
	if nm == "":
		return today
	nm = nm.to_upper() if str(e["form"]) == "upper" else running(nm)
	var a := args.duplicate()
	if int(e["arg"]) >= 0:
		a[int(e["arg"])] = nm
	else:
		a.append(nm)
	return str(e["new"]) % a


## (3) The place's name at the top left and in its "cleared" line: the floor's own name (its title's `name`); else its title's level.
static func place_of(tt: Dictionary) -> String:
	if PHONE_WORDS and str(tt.get("name", "")) != "":
		return str(tt["name"])
	return str(tt.get("level", ""))


## (3) The small line under the floor's name on its card ("Prison Level 2"): with the switch on, none (the card is the name alone;
## HERO LEVEL under it stays, the hero's own); else as it is.
static func card_line(level: String) -> String:
	if not PHONE_WORDS:
		return level
	# (his words, 15 Dec 2026, shown "PRISON, FLOOR 2": “No, I don't want anything to say floor 2, prison yard 2. No, just name it
	# the fucking name.”: the card is its name alone, the small line gone)
	return ""


## (1) the told-words box's last line
const GO_ON := {"E: ON": "TAP TO GO ON"}


static func on() -> bool:
	return PHONE_WORDS


## A line as the game shows it: with the switch on, its new words if it is in one of the tables; else as it is, to the letter.
static func t(s: String) -> String:
	if not PHONE_WORDS:
		return s
	if RING.has(s):
		return RING[s]
	return s


## (1) Whether a phone counts as touched from the start (main.gd): on, and a phone.
static func phone_from_start() -> bool:
	return PHONE_WORDS and OS.has_feature("mobile")
