## THE QUESTS, ONE FLOOR EACH (quests_one_floor.gd), their check: `--only=quests1f --run=1 --questsonefloor=1 --part=<a,b,...>` (all of
## them without `--part`): in the running game each quest from its asking to its prize, by a hero who does it; one who ignores it (the
## way home rises all the same, nothing said); one who falls half way and rises; the floor closed half way and opened again; the log;
## the marks; when each floor counts as beaten; the royals' packs; the old saves. A line each, QUESTS1F OK or WRONG.
## `--only=quests1fpics`: the pictures (the asking, the mark, the prize, of the feather, the hunt, the seals, the captain's voice).
extends "res://scripts/check_one_run.gd"

const QOF := preload("res://scripts/quests_one_floor.gd")
const Shuffle := preload("res://scripts/shuffle_visit.gd")
const FMap := preload("res://scripts/floor_map.gd")

var pics_on := false


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append("%s %d" % [_part, n])
	print("QUESTS1F %s %02d %s: %s" % [_part, n, "OK" if ok else "WRONG", what])
	return ok


var _part := ""


func _pic(name: String) -> void:
	if not pics_on:
		return
	M.loot.offer = ""
	M._hud.floor_card = {}
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	pics_on = M._arg("only") == "quests1fpics"
	if M._touch != null and not pics_on:
		M._touch.on = false
	h.stays_down = true
	var parts: String = M._arg("part")
	if parts == "":
		parts = "feather,hunt,seals,captain" if pics_on else "roll,feather,hunt,hunt0,huntfall,falls,pillars,jar,seals,bird,ignore,cleared,royals,old,oldlate"
	for p in parts.split(","):
		_part = p
		await call("_p_" + p)
	print("QUESTS1F DONE (%s): %d things, %d WRONG %s" % [parts, n, bad.size(), bad])


## A hero who has beaten floor `c`, in his town, no quest of these begun.
func _hero(c: int, home := true) -> void:
	M.endless = 0
	M.in_endless = false
	var r: Dictionary = M.trial_run(M._arg("hero") if M._arg("hero") != "" else "warrior", clampi(c + 1, 2, 20))
	for k in ["feather", "roll", "jar", "bird", "captainJar", "court", "clapper", "wardHunt", "citySeals"]:
		r[k] = ""
	for k in ["pieces", "rollPages", "pages", "birdParts"]:
		r[k] = 0
	r["clapper"] = "given"
	r["roll"] = "given"
	r["cleared"] = c
	r["way"] = c + 1
	r["depth"] = c
	r["oneFloorQuests"] = true
	r["asked"] = true
	r["ring"] = true
	r["furnace"] = "done"
	r["meld"] = "open"
	r["meldAsk"] = true
	r["meldTaught"] = true
	r["burnTut"] = "done"
	r["citySeen"] = true
	r["storySaid"] = ["opening", "cult", "order"]
	Save.restore_run(M, r)
	M.trial = 0
	M.risen_on = ""
	M.loot.taught = true
	M.loot.derive()
	h.walked = 1000.0
	h.unhurt = true
	h.life = h.max_life
	if home:
		await _town()


func _town() -> void:
	M.loot.msgs.clear()
	M._build(M.home_place(), "start")
	M._arrived()
	await _run(1.2)


func _floor(f: int) -> void:
	M.loot.msgs.clear()
	M._build("floor%d" % f, "way")
	M._arrived()
	await _run(1.2)
	h.unhurt = true


func _log() -> Array:
	return M.guide.quest_log().map(func(l): return "%s: %s" % [l[0], l[1]])


func _logs(title: String) -> String:
	for l in _log():
		if l.begins_with(title):
			return l.substr(title.length() + 2)
	return ""


func _said(s: String) -> String:
	return M._said_or_heard(s)


## The longest thing `who` has said over their head.
func _long(who: String) -> String:
	var out := ""
	for x in M._speech.heard:
		if str(x[0]) == who and str(x[1]).length() > out.length():
			out = str(x[1])
	return out


func _station_at(kind: String) -> Vector2:
	for s in M.town.data["stations"]:
		if s["kind"] == kind:
			return Vector2(float(s["x"]), float(s["y"]))
	return Vector2.ZERO


## Up to a townsman and E: whether he had something for him (the rune over him).
func _talk(kind: String) -> bool:
	h.world = M._spot_near(_station_at(kind), 1.4, h.world)
	h._place()
	await _run(0.5)
	var mark: bool = M.quest610.givers().has(kind)
	await M._key(KEY_E)
	await _run(0.4)
	if M._inv.visible:
		M._inv.toggle()
	return mark


func _words() -> Dictionary:
	return M.loot.words.duplicate()


func _new_word(was: Dictionary) -> String:
	for w in M.loot.words:
		if int(M.loot.words[w]) > int(was.get(w, 0)):
			return w
	return ""


