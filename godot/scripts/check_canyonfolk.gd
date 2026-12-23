## THE SLOT CANYON'S OWN, their checks and pictures (`--only=canyonfolk --desert=1 --place=canyon --shots=<dir> --phone=1266x585 --touch=1`), by
## `--folk=`:
##   rules  (or none given) the names; then each kind by itself, in numbers (`--folkof=canyon_bat,...`: only those)
##   moves  each as the canyon itself holds it, waking and at him, he only standing or walking (with --write-movie, the film of their moves)
##   film   the same, he fighting back, and then all of them at once
extends "res://scripts/check_dunefolk.gd"

const FOUR := ["canyon_bat", "canyon_vulture", "canyon_snake", "canyon_golem"]
var D


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("CANYONFOLK %s %s" % ["OK" if ok else "WRONG", what])


func _clear() -> void:
	super()
	D._mine = {}


## A pack of `n` round him, awake; each lot a pack of its own.
var _lot := 950
func _put(kind: String, n: int, far: float, from := 0.0, spread := TAU) -> Array:
	_lot += 1
	var out: Array = []
	for i in n:
		var at: Vector2 = M._free_near(h.world + Vector2.from_angle(from + spread * (float(i) + 0.5) / n) * (far + (i % 3) * 0.5))
		var m = S.call_up(kind, at, _lot, h.world - at)
		if m != null:
			out.append(m)
	return out


## The place on the canyon's way nearest `p`, `back` tiles before it as one comes; and the way on from there.
func _before(p: Vector2, back: float) -> Array:
	var W: Array = D.land["way"]
	var at := 0
	for i in W.size():
		if Vector2(W[i][0], W[i][1]).distance_squared_to(p) < Vector2(W[at][0], W[at][1]).distance_squared_to(p):
			at = i
	var l := 0.0
	while at > 1 and l < back:
		l += Vector2(W[at][0], W[at][1]).distance_to(Vector2(W[at - 1][0], W[at - 1][1]))
		at -= 1
	return [Vector2(W[at][0], W[at][1]), at]


func _stand_at(p: Vector2) -> void:
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	h.world = M._free_near(p)
	h.home = h.world
	_here = h.world
	D._stream(true)
	await M._wait(0.3)


