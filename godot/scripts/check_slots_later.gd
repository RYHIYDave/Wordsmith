## THE SECOND SLOTS LATER, AND A NEW SLOT'S MOMENT BEGUN (the card open-the-second-word-slots-later-front-20-behind-30; words.gd
## SLOTS_LATER, SLOT_MOMENT; docs/gameplay/word_slots_later.md d 7): `--only=slotslater --shots=<dir>`, on floor 1, the Warrior. The
## rule is turned off and on for the run by the checks' own switch (`Words.slots_later_arg`), the moment by SLOT_MOMENT (its look,
## SLOT_MOMENT_LOOK, on where the offer's wait is seen), each put back after. No pictures: a line for each thing, and the sum.
##   THE COUNT: off, today's (1/0 at 1 and 3, 1/1 at 4 and 14, 2/1 at 15 and 19, 2/2 from 20); on, 1/1 to 19, 2/1 from 20, 2/2 from
##     30; the ring dark, none; the practice room and the Dog-Eared Page, every slot at level 10; the Third Word, the tap's front 2
##     at 19 and 3 at 20.
##   LEVELS GAINED, the game's own (loot.gd gain_xp): 19 to 20, “A second word slot has opened IN FRONT of your attacks.” and a held
##     word offered its place; 29 to 30, BEHIND. From 1 to 30, one level at a time, the moment begun once for each new slot (at 4,
##     20 and 30) and never else; with the Dog-Eared Page worn, at 20, neither line nor moment.
##   THE OFFER WAITS: the moment up (its look on), the gear screen does not open on the held word; once it is over, it does.
##   THE NEW SLOT MARKED: each move's new empty slot; a word set in one, its mark gone, the others kept; the marks kept in the save.
##   OLD SAVES (save.gd restore_run): level 17, POWER and SWIFT in front of the Strike: POWER kept, SWIFT among his words; level 17,
##     the first slot empty and SWIFT in the second: SWIFT moved into the first; level 25, two behind the Whirlwind: the second
##     among his words; ERUPTION in a closing slot back as ERUPTION; each time the words he has, set and held, the same; the lines
##     he is told once as he comes in (the Story's); with the rule off, every one as saved, and nothing said.
##   THE DOG-EARED PAGE taken off at 17 with two in front: the second among his words.
##   THE LEVEL SELECT's test heroes: floor 10 (level 15) 1/1, floor 15 (level 20) 2/1.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Save := preload("res://scripts/save.gd")

var M
var h
var n_ok := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	if ok:
		n_ok += 1
	else:
		bad.append(s.substr(0, 70))
	print("SLOTSLATER %s: %s" % ["OK" if ok else "WRONG", s])


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	var arg_was: int = Words.slots_later_arg
	var moment_was: bool = Words.SLOT_MOMENT
	var look_was: bool = Words.SLOT_MOMENT_LOOK
	# (the floor's name and the monsters near him out of the way: nothing awake keeps the offer waiting but the moment)
	var t := 0.0
	while not M._hud.floor_card.is_empty() and t < 6.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.world.distance_to(h.world) < 30.0:
			m.queue_free()
	await M._wait(0.2)
	h.unhurt = true
	h.walked = 5.0
	M.loot.taught = true
	_count()
	_gains()
	await _offer_waits()
	_fresh()
	_old_saves()
	_page_off()
	_trials()
	Words.slots_later_arg = arg_was
	Words.SLOT_MOMENT = moment_was
	Words.SLOT_MOMENT_LOOK = look_was
	print("SLOTSLATER DONE: %d of %d, wrong %s" % [n_ok, n_ok + bad.size(), str(bad)])


# --- helpers ---

func _sizes(side: String) -> Array:
	var L = h.loadout
	return [L.slots(0, side).size(), L.slots(1, side).size(), L.slots(2, side).size()]