func _clear_floor(keep: Array = []) -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and not m.has_meta("piece") and not keep.has(m):
			M._monsters.list.erase(m)
			m.queue_free()


func _kill(m) -> void:
	h.world = M._free_near(m.world + Vector2(3, 3))
	h._place()
	await _run(0.3)
	m.waits = false
	m._die()


func _home_way(secs := 14.0) -> bool:
	return await _run(secs, func(): return M.home_way != null and M.home_way.open())


func _take_home() -> String:
	return await _home() if _boss_alive() else await _walk_there()


func _boss_alive() -> bool:
	return M._monsters.list.any(func(m): return is_instance_valid(m) and m.boss and not m.dead)


func _walk_there() -> String:
	if not await _home_way():
		return "no waypoint home"
	h.world = M._free_near(M.home_way.at + Vector2(2.0, 2.0))
	h._place()
	h.scene_pace = 1.0
	_path = []
	var t := 0.0
	var w = M.home_way
	while t < 14.0 and is_instance_valid(w) and w.state == "open":
		_walk(w)
		t += await _frame()
		h.life = h.max_life
		M.loot.offer = ""
	if not await _run(6.0, func(): return M.is_home(M.place)):
		return "not taken home"
	await _run(1.0, func(): return h.scene_pace == 0.0)
	return ""


## Walked over what lies: `what` of quest `q`.
func _pick(q, i := 0) -> void:
	if i >= q._things.size():
		return
	h.world = M._free_near(q._things[i]["at"])
	h._place()
	var it: Dictionary = q._things[i]
	await _run(2.5, func(): return not q._things.has(it))


func _marks() -> Array:
	return M._mini._marks().filter(func(m): return m.size() > 6 and str(m[6]) == "quest")


# --- 1 THE MUSTER ROLL ---

func _p_roll() -> void:
	var q = M.quest610
	await _hero(5)
	q.roll = ""
	var mark: bool = await _talk("mystic")
	_line(mark and q.roll == "asked" and _said("The mystic: \"The cult cuts") != "", "floor 5 beaten: the mystic asks for the roll: %s" % _long("mystic"))
	_line(_logs("THE MUSTER ROLL") == "Find the stronghold in the Quarry.", "the log in town: %s" % str(_log()))
	await _floor(8)
	_line(_logs("THE MUSTER ROLL") == "Find a cult stronghold.", "on a deeper floor: %s" % str(_log()))
	await _floor(6)
	_clear_floor()
	var H = q.holds
	H.st[0]["words"] = ["power"]
	H._won(0)
	await _run(0.3)
	_line(q._things.any(func(t): return t["what"] == "roll") and _logs("THE MUSTER ROLL") == "Pick up the muster roll.", "the first stronghold won: the roll lies there, \"%s\"" % _logs("THE MUSTER ROLL"))
	_line(_marks().size() >= 1, "its mark on the maps")
	var i: int = q._things.find_custom(func(t): return t["what"] == "roll")
	h.world = M._free_near(q._things[i]["at"] + Vector2(4.4, 0))
	h._place()
	await _run(0.2)
	await _pic("roll_floor")
	await _pick(q, i)
	_line(q.roll_pages == 1 and _said("You take the MUSTER ROLL.") != "" and _logs("THE MUSTER ROLL") == "Bring the roll to the mystic.", "taken, whole: \"%s\"" % _logs("THE MUSTER ROLL"))
	var d: int = q.dust
	if H.st.size() > 1:
		H.st[1]["words"] = ["power"]
		H._won(1)
		await _run(3.0, func(): return not q._things.any(func(t): return t["what"] == "dust"))
		var gold: bool = q._things.any(func(t): return t["what"] == "dust") or q.dust > d
		_line(gold and not q._things.any(func(t): return t["what"] == "roll"), "a second stronghold: its own runedust, no roll")
	var why := await _take_home()
	_line(why == "", "home %s" % why)
	await _talk("mystic")
	_line(q.roll == "given" and q.roll_pick.size() == 3 and _long("mystic").contains("SILENT ORDER"), "brought: his pick of three before her")
	_line(_logs("THE MUSTER ROLL") == "", "out of the log: %s" % str(_log()))


# --- 2 THE FEATHER ---

