## THE RINGS OF BARRELS AND TURRETS (range_rings.gd): `--only=rangerings --part=<...> --shots=<dir>`.
##   film     about 25 seconds of a fight (--write-movie): the Cannoneer's barrel in a pack, three barrels, the Tinkerer with one, two and three turrets
##   looks    pictures: a barrel at half time, three turrets, with 20 and with 40 enemies about (--floor=)
##   blast    a barrel plain, with Double Filled, with Vast: eight enemies whose bodies end just within the ring are hurt, eight just without it are not
##   fuse     the spark closes the round as the barrel goes off, 3 seconds and 1.5; one set off by another; one set off by his Big One
##   reach    how far a turret shoots against its ring: bombs, bolts, flames; one on a tower of two; nothing on the Golem
##   shapes   one, two, three turrets, crossing, apart, one gone: each its whole circle, no dot twice
##   stills   three turrets whose circles all cross, at some open spots of the level
##   ground   (--floor=) by a wall, by a drop, on a stair: no dot where nobody can stand or it cannot see to; pictures of each
##   leave    away from the level, fallen, with them standing (SAVE AND EXIT: --part=exit)
##   cost     what a frame costs with three of them and forty enemies: with the rings and without
extends "res://scripts/check_nova.gd"

var K
var place := "floor1"
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	if str(M._arg("floor")) != "":
		place = "floor" + str(M._arg("floor"))
	await call("_" + str(M._arg("part")))
	print("RINGS DONE: %d checks, wrong %s" % [n, str(bad)])


## `c` in the place, at its most open spot.
func _as(c: String, talents := []) -> void:
	var Save := preload("res://scripts/save.gd")
	const Six := preload("res://scripts/heroes/six.gd")
	Save.restore_run(M, M.trial_run(Six.OF[c]["body"][4] if Six.OF.has(c) else c, int(place.trim_prefix("floor"))))
	M.set_class(c, false)
	if Six.OF.has(c):
		M.loot.gear["mainhand"] = M.loot._starters[c].duplicate(true)
	M.loot.derive()
	h.loadout.set_level(20, true)
	await M.go_to(place, "start")
	await _wait(0.3)
	h.practice = false
	h.talents = talents.duplicate()
	h.talents_changed()
	h.swap()
	for i in 3:
		h.loadout.front[i] = [null, null]
		h.loadout.behind[i] = [null, null]
	h.loadout.refresh()
	for t in M.find_children("*", "", true, false):
		if t.get_script() == preload("res://scripts/traps.gd"):
			t.set_process(false)
	if M.sight != null:
		M.sight.see_all()
	K = h.kit
	for m in M._monsters.list:
		if kind == "" and is_instance_valid(m) and not m.boss and not m.elite and M._monsters._plain.has(m.kind) and not bool(m.def.get("ranged", false)):
			kind = m.kind
	if place == "floor1" or kind == "":
		kind = "skeleton"
	home = _open_place()
	await _round(0, 1.0)
	h.face = Vector2(1, 0)


## `k` of them coming at him from all round, `far` tiles off.
func _come(k: int, far: float, life := 60.0, from := Vector2.ZERO) -> Array:
	var out: Array = []
	for i in k:
		# (from all round, or, `from`, as a pack out of one side)
		var off := Vector2.from_angle(TAU * i / k + 0.3) * (far + 0.8 * (i % 3)) if from == Vector2.ZERO else from * (far + 0.7 * floorf(i / 4.0)) + from.orthogonal() * (i % 4 - 1.5) * 0.8
		var p: Vector2 = M._free_near(h.world + off)
		var m = M._monsters.call_up(kind, p, 900 + i, (h.world - p).normalized())
		m.xp = 0
		m.max_life = life
		m.life = life
		m.seen = true
		out.append(m)
	return out


func _barrel(off: Vector2) -> void:
	K.charges[1] = maxi(1, K.charges[1])
	h.mana = 1e6
	K._use_skill(1, h.world + off)


