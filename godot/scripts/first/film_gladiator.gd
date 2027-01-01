## THE GLADIATOR, WHOLE (`--only=gladwhole --heroesfirst=1 --shots=<dir>`, with --write-movie; tools/first/gladiator_film.sh): every move of his once or twice in a true fight, sword and shield first, then two
## swords; he is never still but where he plays to the crowd. No buttons, no numbers, nothing written. FILM <second> <what> is told on the log.
##   --floor=  --spot=x,y  --kinds=skeleton,..  --large=golem   --spots=<n>: no film, the n best free places pictured   --stills=1: besides, one picture of each move at its strongest, <shots>/<move>.png
extends "res://scripts/film_gladiator_two.gd"

## ABOUT THE HERO (the order of 1 January): close (a quarter of the picture's height and more), nothing before him, an open even floor. First each move alone, at three who stand round him on three sides, a breath
## between; then the crowd, twelve to fifteen at a time and a big one, and on over the floor. The fallen are gone after a moment (`_gone`: the film's own doing, in the game they lie).
## Three who stand in front of him, seen from the left, from before and from the right: [how far, degrees on the floor from straight down the picture]
const THREE := [[1.95, 98.0], [2.0, 36.0], [1.95, -66.0]]
const STILLS := {"tap1": 5, "tap2": 8, "tap3": 5, "tap4": 8, "hold": 7, "big_3": 0, "big_go": 7, "big_end": 6, "roll": 4, "cut_a": 3, "cut_b": 3, "cut_c": 4}
var _taken := {}
var _way := "shield"


const DOWN := Vector2(0.7071, 0.7071)
## Left over the picture and a little down it.
const LEFT := Vector2(-0.62, 0.785)


## One comes up out of the floor, as they do in the game: where, how near he comes, how many plain blows he stands, how fast he is, what he is.
func _one_comes(at: Vector2, near: float, life: float, pace: float, kind := "") -> Node:
	var n := foes_.size()
	var was := _kinds
	if kind != "":
		_kinds = [kind]
	_pace = pace
	_call(at, pace)
	_kinds = was
	if foes_.size() == n:
		return null
	var m = foes_[-1]
	_ends[m] = near
	m.max_life = maxf(1.0, _one() * life)
	m.life = m.max_life
	m.arrive(0.02 * (n % 6), 0.55)
	return m


func _three(far: float, life: float) -> Array:
	var out := []
	for q in THREE:
		out.append(_one_comes(h.world + DOWN.rotated(deg_to_rad(float(q[1]))) * (float(q[0]) + far), float(q[0]) + far, life, 0.0))
	return out


## `n` of them all round `mid`, in rings from `a` tiles out to `b`, and they close in on him.
func _crowd(mid: Vector2, n: int, a: float, b: float, near: float, life: float, pace: float) -> void:
	for i in n:
		_one_comes(mid + DOWN.rotated(i * 2.39996) * lerpf(a, b, sqrt((i + 0.5) / n)), near + 0.34 * (i % 4), life, pace)


## Whom he goes for now; else the nearest.
var _aim = null
func _nearest():
	if _aim != null and is_instance_valid(_aim) and not _aim.dead:
		return _aim
	return super()


## The fallen: a moment there, and gone.
func _gone() -> void:
	var dt: float = M.get_process_delta_time()
	for m in foes_:
		if is_instance_valid(m) and m.dead:
			var t: float = float(m.get_meta("down", 0.0)) + dt
			m.set_meta("down", t)
			m.modulate.a = clampf((1.5 - t) / 0.4, 0.0, 1.0)


## Each blow of his chain once, each at another of the three, a breath after each.
func _blows(three: Array, order: Array) -> void:
	for k in order:
		_aim = three[k]
		if _aim != null and is_instance_valid(_aim):
			h._turn((_aim.world - h.world).normalized())
		await _play(0.05, func(_t: float) -> void: h.auto_attack = true)
		h.auto_attack = false
		for i in 60:
			if h.kit.swing_t <= 0.03:
				break
			await _play(0.033)
	_aim = null


func _runs(way: Vector2, secs: float) -> void:
	await _play(secs, func(_t: float) -> void: h.auto_dir = _screen(way))
	h.auto_dir = Vector2.ZERO


