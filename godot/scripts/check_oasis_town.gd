## THE OASIS TOWN'S CHECKS AND PICTURES (`--only=oasistown --oasis=1 --place=oasis_town --shots=<dir> --phone=1266x585 --touch=1`), by `--town=`:
##   stills   (or none given) pictures along the way, a stall smashed, the market burning, under a cloth
##   rules    everything reached; nobody in a wall; the ways round; room to roll; the stalls; the fire; the cloths clear over foes
##   play     `--trial=10`: a hero as the level select makes him walks and fights it to the square: how long, how many awake at once
##   film     from the gate to the square (with --write-movie); --from=<tiles along> --secs=<n>: a stretch of it
##   life     the cats, the doves, the washing; what is left where a stall stood
## Each of its three layings by WS_LAYING=oasis_town, oasis_town_n1 or oasis_town_n2.
##   cost     its worst screens' draw calls, frame times and pictures held
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h
var D
var dir := ""
var way_long := 0.0
var film_secs := 80.0
var _bad := 0


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("TOWN %s %s" % ["OK" if ok else "WRONG", what])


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
	M.loot.taught = true
	h.walked = 9999.0
	if M.desert == null:
		await M._wait(0.5)
		M.go_to("oasis_town", "start")
		await M._wait(1.5)
	D = M.desert
	if D == null:
		print("TOWN WRONG: the switch is off (--oasis=1 --place=oasis_town)")
		return
	var W: Array = D.land["way"]
	for i in W.size() - 1:
		way_long += Vector2(W[i][0], W[i][1]).distance_to(Vector2(W[i + 1][0], W[i + 1][1]))
	match M._arg("town"):
		"rules": await _rules()
		"play": await _go(false)
		"film": await _go(true)
		"life": await _life()
		"cost": await _cost()
		_: await _stills()
	print("TOWN DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


func _at(p: Vector2, secs := 1.2) -> void:
	h.world = M._free_near(p)
	h.home = h.world
	D._stream(true)
	await M._wait(secs)


func _snap(n: String) -> void:
	h.life = h.max_life
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/" + n + ".png")


func _stills() -> void:
	h.unhurt = true
	D.fire_held = true
	await M._wait(5.0)
	await _snap("0_gate")
	var n := 1
	for q in D.land["roll"]:
		await _at(Vector2(q[1], q[2]), 1.0)
		await _snap("%d_%s" % [n, str(q[0]).replace(" ", "_")])
		n += 1


## WHAT LIVES THERE, and what is left where a stall stood: whole, smashed, burning, burnt out; the light and the shade gone with it.
func _life() -> void:
	h.unhurt = true
	D.fire_held = true
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.held_in = true
	D._packs = {}
	await M._wait(4.0)
	var T: Dictionary = D._stalls.filter(func(v): return v["market"])[6]
	await _at(T["at"] + Vector2(0.5, 3.0), 0.8)
	await _snap("stall_0")
	h.props.strike(T["at"], 0.6)
	await M._wait(0.12)
	await _snap("stall_1")
	await M._wait(2.5)
	_is(T["state"] == 1 and not T["light"].visible, "a smashed stall's light is out")
	await _snap("stall_2")
	D.market_lit = true
	D._catch(T, 6.0)
	await M._wait(2.0)
	await _snap("stall_3")
	await M._wait(5.5)
	_is(T["state"] == 2 and T["fire"] == null, "and burnt out it is char")
	_is(T["light"].modulate.a < 0.01 and T["lamps"].all(func(i): return D._glow.get_instance_custom_data(i).b > 0.5), "its lamps went out as it charred, and the %d that hang over it" % T["lamps"].size())
	await _snap("stall_4")
	if not D._doves.is_empty():
		var c: Vector2 = D._doves[0]["at"]
		await _at(c + Vector2(4.2, 4.2), 0.3)
		await _snap("doves_0")
		var was: int = D._doves.size()
		h.world = M._free_near(c + Vector2(1.5, 2.5))
		await M._wait(0.55)
		await _snap("doves_1")
		await M._wait(2.5)
		_is(D._doves.size() == was - 9, "nine doves went up as he came")
	var cat: Dictionary = D._cats[0]
	var w: Dictionary = D._wash[0]
	for k in D._wash:
		for q in D._cats:
			if (k["a"] as Vector2).distance_to(Vector2(q["at"].x, q["at"].y)) < (w["a"] as Vector2).distance_to(Vector2(cat["at"].x, cat["at"].y)):
				w = k
				cat = q
	h.world = Vector2(cat["at"].x, cat["at"].y).lerp(w["b"], 0.5) + Vector2(-1, -1)
	h.home = h.world
	D._stream(true)
	await M._wait(0.6)
	await _snap("cat_0")
	D.ignite(M._free_near(Vector2(cat["at"].x, cat["at"].y)), 1.0, 5.0)
	w["wait"] = 0.1
	await M._wait(0.45)
	await _snap("cat_1")
	await M._wait(2.6)
	await _snap("cat_2")
	_is(not D._cats.has(cat), "the cat ran from the fire")
	await M._wait(5.0)
	_is(not D._wash.has(w), "the washing burnt")


func _flood(from: Vector2, shut := Rect2(), wide := 1) -> Dictionary:
	var ok := func(c: Vector2i) -> bool:
		for y in wide:
			for x in wide:
				if not M.map.walkable(c.x + x, c.y + y) or shut.has_point(Vector2(c.x + x + 0.5, c.y + y + 0.5)):
					return false
		return true
	var seen := {}
	var todo := [Vector2i(from.floor())]
	seen[todo[0]] = true
	while not todo.is_empty():
		var c: Vector2i = todo.pop_back()
		for d in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var n: Vector2i = c + d
			if not seen.has(n) and ok.call(n):
				seen[n] = true
				todo.append(n)
	return seen


func _rules() -> void:
	h.unhurt = true
	D.fire_held = true
	var S := _flood(M.map.start)
	var ground := 0
	var lost := 0
	for i in M.map.w * M.map.h:
		if M.map.walk[i] != 0:
			ground += 1
			if not S.has(Vector2i(i % M.map.w, i / M.map.w)):
				lost += 1
	_is(lost == 0, "%d tiles to stand on, %d not reached from the gate" % [ground, lost])
	var away := 0
	var walled := 0
	for m in M._monsters.list:
		# (the djinn, asleep in his lamp on its heap: he alone may)
		if m.kind == "djinn":
			continue
		if not S.has(Vector2i(m.world.floor())):
			away += 1
		if not M.map.fits(m.world.x, m.world.y, minf(m.r, 0.45)):
			walled += 1
	_is(away == 0 and walled == 0, "%d monsters: %d out of reach, %d in a wall" % [M._monsters.list.size(), away, walled])
	var shut := 0
	for p in M.map.props:
		if not [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN].any(func(v): return S.has(Vector2i(int(p["tx"]), int(p["ty"])) + v)):
			shut += 1
	_is(shut <= 0, "%d chests and stalls' tiles, %d with no side open" % [M.map.props.size(), shut])
	var clear := true
	var s := 0.0
	while s < way_long - 2.0:
		var p := _way(s)
		clear = clear and M.map.fits(p.x, p.y, 0.3)
		if not M.map.fits(p.x, p.y, 0.3):
			print("TOWN   the way is shut at %s: open %s, shut %s; ovens %s" % [p, M.map.walkable(int(p.x), int(p.y)), M.map.shut[int(p.y) * M.map.w + int(p.x)], preload("res://scripts/townfolk/fx.gd").of(M._monsters).ovens.map(func(q): return q.get("p", q.get("at", "?")))])
			break
		s += 0.25
	_is(clear, "the way through is clear, %d tiles long" % int(way_long))
	# ROOM TO ROLL: a block four tiles square goes from the gate to every part of the town with every stall standing
	var F := {}
	for c in [Vector2(-1.5, -1.5), Vector2(-3, -1.5), Vector2(0, -1.5), Vector2(-1.5, -3), Vector2(-1.5, 0)]:
		F = _flood(M.map.start + c, Rect2(), 4)
		if F.size() > 100:
			break
	for q in D.land["roll"]:
		_is(F.keys().any(func(c): return Vector2(c).distance_to(Vector2(q[1], q[2])) < 3.0), "a way four tiles wide to " + str(q[0]))
	# THE WAYS ROUND: each shut by itself, the other still goes
	for q in D.land["round"]:
		_is(S.has(Vector2i(int(q[5]), int(q[6]))) and _flood(M.map.start, Rect2(q[1], q[2], q[3], q[4])).has(Vector2i(int(q[5]), int(q[6]))), "a way round: " + str(q[0]))
	# DEALT ONE A VISIT, never the same twice running
	var NF := preload("res://scripts/new_floor.gd")
	var dealt := {}
	var twice := 0
	if not OS.has_environment("WS_LAYING"):
		var before := ""
		for i in 60:
			var nm: String = NF.enter("oasis_town", "oasis_town", i * 7919 + 13)
			twice += 1 if nm == before else 0
			before = nm
			dealt[nm] = int(dealt.get(nm, 0)) + 1
		_is(dealt.size() == 3 and twice == 0, "sixty visits: %s, the same twice running %d times" % [dealt, twice])
	# THE STALLS
	var T: Dictionary = D._stalls.filter(func(v): return v["market"])[6]
	var tile: Dictionary = T["props"][1]
	await _at(T["at"] + Vector2(0, 2.2), 0.3)
	_is(not M.map.walkable(int(tile["tx"]), int(tile["ty"])), "a stall stops a body")
	h.props.strike(T["at"], 0.6)
	await M._wait(0.2)
	_is(T["state"] == 1 and T["props"].all(func(p): return M.map.walkable(int(p["tx"]), int(p["ty"]))), "smashed, he walks through it")
	# THE FIRE: him and them
	for id in D._packs:
		if D._packs[id]["at"].distance_to(h.world) < 30.0:
			D._packs[id]["out"] = true
	var m = M._monsters.list.filter(func(v): return is_instance_valid(v) and not v.dead and v.r < 0.5 and v.kind in ["rubbling", "town_guard"])[0]
	m.held_in = false
	var bz: Array = D.land["bazaar"]
	var amid := Vector2(float(bz[0]) + float(bz[2]), float(bz[1]) + float(bz[3])) / 2.0
	var lamp := Vector2(D.land["spots"]["lamp"][0], D.land["spots"]["lamp"][1])
	var spot: Vector2 = M._free_near(amid)
	await _at(spot + Vector2(6, 0), 0.1)
	D.ignite(spot, 1.2, 6.0)
	var had: float = m.life
	var t := 0.0
	while t < 2.2:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(m) and not m.dead:
			m.world = spot
	_is(not is_instance_valid(m) or m.dead or m.life < had, "a foe in the fire burns: %d of %d left after two seconds" % [int(m.life) if is_instance_valid(m) and not m.dead else 0, int(had)])
	# (in the quiet square, where nothing else can hurt him)
	# (and not the square's lord: his entrance touches nobody, and nobody is hurt in it)
	M._doors._met = true
	spot = M._free_near(lamp + Vector2(6, 5))
	D.ignite(spot, 1.2, 6.0)
	h.unhurt = false
	h.life = h.max_life
	h.world = spot
	h.home = spot
	t = 0.0
	while t < 2.1:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.world = spot
	_is(h.life < h.max_life and h.life > h.max_life * 0.4, "and so does he: %d%% left after two seconds" % int(100.0 * h.life / h.max_life))
	h.unhurt = true
	# THE CLOTHS: clear over a foe under one near him
	var C: Dictionary = D._cloths[1]
	var mid: Vector3 = (C["a"] as Vector3).lerp(C["b"], 0.5)
	var under := Iso.to_world(D._on_cloth(C, 0.5) + Vector2(0, 24))
	await _at(under + Vector2(-0.5, 5.0), 0.2)
	var n = M._monsters.list.filter(func(v): return is_instance_valid(v) and not v.dead)[0]
	n.held_in = true
	n.world = under
	await M._wait(0.4)
	_is(int(C["mat"].get_shader_parameter("n_holes")) > 0, "a cloth %.1f tiles up is clear over a foe under it, %.1f tiles from him" % [mid.z, under.distance_to(h.world)])
	await _snap("under")
	# THE FIRE GOES ON of itself, never onto him, and burns out
	D.fire_held = false
	D.market_lit = true
	# (the market alone: the imps, who set a stall alight themselves, and the raiders, who ride through one, sent to stand)
	for v in M._monsters.list:
		if is_instance_valid(v):
			v.held_in = true
	D._packs = {}
	await _at(amid, 0.1)
	var most := 0
	var near := 99.0
	t = 0.0
	while t < 45.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var on: int = D._stalls.filter(func(v): return v["fire"] != null).size()
		most = maxi(most, on)
		for v in D._stalls:
			if v["fire"] != null and v["fire"]["t"] < 0.1:
				near = minf(near, v["at"].distance_to(h.world))
	var burnt: int = D._stalls.filter(func(v): return v["state"] == 2).size()
	_is(burnt >= 4 and most <= D.AT_ONCE and near >= 5.0, "in 45 s %d stalls burnt out, %d at once at most, none caught nearer him than %.1f; %d of %d cloths left" % [burnt, most, near, D._cloths.size(), D.land["cloths"].size()])


func _cost() -> void:
	h.unhurt = true
	await M._wait(1.0)
	for q in [["the pool", _way(way_long * 0.4)], ["the bazaar", Vector2((float(D.land["bazaar"][0]) + float(D.land["bazaar"][2])) / 2.0, (float(D.land["bazaar"][1]) + float(D.land["bazaar"][3])) / 2.0)], ["the bazaar burning", Vector2((float(D.land["bazaar"][0]) + float(D.land["bazaar"][2])) / 2.0, (float(D.land["bazaar"][1]) + float(D.land["bazaar"][3])) / 2.0 + 1.0)]]:
		await _at(q[1], 24.0 if q[0] == "the bazaar burning" else 1.5)
		var times: Array = []
		var draws := 0.0
		var last := Time.get_ticks_usec()
		for i in 60:
			await M.get_tree().process_frame
			var now := Time.get_ticks_usec()
			if i >= 10:
				times.append((now - last) / 1000.0)
				draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
			last = now
		times.sort()
		var held := 0.0
		for k in D._blocks:
			for t in [D._blocks[k]["nodes"][0].texture, D._blocks[k]["nodes"][-1].texture]:
				held += t.get_width() * t.get_height()
		var fixed := 0.0
		for t in [D._kit_sheet, D._flame, D._halo, D._tones, D._cloths[0]["node"].texture if not D._cloths.is_empty() else D._halo]:
			fixed += t.get_width() * t.get_height() * (1 if t.get_image().get_format() == Image.FORMAT_L8 else 4)
		var t0 := Time.get_ticks_usec()
		for i in 40:
			D._process(0.0001)
		var own := (Time.get_ticks_usec() - t0) / 40000.0
		print("TOWN COST   the town's own script %.2f ms a frame; the ground's pictures held at %s" % [own, "a byte a dot" if D._blocks.values()[0]["nodes"][0].texture.get_image().get_format() == Image.FORMAT_L8 else "MORE THAN A BYTE A DOT"])
		print("TOWN COST %s: %d draw calls, a frame %.1f ms (the script's %.1f); %d blocks held, %.1f MB, and %.1f MB of what is always held" % [q[0], int(draws / times.size()), times[times.size() / 2], Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0, D._blocks.size(), held / 1e6, fixed / 1e6])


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


## HE WALKS IT: along the way, at whatever is awake near him; `film`: never standing long.
func _go(film: bool) -> void:
	h.unhurt = film
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
	var all := L.size()
	var long: float = way_long - (3.0 if film else 1.0)
	var s := 1.0
	if film and M._arg("from") != "":
		s = float(M._arg("from"))
		await _at(_way(s), 0.4)
	if film and M._arg("secs") != "":
		film_secs = float(M._arg("secs"))
	var t := 0.0
	var worst := 0
	var falls := 0
	var pots := 0
	var shown := 0.0
	var no_one := 0.0
	var stuck := 0.0
	var last: Vector2 = h.world
	var marks: Array = []
	var lowest := 1.0
	if film:
		M.loot.msgs.clear()
		M._hud.floor_card_for("oasis_town")
		await M._wait(1.5)
	while t < (film_secs if film else (float(M._arg("secs")) if M._arg("secs") != "" else 900.0)):
		await M.get_tree().process_frame
		if not h.alive:
			print("TOWN   he fell at %d s, at %s, %d tiles along" % [int(t), h.world.round(), int(s)])
			break
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		if not film:
			lowest = minf(lowest, h.life / h.max_life)
			if h.life < h.max_life * 0.3:
				# (his flask; past the ones he has, counted)
				h.life = h.max_life
				pots += 1
		var target = null
		var best := (2.6 if film else 9.0)
		var awake := 0
		var seen := 0
		for m in M._monsters.list:
			if not is_instance_valid(m) or m.dead:
				continue
			var d: float = m.world.distance_to(h.world)
			if m.visible and d < 19.0:
				seen += 1
			if m.held_in or m.state == "sleep":
				continue
			if not m.boss:
				awake += 1
			# (never one beyond a wall: he would run at the wall for ever)
			if d < best and M.map.walkable(floori(m.world.x), floori(m.world.y)) and M._monsters.sees(h.world, m.world):
				best = d
				target = m
		worst = maxi(worst, awake)
		if seen > 0:
			shown += dt
		else:
			no_one += dt
		var p := _way(s)
		while s < long and p.distance_to(h.world) < (3.4 if film else 1.6):
			s += 0.4
			p = _way(s)
		if s >= long and p.distance_to(h.world) < 1.5 and (film or awake == 0):
			break
		var close: bool = target != null and best < 1.7 + float(target.r)
		h.auto_attack = close
		h.auto_whirl = close
		var go: Vector2 = p - h.world
		if not film and target != null:
			go = Vector2.ZERO if close else target.world - h.world
			if close:
				h._turn((target.world - h.world).normalized())
		elif film and close and fmod(t, 4.0) < (1.4 if Rect2(D.land["bazaar"][0], D.land["bazaar"][1], float(D.land["bazaar"][2]) - float(D.land["bazaar"][0]), float(D.land["bazaar"][3]) - float(D.land["bazaar"][1])).has_point(h.world) else 0.6):
			go = Vector2.ZERO
			h._turn((target.world - h.world).normalized())
		# (round what stands before him)
		if go.length() > 0.1:
			var w := go.normalized()
			for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
				var v := w.rotated(a if stuck < 1.0 else a + 1.2)
				if M.map.fits(h.world.x + v.x * 0.9, h.world.y + v.y * 0.9, 0.3) and M.map.fits(h.world.x + v.x * 1.8, h.world.y + v.y * 1.8, 0.3):
					w = v
					break
			_push(w)
		else:
			_push(Vector2.ZERO)
		stuck = stuck + dt if go.length() > 0.1 and h.world.distance_to(last) < 0.02 else maxf(0.0, stuck - dt * 2.0)
		if stuck > 3.0:
			_is(false, "stuck at %s going for %s" % [h.world, p])
			await M._snap_plain(dir + "/stuck.png")
			stuck = 0.0
			s += 3.0
		last = h.world
		if not film and int(t / 10.0) != int((t - dt) / 10.0) and t > 60.0:
			print("TOWN   .. %d s at %s, %d along, life %d, %d awake, after %s" % [int(t), h.world.round(), int(s), int(100.0 * h.life / h.max_life), awake, "nobody" if target == null else "%s (%s) at %s, %.1f off, life %d, %s" % [target.name_ if "name_" in target else target.kind, target.state, target.world.round(), best, int(target.life), "held" if target.held_in else "free"]])
		if marks.size() < int(s / 40.0):
			marks.append("%d tiles at %d s" % [marks.size() * 40 + 40, int(t)])
			print("TOWN   %s, %d still up" % [marks[-1], M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()])
	_push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	var dead := 0
	for m in L:
		if not is_instance_valid(m) or m.dead:
			dead += 1
	print("TOWN walked to the square in %d s (%s); %d of %d fallen; %d awake at once at most; a monster in sight %d%% of the time; flasks %d, lowest life %d%%" % [int(t), ", ".join(marks), dead, all, worst, int(100.0 * shown / maxf(0.1, shown + no_one)), pots, int(lowest * 100)])
	if film:
		await M._wait(2.5)