func _turret(off: Vector2) -> void:
	h.mana = 1e6
	K.swing_t = 0.0
	K.attack = {}
	K.windup = {}
	K._deliver(0, h.world, h.world + off, 1.0, true)


func _walk(way: Vector2, secs: float) -> void:
	h.auto_dir = way
	await _wait(secs)
	h.auto_dir = Vector2.ZERO


func _taps(secs: float) -> void:
	var t := 0.0
	while t < secs:
		h.auto_attack = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _roll(way: Vector2) -> void:
	K.charges[2] = 1
	K.cd[2] = 0.0
	h.auto_lunge = h.world + way * 3.0


func _cut(what: String) -> void:
	print("RINGS CUT %s %d" % [what, Engine.get_process_frames()])


func _film() -> void:
	await _as("cannoneer", ["cnfour"])
	home += Vector2(-1.5, 0.0)
	await _round(0, 1.0)
	_cut("in")
	# one barrel in the way of a pack
	_come(8, 5.5, 45.0, Vector2(1, 0))
	_barrel(Vector2(2.4, 0.0))
	await _wait(0.9)
	await _walk(Vector2(-1, 0), 0.8)
	await _taps(1.7)
	await _wait(0.9)
	# three
	_come(40, 5.0, 160.0, Vector2(1, 0))
	await _wait(0.8)
	for k in 3:
		_barrel(Vector2([2.8, 1.9, 1.9][k], [0.0, 1.9, -1.9][k]))
		await _wait(0.8)
	await _taps(1.2)
	await _wait(3.6)
	_cut("out")
	await _as("tinkerer")
	_cut("in")
	_come(6, 9.0, 60.0)
	_turret(Vector2(2.2, 0.0))
	await _wait(3.2)
	_come(6, 9.0, 60.0)
	_turret(Vector2(-3.0, 2.0))
	await _wait(1.0)
	_roll(Vector2(-0.7, 0.7))
	await _wait(2.4)
	_come(8, 9.0, 60.0)
	_turret(Vector2(1.0, -3.6))
	await _wait(1.2)
	_roll(Vector2(0.7, -0.7))
	await _wait(3.6)
	_cut("out")


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _many() -> Array:
	return [int(M._arg("many"))] if str(M._arg("many")) != "" else [0, 20, 40]


func _looks() -> void:
	for many in _many():
		await _as("cannoneer")
		_come(many, 2.0 if many > 10 else 4.0, 1e6)
		await _wait(0.6)
		_barrel(Vector2(0.3, 0.0))
		while K.kegs.is_empty():
			await M.get_tree().process_frame
		for q in [[1.5, "half"], [0.45, "late"]]:
			while not K.kegs.is_empty() and float(K.kegs[0]["t"]) > float(q[0]):
				await M.get_tree().process_frame
			await _snap("barrel_%s_%s_%d" % [place, q[1], many])
	for many in _many():
		await _as("tinkerer")
		_come(many, 4.0, 1e6)
		for o in [Vector2(2.2, 0.0), Vector2(-1.5, 2.6), Vector2(-1.8, -2.8)]:
			_turret(o)
			await _wait(0.9)
		await _wait(1.2)
		await _snap("turrets_%s_%d" % [place, many])


const RangeRings := preload("res://scripts/range_rings.gd")


## Eight round `at`, each body's edge `off` tiles past `r` (less than nothing: within).
func _eight(at: Vector2, r: float, off: float) -> Array:
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list.clear()
	var out: Array = []
	for i in 8:
		var m = _stand(at + Vector2.RIGHT, 1e7)
		m.world = at + Vector2.from_angle(TAU * i / 8.0) * (r + m.r + off)
		out.append(m)
	return out


func _stand(p: Vector2, life: float):
	var m = M._monsters.call_up(kind, p, 900, Vector2(1, 0))
	m.xp = 0
	m.max_life = life
	m.life = life
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	m.seen = true
	return m


func _nodes(what: String) -> Array:
	var rr = K.look.rings if what == "keg" else K.look.reach_rings
	return rr._of.keys() if what == "keg" else rr._turrets.values()