func _p_feather() -> void:
	var q = M.quest610
	await _hero(5)
	_line(q.mystic_due() == "", "floor 5 beaten: nothing asked of the Queen yet")
	await _hero(6)
	h.world = M._spot_near(_station_at("mystic"), 2.4, h.world)
	await _run(1.0)
	var mark: bool = await _talk("mystic")
	_line(mark and q.feather == "asked" and _said("The mystic: \"The Queen vulture") != "", "floor 6 beaten: she asks: %s" % _long("mystic"))
	_line(_logs("THE QUEEN'S FEATHER") == "Defeat the Queen vulture.", "the log: %s" % str(_log()))
	await _run(0.6)
	await _pic("feather_ask")
	await _floor(7)
	_clear_floor()
	var b = _boss()
	var there := false
	for d in [13.0, 11.0, 9.5, 8.0, 7.0, 6.0]:
		h.world = M._spot_near(b.world, d, h.world)
		h._place()
		await _run(0.5, func(): return q.marked().has(b))
		if q.marked().has(b):
			there = true
			break
	_line(there, "floor 7: the quest's rune over the Queen once she is seen, before the fight (%.0f tiles)" % h.world.distance_to(b.world))
	if pics_on:
		# (stood where the phone's picture holds her and the rune over her)
		var best := INF
		var to: Vector2 = h.world
		for y in range(-9, 10):
			for x in range(-9, 10):
				var p: Vector2 = (b.world + Vector2(x, y)).floor() + Vector2(0.5, 0.5)
				var g: Vector2 = Iso.to_screen(b.world.x - p.x, b.world.y - p.y)
				if M.map.walkable(floori(p.x), floori(p.y)) and absf(g.x) > 90.0 and absf(g.x) - 200.0 + absf(g.y - 90.0) * 2.0 < best:
					best = absf(g.x) - 200.0 + absf(g.y - 90.0) * 2.0
					to = p
		h.world = to
		h._place()
	await _run(0.35)
	await _pic("feather_mark")
	await _kill(b)
	await _run(0.5)
	_line(q.feather == "got" and _said("You pluck the Queen's FEATHER.") != "" and _logs("THE QUEEN'S FEATHER") == "Bring it to the mystic.", "she falls: the feather his")
	var why := await _take_home()
	_line(why == "" and q.turn_in_for() == "mystic", "home %s" % why)
	var was := _words()
	var may: Array = QOF.feather_words(M.loot)
	mark = await _talk("mystic")
	var w := _new_word(was)
	_line(mark and q.feather == "given" and may.has(w), "brought: she gives %s at once, of %s: %s %s" % [w, str(may), _said("The mystic closes"), _said("She gives you")])
	if pics_on:
		await _run(20.0, func(): return M.loot.toast.is_empty())
	await _run(0.3)
	await _pic("feather_prize")
	_line(_logs("THE QUEEN'S FEATHER") == "" and _logs("THE WARD-STONE") == "", "out of the log, and nothing hangs on it: %s" % str(_log()))


# --- 3 THE HUNT ---

func _beasts() -> Dictionary:
	var out := {}
	for m in M._monsters.list:
		if is_instance_valid(m) and m.has_meta("piece"):
			out[m.kind] = m
	return out


func _p_hunt() -> void:
	var q = M.quest610
	await _hero(7)
	_line(q.mystic_due() == "", "floor 7 beaten: nothing of the hunt yet")
	await _hero(8)
	var mark: bool = await _talk("mystic")
	_line(mark and q.hunt_state == "asked" and _said("The mystic: \"The cult broke a ward-stone") != "", "floor 8 beaten: she asks: %s" % _long("mystic"))
	_line(_logs("THE WARD-STONE") == "Hunt the three beasts (0 of 3 pieces).", "the log: %s" % str(_log()))
	await _run(0.6)
	await _pic("hunt_ask")
	await _floor(9)
	var B := _beasts()
	_line(B.size() == 3, "floor 9 (%s): the three beasts, each with its piece: %s" % [M.NewFloor.pick.get("floor9", ""), str(B.keys())])
	_line(_said("Hunt the Mist Wolf") != "" and _marks().size() == 3, "told so; all three on the maps from the start")
	M._hud.floor_card = {}
	await _run(0.5)
	var bn: Dictionary = q.hunt_banner(false, 0.0)
	_line(bn.get("lines", []).size() == 3 and str(bn.get("sub", "")).begins_with("The way home rises"), "the banner: %s; \"%s\"" % [str(bn.get("lines", []).map(func(l): return "%s %s" % [l["how"], l["what"]])), bn.get("sub", "")])
	await _run(1.0)
	await _pic("hunt_banner")
	_clear_floor()
	for k in B:
		var ok: bool = M.quest_guard._reachable(B[k].world, 2.0)
		_line(ok, "%s can be walked to" % k)
	# (the boss first, the others after)
	var wolf = B["mistwolf"]
	h.world = M._free_near(wolf.world + Vector2(3.5, 3.0))
	h._place()
	await _run(3.0, func(): return wolf.seen)
	_line(q.marked().has(wolf), "the rune over the Mist Wolf once he is seen")
	if pics_on:
		q.hunt["t"] = 0.0
		h.world = M._free_near(wolf.world + Vector2(-2.6, -2.2))
		h._place()
		await _run(1.0)
	await _pic("hunt_mark")
	await _kill(B["stag"])
	await _run(8.0)
	_line(M.home_way.state == "" and not M.home_way.won and M.loot.cleared == 8, "the Stag down, the others up: no way home in 8 s, the floor not won")
	_line(_said("The way home rises when") != "" and q.pieces == 4 or q._things.size() == 1, "told: \"%s\"" % _said("The way home rises when"))
	await _kill(wolf)
	await _run(4.0)
	_line(M.home_way.state == "" and q.hunt_left().size() == 1, "the Mist Wolf down: one left (%s), no way home" % str(q.hunt_left()))
	var last: Vector2 = B["warchief"].world
	await _kill(B["warchief"])
	_line(await _home_way(10.0) and M.loot.cleared == 9 and M.way_down() == 10, "all three down: the way home rises, the floor won")
	_line(M.home_way.at.distance_to(last) < 13.0, "by the last to fall (%.0f tiles)" % M.home_way.at.distance_to(last))
	_line(q.taken() == 3 and _logs("THE WARD-STONE") == "Bring the ward-stone to the mystic.", "all three pieces his; the log: %s" % str(_log()))
	var why := await _take_home()
	_line(why == "", "home %s" % why)
	var had := _pieces()
	mark = await _talk("mystic")
	await _run(1.2)
	var got: Array = _pieces().filter(func(it): return not had.has(it))
	_line(mark and q.hunt_state == "given" and got.size() == 1 and got[0]["slot"] == "chest" and int(got[0]["affixes"]) == 4, "brought: a breastplate, fully modded: %s (level %s)" % [got[0]["name"] if got else "none", got[0]["ilvl"] if got else "-"])
	await _pic("hunt_prize")
	_line(_logs("THE WARD-STONE") == "", "out of the log: %s" % str(_log()))


