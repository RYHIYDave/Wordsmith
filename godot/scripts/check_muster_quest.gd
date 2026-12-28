## CHECKS: THE MUSTER ROLL, THE MYSTIC'S QUEST THAT TEACHES THE STRONGHOLD, AND THE ALTAR FOR EVERY PLAYER (act1/quest610.gd
## MUSTER_QUEST, ALTAR_FIXES; roll_due, mystic_hand_in, roll_step, roll_banner, hold_won, _roll_given, _lay_out_pick, pick_taken;
## guide.gd its left lines, the "Return to" line, the altar's tap ghost; inventory.gd the altar's pointers, its promise, its hollow's
## line; touch.gd the altar's tap; holds.gd dust_for; save.gd roll, rollTaught, laidOut.mystic; docs/story/muster_roll_quest.md).
## Both switches are ON in the game since 3 Dec 2026: this check puts them on and off for itself and puts back what it found.
## It waits for the game's own lines and steps (M._w_until, with a limit), never a fixed moment: the line at the top holds what it
## shows a moment (guide.gd READ), and floor 6 is laid afresh on each visit (its stronghold read again after each: _hold).
##   `--only=musterquest --shots=<dir>` (with `--fixed-fps 30 --phone=1266x585 --touch=1`): OFF, the game as before (her feather
##   asked first, no roll, the altar's 2/4/6 and its mouse line, no tap on it, a page on an endless level); ALTAR_FIXES alone (3/6/9
##   and a melded word as it pays, the line by device, the tap, no page on an endless level); BOTH ON, the quest through: her ask (the
##   roll before her feather), the Quarry step by step (each left and top line in order, the altar's pointers, the tap, the waves,
##   the fall and his line, the page), taught, floor 7 with no top lines, three pages, the return, the pick laid out, saved and read,
##   laid out again, taken; then the cases (the self-start, leaving mid-way, a fall, no spare word, floor 7 first, an old save with a
##   page, endless, the practice room, a test hero, the six hero lines, the lines by device). The pictures for him: m_NN_<what>.png.
##   A line each, OK or WRONG; the last line MUSTERQUEST: N checks, M wrong.
extends RefCounted

