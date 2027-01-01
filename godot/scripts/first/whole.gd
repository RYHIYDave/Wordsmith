## THE WARRIOR WHOLE (`--only=firstwhole --heroesfirst=1`, with --write-movie; tools/first/whole.sh makes the film): every move of his with each of his three weapons, in a true fight in the real game: the
## same hand, the same crowd, the same place, from one seed. Nothing on the glass.
##   --plan=film (else `check`)   --spot=x,y  --floor=floor4   --arms=greatsword,warhammer,battleaxe   --every=<n>: each n-th picture saved   --moves=<names of them, with commas>: only these
##   `check`: no film: what each move did is told: WHOLE <weapon> <move>: the lists he was shown in, how many were struck and how often, for how much of a tap, how far one who lives was moved.
extends "res://scripts/first/film_first.gd"

var _told := {}
var _f0 := 0


## One comes and stands `at` (ahead of him, to his right), and strikes nobody.
func _one(kind: String, at: Vector2, life: float, pace := 0.0):
	var P := side.orthogonal()
	return _comes(kind, h.world + side * at.x + P * at.y, life, pace)


func _clear() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []


func _dress(w: String, more: Array, held := "") -> void:
	await ready("warrior", ([w] if w != "greatsword" else ["greatsword"]) + more)
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	h.talents_changed()
	h.arm()
	M._touch.set_process(false)
	h.unhurt = true
	h.fx.film_step = 1.0 / 30.0
	if held != "":
		h.dress({"rarity": 3, "unique": held})


## What he is shown in, picture by picture, while `secs` go by; `each` is called with the time gone.
func _go(secs: float, each: Callable = Callable()) -> void:
	await _play(secs, func(t: float) -> void:
		if h.first != null and h.first.shows():
			var n: String = h.first.now["name"]
			if _told.get("lists", []).is_empty() or _told["lists"][-1] != n:
				_told.get_or_add("lists", []).append(n)
		elif _told.get("lists", []).is_empty() or _told["lists"][-1] != "OLD":
			_told.get_or_add("lists", []).append("OLD")
		if each.is_valid():
			each.call(t))


## One move tried: those who stand there, what he does, and what came of it.
func _try(what_: String, room: Vector2, stands: Array, secs: float, does: Callable) -> void:
	if M._arg("moves") != "" and not what_ in M._arg("moves").split(","):
		return
	_clear()
	h.auto_dir = Vector2.ZERO
	h.aim_hold.clear()
	h.world = room
	h._place()
	h._turn(side)
	h.touch_aim = {}
	if h.kit != null:
		h.kit.shots = []
		h.kit.hands_empty = false
		h.kit.combo_t = 0.0
	for i in 3:
		if h.kit != null:
			h.kit.cd[i] = 0.0
			h.kit.charges[i] = h.kit.max_charges[i]
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	await _play(0.9)
	_told = {}
	var who_: Array = []
	for q in stands:
		var m = _one("golem", q, 1.0e5)
		if m != null:
			m.speed = 0.0
			who_.append({"m": m, "at": m.world, "life": m.life, "hits": 0, "first": -1.0})
	await _play(0.1)
	await _go(secs, func(t: float) -> void:
		for q in who_:
			if q["m"].life < q["life"] - 0.001:
				q["hits"] += 1
				q["life"] = q["m"].life
				if q["first"] < 0.0:
					q["first"] = t
		does.call(t))
	var tap: float = h.avg_hit(0, 1.0)
	var out: Array = who_.map(func(q): return "%.1f off: %d hits from %.2f s, %.2f taps, moved %.2f" % [q["at"].distance_to(room), q["hits"], q["first"], (q["m"].max_life - q["m"].life) / tap, q["m"].world.distance_to(q["at"])])
	print("WHOLE %.0f %s %s: %s | %s | he went %.2f" % [Time.get_ticks_msec() / 1000.0, h.weapon, what_, " > ".join(_told.get("lists", [])), "; ".join(out), h.world.distance_to(room)])


