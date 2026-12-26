## NOBODY STUCK (`--only=nobodystuck --floors=1,2,3 --shots=<dir>`, headless will do; `--placesanew=0` or `=all`, `--hordes=1`; free_place.gd): on each of the floors
##   LAID     whoever the floor itself has: a body fits where it stands, and it stands on no pocket
##   CALLED   the floor's own kinds called up at chance places, most of them in walls and things: each on free floor, and 4 s later on its way
##   CROWDS   one of the crowd out of every way the floor has (its beds, its mirrors, its rock ...): the same after 5 s
##   BESIDE   the second one beside one that rises again (foe_meldshigh.gd), hard by a wall
##   NET      one put half into a wall, as a leap might leave it: out again within 3 s
## and floor 14's ward beds, all of them; floor 18's mirrors; the strongholds' rifts; the Warden's cells with the floor before them blocked.
extends RefCounted

const FP := preload("res://scripts/free_place.gd")
const FoeHigh := preload("res://scripts/foe_meldshigh.gd")
const WA := preload("res://scripts/act1/warden_anew.gd")
const Gate := preload("res://scripts/act1/warden_gate.gd")
const Hall := preload("res://scripts/act1/warden2_hall.gd")
const Iso := preload("res://scripts/iso.gd")
const FLY := ["bat", "vulture", "moth", "swan"]
## (they hold their posts and never walk, his pick: act3/xbow.gd)
const PLANTED := ["xbow"]

var M
var h
var mgr
var rng := RandomNumberGenerator.new()
var sum := {}
var dir := ""


func _count(what: String, ok: bool, where := "") -> void:
	if not sum.has(what):
		sum[what] = [0, 0, []]
	sum[what][0] += 1
	sum[what][1] += 1 if ok else 0
	if not ok and sum[what][2].size() < 6:
		sum[what][2].append(where)


func run(main, hero, d: String) -> void:
	M = main
	dir = d
	h = hero
	h.unhurt = true
	rng.seed = 5
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	h.walked = 9999.0
	for f in M._arg("floors").split(",", false):
		await M.go_to("floor%s" % f, "down")
		await M._wait(0.6)
		mgr = M._monsters
		await _floor(int(f))
	print("NOBODY done")


func _tell(f: int) -> void:
	for k in sum:
		print("NOBODY floor %d %s: %d of %d%s" % [f, k, sum[k][1], sum[k][0], "" if sum[k][1] == sum[k][0] else "; not: " + "; ".join(sum[k][2])])
	sum = {}


func _hero_at(p: Vector2) -> void:
	h.world = p
	h._place()
	mgr._make_flow()


func _away(o) -> void:
	if is_instance_valid(o):
		mgr.list.erase(o)
		o.queue_free()


## `ones` ([monster, where it was set down]) left alone for `secs`: which are on their way (or at him, or stand and shoot in sight of him).
func _go(ones: Array, secs: float, what: String) -> void:
	var here: Vector2 = h.world
	var gone := {}
	for q in ones:
		gone[q[0]] = 0.0
	var was := {}
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.world = here
		h.life = h.max_life
		for q in ones:
			var o = q[0]
			if is_instance_valid(o) and not o.dead:
				# (at its blow, a cast, a glide of its own: it is about its business)
				if o.state in ["act", "windup"] and mgr.sees(o.world, here):
					gone[o] = 9.0
				if was.has(o):
					gone[o] = float(gone[o]) + (was[o] as Vector2).distance_to(o.world)
				was[o] = o.world
	for q in ones:
		var o = q[0]
		if not is_instance_valid(o) or o.dead:
			continue
		var d: float = o.world.distance_to(here)
		# (one that has him in sight from free floor with a way to him, and stands and shoots or bides its time, stands there because it will)
		var ok: bool = float(gone[o]) > 0.8 or d < 3.2 or FP.good(mgr, o.world, 0.3) and mgr.sees(o.world, here)
		_count(what, ok, "%s set down at %.1f, %.1f, now %.1f, %.1f, went %.2f, he at %.1f, %.1f" % [o.kind, q[1].x, q[1].y, o.world.x, o.world.y, gone[o], here.x, here.y])
		_away(o)


