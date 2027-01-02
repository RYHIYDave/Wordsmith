## THE GLADIATOR, WHOLE (`--only=gladwhole --heroesfirst=1 --shots=<dir>`, with --write-movie; tools/first/gladiator_film.sh). First how the hook works, one thing at a time on an open floor: his tap with sword and
## shield, the net, the trident, the chain, his tap with two swords; then the crowd, where its favour is won and each weapon is thrown to him and used; then a large one, with two swords. No buttons, no numbers,
## nothing written. FILM <second> <what> is told on the log.
##   --floor=  --spot=x,y  --kinds=skeleton,..  --large=golem   --spots=<n>: no film, the n best free places pictured   --stills=1: besides, one picture of each move at its strongest, <shots>/<move>.png
extends "res://scripts/film_gladiator_two.gd"

## ABOUT THE HERO (the order of 1 January): close (a third of the picture's height), nothing before him, an open even floor. The fallen are gone after a moment (`_gone`: the film's own doing, in the game they lie).
const STILLS := {"tap1": 9, "tap2": 9, "tap3": 9, "tap4": 10, "hold_net": 19, "hold_trident": 19, "hold_chain": 20, "catch": 9, "catch_r": 11, "run_catch": 9, "run_catch_r": 10, "tap1_catch": 20, "tap3_catch": 20, "roll": 4}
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


## `n` of them round him, in a half round on the far side and at his sides, never between him and who looks on: from `a` tiles out to `b`; they come as near as `near`.
func _band(n: int, a: float, b: float, near: float, life: float, pace: float) -> void:
	for i in n:
		var g := lerpf(75.0, 285.0, fposmod(0.13 + i * 0.618034, 1.0))
		_one_comes(h.world + DOWN.rotated(deg_to_rad(g)) * lerpf(a, b, fposmod(i * 0.41, 1.0)), near + 0.35 * (i % 3), life, pace)


## The large one: he stands on his far side, and the trident is for him.
var _great_one = null


## (each picture) Whoever gets before him goes round to his side; the film's own doing, so that he is always seen.
func _aside() -> void:
	if stands:
		return
	var dt: float = M.get_process_delta_time()
	for m in foes_:
		if is_instance_valid(m):
			m._cd = 1e9
		if not is_instance_valid(m) or m.dead or m.stun_t > 0.0 or not m.thrown.is_empty():
			continue
		var d: Vector2 = m.world - h.world
		var g := rad_to_deg(DOWN.angle_to(d))
		if absf(g) < (80.0 if m != _great_one else 122.0) and d.length() < 3.6:
			m.world = h.world + d.rotated(deg_to_rad(170.0 * dt) * (1.0 if g >= 0.0 else -1.0))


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
			m.modulate.a = clampf((0.9 - t) / 0.35, 0.0, 1.0)


## They stand where they are put: [[how far, degrees to the side of `way`], ..], each as many blows strong as `life`.
func _stand(way: Vector2, spots: Array, life: float, kind := "") -> Array:
	var out := []
	for q in spots:
		out.append(_one_comes(h.world + way.rotated(deg_to_rad(float(q[1]))) * float(q[0]), float(q[0]), life, 0.0, kind))
	return out


## He strikes at whom he faces, on and on, for `secs`.
func _taps(secs: float) -> void:
	await _play(secs, func(_t: float) -> void:
		var m = _nearest()
		if m != null and h.kit.swing_t <= 0.03:
			h._turn((m.world - h.world).normalized())
		h.auto_attack = true)
	h.auto_attack = false


func _runs(way: Vector2, secs: float) -> void:
	await _play(secs, func(_t: float) -> void: h.auto_dir = _screen(way))
	h.auto_dir = Vector2.ZERO


## Where the trident goes through the most of them, a place on its way.
func _line_of(reach: float) -> Vector2:
	var best := Vector2.INF
	var most := 0
	for m in foes_:
		if not is_instance_valid(m) or m.dead or m.world.distance_to(h.world) > reach:
			continue
		var u: Vector2 = (m.world - h.world).normalized()
		var n := foes_.filter(func(o): return is_instance_valid(o) and not o.dead and o.world.distance_to(Geometry2D.get_closest_point_to_segment(o.world, h.world, h.world + u * reach)) < 0.55 + o.r).size()
		if n > most:
			most = n
			best = m.world
	return best


