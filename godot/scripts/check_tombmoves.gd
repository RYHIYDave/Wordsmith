## THE PYRAMID'S FIVE, HOW THEY MOVE, filmed in the running pyramid beside the hero (`--only=tombmoves --desert=1 --place=pyramid_floor
## --act=mummies|swarm|cobra|priest|guardian|walls --phone=1266x585 --touch=1`, with --write-movie; WS_LAYING=pyramid_floor). Each act at the game's own
## speed and then at a third of it; it prints the film's frames each take lies between. `--act=card --shots=<dir>`: no film: the swarm's blow, its points
## for the force card (docs/art/attacks/pyramid/swarm/force.json). Nothing here fights: no life is taken, his or theirs.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Figure := preload("res://scripts/tombfolk/figure.gd")
const Swarm := preload("res://scripts/tombfolk/swarm.gd")
const Sheets := preload("res://scripts/tombfolk/sheets.gd")
const BUILDS := ["mummy_bare", "mummy_gilded", "mummy_onearm", "mummy_dragger", "mummy_shroud"]
const TILE := 39.191835884530846
const HERE := Vector2(71.5, 60.2)
var M
var h
var P
var dir := ""
var cast: Array = []
var swarms: Array = []
var _soft: GradientTexture2D
var _say: Label
var _hop := 0.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	await M._wait(0.5)
	P = M.get("pyramid")
	if P == null:
		print("TOMBMOVES WRONG: no pyramid here (--desert=1 --place=pyramid_floor, with art/desert-pyramid)")
		return
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.5, 1.0])
	g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.8), Color(1, 1, 1, 0)])
	_soft = GradientTexture2D.new()
	_soft.gradient = g
	_soft.fill = GradientTexture2D.FILL_RADIAL
	_soft.fill_from = Vector2(0.5, 0.5)
	_soft.fill_to = Vector2(1.0, 0.5)
	h.unhurt = true
	for id in P._packs:
		P._packs[id]["how"] = "wait"
	await M._wait(4.5)
	for n in 5:
		if int(P._mirrors[0]["i"]) != int(P._mirrors[0]["right"]):
			P.struck(P._mirrors[0]["at"], 0.5)
			await M._wait(0.7)
	var glass := CanvasLayer.new()
	glass.layer = 90
	M.add_child(glass)
	_say = Label.new()
	_say.position = Vector2(0, 8)
	_say.add_theme_font_size_override("font_size", 11)
	_say.add_theme_color_override("font_color", Color("#f4e2be"))
	_say.add_theme_color_override("font_outline_color", Color("#140c1e"))
	_say.add_theme_constant_override("outline_size", 4)
	glass.add_child(_say)
	_quiet()
	var act := str(M._arg("act"))
	if act == "card":
		await _card()
		print("TOMBMOVES DONE")
		return
	var A: Dictionary = {
		"mummies": [["out of the painted wall, and on: two gaits", _out], ["the last two steps; four of them on him", _on_him], ["he strikes: torn open", _torn], ["in the sun", _sun]],
		"swarm": [["round a pillar, and closed again", _spill], ["heaped up; up him; flung off; into the cracks", _up_him]],
		"cobra": [["up from its jar; it goes; it sways", _up], ["the strike", _strike], ["the spit, a fan of three", _spit], ["struck; its end", _cobra_end]],
		"priest": [["his walk", _priest_walk], ["the sign: one second to be gone", _sign], ["he raises the fallen", _raise], ["struck; his end, and theirs", _priest_end]],
		"guardian": [["he was the third", _wakes], ["the flat hand", _slam], ["the pillar's drum", _drum], ["on his knees he still looks", _knees], ["a statue again", _sits]],
		"walls": [["twenty out of the walls, a priest behind them", _twenty]],
	}
	var names := {"mummies": "MUMMIES", "swarm": "SCARABS", "cobra": "COBRA", "priest": "PRIEST", "guardian": "THE GUARDIAN", "walls": "MUMMIES"}
	var takes := str(M._arg("takes")).split(",", false)
	for i in A[act].size():
		var a: Array = A[act][i]
		if not takes.is_empty() and not str(i) in takes:
			continue
		for slow in ([1.0] if act == "walls" else [1.0, 1.0 / 3.0]):
			_clear()
			_say.text = "%s: %s%s" % [names[act], a[0], "" if slow == 1.0 else "  (a third of the speed)"]
			_say.reset_size()
			_say.position.x = (_say.get_viewport_rect().size.x - _say.size.x) / 2.0
			seed(11)
			await a[1].call(true)
			P._stream(true)
			await M._wait(0.5)
			_quiet()
			var from: int = Engine.get_frames_drawn()
			Engine.time_scale = slow
			await a[1].call(false)
			Engine.time_scale = 1.0
			print("TAKE %d %d %s" % [from, Engine.get_frames_drawn(), a[0]])
	_clear()
	print("TOMBMOVES DONE")