func _floor(f: int) -> void:
	# (`--look=5,20`: those ward beds, one of the crowd out of each, eight pictures: tools/physician_rises_strip.py reads them)
	if f == 14 and M._arg("look") != "":
		await _look()
		return
	# (`--beds=1`: floor 14's ward beds alone)
	if f == 14 and M._arg("beds") == "1":
		for m in mgr.list.duplicate():
			_away(m)
		await _beds()
		_tell(f)
		return
	# LAID
	var places: Array = []
	var shut_in: Array = []
	for m in mgr.list:
		if not is_instance_valid(m) or m.dead:
			continue
		var r: float = minf(0.25, m.r)
		var fits: bool = mgr.map.fits(m.world.x, m.world.y, r)
		var own: Dictionary = m.h2.a1 if m.h2 != null and "a1" in m.h2 and m.h2.a1 is Dictionary else {}
		# (a boss, one that flies, one that hides behind a wall or under a lip till he comes: their own places)
		if m.boss or m.kind in FLY or int(own.get("hid", 0)) == 1:
			continue
		if int(own.get("bed", 0)) == 1:
			var up: Vector2 = m.h2._stands()
			_count("laid, abed, where it stands up", mgr.map.fits(up.x, up.y, 0.3), "%.1f, %.1f" % [up.x, up.y])
			continue
		# (a pocket: fewer tiles than it takes to walk about; how many they are, and whether something is laid to open it)
		var tiles := FP._room(mgr, m.world)
		if fits and tiles < FP.OPEN:
			shut_in.append(m)
			continue
		_count("laid", fits, "%s at %.1f, %.1f in a solid" % [m.kind, m.world.x, m.world.y])
		if fits and mgr.map.fits(m.world.x, m.world.y, 0.4) and FP._wide(mgr, m.world):
			places.append(m.world)
	await _shut_in(shut_in, places)
	for m in mgr.list.duplicate():
		_away(m)
	await M.get_tree().process_frame
	if places.is_empty():
		_tell(f)
		return
	# CALLED
	var kinds: Array = mgr._plain.keys().filter(func(k): return not k in FLY and not k in PLANTED and mgr._defs.has(k) and float(mgr._defs[k]["speed"]) > 0.3)
	if not kinds.is_empty():
		for n in 5:
			_hero_at(places[rng.randi() % places.size()])
			var ones: Array = []
			for k in 12:
				var p: Vector2 = h.world + Vector2.from_angle(rng.randf() * TAU) * rng.randf_range(4.0, 11.0)
				# (somewhere where there is anything to find at all)
				if FP.near(mgr, p, 0.42, 2.5) == Vector2.INF:
					continue
				var solid: bool = not mgr.map.fits(p.x, p.y, 0.3)
				var o = mgr.call_up(kinds[rng.randi() % kinds.size()], p, 900, Vector2(1, 0))
				if o == null:
					continue
				_count("called up in a solid, set down free" if solid else "called up on open floor, set down free", FP.good(mgr, o.world, o.r), "%s at %.1f, %.1f" % [o.kind, p.x, p.y])
				ones.append([o, o.world])
			await _go(ones, 4.0, "called up, on their way after 4 s")
	# BESIDE and NET
	var hard: Array = []
	for p in places:
		for y in range(-5, 6):
			for x in range(-5, 6):
				var q := Vector2(floorf(p.x) + x + 0.5, floorf(p.y) + y + 0.5)
				if mgr.map.fits(q.x, q.y, 0.42) and (not mgr.map.fits(q.x - 0.6, q.y, 0.3) or not mgr.map.fits(q.x + 0.6, q.y, 0.3)):
					hard.append(q)
	if not hard.is_empty() and not kinds.is_empty():
		for n in 24:
			var q: Vector2 = hard[rng.randi() % hard.size()]
			_hero_at(q)
			var near := FP.near(mgr, q + Vector2.from_angle(rng.randf() * TAU) * 3.0, 0.42, 2.5)
			if near != Vector2.INF:
				_hero_at(near)
			for w in ["bloodharvest", "revenants"]:
				var one = mgr.call_up(kinds[n % kinds.size()], q, 900, Vector2(1, 0))
				if one == null or not FP.good(mgr, one.world, one.r):
					_away(one)
					continue
				h.bleed_t = 1.0
				var before: int = mgr.list.size()
				FoeHigh.rise([w], mgr, one)
				h.bleed_t = 0.0
				if mgr.list.size() > before:
					var two = mgr.list[-1]
					_count("the second one that rises (%s)" % w, FP.good(mgr, two.world, two.r) and mgr.sees(one.world, two.world), "beside %.1f, %.1f at %.1f, %.1f" % [q.x, q.y, two.world.x, two.world.y])
					_away(two)
				_away(one)
		for n in 3:
			_hero_at(places[rng.randi() % places.size()])
			var ones: Array = []
			# (within reach of him: one he is too far from to come at has nowhere to go)
			var by: Array = hard.filter(func(q): return q.distance_to(h.world) > 4.0 and q.distance_to(h.world) < 14.0 and FP.reached(mgr, q))
			for k in mini(8, by.size()):
				var q: Vector2 = by[rng.randi() % by.size()]
				var o = mgr.call_up(kinds[rng.randi() % kinds.size()], q, 900, Vector2(1, 0))
				if o == null:
					continue
				o.world = q + Vector2(-0.6 if not mgr.map.fits(q.x - 0.6, q.y, 0.3) else 0.6, 0.0)
				ones.append([o, o.world])
			var here: Vector2 = h.world
			var t := 0.0
			var busy := {}
			while t < 3.0:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				h.world = here
				for z in ones:
					# (at a blow or a throw of its own meanwhile: it wants no step)
					if is_instance_valid(z[0]) and z[0].state in ["act", "windup"]:
						busy[z[0]] = true
			for z in ones:
				# (a shooter that has him in sight stands and shoots, wherever it is: it wants no step)
				if is_instance_valid(z[0]) and not z[0].dead and not busy.has(z[0]) and not (mgr.sees(z[0].world, here) and (bool(z[0].def.get("ranged", false)) or z[0].world == z[1])):
					_count("half in a wall, out of it within 3 s", mgr.map.fits(z[0].world.x, z[0].world.y, minf(0.3, z[0].r)) or z[0].world.distance_to(z[1]) > 1.2, "%s at %.2f, %.2f, now %.2f, %.2f" % [z[0].kind, z[1].x, z[1].y, z[0].world.x, z[0].world.y])
					_away(z[0])
	# CROWDS
	var H = mgr.horde
	if H != null and not H.crowds.is_empty():
		var c: Dictionary = H.crowds[0]
		for how in H.PLACE[H.depth]:
			if how == "corner":
				continue
			for n in 6:
				_hero_at(places[rng.randi() % places.size()])
				var ones: Array = []
				for k in 10:
					var s: Dictionary = H._spot(how, h.world, rng.randf() * TAU, 3.8, 11.0)
					if s.is_empty():
						continue
					var o = H.one(c["kind"], s["from"], c, s)
					if o != null:
						ones.append([o, s["out"]])
				await _go(ones, 5.0, "crowds, %s, on their way after 5 s" % how)
	if f == 14:
		await _beds()
	if f == 18:
		_mirrors()
	if f == 1:
		await _cells()
	_rifts()
	_tell(f)


