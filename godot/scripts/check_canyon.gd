## THE SLOT CANYON'S CHECKS AND PICTURES (`--only=canyon --desert=1 --place=canyon --shots=<dir> --phone=1266x585 --touch=1`), by `--canyon=`:
##   stills   (or none given; `--which=a,b`) pictures along the way, and the hall in the sun, in the rain and with the spirit's still
##   rules    everything reached, nobody in the rock; the packs' ways of waiting; the shafts; the turn's beats
##   play     `--trial=10`: a hero as the level select makes him walks and fights it to the hall: how long, how many awake at once
##   film     a minute, from the glare to the hall gone dark (with --write-movie)
##   cost     its worst screens: draw calls, frame times, and how many of the screen's dots each part touches, whole and plain
## The monsters stand in for the canyon's own.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
## (act1/stone.gd: 270 of 330 game pixels seen; its lean 55)
const FAR := 270.0 / 330.0
const LEAN := Vector2(165, -142)
var M
var h
var D
var dir := ""
var _bad := 0


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("CANYON %s %s" % ["OK" if ok else "WRONG", what])


## (right, down) of the hall's middle, as the screen has them, tiles
func _by_hall(u: float, v: float) -> Vector2:
	return Vector2(D.hall.x, D.hall.y) + Vector2(u + v, v - u) / sqrt(2.0)


func _pack(how: String, n := 0) -> Dictionary:
	for id in D._mine:
		if D._mine[id]["how"] == how:
			if n == 0:
				return D._mine[id]
			n -= 1
	return {}


