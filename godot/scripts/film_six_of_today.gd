## THE SIX OF TODAY WITH ALL THAT IS NEW ON THEM (`--only=oldsix --shots=<dir>`, with --write-movie; tools/old_six_film.sh makes it): each about ten seconds on a bright floor, a pack
## that stands apart: three taps, the hold, the plain roll, the big move. Nothing written over it. FILM <second> <who> is told on the log; `--of=mage,demon`: only those;
## `--floor=floor6`. Pictures <dir>/<who>_<nn>.png every `--every=<n>` pictures, if asked. MEASURE <who>: the kit's and the frame's own time, the worst, what was struck out of the sound.
extends "res://scripts/film_big.gd"

const ROW := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon"]
const WORD := {"warrior": "fire", "ranger": "lightning", "mage": "frost", "brawler": "lightning", "tinkerer": "poison", "demon": ""}
var _shots := 0


func _spend(cls: String) -> void:
	# (every point of his level spent, as a player's would be: nothing asks to be pressed)
	var most: int = Talents.points(M.loot.talent_level())
	for round_ in 12:
		for d in Talents.tree(cls)["talents"]:
			if Talents.spent(cls, h.talents) >= most:
				return
			var id := str(d["id"])
			if Talents.is_weapon(cls, id):
				continue
			if not h.talents.has(id) and Talents.take_problem(cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)


func foes_at(spots: Array, k: float) -> void:
	# (whoever was there is gone, not only set aside: a volley, a bolt and the Golem go for those too)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	for i in spots.size():
		var at: Vector2 = h.world + spots[i]
		if not M.map.open_at(floori(at.x), floori(at.y)):
			continue
		var m = M._monsters.call_up(_kinds[i % _kinds.size()], at, 900, -spots[i].normalized())
		if m == null:
			continue
		m.seen = true
		m.state = "chase"
		m.max_life = h.avg_hit(0, 1.0) * k
		m.life = m.max_life
		# (they stand apart: whoever is near enough strikes)
		m.speed = 0.0
		m._cd = 1.6 + 0.4 * i
		foes_.append(m)


func _play(secs: float, what_: Callable = Callable()) -> void:
	var t := 0.0
	while t < secs:
		if what_.is_valid():
			what_.call(t)
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		_worst = maxi(_worst, h.fx.kit.spent)
		if int(M._arg("every")) > 0 and Engine.get_process_frames() % int(M._arg("every")) == 0:
			await RenderingServer.frame_post_draw
			var img: Image = M.get_viewport().get_texture().get_image()
			if M._arg("near") == "1":
				var at: Vector2 = M.get_viewport().get_canvas_transform() * h.position
				img = img.get_region(Rect2i(clampi(int(at.x) - 130, 0, img.get_width() - 340), clampi(int(at.y) - 170, 0, img.get_height() - 250), 340, 250))
			img.save_png("%s/%s_%03d.png" % [dir, who, _shots])
			_shots += 1


var _worst := 0
var _kinds: Array = ["dagger", "rubbling"]