## LAID IN A CELL, a closed room of fewer tiles than one can walk about on (floor 2's cell row): he comes before it, on the open floor nearest to it; are they out of it, or at
## him, within 12 s?
func _shut_in(who: Array, places: Array) -> void:
	var left := who.duplicate()
	while not left.is_empty():
		var one = left[0]
		var tiles := {}
		var open: Array[Vector2i] = [Vector2i(floori(one.world.x), floori(one.world.y))]
		tiles[open[0]] = true
		while not open.is_empty():
			var c: Vector2i = open.pop_back()
			for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				if not tiles.has(c + d) and mgr.map.walkable(c.x + d.x, c.y + d.y):
					tiles[c + d] = true
					open.append(c + d)
		var mine: Array = left.filter(func(m): return tiles.has(Vector2i(floori(m.world.x), floori(m.world.y))))
		left = left.filter(func(m): return not m in mine)
		# (a room behind a door he opens with a word, shut: they sleep there till he does)
		if mgr.map.doors.any(func(d): return str(d["kind"]) == "worddoor" and int(d["open"]) == 0 and tiles.keys().any(func(c): return Vector2(c.x + 0.5, c.y + 0.5).distance_to(Vector2(d["middle"]["x"], d["middle"]["y"])) < 1.7)):
			for m in mine:
				_count("laid behind a shut word door, asleep on free floor", mgr.map.fits(m.world.x, m.world.y, 0.25) and m.state == "sleep")
				_away(m)
			continue
		# (he goes round it on the open floor outside, to every side of it, three seconds at each place: before its door at one of them)
		var round: Array = []
		for c in tiles:
			for y in range(-3, 4):
				for x in range(-3, 4):
					var p := Vector2(c.x + x + 0.5, c.y + y + 0.5)
					if not tiles.has(Vector2i(c.x + x, c.y + y)) and round.all(func(q): return q.distance_to(p) > 1.9) and mgr.map.fits(p.x, p.y, 0.42) and FP._wide(mgr, p):
						round.append(p)
		var out := func(m) -> bool: return not is_instance_valid(m) or m.dead or not tiles.has(Vector2i(floori(m.world.x), floori(m.world.y))) or m.world.distance_to(h.world) < 2.6
		for at in round:
			var t := 0.0
			while t < 3.0 and not mine.all(out):
				_hero_at(at)
				h.life = h.max_life
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
		# (and six more where he is, for the last of them)
		var t1 := 0.0
		while t1 < 6.0 and not mine.all(out):
			await M.get_tree().process_frame
			t1 += M.get_process_delta_time()
		for m in mine:
			_count("laid in a closed room, out of it (or at him) once he has been round it", out.call(m), "" if not is_instance_valid(m) else "%s at %.1f, %.1f of %d tiles, state %s" % [m.kind, m.world.x, m.world.y, tiles.size(), m.state])
			_away(m)