## Walk on along the way for `secs`, or till `ok`.
func _on(secs: float, ok := func(): return false) -> void:
	var W: Array = D.land["way"]
	var at: int = _before(h.world, 0.0)[1]
	var t := 0.0
	while t < secs and not ok.call():
		while at < W.size() - 1 and Vector2(W[at][0], W[at][1]).distance_to(h.world) < 1.2:
			at += 1
		var d: Vector2 = Vector2(W[at][0], W[at][1]) - h.world
		_go(Iso.to_screen(d.x, d.y).normalized())
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
	_go(Vector2.ZERO)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	D = M.get("desert")
	S = M._monsters
	if D == null or S == null or not Folk.ON:
		print("CANYONFOLK WRONG: the switch is off, or this is not the canyon (--desert=1 --place=canyon)")
		return
	match str(M._arg("folk")):
		"moves": await _film_of(false)
		"film": await _film_of(true)
		_: await _rules()
	print("CANYONFOLK DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


func _fight(dt: float, bold := true) -> void:
	for p in S.perils.list:
		if str(p.get("a1", "")) == "canyon:row" and float(p["t"]) < float(p["hit"]) and float(p["t"]) > 0.9 and Folk.IN_CANYON.size() > 0:
			var f := Vector2(p["fx"], p["fy"])
			var s: float = (h.world - Vector2(p["x"], p["y"])).dot(f)
			if absf(s) < float(p["b"]) + 0.4:
				var way := f * (1.0 if s >= 0.0 else -1.0)
				_go(Iso.to_screen(way.x, way.y).normalized())
				h.auto_attack = false
				return
	super._fight(dt, bold)


# --- the rules ---

func _rules() -> void:
	var n := {}
	for m in S.list:
		n[m.kind] = int(n.get(m.kind, 0)) + 1
	_is(Folk.IN_CANYON.keys().all(func(k): return not n.has(k)) and FOUR.all(func(k): return n.has(k)), "the packs are the canyon's own and the dunes' three: %s" % str(n))
	_is(Folk.dress({"kind": "bat"}, "res://assets/floor3v4/monsters.json", {})["kind"] == "bat", "the first floors' bats are the first floors'")
	var of: Array = Array(str(M._arg("folkof")).split(",", false)) if M._arg("folkof") != "" else FOUR
	if of.has("canyon_golem"):
		await _the_wall()
	_clear()
	await _stand_at(_before(Vector2(D.land["waits"]["4"]["x"], D.land["waits"]["4"]["y"]), 0.0)[0])
	for kind in of:
		await call({"canyon_bat": "_bats", "canyon_vulture": "_vultures", "canyon_snake": "_snakes", "canyon_golem": "_golem"}[kind])
		_clear()
		await M._wait(0.2)
		_go(Vector2.ZERO)
		h.world = M._free_near(_here)


var _look := ""
## `secs` of it, `each` called every frame with the time gone.
func _run(secs: float, each: Callable) -> int:
	h.unhurt = false
	h.max_life = 1e7
	h.life = 1e7
	var hits := 0
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		# (gear he walks over has his life reckoned afresh: that is no blow)
		if h.max_life >= 1e7 and h.life < 1e7 - 0.5:
			hits += 1
		h.max_life = 1e7
		h.life = 1e7
		each.call(t)
		# (a picture of it now and then: every so often, and at the moments `_look` asks for)
		if _look != "":
			var name := _look
			_look = ""
			await M._snap(dir + "/" + name + ".png")
	return hits


func _all_fall(all: Array, wait: float) -> void:
	var kind: String = all[0].kind
	for m in all:
		if is_instance_valid(m) and not m.dead:
			if m.kind == "canyon_snake":
				# (caught out of its crack)
				m.h2.start_act(m, m.h2.acts(), 0, h)
				m.h2.act["t"] = 1.2
			m._take(1e7, "phys", false, false, [], false, false)
	await M._wait(0.3)
	_is(all.all(func(m): return not is_instance_valid(m) or m.dead), "%s: all fall" % kind)
	await M._wait(wait)
	_is(all.all(func(m): return not is_instance_valid(m) or m.is_queued_for_deletion()), "%s: the sand has them" % kind)


func _acting_now(all: Array, till: float) -> int:
	return all.filter(func(m): return is_instance_valid(m) and m.state == "act" and m.h2.act != null and float(m.h2.act["t"]) < till).size()


func _bats() -> void:
	var all := _put("canyon_bat", 11, 3.5)
	var got := {"most": 0, "gobs": 0, "seen": {}, "grit": 0, "near": 0.0, "n": 0, "gap": 0.0, "moved": 0.0, "was": {}}
	var hits := await _run(14.0, func(t):
		got["most"] = maxi(got["most"], _acting_now(all, 0.4))
		for p in S.perils.list:
			if str(p.get("a1", "")) == "canyon:gob" and not got["seen"].has(p["d"]):
				got["seen"][p["d"]] = true
		if M.get_tree().root.get_node_or_null("CanyonGrit") != null:
			got["grit"] += 1
			if got["grit"] == 6:
				_look = "bats_grit"
		elif int(t * 30.0) == 200:
			_look = "bats"
		if t > 3.0:
			var left := all.duplicate()
			for m in all:
				var best := 99.0
				for o in all:
					if o != m:
						best = minf(best, o.world.distance_to(m.world))
				got["gap"] += best
				got["n"] += 1
				if got["was"].has(m):
					got["moved"] += m.world.distance_to(got["was"][m])
				got["was"][m] = m.world)
	_is(got["seen"].size() > 8, "canyon_bat: 11 of them, %d gobs in 14 s, %d blows landed on him standing, two spitting at once at most (%d)" % [got["seen"].size(), hits, got["most"]])
	_is(got["most"] <= 2, "two bats spit at once at most")
	_is(got["gap"] / got["n"] < 1.1, "one ribbon: each bat %.2f tiles from the next on the whole, going %.1f tiles a second" % [got["gap"] / got["n"], got["moved"] / 11.0 / 11.0])
	_is(got["grit"] > 0, "grit over the screen when one bursts on him")
	await _all_fall(all, 4.2)


func _vultures() -> void:
	var all := _put("canyon_vulture", 2, 3.0)
	var got := {"dives": [], "on": {}, "ways": [], "ring": 0.0, "n": 0}
	var hits := await _run(16.0, func(t):
		for m in all:
			if m.state == "act":
				if not got["on"].has(m):
					got["on"][m] = true
					got["dives"].append([t, m.get_instance_id(), (h.world - m.world).angle()])
			else:
				got["on"].erase(m)
		if int(t * 30.0) == 100:
			_look = "vultures"
		if got["dives"].size() == 2 and not got.has("pic") and t - float(got["dives"][1][0]) > 0.05:
			got["pic"] = true
			_look = "vultures_cross"
		if got["on"].is_empty() and t > 3.0:
			got["ring"] += absf(wrapf((all[0].world - h.world).angle() - (all[1].world - h.world).angle(), -PI, PI))
			got["n"] += 1)
	var pairs := 0
	var after := []
	var cross := []
	var L: Array = got["dives"]
	for i in range(1, L.size()):
		if L[i][1] != L[i - 1][1] and float(L[i][0]) - float(L[i - 1][0]) < 1.0:
			pairs += 1
			after.append(snappedf(float(L[i][0]) - float(L[i - 1][0]), 0.01))
			cross.append(roundi(rad_to_deg(absf(wrapf(float(L[i][2]) - float(L[i - 1][2]), -PI, PI)))))
	_is(pairs >= 2 and pairs * 2 >= L.size() - 1, "canyon_vulture: two of them, %d dives in 16 s, %d in pairs, the second %s s after the first, from %s degrees round, %d blows landed on him standing" % [L.size(), pairs, str(after), str(cross), hits])
	_is(cross.all(func(c): return c > 90), "the second always from the other side")
	_is(got["ring"] / maxi(1, got["n"]) > 2.0, "they circle across the ring from each other (%.0f degrees apart on the whole)" % rad_to_deg(got["ring"] / maxi(1, got["n"])))
	await _all_fall(all, 5.0)


func _snakes() -> void:
	var all := _put("canyon_snake", 7, 2.2)
	var got := {"most": 0, "n": 0, "on": {}, "in": false, "cut": 0, "out": 0}
	var hits := await _run(14.0, func(t):
		_go([Vector2.RIGHT, Vector2.LEFT][int(t / 1.5) % 2] if t > 6.0 else Vector2.ZERO)
		got["most"] = maxi(got["most"], _acting_now(all, 0.95))
		if got["n"] == 3 and not got.has("pic") and all.any(func(m): return m.state == "act" and m.h2._frame() > 26.0):
			got["pic"] = true
			_look = "snakes"
		for m in all:
			if m.state == "act":
				if not got["on"].has(m):
					got["on"][m] = true
					got["n"] += 1
			else:
				got["on"].erase(m)
			var was: float = m.life
			m.hurt(1.0)
			if m.h2.inside(m):
				got["in"] = got["in"] or m.life < was
			else:
				got["out"] += 1
				got["cut"] += 1 if m.life < was else 0
			m.life = m.max_life)
	_go(Vector2.ZERO)
	_is(got["n"] > 6, "canyon_snake: 7 of them, %d strikes in 14 s, %d blows landed, %d at once at most" % [got["n"], hits, got["most"]])
	_is(got["most"] <= 2, "two snakes strike at once at most")
	_is(not got["in"], "a snake in its crack cannot be struck")
	_is(got["cut"] > 0 and got["cut"] == got["out"], "a snake out of it can (%d of %d frames)" % [got["cut"], got["out"]])
	# (he goes away: another crack opens by him)
	var at: Vector2 = h.world
	h.world = M._free_near(Vector2(D.land["way"][int(_before(h.world, 0.0)[1]) + 9][0], D.land["way"][int(_before(h.world, 0.0)[1]) + 9][1]))
	await _run(5.0, func(_t): pass)
	var by := all.filter(func(m): return m.world.distance_to(h.world) < 2.9).size()
	_is(by >= 3, "he goes %.0f tiles on: cracks open by him there (%d of 7 in 5 s)" % [at.distance_to(h.world), by])
	await _all_fall(all, 5.2)


func _golem() -> void:
	for stays in [true, false]:
		h.world = M._free_near(_here)
		h.unhurt = false
		var g: Array = _put("canyon_golem", 1, 2.4)
		var others: Array = _put("dune_raider", 2, 2.2) if stays else []
		for o in others:
			o.held_in = true
		var got := {"row": null, "hit": false, "life": [], "under": 0}
		var hits := await _run(6.5, func(_t):
			for p in S.perils.list:
				if str(p.get("a1", "")) == "canyon:row" and got["row"] == null:
					got["row"] = p
					for i in others.size():
						# (two of his own put under the row)
						others[i].world = M._free_near(Vector2(p["x"], p["y"]) + Vector2(p["fy"], -float(p["fx"])) * (0.9 if i == 0 else -0.9))
						others[i].held_in = false
						others[i].frozen_t = 9.0
						got["life"].append(others[i].life)
			if got["row"] != null and stays:
				for k in [["golem_mark", 1.2], ["golem_strikes", 1.56], ["golem_row", 1.93], ["row_lies", 2.6], ["row_goes", 4.1]]:
					if float(got["row"]["t"]) >= float(k[1]) and not got.has(k[0]):
						got[k[0]] = true
						_look = k[0]
			if got["row"] != null and int(got["row"]["done"]) == 0:
				var p: Dictionary = got["row"]
				var f := Vector2(p["fx"], p["fy"])
				if stays:
					h.world = Vector2(p["x"], p["y"])
				elif absf((h.world - Vector2(p["x"], p["y"])).dot(f)) < float(p["b"]) + 0.5:
					_go(Iso.to_screen(f.x, f.y).normalized())
				else:
					_go(Vector2.ZERO))
		_go(Vector2.ZERO)
		if got["row"] == null:
			_is(false, "the golem strikes both walls")
			continue
		var p: Dictionary = got["row"]
		if stays:
			_is(int(p["done"]) == 1, "canyon_golem: the row %.1f tiles from wall to wall, falling %.2f s after its mark" % [float(p["a"]) * 2.0, float(p["hit"])])
			var hurt := 0
			for i in others.size():
				if not is_instance_valid(others[i]) or others[i].dead or others[i].life < float(got["life"][i]):
					hurt += 1
			_is(hurt == 2, "his own under it are struck too (%d of 2)" % hurt)
		else:
			_is(int(p["done"]) == 1 and hits == 0, "and walking he is out from under it (%.1f tiles from its middle, struck %d times)" % [absf((h.world - Vector2(p["x"], p["y"])).dot(Vector2(p["fx"], p["fy"]))), hits])
			await M._snap(dir + "/golem_after.png")
		_clear()
		await M._wait(0.2)


## THE CANYON'S OWN GOLEM IN HIS WALL: a bulge till he is near; off it; his shape left there.
func _the_wall() -> void:
	var g = null
	for m in S.list:
		if m.kind == "canyon_golem":
			g = m
	var b := _before(g.world, 11.0)
	await _stand_at(b[0])
	h.unhurt = true
	await M._snap(dir + "/wall_far.png")
	_is(g.held_in and g.visible == g.seen and float(g.h2.a1["peel"]) < 0.0, "the golem waits in the wall, %.0f tiles off" % g.world.distance_to(h.world))
	await _on(12.0, func(): return float(g.h2.a1["peel"]) >= 0.0)
	_is(float(g.h2.a1["peel"]) >= 0.0, "he comes off it at %.1f tiles" % g.world.distance_to(h.world))
	await M._snap(dir + "/wall_0.png")
	for i in 4:
		await M._wait(0.42)
		await M._snap(dir + "/wall_%d.png" % (i + 1))
	var H = g.h2.a1.get("hole")
	await M._wait(1.0)
	_is(H != null and is_instance_valid(H) and H._open >= 0.0 and H._hole.visible and not H._bulge.visible, "his shape is left in the rock")
	if H != null and is_instance_valid(H):
		# (every dot of it that is not the wall's own as it was: was that dot wall, or floor?)
		var im: Image = H._hole.texture.get_image()
		var was: Image = Image.create(im.get_width(), im.get_height(), false, Image.FORMAT_RGBA8)
		var o := Vector2i(H._hole.position)
		var size := int(D.land["block"])
		for by in range(floori(float(o.y) / size), floori(float(o.y + im.get_height()) / size) + 1):
			for bx in range(floori(float(o.x) / size), floori(float(o.x + im.get_width()) / size) + 1):
				var path := "%sg_%d_%d.png" % [D.DIR, bx, by]
				if ResourceLoader.exists(path):
					var g0: Image = (load(path) as Texture2D).get_image()
					g0.convert(Image.FORMAT_RGBA8)
					was.blit_rect(g0, Rect2i(0, 0, size, size), Vector2i(bx, by) * size - o)
		var on_floor := 0
		var on_wall := 0
		for y in im.get_height():
			for x in im.get_width():
				if im.get_pixel(x, y) != was.get_pixel(x, y):
					if roundi(was.get_pixel(x, y).r8 / 20.0) >= 8:
						on_floor += 1
					else:
						on_wall += 1
		_is(on_floor == 0 and on_wall > 4000, "the hole is in the wall: %d dots of it changed, %d of them floor" % [on_wall, on_floor])
	_is(not g.held_in and g.state != "sleep", "and he is awake and clear of it")
	# (its picture: the hole, he come away from it, nobody else)
	for m in S.list.duplicate():
		if is_instance_valid(m) and m != g and m.world.distance_to(h.world) < 16.0:
			S.take_off(m)
	if H != null and is_instance_valid(H):
		h.world = M._free_near(H.before(20.0) + Vector2(-1.0, 1.0) * 2.4)
		g.world = M._free_near(H.before(20.0) + Vector2(-1.0, 1.0) * 5.4)
	await M._wait(2.0)
	await M._snap(dir + "/hole.png")
	# WHERE THERE IS NO WALL FOR HIM he is not dealt: one held where there is no rock at all
	var none = _put("canyon_golem", 1, 3.0)[0]
	none.held_in = true
	none.h2.a1["laid"] = false
	none.world = Vector2(-300.0, 300.0)
	none.h2.shown(none)
	for i in 90:
		await M.get_tree().process_frame
		if not is_instance_valid(none) or not S.list.has(none):
			break
		none.h2.shown(none)
	_is(not is_instance_valid(none) or not S.list.has(none), "no wall that will do: he is not dealt")
	h.unhurt = false


# --- the films ---

## One of the canyon's own packs with `kind` in it, and he before it.
func _come_to(id: String, back: float) -> Array:
	var w: Dictionary = D.land["waits"][id]
	var at := _before(Vector2(w["x"], w["y"]), back)
	await _stand_at(at[0])
	return S.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.pack_id == int(id))