## The places on the floor of ring `r`'s own line, read back from what is drawn (flat floor).
func _dots(r) -> Array:
	var out: Array = []
	if r.mesh == null:
		return out
	var a: Array = r.mesh.surface_get_arrays(0)
	for i in range(0, a[Mesh.ARRAY_VERTEX].size(), 4):
		if a[Mesh.ARRAY_TEX_UV][i].y == 0.0:
			var v: Vector3 = a[Mesh.ARRAY_VERTEX][i]
			out.append(RangeRings.Iso.to_world(Vector2(v.x + 1.0, v.y + 1.0)))
	return out


func _far_of(dots: Array, c: Vector2) -> Array:
	var ds: Array = dots.map(func(p): return p.distance_to(c))
	return [ds.min(), ds.max()] if not ds.is_empty() else [0.0, 0.0]


func _blast() -> void:
	for q in [["plain", [], []], ["Double Filled", ["cnbigger"], []], ["Vast", [], ["vast"]], ["both", ["cnbigger"], ["vast"]]]:
		await _as("cannoneer", q[1])
		_words(q[2])
		var told: Array = []
		var rad := 0.0
		for off in [-0.1, 0.1]:
			# (he stands away from it: a blow of his own is not to be taken for the blast)
			await _round(0, 1.0)
			K.lay(home + Vector2(0.5, 0.0), 1.0)
			await _wait(0.2)
			var r = _nodes("keg")[0]
			rad = K.keg_r() * float(h.loadout.r(1)["size"])
			var ds := _far_of(_dots(r), home + Vector2(0.5, 0.0))
			if off < 0.0:
				_line(absf(ds[0] - rad) < 0.06 and absf(ds[1] - rad) < 0.06, "%s: blast %.2f, ring drawn from %.2f to %.2f" % [q[0], rad, ds[0], ds[1]])
			var ms := _eight(home + Vector2(0.5, 0.0), rad, off)
			while not K.kegs.is_empty():
				await M.get_tree().process_frame
			told.append(ms.filter(func(m): return m.life < 1e7).size())
		_line(told == [8, 0], "%s: hurt of eight a tenth within %d, a tenth without %d" % [q[0], told[0], told[1]])


func _fuse() -> void:
	for q in [["3 s", []], ["1.5 s", ["cnshort"]]]:
		await _as("cannoneer", q[1])
		_barrel(Vector2(2.4, 0.0))
		while K.look.rings == null or _nodes("keg").is_empty():
			await M.get_tree().process_frame
		var r = _nodes("keg")[0]
		var first: float = r.material.get_shader_parameter("burnt")
		var last := 0.0
		var had: float = r.had
		var leaps := 0.0
		var t := 0.0
		while not K.kegs.is_empty():
			var u: float = r.material.get_shader_parameter("burnt")
			leaps = maxf(leaps, u - last)
			last = u
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		_line(first < 0.03 and (1.0 - last) * had < 0.05 and leaps * had < 0.05 and r.flares >= 0.0, "%s: begins at %.3f with %.2f s left, %.3f s of the round open in the last frame before the blast, no leap (%.3f s at most), then flares; %.2f s seen" % [q[0], first, had, (1.0 - last) * had, leaps * had, t])
	await _as("cannoneer")
	K.lay(home + Vector2(1.0, 0.0), 1.0)
	K.lay(home + Vector2(2.0, 0.0), 1.0)
	K.kegs[0]["t"] = 1.0
	await _wait(0.2)
	var b = _nodes("keg").filter(func(r): return is_same(r.g, K.kegs[1]))[0]
	while K.kegs.size() == 2:
		await M.get_tree().process_frame
	await M.get_tree().process_frame
	_line(float(b.material.get_shader_parameter("flare")) == 1.0, "one set off by another: its ring all lit at once")
	while not K.kegs.is_empty():
		await M.get_tree().process_frame
	await _wait(0.4)
	_line(_nodes("keg").is_empty(), "both gone, no ring left")
	K.lay(home + Vector2(1.0, 0.0), 1.0)
	await _wait(0.4)
	b = _nodes("keg")[0]
	K.kegs[0]["t"] = 0.1
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	_line(float(b.material.get_shader_parameter("flare")) == 1.0, "one set off by his Big One: its ring all lit at once")
	K.lay(home + Vector2(1.0, 0.0), 1.0)
	K.lay(home + Vector2(4.0, 0.0), 1.0)
	await _wait(0.4)
	b = _nodes("keg").filter(func(r): return is_same(r.g, K.kegs[-1]))[0]
	K.shots.append({"x": home.x + 4.0, "y": home.y, "vx": 0.0, "vy": 0.0, "cannon": true, "r": 0.3, "dist": 1.0, "age": 1.0})
	K._goes_on(0.001)
	K.shots.clear()
	await M.get_tree().process_frame
	_line(b.flares >= 0.0, "one shot: flares as it goes off")