const Q610 := preload("res://scripts/act1/quest610.gd")
const Save := preload("res://scripts/save.gd")
const Guide := preload("res://scripts/guide.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var loot
var inv
var q6
var n := 0
var bad: Array = []
var dir := ""
var shot := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("MUSTERQUEST %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## A picture for him (the pointer's edge lit: it pulses three times a second).
func _pic(name: String) -> void:
	if dir == "":
		return
	var t := 0.0
	while int(floorf(float(inv._t) * 3.0)) % 2 != 0 and t < 0.5:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	shot += 1
	await M._snap(dir + "/m_%02d_%s.png" % [shot, name])


func _log() -> Array:
	return M.guide.quest_log()


## The quest's line on the left, THE MUSTER ROLL's, or "".
func _left() -> String:
	for q in _log():
		if str(q[0]) == "THE MUSTER ROLL":
			return str(q[1])
	return ""


func _top() -> Dictionary:
	return M.guide.banner(true)


func _heard(text: String) -> bool:
	for hd in M._speech.heard:
		if str(hd[1]) == text:
			return true
	return false


## (her line said: in his words over her head, or the whole of it among the messages)
func _said(line: String) -> bool:
	return _heard(_inner(line)) or M._said_or_heard(line.substr(0, 40)) != ""


## (the hall's wave up out of its rifts, and then all of it dead)
func _wave_dead(H) -> void:
	await M._w_until(func(): return H._risers.is_empty() and not bool(H.st[0].get("coming", false)), 8.0)
	await M._wait(0.2)
	for i in 5:
		var left := _of(H.st[0]["packs"])
		if left.is_empty():
			break
		for m in left:
			m.hurt(1e9)
		await M._wait(0.3)


func _inner(line: String) -> String:
	var a := line.find("\"")
	return line.substr(a + 1, line.rfind("\"") - a - 1)


func _go(where: String, arrive := "") -> void:
	if inv.visible:
		inv.toggle()
	if M.place == where and where != "town":
		await _go("town")
	M.go_to(where, arrive if arrive != "" else ("down" if where != "town" else "start"))
	await M._w_until(func(): return M.place == where and not M._going, 6.0)
	await M._wait(0.5)


## (the floor's name across the screen gone: every line at the top waits behind it)
func _card_gone() -> void:
	await M._w_until(func(): return M._hud.floor_card.is_empty(), 8.0)
	await M._wait(0.2)


func _mystic() -> Vector2:
	for s in M.town.data["stations"]:
		if s["kind"] == "mystic":
			return Vector2(float(s["x"]), float(s["y"]))
	return Vector2(19.5, 13.5)


func _by_mystic() -> void:
	h.world = M._spot_near(_mystic(), 1.4, h.world)
	h.home = h.world
	await M._wait(0.4)


func _at(p: Vector2) -> void:
	h.world = M._free_near(p)
	h.home = h.world


func _hold() -> Dictionary:
	return M.quest610.holds.hold(0)


func _altar(q: Dictionary) -> Vector2:
	return Vector2(float(q["altar"]["x"]), float(q["altar"]["y"]))


func _kill_guards(q: Dictionary) -> void:
	for m in q6._guards_of(q):
		m.hurt(1e9)
	await M._wait(0.8)


func _no_words() -> void:
	for k in loot.words.keys():
		loot.words[k] = 0


## A hero well on, the gate down the mountain open, the quests as a new arrival at the Quarry has them.
func _fresh(roll := "", taught := false, pages := 0) -> void:
	if inv.visible:
		inv.toggle()
	q6.roll = roll
	q6.roll_taught = taught
	q6.roll_pages = pages
	q6.roll_pick = []
	q6.feather = ""
	loot.take_back("mystic")
	_no_words()
	M._speech.heard.clear()
	loot.msgs.clear()


func _of(packs: Array) -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and packs.has(m.pack_id):
			out.append(m)
	return out


func _tap(world: Vector2, up := 10.0) -> void:
	var T = M._touch
	var p: Vector2 = T.to_view(world) - Vector2(0, up)
	T._poke = p
	T._tap = p
	await M.get_tree().process_frame


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	loot = M.loot
	inv = M._inv
	q6 = M.quest610
	h.unhurt = true
	var was_mq: bool = Q610.MUSTER_QUEST
	var was_af: bool = Q610.ALTAR_FIXES
	loot.ring_lit = true
	loot.quest_given = true
	loot.furnace = "done"
	loot.meld = "open"
	loot.meld_ask = true
	loot.meld_taught = true
	loot.taught = true
	loot.level = 8
	loot.cleared = 5
	loot.derive()
	h.life = h.max_life
	h.walked = 100.0
	# (a word at work already: a word come by is not pressed on him, the gear screen opening on it)
	h.loadout.put(0, "front", "power")
	M.way_depth = 6
	M.last_floor = 6

	await _off()
	await _fixes()
	# (in town as they go on: on the Quarry's floor, his first sight of its stronghold would start the quest at once)
	await _go("town")
	Q610.MUSTER_QUEST = true
	Q610.ALTAR_FIXES = true
	await _quest()
	await _cases()

	Q610.MUSTER_QUEST = was_mq
	Q610.ALTAR_FIXES = was_af
	print("MUSTERQUEST: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " (%s)" % ", ".join(bad.map(func(x): return str(x)))])


# ===== OFF: the game as today =====

func _off() -> void:
	Q610.MUSTER_QUEST = false
	Q610.ALTAR_FIXES = false
	_fresh()
	await _go("town")
	await _by_mystic()
	var due: String = q6.mystic_due()
	await M._key(KEY_E)
	await M._wait(0.4)
	_line(due == "featherAsk" and q6.feather == "asked" and q6.roll == "" and q6.roll_due() == "", "OFF: the mystic's first ask is her feather's (%s), no roll (\"%s\")" % [due, q6.roll])
	await _go("floor6")
	var q := _hold()
	_at(_altar(q) + Vector2(0.4, 1.2))
	await M._wait(0.6)
	_line(q6.roll == "" and q6.roll_step() == "" and _left() == "", "OFF: at the Quarry's stronghold no quest starts (roll \"%s\"), no line on the left" % q6.roll)
	await _kill_guards(q)
	loot.words["power"] = 2
	var H = q6.holds
	await M._key(KEY_E)
	await M._wait(0.5)
	var hollow_off: String = q6.hollow_line()
	H.lay(0, "power")
	await M._wait(0.2)
	var two: float = inv._holds_dust(["power"])
	_line(inv.visible and inv.altar == 0 and two == 2.0 and inv._holds_dust(["power", "frost", "fire"]) == 6.0 and hollow_off.begins_with("Click"), "OFF: the altar's promise as before, %d for one word, %d for three (the hall pays 3 and 9); its hollow's line \"%s\"" % [two, inv._holds_dust(["power", "frost", "fire"]), hollow_off])
	await _pic("off_altar_as_today")
	H.take_back(0, 0)
	inv.toggle()
	await M._wait(0.3)
	var spot: Dictionary = M._touch._spot_at(M._touch.to_view(_altar(q)) - Vector2(0, 10))
	_line(spot.is_empty() or str(spot.get("kind", "")) != "altar", "OFF: a touch on the altar is not a service (%s)" % str(spot))
	M.in_endless = true
	var before: int = q6._things.size()
	q6.roll_page_at(_altar(q) + Vector2(0, 7))
	var dropped: bool = q6._things.size() == before + 1
	M.in_endless = false
	await M._wait(0.3)
	_clear_things()
	_line(dropped, "OFF: a page drops on an endless level, as today (%s)" % dropped)


func _clear_things() -> void:
	for t in q6._things:
		if is_instance_valid(t["node"]):
			t["node"].queue_free()
	q6._things = []


# ===== ALTAR_FIXES alone =====

func _fixes() -> void:
	Q610.MUSTER_QUEST = false
	Q610.ALTAR_FIXES = true
	_fresh()
	await _go("floor6")
	var q := _hold()
	var H = q6.holds
	await _kill_guards(q)
	loot.words["power"] = 2
	loot.words["frost"] = 1
	loot.words["heavy"] = 1
	# (a melded word: the Warrior's ONRUSH, POWER and SWIFT, counting as two)
	var meld: String = (Words.data()["melds"]["of"] as Dictionary).keys()[0]
	var one: float = inv._holds_dust(["power"])
	var two: float = inv._holds_dust(["power", "frost"])
	var three: float = inv._holds_dust(["power", "frost", "heavy"])
	var m1: float = inv._holds_dust([meld])
	_line(one == 3.0 and two == 6.0 and three == 9.0 and m1 == 6.0 and int(m1) == H.dust_for([meld]) and int(three) == H.dust_for(["power", "frost", "heavy"]),
		"ALTAR_FIXES: the altar promises what the hall pays: %d / %d / %d for one, two, three plain words, %d for a melded word alone (%s; holds.gd dust_for)" % [one, two, three, m1, meld])
	var lines := {}
	var pad_was: bool = M.pad_live
	var touch_was: bool = M._touch.on
	M.pad_live = false
	M._touch.on = true
	lines["touch"] = q6.hollow_line()
	M._touch.on = false
	lines["keys"] = q6.hollow_line()
	M.pad_live = true
	lines["pad"] = q6.hollow_line()
	M.pad_live = pad_was
	M._touch.on = touch_was
	_line(lines["touch"] == "Tap one of your runes, then this slot. Or drag a rune to this slot." and lines["keys"] == "Click one of your runes, then this slot. Or drag a rune to this slot." and lines["pad"] == "Press A on one of your runes, then on this slot.",
		"ALTAR_FIXES: the empty hollow's line by how he plays: %s" % str(lines))
	# (the tap: from six tiles off, he is walked to it and it opens)
	h.world = M._spot_near(_altar(q), 6.0, h.world)
	await M._wait(0.4)
	var spot: Dictionary = M._touch._spot_at(M._touch.to_view(_altar(q)) - Vector2(0, 10))
	var was_on: bool = M._touch.on
	M._touch.on = true
	await _tap(_altar(q))
	var asked: Array = M._touch.asked.duplicate()
	await M._w_until(func(): return inv.visible and inv.altar == 0, 8.0)
	await M._wait(0.3)
	_line(str(spot.get("kind", "")) == "altar" and inv.visible and inv.altar == 0, "ALTAR_FIXES: the altar touched from 6 tiles (%s; %s): walked to it, its half open (%s)" % [str(spot.get("kind", "")), str(asked), inv.altar])
	H.lay(0, "power")
	H.lay(0, "frost")
	await M._wait(0.2)
	await _pic("fixes_altar_promise_6")
	H.take_back(0, 1)
	H.take_back(0, 0)
	inv.toggle()
	M._touch.on = was_on
	M.in_endless = true
	var before: int = q6._things.size()
	q6.roll_page_at(_altar(q) + Vector2(0, 7))
	var none: bool = q6._things.size() == before
	M.in_endless = false
	await M._wait(0.3)
	_clear_things()
	_line(none, "ALTAR_FIXES: no page on an endless level (%s)" % none)
	_line(q6.roll == "" and _left() == "", "ALTAR_FIXES alone: no quest (roll \"%s\", left \"%s\")" % [q6.roll, _left()])


# ===== BOTH ON: the quest through =====

func _quest() -> void:
	_fresh()
	loot.cleared = 5
	await _go("town")
	await M._wait(0.6)
	var b := _top()
	_line(q6.givers().has("mystic") and b.get("text", "") == "Speak to the MYSTIC.", "town: the mystic has a task (%s), \"%s\"" % [str(q6.givers()), b.get("text", "")])
	await _by_mystic()
	var prompt: String = M.town.prompt[0]
	await M._key(KEY_E)
	await M._wait(0.6)
	var ask: String = q6.R["text"]["rollAsk"]
	_line(prompt == "E: Mystic" and q6.roll == "asked" and q6.feather == "" and _said(ask), "her first ask is the roll's (\"%s\"): \"%s\"; the feather not yet (\"%s\")" % [prompt, _inner(ask), q6.feather])
	await M._wait(0.4)
	await _pic("her_ask_in_her_box")
	_line(_left() == "Find the stronghold in the Quarry.", "the left: THE MUSTER ROLL, \"%s\"" % _left())
	await M._key(KEY_E)
	await M._wait(0.5)
	_line(q6.feather == "asked" and q6.roll == "asked", "used again: her feather's ask (%s)" % q6.feather)
	await M._wait(4.0)
	await _pic("quest_log_in_town")
	# --- the Quarry ---
	await _go("floor6")
	await _card_gone()
	b = _top()
	_line(b.get("text", "") == "Find the cult's STRONGHOLD." and b.get("sub", "") == "The stronghold stands off the road, near the Quarry's far end." and _left() == "Find the stronghold in the Quarry.", "into the Quarry: \"%s\" / \"%s\"; left \"%s\"" % [b.get("text", ""), b.get("sub", ""), _left()])
	await _pic("quarry_find")
	var q := _hold()
	var H = q6.holds
	h.world = M._spot_near(_altar(q), 4.5, h.world)
	h.home = h.world
	await M._wait(0.5)
	b = _top()
	_line(q6.roll_step() == "guards" and b.get("text", "") == "Defeat the GUARDS." and _left() == "Defeat its two guards.", "at the stronghold: \"%s\" / \"%s\"; left \"%s\"" % [b.get("text", ""), b.get("sub", ""), _left()])
	await _pic("guards")
	var carried: Array = []
	for m in q6._guards_of(q):
		carried += m.carries
	# (killed from off to one side, and he then stands where their word does not fly to him)
	h.world = M._spot_near(_altar(q), 14.0, h.world)
	h.home = h.world
	await _kill_guards(q)
	await M._w_until(func(): return loot._drops.any(func(dr): return dr["kind"] == "word"), 4.0)
	await M._wait(0.2)
	var word_at := _altar(q)
	for dr in loot._drops:
		if dr["kind"] == "word":
			word_at = dr["at"]
	# (where he sees it lying, beyond the reach a lying word flies to him from: loot.gd PULL)
	var best := Vector2.ZERO
	for rad in [4.5, 5.5, 6.5, 7.5]:
		for a in 16:
			var p: Vector2 = _altar(q) + Vector2(rad, 0).rotated(TAU * a / 16.0)
			if M.map.walkable(floori(p.x), floori(p.y)) and (best == Vector2.ZERO or p.distance_to(word_at) > best.distance_to(word_at)):
				best = p
		if best.distance_to(word_at) > loot.PULL + 1.0:
			break
	h.world = best
	h.home = best
	await M._wait(0.4)
	b = _top()
	var lying := ""
	var lying_at := Vector2.ZERO
	for dr in loot._drops:
		if dr["kind"] == "word":
			lying = dr["word"]
			lying_at = dr["at"]
	_line(q6.roll_step() == "take" and b.get("text", "") == "Take the GUARD'S WORD." and _left() == "Take the guard's word." and carried.has(lying), "the guards dead, his word lying (%s, carried %s; he %.1f tiles from it): \"%s\" / \"%s\"; left \"%s\"" % [lying, str(carried), best.distance_to(word_at), b.get("text", ""), b.get("sub", ""), _left()])
	await _pic("take_the_word")
	h.world = lying_at
	await M._w_until(func(): return int(loot.words.get(lying, 0)) > 0, 3.0)
	await M._wait(0.3)
	# (the word found's news has its moment first: the line waits behind it)
	await M._w_until(func(): return loot.toast.is_empty(), 6.0)
	# (and back off to one side, where he would see the altar and its ghost, not stand on them)
	h.world = best
	h.home = best
	await M._wait(0.3)
	b = _top()
	var g: Dictionary = M.guide.gesture
	var ghost_to: Vector2 = M._touch.to_view(_altar(q)) - Vector2(0, Guide.ALTAR_TAP_UP)
	_line(q6.roll_step() == "altar" and b.get("text", "") == "Give the ALTAR a word." and b.get("sub", "") == "Tap the altar." and _left() == "Burn a rune on the altar." and g.get("kind", "") == "tap" and Vector2(g.get("at", Vector2.INF)).distance_to(ghost_to) < 1.5,
		"the word his (%s): \"%s\" / \"%s\"; left \"%s\"; the tap's ghost on the altar (%s)" % [lying, b.get("text", ""), b.get("sub", ""), _left(), str(g)])
	await _pic("altar_top_line_and_tap_ghost")
	await _tap(_altar(q))
	await M._w_until(func(): return inv.visible and inv.altar == 0, 8.0)
	await M._wait(0.4)
	var t0: Dictionary = inv.altar_teach()
	_line(inv.visible and inv.altar == 0 and t0.get("point", "") == "word" and t0.get("word", "") == lying, "tapped: walked to it, its half open; the guard's word pointed at (%s)" % str(t0))
	await _pic("altar_word_pointed_at")
	inv._word = lying
	await M._wait(0.3)
	var t1: Dictionary = inv.altar_teach()
	_line(t1.get("point", "") == "hollow", "the word in hand: the first hollow pointed at (%s)" % str(t1))
	await _pic("altar_hollow_pointed_at")
	# (the word card's hint at the altar: the hollow's own line, as he plays, not the gear's "Click a piece of gear to burn it in")
	var card_hint: String = inv.hand_hint()
	var card_ok: bool = inv._reading() == "hand" and inv._page == "gear" and card_hint == q6.hollow_line() and card_hint.begins_with("Tap")
	inv._altar_press("altar_put", 0)
	await M._wait(0.3)
	var t2: Dictionary = inv.altar_teach()
	var pays: float = inv._holds_dust(H.st[0]["words"])
	_line(t2.get("point", "") == "open" and H.st[0]["words"] == [lying] and pays == 3.0, "laid (%s): OPEN THE DOOR pointed at, \"%s\" over it in cyan; the promise %d runedust" % [str(H.st[0]["words"]), q6.R["teach"], pays])
	await _pic("altar_open_the_door_pointed_at")
	inv._altar_press("altar_open", null)
	await M._wait(0.8)
	b = _top()
	_line(H.st[0]["open"] and q6.roll_step() == "door" and b.get("text", "") == "The seal is broken." and _left() == "Go through the door.", "the door open: \"%s\" / \"%s\"; left \"%s\"" % [b.get("text", ""), b.get("sub", ""), _left()])
	await _pic("door")
	var off_hint: String = inv.hand_hint() if inv.altar < 0 else ""
	_line(card_ok and off_hint.begins_with(inv._tap("Click a piece of gear to burn it in", "Tap a piece of gear to burn it in")), "the word card at the altar: \"%s\" (its hollow's line, as he plays); off the altar, the gear's as before: \"%s\"" % [card_hint, off_hint])
	var gx := int(q["gx"])
	var gy := int(q["gy"])
	h.world = Vector2(gx - 0.5, gy + 0.4)
	await M._w_until(func(): return H.inside == 0 and not H._going, 3.0)
	var mid := Vector2(q["fight"]["x"], q["fight"]["y"]) + Vector2(0, 2.5)
	h.world = mid
	h.home = mid
	await M._wait(0.6)
	b = _top()
	_line(q6.roll_step() == "waves" and b.get("text", "") == "Defeat 5 WAVES." and b.get("sub", "") == "Every monster carries the words you burned." and _left() == "Defeat wave 1 of 5.", "in the hall: \"%s\" / \"%s\"; left \"%s\"" % [b.get("text", ""), b.get("sub", ""), _left()])
	await M._w_until(func(): return H._risers.is_empty(), 4.0)
	await _pic("waves")
	var waves_ok := true
	var said_waves: Array = []
	for k in range(2, 6):
		h.world = mid
		await _wave_dead(H)
		await M._w_until(func(): return int(H.st[0]["wave"]) == k, 8.0)
		await M._wait(0.2)
		said_waves.append(_left())
		waves_ok = waves_ok and _left() == "Defeat wave %d of 5." % k
		if k == 3:
			await M._w_until(func(): return H._risers.is_empty(), 4.0)
			await _pic("wave_3_on_the_left")
	_line(waves_ok, "each wave on the left: %s" % str(said_waves))
	# (the last wave killed with him off to one side of the hall, so that what it pays lies there to be seen)
	await M._w_until(func(): return H._risers.is_empty() and not bool(H.st[0].get("coming", false)), 8.0)
	var fight := Vector2(q["fight"]["x"], q["fight"]["y"])
	for off in [Vector2(0, 5), Vector2(5, 0), Vector2(-5, 0), Vector2(0, -5), Vector2(4, 4), Vector2(-4, 4), Vector2(0, 4.2), Vector2(4.2, 0)]:
		var p: Vector2 = fight + off
		if M.map.walkable(floori(p.x), floori(p.y)):
			h.world = p
			h.home = p
			break
	await M._wait(0.3)
	var off_by: float = h.world.distance_to(fight)
	for i in 60:
		if H.st[0]["won"]:
			break
		for m in _of(H.st[0]["packs"]):
			m.hurt(1e9)
		await M.get_tree().process_frame
	await M._w_until(func(): return H.st[0]["won"], 6.0)
	await M._wait(0.3)
	# (the line first up as it falls: the page's own (quest_guard.gd, a quest piece first seen lying, asked first) or the step's; on
	# the left, while the page lies, the quest's line in quest_guard's words, "Pick up the muster roll page." (log_lines), or the step's;
	# his line a second after the fall; then the step's own line, "The STRONGHOLD falls.", once the page's has had its 6 s)
	var first: Dictionary = _top()
	var line: String = M._speech.V["holdFalls"]["warrior"]
	await M._wait(0.5)
	var early: bool = _heard(line)
	await M._wait(0.5)
	var heard_ok: bool = not early and _heard(line)
	var f0 := Engine.get_process_frames()
	await M._w_until(func(): return _top().get("text", "") == "The STRONGHOLD falls.", 8.0)
	var after: float = (Engine.get_process_frames() - f0) * M.get_process_delta_time() + 1.0
	b = _top()
	var dust_n := 0
	for t in q6._things:
		if t["what"] == "dust":
			dust_n = int(t["n"])
	var first_ok: bool = first.get("text", "") in ["The STRONGHOLD falls.", "THE MUSTER ROLL"]
	_line(first_ok and q6.roll_step() == "page" and b.get("text", "") == "The STRONGHOLD falls." and b.get("sub", "") == "Take the runedust and the muster roll page." and _left() in ["Take the muster roll page.", "Pick up the muster roll page."] and dust_n == 3,
		"fallen (he %.1f tiles off): first up \"%s\" / \"%s\"; the step's line %.1f s after the fall: \"%s\" / \"%s\"; left \"%s\"; it pays %d runedust, as the altar promised" % [off_by, first.get("text", ""), first.get("sub", ""), after, b.get("text", ""), b.get("sub", ""), _left(), dust_n])
	_line(heard_ok, "his line a second after the fall (not at 0.9 s: %s): \"%s\"" % [not early, line])
	await _pic("the_stronghold_falls_his_line")
	var page_at := Vector2.ZERO
	for t in q6._things:
		if t["what"] == "roll":
			page_at = t["at"]
	h.world = page_at
	await M._w_until(func(): return q6.roll_pages == 1, 3.0)
	await M._wait(0.4)
	b = _top()
	# (his line said and gone, so that the page's own tag over him is seen)
	await M._wait(2.5)
	_line(q6.roll_pages == 1 and q6.roll_taught and b.get("text", "") == "1 of 3 PAGES." and _left() == "Break strongholds for pages (1 of 3).", "the page taken: taught (%s); \"%s\" / \"%s\"; left \"%s\"" % [q6.roll_taught, b.get("text", ""), b.get("sub", ""), _left()])
	await _pic("page_count")
	# --- floor 7: taught, the left line only ---
	await _go("floor7")
	await _card_gone()
	var q7: Dictionary = q6.holds.hold(0)
	h.world = M._spot_near(_altar(q7), 4.5, h.world)
	h.home = h.world
	await M._wait(0.6)
	b = _top()
	_line(_left() == "Defeat its two guards." and b.get("caption", "") != "QUEST", "floor 7, taught: left \"%s\"; nothing of it at the top (%s)" % [_left(), str(b)])
	await _pic("floor7_taught_left_only")
	# --- three pages: the return ---
	q6.roll_pages = 3
	h.world = M._free_near(Vector2(float(M.map.waypoint["x"]), float(M.map.waypoint["y"])) + Vector2(1.5, 1.5))
	h.home = h.world
	# (the "Return to" line as it comes up: after the line before it has had its moment, guide.gd READ)
	var r0 := Engine.get_process_frames()
	await M._w_until(func(): return _top().get("text", "") == "Return to the MYSTIC.", 5.0)
	print("MUSTERQUEST   \"Return to the MYSTIC.\" up %.1f s of the game after the third page" % ((Engine.get_process_frames() - r0) * M.get_process_delta_time()))
	var r_up := Engine.get_process_frames()
	b = _top()
	_line(q6.roll_step() == "back" and _left() == "Bring the roll to the mystic." and q6.turn_in_for() == "mystic" and b.get("text", "") == "Return to the MYSTIC." and b.get("sub", "") == "Take the waypoint back to town.",
		"three pages: left \"%s\"; her rune over the waypoint (%s); \"%s\" / \"%s\"" % [_left(), q6.turn_in_for(), b.get("text", ""), b.get("sub", "")])
	await _pic("return_to_the_mystic")
	# (how long the line is seen: its 6 s, less what the moment's hold before it took)
	await M._w_until(func(): return _top().get("text", "") != "Return to the MYSTIC.", 10.0)
	var seen_s: float = (Engine.get_process_frames() - r_up) * M.get_process_delta_time()
	_line(seen_s >= 5.5, "\"Return to the MYSTIC.\" seen %.1f s of the game, its whole 6 s (none of it run out while it waited: guide.gd)" % seen_s)
	# --- brought ---
	loot.cleared = 7
	M.last_floor = 7
	await _go("town")
	await _by_mystic()
	var due: String = q6.mystic_due()
	await M._key(KEY_E)
	await M._wait(0.6)
	var given: String = q6.R["text"]["rollGiven"]
	var picks: Array = []
	for dr in loot._drops:
		if str(dr.get("choice", "")) == "mystic":
			picks.append(dr)
	var slots: Array = picks.map(func(dr): return str(dr["item"]["slot"]))
	var lvs: Array = picks.map(func(dr): return int(dr["item"]["ilvl"]))
	_line(due == "rollGive" and q6.roll == "given" and _said(given) and picks.size() == 3 and slots.has("belt") and slots.has("amulet") and slots.has("ring") and lvs == [7, 7, 7] and q6.roll_step() == "" and _left() == "",
		"brought (%s): \"%s\"; her pick laid out: %s at level %s; no line on the left" % [due, _inner(given), str(slots), str(lvs)])
	await M._wait(0.6)
	await _pic("her_pick_laid_out")
	# --- saved and read ---
	var s: Dictionary = Save.run_of(M)
	var sj: Dictionary = JSON.parse_string(JSON.stringify(s))
	var pick0: Array = q6.roll_pick.duplicate(true)
	q6.roll = ""
	q6.roll_taught = false
	q6.roll_pick = []
	Save.restore_run(M, sj)
	_line(str(s.get("roll", "")) == "given" and s.get("rollTaught", false) == true and (s.get("laidOut", {}) as Dictionary).has("mystic") and q6.roll == "given" and q6.roll_taught and q6.roll_pick.size() == 3 and str(q6.roll_pick[0]["name"]) == str(pick0[0]["name"]),
		"saved (roll \"%s\", rollTaught %s, laidOut.mystic %d) and read back (roll \"%s\", taught %s, %d laid out)" % [s.get("roll", ""), s.get("rollTaught", ""), (s.get("laidOut", {}) as Dictionary).get("mystic", []).size(), q6.roll, q6.roll_taught, q6.roll_pick.size()])
	await _go("floor6")
	await _go("town")
	await M._wait(0.4)
	picks = []
	for dr in loot._drops:
		if str(dr.get("choice", "")) == "mystic":
			picks.append(dr)
	_line(picks.size() == 3 and M._said_or_heard("Your pick is laid out by the mystic.") != "", "into town again: laid out again (%d), \"%s\"" % [picks.size(), M._said_or_heard("Your pick is laid out by the mystic.")])
	var took: String = str(picks[0]["item"]["name"]) if not picks.is_empty() else ""
	var bag0: int = loot.bag.size()
	var worn0: int = loot.gear.values().filter(func(g): return g != null).size()
	if not picks.is_empty():
		h.world = picks[0]["at"]
	await M._w_until(func(): return q6.roll_pick.is_empty(), 3.0)
	await M._wait(0.4)
	var left_over := 0
	for dr in loot._drops:
		if str(dr.get("choice", "")) == "mystic":
			left_over += 1
	_line(q6.roll_pick.is_empty() and left_over == 0 and loot.bag.size() + loot.gear.values().filter(func(g): return g != null).size() == bag0 + worn0 + 1 and M._said_or_heard("The mystic takes the others back.") != "", "one taken (%s): worn or in his bag, \"%s\", the others gone (%d lying)" % [took, M._said_or_heard("The mystic takes the others back."), left_over])
	await _pic("one_taken")
	await _go("floor6")
	await _go("town")
	var again := 0
	for dr in loot._drops:
		if str(dr.get("choice", "")) == "mystic":
			again += 1
	_line(again == 0 and q6.mystic_due() == "", "never laid out again once taken (%d), she has nothing more of it (\"%s\")" % [again, q6.mystic_due()])


# ===== the cases =====

func _cases() -> void:
	# --- the self-start ---
	_fresh()
	await _go("floor6")
	await _card_gone()
	var q := _hold()
	var H = q6.holds
	h.world = M._spot_near(_altar(q), 8.0, h.world)
	h.home = h.world
	await M._wait(0.5)
	var b := _top()
	_line(q6.roll == "found" and b.get("text", "") == "A cult STRONGHOLD." and b.get("sub", "") == "The stronghold's door opens when you burn a rune on the altar." and _left() == "Defeat its two guards.", "never spoken to her, 8 tiles from the gate: roll \"%s\"; \"%s\" / \"%s\"; left \"%s\"" % [q6.roll, b.get("text", ""), b.get("sub", ""), _left()])
	await _pic("self_start")
	await M._wait(6.3)
	b = _top()
	_line(b.get("text", "") == "Defeat the GUARDS.", "its 6 s seen, the step's own line after it: \"%s\"" % b.get("text", ""))
	await _go("town")
	await _by_mystic()
	await M._key(KEY_E)
	await M._wait(0.5)
	var found: String = q6.R["text"]["rollAskFound"]
	_line(q6.roll == "asked" and _said(found), "her ask then in its own words: \"%s\"" % _inner(found))
	# --- leaving mid-way ---
	_fresh("asked")
	await _go("floor6")
	await _card_gone()
	H = q6.holds
	q = _hold()
	_at(_altar(q) + Vector2(0.4, 1.2))
	await M._wait(0.5)
	await _kill_guards(q)
	loot.words["power"] = 1
	H.lay(0, "power")
	await _go("floor7")
	var back_ok: bool = int(loot.words.get("power", 0)) == 1
	await _go("floor6")
	await _card_gone()
	H = q6.holds
	q = _hold()
	h.world = M._spot_near(_altar(q), 4.5, h.world)
	h.home = h.world
	await M._wait(0.5)
	b = _top()
	_line(back_ok and q6._guards_of(q).size() == 2 and not H.st[0]["open"] and b.get("text", "") == "Defeat the GUARDS.", "left mid-way: the word laid given back (%s); come again, the stronghold whole (%d guards), not taught: its lines again (\"%s\")" % [back_ok, q6._guards_of(q).size(), b.get("text", "")])
	# --- a fall (Normal): what is saved as he falls is kept, the floor made fresh ---
	var s: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	q6.roll = "given"
	Save.restore_run(M, s)
	await _go("floor6")
	_line(q6.roll == "asked" and not q6.roll_taught and q6._guards_of(q).size() == 2, "fallen and woken from the save: roll \"%s\", taught %s; the Quarry's stronghold whole again (%d guards)" % [q6.roll, q6.roll_taught, q6._guards_of(q).size()])
	# --- no spare word ---
	_fresh("asked")
	await _go("floor6")
	await _card_gone()
	H = q6.holds
	q = _hold()
	# (killed from far off, so that their word is not his at once)
	h.world = M._spot_near(_altar(q), 16.0, h.world)
	h.home = h.world
	await M._wait(0.4)
	for m in q6._guards_of(q):
		m.hurt(1e9)
	for dr in loot._drops.duplicate():
		if dr["kind"] == "word":
			if is_instance_valid(dr["node"]):
				dr["node"].queue_free()
			loot._drops.erase(dr)
	await M._wait(0.8)
	for dr in loot._drops.duplicate():
		if dr["kind"] == "word":
			if is_instance_valid(dr["node"]):
				dr["node"].queue_free()
			loot._drops.erase(dr)
	_at(_altar(q) + Vector2(0.4, 1.2))
	await M._wait(0.6)
	b = _top()
	_line(q6.roll_step() == "spare" and _left() == "Find a spare word. The guards carry one." and b.get("text", "") == "You need a spare word." and b.get("sub", "") == "The guards carry a word.", "no spare word, none lying, at the altar: left \"%s\"; \"%s\" / \"%s\"" % [_left(), b.get("text", ""), b.get("sub", "")])
	await _pic("no_spare_word")
	# --- floor 7 first ---
	_fresh("asked")
	await _go("floor7")
	await _card_gone()
	var left_far := _left()
	var q7: Dictionary = q6.holds.hold(0)
	h.world = M._spot_near(_altar(q7), 4.5, h.world)
	h.home = h.world
	await M._wait(0.5)
	b = _top()
	_line(left_far == "Find a cult stronghold." and b.get("text", "") == "Defeat the GUARDS.", "the Quarry's skipped: on floor 7 \"%s\"; at its stronghold, not taught, \"%s\"" % [left_far, b.get("text", "")])
	# --- an old save with a page ---
	var old: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	old.erase("roll")
	old.erase("rollTaught")
	old["rollPages"] = 1
	q6.roll = "asked"
	Save.restore_run(M, old)
	_line(q6.roll == "" and q6.roll_taught and q6.roll_pages == 1 and q6.mystic_due() == "rollAsk", "an old save with a page: roll \"%s\" (her ask to come: %s), taught %s" % [q6.roll, q6.mystic_due(), q6.roll_taught])
	# --- endless, the practice room, a test hero ---
	_fresh("asked")
	M.in_endless = true
	var e_step: String = q6.roll_step()
	var e_on: bool = q6.roll_on()
	M.in_endless = false
	M.practice = true
	var p_due: String = q6.roll_due()
	var p_on: bool = q6.roll_on()
	M.practice = false
	M.trial = 3
	var t_due: String = q6.roll_due()
	M.trial = 0
	_line(e_step == "" and not e_on and p_due == "" and not p_on and t_due == "", "an endless level: no step (\"%s\"); the practice room and a test hero: no ask (\"%s\", \"%s\")" % [e_step, p_due, t_due])
	# --- the six hero lines ---
	var cls_was: String = h.cls
	var said: Array = []
	for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		h.cls = c
		q6.roll = "asked"
		q6.roll_taught = false
		q6.roll_pages = 0
		M._speech.heard.clear()
		q6.hold_won(0)
		await M._wait(1.15)
		var l: String = M._speech.V["holdFalls"][c]
		said.append("%s %s" % [c, _heard(l)])
		if not _heard(l):
			said.append("WRONG")
	h.cls = cls_was
	_line(not said.has("WRONG"), "the six hero lines, each 1 s after: %s" % ", ".join(said))
	# --- the altar's lines by how he plays ---
	_fresh("asked")
	var pad_was: bool = M.pad_live
	var touch_was: bool = M._touch.on
	var subs := {}
	for how in ["touch", "keys", "pad"]:
		M.pad_live = how == "pad"
		M._touch.on = how == "touch"
		q6._roll_top = {"key": "altar", "t": 5.0}
		subs[how] = str(q6.roll_banner(false, 0.0).get("sub", ""))
	M.pad_live = pad_was
	M._touch.on = touch_was
	q6._roll_top = {}
	_line(subs["touch"] == "Tap the altar." and subs["keys"] == "Go up to the altar and press E." and subs["pad"] == "Go up to the altar and press B.", "\"Give the ALTAR a word.\" by how he plays: %s" % str(subs))