## The great one at whom `to` names (a place), loaded for so long; then let go.
func _great(to: Vector2, secs: float) -> void:
	h._turn((to - h.world).normalized())
	h.aim_hold.start((to - h.world).normalized(), "test")
	await _play(secs, func(_t: float) -> void:
		if h.big.held() and to.distance_to(h.world) > 0.3:
			h.aim_hold.aim(to - h.world, -1.0, to.distance_to(h.world)))
	h.aim_hold.let_go()


func _show(secs: float) -> void:
	h.kit.favour = h.kit.full_at()
	await _play(secs, func(t: float) -> void:
		h.auto_whirl = t < 0.1)
	h.auto_whirl = false


## CLOSE: the ordinary floor's camera twice as near, a whole step, so that every dot stays square; he a little under the middle.
func _close() -> void:
	h.look_zoom = float(M._arg("near")) if M._arg("near") != "" else 2.0
	h.look_zoom_want = h.look_zoom
	h._cam.zoom = Vector2.ONE * h.look_zoom
	h.lean = Vector2(0.0, 10.0)


## (`--spots=<n>`) The n widest places: free floor six tiles round him, nothing standing on it, above all nothing before him.
func _look_round(n: int) -> void:
	print("KINDS ", M._monsters._plain.keys(), " DEFS ", M._monsters.file_plain is Dictionary)
	var all: Array = []
	for y in range(4, M.map.h - 4):
		for x in range(4, M.map.w - 4):
			var at := Vector2(x + 0.5, y + 0.5)
			if not M.map.open_at(x, y):
				continue
			var s := 0.0
			for b in range(-9, 10):
				for a in range(-9, 10):
					var d := Vector2(a, b)
					if d.length() <= 9.0 and not M.map.open_at(x + a, y + b):
						s -= 2.0 if a + b > 0 else 1.0
			for pr in M.map.props:
				var q := Vector2(float(pr["x"]), float(pr["y"])) - at
				if q.length() < 9.0:
					s -= (9.0 if q.x + q.y > 0.0 else 5.0) * (1.0 if q.length() < 6.0 else 0.4)
			all.append([s, at])
	all.sort_custom(func(p, q): return p[0] > q[0])
	var took: Array = []
	for q in all:
		if took.size() >= n:
			break
		if took.any(func(t): return t.distance_to(q[1]) < 9.0):
			continue
		took.append(q[1])
		h.world = q[1]
		h._place()
		await M._wait(1.4)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/wide_%02d_%.1f_%.1f_%d.png" % [dir, took.size(), q[1].x, q[1].y, q[0]])


func _screen(v: Vector2) -> Vector2:
	return Vector2(v.x - v.y, (v.x + v.y) * 0.5).normalized()


func _dress(way: String) -> void:
	_way = way
	Arms.arm(M.loot, way)
	M.loot.derive()
	h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
	h.talents = []
	h.talents_changed()
	h.arm()