func _pieces() -> Array:
	var out: Array = []
	for k in M.loot.gear:
		if M.loot.gear[k] != null:
			out.append(M.loot.gear[k])
	out.append_array(M.loot.bag.filter(func(x): return x is Dictionary))
	for d in M.loot._drops:
		if d["kind"] == "gear":
			out.append(d["item"])
	return out


## Never asked, and every laying: the hunt is the floor's all the same; the boss last.
func _p_hunt0() -> void:
	var q = M.quest610
	for v in ["floor9", "floor9_n1", "floor9_n2", "floor9_n3"]:
		OS.set_environment("WS_LAYING", v)
		await _hero(8, false)
		await _floor(9)
		var B := _beasts()
		var far: Array = B.keys().filter(func(k): return not M.quest_guard._reachable(B[k].world, 2.0))
		_line(q.hunt_state == "asked" and B.size() == 3 and far.is_empty(), "%s, never asked: the hunt all the same, all three there and to be walked to %s" % [M.NewFloor.pick.get("floor9", ""), str(far)])
		_clear_floor()
		for k in ["mistwolf", "warchief", "stag"]:
			await _kill(B[k])
			await _run(0.4)
		_line(await _home_way(10.0) and q.taken() == 3, "all three down, the Stag last: the way home rises")
	OS.set_environment("WS_LAYING", "")


## Falls half way and rises; the app closed half way, before and after the boss; and falls for good.
func _p_huntfall() -> void:
	var q = M.quest610
	await _hero(8, false)
	await _floor(9)
	var B := _beasts()
	await _kill(B["mistwolf"])
	await _run(1.0)
	h.world = M._free_near(h.world)
	h.life = 1.0
	h.unhurt = false
	var fell: bool = await _falls()
	await _asked()
	await _go(1.2)
	R.press("yes")
	await _go(5.0, func() -> bool: return h.alive)
	h.unhurt = true
	_line(fell and h.alive and M.place == "floor9" and q.hunt_left().size() == 2, "falls with one beast down, rises: the hunt as it was, two left")
	_clear_floor()
	for when in ["one down", "the Stag down too"]:
		if when != "one down":
			await _kill(_beasts()["stag"])
			await _run(1.0)
		var left: Array = q.hunt_left()
		var have: int = q.taken() + q._things.filter(func(t): return t["what"] == "piece").size()
		var r: Dictionary = Save.run_of(M)
		r["keep"] = Keep.of(M)
		var back: Dictionary = JSON.parse_string(JSON.stringify(r))
		M._build("town", "start")
		await _run(0.3)
		Save.restore_run(M, back)
		M._build(str(back["keep"]["place"]), "start")
		Keep.put_back(M, Keep.begin(M, back))
		await _run(3.0)
		_line(q.hunt_left() == left and M.home_way.state == "" and q.taken() + q._things.filter(func(t): return t["what"] == "piece").size() == have, "closed with %s, opened: left %s, no way home yet" % [when, str(q.hunt_left())])
	for k in _beasts().values():
		if not k.dead:
			await _kill(k)
	_line(await _home_way(10.0) and q.taken() == 3, "the last down: the way home rises, all three pieces his")


