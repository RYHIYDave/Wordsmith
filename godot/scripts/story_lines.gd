## THE STORY'S LINES: 17 lines in 10 places that give the story a beginning and an end (docs/story/2026-12-15_story_lines.md, on
## the branch launch/story-lines: drafted at his pick of 15 Dec 2026, “Draft them for me to read (Recommended)”, from the game's own
## lines and his own words and design pages). ON (STORY_LINES) since 15 Dec 2026: the 17 lines shown to him and asked whether they
## go in, his pick: “Yes, all 17 (Recommended)”; of the hero, “Yes, the caravan's guard (Recommended)”; of the Warped Wordsmith's
## fall, “A: no tie (Recommended)”. Off, every text is as before, to the letter. `--storylines=1` (or `0`) turns it for a run
## (main.gd _ready, through main._arg: no game script reads the command line).
## EVERY WORD IS IN ONE FILE, assets/story/lines.json, so that a change of his to the words is that file's change alone; its keys
## `pickOpening` ("guard": the hero the caravan's guard, a new fact; "plain": nothing new said of the hero) and `pickWarpedFall`
## ("A", "B") choose between the drafts; his picks, 15 Dec 2026: “Yes, the caravan's guard (Recommended)”, “A: no tie (Recommended)”.
## The places (the document's table, entries 1 to 12):
##   1  "opening"     the first time in town, a new game (main.gd _arrived): its two lines as one message
##   2  "cult"        the wordsmith's first errand (town.gd talk): in the message lines as he gives it (not in his box: see below)
##   3  "order"       the mystic reads the Muster Roll (act1/quest610.gd _roll_given): in the message lines as she reads it
##   4  "wayHome"     the way out opening on floors 11 to 15 (main.gd say_way): in place of "The siege magic falters. ..."
##   5  "censorFall"  the Censor's fall, as his book bursts (act2/censor.gd died)
##   6  "mothTop"     the Moth waking to him on the Tower Top, the trapdoor slamming (act3/tower.gd)
##   7  "mothFall"    the Moth's fall (act3/moth.gd died)
##   8  "ending"      after floor 20, between "... Level 20 cleared." and "Endless mode is open ..." (main.gd open_endless)
##   9  (the four townsfolk after floor 20: not here; the sound helper's, fix/town-lines-20, switch TOWN_AFTER_20)
##  10  "firstShard"  the first Tablet Shard taken (shards.gd taken)
##  11  "warpedDown"  at the bottom of the shaft, once the arena's big title has gone (final_arena.gd)
##  12  "warpedFall"  the Warped Wordsmith undone (final_arena.gd)
## EACH SAID ONCE, NEVER TWICE: what has been said is kept in the hero's run (loot.story_said, the save's `storySaid`), not in what
## outlasts him, as each hero is to keep a save of his own; a hero carried on from a save made before these lines counts as told
## what he is already past (save.gd restore_run, said_before). Place 4 is words in place of words, said as often as theirs.
## PLACES 2 AND 3 ARE IN THE MESSAGE LINES, NOT IN THE BOX OVER THE GIVER'S HEAD (the draft's table had them there): the box grows
## upward from over the head, and with the line in it the top rows went up under the quest's banner at the top of the screen, the
## new line hidden (the pictures, docs/story/2026-12-15_pictures, 15 Dec 2026); so each box stays as it is today.
extends RefCounted

const FILE := "res://assets/story/lines.json"

static var STORY_LINES := true
## THE ENDING'S OWN CARD (ending_card.gd). ON since 15 Dec 2026: shown its picture and the givers' boxes, and asked how the story
## is shown, his pick: “Both (Recommended)” (the option read: "The ending gets its own card, and the banner steps aside for the
## speech boxes. The story's other lines stay as the small cyan message lines."). `--endingcard=1` (or `0`) for a run (main.gd
## _ready)
static var ENDING_CARD := true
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
	# (THE QUESTS, ONE FLOOR EACH: a floor's line that stands alone)
	var own: String = preload("res://scripts/quests_one_floor.gd").story(key)
	return [own if own != "" else str(d.get(key, ""))]


