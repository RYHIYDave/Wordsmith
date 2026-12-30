## WHAT THEY SAY IN TOWN, THE PORTAL RUN'S (portal_run.gd PORTAL_RUN). Every line is in assets/story/town_talk.json (the wordsmith's list by list; the
## armourer's, the mystic's, the stranger's) and has the owner's yes. Nothing is said that is not in it.
##   HOW A LINE IS WRITTEN. 26 Dec 2026, his words: “There’s no frame of reference for half the stuff he says.  Don’t use it or them, be specific”. Every line
##     says by itself what it is about, by name: {boss}, {place}, {word} are filled in (`_filled`).
##   A TALK ONE TAPS THROUGH (talk_panel.gd), at the wordsmith, as one uses him. A player's first hero, before level 1: it opens BY ITSELF (OPENS): MEETS YOU, PORTAL,
##     WHAT TO DO, ONE LIFE, who the others in town are (SHOPS). A hero after a fallen one: NEXT HERO and the rules in one line
##     (REMIND). Once he has won the first level and is back (`trip`): FIRST TRIP, his question whether to show the first word (word_lesson.gd), and the ring is lit, the word given.
##   OVER HIS HEAD (speech.gd talk), one at a time: as the hero comes home, COMING HOME or BEAT A BIG BOSS; as his way to the wheel begins; before a fifth level;
##     as he gives the first word and the first meld.
##   THE OTHERS SAY NOTHING TILL THEY ARE CHOSEN: then one line, small, on their own page (inventory.gd keeper_line). 26 Dec 2026, his words: “The text
##     boxes popping up for the other people in town are way too big. … I’d like the shop keepers to wait to talk until you select them.”
##   NO LINE TWICE BEFORE ALL OF ITS LIST HAVE BEEN SAID, nor the same twice in a row (`pick`): what has been said is the player's, kept with the stash
##     (main.gd talk_said, the save's meta `townTalk`), so that a new hero hears the others. What THIS hero has been told: main.portal["talk"].
extends Node

const FILE := "res://assets/story/town_talk.json"
const PortalRun := preload("res://scripts/portal_run.gd")
## how near (tiles) he is greeted as he comes home; hears of the portal and of a big boss at the wheel, at the wordsmith
const HAIL := 7.5
const AT_WHEEL := 6.0
const AT_SMITH := 3.6
## (seconds between two of them)
const GAP := 0.9
## (a hero's first talk opens so long after the town is there; the line for his way to the wheel stands so long)
const OPENS := 1.0
const TO_THE_LIGHT := 9.0

static var _d := {}

var main
var town
var hero
var _still := 0.0
var _said_now := {}


static func D() -> Dictionary:
	if _d.is_empty():
		_d = JSON.parse_string(FileAccess.get_file_as_string(FILE))
	return _d


static func list_of(key: String) -> Array:
	var p := key.split(".")
	var L: Array = D()[p[0]][p[1]] if p.size() > 1 else D()[p[0]]
	return L.filter(func(e): return str(e["say"]) != "")


## What this hero has been told; {} never: made as it is first asked for.
static func told(main) -> Dictionary:
	var p: Dictionary = PortalRun.of(main)
	if not p.has("talk"):
		p["talk"] = {}
	return p["talk"]


## The next line of a list. `card`: the place he comes from; `boss`: who a line is about; `near`: the line for the wheel.
static func pick(main, key: String, about := {}) -> String:
	var may: Array = []
	for e in list_of(key):
		if str(e.get("if", "")) == "stash" and not main.loot.stash.any(func(it): return it != null):
			continue
		if bool(e.get("near", false)) != bool(about.get("near", false)):
			continue
		may.append(e)
	if may.is_empty():
		return ""
	var said: Array = main.talk_said.get(key, [])
	var open: Array = may.filter(func(e): return not said.has(e["say"]))
	if open.is_empty():
		var last = said.back()
		said = said.filter(func(s): return s == last or not may.any(func(e): return e["say"] == s))
		open = may.filter(func(e): return e["say"] != last or may.size() == 1)
	var one: Dictionary = open.pick_random()
	said = said.filter(func(s): return s != one["say"])
	said.append(one["say"])
	main.talk_said[key] = said
	return _filled(main, str(one["say"]), about)


## {boss}: a big boss, by his name; {place}: the level's; {word}: this hero's first word.
static func _filled(main, line: String, about: Dictionary) -> String:
	if line.contains("{word}"):
		line = line.replace("{word}", str(main.Words.word(main.loot.first_word())["name"]).to_upper())
	for q in [["{boss}", str(about.get("boss", "")).capitalize()], ["{place}", PortalRun.name_of(str(about["card"])) if str(about.get("card", "")) != "" else ""]]:
		if not line.contains(q[0]):
			continue
		var name_: String = q[1] if q[1] != "" else ("The boss" if q[0] == "{boss}" else "The dungeon")
		# (its "The" small in the middle of a line)
		var mid := name_.replace("The ", "the ") if name_.begins_with("The ") else name_
		line = (name_ + line.substr(q[0].length()) if line.begins_with(q[0]) else line).replace(q[0], mid)
	return line


# --- the talk one taps through ---

## His first, before his first level: it opens by itself.
func by_itself() -> bool:
	return due() == "met" and town.way_out != null and town.way_out.wheel != null and town.way_out.newcomer()


## Whether the screen may tell him now that the wordsmith waits (guide.gd); `how`: and how to go about it, till he has done it once.
func calls() -> bool:
	return due() != "" and not by_itself() and town.way_out.may_tell()


func how() -> bool:
	return not main.talk_said.has("tapped")


