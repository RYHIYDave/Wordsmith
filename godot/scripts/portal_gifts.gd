## WHAT THE QUESTS GAVE, LEFT BY THE LEVELS' BOSSES (portal_run.gd, NO QUESTS), so that nobody goes short of words and gear for it. The first time that
## boss falls to this hero (`gift`), as strong as the level, among the rest he leaves; ever after, what he always left. The hero's own state of the quest
## is then "given", as if he had brought it: one who was paid for it before gets it no second time, and with the switch off again nobody asks him.
## What of a quest is already in his hand when they go is paid at once, as his run is opened (`paid`).
extends RefCounted


## By the card whose boss leaves it: the quest it was, and what: a word of a list, or a rare piece with all its mods, of one of these slots.
##   furnace   the armourer's furnace          his word
##   quarry    the muster roll (6 to 10)       a belt, an amulet or a ring
##   ledge     the Queen's feather             a word new from level 6
##   pinewood  the ward-stone                  a breastplate
##   gate      the bells' clapper (11 to 15)   a helm, gloves or boots
##   sewers    the Crier's voice               one of the city's words
##   garden    the whole court (16 to 20)      a belt, an amulet or a ring
##   keep      the songbird; the captain       one of the deep words; a weapon of his own kind
## (15's seals gave nothing but their help against the Censor.)
const GIFTS := {
	"stoker": ["furnace"], "unfinished": ["roll"], "queen": ["feather"], "stag": ["hunt"], "crier": ["clapper"], "ratking": ["jar"], "princess": ["court"], "gking": ["bird", "captain"],
}
const GIFT_GEAR := {"roll": ["belt", "amulet", "ring"], "hunt": ["chest"], "clapper": ["helm", "gloves", "boots"], "court": ["belt", "amulet", "ring"], "captain": ["mainhand"]}


## Whether quest `q` has already given this hero what it gives.
static func given(main, q: String) -> bool:
	match q:
		"furnace": return str(main.loot.furnace) == "done"
		"roll": return str(main.quest610.roll) == "given"
		"feather": return str(main.quest610.feather) == "given"
		"hunt": return str(main.quest610.hunt_state) == "given"
		"jar": return str(main.quest1115.jar) == "given"
		"clapper": return str(main.quest1115.clapper) == "given"
		"bird": return str(main.quest1620.bird) == "mended"
		"court": return str(main.quest1620.court) == "given"
		"captain": return str(main.quest1620.captain_jar) == "given"
	return true


static func _give(main, q: String) -> void:
	match q:
		"furnace": main.loot.furnace = "done"
		"roll": main.quest610.roll = "given"
		"feather": main.quest610.feather = "given"
		"hunt": main.quest610.hunt_state = "given"
		"jar": main.quest1115.jar = "given"
		"clapper": main.quest1115.clapper = "given"
		"bird": main.quest1620.bird = "mended"
		"court": main.quest1620.court = "given"
		"captain": main.quest1620.captain_jar = "given"


## What quest `q` gives at level `n`: a word's id, or a piece. A word: one the quest gave that level `n` has already; else any level `n` has, first
## one he has not met.
static func prize(main, q: String, n: int):
	if GIFT_GEAR.has(q):
		return full_rare(main.loot, str((GIFT_GEAR[q] as Array).pick_random()), n)
	var l: Array = []
	match q:
		"furnace":
			# (on levels 1 to 5 only if it is a damage word, else one of those: loot.gd may_drop)
			var his := str(main.loot.quest_text["word"])
			if not main.loot.early_level() or main.loot.may_drop(his):
				return his
		"feather": l = load("res://scripts/quests_one_floor.gd").feather_words(main.loot)
		"jar": l = main.quest1115.Q["jarWords"]
		"bird": l = load("res://scripts/quests_one_floor.gd").D()["birdWords"]
	var here: Array = main.loot.words_found_at(n).filter(func(w): return main.loot.may_drop(str(w)))
	var both: Array = l.filter(func(w): return here.has(w))
	if both.is_empty():
		both = here.filter(func(w): return not main.loot.words.has(w))
	return str((here if both.is_empty() else both).pick_random())


