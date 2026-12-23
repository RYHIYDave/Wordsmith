## THE DRUMMER'S MOVES, pictures and the film (`--only=drummer --snow=1 --place=battle --shots=<dir> --phone=1266x585 --touch=1`), by
## `--drummer=`: "stills" (or none given), chosen pictures of each move; "film", each move at the game's speed and once at a third, the hero
## beside him, what the force card says of it under its name. `--moves=beat,sweep`: only those. He does no harm yet: the hero jumps by the
## check's word.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Drummer := preload("res://scripts/snow/drummer.gd")
const Field := preload("res://scripts/snow/drummer_field.gd")
const C := Vector2(108.4, 43.2)
var M
var h
var S
var D
var F
var dir := ""
var men: Array = []
var _focus := Vector2.ZERO
## (how far above his feet the camera looks: higher where the club goes up)
const UP := {"beat": -205.0, "slam": -190.0, "stamp": -250.0, "smash": -240.0, "pound": -262.0}
var _look := Vector2(0, -118)
var _says: Label
var _line: Label
var _film := false


func run(main, hero, to: String) -> void:
	M = main
	h = hero
	dir = to
	M.loot.taught = true
	h.walked = 9999.0
	h.unhurt = true
	if M.snow == null:
		await M._wait(0.3)
		M.go_to("battle", "start")
		await M._wait(1.0)
	S = M.snow
	if S == null:
		print("DRUMMER WRONG: the switch is off (--snow=1)")
		return
	_film = M._arg("drummer") == "film"
	_set_stage()
	await _run_for(4.6)
	print("DRUMMER FILM FROM %.2f" % (Engine.get_process_frames() / 30.0))
	var want: PackedStringArray = M._arg("moves").split(",", false)
	for q in LIST:
		if want.is_empty() or q[0] in want:
			await call("_" + q[0], q)
	print("DRUMMER HELD %.1f MB of his pictures, all moves shown at once; %d draw calls in the last picture" % [Drummer.bytes_held() / 1048576.0, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)])
	print("DRUMMER DONE")


## (the move; its name on the film; what the card says; for the stills: which of its pictures)
const LIST := [
	["found", "AS HE IS FOUND", "", [20]],
	["idle", "HE KEEPS TIME", "", [10, 40]],
	["walk", "HE WALKS", "", [18, 60]],
	["beat", "THE BEAT", "strike 3 pictures, path 3.12 (bar 1.34), body 0.50 (bar 0.24)", [8, 30, 36, 38, 44, 54]],
	["sweep", "THE SWEEP", "strike 3 pictures, path 1.89 (bar 1.34), body 0.36 (bar 0.24)", [26, 31, 33, 37, 45]],
	["slam", "THE CLUB COMES DOWN, AND STICKS", "strike 4 pictures, path 3.39 (bar 1.34), body 0.55 (bar 0.24)", [28, 33, 35, 40, 60]],
	["lift", "THE LIFT", "a throw (a kind that has no bar yet)", [12, 30, 46, 54, 80]],
	["charge", "THE CHARGE", "no card: a run", [30, 44, 56, 66, 84]],
	["stamp", "THE STAMP", "strike 2 pictures, path 0.85 (excepted: it is his body that falls), body 0.72 (bar 0.24)", [14, 30, 35, 40]],
	["shake", "AT TWO THIRDS: THE ICE AND THE TOWER GO", "", [20, 27, 33, 44]],
	["smash", "AT ONE THIRD: HE BREAKS HIS OWN DRUM", "strike 3 pictures, path 3.42 (bar 1.34), body 0.69 (bar 0.24)", [30, 38, 41, 56]],
	["pound", "FROM THEN ON HE BEATS THE GROUND", "strike 3 pictures, path 3.31 (bar 1.34), body 0.91 (bar 0.24)", [30, 38, 41, 46]],
	["fall", "HIS FALL", "", [20, 48, 74, 110, 160]],
]