func _reach() -> void:
	for q in [["bombs", []], ["bombs", ["contraptions"]], ["energy", ["contraptions"]], ["flames", ["contraptions"]], ["bombs", ["contraptions", "teslafence"]]]:
		await _as("tinkerer", q[1])
		h.picks["contraptions"] = q[0]
		h.talents_changed()
		_turret(Vector2(1.5, 0.0))
		await _wait(1.6)
		var c: Dictionary = K.contraptions[0]
		var at := Vector2(c["x"], c["y"])
		var ds := _far_of(_dots(_nodes("turret")[0]), at)
		var got: Array = []
		var sides := 0
		for off in [0.05, -0.05]:
			var shot := 0
			sides = 0
			for i in 8:
				for o in M._monsters.list:
					if is_instance_valid(o):
						o.queue_free()
				M._monsters.list.clear()
				var m = _stand(home, 1e7)
				m.world = at + Vector2.from_angle(TAU * i / 8.0) * (K.turret_reach(c) + off)
				if not M._monsters.friend_sees(at, m):
					# (a wall between: not one to shoot at)
					continue
				sides += 1
				var before: float = c["shot_age"] if q[0] != "flames" else 0.0
				c["next"] = 0.0
				c["shot_age"] = 5.0
				var licks: int = K.rigs.told["flame"]
				for f in 14:
					await M.get_tree().process_frame
				if float(c["shot_age"]) < 4.0 or K.rigs.told["flame"] > licks:
					shot += 1
			got.append(shot)
		_line(got == [0, sides] and sides >= 6 and absf(ds[0] - K.turret_reach(c)) < 0.06 and absf(ds[1] - K.turret_reach(c)) < 0.06,
			"%s %s: reaches %.2f, ring drawn from %.2f to %.2f; shoots at one a twentieth without on %d of %d sides, within on %d" % [q[0], q[1], K.turret_reach(c), ds[0], ds[1], got[0], sides, got[1]])
	# (a tower: one ring round it, a tile farther for each bolted on)
	await _as("tinkerer", ["totem"])
	for k in 2:
		_turret(Vector2(1.5, 0.0))
		await _wait(1.5)
	var up: Array = K.contraptions.filter(func(c): return float(c["broke"]) < 0.0)
	var low: Dictionary = up.filter(func(c): return K.rigs.grounded(c))[0]
	var td := _far_of(_dots(_nodes("turret")[0]), Vector2(low["x"], low["y"]))
	_line(up.size() == 2 and _nodes("turret").size() == 1 and absf(K.turret_reach(low) - 8.0) < 0.01 and absf(td[0] - 8.0) < 0.06 and absf(td[1] - 8.0) < 0.06, "a tower of %d: %d ring, reach %.2f, drawn from %.2f to %.2f" % [up.size(), _nodes("turret").size(), K.turret_reach(low), td[0], td[1]])
	# (one that rides, as Saddle Guns seats it)
	low["ride"] = {}
	up[1]["ride"] = {}
	K.look._reach()
	_line(_nodes("turret").filter(func(q): return not q.is_queued_for_deletion()).is_empty(), "riding on the Golem: no ring")


