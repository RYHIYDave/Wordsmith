## THE WAITING BETWEEN TOWN AND LEVEL, MEASURED (portal_ahead.gd; `--only=portalwait --portalrun=1 --levels=2:ossuary,7:keep`): each level gone to from his
## town by the wheel as one goes, and home again by its light, by the wall clock; a screen or none (without one: the game's own work alone, nothing drawn).
## A line a trip, PORTALWAIT: the longest still picture and all over 50 ms, from the moment the light has him till 3 s after he stands there; the town's
## frames while it fetches; the memory held.
extends RefCounted

const PR := preload("res://scripts/portal_run.gd")
const Ahead := preload("res://scripts/portal_ahead.gd")
var M
var h
var _at: Array = []
var _on := false


func _look(dir: String) -> void:
	var n := 0
	var went := false
	while true:
		await RenderingServer.frame_post_draw
		if M.ahead == null or not M.ahead.going and not went:
			continue
		M.get_viewport().get_texture().get_image().save_jpg("%s/light_%03d.jpg" % [dir, n], 0.9)
		n += 1
		went = M.ahead.going


func _drawn() -> void:
	if _on:
		_at.append(Time.get_ticks_usec())


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	if DisplayServer.get_name() == "headless":
		M.get_tree().process_frame.connect(_drawn)
	else:
		RenderingServer.frame_post_draw.connect(_drawn)
	var L: PackedStringArray = M._arg("levels").split(",", false) if M._arg("levels") != "" else PackedStringArray(["2:ossuary", "7:keep", "10:fen", "16:garden"])
	Ahead.watch = true
	# (`--look=1`: pictures of the light instead: they cost more than what is measured)
	if M._arg("look") == "1":
		_look(_dir)
	var stay := float(M._arg("stay")) if M._arg("stay") != "" else 12.0
	# (`--same=1`: the same visit's number laid in one go and in pieces under the light, all of it fetched ahead: the same floor?)
	if M._arg("same") != "":
		var bad := 0
		for i in L.size():
			bad += 0 if await _same(int(L[i].get_slice(":", 0)), L[i].get_slice(":", 1), 1000 + i * 77) else 1
		print("PORTALSAME DONE, %d floors, %d not the same" % [L.size(), bad])
		return
	if M._arg("hands") == "1":
		await _hands()
		return
	for i in L.size():
		var lv := int(L[i].get_slice(":", 0))
		await _trip(lv, L[i].get_slice(":", 1), stay)
	print("PORTALWAIT DONE")


func _gaps() -> Array:
	var out: Array = []
	for i in range(1, _at.size()):
		out.append((_at[i] - _at[i - 1]) / 1000.0)
	return out


func _told(g: Array) -> Dictionary:
	var s: Array = g.duplicate()
	s.sort()
	if s.is_empty():
		return {}
	return {"longest": roundi(s[-1]), "over50": s.filter(func(x): return x > 50.0).map(func(x): return roundi(x)).slice(-8), "mid": snappedf(s[s.size() / 2], 0.1), "p95": snappedf(s[int(s.size() * 0.95)], 0.1), "frames": s.size()}