## The others half done, he falls to the floor's own foes and rises; then the app closed and opened: each as he left it.
func _p_falls() -> void:
	for f in [6, 7, 12, 15, 19]:
		await _hero(f - 1, false)
		if f == 6:
			M.quest610.roll = "asked"
		await _floor(f)
		match f:
			6:
				M.quest610.holds.st[0]["words"] = ["power"]
				M.quest610.holds._won(0)
				await _pick(M.quest610, M.quest610._things.find_custom(func(t): return t["what"] == "roll"))
			15:
				await _pick(M.quest1115)
			19:
				h.world = M._free_near(Vector2(float(M.quest1620._jar["x"]), float(M.quest1620._jar["y"])))
				await _run(0.5)
		var was := _state()
		var fell: bool = await _falls()
		await _asked()
		await _go(1.2)
		R.press("yes")
		await _go(5.0, func() -> bool: return h.alive)
		h.unhurt = true
		_line(fell and h.alive and _state() == was, "floor %d, half done, he falls and rises: %s" % [f, _state()])
		var r: Dictionary = Save.run_of(M)
		r["keep"] = Keep.of(M)
		var back: Dictionary = JSON.parse_string(JSON.stringify(r))
		M._build("town", "start")
		await _run(0.3)
		Save.restore_run(M, back)
		M._build(str(back["keep"]["place"]), "start")
		Keep.put_back(M, Keep.begin(M, back))
		await _run(0.5)
		_line(_state() == was, "closed there and opened: %s" % ("the same" if _state() == was else _state()))


func _state() -> String:
	var a = M.quest610
	var b = M.quest1115
	var c = M.quest1620
	return "roll %s %d, feather %s, jar %s %s, seals %d and %d lying, bird %s %s, captain %s %s; %s" % [a.roll, a.roll_pages, a.feather, b.jar, b._jar != null, b.taken(), b._things.size(),
		c.bird, c._bird_at != null, c.captain_jar, c._jar != null, str(_log())]


# --- 4 THE OBELISKS ---

func _p_pillars() -> void:
	var q = M.quest610
	await _hero(9, false)
	q.pieces = 7
	await _floor(10)
	var P = q.pillars
	P.light_at()
	await _run(0.2)
	h.world = M._free_near(Vector2(P.pillars[0]["x"], P.pillars[0]["y"]) + Vector2(1.0, 1.0))
	h._place()
	await _run(0.3)
	_line(P.in_hand() == 0 and P.near() < 0 and str(q.prompt()[0]) == "" and _said("Three obelisks blaze") != "", "floor 10: beside a burning obelisk nothing to set: \"%s\"" % _said("Three obelisks blaze"))
	_line(_logs("THE WARD-STONE") == "Bring the ward-stone to the mystic." or _logs("THE WARD-STONE") == "", "no obelisk in the log: %s" % str(_log()))
	for i in 3:
		for k in 12:
			P.pillars[i]["last"] = -99.0
			P.struck(Vector2(P.pillars[i]["x"], P.pillars[i]["y"]), 0.5)
	_line(P.siege_broken(), "struck down by blows, all three: the siege broken")


# --- 5 THE CRIER'S VOICE ---

func _p_jar() -> void:
	var q = M.quest1115
	await _hero(10)
	_line(q.jar_due() == "", "floor 10 beaten: not asked yet")
	await _hero(11)
	var mark: bool = await _talk("mystic")
	_line(mark and q.jar == "asked" and _said("The mystic: \"The Crier has no voice") != "", "floor 11 beaten: asked: %s" % _long("mystic"))
	_line(_logs("THE CRIER'S VOICE") == "Find the Crier's jar.", "the log: %s" % str(_log()))
	await _floor(12)
	_clear_floor()
	_line(q._jar != null and M.quest1620._jar == null and _marks().size() == 1, "floor 12: his jar, marked; the knight-captain's is not here")
	h.world = M._spot_near(Vector2(float(q._jar["x"]), float(q._jar["y"])), 1.0, h.world)
	h._place()
	await _run(0.5)
	_line(q.jar == "got", "taken")
	var why := await _take_home()
	var was := _words()
	await _talk("mystic")
	_line(why == "" and q.jar == "given" and q.Q["jarWords"].has(_new_word(was)), "home %s, brought: %s; %s %s" % [why, _new_word(was), _said("The mystic uncorks"), _said("She gives you")])
	_line(_log().is_empty(), "the log empty: %s" % str(_log()))


# --- 6 THE CITY SEALS ---