func _set_stage() -> void:
	S.set_process(false)
	# (his fight is not for this check: he is shown here by himself)
	if S.fight != null:
		S.fight.set_process(false)
		S.fight.D.visible = false
		S.fight.D._cast.visible = false
		S.fight.D.set_process(false)
		M._monsters.take_off(S.fight.boss)
	for i in S._shouts:
		if i["left"] and (i["at"] as Vector2).distance_to(C) < 40.0:
			i["node"].visible = false
	for a in S._arrows:
		if (a["p"] as Vector2).distance_to(Iso.to_screen(C.x, C.y)) < 1700.0:
			a["is"] = "gone"
			S._set_arrow(a)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.kind.begins_with("snow_"):
			if men.size() < 34 and (m.kind == "snow_spear" or men.size() % 9 == 4):
				men.append(m)
			elif m.world.distance_to(C) < 30.0:
				m.world = Vector2(20, 260)
	D = Drummer.new()
	S.stands.add_child(D)
	D.set_up(C, S.flats)
	F = Field.new()
	M._place.add_child(F)
	F.set_up(S, men)
	D.field = F
	D.play("idle", -45)
	h.world = C + Vector2(-4, 5)
	h.home = h.world
	S._stream(true)
	h._cam.zoom = Vector2.ONE * Drummer.ZOOM
	_focus = D.position + _look
	var L := CanvasLayer.new()
	L.layer = 90
	M.add_child(L)
	var box := VBoxContainer.new()
	box.position = Vector2(10, 142)
	box.custom_minimum_size = Vector2(290, 0)
	L.add_child(box)
	_says = _label(21, box)
	_line = _label(14, box)
	M.loot.msgs.clear()


func _label(size: int, on: Node) -> Label:
	var l := Label.new()
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", Color("#ffe8c8"))
	l.add_theme_color_override("font_outline_color", Color("#1a1230"))
	l.add_theme_constant_override("outline_size", 8)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	l.custom_minimum_size = Vector2(290, 0)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	on.add_child(l)
	return l


## A picture goes by: the camera holds the two of them, he a little above its middle.
func _tick() -> void:
	await M.get_tree().process_frame
	var dt: float = M.get_process_delta_time()
	# (a jump of the check's: he comes down without the blow his own landing strikes)
	if h._act == "lunge" and h._act_t >= float(h._lunge["dur"]) - 0.05:
		h.world = h._lunge["to"]
		h._end_act()
	var beast: Vector2 = D.position + _look
	var mid: Vector2 = beast.lerp(h.position + Vector2(0, -40), 0.3)
	_focus = _focus.lerp(mid, 1.0 - exp(-dt * 5.0))
	h.lean = _focus - h.position + Vector2(0, 24)


