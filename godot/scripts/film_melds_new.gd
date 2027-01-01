## THE MELDS WITH THE NEW BODIES (`--only=meldsnew --shots=<dir>`, with --write-movie; tools/melds_new_film.sh makes it): fifteen melds, each once, as a tap, a hold or the big move, by
## the six of today in their new bodies with their new moves. The meld's name small at the lower edge; no bars, no buttons, no signs over heads. FILM <second> <hero> <meld> <what> is told
## on the log; `--of=eruption,doom`: only those; `--every=<n>`: pictures <dir>/<meld>_<nn>.png as well.
extends "res://scripts/film_six_of_today.gd"

const MELDS := [["warrior", "eruption", "hold"], ["mage", "frostbite", "tap"], ["ranger", "contagion", "tap"], ["brawler", "hailstorm", "hold"], ["demon", "doom", "tap"],
	["tinkerer", "thunderhead", "hold"], ["warrior", "brimstone", "tap"], ["ranger", "icelance", "hold"], ["brawler", "avalanche", "tap"], ["mage", "cinderhaze", "hold"],
	["tinkerer", "blight", "big"], ["demon", "nightshade", "hold"], ["ranger", "jinx", "tap"], ["warrior", "thunder", "hold"], ["mage", "wildfire", "big"]]
const LONG := {"tap": 3.5, "hold": 4.2, "big": 6.0}


## (they stand and are struck; film_twelve.gd: they fight)
var stands := true


class _Name extends Node2D:
	var F

	func _draw() -> void:
		var R: Vector2 = get_viewport_rect().size
		F.PF.draw(self, F.what, R.x / 2.0, R.y - 34.0, Color.WHITE, {"align": "center", "scale": 2})


func _still() -> void:
	h.fx.floaters.clear()
	h.fx._text.visible = false
	h.bar_off = true
	h.fx.city3.marks.clear()
	h.life = h.max_life
	h.mana = h.max_mana
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			if m._over != null:
				m._over.visible = false
			# (they stand and are struck: nothing of their own in the picture)
			m._cd = 1e9 if stands else m._cd
	# (his blows go at the nearest, as the aim help puts them)
	var one = _nearest()
	h.touch_aim = {} if one == null else {0: one.world, 1: one.world}
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120:
			n.visible = false
	for n in ["_hud", "_mini", "_touch"]:
		var o = M.get(n)
		if o != null and is_instance_valid(o) and "visible" in o:
			o.visible = false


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
	var name_ := _Name.new()
	name_.F = self
	layer.add_child(name_)
	await M._wait(5.0)
	h._cam.zoom *= 1.9
	M.get_tree().process_frame.connect(_still)
	var f0 := Engine.get_process_frames()
	var had := ""
	for q in MELDS:
		if M._arg("of") != "" and not q[1] in M._arg("of").split(","):
			continue
		black.visible = true
		name_.visible = false
		who = q[1]
		_shots = 0
		if had != "":
			h.big.stop()
			# (nor her orb, his traps, a turret from the one before)
			if h.kit != null and h.kit.has_method("_clear_own"):
				h.kit._clear_own()
			h.fx.kit.clear()
			h.fx.clear()
		had = q[0]
		# (the dust a great blow threw up on the Quarry's new floor: gone before the next)
		for n in M.find_children("*", "", true, false):
			if "_thrown" in n:
				n._thrown = 0.0
				n.gloom = 0.0
		await ready(CASES[q[0]][0], CASES[q[0]][1])
		h.talents = []
		h.talents_changed()
		h.arm()
		for i in 3:
			for s_ in ["front", "behind"]:
				for j in h.loadout.slots(i, s_).size():
					h.loadout.take(i, s_, j)
		M._w_put(h, 0, "front", [q[1]])
		for i in [1, 2]:
			h.loadout.put(i, "front", q[1])
		M.loot.points = 0
		h.world = room + Vector2(1.0, 0.0)
		h._place()
		M._touch.set_process(false)
		h.unhurt = true
		var near: bool = q[0] in ["warrior", "brawler", "demon"]
		var way := Vector2(1, 0)
		h._turn(way)
		var a := 1.5 if near else 3.2
		var spots: Array = [Vector2(a, 0.0), Vector2(a + 0.6, -1.3), Vector2(a + 0.5, 1.3), Vector2(a + 1.9, 0.3), Vector2(a + 2.1, -1.7), Vector2(a + 2.4, 1.8)]
		if q[2] == "hold" and near:
			# (round him: what the hold is for)
			spots = [Vector2(1.5, 0.0), Vector2(0.5, -1.6), Vector2(0.5, 1.6), Vector2(-1.4, 0.6), Vector2(2.7, 1.0), Vector2(2.6, -1.3)]
		elif q[2] == "big":
			spots = [Vector2(3.2, 0.0), Vector2(4.0, -1.3), Vector2(4.0, 1.3), Vector2(5.0, 0.2), Vector2(5.6, -1.4), Vector2(5.8, 1.4), Vector2(6.6, 0.0)]
		foes_at(spots, 7.0 if q[2] == "big" else 2.6)
		await M._wait(1.0)
		_clear_waits()
		what = M._word_name(q[1]) if M.has_method("_word_name") else str(q[1]).capitalize()
		name_.visible = true
		name_.queue_redraw()
		black.visible = false
		print("FILM %.2f %s %s %s" % [(Engine.get_process_frames() - f0) / 30.0, q[0], q[1], q[2]])
		_face_near()
		var long: float = LONG[q[2]]
		if q[2] == "tap":
			await _play(long, func(t: float) -> void:
				h.auto_attack = t >= 0.35 and t < 0.47)
		elif q[2] == "hold":
			await _play(long, func(t: float) -> void:
				h.auto_whirl = t >= 0.3 and t < 1.3)
		else:
			await _play(0.3)
			h.aim_hold.start(way, "test")
			await _play(0.05)
			await _play(2.6, func(t: float) -> void:
				if not h.big.held():
					return
				if q[0] == "tinkerer":
					h.aim_hold.aim(way.rotated(0.3 * sin(t * 2.3)))
				elif q[0] == "mage":
					h.aim_hold.aim(way.rotated(0.4 * sin(t * 2.0)))
				else:
					var mid := _middle()
					h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
			h.aim_hold.let_go()
			await _play(long - 2.95)
			h.aim_hold.clear()
	black.visible = true
	name_.visible = false
	M.get_tree().process_frame.disconnect(_still)
	print("FILM %.2f end" % [(Engine.get_process_frames() - f0) / 30.0])