func _p_seals() -> void:
	var q = M.quest1115
	await _hero(12, false)
	q.jar = "given"
	await _floor(13)
	_clear_floor()
	for m in M._monsters.list.duplicate():
		if m.boss:
			await _kill(m)
	await _run(0.5)
	_line(q._things.is_empty() and _log().is_empty(), "floor 13: nothing of them; the log: %s" % str(_log()))
	await _hero(14)
	var mark: bool = await _talk("mystic")
	_line(mark and q.seals == "asked" and _said("The mystic: \"The Censor's ink") != "", "floor 14 beaten: asked: %s" % _long("mystic"))
	_line(_logs("THE CITY SEALS") == "Find the city seals (0 of 3).", "the log: %s" % str(_log()))
	await _run(0.6)
	await _pic("seals_ask")
	await _floor(15)
	_clear_floor()
	var where: Array = q._things.map(func(t): return (t["at"] as Vector2).round())
	_line(q._things.size() == 3 and _marks().size() == 3 and where.all(func(p): return M.quest_guard._reachable(p, 1.0)), "floor 15: three seals in three side rooms %s, on the maps, to be walked to" % str(where))
	for i in 3:
		h.world = M._spot_near(q._things[0]["at"], 4.0, h.world)
		h._place()
		M._hud.floor_card = {}
		await _run(0.8 if i > 0 else 1.6)
		await _pic("seals_mark%d" % i)
		if i == 1:
			_line(_logs("THE CITY SEALS") == "Pick up the city seal.", "one seen: \"%s\"" % _logs("THE CITY SEALS"))
		await _pick(q)
	_line(q.taken() == 3 and _logs("THE CITY SEALS") == "Set the seals down to dry the Censor's ink.", "all three: \"%s\"" % _logs("THE CITY SEALS"))
	var b = _boss()
	var Cz = preload("res://scripts/act2/censor.gd")
	b.words = []
	h.world = M._spot_near(b.world, 4.0, h.world)
	h._place()
	await _run(4.0, func(): return b.state != "sleep")
	var inked: bool = await _run(40.0, func(): return Cz.inked_count(M.map) >= 8)
	var shown := str(M.prompt()[0])
	await _run(0.1)
	await _pic("seals_ink")
	await M._key(KEY_E)
	await _run(0.1)
	await _pic("seals_prize")
	_line(inked and shown == "E: Set down a city seal (3 left)" and q.pages_used == 1 and _said("The city seal flares") != "", "his ink lies: \"%s\"; set down: \"%s\"" % [shown, _said("The city seal flares")])
	await _kill(b)
	await _run(0.5)
	_line(_said("The Censor falls, and every word") != "", "his fall: \"%s\"" % _said("The Censor falls"))
	_line(await _take_home() == "" and _logs("THE CITY SEALS") == "", "home; out of the log: %s" % str(_log()))


# --- 8, 10 THE SONGBIRD; the tower's lock; 7 the Moth's lines ---

func _p_bird() -> void:
	var q = M.quest1620
	await _hero(17)
	_line(q.bird_due() == "", "floor 17 beaten: not asked yet")
	await _hero(18)
	var mark: bool = await _talk("armourer")
	_line(mark and q.bird == "asked" and _said("The armourer: \"The King owns") != "", "floor 18 beaten: asked: %s" % _long("armourer"))
	_line(_logs("THE SONGBIRD") == "Find the bird before the King's throne.", "the log: %s" % str(_log()))
	await _floor(19)
	_clear_floor()
	await _kill(_boss())
	await _run(1.0)
	_line(q.bird_spot() != null and q.bird_named() and M.guide.bird_t > 0.0, "the King down: the bird before the throne, named, its banner up")
	h.world = M._free_near(q.bird_spot())
	h._place()
	await _run(0.5)
	_line(q.bird_whole() and _said("You take the SONGBIRD.") != "" and _logs("THE SONGBIRD") == "Bring the bird to the armourer.", "taken: \"%s\"" % _logs("THE SONGBIRD"))
	_line(M.way_down() == 20 and M.loot.cleared == 19, "the tower open to him already")
	var why := await _take_home()
	var was := _words()
	await _talk("armourer")
	_line(why == "" and q.bird == "mended" and QOF.D()["birdWords"].has(_new_word(was)), "home %s, brought: %s; %s %s" % [why, _new_word(was), _said("The armourer winds"), _said("He gives you")])
	# (the song in the last fight)
	await _floor(20)
	var m = _boss()
	m.waits = false
	m.wake_up()
	m.state = "chase"
	_line(q.song_ready(), "floor 20: the bird ready to sing in her fight")
	q.sing()
	_line(_said("The songbird sings.") != "", "it sings")
	var SL = preload("res://scripts/story_lines.gd")
	_line(SL.text("mothTop").begins_with("The Moth feeds") and SL.text("mothFall").begins_with("The Moth dies"), "her two lines: \"%s\" / \"%s\"" % [SL.text("mothTop"), SL.text("mothFall")])


# --- 9 THE KNIGHT-CAPTAIN ---