func _check(room: Vector2) -> void:
	var taps := func(t: float) -> void:
		h.touch_aim = {0: h.world + side * 2.0}
		h.auto_attack = t < 1.9
	var hold := func(t: float) -> void:
		h.touch_aim = {0: h.world + side * 2.0, 1: room + side * 3.5}
		h.auto_whirl = t < 0.1
	var big := func(t: float, until: float) -> void:
		if t < 0.03:
			h.aim_hold.start(side, "test", 6.0)
		elif h.aim_hold.held and t > until:
			h.aim_hold.let_go()
	for w in Array(M._arg("arms").split(",", false)) if M._arg("arms") != "" else ["greatsword", "warhammer", "battleaxe"]:
		await _dress(w, [])
		print("WHOLE %s: %s; %s | %s | %s" % [w, h.skin, h.first.file.d["hero"] if h.first != null else "-", h.loadout.r(0).get("lines", [""])[0] if h.loadout.r(0).has("lines") else "", Aimed.says(h, "name")])
		await _try("nothing", room, [Vector2(1.7, 0), Vector2(3.0, 0.1)], 1.0, func(_t: float) -> void: pass)
		await _try("taps", room, [Vector2(1.7, 0), Vector2(3.0, 0.1)], 3.0, taps)
		await _try("taps walking on", room, [], 3.6, func(t: float) -> void:
			h.touch_aim = {0: h.world + side * 2.0}
			h.auto_attack = t < 3.2
			h.auto_dir = _on_screen(side.rotated(t * 2.0)))
		await _try("taps walking", room, [Vector2(2.0, 0), Vector2(4.5, 0.0)], 2.4, func(t: float) -> void:
			taps.call(t)
			h.auto_dir = _on_screen(side if t < 1.0 else side.orthogonal()) if t < 2.0 else Vector2.ZERO)
		await _try("hold", room, [Vector2(1.6, 0), Vector2(3.5, 0.2), Vector2(4.6, 0.3), Vector2(-1.5, 0.4)], 3.4, hold)
		await _try("swipe and hold", room, [Vector2(1.6, 0.2), Vector2(3.4, 0.4), Vector2(-2.6, 0.5)], 4.2, big.bind(1.75))
		await _try("roll", room, [], 1.0, func(t: float) -> void:
			if t < 0.03:
				h.auto_roll = h.world + side * 3.0)
		await _try("struck", room, [], 0.9, func(t: float) -> void:
			if t < 0.03:
				if h._anew() and h.Moves.ON:
					h.moves.struck(h, -side)
				else:
					h.painted.struck(-side))
		if w == "greatsword":
			await _dress(w, ["gswhirlwind"])
			await _try("whirlwind", room, [Vector2(1.6, 0), Vector2(2.4, 0.2)], 3.6, func(t: float) -> void: h.auto_whirl = t < 1.6)
		if w == "battleaxe":
			await _dress(w, ["twinaxes"])
			await _try("twin axes", room, [Vector2(1.6, 0), Vector2(3.5, 0.2), Vector2(5.2, 0.3)], 3.4, hold)
			await _dress(w, [], "gyre")
			await _try("gyre's hold", room, [Vector2(3.5, 0.2)], 3.0, hold)


## EVERY WORD LAID BEFORE AND BEHIND HIS THREE MOVES (`--plan=words --side=front`, or behind; `--of=0,8`: the eight from the first on): three taps, his hold, his swipe and hold; told is how many were struck
## and for how many taps, beside the same with no word.
func _words(room: Vector2) -> void:
	var s_: String = M._arg("side") if M._arg("side") != "" else "front"
	var ids: Array = ["", "finisher", "charging"] + preload("res://scripts/words.gd").data()["ids"]
	if M._arg("of") != "":
		ids = [""] + ids.slice(int(M._arg("of").get_slice(",", 0)), int(M._arg("of").get_slice(",", 0)) + int(M._arg("of").get_slice(",", 1)))
	await _dress(M._arg("arms") if M._arg("arms") != "" else "battleaxe", [])
	h.loadout.set_level(20, true)
	for w in ids:
		for i in 3:
			for q in ["front", "behind"]:
				for j in h.loadout.slots(i, q).size():
					h.loadout.take(i, q, j)
		var put_: Array = []
		if w != "":
			for i in 3:
				put_.append(h.loadout.put(i, s_, w))
		h.talents_changed()
		h.arm()
		await _try("%s %s %s" % [s_, w if w != "" else "(no word)", put_], room, [Vector2(1.5, 0.3), Vector2(1.9, -0.6), Vector2(3.0, 0.1)], 7.4, func(t: float) -> void:
			h.touch_aim = {0: h.world + side * 2.0, 1: room + side * 2.0}
			h.auto_attack = t < 1.9
			h.auto_whirl = t > 2.3 and t < 2.4
			if t > 5.2 and t < 5.2 + 0.034:
				h.aim_hold.start(side, "test", 6.0)
			elif h.aim_hold.held and t > 6.1:
				h.aim_hold.let_go())


func run(main, hero, d: String) -> void:
	seed(20270101)
	RenderingServer.render_loop_enabled = false
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	who = "warrior"
	side = Vector2(0.94, -0.34).normalized()
	_clear()
	var room := _place()
	h.world = room
	M.get_tree().process_frame.connect(_still)
	if M._arg("plan") == "words":
		await _words(room)
		print("CHECK every word laid on him")
	elif M._arg("plan") != "film":
		RenderingServer.render_loop_enabled = M._arg("every") != ""
		await _check(room)
		print("CHECK the whole Warrior tried")
	else:
		await _film(room)
	M.get_tree().quit()


func _film(_room_: Vector2) -> void:
	pass