func _look() -> void:
	var H = mgr.horde
	var c: Dictionary = H.crowds[0]
	for q in H.crowds:
		q["state"] = "over"
	for z in mgr.list.duplicate():
		_away(z)
	if M.sight != null:
		M.sight.see_all()
	if M._touch != null:
		M._touch.set_process(false)
	for n in M._arg("look").split(",", false):
		var b: Dictionary = mgr.beds[int(n)]
		var p := Vector2(float(b["x"]), float(b["y"]))
		var f := Vector2(float(b["fx"]), float(b["fy"]))
		_hero_at(M._free_near(p + f * 3.0 + Vector2(absf(f.y), absf(f.x)) * 3.4))
		await M._wait(1.2)
		var s: Dictionary = H.out_of_bed(b)
		if s.is_empty():
			print("PAGE no way out of bed %s" % n)
			continue
		var o = null
		var t := -0.4
		var k := 0
		var at := [-0.1, 0.1, 0.24, 0.4, 0.58, 0.8, 1.04, 1.8]
		while k < 8:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.life = h.max_life
			if o == null and t >= 0.0:
				o = H.one(c["kind"], s["from"], c, s)
				H._breaks(s)
			while k < 8 and t >= float(at[k]):
				await RenderingServer.frame_post_draw
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/bed%s_%d.png" % [dir, n, k])
				var on: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(s["bed"].x, s["bed"].y)
				print("PAGE bed%s_%d bed %d %d" % [n, k, on.x, on.y])
				k += 1
		_away(o)