## No unique worn, no word set or held, the ring lit (or not), at level `lv`: his slots as the level opens them, afresh.
func _bare(lv: int, lit := true) -> void:
	var loot = M.loot
	for s in loot.EQUIP:
		if loot.gear[s] != null and loot.gear[s].get("unique") != null:
			loot.gear[s] = null
	var L = h.loadout
	L.practice = false
	L.front = [[], [], []]
	L.behind = [[], [], []]
	L.fresh = {}
	loot.level = lv
	loot.xp = 0.0
	loot.ring_lit = lit
	loot.words = {}
	loot.offer = ""
	loot.offered = ""
	loot.derive()
	loot.msgs.clear()
	M.slot_toast = {}
	M.move_toast = {}


func _wear(id: String) -> void:
	var loot = M.loot
	var it: Dictionary = loot.unique_piece(id)
	var slot: String = "ring1" if it["slot"] == "ring" else str(it["slot"])
	loot.gear[slot] = it
	loot.derive()


func _unwear(id: String) -> void:
	var loot = M.loot
	for s in loot.EQUIP:
		if loot.gear[s] != null and str(loot.gear[s].get("unique", "")) == id:
			loot.gear[s] = null
	loot.derive()


## A level gained the game's own way (loot.gd gain_xp).
func _level_up() -> void:
	var loot = M.loot
	loot.gain_xp(loot.xp_to_next(loot.level) - loot.xp + 0.5)


func _said() -> Array:
	return M.loot.msgs.map(func(m): return str(m["text"]))


## Every word he has, set and held: {word: how many}.
func _all_words() -> Dictionary:
	var out := {}
	var L = h.loadout
	for i in 3:
		for side in ["front", "behind"]:
			for w in L.slots(i, side):
				if w != null:
					out[w] = int(out.get(w, 0)) + 1
	for w in M.loot.words:
		if int(M.loot.words[w]) > 0:
			out[w] = int(out.get(w, 0)) + int(M.loot.words[w])
	return out


# --- the count ---

func _count() -> void:
	var lvs := [1, 3, 4, 14, 15, 19, 20, 29, 30]
	Words.slots_later_arg = 0
	var off: Array = lvs.map(func(lv): return "%d/%d" % Words.socket_count(lv))
	_line(off == ["1/0", "1/0", "1/1", "1/1", "2/1", "2/1", "2/2", "2/2", "2/2"] and Words.every_slot_level() == 20,
		"OFF, the slots at levels %s: %s (today's); every slot open at %d" % [str(lvs), ", ".join(PackedStringArray(off)), Words.every_slot_level()])
	Words.slots_later_arg = 1
	var on: Array = lvs.map(func(lv): return "%d/%d" % Words.socket_count(lv))
	_line(on == ["1/0", "1/0", "1/1", "1/1", "1/1", "1/1", "2/1", "2/1", "2/2"] and Words.every_slot_level() == 30,
		"ON, the slots at levels %s: %s; every slot open at %d" % [str(lvs), ", ".join(PackedStringArray(on)), Words.every_slot_level()])
	var L = h.loadout
	_bare(10, false)
	var dark: Array = L.slots_at(10, false)
	var dark_sizes: Array = _sizes("front") + _sizes("behind")
	_bare(10)
	L.practice = true
	M.loot.derive()
	var prac: Array = [_sizes("front"), _sizes("behind")]
	_bare(10)
	_wear("dogearedpage")
	var page: Array = [_sizes("front"), _sizes("behind")]
	_line(dark == [0, 0] and dark_sizes == [0, 0, 0, 0, 0, 0] and prac == [[2, 2, 2], [2, 2, 2]] and page == [[2, 2, 2], [2, 2, 2]],
		"ON, the ring dark at 10: %s, no slot on any move; the practice room at 10: %s; the Dog-Eared Page at 10: %s" % [str(dark), str(prac), str(page)])
	_bare(19)
	_wear("thirdword")
	var t19: int = L.slots(0, "front").size()
	var w19: int = L.slots(1, "front").size()
	_bare(20)
	_wear("thirdword")
	var t20: int = L.slots(0, "front").size()
	_line(t19 == 2 and w19 == 1 and t20 == 3, "ON, the Third Word: the tap's front %d at 19 (the Whirlwind's %d), %d at 20" % [t19, w19, t20])
	_bare(1)


