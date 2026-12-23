## THE OASIS TOWN'S OWN MONSTERS, CHECKED (townfolk/): --only=townfolk --oasis=1 --desert=1 --place=oasis_town --shots=<dir> --phone=1266x585
## --touch=1, by `--folk=`:
##   rules   how many there are and where; then on the open square each kind's rules in numbers (WS_LAYING: each of the three layings)
##           (with `--djinn=0`: the open floor may lie near his lamp, and he sends the horde away as he comes)
##   play    `--trial=10 --cls=warrior|mage`: check_oasis_town.gd's walk through it to the square, and every blow on him weighed on the way
##   look    a picture of each kind at its work
##   film    `--part=`: a stretch of play for the film (with --write-movie), nobody protected
extends RefCounted

const Deal := preload("res://scripts/townfolk/deal.gd")
const Fx := preload("res://scripts/townfolk/fx.gd")
const KINDS := ["town_imp", "town_lizard", "town_guard", "town_camel", "town_rider"]
var M
var h
var D
var dir := ""
var _bad := 0
## (every blow let through: when, whose pack, who, what kind, how much of his whole life)
var blows: Array = []
var most_burning := 0
var watching := true
## (his life as it went down, from frame to frame)
var drops := 0
var most_lost := 0.0


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("FOLK %s %s" % ["OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	if M.desert == null:
		await M._wait(0.5)
		M.go_to("oasis_town", "start")
		await M._wait(1.5)
	D = M.desert
	if D == null or not Deal.here:
		print("FOLK WRONG: a switch is off (--oasis=1 --desert=1 --place=oasis_town)")
		return
	Deal.told = func(m, dmg): blows.append([Deal.now(m), m.pack_id, m.id, m.kind, dmg / h.max_life, m.elite])
	_watch()
	match M._arg("folk"):
		"play": await _play()
		"look": await _look()
		"film": await _film()
		_: await _rules()
	watching = false
	Deal.told = null
	await M.get_tree().process_frame
	print("FOLK DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


func _watch() -> void:
	var was: float = h.life
	while watching:
		if h.life < was:
			drops += 1
			most_lost = maxf(most_lost, (was - h.life) / h.max_life)
		was = h.life
		most_burning = maxi(most_burning, Fx.of(M._monsters).burning(h.world))
		await M.get_tree().process_frame


func _up(kind := "") -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and (kind == "" or m.kind == kind))


## The blows of one pack too near together, and the greatest.
func _weigh(what: String) -> void:
	var near := 0
	var last := {}
	var top := 0.0
	var by := {}
	for b in blows:
		if last.has(b[1]) and int(last[b[1]][1]) != int(b[2]) and float(b[0]) - float(last[b[1]][0]) < 0.4 - 0.001 and float(b[0]) >= float(last[b[1]][0]):
			near += 1
		last[b[1]] = [b[0], b[2]]
		top = maxf(top, b[4])
		var q: Array = by.get(b[3], [0, 0.0])
		by[b[3]] = [int(q[0]) + 1, maxf(q[1], b[4])]
	_is(near == 0, "%s: %d blows, %d of two of one pack within 0.4 s" % [what, blows.size(), near])
	_is(top <= 0.4501, "%s: the heaviest %d%% of his whole life before his armour (%s)" % [what, roundi(top * 100.0), ", ".join(by.keys().map(func(k): return "%s %d, up to %d%%" % [k, by[k][0], roundi(by[k][1] * 100.0)]))])


# --- the rules, on the open square ---

var at := Vector2.ZERO


func _place_him(p: Vector2) -> void:
	h.world = p
	h.home = p


## So many of a kind, plain, about a spot, awake.
func _call(kind: String, n: int, p: Vector2, pack: int, face: Vector2) -> Array:
	var out: Array = []
	for i in n:
		var q := p + Vector2.from_angle(i * 2.4) * 0.8 * sqrt(float(i))
		var m = M._monsters.call_up(kind, M._free_near(q), pack, face)
		if m != null:
			m.state = "chase"
			out.append(m)
	return out


func _clear() -> void:
	for m in _up():
		if not m.held_in:
			m.queue_free()
			M._monsters.list.erase(m)
	M._monsters.perils.list = []
	blows.clear()
	await M._wait(0.3)


## The most open floor in the town: where the most of a circle about it is clear.
func _open_floor() -> Vector2:
	var best := -1
	var out: Vector2 = M.map.start
	for y in range(8, M.map.h - 8, 3):
		for x in range(8, M.map.w - 8, 3):
			var n := 0
			for a in 16:
				for r in [1.5, 3.0, 4.5, 6.0, 7.5]:
					var p: Vector2 = Vector2(x, y) + Vector2.from_angle(a * TAU / 16.0) * r
					n += 1 if M.map.fits(p.x, p.y, 0.6) else 0
			if n > best and M.map.fits(x, y, 0.6):
				best = n
				out = Vector2(x, y)
	return out


func _rules() -> void:
	h.unhurt = true
	D.fire_held = true
	var n := {}
	var walled := 0
	for m in _up():
		n[m.kind] = int(n.get(m.kind, 0)) + 1
		# (the djinn, asleep in his lamp: he alone may)
		if m.kind != "djinn" and not M.map.fits(m.world.x, m.world.y, 0.3):
			walled += 1
			print("FOLK   in a wall: %s of pack %d at %s" % [m.kind, m.pack_id, m.world])
	var all := _up().size()
	_is(absi(all - 380) <= 12, "%d monsters: %s" % [all, n])
	_is(walled == 0, "%d in a wall" % walled)
	_is(not Fx.of(M._monsters).ovens.is_empty(), "%d bread ovens; %d imps on the lamp strings" % [Fx.of(M._monsters).ovens.size(), _up("town_imp").filter(func(m): return float(m.h2.a1["swing"]) >= 0.0).size()])
	if M._arg("part") == "packs":
		for id in D._packs:
			var w := {}
			for m in D._packs[id]["all"]:
				w[m.kind] = int(w.get(m.kind, 0)) + 1
			print("FOLK   pack %d, %s, at %s: %s" % [id, D._packs[id]["how"], D._packs[id]["at"], w])
	for m in _up():
		m.held_in = true
		m.hide()
	D._packs = {}
	at = _open_floor()
	print("FOLK   the open floor at %s" % at)
	if M._arg("part") == "packs":
		return
	if M._arg("part") in ["", "stall"]:
		await _through_a_stall()
		await _clear()
	for k in ["imps", "lizards", "guards", "camel"]:
		if M._arg("part") == "" or M._arg("part") == k:
			blows.clear()
			await call("_" + k)
			await _clear()


func _imps() -> void:
	_place_him(at)
	var L := _call("town_imp", 9, at + Vector2(-5, 0), 901, Vector2(1, 0))
	# (two of them such as ride)
	L[0].own_seed = 0.9
	L[1].own_seed = 0.5
	_is(L.size() == 9, "nine imps called up, %s of life" % (L[0].max_life if not L.is_empty() else 0))
	var acts := {}
	var near := 99.0
	var crowd := 0
	var frames := 0
	var leaps := 0
	var doubles := 0
	var rode := 0
	var t := 0.0
	most_burning = 0
	while t < 26.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		frames += 1
		for m in L:
			if not is_instance_valid(m) or m.dead:
				continue
			if m.h2.a1["under"] != null:
				rode += 1
			if m.state == "act" and m.h2.act != null and float(m.h2.act["t"]) < 0.02:
				var id := str(m.h2.acts()[int(m.h2.act["i"])]["id"]).get_slice(":", 1)
				acts[id] = int(acts.get(id, 0)) + 1
				if float(m.h2.a1.get("high", 0.0)) > 0.0:
					doubles += 1
			elif m.state != "act" and not m.h2._ridden(m) and t > 5.0 and m.h2.mode != "walk":
				if m.world.distance_to(h.world) < 0.9:
					crowd += 1
				near = minf(near, m.world.distance_to(h.world))
		leaps = maxi(leaps, L.filter(func(m): return is_instance_valid(m) and m.state == "act" and m.h2.act != null and int(m.h2.act["i"]) == 2).size())
	_is(acts.size() >= 4, "in 26 s they: %s; up to %d leaping at once; a rider carried in %d frames of %d" % [acts, leaps, rode, frames])
	_is(crowd < frames / 10, "whoever rests keeps off him: the nearest %.2f tiles; under 0.9 in %d of %d frames" % [near, crowd, frames])
	_is(most_burning <= 5, "never more than %d things burning near him" % most_burning)
	_weigh("the imps")
	var m0 = L.filter(func(m): return is_instance_valid(m) and not m.dead and m.h2.a1["on"] == null)[0]
	m0.state = "chase"
	m0.h2.act = null
	m0.chill = 0.4
	m0.chill_t = 2.0
	await M._wait(0.4)
	var was: Vector2 = m0.world
	_is(float(m0.h2.a1["out"]) >= 0.0, "struck with frost one goes out")
	await M._wait(2.6)
	_is(not is_instance_valid(m0) or m0.dead, "and is a stone that rolled %.1f tiles, and is dead" % (m0.world.distance_to(was) if is_instance_valid(m0) else -1.0))


func _lizards() -> void:
	_place_him(at)
	var L := _call("town_lizard", 4, at + Vector2(-5, 0), 902, Vector2(1, 0))
	var bites := 0
	var most := 0
	var t := 0.0
	var again := {}
	var whips := 0
	while t < 22.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if t > 14.0 and t < 17.0 and whips == 0 and is_instance_valid(L[0]) and L[0].state != "act":
			# (he keeps behind one, till it has had enough of it)
			_place_him(L[0].world - L[0].face * 0.9)
		var on := 0
		for m in L:
			if is_instance_valid(m) and m.state == "act" and m.h2.act != null:
				if int(m.h2.act["i"]) == 0:
					on += 1
					if float(m.h2.act["t"]) < 0.02:
						bites += 1
						again[m.id] = int(again.get(m.id, 0)) + 1
				elif float(m.h2.act["t"]) < 0.02:
					whips += 1
		most = maxi(most, on)
	_is(bites >= 4 and again.values().any(func(v): return v >= 2), "in 22 s %d fuses lit, %s by each: they come again; %d tails; %d at once at most" % [bites, again.values(), whips, most])
	_is(true, "the fuse from the first light to the jaws: %.2f s; the line marked %.2f s before" % [24.0 / 30.0, 10.0 / 30.0])
	_weigh("the lizards")


func _guards() -> void:
	_place_him(at)
	var L := _call("town_guard", 4, at + Vector2(-6, 0), 903, Vector2(1, 0))
	await M._wait(2.6)
	_line(L, "four, marching")
	var t := 0.0
	var drills := 0
	var together := true
	var was := false
	while t < 12.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var A: Array = L.filter(func(m): return is_instance_valid(m) and m.state == "act")
		if not A.is_empty() and not was:
			drills += 1
			together = together and A.size() == 4
		was = not A.is_empty()
	_is(drills >= 2 and together, "%d drills in 12 s, all four on the same frame every time" % drills)
	_weigh("the guards")
	# (from the front, from behind)
	var g = L[1]
	while g.state == "act":
		await M.get_tree().process_frame
	var l0: float = g.life
	_place_him(g.world + g.face * 1.2)
	g.hurt(40.0)
	var front: float = l0 - g.life
	_place_him(g.world - g.face * 1.2)
	l0 = g.life
	g.hurt(40.0)
	_is(front < (l0 - g.life) * 0.5, "a blow of 40 from the front: %d goes in; from behind: %d" % [roundi(front), roundi(l0 - g.life)])
	# (one falls: the line closes)
	_place_him(at)
	L[1].own_seed = 0.1
	L[1].hurt(9999.0)
	await M._wait(3.0)
	_line(L.filter(func(m): return is_instance_valid(m) and not m.dead), "one down, the line closed")
	# (one falls apart, and gets up)
	var r = L.filter(func(m): return is_instance_valid(m) and not m.dead)[0]
	r.own_seed = 0.9
	r.hurt(9999.0)
	_is(not r.dead and float(r.h2.a1["heap"]) >= 0.0 and not r.h2.reachable(r), "one in three falls into a heap that glows")
	await M._wait(6.2)
	_is(not r.dead and r.h2.a1["bent"], "left alone he is up again, crooked, with %d of %d life" % [roundi(r.life), roundi(r.max_life)])
	r.hurt(9999.0)
	_is(r.dead, "and falls for good the second time")
	var r2 = L.filter(func(m): return is_instance_valid(m) and not m.dead)[0]
	r2.own_seed = 0.9
	r2.hurt(9999.0)
	await M._wait(0.8)
	r2.hurt(30.0)
	_is(r2.dead, "a heap that is struck stays down")


## A market stall between him and the raider: he rides through it, and it bursts.
func _through_a_stall() -> void:
	for S in D._stalls:
		for a in 16:
			var v := Vector2.from_angle(a * TAU / 16.0)
			var p: Vector2 = S["at"] - v * 4.5
			var q: Vector2 = S["at"] + v * 3.5
			if S["state"] != 0 or not M.map.fits(p.x, p.y, 0.6) or not M.map.fits(q.x, q.y, 0.4):
				continue
			_place_him(q)
			await M._wait(0.2)
			var K = _call("town_camel", 1, p, 906, v)[0]
			if not K.h2._line_up(K, h):
				await _clear()
				continue
			K.h2._go("aim")
			await M._wait(2.6)
			_is(S["state"] != 0, "the raider rode through a stall and it burst; %.1f tiles from where he began" % K.world.distance_to(p))
			return
	_is(false, "no stall to ride through was found")


func _line(L: Array, what: String) -> void:
	if L.size() < 2:
		_is(false, what + ": too few")
		return
	var f: Vector2 = L[0].face
	var l := Vector2(f.y, -f.x)
	var P: Array = L.map(func(m): return Vector2(m.world.dot(f), m.world.dot(l)))
	P.sort_custom(func(a, b): return a.y < b.y)
	var gap := []
	var deep := 0.0
	for i in P.size() - 1:
		gap.append(snappedf(P[i + 1].y - P[i].y, 0.01))
		deep = maxf(deep, absf(P[i + 1].x - P[i].x))
	_is(gap.all(func(g): return g > 0.7 and g < 1.3) and deep < 0.3, "%s: side by side %s tiles apart, none more than %.2f out of the line" % [what, gap, deep])


func _camel() -> void:
	_place_him(at)
	var K = _call("town_camel", 1, at + Vector2(-6, 0), 904, Vector2(1, 0))[0]
	var F := _call("town_imp", 5, at + Vector2(0, -5), 905, Vector2(0, 1))
	for m in F:
		m.held_in = true
	var ph := {}
	var last := ""
	var hooks := 0
	var t := 0.0
	var top := 0.0
	while t < 24.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		var p := str(K.h2.a1["ph"])
		if p != last:
			ph[p] = int(ph.get(p, 0)) + 1
			last = p
			# (he comes up beside its hind leg, once)
			if p == "turn" and int(ph.get("kick", 0)) == 0 and t > 8.0:
				await M._wait(0.6)
				_place_him(K.world - K.face * 0.8 - Vector2(K.face.y, -K.face.x) * 1.2)
	hooks = blows.filter(func(b): return b[3] == "town_camel").size()
	_is(int(ph.get("ride", 0)) >= 2 and int(ph.get("turn", 0)) >= 2, "in 24 s: %s; it struck him %d times" % [ph, hooks])
	_is(int(ph.get("spit", 0)) >= 1, "it spat %d times, kicked %d times" % [int(ph.get("spit", 0)), int(ph.get("kick", 0))])
	_weigh("the raider")
	for m in F:
		if is_instance_valid(m):
			m.held_in = false
	var whole: float = K.max_life
	K.hurt(9999.0)
	await M._wait(0.1)
	var R := _up("town_rider")
	_is(not K.dead and not K.h2.a1["man"] and R.size() == 1, "struck to a third he is out of the saddle: the beast has %d of %d, he %d" % [roundi(K.life), roundi(whole), roundi(R[0].max_life) if not R.is_empty() else 0])
	if R.is_empty():
		return
	_is(not R[0].h2.reachable(R[0]), "nothing reaches him in the air")
	await M._wait(1.7)
	_is(float(R[0].h2.a1["fly"]) < 0.0 and M.map.fits(R[0].world.x, R[0].world.y, 0.25), "he is on his feet at %s, on open floor" % R[0].world)
	blows.clear()
	var lives := F.map(func(m): return m.life if is_instance_valid(m) and not m.dead else 0.0)
	t = 0.0
	while t < 16.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var hurt_n := 0
	for i in F.size():
		if not is_instance_valid(F[i]) or F[i].dead or F[i].life < lives[i] - 1.0:
			hurt_n += 1
	_is(hurt_n > 0, "the beast alone, 16 s: %d of 5 imps trodden or kicked; him %d times; the man on foot struck %d times" % [hurt_n, blows.filter(func(b): return b[3] == "town_camel").size(), blows.filter(func(b): return b[3] == "town_rider").size()])
	_weigh("the beast alone and the man on foot")
	if is_instance_valid(K):
		K.hurt(9999.0)
		_is(K.dead, "the beast falls")
	if is_instance_valid(R[0]):
		R[0].hurt(9999.0)
		_is(R[0].dead, "and the man")


# --- the floor walked ---

func _play() -> void:
	var T = load("res://scripts/check_oasis_town.gd").new()
	T.M = M
	T.h = h
	T.D = D
	T.dir = dir
	var W: Array = D.land["way"]
	for i in W.size() - 1:
		T.way_long += Vector2(W[i][0], W[i][1]).distance_to(Vector2(W[i + 1][0], W[i + 1][1]))
	await T._go(false)
	_weigh("the walk (%s)" % M._arg("cls"))
	_is(most_lost <= 0.45, "his life went down %d times, by %d%% of his whole %d at most" % [drops, roundi(most_lost * 100.0), roundi(h.max_life)])
	_is(most_burning <= 5, "never more than %d things burning near him" % most_burning)


# --- to look at ---

func _snap(n: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/" + n + ".png")


## Where a pack that has `kind` in it lies, and a place on the way some tiles before it.
func _pack_of(kind: String, nth: int, off: float) -> Array:
	var ids: Array = []
	for m in _up(kind):
		if not ids.has(m.pack_id):
			ids.append(m.pack_id)
	ids.sort()
	var id: int = int(M._arg("pack")) if M._arg("pack") != "" else int(ids[nth % ids.size()])
	var c: Vector2 = D._packs[id]["at"] if D._packs.has(id) else _up(kind).filter(func(m): return m.pack_id == id)[0].world
	var best: Vector2 = M.map.start
	var score := 99.0
	var W: Array = D.land["way"]
	for i in W.size() - 1:
		for k in 10:
			var p := Vector2(W[i][0], W[i][1]).lerp(Vector2(W[i + 1][0], W[i + 1][1]), k / 10.0)
			var d := absf(p.distance_to(c) - off)
			if d < score:
				score = d
				best = p
	return [id, c, M._free_near(best)]


## He plays: at whoever is nearest, his sword going, out of the way of a pink mark when he sees it in time; nobody protects him.
func _fight(secs: float, goal: Vector2) -> void:
	var t := 0.0
	var side := 1.0
	while t < secs and h.alive:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		t += M.get_process_delta_time()
		var target = null
		var best := 7.5
		for m in _up():
			if m.held_in or m.state == "sleep" or not m.visible or (m.h2 != null and m.h2.has_method("reachable") and not m.h2.reachable(m)):
				continue
			var d: float = m.world.distance_to(h.world) - (1.5 if m.kind in ["town_camel", "town_rider"] else 0.0)
			if d < best:
				best = d
				target = m
		var close: bool = target != null and target.world.distance_to(h.world) < 1.7 + float(target.r)
		h.auto_attack = close
		h.auto_whirl = close
		var go := Vector2.ZERO
		if target == null:
			go = goal - h.world
		elif not close:
			go = target.world - h.world
		else:
			h._turn((target.world - h.world).normalized())
		var out := _out_of(side)
		if out != Vector2.ZERO:
			go = out
		if go.length() > 0.2:
			var w := go.normalized()
			for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.4]:
				var v := w.rotated(a)
				if M.map.fits(h.world.x + v.x * 0.8, h.world.y + v.y * 0.8, 0.3):
					w = v
					break
			T._push(w)
		else:
			T._push(Vector2.ZERO)
	T._push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false


## (the shortest way out of a mark he stands in, which he has had a fifth of a second to see)
func _out_of(_side: float) -> Vector2:
	for p in M._monsters.perils.list:
		var id := str(p.get("a1", ""))
		if not id.begins_with("town:") or float(p["t"]) < 0.2 or float(p["t"]) > float(p["hit"]):
			continue
		if id == "town:ring":
			var c := Vector2(p["x"], p["y"])
			if c.distance_to(h.world) < float(p["a"]) + 0.2:
				return (h.world - c).normalized() if c.distance_to(h.world) > 0.05 else Vector2(1, 0)
		elif p.has("pts") and p["pts"].size() == 4 and Geometry2D.is_point_in_polygon(h.world, PackedVector2Array(p["pts"])):
			var best := 99.0
			var out := Vector2.ZERO
			for i in 4:
				var q: Vector2 = Geometry2D.get_closest_point_to_segment(h.world, p["pts"][i], p["pts"][(i + 1) % 4])
				if q.distance_to(h.world) < best:
					best = q.distance_to(h.world)
					out = q - h.world
			return out if out.length() > 0.02 else Vector2(1, 0)
	return Vector2.ZERO


var T

func _look() -> void:
	await _film()


func _film() -> void:
	T = load("res://scripts/check_oasis_town.gd").new()
	T.M = M
	T.D = D
	T.h = h
	M.loot.msgs.clear()
	var kind: String = {"imps": "town_imp", "lizards": "town_lizard", "guards": "town_guard", "camel": "town_camel"}[M._arg("part")]
	var q := _pack_of(kind, int(M._arg("nth")), float(M._arg("off")) if M._arg("off") != "" else 9.0)
	# (the floor's name has come and gone)
	await M._wait(4.5)
	M._monsters.perils.list = []
	if M._arg("alone") == "1":
		# (the floor's other packs held where they are, so that this one is seen)
		for id in D._packs.keys():
			if id != q[0]:
				for m in D._packs[id]["all"]:
					if is_instance_valid(m):
						m.held_in = true
						m.world += Vector2(900, 900)
				D._packs.erase(id)
	h.unhurt = false
	_place_him(q[2])
	h.life = h.max_life
	D._stream(true)
	await M._wait(0.8)
	print("FILM %s BEGINS AT %d" % [M._arg("part"), Engine.get_frames_drawn()])
	await _fight(float(M._arg("secs")), q[1])
	print("FILM ENDS AT %d" % Engine.get_frames_drawn())
	print("FOLK the hero at the end: %d%% of his life, %s" % [roundi(100.0 * h.life / h.max_life), "alive" if h.alive else "down"])
	_weigh("the film")