## The hold, at `to`, seen out.
func _uses(to: Vector2, secs: float) -> void:
	h._turn((to - h.world).normalized())
	_at = to
	h.touch_aim[1] = to
	await _play(secs, func(t: float) -> void: h.auto_whirl = t < 0.05)
	h.auto_whirl = false
	_at = Vector2.INF


var _at := Vector2.INF


## (the hold goes where the film sends it, the tap at the nearest)
func _still() -> void:
	super()
	if _at != Vector2.INF:
		h.touch_aim[1] = _at


## Where most of them stand within `reach` of him, 2.5 tiles round one of them.
func _thickest(reach: float) -> Vector2:
	var best := Vector2.INF
	var most := 0
	for m in foes_:
		if not is_instance_valid(m) or m.dead or m.world.distance_to(h.world) > reach:
			continue
		var n := 0
		for o in foes_:
			if is_instance_valid(o) and not o.dead and o.world.distance_to(m.world) < 2.5:
				n += 1
		if n > most:
			most = n
			best = m.world
	return best


func _left(within := 99.0) -> int:
	return foes_.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < within).size()


## THE FIGHT ITSELF: he goes at them, strikes, runs on; what the crowd throws him he uses on the thickest of them a moment later. `order`: what it throws, one after another (the game draws lots); `some`: whom
## he meets on and on. Over when the last of `order` is used, or after `most` seconds.
func _fights(order: Array, most: float, more: Callable) -> void:
	var K = h.kit
	var S := {"k": 0, "had": 0.0, "done": -1.0, "ran": 0.0, "roll": false}
	var t0 := 0.0
	while t0 < most:
		var dt: float = M.get_process_delta_time()
		t0 += dt
		more.call(t0)
		h.auto_attack = false
		h.auto_whirl = false
		h.auto_dir = Vector2.ZERO
		if not K.coming.is_empty() and K.coming["st"] == "wait" and int(S["k"]) < order.size():
			K.coming["what"] = order[int(S["k"])]
		var near = _nearest()
		if K.arena != "" and K.catching.is_empty() and near != null:
			S["had"] = float(S["had"]) + dt
			var at: Vector2 = _thickest(5.6) if K.arena != "trident" else (_great_one.world if _great_one != null and is_instance_valid(_great_one) and not _great_one.dead else _line_of(8.0))
			if float(S["had"]) > 0.45 and K.windup.is_empty() and at != Vector2.INF and K.swing_t < 0.5:
				_at = at
				h.touch_aim[1] = at
				h._turn((at - h.world).normalized())
				h.auto_whirl = true
				S["k"] = int(S["k"]) + 1
				S["had"] = -9.0
				# (and half its favour is won already for the next: a film is short)
				K.favour = K.full_at() * (0.87 if int(S["k"]) < order.size() else 0.0)
				if int(S["k"]) >= order.size():
					S["done"] = t0
		elif K.arena == "":
			S["had"] = 0.0
		var held: bool = not K.attack.is_empty() and int(K.attack["skill"]) == 1
		if K.attack.is_empty() and K.arena == "" and _at != Vector2.INF:
			_at = Vector2.INF
		if int(S["k"]) == 0 and not K.coming.is_empty() and stands == false and order.size() > 2:
			# (the first finds him in a run: on over the floor, whoever stands there)
			if float(S["ran"]) <= 0.0:
				S["ran"] = t0
			# (round in a bow, so that he stays on the open floor)
			h.auto_dir = _screen(LEFT.rotated(-0.5 + 1.9 * (t0 - float(S["ran"]))))
		elif near != null and not held and not h.auto_whirl:
			var far: float = near.world.distance_to(h.world) - near.r
			if far > 1.6:
				h.auto_dir = _screen((near.world - h.world).normalized())
			else:
				h.auto_attack = true
		if float(S["done"]) >= 0.0 and t0 - float(S["done"]) > 1.9:
			break
		await M.get_tree().process_frame
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	_at = Vector2.INF


## (what he throws goes to the left of the picture: he stands right of its middle for it, screen pixels)
var lean_ := 0.0