func _run_for(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await _tick()
		t += M.get_process_delta_time()


func _snap(n: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/" + n + ".png")


## The army set round him: `spots` in screen lengths from C (across, down), each man frozen as in the charge.
func _army(spots: Array) -> void:
	F._awake.clear()
	for i in men.size():
		var m = men[i]
		if not is_instance_valid(m):
			continue
		m.visible = i < spots.size()
		m.h2.charge = {}
		if not m.h2.frozen:
			m.h2.freeze(m, 0.0)
		m.h2.ice = 1.0
		m.life = m.max_life
		if i < spots.size():
			var w := Iso.to_world(Iso.to_screen(C.x, C.y) + (spots[i] as Vector2))
			m.world = w if M.map.walkable(floori(w.x), floori(w.y)) else M._free_near(w)
			m.face = Vector2(0.62, -0.785)
			m.position = Iso.to_screen(m.world.x, m.world.y)
		else:
			m.world = Vector2(20, 260)


## Ranks: rows going up to the right as the whole army does, with him and the hero left room.
func _ranks(clear: Array, n := 30) -> Array:
	var out: Array = []
	for row in 9:
		for k in 13:
			var p := Vector2(-760 + k * 122 + (row % 2) * 58, -250 + row * 78 - k * 9.0)
			var at := Iso.to_screen(C.x, C.y) + p
			# (nobody over the ridge, in the evening)
			if at.y > S.ridge(at.x) + 34.0 and clear.all(func(c): return Vector2(p.x - c[0], (p.y - c[1]) * 2.0).length() > c[2]):
				out.append(p + Vector2(sin(p.x * 3.1) * 16.0, cos(p.y * 1.7) * 9.0))
	# (thinned evenly, not from one end)
	while out.size() > n:
		out.remove_at(int(out.size() * fposmod(out.size() * 0.618, 1.0)))
	return out


func _hero_at(p: Vector2, look := Vector2.INF) -> void:
	h.world = Iso.to_world(Iso.to_screen(C.x, C.y) + p)
	h.home = h.world
	h.position = Iso.to_screen(h.world.x, h.world.y)
	h._turn(((D.world if look == Vector2.INF else look) - h.world).normalized())


func _jump(by: Vector2) -> void:
	h._lunge_cd = 0.0
	h.mana = 999.0
	h._begin_lunge(Iso.to_world(h.position + by))
	h._turn((D.world - h.world).normalized())


## ONE MOVE, shown: at the game's speed, then at a third. `cues`: at which picture of it what the hero does; `set`: the stage before each.
func _show(q: Array, set_it: Callable, begin: Callable, secs: float, cues := {}) -> void:
	for slow in ([false, true] if _film and q[0] not in ["found", "idle", "walk"] else [false]):
		Engine.time_scale = 1.0
		F.clear()
		_look.y = UP.get(q[0], -92.0)
		set_it.call()
		D.cold = 0.0
		D.play("idle", D.side)
		_focus = (D.position + _look).lerp(h.position + Vector2(0, -40), 0.3)
		h.lean = _focus - h.position + Vector2(0, 24)
		await _run_for(0.1)
		_says.text = q[1] if not slow else q[1] + ", at a third"
		_line.text = q[2]
		if not _film:
			_says.text = ""
			_line.text = ""
		await _run_for(0.65 if not slow else 0.3)
		begin.call()
		if slow:
			Engine.time_scale = 1.0 / 3.0
		var t := 0.0
		var was := -1.0
		var shots: Array = q[3].duplicate()
		while t < secs:
			await _tick()
			t += M.get_process_delta_time()
			var f := t * 30.0
			for c in cues:
				if was < float(c) and f >= float(c):
					cues[c].call()
			if not _film:
				while not shots.is_empty() and f >= float(shots[0]):
					await _snap("%s_%03d" % [q[0], shots.pop_front()])
			was = f
		Engine.time_scale = 1.0


func _found(q: Array) -> void:
	await _show(q, func():
		D.world = C
		D.look = 1
		_hero_at(Vector2(-410, 150))
		_army(_ranks([[0, 0, 330], [-150, 60, 230], [-410, 150, 150]])),
		func(): D.play("frozen", -45, ""), 3.2 if _film else 0.8)


func _idle(q: Array) -> void:
	await _show(q, func():
		D.world = C
		_hero_at(Vector2(-410, 150))
		_army(_ranks([[0, 0, 330], [-150, 60, 230], [-410, 150, 150]])),
		func(): D.play("idle", -45), 3.4 if _film else 1.5)


func _walk(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(300, -70))
		_hero_at(Vector2(-470, 185))
		_army(_ranks([[300, -70, 330], [0, 20, 420], [-470, 185, 190], [-300, 60, 260]])),
		func(): D.play("walk", -45), 3.2 if _film else 2.1)


func _beat(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(60, -40))
		D.look = 1
		_hero_at(Vector2(-345, 130))
		_army(_ranks([[60, -40, 330], [-90, 40, 240], [-345, 130, 200]], 32)),
		func(): D.play("beat", -45), 3.3)


func _sweep(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(90, -60))
		D.look = 1
		_hero_at(Vector2(-262, 104))
		_army([Vector2(28, 146), Vector2(-84, 158), Vector2(130, 108)] + _ranks([[90, -60, 330], [-60, 80, 420], [-300, 130, 200]], 22)),
		func(): D.play("sweep", -45), 2.5, {25: func(): _jump(Vector2(-190, 30))})


