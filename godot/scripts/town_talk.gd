## WHAT THEY SAY IN TOWN, THE PORTAL RUN'S (portal_run.gd PORTAL_RUN, off). Every line is the owner's own pick, word for word: assets/story/town_talk.json
## (wordsmith: list by list; the armourer, the mystic, the stranger). Nothing is said that is not in it.
##   A TALK ONE TAPS THROUGH (talk_panel.gd), at the wordsmith, as one uses him; a hero's very first, before level 1, opens BY ITSELF (OPENS): the first visit (`met`: one line each of MEETS YOU, or NEXT HERO after a
##     fallen one, PORTAL, RANDOM, WHAT TO DO, THE BOSS; what he brings is handed in after it); and once he has been through the portal and is back
##     (`trip`: FIRST TRIP, ONE LIFE).
##   OVER THE HEADS (speech.gd talk), one at a time: as he comes home, the wordsmith's COMING HOME or BEAT A BIG BOSS; the first time he comes near the
##     wheel; before a fifth level; as the wordsmith gives the first word and the first meld; and each of the four as he comes near, once a visit.
##   ONCE TO EACH HERO (`once`), each said by its `who`: `burns`, the armourer's, as he gives the plain weapon to be shown how a word is burned onto it (loot.gd
##     burn_tut_offered: home from level 3 or a later one, a word to spare); `camp` and `rim`: the first time in each of these towns.
##   A PLACE WITHOUT A LINE YET ("say": "") is as if it were not there: nothing is shown.
##   NO LINE TWICE BEFORE ALL OF ITS LIST HAVE BEEN SAID, nor the same twice in a row (`pick`): what has been said is the player's, kept with the stash
##     (main.gd talk_said, the save's meta `townTalk`), so that a new hero hears the others. What THIS hero has been told: main.portal["talk"].
extends Node

const FILE := "res://assets/story/town_talk.json"
const PortalRun := preload("res://scripts/portal_run.gd")
## how near (tiles) he is greeted as he comes home; hears of the portal and of a big boss at the wheel, at the wordsmith; has a passing word
const HAIL := 7.5
const AT_WHEEL := 6.0
const AT_SMITH := 3.6
const PASSING := 3.2
## (levels before one who has a single line says it again)
const ONLY_ONE := 3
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
var _near := {}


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


## The next line of a list. `won`: the level just won; `card`: its place; `big`: the level a big boss's line is said before; `near`: the line for the wheel.
static func pick(main, key: String, about := {}) -> String:
	var may: Array = []
	for e in list_of(key):
		if e.has("not_after") and str(about.get("card", "")) == str(e["not_after"]):
			continue
		if str(e.get("if", "")) == "stash" and not main.loot.stash.any(func(it): return it != null):
			continue
		if e.has("level") != (int(about.get("big", 0)) == int(e.get("level", 5)) and key == "wordsmith.before_big"):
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
	var first: Array = open.filter(func(e): return bool(e.get("first", false)))
	var one: Dictionary = first[0] if not first.is_empty() and not said.any(func(s): return may.any(func(e): return e["say"] == s)) else open.pick_random()
	said = said.filter(func(s): return s != one["say"])
	said.append(one["say"])
	main.talk_said[key] = said
	return str(one["say"]).replace("Level 7", "Level %d" % int(about.get("won", 7)))


## ONE LIFE: the two that tell it, one after the other; the next hero after them the third; and round.
static func one_life(main) -> Array:
	var key := "wordsmith.life"
	var all: Array = list_of(key)
	var said: Array = main.talk_said.get(key, [])
	if said.size() == 2:
		main.talk_said[key] = said + [all[2]["say"]]
		return [all[2]["say"]]
	main.talk_said[key] = [all[0]["say"], all[1]["say"]]
	return main.talk_said[key].duplicate()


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
			L.append(pick(main, "wordsmith.next" if T.get("after", false) else "wordsmith.meets"))
			for k in ["portal", "random", "todo", "boss"]:
				L.append(pick(main, "wordsmith." + k))
		"trip":
			L.append(pick(main, "wordsmith.trip"))
			L.append_array(one_life(main))
	if L.is_empty():
		return
	# (his first, opened by itself, counts once it is over: the app closed in the middle of it, it comes again)
	if by_itself():
		preload("res://scripts/talk_panel.gd").open(main, town, "wordsmith", L, _heard)
		return
	main.talk_said["tapped"] = [1]
	T[what] = true
	main.loot.quest_given = true
	# (he has been greeted)
	T.erase("won")
	T["back"] = false
	_said_now["wordsmith"] = true
	main.save_now()
	preload("res://scripts/talk_panel.gd").open(main, town, "wordsmith", L, _heard)


func _heard() -> void:
	_still = 0.0
	# (what he brings, given: the stone)
	if town != null and is_instance_valid(town) and main.loot.quest == "heart" and town.given_at < 0.0:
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
			_say("wordsmith", pick(main, "wordsmith.beat_big" if PortalRun.is_big(int(w[0])) else "wordsmith.home", {"won": int(w[0]), "card": str(w[1])}))
			return
		# THE FIRST TIME IN THE CAMP, ON THE RIM
		if main.place in ["camp", "rim"] and _once(main.place):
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
			_say("wordsmith", pick(main, "wordsmith.before_big", {"big": n}))
			return
	# IN PASSING, once a visit each
	for who in ["wordsmith", "armourer", "mystic", "stranger"]:
		var near := _far(who) < PASSING
		if not near or _said_now.has(who) or (who == "wordsmith" and wait != ""):
			continue
		if who == "wordsmith":
			_say(who, pick(main, "wordsmith." + _idle()))
		else:
			# (one who has but one line does not say it at every visit: the stranger)
			if list_of(who).size() == 1:
				var lv := PortalRun.level(main)
				if T.has(who) and lv - int(T[who]) < ONLY_ONE and lv != int(T[who]):
					_said_now[who] = true
					continue
				T[who] = lv
			_say(who, pick(main, who))
		return


## (town.gd) The armourer's line as he gives the plain weapon to be shown how a word is burned onto it (loot.gd burn_tut_offered).
## (his passing word is over with it: what to do next waits for nothing)
func first_burn() -> void:
	_said_now["armourer"] = true
	if str(main._speech.talk_line.get("who", "")) == "armourer":
		main._speech.talk_line = {}
	_once("burns")


## What is said once to each hero; false: said already, or nothing is written there yet.
func _once(what: String) -> bool:
	var T := told(main)
	var L: Array = list_of("once." + what)
	if T.has(what) or L.is_empty() or not _say(str(L[0].get("who", "wordsmith")), pick(main, "once." + what)):
		return false
	T[what] = true
	return true


## Which of his lists he has a passing word of: those with most still unsaid first.
func _idle() -> String:
	var best := ""
	var most := -1.0
	for k in ["portal", "random", "todo", "boss"]:
		var all: Array = list_of("wordsmith." + k).filter(func(e): return not e.has("near"))
		var said: Array = main.talk_said.get("wordsmith." + k, [])
		var left: float = all.filter(func(e): return not said.has(e["say"])).size() + randf() * 0.5
		if left > most:
			most = left
			best = k
	return best


## (main.gd go_home) Level `n`, place `card`, won, and he on his way home.
static func won(main, n: int, card: String) -> void:
	var T := told(main)
	T["won"] = [n, card]
	if T.get("met", false):
		T["back"] = true
