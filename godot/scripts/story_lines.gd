## THE STORY'S LINES: 17 lines in 10 places that give the story a beginning and an end (docs/story/2026-12-15_story_lines.md, on
## the branch launch/story-lines: drafted at his pick of 15 Dec 2026, “Draft them for me to read (Recommended)”, from the game's own
## lines and his own words and design pages). OFF (STORY_LINES) until he has read them and said yes: off, every text is as before,
## to the letter. `--storylines=1` turns it on for a run (main.gd _ready, through main._arg: no game script reads the command line).
## EVERY WORD IS IN ONE FILE, assets/story/lines.json, so that a change of his to the words is that file's change alone; its keys
## `pickOpening` ("guard": the hero the caravan's guard, a new fact; "plain": nothing new said of the hero) and `pickWarpedFall`
## ("A", "B") choose between the drafts, and `townLinesOn` lets the four townsfolk lines be heard after floor 20: OFF until their
## recordings exist, and even on, a line with no recording of its own is never said (no line shown without its voice).
## The places (the document's table, entries 1 to 12):
##   1  "opening"     the first time in town, a new game (main.gd _arrived): its two lines as one message
##   2  "cult"        the wordsmith's first errand (town.gd talk): one line before it, in the same box over his head
##   3  "order"       the mystic reads the Muster Roll (act1/quest610.gd _roll_given): at the end of her quote
##   4  "wayHome"     the way out opening on floors 11 to 15 (main.gd say_way): in place of "The siege magic falters. ..."
##   5  "censorFall"  the Censor's fall, as his book bursts (act2/censor.gd died)
##   6  "mothTop"     the Moth waking to him on the Tower Top, the trapdoor slamming (act3/tower.gd)
##   7  "mothFall"    the Moth's fall (act3/moth.gd died)
##   8  "ending"      after floor 20, between "... Level 20 cleared." and "Endless mode is open ..." (main.gd open_endless)
##   9  "town"        the four townsfolk after floor 20, one of each one's six passing lines swapped (speech.gd _tags)
##  10  "firstShard"  the first Tablet Shard taken (shards.gd taken)
##  11  "warpedDown"  going down to the last fight (main.gd enter_final)
##  12  "warpedFall"  the Warped Wordsmith undone (final_arena.gd)
## EACH SAID ONCE, NEVER TWICE: what has been said is kept in the hero's run (loot.story_said, the save's `storySaid`), not in what
## outlasts him, as each hero is to keep a save of his own; a hero carried on from a save made before these lines counts as told
## what he is already past (save.gd restore_run, said_before). Places 3 and 4 are words in place of words, said as often as theirs.
extends RefCounted

const FILE := "res://assets/story/lines.json"

static var STORY_LINES := false
static var _d = null


static func D() -> Dictionary:
	if _d == null:
		_d = {}
		if FileAccess.file_exists(FILE):
			var j = JSON.parse_string(FileAccess.get_file_as_string(FILE))
			if j is Dictionary:
				_d = j
	return _d


static func on() -> bool:
	return STORY_LINES and not D().is_empty()


## A place's line(s), its pick made: an Array of the lines to say there, in order.
static func lines(key: String) -> Array:
	var d := D()
	match key:
		"opening":
			var o: Dictionary = d.get("opening", {})
			return [str(o.get(str(d.get("pickOpening", "guard")), o.get("guard", ""))), str(o.get("second", ""))]
		"ending":
			return (d.get("ending", []) as Array).duplicate()
		"warpedFall":
			var w: Dictionary = d.get("warpedFall", {})
			return [str(w.get(str(d.get("pickWarpedFall", "A")), w.get("A", "")))]
	return [str(d.get(key, ""))]


## Whether this place's lines are to be said now: on, and not said before by this hero; marked said as it answers yes.
static func once(loot, key: String) -> bool:
	if not on() or loot == null or loot.story_said.has(key):
		return false
	loot.story_said[key] = true
	return true


## Says a place's lines in the message lines, once: a place of two lines (the opening, the ending) as ONE message, its two lines one
## after the other in it. (The message lines show the newest on top: said as two, the second would stand above the first, and read
## first; as one, it reads in order and stays up as long as both, 2.5 s and 0.08 s a letter.)
static func say_once(loot, key: String, color: Color) -> bool:
	if not once(loot, key):
		return false
	var t := text(key)
	if t != "":
		loot.say(t, color)
	return true


## A place's lines as the one message they are said as.
static func text(key: String) -> String:
	return " ".join(lines(key).filter(func(l): return str(l) != ""))


## THE WORDSMITH'S FIRST ERRAND with the cult's line before it, in the one box (a second box would put the first out at once):
## `ask` as town.gd has it, "The wordsmith: \"...\"", the line set inside its quote, first.
static func with_cult(loot, ask: String) -> String:
	if not once(loot, "cult"):
		return ask
	var a := ask.find("\"")
	return ask if a < 0 else ask.substr(0, a + 1) + str(lines("cult")[0]) + " " + ask.substr(a + 1)


## THE MUSTER ROLL READ: the Order's line at the end of the mystic's quote (said as often as her words are; nothing else changed).
static func with_order(given: String) -> String:
	if not on():
		return given
	var b := given.rfind("\"")
	return given if b <= 0 else given.substr(0, b) + " " + str(lines("order")[0]) + given.substr(b)


## THE WAY OUT OPENING on floors 11 to 15: the line in place of the siege's, which ended on floor 10.
static func way_home(depth: int, today: String) -> String:
	return str(lines("wayHome")[0]) if on() and depth >= 11 and depth <= 15 else today


## THE FOUR IN TOWN after floor 20: their six passing lines, one swapped for the story's, its recording there; else as they are.
static func town_lines(main, who: String, all: Array, voiced: Dictionary) -> Array:
	if not on() or not bool(D().get("townLinesOn", false)) or main == null or main.loot == null or int(main.loot.cleared) < 20:
		return all
	var t: Dictionary = D().get("town", {}).get(who, {})
	var line := str(t.get("line", ""))
	if line == "" or not voiced.has(line):
		return all
	var out := all.duplicate()
	var i := out.find(str(t.get("inPlaceOf", "")))
	if i < 0:
		return all
	out[i] = line
	return out


## A save from before these lines: what the hero is already past counts as told (save.gd restore_run).
static func said_before(loot) -> Dictionary:
	var s := {}
	if loot.quest_given:
		s["opening"] = true
		s["cult"] = true
	if int(loot.cleared) >= 15:
		s["censorFall"] = true
	if int(loot.cleared) >= 20:
		s["mothTop"] = true
		s["mothFall"] = true
		s["ending"] = true
	return s