## CLOSE: he is a third of the picture high (2.4 times the ordinary floor; `--near=2`: a whole step, every dot square, and he a little over a quarter), a little under the middle.
func _close() -> void:
	h.look_zoom = float(M._arg("near")) if M._arg("near") != "" else 2.4
	h.look_zoom_want = h.look_zoom
	h._cam.zoom = Vector2.ONE * h.look_zoom
	h.lean = Vector2(lean_, 10.0)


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
	M.get_tree().process_frame.connect(_aside)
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
	var parts: Array = ["tap", "net", "trident", "chain", "tap two", "crowd", "large"] if M._arg("part") == "" else Array(str(M._arg("part")).split("+"))
	for part in parts:
		var way := "two" if part in ["tap two", "large"] else "shield"
		stands = not part in ["crowd", "large"]
		await cut.call(way, room - LEFT * (1.0 if stands else 2.0), LEFT)
		var K = h.kit
		K.last_with = -1
		# (they strike at him and do him nothing: a film of what he does)
		K.N = K.N.duplicate()
		K.N["cost"] = 0.0
		lean_ = {"net": -90.0, "trident": -130.0, "chain": -60.0}.get(part, 0.0)
		match part:
			"tap", "tap two", "caught":
				_stand(LEFT.rotated(0.35), [[1.9, 0.0], [2.2, 30.0], [2.9, 8.0]], 9.0 if way == "shield" else 6.0)
				if part == "caught":
					K.favour = K.full_at() * 0.96
			"net":
				K.arena = "net"
				_stand(LEFT, [[4.2, 0.0], [3.6, 20.0], [3.8, -22.0], [5.3, 13.0], [5.5, -12.0], [6.1, 2.0]], 4.0)
			"trident":
				K.arena = "trident"
				_stand(LEFT, [[2.4, 2.0], [4.0, -2.0], [5.6, 1.0], [7.2, 0.0]], 2.6)
			"chain":
				K.arena = "chain"
				_stand(LEFT, [[4.2, 0.0], [3.6, 32.0], [4.4, 62.0], [3.6, -34.0], [4.4, -64.0], [4.9, 20.0]], 2.4)
			"crowd":
				_band(8, 2.4, 4.6, 1.7, 2.7, 2.2)
				K.favour = K.full_at() * 0.75
			"large":
				_great_one = _one_comes(h.world + DOWN.rotated(deg_to_rad(124.0)) * 3.2, 1.9, 34.0, 1.5, large)
				_band(4, 2.6, 4.2, 1.8, 1.6, 2.0)
				K.favour = K.full_at() * 0.8
		await M._wait(0.6)
		black.visible = false
		told.call("begins" if part == parts[0] else part)
		match part:
			"tap":
				await _play(0.15)
				await _taps(3.95)
				await _play(0.55)
			"tap two":
				await _play(0.1)
				await _taps(1.85)
				await _play(0.7)
			"caught":
				# (thrown him as he strikes, snatched out of the air between two blows, and used at once)
				await _fights([M._arg("gives") if M._arg("gives") != "" else "trident"], 6.0, func(_t: float) -> void: pass)
			"net":
				await _play(0.35)
				await _uses(h.world + LEFT * 4.4, 1.1)
				# (and while they are held he goes and strikes them)
				await _runs(LEFT, 0.42)
				await _taps(1.5)
				await _play(0.25)
			"trident":
				await _play(0.35)
				await _uses(h.world + LEFT * 7.0, 1.5)
			"chain":
				await _play(0.35)
				await _uses(h.world + LEFT * 4.0, 1.0)
				await _taps(0.9)
				await _play(0.25)
			"crowd":
				var beat := [0]
				await _fights(Array(M._arg("order").split(",")) if M._arg("order") != "" else ["trident", "chain", "net"], float(M._arg("most")) if M._arg("most") != "" else 15.0, func(t: float) -> void:
					# (new ones come as the others fall)
					if t > 0.5 + 1.3 * beat[0] and _left() < 6:
						beat[0] += 1
						_band(4, 2.6, 4.4, 1.7, 2.7, 2.2))
			"large":
				await _fights(["trident", "chain"], 11.0, func(_t: float) -> void: pass)
		told.call(part + " over")
	told.call("ends")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