func _face_near() -> void:
	var m = _nearest()
	if m != null and h.world.distance_to(m.world) > 0.1:
		h._turn((m.world - h.world).normalized())


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor6", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	if M._arg("kinds") != "":
		_kinds = Array(M._arg("kinds").split(","))
	# (his boss far from the film: nobody wakes in it)
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.world = Vector2(-60, -60)
			m.state = "sleep"
	var room := _room()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	# (the floor's own name gone from the glass first)
	await M._wait(5.0)
	var f0 := Engine.get_process_frames()
	for key in ROW if M._arg("of") == "" else Array(M._arg("of").split(",")):
		who = key
		_shots = 0
		black.visible = true
		await ready(CASES[key][0], CASES[key][1])
		_spend(CASES[key][0])
		h.talents_changed()
		# (nothing of the hero before in his words)
		for i in 3:
			for s_ in ["front", "behind"]:
				for j in h.loadout.slots(i, s_).size():
					h.loadout.take(i, s_, j)
		if WORD.get(key, "") != "":
			M._w_put(h, 0, "front", [WORD[key]])
			for i in [1, 2]:
				h.loadout.put(i, "front", WORD[key])
			M.loot.level = 20
			_spend(CASES[key][0])
			h.talents_changed()
		M.loot.points = 0
		if M._arg("wears") != "":
			for id in M._arg("wears").split(","):
				var it = M.loot.unique_piece(id)
				if it != null:
					h.dress(it)
					M.loot.gear["mainhand"] = it
			print("WEARS %s: %s; files %s" % [key, h.skin, h.painted.names()])
		h.world = room + Vector2(1.0, 0.0)
		h._place()
		M._touch.set_process(false)
		h.unhurt = true
		var near: bool = key in ["warrior", "warrior_axe", "warrior_hammer", "brawler", "demon"]
		var way := Vector2(1, 0)
		h._turn(way)
		var at0 := (1.6 if near else 3.4) if not key.begins_with("warrior_") else 1.3
		var spots: Array = [Vector2(at0, 0.0), Vector2(at0 + 0.7, -1.3), Vector2(at0 + 0.6, 1.3), Vector2(at0 + 2.2, 0.3), Vector2(at0 + 2.4, -1.7), Vector2(at0 + 2.7, 1.8), Vector2(at0 + 4.0, -0.5), Vector2(at0 + 4.2, 1.2)]
		foes_at(spots, 14.0)
		await M._wait(1.2)
		_clear_waits()
		black.visible = false
		h.sfx.told = []
		var from_clock: float = h.sfx._clock
		_worst = 0
		print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, key])
		var tap := {"n": 0}
		# (three taps, each pressed as the one before is done)
		await _play(3.0, func(t: float) -> void:
			if t >= 0.15 + 0.95 * int(tap["n"]) and int(tap["n"]) < 3:
				_face_near()
				h.auto_attack = true
				if t >= 0.15 + 0.95 * int(tap["n"]) + 0.12:
					tap["n"] = int(tap["n"]) + 1)
		await _play(1.9, func(t: float) -> void:
			if t < 1.1:
				_face_near() if t < 0.05 else null
				h.auto_whirl = true)
		# (his roll, out of the middle of them)
		h.auto_roll = h.world - way * 3.0
		await _play(0.9)
		foes_at([Vector2(3.4, 0.0), Vector2(4.2, -1.2), Vector2(4.2, 1.2), Vector2(5.2, 0.2), Vector2(6.0, -1.3), Vector2(6.2, 1.3)], 5.0)
		_clear_waits()
		h._turn(way)
		h.aim_hold.start(way, "test")
		await _play(0.05)
		var chan: bool = str(h.big.D["kind"]) == "channel"
		var far := {"was": 0}
		await _play(2.6, func(t: float) -> void:
			if not h.big.held():
				return
			if key == "tinkerer":
				h.aim_hold.aim(way.rotated(0.42 * sin(t * 2.3)))
			elif key == "mage":
				h.aim_hold.aim(way.rotated(0.4 * sin(t * 2.0)))
			elif key == "brawler":
				var m = _nearest()
				if m != null:
					h.aim_hold.aim(m.world - h.world)
			else:
				var mid := _middle()
				h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
		h.aim_hold.let_go()
		await _play(1.5 if chan else 1.8)
		print("MEASURE %s: the kit %d us at worst; blows struck out of the sound so far %d of %d asked; pictures held %s" % [key, _worst, h.sfx.struck_out, h.sfx.asked, _held()])
		var says := FileAccess.open("%s/sounds_%s.json" % [dir, key], FileAccess.WRITE)
		says.store_string(JSON.stringify(h.sfx.told.map(func(q): return {"t": snappedf(q[0] - from_clock, 0.01), "name": q[1], "file": q[2], "db": q[3], "pitch": q[4]})))
		h.sfx.told = null
		h.aim_hold.clear()
		h.big.stop()
		# (`--extra=1`, for the check: he strikes as he walks, is struck, and falls)
		if M._arg("extra") == "1":
			await _play(1.4, func(t: float) -> void:
				h.auto_dir = Vector2(0.0, 1.0) if t < 1.2 else Vector2.ZERO
				if fmod(t, 0.6) < 0.1:
					h.auto_attack = true)
			await _play(0.8)
			h.unhurt = false
			h.hurt_by(1.0, "phys", [], {}, _nearest())
			await _play(0.5)
			h.hurt_by(99999.0, "phys", [], {}, _nearest())
			print("FALLEN %s %s" % [key, h.alive])
			await _play(2.2)
			h.alive = true
			h.life = h.max_life
			h._down_for = 0.0
			h._sprite.modulate.a = 1.0
	black.visible = true
	print("FILM %.2f end" % [(Engine.get_process_frames() - f0) / 30.0])


## What his own pictures hold in memory now, in MB (whole sheets; packed ones a byte a dot).
func _held() -> String:
	var seen := {}
	var out := 0.0
	for a in h.arts.values():
		for s in a.sheets:
			if not seen.has(s):
				seen[s] = true
				out += s.get_width() * s.get_height() * (1.0 if load("res://scripts/ink.gd").listed(s) else 4.0) / 1048576.0
	return "%.1f MB" % out