# --- levels gained ---

func _gains() -> void:
	Words.slots_later_arg = 1
	Words.SLOT_MOMENT = true
	Words.SLOT_MOMENT_LOOK = false
	var loot = M.loot
	var L = h.loadout
	# 19 to 20: the second in front
	_bare(19)
	L.front = [["fire"], ["frost"], ["poison"]]
	L.behind = [["swift"], ["power"], ["twin"]]
	loot.words = {"heavy": 1}
	loot.derive()
	_level_up()
	var s20: Array = _said()
	_line(loot.level == 20 and s20.has("A second word slot has opened IN FRONT of your attacks.") and loot.offer == "heavy" and _sizes("front") == [2, 2, 2] and _sizes("behind") == [1, 1, 1]
		and str(M.slot_toast.get("side", "")) == "front",
		"ON, 19 to 20: said %s; HEAVY held offered its place (offer '%s'); slots %s / %s; the moment begun, %s" % [str(s20), loot.offer, _sizes("front"), _sizes("behind"), str(M.slot_toast)])
	# 29 to 30: the second behind
	_bare(29)
	L.front = [["fire", "heavy"], ["frost", "swift"], ["poison", "precise"]]
	L.behind = [["swift"], ["power"], ["twin"]]
	loot.words = {"lightning": 1}
	loot.derive()
	_level_up()
	var s30: Array = _said()
	_line(loot.level == 30 and s30.has("A second word slot has opened BEHIND your attacks.") and loot.offer == "lightning" and _sizes("behind") == [2, 2, 2]
		and str(M.slot_toast.get("side", "")) == "behind",
		"ON, 29 to 30: said %s; LIGHTNING held offered its place (offer '%s'); slots behind %s; the moment begun, %s" % [str(s30), loot.offer, _sizes("behind"), str(M.slot_toast)])
	# 1 to 30, one level at a time: the moment once for each new slot
	_bare(1)
	var moments: Array = []
	var lines: Array = []
	while loot.level < 30:
		M.slot_toast = {}
		M.move_toast = {}
		loot.msgs.clear()
		_level_up()
		if not M.slot_toast.is_empty():
			moments.append("%d %s" % [loot.level, M.slot_toast["side"]])
		for s in _said():
			if s.contains("word slot has opened"):
				lines.append("%d" % loot.level)
	_line(moments == ["4 behind", "20 front", "30 behind"] and lines == ["4", "20", "30"],
		"ON, levels 1 to 30 one by one: the moment begun at %s; the slot's line said at %s" % [str(moments), str(lines)])
	# the Dog-Eared Page worn: every slot open already, so at 20 neither line nor moment
	_bare(19)
	_wear("dogearedpage")
	loot.msgs.clear()
	_level_up()
	var paged: Array = _said().filter(func(s): return s.contains("word slot"))
	_line(loot.level == 20 and paged.is_empty() and M.slot_toast.is_empty(), "ON, the Dog-Eared Page worn, 19 to 20: no slot's line (%s), no moment (%s)" % [str(paged), str(M.slot_toast)])
	# the rule off, the moment on: at 15 the second in front, as it opened before
	Words.slots_later_arg = 0
	_bare(14)
	_level_up()
	var s15: Array = _said().filter(func(s): return s.contains("word slot"))
	_line(s15 == ["A second word slot has opened IN FRONT of your attacks."] and str(M.slot_toast.get("side", "")) == "front",
		"OFF, 14 to 15: %s; the moment %s" % [str(s15), str(M.slot_toast)])
	# the moment off: the line as it ever was, nothing begun
	Words.SLOT_MOMENT = false
	Words.slots_later_arg = 1
	_bare(19)
	_level_up()
	var plain: Array = _said().filter(func(s): return s.contains("word slot"))
	_line(plain == ["A second word slot has opened IN FRONT of your attacks."] and M.slot_toast.is_empty() and L.fresh.is_empty(),
		"SLOT_MOMENT off, 19 to 20: %s; no moment begun (%s), no slot marked (%s)" % [str(plain), str(M.slot_toast), str(L.fresh)])
	_bare(1)