## The floor's own stand-ins put away.
func _quiet() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.visible = false
			m.world = Vector2(3, 3)
			m.position = Iso.to_screen(3.0, 3.0)
			m.process_mode = Node.PROCESS_MODE_DISABLED


func _clear() -> void:
	for a in cast:
		a.free_all()
	for s in swarms:
		s.free_all()
	cast = []
	swarms = []
	_holes = []
	h.auto_dir = Vector2.ZERO
	h.fling_lift = 0.0


func _go(p: Vector2) -> void:
	h.world = p
	h.home = p


func _put(kind: String, at: Vector2, side := 0, move := "stand", wide := 0.8, flat := false) -> Figure:
	var f := Figure.new(P.stands, P._ground, kind, at, side, move, _soft, wide, flat)
	cast.append(f)
	return f


func _drop(f: Figure) -> void:
	cast.erase(f)
	f.free_all()


## The hall goes on for `secs`; `each` is told how long it has.
func _play(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		for a in cast.duplicate():
			a.step(dt)
		for s in swarms:
			if s.prey != Vector2.INF:
				s.prey = h.world
			s.step(dt)
		_watch_holes()
		_hop = maxf(0.0, _hop - dt)
		h.fling_lift = 9.0 * sin(_hop / 0.24 * PI) if _hop > 0.0 else 0.0
		h.life = h.max_life
		if each.is_valid():
			each.call(t, dt)


## His thumb on the stick, the way `w` lies on the screen; none, let go.
func _push(w: Vector2) -> void:
	var d := Iso.to_screen(w.x, w.y).normalized() if w != Vector2.ZERO else Vector2.ZERO
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.x
		t.stick["dy"] = d.y
	h.auto_dir = d


## The floor jumps, and all that stands near.
func _quake(at: Vector2, k: float, but = null) -> void:
	h._shake = maxf(h._shake, 0.1 + 0.2 * k)
	if k > 0.6:
		if h.world.distance_to(at) < 6.0:
			_hop = 0.24
		for a in cast:
			if a != but and a.at.distance_to(at) < 6.0 and not a.low and not a.kind in ["floor", "dust", "throne", "brother1", "brother2", "brother3"]:
				a.jolt = 0.24


# ------------------------------------------------------------------------------------------------ THE MUMMIES
## (each act is called twice: `set_up` true to stand it, false to play it)
var _s := {}
func _out(set_up: bool) -> void:
	if set_up:
		_go(Vector2(68.4, 53.2))
		_s = {"m": [], "hole": {}}
		return
	var who := [["mummy_bare", 64.4, 0.0], ["mummy_onearm", 66.4, 0.35], ["mummy_gilded", 68.6, 0.15], ["mummy_dragger", 70.8, 0.55]]
	var made := {}
	await _play(6.0, func(t, _dt):
		for w in who:
			if t >= w[2] and not made.has(w[0]):
				made[w[0]] = _from_wall(w[0], Vector2(w[1], 46.58)))


func _from_wall(kind: String, at: Vector2, side := 2) -> Figure:
	var f := _put(kind, at, side, "wall", 0.0)
	f.play("wall", side, func():
		f.play("walk"))
	_holes.append([f, at])
	return f


var _holes: Array = []
## (a hole is there from the moment the plaster bursts)
func _watch_holes() -> void:
	for q in _holes.duplicate():
		if not q[0] in cast:
			_holes.erase(q)
		elif q[0].t * 30.0 >= 18.0 and q[0].move == "wall":
			var o := _put("hole", q[1], q[0].side, "stand", 0.0)
			o.sprite.position.y -= 14.0
			o.sprite.offset.y += 14.0
			o.set_meta("hole", true)
			_holes.erase(q)


## One of them goes for him from `side`, and hangs on.
const GRABS := [["mummy_bare", 0, Vector2(-0.66, -0.12), "hang"], ["mummy_gilded", 2, Vector2(-0.08, -0.68), "hang"], ["mummy_onearm", 0, Vector2(-0.62, 0.42), "hang"], ["mummy_shroud", 3, Vector2(0.5, 0.2), "cling"]]
func _grab(g: Array) -> Figure:
	var w: Vector2 = Figure.WAYS[g[1]]
	var end: Vector2 = h.world + g[2]
	# (its two steps carry it a tile and a half, and it ends with its hands on him)
	var f := _put(g[0], end - w * (62.0 / TILE + 0.42), g[1], "attack")
	f.set_meta("end", end)
	f.set_meta("hold", g[3])
	return f


func _pull_in(f: Figure, dt: float) -> void:
	if f.move == "attack" and f.has_meta("end") and f.t * 30.0 >= 24.0:
		f.at = f.at.move_toward(f.get_meta("end") - Figure.WAYS[f.side] * 62.0 / TILE, dt * 2.4)
		if f.t * 30.0 >= 31.0:
			f.play(f.get_meta("hold"))


func _on_him(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		for i in 3:
			_put(BUILDS[(i * 2 + 3) % 5], HERE + [Vector2(-4.4, 2.2), Vector2(-3.6, -3.4), Vector2(3.4, 2.6)][i], [0, 0, 3][i], "walk")
		return
	var n := [0]
	await _play(4.4, func(t, dt):
		if n[0] < 4 and t > [0.1, 0.55, 0.95, 1.4][n[0]]:
			_grab(GRABS[n[0]])
			n[0] += 1
		for f in cast.duplicate():
			_pull_in(f, dt)
			if f.move == "walk" and f.t > 1.4:
				f.play("stand"))


func _torn(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		for g in GRABS:
			var f := _put(g[0], HERE + g[2], g[1], g[3])
			f.t = randf()
		_put("mummy_dragger", HERE + Vector2(-3.4, 1.6), 0, "stand")
		return
	var did := {}
	await _play(3.4, func(t, _dt):
		for k in [0.25, 1.25]:
			if t > k and not did.has(k):
				did[k] = true
				h.auto_attack = true
		for q in [[0.5, 0, "die"], [0.5, 1, "hurt"], [0.55, 2, "die"], [1.5, 1, "die"], [1.52, 3, "die"]]:
			if t > q[0] and not did.has(q):
				did[q] = true
				var f: Figure = cast[q[1]]
				f.play(q[2], -1, (func(): f.play("stand")) if q[2] == "hurt" else Callable())
				h._shake = maxf(h._shake, 0.1))


func _sun(set_up: bool) -> void:
	if set_up:
		_go(Vector2(69.6, 58.4))
		for q in [["mummy_gilded", 66.4, 53.9], ["mummy_onearm", 69.0, 53.5], ["mummy_bare", 71.4, 54.1]]:
			_put(q[0], Vector2(q[1], q[2]), 2, "walk")
		return
	await _play(6.2, func(t, _dt):
		for f in cast:
			if f.move == "walk" and f.at.y > 54.95:
				f.play("burn")
			if f.move == "burn" and f.t > 2.5:
				f.play("die"))


# ------------------------------------------------------------------------------------------------ THE SWARM
const STUMP := Vector2(65.5, 61.5)
func _bugs(at: Vector2, going: Vector2, seed_ := 7) -> Swarm:
	var s := Swarm.new(P.stands, Sheets.DIR, at, going, seed_)
	s.walls = [[STUMP, 0.62], [Vector2(65.5, 51.5), 0.62], [Vector2(77.5, 61.5), 0.62], [Vector2(73.3, 55.2), 0.4]]
	swarms.append(s)
	return s


func _spill(set_up: bool) -> void:
	if set_up:
		_go(Vector2(70.0, 63.2))
		_bugs(Vector2(65.4, 56.4), Vector2(0, 1))
		return
	await _play(3.6, func(t, _dt):
		var s: Swarm = swarms[0]
		if s.lead.y > 63.6:
			s.way = Vector2(1, 0).rotated(-0.35)
			s.speed = 1.6)


func _up_him(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		_bugs(HERE + Vector2(-5.6, 0.2), Vector2(1, 0))
		return
	var did := {}
	await _play(7.2, func(t, _dt):
		var s: Swarm = swarms[0]
		if s.state == Swarm.RUN and s.lead.distance_to(h.world) < 1.75:
			s.strike(h.world)
		for q in [[3.0, "a"], [3.28, "f"], [4.4, "a"], [4.68, "f"], [5.7, "s"]]:
			if t > q[0] and not did.has(q[0]):
				did[q[0]] = true
				if q[1] == "a":
					h.auto_attack = true
				elif q[1] == "f":
					s.fling(h.world)
					h._shake = maxf(h._shake, 0.12)
				else:
					s.prey = Vector2.INF
					s.scatter())


## THE SWARM'S BLOW, its points: as the force card has them (game px, two dots of a picture each; read going down and to the right).
func _card() -> void:
	_go(HERE)
	await M._wait(0.5)
	var s := _bugs(HERE + Vector2(-1.75, 0), Vector2(1, 0))
	var o: Vector2 = s.lead
	s.strike(HERE)
	var weapon: Array = []
	var chest: Array = []
	var hit := -1
	for f in 48:
		var q: Array = s.points()
		var w := (Iso.to_screen(q[0].x, q[0].y) - Iso.to_screen(o.x, o.y)) / 2.0 - Vector2(0, q[1] / 2.0)
		var c := (Iso.to_screen(q[2].x, q[2].y) - Iso.to_screen(o.x, o.y)) / 2.0 - Vector2(0, q[3] / 2.0)
		weapon.append([snappedf(w.x, 0.01), snappedf(w.y, 0.01)])
		chest.append([snappedf(c.x, 0.01), snappedf(c.y, 0.01)])
		if hit < 0 and s.state == Swarm.ON:
			hit = f
		s.step(1.0 / 30.0)
	var foot := (Iso.to_screen(HERE.x, HERE.y) - Iso.to_screen(o.x, o.y)) / 2.0
	var J := {"move": "the pyramid's scarabs, the wave goes over: its weapon the middle of its crest", "class": "NEW", "kind": "swarm", "whose": "enemy", "made": "new", "view": "going down and to the right", "points": "from its own rules: godot/scripts/check_tombmoves.gd --act=card",
		"H": 31, "struckH": 31, "gameHitFrame": hit, "beats": {"start": 0, "contact": hit, "end": 47}, "endsOn": "buried", "weapon": weapon, "chest": chest, "target": [snappedf(foot.x, 0.01), snappedf(clampf(weapon[hit][1], foot.y - 31.0, foot.y), 0.01)],
		"notes": {"game": "moved by its rules, not by frames; its height is the hero's, for a swarm has none"}}
	FileAccess.open(dir + "/swarm_force.json", FileAccess.WRITE).store_string(JSON.stringify(J))
	print("TOMBMOVES the swarm's points: contact at %d" % hit)


# ------------------------------------------------------------------------------------------------ THE COBRA
func _up(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		_put("jar", HERE + Vector2(-3.0, -1.0), 0, "stand", 0.9)
		var a := _put("cobra", HERE + Vector2(-2.98, -0.98), 0, "stand", 0.0)
		a.high = 36.0
		_put("cobra", HERE + Vector2(-0.6, -3.4), 2, "stand", 1.0)
		_put("cobra", HERE + Vector2(3.0, 5.2), 1, "walk", 1.0)
		return
	var did := {}
	await _play(5.4, func(t, _dt):
		for q in [[0.5, 1], [1.0, 2]]:
			if t > q[0] and not did.has(q[1]):
				did[q[1]] = true
				var f: Figure = cast[q[1]]
				f.play("up", -1, func(): f.play("sway"))
		var g: Figure = cast[3]
		if g.move == "walk" and t > 2.4:
			g.play("sway"))


func _strike(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		_put("cobra", HERE + Vector2(-2.85, 0.0), 0, "sway", 1.0)
		_put("cobra", HERE + Vector2(0.1, 2.9), 1, "sway", 1.0)
		return
	var did := {}
	await _play(4.2, func(t, _dt):
		for q in [[0.3, 0], [1.6, 1]]:
			if t > q[0] and not did.has(q[1]):
				did[q[1]] = true
				var f: Figure = cast[q[1]]
				f.play("attack", -1, func(): f.play("sway"))
		for q in [[0.3 + 0.8, "x"], [1.6 + 0.8, "y"]]:
			if t > q[0] and not did.has(q[1]):
				did[q[1]] = true
				h._shake = maxf(h._shake, 0.12))


func _spit(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		_put("cobra", HERE + Vector2(-4.4, 0.0), 0, "sway", 1.0)
		_put("cobra", HERE + Vector2(0.6, -4.2), 2, "sway", 1.0)
		return
	var did := {}
	await _play(3.4, func(t, dt):
		for q in [[0.2, 0], [1.2, 1]]:
			if t > q[0] and not did.has(q[1]):
				did[q[1]] = true
				var f: Figure = cast[q[1]]
				f.play("spit", -1, func(): f.play("sway"))
			if t > q[0] + 0.8 and not did.has([q[1]]):
				did[[q[1]]] = true
				var f: Figure = cast[q[1]]
				for a in [-0.36, 0.0, 0.36]:
					var v := _put("venom", f.at + Figure.WAYS[f.side] * 0.6, f.side, "stand", 0.35)
					v.set_meta("fly", Figure.WAYS[f.side].rotated(a) * 6.4)
		for v in cast.duplicate():
			if v.has_meta("fly"):
				v.at += v.get_meta("fly") * dt
				if v.t > 1.0:
					_drop(v))


func _cobra_end(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		_put("cobra", HERE + Vector2(-1.7, 0.1), 0, "sway", 1.0)
		_put("cobra", HERE + Vector2(-0.1, 1.9), 1, "sway", 1.0)
		return
	var did := {}
	await _play(3.4, func(t, _dt):
		for q in [[0.2, "a"], [0.45, 0, "hurt"], [1.2, "a"], [1.45, 0, "die"], [1.5, 1, "die"]]:
			if t > q[0] and not did.has(q):
				did[q] = true
				if q.size() == 2:
					h.auto_attack = true
				else:
					var f: Figure = cast[q[1]]
					f.play(q[2], -1, (func(): f.play("sway")) if q[2] == "hurt" else Callable()))


# ------------------------------------------------------------------------------------------------ THE PRIEST
func _priest_walk(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		_put("priest", HERE + Vector2(-5.0, -1.4), 0, "walk", 0.9)
		_put("priest", HERE + Vector2(2.4, 4.6), 1, "walk", 0.9)
		return
	await _play(4.0)


func _sign(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		_put("priest", HERE + Vector2(-4.0, -0.3), 0, "stand", 0.9)
		_put("priest", HERE + Vector2(0.4, 4.4), 1, "stand", 0.9)
		return
	var did := {}
	await _play(6.0, func(t, _dt):
		for q in [[0.3, 0, HERE], [2.7, 1, HERE + Vector2(0.9, 0.2)]]:
			var f: Figure = cast[q[1]]
			if t > q[0] and not did.has(q[1]):
				did[q[1]] = true
				f.play("attack", -1, func(): f.play("stand"))
			if t > q[0] + 20.0 / 30.0 and not did.has([q[1]]):
				did[[q[1]]] = true
				_put("sign", q[2], 0, "stand", 0.0, true)
			if t > q[0] + 50.0 / 30.0 and not did.has([q[1], 1]):
				did[[q[1], 1]] = true
				_quake(q[2], 0.7, f)
				# (the fire stands before and behind him: what of it is nearer is drawn over him)
				for s in cast:
					if s.kind == "sign" and s.t * 30.0 < 34.0:
						s.sprite.z_index = 1
		for s in cast.duplicate():
			if s.kind == "sign" and s.t * 30.0 >= 47.0:
				_drop(s))


func _raise(set_up: bool) -> void:
	if set_up:
		_go(HERE + Vector2(1.2, 0.6))
		_put("priest", HERE + Vector2(-4.4, -1.6), 0, "stand", 0.9)
		for q in [["mummy_bare", -2.4, 0.9, 0], ["mummy_gilded", -1.6, -2.6, 2], ["mummy_shroud", -3.6, 2.6, 0]]:
			var f := _put(q[0], HERE + Vector2(q[1], q[2]), q[3], "raised", 0.8)
			f.pace = 0.0
		return
	var did := {}
	await _play(5.6, func(t, _dt):
		if t > 0.3 and not did.has(0):
			did[0] = true
			cast[0].play("raise", -1, func(): cast[0].play("stand"))
		for i in 3:
			# (their bands go tight as his hands close)
			if t > 0.3 + 0.55 + i * 0.12 and not did.has(i + 1):
				did[i + 1] = true
				var f: Figure = cast[i + 1]
				f.pace = 1.0
				f.play("raised", -1, func(): f.play("walk")))


func _priest_end(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		_put("priest", HERE + Vector2(-1.5, -0.2), 0, "stand", 0.9)
		for q in [["mummy_bare", -3.4, 2.2, 0], ["mummy_gilded", 0.6, -3.4, 2], ["mummy_shroud", 3.0, 0.8, 3]]:
			_put(q[0], HERE + Vector2(q[1], q[2]), q[3], "walk", 0.8)
		return
	var did := {}
	await _play(5.0, func(t, _dt):
		for q in [[0.2, "a"], [0.45, 0, "hurt"], [1.2, "a"], [1.45, 0, "die"], [2.85, 1, "die"], [2.95, 2, "die"], [3.05, 3, "die"]]:
			if t > q[0] and not did.has(q):
				did[q] = true
				if q.size() == 2:
					h.auto_attack = true
				else:
					var f: Figure = cast[q[1]]
					f.play(q[2], -1, (func(): f.play("stand")) if q[2] == "hurt" else Callable())
		for i in [1, 2, 3]:
			if cast[i].move == "walk" and t > 1.3:
				cast[i].play("stand"))


# ------------------------------------------------------------------------------------------------ THE GUARDIAN
const ROW := [["brother3", 61.9], ["brother1", 65.5], ["guardian", 69.1], ["brother2", 72.7], ["brother3", 76.3]]
const WALL_Y := 48.1
func _wakes(set_up: bool) -> void:
	if set_up:
		_go(Vector2(69.9, 53.4))
		for r in ROW:
			_put(r[0], Vector2(r[1], WALL_Y), 2, "stand" if r[0] != "guardian" else "seat", 0.0)
		return
	var g: Figure = cast[2]
	var did := {}
	await _play(8.0, func(t, _dt):
		if t > 0.5 and not did.has(0):
			did[0] = true
			g.play("wake", 2, func(): g.play("walk"))
		if g.move == "wake":
			var f: float = g.t * 30.0
			for q in [[74, 1.0], [92, 0.8], [106, 0.8]]:
				if f >= q[0] and not did.has(q[0]):
					did[q[0]] = true
					_quake(g.here(), q[1], g)
					if q[0] == 74:
						_put("throne", Vector2(ROW[2][1], WALL_Y), 2, "stand", 0.0)
		_steps(g))


## (each foot of his that comes down)
func _steps(g: Figure) -> void:
	if g.move != "walk":
		return
	var k := int(g.t * 30.0 / 30.0)
	if g.get_meta("foot", -1) != k:
		g.set_meta("foot", k)
		_quake(g.at, 0.65, g)


func _slam(set_up: bool) -> void:
	if set_up:
		_go(HERE)
		_put("guardian", HERE + Vector2(-3.7, 1.2), 0, "stand", 2.6)
		_put("mummy_bare", HERE + Vector2(-1.6, 4.4), 0, "stand")
		_put("mummy_gilded", HERE + Vector2(1.6, -2.4), 2, "stand")
		return
	var g: Figure = cast[0]
	var did := {}
	await _play(5.2, func(t, _dt):
		if t > 0.4 and not did.has(0):
			did[0] = true
			g.play("attack", -1, func(): g.play("stand"))
		if g.move == "attack" and g.t * 30.0 >= 56.0 and not did.has(1):
			did[1] = true
			var p: Vector2 = g.at + Vector2(110.0 * 1.1 / TILE, 14.0 * 1.1 / TILE)
			_put("floor", p, 0, "stand", 0.0, true)
			# (over the broken floor, under whoever stands there)
			_put("dust", p, 0, "stand", 0.0, true)
			_quake(p, 1.0, g)
		for d in cast.duplicate():
			if d.kind == "dust" and d.done:
				_drop(d))


func _drum(set_up: bool) -> void:
	if set_up:
		_go(Vector2(70.9, 58.9))
		_put("guardian", Vector2(65.5 - 52.0 * 1.1 / TILE, 61.4), 0, "stand", 2.6)
		for q in [["mummy_bare", 69.4, 61.5], ["mummy_onearm", 70.9, 61.1], ["mummy_shroud", 72.4, 61.7], ["mummy_gilded", 73.9, 61.2]]:
			_put(q[0], Vector2(q[1], q[2]), 2, "walk").pace = 0.25
		return
	var g: Figure = cast[0]
	var did := {}
	await _play(6.4, func(t, dt):
		if t > 0.3 and not did.has(0):
			did[0] = true
			g.play("drum", -1, func(): g.play("stand"))
		if g.move == "drum" and g.t * 30.0 >= 34.0 and not did.has(1):
			did[1] = true
			_quake(g.at, 0.7, g)
		if g.move == "drum" and g.t * 30.0 >= 73.0 and not did.has(2):
			did[2] = true
			_quake(g.at, 0.7, g)
			var d := _put("drum", g.at + Vector2((92.0 * 1.1 + 8.0) / TILE, 16.0 * 1.1 / TILE), 0, "stand", 1.5)
			d.set_meta("v", 7.4)
		for d in cast.duplicate():
			if d.has_meta("v"):
				var v: float = d.get_meta("v")
				d.at.x += v * dt
				d.set_meta("v", maxf(0.0, v - dt * 1.6))
				# (its turning is its going: thirteen pictures to a tile)
				d.pace = v * 13.0 / 30.0
				if d.at.x > 76.1 and not did.has(3):
					did[3] = true
					d.set_meta("v", 0.0)
					_quake(d.at, 0.7, g)
				for m in cast:
					if m.kind.begins_with("mummy") and m.move == "walk" and m.at.x < d.at.x + 0.7 and v > 0.5:
						m.pace = 1.0
						m.play("die")
						h._shake = maxf(h._shake, 0.12))


func _knees(set_up: bool) -> void:
	if set_up:
		_go(HERE + Vector2(-0.4, -2.2))
		_put("guardian", HERE + Vector2(-3.4, 0.0), 0, "stand", 2.6)
		return
	var g: Figure = cast[0]
	var did := {}
	await _play(5.6, func(t, _dt):
		if t > 0.2 and not did.has(0):
			did[0] = true
			g.play("felled", -1, func():
				g.play("looks")
				g.pace = 0.0)
		for q in [[0.7, 0.6], [1.1, 1.0]]:
			if t > q[0] and not did.has(q):
				did[q] = true
				_quake(g.at, q[1], g)
		if g.move == "looks":
			# (his head goes where the hero goes: nine pictures of it)
			var d: Vector2 = h.world - g.at
			var a := rad_to_deg(atan2(-d.y, d.x))
			g.t = (clampf(roundf(a / 17.0) + 4.0, 0.0, 8.0) + 0.1) / 30.0
			var go := Vector2(0.15, 1.0) if h.world.y < HERE.y + 2.6 and not did.has(9) else Vector2.ZERO
			if go == Vector2.ZERO and not did.has(9):
				did[9] = true
			_push(go))
	_push(Vector2.ZERO)


func _sits(set_up: bool) -> void:
	if set_up:
		_go(Vector2(71.4, 51.6))
		var g := _put("guardian", Vector2(69.0, 48.35), 2, "looks", 2.6)
		g.pace = 0.0
		g.t = 4.1 / 30.0
		return
	var g: Figure = cast[0]
	var did := {}
	await _play(5.6, func(t, _dt):
		if t > 0.5 and not did.has(0):
			did[0] = true
			g.pace = 1.0
			g.play("die")
		if g.move == "die" and g.t * 30.0 >= 28.0 and not did.has(1):
			did[1] = true
			_quake(g.at, 1.0, g))


# ------------------------------------------------------------------------------------------------ TWENTY OUT OF THE WALLS
func _twenty(set_up: bool) -> void:
	if set_up:
		_go(Vector2(69.4, 53.2))
		_put("priest", Vector2(62.8, 48.9), 0, "stand", 0.9)
		return
	var late: Array = []
	for i in 20:
		late.append(0.5 + randf() * 2.2)
	var did := {}
	await _play(12.5, func(t, dt):
		if t > 0.15 and not did.has("p"):
			did["p"] = true
			var p: Figure = cast[0]
			p.play("raise", -1, func(): p.play("stand"))
		for i in 20:
			if t > late[i] and not did.has(i):
				did[i] = true
				# (six from the one wall, fourteen from the other)
				_from_wall(BUILDS[(i * 2 + i / 5) % 5], Vector2(60.58, 47.6 + i * 1.12) if i < 6 else Vector2(64.6 + (i - 6) * 1.26, 46.58), 0 if i < 6 else 2)
		var near := 0
		for f in cast.duplicate():
			_pull_in(f, dt)
			if f.move in ["attack", "hang", "cling"]:
				near += 1
		for f in cast.duplicate():
			if not f.kind.begins_with("mummy") or not f.move in ["walk", "stand"]:
				continue
			f.led = true
			var d: Vector2 = h.world - f.at
			# (each to him, with room about it: none into another, none into a pillar, none on him who has not caught him)
			var v: Vector2 = d.normalized() * (0.95 if d.length() > 2.5 else (0.0 if d.length() > 2.1 else -0.5))
			for o in cast:
				if o == f or o.has_meta("hole"):
					continue
				var q: Vector2 = f.at - o.here()
				var room := 1.5 if o.kind == "priest" else 1.12
				if q.length() < room and q.length() > 0.001:
					v += q.normalized() * (room - q.length()) * 3.4
			for w in [Vector2(65.5, 51.5), Vector2(77.5, 61.5), Vector2(73.3, 55.2)]:
				var q: Vector2 = f.at - w
				if q.length() < 1.5:
					# (round it)
					var tan := Vector2(-q.y, q.x).normalized()
					v += q.normalized() * (1.5 - q.length()) * 4.0 + tan * signf(tan.dot(d)) * 0.7
			v = v.limit_length(1.15)
			f.at += v * dt
			f.pace = clampf(v.length() / 0.46, 0.0, 2.2)
			if v.length() < 0.22 and f.move == "walk":
				f.play("stand")
				f.pace = 1.0
			elif v.length() > 0.4 and f.move == "stand":
				f.play("walk")
			elif f.move == "stand":
				f.pace = 1.0
			f.side = (0 if d.x > 0.0 else 3) if absf(d.x) > absf(d.y) * (1.0 if f.side in [0, 3] else 1.35) else (2 if d.y > 0.0 else 1)
			if near < 4 and d.length() < 3.2 and not did.has("g%d" % near):
				# (four at most have him at once, each from a side of its own)
				for g in GRABS:
					var w: Vector2 = Figure.WAYS[g[1]]
					var start: Vector2 = h.world + g[2] - w * (62.0 / TILE + 0.42)
					if not did.has(g) and start.distance_to(f.at) < 1.3 and f.move in ["walk", "stand"]:
						did[g] = true
						near += 1
						f.side = g[1]
						f.pace = 1.0
						f.led = false
						f.play("attack")
						f.set_meta("end", h.world + g[2])
						f.set_meta("hold", g[3])
						f.at = f.at.lerp(start, 0.6))
