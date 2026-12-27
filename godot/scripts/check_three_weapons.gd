## THE WARRIOR'S THREE WEAPONS IN THE RUNNING GAME, BY REAL TOUCHES (`--only=threeweapons --touch=1 --phone=1266x585 --shots=<dir>`, `--whirl1=1`: his Whirl as he starts):
##   --step=town   a new Warrior from the start screen; on the talents' page each weapon tapped: what he holds in the bag, in town, through the wheel, on level 1; saved with the axe
##   --step=again  the app opened again: the axe still his, on the start screen, on the hero cards and in town
##   --step=blows  on level 1 with each: three taps, the hold, a swipe, swipe and hold let go early, half way and late, struck, falling: which move, which pictures, whom it hurts, what is heard
##   --step=rules  a point spent on a weapon's own talent, then another weapon tapped; UNDO; the switch; unique weapons worn
## A line a thing, THREEWEAPONS.
extends "res://scripts/check_menus_anew.gd"

const WEAPONS := {"greatsword": "", "battleaxe": "axe", "warhammer": "hammer"}
var _seen_groups := {}


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("THREEWEAPONS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _pic(name: String, r := Rect2i()) -> void:
	await RenderingServer.frame_post_draw
	var im: Image = M.get_viewport().get_texture().get_image()
	if r.size.x > 0:
		im = im.get_region(r)
	im.save_png("%s/%s.png" % [dir, name])


## Him alone, as he stands on the screen.
func _him(name: String, half := Vector2i(110, 110)) -> void:
	var c := Vector2i(h.get_global_transform_with_canvas().origin) - Vector2i(0, 50)
	await _pic(name, Rect2i(c - half, half * 2).intersection(Rect2i(0, 0, 1266, 585)))


func _go(s: float) -> void:
	for i in int(s * 30.0):
		await M.get_tree().process_frame


func _quiet() -> void:
	for i in 60:
		if M.talk_up():
			M.talk.on()
		await M.get_tree().process_frame
	if M._mini.open == "onelife":
		M.one_life_told()
	M._mini.show_panel("")
	if inv.visible:
		inv.toggle()
	M.get_tree().paused = false


func _told() -> String:
	return "%s, %s, painted %s" % [h.weapon, h.art.group, ",".join(h.painted.arts().map(func(a): return a.group))]


## Whether everything he is drawn from is of the weapon `w`.
func _of(w: String) -> bool:
	var a: String = WEAPONS[w]
	var g: String = h.art.group
	var p: Array = h.painted.arts().map(func(q): return str(q.group))
	return h.weapon == w and h.arms() == a and (g == "warrior-" + a if a != "" else g == "warrior") and p == [("warrior-" + a if a != "" else "warrior") + "_moves"]


func _open_talents() -> void:
	if not inv.visible:
		inv.toggle()
		await _go(0.4)
	await tab("talents")
	await _go(0.4)


func _stone(id: String) -> void:
	for q in inv._tal.lay["nodes"]:
		if q["def"]["id"] == id:
			await tap(on(Rect2(q["r"].position * 2.0, q["r"].size * 2.0)))
			await _go(0.3)
			return
	print("THREEWEAPONS no stone ", id)


func _button(what: String) -> bool:
	for b in inv._tal_buttons + inv._tal_ask_buttons:
		if b[1] == what:
			await tap(on(b[0]))
			await _go(0.4)
			return true
	return false


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	# (the finger's time is the game's, not this machine's: a swipe is a swipe however slowly it is drawn here)
	M.get_tree().process_frame.connect(func() -> void:
		if M._touch != null and is_instance_valid(M._touch):
			M._touch.fake_now = int(Engine.get_process_frames() * 1000.0 / 30.0))
	await _go(1.0)
	await call("_" + M._arg("step"))
	print("THREEWEAPONS %s DONE: %d things, WRONG %s" % [M._arg("step"), n, bad])
	M.get_tree().quit()


func _town() -> void:
	M._title_picked("warrior", "normal", "town")
	await _go(2.0)
	await _quiet()
	L.taught = true
	for w in ["battleaxe", "warhammer", "greatsword", "battleaxe"]:
		await _open_talents()
		await _stone(w)
		_line(_of(w), "%s tapped: %s" % [w, _told()])
		await _pic("bag_" + w)
		inv.toggle()
		await _go(0.5)
		_line(_of(w) and h.art.place.ends_with("own"), "in town: %s, %s" % [_told(), h.art.place])
		await _him("town_" + w)
	for w in ["battleaxe", "warhammer"]:
		if h.weapon != w:
			await _open_talents()
			await _stone(w)
			inv.toggle()
		M.go_portal()
		var t := 0.0
		while (M.is_home(M.place) or M._going or M.ahead.going) and t < 60.0:
			t += 1.0 / 30.0
			await M.get_tree().process_frame
			if int(t * 30.0) % 45 == 20:
				await _pic("way_%s_%02d" % [w, int(t * 10.0)])
		await _go(1.0)
		_line(M.place == "floor1" and _of(w), "through the wheel to %s: %s, %s" % [M.place, _told(), h.art.place])
		await _him("level_" + w)
		if w == "battleaxe":
			M.go_to("town", "start")
			await _go(3.0)
			await _quiet()
	M.go_to("town", "start")
	await _go(3.0)
	await _quiet()
	_line(_of("warhammer"), "home again: %s" % _told())
	_line(M.save_now(), "saved with the hammer")


func _again() -> void:
	await _pic("title")
	var t = M._title.get_child(0)
	_line(h.weapon == "warhammer", "the app opened again: %s" % _told())
	t.open_cards()
	await _go(1.5)
	await _pic("cards")
	_line(t.cards._art["warrior"].group == "warrior-hammer", "his card: %s" % t.cards._art["warrior"].group)
	t._cards_back()
	M._resume()
	await _go(1.0)
	await _quiet()
	_line(_of("warhammer"), "in town: %s" % _told())
	await _him("again_town")


func _swiped(way: Vector2, hold: float) -> void:
	var a := Vector2(950, 340)
	_touch(a, true)
	await M.get_tree().process_frame
	for i in 4:
		_touch(a + way * 24.0 * (i + 1), true, true)
		await M.get_tree().process_frame
	await _go(hold)
	_touch(a + way * 96.0, false)


## Three who stand and are struck, before him.
func _foes(life := 4000.0) -> Array:
	var out: Array = []
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	for q in [[1.5, 0.0], [1.9, 0.7], [1.9, -0.7], [2.8, 0.0]]:
		var s: Vector2 = h.face
		var m = M._monsters.call_up("skeleton", M._free_near(h.world + s * q[0] + s.orthogonal() * q[1]), 900 + out.size(), -s)
		if m == null:
			continue
		m.max_life = life
		m.life = life
		m._cd = 1e9
		m.speed = 0.0
		m.seen = true
		out.append(m)
	return out


func _one(w: String, what: String, id: int, act: Callable, secs: float, hurts := true) -> void:
	h.world = _spot
	h._place()
	h._turn(Vector2(0.7071, 0.7071).rotated(0.0))
	h.life = h.max_life
	h._lunge_cd = 0.0
	if h.kit != null:
		for i in h.kit.cd.size():
			h.kit.cd[i] = 0.0
	var F := _foes()
	# (they come up, and he has his breath again)
	await _go(3.0)
	for m in F:
		m.state = "chase"
	var before: float = F.reduce(func(s, m): return s + m.life, 0.0)
	var at: Vector2 = h.world
	h.sfx.told = []
	var lists := {}
	var watch := func() -> void:
		var p: Array = h.painted.picture() if false else []
		lists["%s:%s" % [h.art.group, str(h._list)]] = true
	M.get_tree().process_frame.connect(watch)
	await act.call()
	await _go(secs * 0.4)
	await _him("%s%s_%s_a" % [w, M._arg("wear"), what], Vector2i(230, 170))
	await _go(secs * 0.6)
	M.get_tree().process_frame.disconnect(watch)
	if M._arg("tell") == "1":
		print("   foes: ", F.map(func(m): return "%s %.2f off, life %.0f of %.0f, %s, dead %s" % [m.kind, m.world.distance_to(h.world), m.life, m.max_life, m.state, m.dead]), " facing ", h.face, " shut in ", F.map(func(m): return M._monsters.shut_in(m)), " said ", h.fx.floaters.map(func(q): return q.get("text", q)))
	var after: float = F.reduce(func(s, m): return s + (m.life if is_instance_valid(m) else 0.0), 0.0)
	var heard := {}
	for q in h.sfx.told:
		heard[str(q[1])] = true
	_line((_of(w) or M._arg("wear") != "") and (after < before) == hurts, "%s %s: %s; hurt %.0f, went %.1f; heard %s; lists %s" % [w, what, str(h.loadout.id(id)) if id >= 0 else "-", before - after, h.world.distance_to(at), ",".join(heard.keys()), ",".join(lists.keys())])


var _spot := Vector2.ZERO
func _blows() -> void:
	M._title_picked("warrior", "normal", "town")
	await _go(2.0)
	await _quiet()
	M.go_to("floor1", "start")
	await _go(4.0)
	var finder = preload("res://scripts/check_ranger_run.gd").new()
	finder.M = M
	finder.h = h
	_spot = finder._open_spot(6)
	# (never in a room whose door is still shut: whoever stands there cannot be hurt, the game's own rule: monsters.gd shut_in)
	_spot = h.world
	for r in range(4, 30):
		for k in 24:
			var p: Vector2 = h.world + Vector2(r, 0).rotated(TAU * k / 24.0) * 0.5
			var free := true
			for a in 12:
				var q: Vector2 = p + Vector2(3.2, 0).rotated(TAU * a / 12.0)
				free = free and M.map.open_at(floori(q.x), floori(q.y)) and M.map.open_at(floori(p.x + (q.x - p.x) / 2.0), floori(p.y + (q.y - p.y) / 2.0))
			if free and _spot == h.world:
				_spot = p
	if M.sight != null:
		M.sight.see_all()
	L.taught = true
	L.word_tried = true
	h.first_levels = false
	h.unhurt = false
	var only: String = M._arg("of")
	for w in WEAPONS if only == "" else [only]:
		h.world = _spot
		await _open_talents()
		await _stone(w)
		inv.toggle()
		await _go(0.4)
		if M._arg("wear") != "":
			await _wear(M._arg("wear"))
		_line(_of(w) or M._arg("wear") != "", "on level 1, %s: %s; his moves %s" % [w, _told(), [0, 1, 2].map(func(i): return h.loadout.id(i))])
		if M._arg("fallonly") != "":
			h.world = _spot
			_foes()
			await _go(0.4)
			h.hurt(5.0)
			await _go(0.13)
			await _him(w + "_struck")
			_line(_of(w), "%s struck: %s" % [w, _told()])
			await _go(1.0)
			h._fall()
			for i in 4:
				await _go(0.5)
				await _him("%s_fall%d" % [w, i])
			_line(not h.alive, "%s, his fall: %s" % [w, _told()])
			continue
		await _one(w, "taps", 0, func() -> void:
			for i in 3:
				await tap(Vector2(950, 340))
				await _go(0.2), 1.0)
		await _one(w, "hold", 1, func() -> void:
			_touch(Vector2(950, 340), true)
			await _go(0.9)
			_touch(Vector2(950, 340), false), 1.6)
		await _one(w, "roll", -1, func() -> void: await _swiped(Vector2(-1, 0), 0.0), 1.0, false)
		for q in [["big1", 0.35], ["big2", 0.9], ["big3", 1.7]]:
			await _one(w, q[0], 2, func() -> void: await _swiped(Vector2(1, 0.0), q[1]), 2.2)
		# struck, and his fall
		h.world = _spot
		_foes()
		await _go(0.4)
		h.hurt(5.0)
		await _go(0.13)
		await _him(w + "_struck")
		_line(_of(w) or M._arg("wear") != "", "%s struck: %s" % [w, _told()])
		await _go(1.0)
		if only != "":
			h._fall()
			for i in 4:
				await _go(0.5)
				await _him("%s%s_fall%d" % [w, M._arg("wear"), i])
			_line(not h.alive, "%s, his fall: %s" % [w, _told()])
	print("THREEWEAPONS groups drawn: ", _seen_groups)


func _wear(id: String) -> bool:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))
	var it = _find(data["uniques"]["pieces"], "u:" + id)
	if it == null:
		return false
	L.gear["mainhand"] = (it as Dictionary).duplicate(true)
	L.derive()
	await _go(0.3)
	return true