func _film_of(fights: bool) -> void:
	h.max_life = 4000.0
	h.life = 4000.0
	# (the golem's pack is whichever the laying has him in)
	var his := "25"
	for m in S.list:
		if m.kind == "canyon_golem":
			his = str(m.pack_id)
	# (only those the film is of: the canyon's other packs sent away before they come and join in)
	for m in S.list.duplicate():
		if is_instance_valid(m) and not m.pack_id in [1, 7, 23, int(his)]:
			S.take_off(m)
	var W := [["1", 6.5, 9.0], ["7", 9.0, 10.5], ["23", 6.0, 10.0], [his, 10.0, 12.0]]
	for k in W:
		var all: Array = await _come_to(k[0], k[1])
		# (the vultures and the golem by themselves the first time: their raiders sent away)
		for m in all.duplicate():
			if not m.kind.begins_with("canyon_"):
				S.take_off(m)
				all.erase(m)
		# (and eight snakes of the pack's fourteen)
		if k[0] == "23" and all.size() > 8:
			while all.size() > 8:
				var m = all.pop_back()
				D._packs[23]["all"].erase(m)
				S.take_off(m)
		if D._mine.has(int(k[0])):
			D._mine[int(k[0])]["all"] = all
		if fights:
			_soften()
		await _on(4.0, func(): return all.any(func(m): return is_instance_valid(m) and not m.held_in) or all.any(func(m): return is_instance_valid(m) and m.pop < 80.0 and m.kind == "canyon_bat") or all.any(func(m): return m.kind == "canyon_golem" and float(m.h2.a1["peel"]) >= 0.0))
		_here = h.world
		var t := 0.0
		while t < float(k[2]) and (not fights or all.any(func(m): return is_instance_valid(m) and not m.dead)):
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			t += dt
			if fights and t > float(k[2]) * 0.4:
				_fight(dt)
			elif k[0] == "23" and t > 4.0:
				_go(Vector2.RIGHT.rotated(t * 0.9) * 0.7)
			h.life = 4000.0
		_go(Vector2.ZERO)
		h.auto_attack = false
		h.auto_whirl = false
		if fights:
			for m in all:
				if is_instance_valid(m) and not m.dead:
					m.life = minf(m.life, 5.0)
					m._take(9.0, "phys", false, false, [], false, false)
			await M._wait(0.6 if k[0] != his else 3.0)
		else:
			for m in all:
				if is_instance_valid(m):
					S.take_off(m)
	if not fights:
		return
	# ALL OF THEM, where the canyon opens
	var c := Vector2(D.land["waits"]["22"]["x"], D.land["waits"]["22"]["y"])
	_clear()
	await _stand_at(_before(c, 0.0)[0])
	for k in [["canyon_golem", 1, 5.0], ["dune_raider", 3, 5.0], ["dune_archer", 2, 7.0], ["canyon_bat", 5, 6.0], ["canyon_vulture", 2, 4.0]]:
		_put(k[0], k[1], k[2])
	_soften()
	var t := 0.0
	while t < 15.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		_fight(dt)
		h.life = 4000.0
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	await M._wait(0.4)