## A rare piece of slot `sl` with all four of its mods, as level `n` has them: the game's own (items.json fullRares, chests.json), or of what is
## found there or a level or two on; a weapon of his own kind.
static func full_rare(loot, sl: String, n: int):
	var lv := clampi(n, 1, 20)
	var kind: String = loot.own_kind() if sl == "mainhand" else ""
	var best: Array = []
	for k in range(lv, 20 + 1):
		var l: Array = []
		if sl == "chest" and k >= 6:
			l = JSON.parse_string(preload("res://scripts/packed.gd").text("res://assets/quests/chests.json"))[str(k)]
		else:
			for s in loot._full_rares.get(str(k), {}):
				if str(s).get_slice(":", 0) == sl:
					l = l + (loot._full_rares[str(k)][s] as Array).filter(func(it): return kind == "" or str(it.get("kind", "")) == kind)
			if l.is_empty():
				l = (loot._lists_at(k)[2] as Array).filter(func(it): return str(it.get("slot", "")) == sl and (kind == "" or str(it.get("kind", "")) == kind))
		var four: Array = l.filter(func(it): return int(it.get("affixes", 0)) >= 4)
		if not four.is_empty():
			return four.pick_random().duplicate(true)
		if best.is_empty():
			best = l
		if k >= lv + 2 and not best.is_empty():
			break
	return best.pick_random().duplicate(true) if not best.is_empty() else null


## (loot.gd on_kill) The level's boss `m` fallen at `at`: what his quest gave, if this hero has not had it. (No word before the ring is lit, as ever:
## then it waits for the next time.)
## What fell, for the checks.
static func gift(main, m, at: Vector2) -> Array:
	var out: Array = []
	if not main.PortalRun.quiet(main) or int(main.trial) > 0 or main.daily != null or main.practice:
		return out
	for q in GIFTS.get(str(m.kind), []):
		if given(main, q) or (not GIFT_GEAR.has(q) and not main.loot.words_fall()):
			continue
		var what = prize(main, q, main.loot.power())
		if what is Dictionary:
			main.loot.lay_item(at, what)
		elif what is String:
			main.loot._word(at, what)
		else:
			continue
		_give(main, q)
		out.append([q, what])
	last = out
	return out


static var last: Array = []


## (restore) What he had in his hand when the quests went: paid at once, a word his, a piece in his bag (no room: its boss leaves it).
static func paid(main) -> void:
	var q6 = main.quest610
	var q11 = main.quest1115
	var q16 = main.quest1620
	var has := {"furnace": str(main.loot.furnace) == "out", "roll": int(q6.roll_pages) > 0, "feather": str(q6.feather) == "got", "hunt": q6.taken() >= 2, "jar": str(q11.jar) == "got",
		"clapper": str(q11.clapper) == "got", "bird": q16.parts_taken() >= 2 or q16.bird_whole(), "captain": str(q16.captain_jar) == "got"}
	for q in has:
		if not has[q] or given(main, q):
			continue
		var what = prize(main, q, clampi(int(main.loot.cleared) + 1, 1, 20))
		if what is Dictionary:
			if main.loot.bag.size() >= main.loot.BAG:
				continue
			main.loot.bag.append(main.loot.for_him(what))
			main.slot_note.append("You finished an old task. Reward: %s, now in your bag." % str(what["name"]))
		elif what is String:
			main.loot._know(what)["found"] = true
			main.loot.gain_word(what, false)
			main.slot_note.append("You finished an old task. Reward: the %s rune." % str(load("res://scripts/words.gd").word(what)["name"]).to_upper())
		else:
			continue
		_give(main, q)