func _slam(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(110, -70))
		D.look = 1
		_hero_at(Vector2(-262, 96))
		_army(_ranks([[110, -70, 330], [-110, 60, 330]], 24)),
		func(): D.play("slam", -45), 3.0, {25: func(): _jump(Vector2(-120, -96)), 46: func(): _strike()})


func _strike() -> void:
	h._turn((D.world + D.way(60, 0) - h.world).normalized())
	h.auto_attack = true


func _lift(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(140, -60))
		D.look = 1
		D.side = -45
		# (he stands where the trunk will close)
		var at: Array = Drummer.at_frame("lift", -45, 29, "hold")
		var g := Iso.to_screen(D.way(at[0], at[1]).x, D.way(at[0], at[1]).y)
		_hero_at(Vector2(-190, 160))
		_army([Vector2(140, -60) + g] + _ranks([[140, -60, 330], [0, 20, 260], [-190, 160, 150], [-300, 160, 300]], 22)),
		func(): D.play("lift", -45), 3.6, {47: func(): _jump(Vector2(110, 50))})


func _charge(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(560, 10))
		D.look = 1
		D.side = 270
		_hero_at(Vector2(-90, 34))
		_army([Vector2(210, -30), Vector2(250, 40), Vector2(130, 30), Vector2(150, -48), Vector2(40, -22), Vector2(-40, 44), Vector2(-110, -30), Vector2(-190, 24)] + _ranks([[560, 10, 330], [300, 10, 300], [0, 10, 300], [-300, 10, 300], [-90, 90, 200]], 22)),
		func():
			D.play("gather", 270, "charge"),
		4.1, {36: func():
			D.after = "slide"
			D.rounds = 2
			D.rate = 0.78,
			46: func(): _jump(Vector2(-40, 170)), 78: func(): D.rate = 1.0})


func _stamp(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(60, -20))
		D.look = 2 if false else 1
		_hero_at(Vector2(-40, 32))
		_army([Vector2(-20, -22), Vector2(-120, 60), Vector2(20, 80)] + _ranks([[60, -20, 330], [-80, 40, 330]], 20)),
		func(): D.play("stamp", 270), 2.4, {20: func(): _jump(Vector2(-120, 130))})


func _shake(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(40, -20))
		D.look = 1
		_hero_at(Vector2(-370, 150))
		_army(_ranks([[40, -20, 420], [-370, 150, 200]], 24)),
		func(): D.play("shake", -45), 2.6)
	D.look = 2


func _smash(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(60, -40))
		D.look = 2
		_hero_at(Vector2(-345, 130))
		_army(_ranks([[60, -40, 330], [-90, 40, 260], [-345, 130, 200]], 28)),
		func(): D.play("smash", -45), 3.0)
	D.look = 3


func _pound(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(150, -20))
		D.look = 3
		_hero_at(Vector2(-150, 40))
		_army(_ranks([[150, -20, 380], [-120, 30, 330]], 26)),
		func():
			D.play("pound", 270)
			for i in men.size():
				if men[i].visible:
					F.wake(men[i], i % 4 == 0),
		3.0, {26: func(): _jump(Vector2(-170, 90))})


func _fall(q: Array) -> void:
	await _show(q, func():
		D.world = Iso.to_world(Iso.to_screen(C.x, C.y) + Vector2(80, -30))
		D.look = 3
		_hero_at(Vector2(-250, 110))
		_army(_ranks([[80, -30, 380], [-250, 110, 230]], 26))
		for i in men.size():
			if men[i].visible:
				F.wake(men[i], i % 4 == 0),
		func(): D.play("fall", -45, ""), 6.4, {116: func():
			M.create_tween().tween_property(D, "cold", 1.0, 1.6)
			M.sfx.play("frost", 0.0), 150: func():
			F.all_stop()
			M.sfx.play("bell_muffled", -4.0)})