# --- the offer waits for the moment ---

func _offer_waits() -> void:
	Words.slots_later_arg = 1
	Words.SLOT_MOMENT = true
	Words.SLOT_MOMENT_LOOK = true
	var loot = M.loot
	var L = h.loadout
	if M._inv.visible:
		M._inv.toggle()
	_bare(19)
	L.front = [["fire"], ["frost"], ["poison"]]
	L.behind = [["swift"], ["power"], ["twin"]]
	loot.words = {"heavy": 1}
	loot.derive()
	_level_up()
	var up: bool = M.slot_moment_up()
	await M._wait(2.0)
	var mid_open: bool = M._inv.visible
	var mid_offer: String = loot.offer
	var mid_t: float = float(M.slot_toast.get("t", -1.0))
	var t := 0.0
	while M.slot_moment_up() and t < 6.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var over_open: bool = M._inv.visible
	await M._wait(1.6)
	var after_open: bool = M._inv.visible
	_line(up and not mid_open and mid_offer == "heavy" and mid_t > 1.5 and not over_open and after_open and loot.offer == "",
		"ON, the look on, 19 to 20: the moment up (%s); 2 s on (its clock %.1f) the gear screen still shut (open %s), HEAVY still waiting ('%s'); as the moment ends still shut (open %s), then the gear screen open on it (open %s, the offer made: '%s' left)" % [up, mid_t, mid_open, mid_offer, over_open, after_open, loot.offer])
	if M._inv.visible:
		M._inv.toggle()
	Words.SLOT_MOMENT_LOOK = false


# --- the new slot marked ---

func _fresh() -> void:
	Words.slots_later_arg = 1
	Words.SLOT_MOMENT = true
	var loot = M.loot
	var L = h.loadout
	_bare(19)
	L.front = [["fire"], ["frost"], ["poison"]]
	L.behind = [["swift"], ["power"], ["twin"]]
	loot.words = {"heavy": 2}
	loot.derive()
	_level_up()
	var marked: Array = L.fresh.keys()
	marked.sort()
	_line(marked == ["0:front:1", "1:front:1", "2:front:1"] and M.slot_fresh == L.fresh,
		"ON, 20: the new slot in front of each move marked: %s (main.gd slot_fresh, his own)" % str(marked))
	var why: String = L.put(0, "front", "heavy")
	var left: Array = L.fresh.keys()
	left.sort()
	_line(why == "" and left == ["1:front:1", "2:front:1"], "HEAVY set in front of the Strike (loadout.gd put): its mark gone, the others kept: %s" % str(left))
	# (the gear screen's own way, into the exact slot pressed)
	M._inv.toggle()
	M._inv._press("tab", "attacks")
	M._inv._press("word", "heavy")
	M._inv._press("slot", [1, "front", 1])
	M._inv.toggle()
	var left2: Array = L.fresh.keys()
	_line(L.front[1][1] == "heavy" and left2 == ["2:front:1"], "HEAVY set on the gear screen in the Whirlwind's new slot: its mark gone, the Lunge's kept: %s" % str(left2))
	var run: Dictionary = Save.run_of(M)
	var kept = run.get("slotFresh")
	L.fresh = {}
	Save.restore_run(M, run)
	_line(kept is Array and Array(kept) == ["2:front:1"] and L.fresh.keys() == ["2:front:1"], "saved with him (%s) and put back as it was: %s" % [str(kept), str(L.fresh.keys())])
	L.fresh = {}
	var none: Dictionary = Save.run_of(M)
	_line(not none.has("slotFresh"), "none marked: nothing of it in the save (%s)" % str(none.keys().has("slotFresh")))
	M.say_slot_note()
	_bare(1)


# --- old saves ---