## Whether this place's lines are to be said now: on, and not said before by this hero; marked said as it answers yes.
static func once(loot, key: String) -> bool:
	if not on() or loot == null or loot.story_said.has(key):
		return false
	loot.story_said[key] = true
	return true


## Says a place's lines in the message lines, once: a place of two lines (the opening, the ending) as ONE message, its two lines one
## after the other in it. (The message lines show the newest on top: said as two, the second would stand above the first, and read
## first; as one, it reads in order and stays up as long as both, 2.5 s and 0.08 s a letter.)
## (`words`: another key's words said in this place, the place counted as told as ever: the Censor painted anew)
static func say_once(loot, key: String, color: Color, words := "") -> bool:
	if not once(loot, key):
		return false
	var t := text(words if words != "" else key)
	if t != "":
		loot.say(t, color)
	return true


## A place's lines as the one message they are said as.
static func text(key: String) -> String:
	if key == "mothTop" and preload("res://scripts/anew.gd").on("moth"):
		return "Here is what the hush was: a thing grown fat on every word stolen below."
	if key == "mothFall" and preload("res://scripts/anew.gd").on("moth"):
		return "The Moth comes apart without a sound, and every word it swallowed flies home."
	return " ".join(lines(key).filter(func(l): return str(l) != ""))


## PLACES 2 AND 3 BACK IN THE GIVERS' BOXES, as the draft had them: only with lines.json `inBoxes` true AND hud.gd TALK_CLEAR on (the
## quest's banner stepping aside while a giver speaks, so the taller box is not run under it); else in the message lines.
static func in_boxes() -> bool:
	return on() and bool(D().get("inBoxes", false)) and preload("res://scripts/hud.gd").TALK_CLEAR


## The wordsmith's errand, `ask` as town.gd has it ("The wordsmith: \"...\""), with the cult's line first inside its quote; once.
static func with_cult(loot, ask: String) -> String:
	if not in_boxes() or not once(loot, "cult"):
		return ask
	var a := ask.find("\"")
	return ask if a < 0 else ask.substr(0, a + 1) + str(lines("cult")[0]) + " " + ask.substr(a + 1)


## The mystic's reading of the roll with the Order's line last inside her quote; once.
static func with_order(loot, given: String) -> String:
	if not in_boxes() or not once(loot, "order"):
		return given
	var b := given.rfind("\"")
	return given if b <= 0 else given.substr(0, b) + " " + str(lines("order")[0]) + given.substr(b)


## Whether the ending is to be shown on its own card (main.gd endless_fanfare) rather than said in the message lines.
static func ending_on_card() -> bool:
	return on() and ENDING_CARD


## THE WAY OUT OPENING on floors 11 to 15: the line in place of the siege's, which ended on floor 10.
static func way_home(depth: int, today: String) -> String:
	return str(lines("wayHome")[0]) if on() and depth >= 11 and depth <= 15 else today


## A save from before these lines: what the hero is already past counts as told (save.gd restore_run). How far he is, from what
## his run keeps, either of two for each: the errand given (loot.quest_given); floor 15 beaten, loot.cleared 15 or more, or the way on
## to 16 his (main.way_depth, the save's "way");
## floor 20 beaten, endless mode open to him (main.endless, the save's "endless": main.gd open_endless, as the last floor's way is
## taken), or loot.cleared 20 or more (it is the deepest floor come into, less one: 19 just after floor 20 is beaten, more once an
## endless level is cleared).
static func said_before(loot, main) -> Dictionary:
	var s := {}
	if loot.quest_given:
		s["opening"] = true
		s["cult"] = true
	if int(loot.cleared) >= 15 or int(main.way_depth) >= 16:
		s["censorFall"] = true
	if int(loot.cleared) >= 20 or int(main.endless) > 0:
		s["mothTop"] = true
		s["mothFall"] = true
		s["ending"] = true
	return s