func _rules() -> void:
	M._title_picked("warrior", "normal", "town")
	await _go(2.0)
	await _quiet()
	L.level = 9
	L.gold = 5000
	L.derive()
	for w in ["greatsword", "battleaxe", "warhammer"]:
		await _open_talents()
		await _stone(w)
		var own := ""
		for q in inv._tal.lay["nodes"]:
			if T.D["weapons"]["paths"].get(q["def"]["path"]) == w and T.take_problem(h.cls, L.talent_level(), h.talents, q["def"]["id"]) == "":
				own = q["def"]["id"]
				break
		await _stone(own)
		await _button("tal_take")
		inv._tal.sel = ""
		var other: String = {"greatsword": "battleaxe", "battleaxe": "warhammer", "warhammer": "greatsword"}[w]
		await _stone(other)
		_line(h.talents.has(own) and h.weapon == w and _of(w), "%s, a point on %s; %s tapped: still %s; it says \"%s\"" % [w, own, other, h.weapon, inv._tal.foot])
		await _pic("rules_" + w)
		inv._tal.sel = ""
		await _stone(own)
		var asked: bool = await _button("tal_ask")
		await _pic("undo_" + w)
		await _button("tal_undo")
		inv._tal.sel = ""
		_line(asked and not h.talents.has(own), "UNDO: the point is back (%s)" % [h.talents])
		await _stone(other)
		_line(_of(other), "then %s tapped: %s" % [other, _told()])
		await _open_talents()
	inv.toggle()
	for q in [["battleaxe", "gyre", "warrior-gyre"], ["battleaxe", "windcutter", "warrior-axe"], ["warhammer", "deathknell", "warrior-deathknell"], ["warhammer", "gyre", "warrior-hammer"], ["greatsword", "windcutter", "warrior-windcutter"], ["greatsword", "deathknell", "warrior"]]:
		await _open_talents()
		await _stone(q[0])
		inv.toggle()
		var there: bool = await _wear(q[1])
		await _go(0.3)
		_line(there and h.art.group == q[2] and h.painted.names()[0][0] == q[2] + "_moves" and h.painted.arts().size() == 1, "%s, %s worn: %s" % [q[0], q[1], _told()])
		await _him("unique_%s_%s" % [q[0], q[1]])