## Which of them waits for him at the wordsmith: "met", "trip", or "".
func due() -> String:
	if not main.PortalRun._his(main):
		return ""
	var T := told(main)
	if not T.get("met", false):
		return "met"
	if not T.get("trip", false) and T.get("back", false):
		return "trip"
	return ""


func hear() -> void:
	var what := due()
	var T := told(main)
	var L: Array = []
	match what:
		"met":
			if T.get("after", false):
				for k in ["next", "remind"]:
					L.append(pick(main, "wordsmith." + k))
			else:
				for k in ["meets", "portal", "todo", "life"]:
					L.append(pick(main, "wordsmith." + k))
				# (who the others in town are: a player hears it once)
				L.append_array(list_of("wordsmith.shops").map(func(e): return str(e["say"])))
			T["life"] = true
		"trip":
			L.append(pick(main, "wordsmith.trip"))
			# (a hero who set out before he was told so)
			if not T.get("life", false):
				L.append(pick(main, "wordsmith.life"))
				T["life"] = true
	if L.is_empty():
		return
	# (THE FIRST WORD'S LESSON: the same talk ends on his question, and only as it is answered has he been heard: word_lesson.gd)
	if what == "trip" and main.word_lesson.asks_first():
		main.word_lesson.ask_first(L, func(): _told(what))
		return
	# (his first, opened by itself, counts once it is over: the app closed in the middle of it, it comes again)
	if by_itself():
		preload("res://scripts/talk_panel.gd").open(main, town, "wordsmith", L, _heard)
		return
	_told(what)
	preload("res://scripts/talk_panel.gd").open(main, town, "wordsmith", L, _heard)


func _told(what: String) -> void:
	var T := told(main)
	main.talk_said["tapped"] = [1]
	T[what] = true
	main.loot.quest_given = true
	# (he has been greeted)
	T.erase("won")
	T["back"] = false
	_said_now["wordsmith"] = true
	_still = 0.0
	main.save_now()


func _heard() -> void:
	_still = 0.0
	# (level 1 won: the ring lit, his first word. What an older hero still brings, the stone, the same)
	if town != null and is_instance_valid(town) and (main.loot.quest == "heart" or main.loot.ring_due()) and town.given_at < 0.0:
		main.loot.quest_given = true
		town._do("give")
	elif town != null and is_instance_valid(town) and town.way_out != null and town.way_out.newcomer():
		# (HIS FIRST STEPS: to the wheel)
		told(main)["met"] = true
		main.loot.quest_given = true
		_said_now["wordsmith"] = true
		main.save_now()
		town.way_out.talk_over()
		told(main)["wheel"] = true
		if _say("wordsmith", pick(main, "wordsmith.portal", {"near": true})):
			main._speech.talk_line["long"] = TO_THE_LIGHT


# --- over the heads ---

func _say(who: String, line: String) -> bool:
	if line == "" or main._speech == null or not main._speech.talk(who, line):
		return false
	_still = 0.0
	_said_now[who] = true
	return true


## (loot.gd, town.gd) The one line as he gives the first word, the first meld.
static func gives(main, what: String) -> void:
	var line := pick(main, "wordsmith." + what)
	if main._speech != null and line != "":
		main._speech.talk("wordsmith", line)


func _far(who: String) -> float:
	var at = main._speech._where(town, who) if main._speech != null else null
	return hero.world.distance_to(at) if at != null else INF


## He is about to be hailed: come home, and in hearing.
func greets() -> bool:
	return due() == "" and told(main).has("won") and _far("wordsmith") < HAIL


func _process(dt: float) -> void:
	if main == null or main._speech == null or town.way_out == null:
		return
	if not main._speech.talk_line.is_empty() or main.talk_up() or main._inv.visible or not town.way_out.settled() or main._going or not hero.alive \
			or main._title != null or main._cards != null or town.way_out.stage() or main._curtain.color.a > 0.3:
		_still = 0.0
		return
	_still += dt
	if by_itself():
		if _still >= OPENS:
			hear()
		return
	if _still < GAP or town.given_at >= 0.0 and town._word_due > 0.0:
		return
	var T := told(main)
	var wait := due()
	var smith := _far("wordsmith")
	if wait == "":
		# HE COMES HOME
		if T.has("won") and smith < HAIL:
			var w: Array = T["won"]
			T.erase("won")
			_say("wordsmith", pick(main, "wordsmith.beat_big" if PortalRun.is_big(int(w[0])) else "wordsmith.home", {"card": str(w[1]), "boss": PortalRun.BIG_BOSS.get(str(w[1]), "")}))
			return
	if T.get("met", false):
		var wheel: float = town.way_out.far() if town.way_out.wheel != null else INF
		# THE WHEEL, the first time
		if not T.get("wheel", false) and wheel < AT_WHEEL:
			T["wheel"] = true
			_say("wordsmith", pick(main, "wordsmith.portal", {"near": true}))
			return
		# A FIFTH LEVEL
		var n := PortalRun.level(main)
		if PortalRun.is_big(n) and int(T.get("big", 0)) != n and (wheel < AT_WHEEL or smith < AT_SMITH):
			T["big"] = n
			_say("wordsmith", pick(main, "wordsmith.before_big", {"boss": str(PortalRun.next(main)["boss"])}))
			return


## (town.gd) The armourer gives the plain weapon to be shown how a word is burned onto it (loot.gd burn_tut_offered), in his plain old words (town.gd): his
## passing word is over with it, and what to do next waits for nothing.
func first_burn() -> void:
	_said_now["armourer"] = true
	if str(main._speech.talk_line.get("who", "")) == "armourer":
		main._speech.talk_line = {}


## (main.gd go_home) Level `n`, place `card`, won, and he on his way home.
static func won(main, n: int, card: String) -> void:
	var T := told(main)
	T["won"] = [n, card]
	if T.get("met", false):
		T["back"] = true