func _p_captain() -> void:
	var q = M.quest1620
	await _hero(18, false)
	await _floor(19)
	_line(q._jar != null and _said("The knight-captain stands silent in") != "" and _logs("THE KNIGHT-CAPTAIN") == "Find the jar with the captain's voice.", "floor 19: told, the log \"%s\"" % _logs("THE KNIGHT-CAPTAIN"))
	var at := Vector2(float(q._jar["x"]), float(q._jar["y"]))
	_line(M.quest_guard._reachable(at, 1.0) and _marks().size() >= 1, "his jar in a side room at %s, %.0f tiles from his post, on the maps, to be walked to" % [at.round(), at.distance_to(q.captain)])
	var knights: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind == "kknight").size()
	_clear_floor(M._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind == "kknight"))
	h.world = M._free_near(q.captain + Vector2(1.0, 1.0))
	h._place()
	h.unhurt = true
	await _run(0.4)
	q.captain_used()
	_line(q.captain_jar == "" and _said("The knight-captain stands at his post") != "", "spoken to: \"%s\"" % _said("The knight-captain stands at"))
	await _run(0.4)
	await _pic("captain_ask")
	h.world = M._free_near(at + Vector2(2.6, 1.0))
	h._place()
	M._hud.floor_card = {}
	await _run(5.0 if pics_on else 1.4)
	await _pic("captain_mark")
	h.world = M._free_near(at)
	h._place()
	await _run(0.5)
	_line(q.captain_jar == "got" and _logs("THE KNIGHT-CAPTAIN") == "Return the captain's voice.", "taken: \"%s\"" % _logs("THE KNIGHT-CAPTAIN"))
	h.world = M._free_near(q.captain + Vector2(1.0, 1.0))
	h._place()
	await _run(0.5)
	var had := _pieces()
	await M._key(KEY_E)
	await _run(0.3)
	await _pic("captain_prize")
	await _run(1.0)
	var left: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind == "kknight").size()
	_line(q.captain_jar == "given" and _pieces().any(func(it): return not had.has(it)) and knights > 0 and left == 0, "brought: his weapon; %d knights stand down" % knights)
	_line(_logs("THE KNIGHT-CAPTAIN") == "", "out of the log: %s" % str(_log()))


# --- one who ignores them all ---

func _p_ignore() -> void:
	var out := ["no ", "missed", "left behind", "still lies", "still carries"]
	for f in [6, 7, 12, 15, 19]:
		await _hero(f - 1)
		M.quest610.roll = ""
		await _floor(f)
		_clear_floor()
		var why := await _home()
		await _run(0.5)
		_line(why == "" and M.loot.cleared == f and M.way_down() == f + 1, "floor %d, nobody spoken to, nothing sought: home %s, on to %d" % [f, why, M.way_down()])
		var said: Array = M.loot.msgs.map(func(m): return str(m.get("text", m)))
		_line(not said.any(func(s): return out.any(func(o): return str(s).to_lower().contains(o))), "no word of blame: %s" % str(said))
		var left: Array = _log().filter(func(l): return not l.contains("ring") and not l.contains("back"))
		_line(left.is_empty(), "nothing left in the log but what he carries: %s" % str(_log()))


# --- when a floor counts as beaten ---

func _p_cleared() -> void:
	for f in range(1, 21):
		await _hero(f - 1, false)
		if f <= 5:
			M.loot.meld = ""
			M.way_depth = f
			M.loot.furnace = "done"
		if f == 6:
			M.loot.meld = "open"
		await _floor(f)
		_clear_floor()
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and m.has_meta("piece") and not m.boss:
				m._die()
		_bosses_fall()
		await _run(1.0)
		var c: int = M.loot.cleared
		var way: int = M.way_depth
		var want: int = f if f != 5 else 4
		var next: int = mini(f + 1, 20) if f != 5 else 5
		_line(c == want and way == next, "floor %d, its boss down: cleared %d, the way to %d%s" % [f, c, way, " (5: once home, and the gate waits for the Meldstone)" if f == 5 else ""])


# --- the royals of 16 ---

func _p_royals() -> void:
	var P := preload("res://scripts/packed.gd")
	var short := [0, 0]
	var gone := {}
	for on in [0, 1]:
		for s in 120:
			var map = FMap.new("res://assets/floor16/layout.json")
			var data: Dictionary = JSON.parse_string(P.text("res://assets/floor16/monsters.json"))
			Shuffle.lay(data, map, 1000 + s * 7919, {"pool": M.loot.words_found_at(16), "depth": 16, "kinds": true, "bosses": true, "royals": on == 1})
			var there := {}
			for m in data["monsters"]:
				if m.get("royal") != null:
					there[str(m["royal"])] = true
			for r in ["princess", "prince", "queen", "king"]:
				if not there.has(r):
					gone["%s%d" % [r, on]] = int(gone.get("%s%d" % [r, on], 0)) + 1
			if there.size() < 4:
				short[on] += 1
	_line(short[1] == 0, "floor 16, 120 visits: a royal's pack missing in %d as it was, in %d now (%s)" % [short[0], short[1], str(gone)])


# --- the old saves ---