## Of the rings of the turrets that stand: [how many, the dots of each, dots of a whole circle that nobody drew, dots drawn twice, dots within another's reach, the farthest from true, tiles]
func _circles() -> Array:
	var rr = K.look.reach_rings
	var all := {}
	var twice := 0
	var each: Array = []
	for id in rr._turrets:
		var cells: Dictionary = rr._turrets[id].cells
		each.append(cells.size())
		for q in cells:
			twice += int(all.has(q))
			all[q] = true
	var missing := 0
	var within := 0
	var off := 0.0
	var up: Array = K.contraptions.filter(func(c): return float(c["broke"]) < 0.0)
	for c in up:
		var at := Vector2(c["x"], c["y"])
		for q in rr._made(at, K.turret_reach(c), {}, false)[2]:
			missing += int(not all.has(q))
		var ds := _dots(rr._turrets[int(c["id"])])
		for p in ds:
			off = maxf(off, absf(p.distance_to(at) - K.turret_reach(c)))
			within += int(up.any(func(o): return o != c and p.distance_to(Vector2(o["x"], o["y"])) < K.turret_reach(o) - 0.12))
	return [each.size(), each, missing, twice, within, off]


func _circle_line(what: String, many: int, cross: bool) -> void:
	var x := _circles()
	_line(x[0] == many and x[2] == 0 and x[3] == 0 and (x[4] > 0) == cross and x[5] < 0.06, "%s: %d circles, dots %s, missing %d, twice %d, across another's ground %d, at most %.2f off" % [what, x[0], x[1], x[2], x[3], x[4], x[5]])


func _shapes() -> void:
	for ammo in ["flames", "bombs"]:
		await _as("tinkerer", ["contraptions"])
		h.picks["contraptions"] = ammo
		h.talents_changed()
		var spots := [Vector2(1.5, 0.0), Vector2(-1.2, 1.2), Vector2(-1.2, -1.6)]
		for k in 3:
			_turret(spots[k])
			await _wait(0.8)
			if k > 0:
				var calm: Array = K.look.reach_rings._turrets.keys().map(func(id): return snappedf(K.look.reach_rings._turrets[id].material.get_shader_parameter("calm"), 0.01))
				_line(calm.count(1.0) == 1 and calm[-1] == 1.0, "%s, one thrown to %d: only the new one's is bright (%s)" % [ammo, k, calm])
			await _wait(0.8)
			_circle_line("%s, %d" % [ammo, k + 1], k + 1, k > 0)
		K._break_contraption(K.contraptions[1])
		await _wait(0.3)
		_circle_line("%s, one gone" % ammo, 2, true)
		await _round(0, 1.0)
		await _wait(0.2)
		_line(K.look.reach_rings._turrets.is_empty(), "all gone: no ring")
		if ammo == "flames":
			_turret(Vector2(3.3, 0.0))
			await _wait(1.2)
			_turret(Vector2(-3.3, 0.0))
			await _wait(1.2)
			_circle_line("apart", 2, false)


func _stills() -> void:
	await _as("tinkerer")
	var was := home
	var spots: Array = [was]
	for r in M.map.rooms:
		var p := Vector2(float(r["x"]) + float(r["w"]) * 0.5, float(r["y"]) + float(r["h"]) * 0.5)
		if int(r["w"]) >= 13 and int(r["h"]) >= 13 and h._clear(p.x, p.y):
			spots.append(p)
	for i in mini(8, spots.size()):
		home = spots[i]
		await _round(0, 1.0)
		await _wait(0.5)
		for o in [Vector2(2.9, 0.6), Vector2(-2.2, 2.4), Vector2(-1.4, -2.8)]:
			_turret(o)
			await _wait(0.9)
		await _wait(1.0)
		await _snap("still_%d" % i)