func _way(s: float) -> Vector2:
	var W: Array = D.land["way"]
	for i in W.size() - 1:
		var a := Vector2(W[i][0], W[i][1])
		var b := Vector2(W[i + 1][0], W[i + 1][1])
		var l := a.distance_to(b)
		if s <= l or i == W.size() - 2:
			return a.lerp(b, clampf(s / l, 0.0, 1.0))
		s -= l
	return Vector2.ZERO


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if M.desert == null:
		# (a trial's hero wakes on a floor of his own)
		await M._wait(0.5)
		M.go_to("canyon", "start")
		await M._wait(1.5)
	D = M.desert
	if D == null:
		print("CANYON WRONG: the switch is off (--desert=1 --place=canyon)")
		return
	M.loot.taught = true
	h.walked = 9999.0
	# (the checks' own machine draws in software: never taken for a slow phone)
	D.wind_held = true
	match M._arg("canyon"):
		"rules": await _rules()
		"play": await _play()
		"film": await _film()
		"cost": await _cost()
		_: await _stills()
	print("CANYON DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


func _at(p: Vector2, secs := 0.8) -> void:
	h.world = M._free_near(p)
	h.home = h.world
	D._stream(true)
	await M._wait(secs)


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


func _stills() -> void:
	var which: String = M._arg("which")
	h.unhurt = true
	await M._wait(5.0)
	var W: Dictionary = {}
	for s in [["entrance", 2.0], ["narrow", 34.0], ["bottle", 78.0], ["turn", 122.0], ["bed", 158.0], ["kidney", 190.0], ["lanes", 252.0], ["long_room", 283.0], ["door", 311.0]]:
		W[s[0]] = _way(s[1])
	W["hall_sun"] = _by_hall(-1.7, -0.5)
	W["hall_rain"] = _by_hall(-1.7, -0.5)
	W["spirit"] = _by_hall(-6.0, 4.1)
	for k in W:
		if which != "" and not k in which.split(","):
			continue
		D.held = k in ["hall_sun", "hall_rain", "spirit"]
		if k in ["hall_rain", "spirit"]:
			D.dark = 1.0
			D.climb = 0.72 if k == "hall_rain" else 1.0
			D.trickle = 1.0
			for b in D.beams:
				b["gone"] = true
				b["lit"] = 0.0
		if k == "spirit":
			var s := Sprite2D.new()
			s.texture = load("res://assets/canyon/spirit.png")
			s.centered = false
			s.position = Iso.to_screen(D.hall.x, D.hall.y).round()
			s.offset = -Vector2(D.land["spirit"]["ax"], D.land["spirit"]["ay"])
			D.stands.add_child(s)
			var l: Array = D.land["spirit"]["lamp"]
			D.lamp = Vector3(D.hall.x + (l[0] + l[1]) / sqrt(2.0), D.hall.y + (l[1] - l[0]) / sqrt(2.0), 1.0)
			h._cam.zoom = Vector2(FAR, FAR)
			h.lean = LEAN
		await _at(W[k], 1.1)
		h.life = h.max_life
		await M._snap_plain(dir + "/" + k + ".png")
		print("CANYON picture %s at %s" % [k, h.world.round()])


# --- the rules ---

func _rules() -> void:
	h.unhurt = true
	D.held = true
	var seen := {}
	var todo := [Vector2i(M.map.start.floor())]
	seen[todo[0]] = true
	while not todo.is_empty():
		var c: Vector2i = todo.pop_back()
		for d in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var n: Vector2i = c + d
			if not seen.has(n) and M.map.walkable(n.x, n.y):
				seen[n] = true
				todo.append(n)
	var floors := 0
	for i in M.map.w * M.map.h:
		if M.map.walkable(i % M.map.w, i / M.map.w):
			floors += 1
	_is(floors == seen.size(), "%d tiles to walk on, %d reached" % [floors, seen.size()])
	var rock := 0
	for m in M._monsters.list:
		if not seen.has(Vector2i(m.world.floor())) or not M.map.fits(m.world.x, m.world.y, minf(m.r, 0.45)):
			rock += 1
			print("CANYON   %s at %s" % [m.kind, m.world])
	_is(rock == 0, "%d monsters, %d in the rock or out of reach" % [M._monsters.list.size(), rock])
	var shut := 0
	for p in M.map.props:
		if not [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN].any(func(d): return seen.has(Vector2i(int(p["tx"]), int(p["ty"])) + d)):
			shut += 1
	_is(shut == 0, "%d chests, %d out of reach" % [M.map.props.size(), shut])
	# the lanes: how wide the way is, square across it, wall to wall
	var least := 99.0
	var where := Vector2.ZERO
	var s := 14.0
	while s < float(D.land["way_long"]) - 8.0:
		var p := _way(s)
		var side := (_way(s + 0.8) - _way(s - 0.8)).normalized().orthogonal()
		var wide := 0.0
		for q in [side, -side]:
			var t := 0.0
			while t < 9.0 and M.map.walkable(floori(p.x + q.x * t), floori(p.y + q.y * t)):
				t += 0.1
			wide += t
		if wide < least:
			least = wide
			where = p
		s += 0.5
	_is(least >= 4.0, "the narrowest lane %.1f tiles, at %s" % [least, where.round()])
	# bats
	var B := _pack("hang")
	_is(not B.is_empty() and B["all"].all(func(m): return m.held_in and m.pop > 60.0), "the bats hang")
	var b0: Vector2 = B["at"]
	await _at(b0, 0.15)
	await M._snap_plain(dir + "/bats.png")
	await M._wait(1.8)
	_is(B["all"].all(func(m): return not is_instance_valid(m) or (not m.held_in and m.pop == 0.0)), "and are down on him in two seconds")
	# something passes over
	var P := _pack("shadow", 1)
	await _at(P["at"] + Vector2(-9, 9), 0.1)
	var low := 1.0
	var held := true
	for i in 45:
		await M.get_tree().process_frame
		for b in D.beams:
			if b["home"].distance_to(h.world) < 13.0:
				low = minf(low, b["lit"])
		if low > 0.5:
			held = held and P["all"].all(func(m): return not is_instance_valid(m) or m.held_in)
	_is(low < 0.05 and held, "a shaft goes out (%.2f) before the pack moves" % low)
	await M._wait(1.5)
	_is(P["all"].all(func(m): return not is_instance_valid(m) or not m.held_in), "then it comes")
	# the golem
	var G := _pack("wall")
	var g = G["all"].filter(func(m): return m.kind in ["qgolem", "canyon_golem"])[0]
	_is(not g.visible, "the golem is not seen in the wall")
	await _at(g.world + Vector2(-3.4, 3.4), 0.7)
	await M._snap_plain(dir + "/golem.png")
	await M._wait(1.6)
	_is(g.visible and not g.held_in and g.modulate.a == 1.0 and g.pop == 0.0, "and stands clear of it")
	# the shafts on whoever walks
	_is(D._t > 0.0 and D.beams[0]["at"] != D.beams[0]["home"], "the shafts creep")
	# the turn
	D.held = false
	var got := [false]
	D.flood_comes.connect(func(): got[0] = true)
	await _at(_by_hall(0, 0.4), 2.4)
	var last: Dictionary = D.beams.filter(func(b): return b["home"].distance_to(Vector2(D.hall.x, D.hall.y)) < 0.5)[0]
	_is(D.turn > 0.0 and last["lit"] == 1.0, "he steps in: the hall's own shaft stands while the others go out")
	await M._wait(11.0)
	_is(D.dark == 1.0 and D.climb == 1.0 and last["lit"] == 0.0 and got[0], "every shaft out, rain, the runnels up, and the flood is called")


# --- walked and fought ---

func _play() -> void:
	h.unhurt = false
	var all: int = M._monsters.list.size()
	var long: float = D.land["way_long"]
	var s := 8.0
	var t := 0.0
	var worst := 0
	var pots := 0
	var lowest := 1.0
	var quiet := 0.0
	var longest_quiet := 0.0
	var stuck := 0.0
	var last: Vector2 = h.world
	var mark := 1
	while t < 900.0:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		lowest = minf(lowest, h.life / h.max_life)
		if h.life < h.max_life * 0.3:
			h.life = h.max_life
			pots += 1
		var target = null
		var best := 8.0
		var awake := 0
		for m in M._monsters.list:
			if not is_instance_valid(m) or m.dead or m.held_in or m.state == "sleep":
				continue
			awake += 1
			var d: float = m.world.distance_to(h.world)
			if d < best and M._monsters.sees(h.world, m.world):
				best = d
				target = m
		worst = maxi(worst, awake)
		quiet = 0.0 if target != null else quiet + dt
		longest_quiet = maxf(longest_quiet, quiet)
		var p := _way(s)
		while s < long and p.distance_to(h.world) < 1.6:
			s += 0.4
			p = _way(s)
		if s >= long and p.distance_to(h.world) < 2.0 and target == null:
			break
		var close: bool = target != null and best < 1.7 + float(target.r)
		h.auto_attack = close
		h.auto_whirl = close
		var go: Vector2 = p - h.world
		if target != null and stuck < 2.0:
			go = Vector2.ZERO if close else target.world - h.world
			if close:
				h._turn((target.world - h.world).normalized())
		if go.length() > 0.1:
			var w := go.normalized()
			for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
				var v := w.rotated(a)
				if M.map.fits(h.world.x + v.x * 0.9, h.world.y + v.y * 0.9, 0.3):
					w = v
					break
			_push(w)
		else:
			_push(Vector2.ZERO)
		stuck = stuck + dt if go.length() > 0.1 and h.world.distance_to(last) < 0.02 else maxf(0.0, stuck - dt)
		if stuck > 4.0:
			_is(false, "stuck at %s going for %s" % [h.world, p])
			await M._snap_plain(dir + "/stuck.png")
			stuck = 0.0
			h.world = M._free_near(p)
		last = h.world
		if s > mark * 40.0:
			print("CANYON   %d tiles at %d s, %d still up" % [mark * 40, int(t), M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()])
			mark += 1
	_push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	var up: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()
	_is(t < 900.0, "walked to the hall in %d s; %d of %d fallen; %d awake at once at most; the longest quiet %d s; flasks %d, lowest life %d%%" % [int(t), all - up, all, worst, int(longest_quiet), pots, int(lowest * 100)])


# --- a minute of it ---

## From `s0` along the way for `secs`, his sword going at whoever is near.
func _scene(s0: float, secs: float, fight := 0.5) -> void:
	h.world = M._free_near(_way(s0))
	h.home = h.world
	D._stream(true)
	var tw = M.create_tween()
	M._curtain.color.a = 1.0
	tw.tween_property(M._curtain, "color:a", 0.0, 0.3)
	var s := s0 + 1.0
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		t += M.get_process_delta_time()
		if t > secs - 0.25:
			M._curtain.color.a = minf(1.0, (t - secs + 0.25) / 0.25)
		var target = null
		var best := 3.4
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not m.held_in and m.world.distance_to(h.world) < best:
				best = m.world.distance_to(h.world)
				target = m
		var p := _way(s)
		while p.distance_to(h.world) < 2.6 and s < float(D.land["way_long"]):
			s += 0.4
			p = _way(s)
		var close: bool = target != null and best < 1.9 + float(target.r)
		h.auto_attack = close
		h.auto_whirl = close and fmod(t, 3.0) < 1.6
		if close and fmod(t, 2.0) < 2.0 * fight:
			h._turn((target.world - h.world).normalized())
			_push(Vector2.ZERO)
		else:
			_push(p - h.world)
	h.auto_attack = false
	h.auto_whirl = false
	_push(Vector2.ZERO)


func _film() -> void:
	h.unhurt = true
	M.loot.msgs.clear()
	M._hud.floor_card_for("canyon") if M._hud.has_method("floor_card_for") else null
	await _scene(1.0, 12.0, 0.25)
	await _scene(68.0, 8.0, 0.6)
	D.gone = 0.45
	D.trickle = 0.25
	await _scene(140.0, 8.0, 0.4)
	D._gust = 3.0
	D.trickle = 0.6
	await _scene(268.0, 7.0, 0.5)
	await _scene(311.0, 7.0, 0.5)
	# (into the hall, those of the door left behind: it is the canyon's own minute)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(_way(318.0)) < 22.0:
			m.held_in = true
			m.visible = false
			m.world = _way(1.0)
	D.trickle = 0.9
	M._curtain.color.a = 1.0
	h.world = M._free_near(_way(314.0))
	D._stream(true)
	var tw = M.create_tween()
	tw.tween_property(M._curtain, "color:a", 0.0, 0.3)
	var t := 0.0
	while t < 16.5:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		t += M.get_process_delta_time()
		var go: Vector2 = _by_hall(-1.0, 0.6) - h.world
		_push(go if go.length() > 0.4 else Vector2.ZERO)
	_push(Vector2.ZERO)


# --- what it costs ---

## How many of the screen's dots a shape (its points in the world's picture) covers.
func _dots(poly: PackedVector2Array, view: Rect2) -> float:
	var sc := PackedVector2Array([view.position, view.position + Vector2(view.size.x, 0), view.end, view.position + Vector2(0, view.size.y)])
	var sum := 0.0
	for q in Geometry2D.intersect_polygons(poly, sc):
		var a := 0.0
		for i in q.size():
			a += q[i].cross(q[(i + 1) % q.size()])
		sum += absf(a) / 2.0
	return sum


func _cost() -> void:
	h.unhurt = true
	D.held = true
	await M._wait(1.0)
	for spot in [["narrow", 34.0], ["bottle", 78.0], ["long room", 283.0], ["hall", 0.0]]:
		await _at(_way(spot[1]) if spot[1] > 0.0 else _by_hall(-1.7, -0.5), 1.4)
		var size: Vector2 = M.get_viewport().get_visible_rect().size
		var view := Rect2(h._cam.get_screen_center_position() - size / 2.0, size)
		var whole := size.x * size.y
		var shafts := 0.0
		var n := 0
		for b in D.beams:
			if b.has("node") and b["node"].visible:
				var moved := PackedVector2Array()
				for q in b["node"].polygon:
					moved.append(q + b["node"].position)
				var c := _dots(moved, view)
				shafts += c
				n += 1 if c > 0.0 else 0
		print("CANYON DOTS %s: the screen %d; the rock 100%% once; %d shafts %d%%; the rain or spray, when there is any, 100%%" % [spot[0], int(whole), n, int(100.0 * shafts / whole)])
		for r in [["whole", false, 0.0], ["whole, in the rain", false, 1.0], ["plain", true, 0.0]]:
			D.set_plain(r[1])
			D.dark = r[2]
			var times: Array = []
			var draws := 0.0
			var was := Time.get_ticks_usec()
			for i in 45:
				await M.get_tree().process_frame
				var now := Time.get_ticks_usec()
				if i >= 10:
					times.append((now - was) / 1000.0)
					draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
				was = now
			times.sort()
			if r[1]:
				await M._snap_plain(dir + "/plain_%s.png" % str(spot[0]).replace(" ", "_"))
			print("CANYON COST %s, %s: %d draw calls, a frame %.1f ms (the script's %.1f), pictures held %d MB, %d blocks" % [spot[0], r[0], int(draws / times.size()), times[times.size() / 2], Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0, int(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0), D._blocks.size()])
		D.set_plain(false)
		D.dark = 0.0