## A save as the game writes it, at level `lv`, these words set and held.
func _save(lv: int, front: Array, behind: Array, held: Dictionary) -> Dictionary:
	_bare(1)
	var run: Dictionary = Save.run_of(M)
	run["level"] = lv
	run["ring"] = true
	run["front"] = front
	run["behind"] = behind
	run["words"] = held
	return run


## The save brought back with the rule off and on: [what is set on and held off, the same on, the lines told on].
func _load(run: Dictionary) -> Dictionary:
	var L = h.loadout
	Words.slots_later_arg = 0
	Save.restore_run(M, run.duplicate(true))
	var off := {"front": L.front.duplicate(true), "behind": L.behind.duplicate(true), "words": _held(), "note": M.slot_note.duplicate()}
	M.slot_note = []
	Words.slots_later_arg = 1
	var before: Dictionary = _count_of(run)
	Save.restore_run(M, run.duplicate(true))
	var on := {"front": L.front.duplicate(true), "behind": L.behind.duplicate(true), "words": _held(), "note": M.slot_note.duplicate(), "all": _all_words(), "before": before}
	# (told once, as he comes in: said, then gone)
	M.loot.msgs.clear()
	M.say_slot_note()
	on["said"] = _said()
	on["again"] = M.slot_note.size()
	return {"off": off, "on": on}


func _held() -> Dictionary:
	var out := {}
	for w in M.loot.words:
		if int(M.loot.words[w]) > 0:
			out[w] = int(M.loot.words[w])
	return out


## Every word in a save, set and held: {word: how many}.
func _count_of(run: Dictionary) -> Dictionary:
	var out := {}
	for side in ["front", "behind"]:
		for g in run[side]:
			for w in g:
				if w != null:
					out[w] = int(out.get(w, 0)) + 1
	for w in run["words"]:
		if int(run["words"][w]) > 0:
			out[w] = int(out.get(w, 0)) + int(run["words"][w])
	return out