## The spot of the floor most of a kind: by a wall, by a drop, on a stair.
func _spot(what: String) -> Vector2:
	var m = M.map
	var best := 0
	var out := Vector2.INF
	for r in m.rooms:
		for x in range(0, int(r["w"])):
			for y in range(0, int(r["h"])):
				var p := Vector2(float(r["x"]) + x + 0.5, float(r["y"]) + y + 0.5)
				if not h._clear(p.x, p.y) or not m.fits(p.x, p.y, 0.4):
					continue
				var k := 0
				var on := 0
				for i in 16:
					var q := RangeRings.circle_at(p, 1.6, i / 16.0)
					var fit: bool = m.fits(q.x, q.y, 0.04)
					var sees: bool = M._monsters.sees(p, q)
					if fit and sees:
						on += 1
					if what == "wall" and not m.sight_at(floori(q.x), floori(q.y)) or what == "drop" and not fit and m.sight_at(floori(q.x), floori(q.y)) or what == "stair" and fit and sees and absf(m.lift_at(q.x, q.y) - m.lift_at(p.x, p.y)) > 1.0:
						k += 1
				if k > best and k <= 9 and on >= 7:
					best = k
					out = p
	return out


## (he, out of the way of what is looked at)
func _aside(p: Vector2) -> void:
	for d in [2.6, 2.1, 3.2, 1.6]:
		for a in 16:
			var q: Vector2 = p + Vector2.from_angle(a * TAU / 16.0) * d
			if h._clear(q.x, q.y) and M._monsters.sees(p, q):
				h.world = q
				h._place()
				return


func _ground() -> void:
	for what in ["wall", "drop", "stair"]:
		await _as("cannoneer")
		var p := _spot(what)
		if p == Vector2.INF:
			print("RINGS %s: no %s" % [place, what])
			continue
		home = p
		await _round(0, 1.0)
		_aside(p)
		await _wait(0.8)
		K.lay(p, 1.0)
		await _wait(0.1)
		var r = _nodes("keg")[0]
		var gaps := 0
		for v in r.way:
			gaps += 1 if v == Vector2.INF else 0
		while float(K.kegs[0]["t"]) > 1.5:
			await M.get_tree().process_frame
		await _snap("g_%s_%s_barrel" % [place, what])
		print("RINGS %s %s at %s: %d of 128 parts of the round left out" % [place, what, p, gaps])
		# (the place is another each time it is laid)
		await _as("tinkerer")
		p = _spot(what)
		if p == Vector2.INF:
			continue
		home = p
		await _round(0, 1.0)
		_aside(p)
		await _wait(0.8)
		_turret(p - h.world)
		await _wait(1.8)
		await _snap("g_%s_%s_turret" % [place, what])


func _left() -> int:
	return M.find_children("*", "", true, false).filter(func(q): return q.get_script() == load("res://scripts/range_rings.gd")).size()


func _set_out(c: String) -> void:
	if c == "cannoneer":
		K.lay(h.world + Vector2(1.0, 0.0), 1.0)
		K.lay(h.world + Vector2(-1.0, 0.0), 1.0)
	else:
		_turret(Vector2(1.5, 0.0))
	await _wait(1.0)


func _shown() -> int:
	var rr = K.look.rings if h.cls == "cannoneer" else K.look.reach_rings
	return 0 if rr == null or not is_instance_valid(rr) else rr._of.size() + rr._turrets.size()


func _leave() -> void:
	for c in ["cannoneer", "tinkerer"]:
		await _as(c)
		await _set_out(c)
		var was := _shown()
		await M.go_to("floor2", "start")
		await _wait(0.6)
		_line(was > 0 and _shown() == 0 and _left() <= 1, "%s, on to level 2: %d rings before, %d after, %d layers" % [c, was, _shown(), _left()])
		await _set_out(c)
		was = _shown()
		await M.go_to("town", "start")
		await _wait(0.6)
		_line(was > 0 and _shown() == 0 and _left() <= 1, "%s, home to town: %d rings before, %d after, %d layers" % [c, was, _shown(), _left()])
		await _as(c)
		await _set_out(c)
		was = _shown()
		h.stays_down = false
		h._fall()
		await _wait(1.2)
		var things: int = K.kegs.size() if c == "cannoneer" else K.contraptions.filter(func(q): return float(q["broke"]) < 0.0).size()
		_line(was > 0 and not h.alive and _shown() == things, "%s, fallen: %d rings before, 1.2 s after %d of them stand, %d rings" % [c, was, things, _shown()])
		h.alive = true
		h.life = h.max_life