func _old(c: int, with: Dictionary) -> Array:
	var r: Dictionary = M.trial_run(M._arg("hero") if M._arg("hero") != "" else "warrior", clampi(c + 1, 2, 20))
	for k in ["feather", "roll", "jar", "bird", "captainJar", "court"]:
		r[k] = ""
	for k in ["pieces", "rollPages", "pages", "birdParts"]:
		r[k] = 0
	r["cleared"] = c
	r["way"] = c + 1
	r["meld"] = "open"
	r["ring"] = true
	r["furnace"] = "done"
	r.merge(with, true)
	M.slot_note = []
	Save.restore_run(M, JSON.parse_string(JSON.stringify(r)))
	M.trial = 0
	var told: Array = M.slot_note.duplicate()
	M.slot_note = []
	# (saved and opened again: not a second time)
	var again: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	Save.restore_run(M, again)
	var twice: Array = M.slot_note.duplicate()
	M.slot_note = []
	return [told, twice]


func _p_old() -> void:
	var q6 = M.quest610
	var q11 = M.quest1115
	var q16 = M.quest1620
	var a := _old(7, {"roll": "asked", "rollPages": 1, "feather": "given"})
	_line(q6.roll_due() == "rollGive" and a[0].size() == 1 and a[1].is_empty(), "one page of three: the roll whole, hers to pay; told %s, once" % str(a[0]))
	a = _old(9, {"roll": "given", "feather": "given", "pieces": 3})
	_line(q6.hunt_whole() and q6.mystic_due() == "huntGive" and a[0].size() == 1 and a[1].is_empty(), "two pieces of three, floor 9 beaten: the breastplate hers to give; told %s" % str(a[0]))
	a = _old(8, {"roll": "given", "feather": "given", "pieces": 1})
	_line(q6.hunt_state == "" and q6.taken() == 1 and a[0].is_empty(), "one piece, floor 9 to come: kept, the hunt still to be asked")
	a = _old(9, {"roll": "given", "feather": "given", "pieces": 1})
	_line(q6.hunt_state == "given" and a[0] == [QOF.t("closed")], "one piece, floor 9 behind him: over; told %s" % str(a[0]))
	a = _old(12, {"roll": "given", "feather": "given", "pieces": 7, "jar": "got"})
	_line(q11.jar_due() == "jarGive" and q6.hunt_state == "given" and a[0].is_empty(), "the Fen long beaten, the Crier's jar in hand: still hers to pay, nothing else")
	a = _old(13, {"roll": "given", "feather": "given", "jar": "given", "pages": 1})
	_line(q11.taken() == 1 and a[0].size() == 1, "one unstruck page: a seal in his hand; told %s" % str(a[0]))
	a = _old(18, {"roll": "given", "feather": "given", "jar": "given", "bird": "asked", "birdParts": 1})
	_line(q16.bird == "asked" and a[0].is_empty(), "the bird's key alone, floor 19 to come: the bird still to be found")
	a = _old(18, {"roll": "given", "feather": "given", "jar": "given", "bird": "asked", "birdParts": 3})
	_line(q16.bird == "mended" and a[0].size() == 1 and a[1].is_empty(), "its key and its spring: mended and paid; told %s" % str(a[0]))
	a = _old(19, {"roll": "given", "feather": "given", "jar": "given", "bird": "asked", "birdParts": 6, "way": 19})
	_line(q16.bird_due() == "birdGive" and M.way_down() == 20, "stuck before the tower with two of three, the bird one of them: hers no more: the tower open, the bird his to bring")
	a = _old(16, {"roll": "given", "feather": "given", "jar": "given", "captainJar": "got"})
	_line(q16.captain_jar == "got" and a[0].is_empty(), "the captain's voice from floor 12: kept for floor 19")
	a = _old(19, {"roll": "given", "feather": "given", "jar": "given", "captainJar": "got", "bird": "mended"})
	_line(q16.captain_jar == "" and q16.bird == "mended" and a[0] == [QOF.t("closed")], "his voice, floor 19 behind him: over; told %s" % str(a[0]))
	for f in ["normal", "hardcore"]:
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(ProjectSettings.globalize_path("res://") + "../docs/audit/2026-12-23/one-life/old_saves/%s.json" % f))
		M.slot_note = []
		Save.restore_run(M, d["run"])
		_line(M.loot.level == int(d["run"]["level"]) and M.loot.gold == int(d["run"]["gold"]), "the kept old save %s (floor %d beaten): opens; told %s" % [f, M.loot.cleared, str(M.slot_note)])
		M.slot_note = []


## The line said as he comes into town.
func _p_oldlate() -> void:
	var r: Dictionary = M.trial_run(M._arg("hero") if M._arg("hero") != "" else "warrior", 10)
	r.merge({"cleared": 9, "way": 10, "feather": "given", "pieces": 3, "roll": "given", "meld": "open", "ring": true, "furnace": "done"}, true)
	Save.restore_run(M, r)
	M.trial = 0
	await _town()
	M.say_slot_note()
	await _run(0.2)
	_line(_said("An old task is done: the ward-stone.") != "", "said in town: \"%s\"" % _said("An old task"))
	var had := _pieces()
	await _talk("mystic")
	await _run(1.0)
	_line(_pieces().any(func(it): return not had.has(it) and it["slot"] == "chest"), "and she pays it")