func _old_saves() -> void:
	var front20 := "The second word slot IN FRONT now opens at level 20."
	var behind30 := "The second word slot BEHIND now opens at level 30."
	# level 17, POWER and SWIFT in front of the Strike
	var a: Dictionary = _load(_save(17, [["power", "swift"], ["fire", null], [null, null]], [["twin"], [null], [null]], {"frost": 1}))
	var on: Dictionary = a["on"]
	var off: Dictionary = a["off"]
	_line(on["front"] == [["power"], ["fire"], [null]] and on["behind"] == [["twin"], [null], [null]] and on["words"] == {"frost": 1, "swift": 1} and on["all"] == on["before"]
		and on["said"] == [front20, "Back with your words: SWIFT."] and on["again"] == 0,
		"ON, a save at 17, POWER and SWIFT in front of the Strike: in front %s, behind %s; held %s; every word still his (%s); told %s, once" % [str(on["front"]), str(on["behind"]), str(on["words"]), on["all"] == on["before"], str(on["said"])])
	_line(off["front"] == [["power", "swift"], ["fire", null], [null, null]] and off["words"] == {"frost": 1} and off["note"].is_empty(),
		"OFF, the same save: in front %s, held %s, nothing told (%s)" % [str(off["front"]), str(off["words"]), str(off["note"])])
	# level 17, the first slot empty and SWIFT in the second
	var b: Dictionary = _load(_save(17, [[null, "swift"], [null, null], [null, null]], [[null], [null], [null]], {}))
	on = b["on"]
	_line(on["front"] == [["swift"], [null], [null]] and on["words"].is_empty() and on["all"] == on["before"] and on["said"] == [front20],
		"ON, a save at 17, the Strike's first slot empty, SWIFT in the second: in front %s; held %s; told %s" % [str(on["front"]), str(on["words"]), str(on["said"])])
	_line(b["off"]["front"] == [[null, "swift"], [null, null], [null, null]], "OFF, the same save: in front %s, as saved" % str(b["off"]["front"]))
	# level 25, two behind the Whirlwind; ERUPTION (a meld) in the second
	var c: Dictionary = _load(_save(25, [["power", "heavy"], ["fire", "swift"], ["frost", null]], [["twin", null], ["swift", "eruption"], [null, null]], {"power": 2}))
	on = c["on"]
	_line(on["behind"] == [["twin"], ["swift"], [null]] and on["front"] == [["power", "heavy"], ["fire", "swift"], ["frost", null]] and on["words"] == {"power": 2, "eruption": 1}
		and on["all"] == on["before"] and on["said"] == [behind30, "Back with your words: ERUPTION."],
		"ON, a save at 25, SWIFT and ERUPTION behind the Whirlwind: behind %s, in front %s; held %s, ERUPTION back as itself; every word still his (%s); told %s" % [str(on["behind"]), str(on["front"]), str(on["words"]), on["all"] == on["before"], str(on["said"])])
	_line(c["off"]["behind"] == [["twin", null], ["swift", "eruption"], [null, null]] and c["off"]["note"].is_empty(), "OFF, the same save: behind %s, as saved" % str(c["off"]["behind"]))
	# level 25, a word in the closing slot behind with the first empty; and two of one word back
	var d: Dictionary = _load(_save(25, [["power"], ["fire"], ["frost"]], [[null, "swift"], ["power", "swift"], ["twin", "swift"]], {}))
	on = d["on"]
	_line(on["behind"] == [["swift"], ["power"], ["twin"]] and on["words"] == {"swift": 2} and on["all"] == on["before"] and on["said"] == [behind30, "Back with your words: SWIFT x2."],
		"ON, a save at 25, SWIFT second behind every move, the Strike's first empty: behind %s; held %s; told %s" % [str(on["behind"]), str(on["words"]), str(on["said"])])
	# a save at 17 whose second slot in front was empty: the line alone
	var e: Dictionary = _load(_save(17, [["power", null], [null, null], [null, null]], [[null], [null], [null]], {}))
	_line(e["on"]["said"] == [front20] and e["on"]["front"] == [["power"], [null], [null]], "ON, a save at 17 with its second slot in front empty: told %s" % str(e["on"]["said"]))
	# a save at 12: nothing closes, nothing said
	var f: Dictionary = _load(_save(12, [["power"], ["fire"], [null]], [["swift"], [null], [null]], {}))
	_line(f["on"]["said"].is_empty() and f["on"]["front"] == [["power"], ["fire"], [null]], "ON, a save at 12: nothing closes, nothing told (%s)" % str(f["on"]["said"]))
	_bare(1)


# --- the Dog-Eared Page taken off ---

func _page_off() -> void:
	Words.slots_later_arg = 1
	var L = h.loadout
	_bare(17)
	_wear("dogearedpage")
	L.front[0] = ["power", "swift"]
	L.refresh()
	_unwear("dogearedpage")
	_line(L.front[0] == ["power"] and int(M.loot.words.get("swift", 0)) == 1 and _sizes("front") == [1, 1, 1],
		"ON, the Dog-Eared Page taken off at 17, POWER and SWIFT in front of the Strike: in front %s, SWIFT among his words x%d" % [str(L.front[0]), int(M.loot.words.get("swift", 0))])
	_bare(17)
	_wear("dogearedpage")
	L.front[0] = [null, "swift"]
	L.refresh()
	_unwear("dogearedpage")
	_line(L.front[0] == ["swift"] and int(M.loot.words.get("swift", 0)) == 0, "ON, taken off with the first slot empty and SWIFT in the second: in front %s, nothing to his words" % str(L.front[0]))
	_bare(1)


# --- the level select's test heroes ---

func _trials() -> void:
	Words.slots_later_arg = 1
	var got: Array = []
	for d in [10, 15]:
		_bare(1)
		Save.restore_run(M, M.trial_run("warrior", d))
		got.append("floor %d, level %d: %d/%d" % [d, M.loot.level, h.loadout.slots(0, "front").size(), h.loadout.slots(0, "behind").size()])
	_line(got == ["floor 10, level 15: 1/1", "floor 15, level 20: 2/1"], "ON, the level select's test heroes: %s" % ", ".join(PackedStringArray(got)))
	M.slot_note = []
	_bare(1)