static var _exits := 0
func _exit() -> void:
	if _exits == 0:
		_exits = 1
		await _as("cannoneer")
		await _set_out("cannoneer")
		var was := _shown()
		M.saving = true
		M.trial = 0
		var went: bool = M.save_and_exit()
		_line(was > 0 and went, "SAVE AND EXIT with %d rings lying" % was)
		var loop = Engine.get_main_loop()
		for i in 900:
			await loop.process_frame
			if not is_instance_valid(M) or not M.is_inside_tree():
				return
		return
	await _wait(1.0)
	_line(_left() == 0, "the start screen: %d layers of rings" % _left())
	# (the start screen of a check does not read what is kept: read here, as CONTINUE has it)
	var Save := preload("res://scripts/save.gd")
	M._title_down()
	Save.restore_run(M, Save.read()["run"])
	M.set_class(str(Save.read()["run"]["cls"]), false)
	await M.go_to(str(Save.read()["run"]["keep"]["place"]), "start")
	await _wait(1.5)
	h = M.hero
	K = h.kit
	_line(h.cls == "cannoneer" and M.place == "floor1" and K.kegs.is_empty() and _shown() == 0, "taken up again: a %s in %s, %d barrels, %d rings" % [h.cls, M.place, K.kegs.size(), _shown()])


func _cost() -> void:
	for c in ["cannoneer", "tinkerer"]:
		await _as(c)
		await _round(0, 1.0)
		_come(40, 3.0, 1e7)
		if c == "cannoneer":
			for o in [Vector2(1.5, 0.0), Vector2(-1.0, 1.4), Vector2(-1.0, -1.4)]:
				K.lay(home + o, 1.0)
		else:
			for o in [Vector2(2.2, 0.0), Vector2(-1.5, 2.6), Vector2(-1.8, -2.8)]:
				_turret(o)
				await _wait(0.6)
		await _wait(0.6)
		var rr = K.look.rings if c == "cannoneer" else K.look.reach_rings
		# (0 without, 1 with, 2 without once more: what two like ones differ by is the machine's own; in no order, lest something else that comes every so many frames falls on one of them)
		var sums := [[], [], []]
		var draws := [0.0, 0.0, 0.0]
		var turns: Array = range(300).map(func(i): return i % 3)
		seed(7)
		turns.shuffle()
		for on: int in turns:
			rr.visible = on == 1
			for q in (K.contraptions if c == "tinkerer" else []):
				q["t"] = 3.0
			for g in (K.kegs if c == "cannoneer" else []):
				g["t"] = 2.0
			await RenderingServer.frame_post_draw
			var t0 := Time.get_ticks_usec()
			await RenderingServer.frame_post_draw
			sums[on].append((Time.get_ticks_usec() - t0) / 1000.0)
			draws[on] = Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
		rr.visible = true
		for s in sums:
			s.sort()
		var t1 := Time.get_ticks_usec()
		for i in 500:
			if c == "cannoneer":
				rr.barrels(0.0, func(_g): return true)
			else:
				K.look._reach()
		var each := (Time.get_ticks_usec() - t1) / 500.0
		var rad: float = K.keg_r() if c == "cannoneer" else K.turret_reach(K.contraptions[0])
		var t2 := Time.get_ticks_usec()
		for i in 10:
			rr._made(home, rad, {}, c == "cannoneer")
		var made := (Time.get_ticks_usec() - t2) / 10000.0
		print("RINGS COST %s, %d rings, %d enemies: a frame (middle one of 100) %.2f ms without, %.2f with, %.2f without again; draw calls %d and %d; the script's part %.3f ms a frame; one ring laid once %.2f ms" % [c, _shown(), M._monsters.list.size(), sums[0][50], sums[1][50], sums[2][50], draws[0], draws[1], each / 1000.0, made])