## Every ward bed of floor 14: one of the crowd out of it, he before it and he anywhere near.
func _beds() -> void:
	var H = mgr.horde
	if H == null or H.crowds.is_empty():
		return
	var c: Dictionary = H.crowds[0]
	# (it alone: with the rest of its crowd about him its place may be in a ring so far out that it waits beside its bed)
	for q in H.crowds:
		q["state"] = "over"
	for round in 2:
		for b in mgr.beds:
			var p := Vector2(float(b["x"]), float(b["y"]))
			var f := Vector2(float(b["fx"]), float(b["fy"]))
			_hero_at(M._free_near(p + (f * 5.0 if round == 0 else Vector2.from_angle(rng.randf() * TAU) * 6.0)))
			if round == 0:
				# (on the bed's own side of any wall)
				for k in [5.0, 4.0, 3.0, 2.0]:
					if FP.reached(mgr, p + f * 0.6) or FP.reached(mgr, p - f * 1.6):
						break
					for e in [1.6, -1.6, 2.6, -2.6]:
						_hero_at(M._free_near(p + f * k + Vector2(absf(f.y), absf(f.x)) * e))
						if FP.reached(mgr, p + f * 0.6) or FP.reached(mgr, p - f * 1.6):
							break
			var where: String = ["he before it", "he anywhere near"][round]
			var s: Dictionary = H.out_of_bed(b)
			if s.is_empty():
				# (no way from there to him, a wall between: the crowd sends nobody out of it then)
				_count("ward beds, %s: a way out of them" % where, not FP.reached(mgr, p + f * 0.6), "%.1f, %.1f" % [p.x, p.y])
				continue
			_count("ward beds, %s: a way out of them" % where, FP.good(mgr, s["out"], 0.3), "%.1f, %.1f" % [p.x, p.y])
			for z in mgr.list.duplicate():
				_away(z)
			var o = H.one(c["kind"], s["from"], c, s)
			var far := 0.0
			var t := 0.0
			var here: Vector2 = h.world
			while t < 5.0 and is_instance_valid(o) and not o.dead:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				h.world = here
				far = maxf(far, o.world.distance_to(s["bed"]))
			_count("ward beds, %s: away from it after 5 s" % where, far > 2.0 or o.world.distance_to(here) < 2.4, "%.1f, %.1f went %.2f, he %.1f off" % [p.x, p.y, far, here.distance_to(p)])
			_away(o)


func _mirrors() -> void:
	var G = M.gallery
	if G != null:
		for q in G.mirrors:
			if int(q["frame"]) == 2:
				continue
			var p: Vector2 = Vector2(q["x"], q["y"]) + Vector2(q["fx"], q["fy"]) * float(load("res://scripts/act3/reflection.gd").STEP["out"])
			_hero_at(M._free_near(p + Vector2(q["fx"], q["fy"]) * 5.0))
			var s := FP.set_down(mgr, p, 0.3, 1.6)
			_count("mirrors, where a reflection steps out", FP.good(mgr, s, 0.3), "%.1f, %.1f" % [p.x, p.y])
			if s != p:
				_count("mirrors, of these moved", true)
	const GQ := preload("res://scripts/act3/gqueen.gd")
	var F: Dictionary = GQ.hall_frame(M)
	if not F.is_empty():
		for i in GQ.HALL_MIRRORS.size():
			var g: Array = GQ.pier_glass(F, i)
			var p: Vector2 = g[0] + g[1] * float(load("res://scripts/act3/reflection.gd").STEP["out"])
			_count("the Glass Queen's pier glasses", mgr.map.fits(p.x, p.y, 0.3) and FP._wide(mgr, p), "%.1f, %.1f" % [p.x, p.y])