## (each picture) A still of each move as it is at its strongest, once for each of his ways; what he is shown in told when it changes.
var _said := ""
func _look() -> void:
	if h.first == null or h.first.now.is_empty():
		return
	var n: String = h.first.now["name"]
	if n != _said:
		_said = n
		print("SHOWN %s %s" % [_way, n])
	var k := "%s_%s" % [_way, n]
	if M._arg("stills") == "1" and STILLS.has(n) and int(h.first.now["i"]) >= int(STILLS[n]) and not _taken.has(k):
		_taken[k] = true
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, k])


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["dagger"]
	_all_off()
	M._monsters.CRIER_CALLS = true
	if M._arg("side") != "":
		side = Vector2.from_angle(deg_to_rad(float(M._arg("side"))))
	if M._arg("spots") != "":
		h.unhurt = true
		M.get_tree().process_frame.connect(_close)
		await _look_round(int(M._arg("spots")))
		return
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	who = "gladiator"
	await ready("gladiator", [])
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	await M._wait(1.0)
	M.get_tree().process_frame.connect(_still)
	M.get_tree().process_frame.connect(_close)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	M.get_tree().process_frame.connect(_keep_apart)
	M.get_tree().process_frame.connect(_look)
	M.get_tree().process_frame.connect(_gone)
	M._touch.set_process(false)
	h.unhurt = true
	h.fx.film_step = 1.0 / 30.0
	seed(77)
	var large: String = M._arg("large") if M._arg("large") != "" else "brute"
	var f0 := Engine.get_process_frames()
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	var told := func(s: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])
	var cut := func(way: String, at: Vector2, looks: Vector2) -> void:
		black.visible = true
		_all_off()
		_ends = {}
		h.big.stop()
		h.kit._clear_own()
		h.fx.kit.clear()
		h.fx.clear()
		_dress(way)
		h.kit.favour = 0.0
		h.world = at
		h._place()
		h._turn(looks)
		await M._wait(0.45)
	var parts: Array = ["shield", "two", "shield crowd", "two crowd"] if M._arg("part") == "" else [M._arg("part")]
	for part in parts:
		var way: String = part.get_slice(" ", 0)
		# (alone: they stand and are struck; the crowd fights back)
		stands = not part.ends_with("crowd")
		if stands:
			# --- EACH MOVE ALONE
			await cut.call(way, room - LEFT * 1.0, LEFT)
			var three := _three(0.0, 2.6)
			await M._wait(0.55)
			black.visible = false
			told.call("begins" if part == parts[0] else part)
			await _blows(three, [0, 1, 2, 0] if way == "shield" else [2, 1, 0, 1])
			# (he goes round to the other side of them; they come up to him)
			told.call(part + " finish")
			for m in three:
				if is_instance_valid(m) and not m.dead:
					m.life = minf(m.life, _one() * 0.9)
			await _show(1.45)
			var mid: Vector2 = h.world + LEFT * (3.1 if way == "shield" else 2.6)
			for q in ([0.0, 1.7, -1.7] if way == "shield" else [0.6, 2.3, -2.3]):
				_one_comes(mid + LEFT.orthogonal() * float(q) + LEFT * absf(float(q)) * (-0.35 if way == "shield" else -0.9), 9.0, 0.9, 0.0)
			await _runs(-LEFT, 0.25)
			told.call(part + " big")
			await _great(mid, 1.0)
			told.call(part + " let go")
			await _play(1.35 if way == "shield" else 1.9)
		else:
			# --- THE CROWD, and on over the floor
			await cut.call(way, room - LEFT * 2.5, LEFT)
			_crowd(h.world + LEFT * 2.0, 12 if way == "shield" else 13, 2.2, 5.4, 1.8, 0.9, 2.3)
			if way == "shield":
				_one_comes(h.world + LEFT * 2.2 - DOWN * 1.9, 1.9, 2.9, 1.5, large)
			await M._wait(0.4)
			black.visible = false
			told.call(part)
			await _runs(LEFT, 0.5)
			await _strikes(3.5 if way == "shield" else 3.0, 99.0, Callable())
			var to: Vector2 = _middle() - h.world
			h.auto_roll = h.world + (to.normalized() if to.length() > 0.3 else LEFT) * 2.0
			await _play(0.55)
			told.call(part + " finish")
			var mid2 := [Vector2.ZERO]
			var next := [false]
			h.kit.favour = h.kit.full_at()
			await _play(1.55, func(t: float) -> void:
				h.auto_whirl = t < 0.1
				if t > 1.0 and not next[0]:
					next[0] = true
					mid2[0] = h.world + (LEFT.rotated(-0.5) * 4.6 if way == "shield" else LEFT * -1.5)
					_crowd(mid2[0], 12 if way == "shield" else 9, 0.6 if way == "shield" else 2.0, 3.0 if way == "shield" else 3.8, 2.9, 0.9, 0.6))
			h.auto_whirl = false
			told.call(part + " big")
			await _runs(LEFT.rotated(-0.5) if way == "shield" else -LEFT, 0.3)
			await _great(mid2[0], 1.7 if way == "shield" else 2.5)
			told.call(part + " let go")
			if way == "shield":
				await _play(1.25)
				await _strikes(1.5, 99.0, Callable())
			else:
				await _play(3.0)
		print("HITS ", h.kit.last_big)
		told.call(part + " over")
	told.call("ends")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