static func held() -> Dictionary:
	var o: Array = []
	OS.execute("grep", ["-E", "VmRSS|VmHWM", "/proc/%d/status" % OS.get_process_id()], o)
	var r := RegEx.create_from_string("(VmHWM|VmRSS):\\s+(\\d+)")
	var v := {}
	for m in r.search_all(str(o[0]) if not o.is_empty() else ""):
		v["now" if m.get_string(1) == "VmRSS" else "most"] = roundi(float(m.get_string(2)) / 1024.0)
	v["pictures"] = roundi(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
	return v


## The longest pieces of the laying, and what they were: a list to work from.
func _pieces(what: String) -> void:
	var L: Array = Ahead.told
	Ahead.told = []
	L.sort_custom(func(a, b): return a[0] > b[0])
	var W: Array = Ahead.waits
	Ahead.waits = []
	W.sort_custom(func(a, b): return a[1] > b[1])
	print("WAITS %s: %d asides %.0f ms: %s; not ahead: %s" % [what, W.filter(func(e): return e[1] > 0.0).size(), W.reduce(func(a, e): return a + e[1], 0.0), ", ".join(W.slice(0, 12).map(func(e): return "%s %.0f" % e)), ", ".join(W.filter(func(e): return str(e[0]).begins_with("NOT")).map(func(e): return e[0]))])
	print("PIECES %s: %s" % [what, ", ".join(L.filter(func(e): return e[0] > 9.0).slice(0, 24).map(func(e): return "%s %.1f" % [e[1], e[0]]))])


func _secs(s: float) -> void:
	var t := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t < s * 1000.0:
		await M.get_tree().process_frame


## All that is laid on a floor by the visit's number, and by the running dice after it.
func _all_of() -> Dictionary:
	var out := {"laying": M.files_of(M.place), "hero": str(h.world), "walk": hash(M.map.walk), "crowds": [], "doors": str(M.map.doors.map(func(d): return [d["kind"], d["open"]])), "props": str(M.map.props)}
	out["foes"] = M._monsters.list.filter(func(m): return is_instance_valid(m)).map(func(m): return str([m.kind, m.world, m.face, m.words, m.carries, m.rarity, snappedf(m.xp, 0.01), snappedf(m.max_life, 0.01), m.pack_id]))
	if M._monsters.horde != null:
		out["crowds"] = M._monsters.horde.crowds.map(func(c): return str([c["at"], c["most"], c["size"], c["shape"]]))
	out["chained"] = M.chained_rares.map(func(c): return str(c.get("at")))
	out["rift"] = str([M.rift.at, M.rift.place]) if M.rift != null else ""
	var figs: Array = M._monsters._figures.keys()
	figs.sort()
	out["figures"] = str(figs)
	out["place"] = str(M._place.get_children().map(func(c): return c.get_class() + (c.get_script().resource_path if c.get_script() != null else "")))
	out["stands"] = M._place.get_children().map(func(c): return c.get_children().filter(func(q): return not q.is_queued_for_deletion()).size())
	out["under"] = M._place.get_children().filter(func(c): return c.get_child_count() < 12).map(func(c): return c.get_children().filter(func(q): return not q.is_queued_for_deletion()).map(func(q): return q.get_class() + (q.get_script().resource_path.get_file() if q.get_script() != null else "")))
	return out


func _same(lv: int, card: String, seed: int) -> bool:
	var got: Array = []
	# (`--same=2`: only in one go, and what is laid said in a number a part: to be held against another state of the game)
	for way in ["one go", "in pieces"] if M._arg("same") != "2" else ["one go"]:
		_stand_in_town(lv, card)
		if M.get("ahead") != null:
			M.ahead.forget()
		M.NewFloor.last = {}
		M.visit_next = seed
		if way == "one go":
			if card == "last":
				M.in_endless = true
				M._build("final", "start")
				M._arrived()
			else:
				M.go_warp("floor%d" % M.way_down())
			# (what is put off to the frame's end done, nobody a step further, nothing drawn yet)
			M._place.visible = false
			M.get_tree().paused = true
			await M.get_tree().process_frame
			await M.get_tree().process_frame
			got.append(_all_of())
			M._place.visible = true
			M.get_tree().paused = false
			continue
		var t := Time.get_ticks_msec()
		while (M.ahead.plan.is_empty() or M.ahead._task >= 0 or M.ahead._asked != "" or not M.ahead._jobs.is_empty()) and Time.get_ticks_msec() - t < 60000:
			await M.get_tree().process_frame
		M.go_portal()
		while M.is_home(M.place) or Ahead.cut:
			await M.get_tree().process_frame
		got.append(_all_of())
		while M.ahead.going:
			await M.get_tree().process_frame
	if got.size() < 2:
		print("PORTALPRINT level %d %s: %s" % [lv, card, JSON.stringify(got[0].keys().reduce(func(a, k): a[k] = hash(str(got[0][k])); return a, {}))])
		return true
	var ok := true
	for k in got[0]:
		var a := str(got[0][k])
		var b := str(got[1][k])
		if a != b:
			ok = false
			var i := 0
			while i < mini(a.length(), b.length()) and a[i] == b[i]:
				i += 1
			print("PORTALSAME level %d %s: %s is not the same: ...%s... and ...%s..." % [lv, card, k, a.substr(maxi(0, i - 60), 160), b.substr(maxi(0, i - 60), 160)])
	print("PORTALSAME level %d %s, %s: %d foes, %d crowds, %s" % [lv, card, got[0]["laying"], got[0]["foes"].size(), got[0]["crowds"].size(), "the same" if ok else "NOT THE SAME"])
	return ok


## `--hands=1`: what he does while the light has him: a thumb put down walks him from the moment he lands there; a tap is no blow; the phone put away and its back
## button write no save and open no page; another card dealt while the next level is being fetched: the old one's things let go; the switch's own trip ends whole.
func _hands() -> void:
	var bad := 0
	_stand_in_town(3, "keep")
	M._touch.on = true
	await _secs(3.0)
	var was: String = str(M.ahead.plan.get("key", ""))
	M.portal["card"] = "garden"
	var t := Time.get_ticks_msec()
	while str(M.ahead.plan.get("key", "")) in [was, ""] and Time.get_ticks_msec() - t < 9000:
		await M.get_tree().process_frame
	var kept: Array = Ahead._store.keys().filter(func(k): return str(k).contains("keep"))
	bad += _say(was.contains("keep") and str(M.ahead.plan.get("key", "")).contains("garden") and kept.is_empty(), "another card dealt: \"%s\", then \"%s\"; kept of the first: %s" % [was, M.ahead.plan.get("key", ""), kept])
	var saves: bool = M.saving
	M.saving = true
	M.go_portal()
	while not Ahead.cut:
		await M.get_tree().process_frame
	var wrote: bool = M.save_now()
	M._notification(M.NOTIFICATION_WM_GO_BACK_REQUEST)
	_touch_at(1, Vector2(900, 300), true)
	await M.get_tree().process_frame
	_touch_at(1, Vector2(900, 300), false)
	_touch_at(0, Vector2(200, 420), true)
	await M.get_tree().process_frame
	var d := InputEventScreenDrag.new()
	d.index = 0
	d.position = Vector2(290, 470)
	Input.parse_input_event(d)
	var held: bool = M.get_tree().paused
	while M.ahead.holding:
		await M.get_tree().process_frame
	M.saving = saves
	var from: Vector2 = h.world
	var blows := 0
	# (he is his own from the moment he lands, and goes nowhere before he is seen: portal_ahead.gd)
	while M.ahead.going:
		await M.get_tree().process_frame
	bad += _say(h.world.distance_to(from) < 0.01 and h.ride_lift == 0.0 and h.modulate.a == 1.0, "till he lands he stands where he comes down: %.2f tiles from there, %.1f over the floor" % [h.world.distance_to(from), h.ride_lift])
	t = Time.get_ticks_msec()
	while Time.get_ticks_msec() - t < 1000:
		await M.get_tree().process_frame
		blows += 1 if h._act != "" else 0
	bad += _say(h.world.distance_to(from) > 1.0, "a thumb put down in the light walks him: %.1f tiles in the first second" % h.world.distance_to(from))
	bad += _say(blows == 0, "a tap into the light is no blow there (%d)" % blows)
	bad += _say(held and not wrote and not M.get_tree().paused and M._mini.open == "" and not M._inv.visible and M._hud.is_visible_in_tree(), "nothing saved, no page open, the screen's things back")
	_touch_at(0, Vector2(290, 470), false)
	await _secs(0.5)
	from = h.world
	await _secs(0.4)
	bad += _say(h.world.distance_to(from) < 0.2 and not M.ahead.going and M.save_now() == (saves and M.hero.alive), "the thumb lifted, he stands; the light is gone")
	print("PORTALHANDS DONE, %d wrong" % bad)


func _say(ok: bool, what: String) -> int:
	print("PORTALHANDS %s: %s" % ["OK" if ok else "WRONG", what])
	return 0 if ok else 1


func _touch_at(i: int, at: Vector2, down: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = i
	e.position = at
	e.pressed = down
	Input.parse_input_event(e)


func _stand_in_town(lv: int, card: String) -> void:
	M.set_class(M._arg("cls") if M._arg("cls") != "" else "warrior", true)
	preload("res://scripts/save.gd").restore_run(M, {"cls": h.cls, "level": 12, "way": mini(lv, 20), "cleared": lv - 1, "depth": mini(lv, 20), "oneLife": true, "ring": true, "asked": true})
	M.portal = {"level": lv, "card": card, "deck": ["ward", "gate", "yard", "ledge"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true, "big": lv}}
	# (past the twentieth: 25:last the last hall)
	M.endless = maxi(0, lv - 20)
	if lv > 20:
		M.endless_floor = PR.card(card)["floor"]
	M.loot.taught = true
	M.loot.burn_tut = "done"
	M.talk_said["burnLesson"] = [1]
	h.walked = 1000.0
	M._build(M.home_place(), "start")
	M._arrived()
	h.unhurt = true


func _trip(lv: int, card: String, stay: float) -> void:
	_stand_in_town(lv, card)
	await _secs(1.0)
	# --- the town, while the next level is fetched
	_at = []
	_on = true
	await _secs(stay)
	_on = false
	var town := _told(_gaps())
	var mem_town := held()
	# (seconds in town till all of it was there)
	mem_town["fetched"] = snappedf(M.ahead.fetched, 0.1) if M.ahead != null else 0.0
	# (`--listing=1`, the switch off: where a trip begins and ends, among what the game says it takes in: tools/portal_ahead_list.py)
	var lists: bool = M._arg("listing") == "1"
	# --- in
	var P = M.town.portal
	M.town.talker._said_now = {"wordsmith": true, "armourer": true, "mystic": true, "stranger": true}
	h.world = Vector2(P.at.x - 0.2, P.at.y + 2.6)
	h._place()
	M.town.way_out.ask()
	preload("res://scripts/check_warp_hand.gd").plain(M)
	var t := Time.get_ticks_msec()
	while is_instance_valid(P) and not P.state in ["taking", "gone"] and Time.get_ticks_msec() - t < 60000:
		await M.get_tree().process_frame
	_at = []
	_on = true
	_drawn()
	var t0 := Time.get_ticks_usec()
	if lists:
		print("LISTING %s" % ("final" if card == "last" else "floor%d" % M.way_down()))
	while M.is_home(M.place) and Time.get_ticks_msec() - t < 90000:
		await M.get_tree().process_frame
	while M.ahead != null and M.ahead.going:
		await M.get_tree().process_frame
	var there := (Time.get_ticks_usec() - t0) / 1000000.0
	await _secs(3.0)
	_on = false
	var into := _told(_gaps())
	print("LATE %s: %s" % [M.place, ", ".join(range(1, _at.size()).filter(func(i): return _at[i] - _at[i - 1] > 40000).map(func(i): return "%.0f ms at %.2f s" % [(_at[i] - _at[i - 1]) / 1000.0, (_at[i] - _at[0]) / 1000000.0]))])
	_pieces("in " + M.place)
	if lists:
		print("LISTED %s %s" % [M.place, M.files_of(M.place)])
	await _secs(2.0)
	var mem_in := held()
	print("PORTALWAIT IN %s" % JSON.stringify({"level": lv, "card": card, "place": M.place, "secs": snappedf(there, 0.01), "still": into, "town": town, "mem_town": mem_town, "mem_level": mem_in}))
	# --- home: his boss gone, the light come up, into it
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.take_off(m)
	# (as his fall is told: the light comes up, and the town is fetched: portal_ahead.gd)
	M._monsters.boss_fell = true
	await _secs(maxf(stay, 6.0))
	var mem_both := held()
	_at = []
	_on = true
	await M.get_tree().process_frame
	_drawn()
	t0 = Time.get_ticks_usec()
	if lists:
		print("LISTING %s" % M.home_place())
	M._into_light()
	while M.ahead != null and M.ahead.going:
		await M.get_tree().process_frame
	var back := (Time.get_ticks_usec() - t0) / 1000000.0
	await _secs(3.0)
	_on = false
	if lists:
		print("LISTED %s %s" % [M.place, M.files_of(M.place)])
	var home := _told(_gaps())
	_pieces("home " + M.place)
	await _secs(1.0)
	print("PORTALWAIT HOME %s" % JSON.stringify({"level": lv, "card": card, "place": M.place, "secs": snappedf(back, 0.01), "still": home, "mem_level_and_town": mem_both, "mem_town": held()}))