## The Warden's cells (act1/warden_anew.gd `_let_out`): the floor before more and more of them blocked, from none to all: how many of his four come, each on free floor.
func _cells() -> void:
	var room := {}
	for q in M.map.rooms:
		if q.get("kind", "") == "boss":
			room = q
	var mid := Vector2(float(room["x"]) + float(room["w"]) / 2.0, float(room["y"]) + float(room["h"]) / 2.0)
	_hero_at(M._free_near(mid + Vector2(2, 2)))
	var kinds: Array = mgr._plain.keys()
	var him = mgr.call_up(kinds[0], M._free_near(mid - Vector2(3, 0)), 900, Vector2(1, 0))
	him.set_process(false)
	var g = Gate.new()
	g.room = Rect2(float(room["x"]), float(room["y"]), float(room["w"]), float(room["h"]))
	var walk: PackedByteArray = PackedByteArray(mgr.map.walk) if not mgr.map.walk is PackedByteArray else mgr.map.walk.duplicate()
	var doors: Array = Hall.lay(mgr).get("doors", []).duplicate()
	var by: Vector2 = (h.world + him.world) / 2.0
	doors.sort_custom(func(a, b): return Iso.to_world(a.position).distance_to(by) < Iso.to_world(b.position).distance_to(by))
	for blocked in range(0, doors.size() + 1):
		# (a block of stone before each of the nearest `blocked`, five tiles deep)
		for i in walk.size():
			mgr.map.walk[i] = walk[i]
		for d in doors.slice(0, blocked):
			var out: Vector2 = WA.out_of(d)
			var sill: Vector2 = Iso.to_world(d.position) + out * 0.5
			for k in range(0, 9):
				for s in [-0.7, 0.0, 0.7]:
					var p: Vector2 = sill + out * (0.4 + 0.5 * k) + out.orthogonal() * s
					mgr.map.walk[floori(p.y) * int(mgr.map.w) + floori(p.x)] = 0
		mgr._make_flow()
		var rules = WA.new()
		rules._let_out(him, h, g)
		for q in rules.dead:
			_count("the Warden's prisoners, on free floor before a cell", FP.good(mgr, q.h2.to_at if q.h2.to_at != Vector2.ZERO else q.world, 0.3), "%d of %d cells blocked: %.1f, %.1f" % [blocked, doors.size(), q.world.x, q.world.y])
		print("NOBODY floor 1, his cells: %d of %d blocked, %d come" % [blocked, doors.size(), rules.dead.size()])
		for q in rules.dead:
			_away(q)
	for i in walk.size():
		mgr.map.walk[i] = walk[i]
	mgr._make_flow()
	_away(him)
	g.free()


## The strongholds' waves: where each of them comes up out of its rift, he in the middle of the hall.
func _rifts() -> void:
	var Q = M.get("holds")
	if Q == null or not is_instance_valid(Q):
		return
	for n in Q.st.size() if Q.st is Array else []:
		var d: Dictionary = Q.hold(n)
		if not d.has("inside"):
			continue
		var I: Dictionary = d["inside"]
		_hero_at(M._free_near(Vector2(float(I["x"]) + float(I["w"]) / 2.0, float(I["y"]) + float(I["h"]) / 2.0)))
		for w in d["waves"]:
			for m0 in w["monsters"]:
				var p := FP.set_down(mgr, Vector2(m0["x"], m0["y"]), float(m0.get("r", 0.3)))
				_count("the strongholds' rifts", FP.good(mgr, p, float(m0.get("r", 0.3))), "%s %.1f, %.1f" % [m0["kind"], p.x, p.y])
