## THE OPEN DUNES' CHECKS AND PICTURES (`--only=dunes --desert=1 --place=dunes --shots=<dir> --phone=1266x585 --touch=1`), by `--dunes=`:
##   stills   (or none given) pictures: where he comes in, the crest, the hollow, behind the giant, the soft sand, the bowl
##   rules    everything reached; the banks carry him back; the soft sand; the packs held, poured and risen; the floor's encounters' places
##   play     `--trial=10`: a hero as the level select makes him walks and fights it to the bowl: how long, how many awake at once
##   film     about a minute from his first step to the bowl through the hordes (with --write-movie)
##   cost     the worst screens' draw calls and frame times (`--costat=dunes` or a floor's name, beside it on the same machine)
##   over     the whole floor from above
##   waits    a pack of raiders, one of jackals: waiting, noticing him, up
##   giant    each of the great stones in turn, the hero before it: one picture each (`--stones=0,5,8` those alone)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h
var D
var dir := ""
var _bad := 0


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("DUNES %s %s" % ["OK" if ok else "WRONG", what])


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
	var what: String = M._arg("dunes")
	if what == "cost":
		await _cost()
		return
	if M.desert == null:
		await M._wait(0.5)
		M.go_to("dunes", "start")
		await M._wait(1.5)
	D = M.desert
	if D == null:
		print("DUNES WRONG: the switch is off (--desert=1 --place=dunes)")
		return
	match what:
		"rules": await _rules()
		"play": await _go(false)
		"film": await _go(true)
		"over": await _over()
		"lanes": await _lanes()
		"giant": await _giant()
		"waits": await _waits()
		_: await _stills()
	print("DUNES DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


## His thumb on the stick, the way `w` (tiles) lies on the screen; none, let go.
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


func _at(p: Vector2, secs := 1.2) -> void:
	h.world = M._free_near(p)
	h.home = h.world
	D._stream(true)
	await M._wait(secs)


func _stills() -> void:
	h.unhurt = true
	h.world = Vector2(D.land["spots"]["start"][0], D.land["spots"]["start"][1])
	await M._wait(5.0)
	h.life = h.max_life
	await M._snap_plain(dir + "/entrance.png")
	var long: float = D.land["way_long"]
	await _at(_way(104.0), 1.3)
	await M._snap_plain(dir + "/crest.png")
	await _at(Vector2(D.land["spots"]["middle"][0], D.land["spots"]["middle"][1]), 1.0)
	await M._snap_plain(dir + "/hollow.png")
	# (behind the giant: the nearest place he can stand from which one covers him)
	var c := Vector2(D.land["spots"]["middle"][0], D.land["spots"]["middle"][1])
	for k in 900:
		var p: Vector2 = c + Vector2.from_angle(k * 2.4) * (2.0 + k * 0.015)
		if M.map.fits(p.x, p.y, 0.4) and D._behind(p, 8.0) and D._behind(p + Vector2(0.5, -0.5), 8.0) and D._behind(p + Vector2(-0.5, 0.5), 8.0) and D._giant_boxes.any(func(b): return b[0].grow(-60.0).has_point(D.on_screen(p) - Vector2(0, 30)) and float(b[1]) > (p.x + p.y) * 16.0 + 40.0):
			await _at(p, 0.8)
			break
	await M._snap_plain(dir + "/behind.png")
	var q: Array = D.land["soft"][3]
	await _at(Vector2(q[0], q[1]), 1.0)
	await M._snap_plain(dir + "/soft.png")
	await _at(_way(long - 9.0), 0.8)
	await M._snap_plain(dir + "/bowl_top.png")
	await _at(Vector2(D.land["spots"]["boss"][0], D.land["spots"]["boss"][1]) + Vector2(-3, 4), 0.9)
	await M._snap_plain(dir + "/bowl.png")


func _waits() -> void:
	h.unhurt = true
	for kind in ["dune_raider", "dune_jackal"]:
		for id in D._packs:
			var P: Dictionary = D._packs[id]
			if P["how"] != "open" or not P["all"].any(func(m): return is_instance_valid(m) and m.kind == kind):
				continue
			var c: Vector2 = P["at"]
			var ways := {}
			for m in P["all"]:
				if m.h2.a1.has("wait"):
					ways[m.h2.a1["wait"]["way"]] = ways.get(m.h2.a1["wait"]["way"], 0) + 1
			var near := 99.0
			for a in 32:
				var p: Vector2 = c + Vector2.from_angle(a * TAU / 32.0) * 14.0
				if M.map.fits(p.x, p.y, 0.4) and D.edge(p.x, p.y) < 0.0 and absf((p - c).x - (p - c).y) < near:
					near = absf((p - c).x - (p - c).y)
					h.world = p
			h.home = h.world
			D._stream(true)
			await M._wait(0.7)
			var cam: Camera2D = M.get_viewport().get_camera_2d()
			cam.offset += D.on_screen(c) - D.on_screen(h.world)
			await M._wait(0.3)
			await M._snap_plain(dir + "/%s_0.png" % kind)
			var up: Array = P["all"].filter(func(m): return is_instance_valid(m) and m.h2.a1.has("wait"))
			var t := 0.0
			var ends := {}
			h.world = c + (h.world - c).normalized() * 9.0
			for k in 60:
				await M.get_tree().process_frame
				t += 1.0 / 30.0
				for m in up:
					if is_instance_valid(m) and not m.held_in and not ends.has(m):
						ends[m] = t
				if k in [8, 16, 26]:
					await M._snap_plain(dir + "/%s_%d.png" % [kind, k])
			cam.offset = Vector2.ZERO
			_is(ends.size() == up.size() and not up.is_empty(), "%s: they wait as %s; %d of %d up, the first at %.2f s, the last at %.2f s" % [kind, ways, ends.size(), up.size(), 0.0 if ends.is_empty() else ends.values().min(), 0.0 if ends.is_empty() else ends.values().max()])
			break


## Before each of the great stones (land.json `stones`), as near below it on the screen as he can stand.
func _giant() -> void:
	h.unhurt = true
	var S: Array = D.land["stones"]
	var some: String = M._arg("stones")
	for i in S.size():
		if some != "" and not some.split(",").has(str(i)):
			continue
		var c := Vector2(S[i][0], S[i][1])
		var best := c + Vector2(4, 4)
		for k in 60:
			var p := c + Vector2(1, 1).normalized().rotated(0.12 * (k % 5 - 2)) * (3.2 + (k / 5) * 0.4)
			if M.map.fits(p.x, p.y, 0.4) and D.edge(p.x, p.y) < 0.0:
				best = p
				break
		await _at(best, 1.6)
		await M._snap_plain(dir + "/stone_%02d.png" % i)


## Every tile he can walk to from where he comes in.
func _flood(from: Vector2) -> Dictionary:
	var seen := {}
	var todo := [Vector2i(from.floor())]
	seen[todo[0]] = true
	while not todo.is_empty():
		var c: Vector2i = todo.pop_back()
		for d in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var n: Vector2i = c + d
			if not seen.has(n) and M.map.walkable(n.x, n.y) and D.edge(n.x + 0.5, n.y + 0.5) < 0.5:
				seen[n] = true
				todo.append(n)
	return seen


func _rules() -> void:
	h.unhurt = true
	var S := _flood(M.map.start)
	var lost := 0
	for m in M._monsters.list:
		if not S.has(Vector2i(m.world.floor())):
			lost += 1
	_is(lost == 0, "%d monsters, %d out of reach" % [M._monsters.list.size(), lost])
	var shut := 0
	for p in M.map.props:
		var near := false
		for dd in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			near = near or S.has(Vector2i(int(p["tx"]), int(p["ty"])) + dd)
		if not near:
			shut += 1
	_is(shut == 0, "%d chests, %d out of reach" % [M.map.props.size(), shut])
	for k in ["word", "home"]:
		var w := Vector2(D.land[k][0], D.land[k][1])
		_is(S.has(Vector2i(w.floor())), "%s reached, at %s" % [k, w])
	var clear := true
	var s := 0.0
	while s < float(D.land["way_long"]):
		var p := _way(s)
		clear = clear and M.map.fits(p.x, p.y, 0.3)
		s += 0.25
	_is(clear, "the way through is clear, %d tiles long" % int(D.land["way_long"]))
	# the floor's own encounters, asked of this ground
	var cr = preload("res://scripts/chained_rare.gd").new()
	cr.map = M.map
	cr.monsters = M._monsters
	cr.hero = h
	cr.loot = M.loot
	cr.main = M
	_is(cr._spot(0.4) != null, "a chained rare has a place to stand")
	cr.free()
	var bells: Dictionary = preload("res://scripts/act2/bells_any.gd").make(M, JSON.parse_string(FileAccess.get_file_as_string(D.DIR + "monsters.json")), RandomNumberGenerator.new(), true)
	_is(not bells.is_empty(), "the bells have a place: %d of them" % (bells["plan"]["bells"].size() if not bells.is_empty() else 0))
	var ar = preload("res://scripts/act1/altar_rooms.gd").new()
	ar.map = M.map
	var gates: Array = ar._spots()
	_is(gates.size() >= 2, "the cult's gate fits at %d places" % gates.size())
	ar.free()
	# the banks: pushed straight up one for six seconds, he gains no more than a few tiles, and let go he is back down
	# (the monsters out of his way for it, and back)
	var stood := {}
	for m in M._monsters.list:
		stood[m] = m.world
		m.world = Vector2(6, 6)
	for k in [30.0, 100.0]:
		var p := _way(k)
		var out := (p - _way(k + 1.0)).orthogonal().normalized()
		await _at(p, 0.1)
		# (where nothing stands between him and it)
		for j in 160:
			var open := true
			for q in 75:
				var w: Vector2 = p + out * q * 0.4
				open = open and (D.edge(w.x, w.y) > 0.5 or M.map.fits(w.x, w.y, 0.4))
			if open:
				break
			p = _way(k + (j / 2) * 0.5)
			out = (p - _way(k + (j / 2) * 0.5 + 1.0)).orthogonal().normalized() * (1.0 if j % 2 == 0 else -1.0)
		h.world = p
		_push(out)
		var most := -9.0
		var t := 0.0
		while t < 6.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			most = maxf(most, D.edge(h.world.x, h.world.y))
		var held_at: Vector2 = h.world
		_push(Vector2.ZERO)
		await M._wait(2.5)
		var end: float = D.edge(h.world.x, h.world.y)
		if most < 0.5:
			var near := []
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 1.5:
					near.append(m.kind)
			print("DUNES   held at %s, pushed %s: a step fits %s; by him %s; down %.0f, slowed %.1f, held %.1f, rooted %.1f" % [held_at, out, M.map.fits(held_at.x + out.x * 0.2, held_at.y + out.y * 0.2, 0.3), near, h.ride_lift, h._slow_t, h.held, h.root_t])
		_is(most > 0.5 and most < 5.0 and end < 0.6, "the bank by %d tiles in: up it %.1f tiles, %.1f after he lets go" % [int(k), most, end])
	for m in stood:
		if is_instance_valid(m):
			m.world = stood[m]
	# the soft sand
	var q: Array = D.land["soft"][1]
	await _at(Vector2(q[0], q[1]), 0.6)
	_is(h.ride_lift < -8.0, "in the soft sand he stands %d picture pixels down" % int(-h.ride_lift))
	await _at(_way(20.0), 0.8)
	_is(h.ride_lift == 0.0, "out of it he stands on the sand")
	# the packs
	var held := 0
	for id in D._packs:
		if not D._packs[id]["out"]:
			held += 1
	_is(held >= 12, "%d packs wait where they are" % held)
	for id in D._packs:
		if D._packs[id]["how"] == "under" and not D._packs[id]["out"]:
			_is(D._packs[id]["all"].all(func(m): return not m.visible), "a pack under the sand is not seen")
			await _at(D._packs[id]["at"], 0.5)
			await M._snap_plain(dir + "/rising.png")
			await M._wait(2.0)
			_is(D._packs[id]["all"].all(func(m): return not is_instance_valid(m) or (m.visible and not m.held_in and m.pop == 0.0)), "and is up round him in two seconds")
			break


## HE WALKS IT: along the way, at whatever is awake near him; `film`: never standing long.
func _go(film: bool) -> void:
	h.unhurt = film
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
	var all := L.size()
	var long: float = D.land["way_long"] - (12.5 if film else 1.0)
	# (`--from=120`: so many tiles along the way he begins)
	var s := maxf(1.0, float(M._arg("from")))
	if s > 1.0:
		await _at(_way(s), 0.2)
	var t := 0.0
	var worst := 0
	var drawn_most := 0
	var held_most := 0.0
	var falls := 0
	var pots := 0
	var shown := 0.0
	var no_one := 0.0
	var stuck := 0.0
	var last: Vector2 = h.world
	var marks: Array = []
	var lowest := 1.0
	if M._arg("lanes") == "0":
		M._monsters.lanes = false
	# (the film ends on the bowl: the boss's stand-in is not in it)
	if film:
		_no_boss()
		M.loot.msgs.clear()
		M._hud.floor_card_for("dunes")
		await M._wait(1.5)
	while t < (100.0 if film else 900.0):
		await M.get_tree().process_frame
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
		var best := (2.6 if film else 5.5)
		var awake := 0
		var seen := 0
		var drawn := 0
		var him: Vector2 = D.on_screen(h.world)
		for m in M._monsters.list:
			if not is_instance_valid(m) or m.dead:
				continue
			var d: float = m.world.distance_to(h.world)
			if m.visible and d < 19.0:
				seen += 1
				var o: Vector2 = (D.on_screen(m.world) - him).abs()
				if o.x < 650.0 and o.y < 330.0:
					drawn += 1
			if m.held_in or m.state == "sleep":
				continue
			if not m.boss:
				awake += 1
			# (what cannot be struck now, a grub under the sand, is not gone after)
			if m.h2 != null and m.h2.has_method("reachable") and not m.h2.reachable(m) and d > 1.2:
				continue
			if d < best and M.map.walkable(floori(m.world.x), floori(m.world.y)):
				best = d
				target = m
		worst = maxi(worst, awake)
		drawn_most = maxi(drawn_most, drawn)
		held_most = maxf(held_most, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
		if seen > 0:
			shown += dt
		else:
			no_one += dt
		var p := _way(s)
		while s < long and p.distance_to(h.world) < (3.4 if film else 1.6):
			s += 0.4
			p = _way(s)
		# (the king himself stands on the last of it)
		if s >= long - 4.0 and p.distance_to(h.world) < 4.5 and (film or target == null):
			break
		var close: bool = target != null and best < 1.7 + float(target.r)
		h.auto_attack = close
		h.auto_whirl = close
		var go: Vector2 = p - h.world
		if not film and target != null:
			go = Vector2.ZERO if close else target.world - h.world
			if close:
				h._turn((target.world - h.world).normalized())
		elif film and close and fmod(t, 4.0) < 1.0:
			go = Vector2.ZERO
			h._turn((target.world - h.world).normalized())
		# (round what stands before him: the giant)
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
		if marks.size() < int(s / 40.0):
			marks.append("%d tiles at %d s" % [marks.size() * 40 + 40, int(t)])
			print("DUNES   %s, %d still up" % [marks[-1], M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()])
	_push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	var dead := 0
	for m in L:
		if not is_instance_valid(m) or m.dead:
			dead += 1
	print("DUNES walked to the bowl in %d s (%s); %d of %d fallen; %d awake at once at most, %d living on his screen at most; %d MB of pictures held at most; a monster in sight %d%% of the time; flasks %d, lowest life %d%%" % [int(t), ", ".join(marks), dead, all, worst, drawn_most, int(held_most), int(100.0 * shown / maxf(0.1, shown + no_one)), pots, int(lowest * 100)])
	if film:
		await M._wait(2.0)


func _no_boss() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			m.held_in = true
			m.set_meta("row_hidden", true)


## The whole floor from above: the camera drawn out, everything of the ground up at once.
func _over() -> void:
	h.unhurt = true
	_no_boss()
	await M._wait(0.6)
	D.set_process(false)
	for k in D._all_blocks:
		if not D._blocks.has(k):
			D._put_block(k, load(D.DIR + "g_%d_%d.png" % [k.x, k.y]))
	M._hud.hide()
	M._mini.hide()
	M.sight.far = 999.0
	M._veil.hide()
	await M._wait(0.3)
	var lo := Vector2(1e9, 1e9)
	var hi := -lo
	for i in M.map.w * M.map.h:
		if M.map.tiles[i] == 1:
			var p := Iso.to_screen(i % M.map.w, i / M.map.w)
			lo = lo.min(p)
			hi = hi.max(p)
	lo -= Vector2(120, 330)
	hi += Vector2(120, 0)
	var vp := SubViewport.new()
	var size := hi - lo
	var k := 2200.0 / size.x
	vp.size = Vector2i(size * k)
	vp.world_2d = M.get_viewport().world_2d
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.canvas_transform = Transform2D(0.0, Vector2(k, k), 0.0, -lo * k)
	M.add_child(vp)
	await M._wait(0.4)
	await RenderingServer.frame_post_draw
	vp.get_texture().get_image().save_png(dir + "/over.png")
	print("DUNES the whole floor, %d x %d picture pixels, at %.2f of its size" % [int(size.x), int(size.y), k])


## THE LANES' COST: sixty of the packs' own round him, all awake and coming, the frame and the monsters' own step with lanes and without,
## turn about, so that both have the same machine.
func _lanes() -> void:
	h.unhurt = true
	# ONE PACK AFTER HIM as he runs straight down the valley, with lanes and without: how wide it comes, and how deep
	for id in [3, 1, 6]:
		var said := ""
		for on in [false, true]:
			await _at(_way(66.0), 0.1)
			D.set_process(false)
			M._monsters.lanes = on
			var P: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.pack_id == id)
			for i in P.size():
				P[i].held_in = false
				P[i].set_meta("row_hidden", false)
				P[i].lane_look = 0.0
				P[i].world = _way(70.0 + 1.1 * (i / 4)) + Vector2(0.8 * (i % 4 - 1.5), 0)
				P[i].wake_up()
			var s := 66.0
			var t := 0.0
			var sum := Vector2.ZERO
			var n := 0
			while t < 6.0:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				while s > 12.0 and _way(s).distance_to(h.world) < 1.5:
					s -= 0.4
				_push(_way(s) - h.world)
				var q: Array = preload("res://scripts/lanes.gd").shape(M._monsters.list, id, h)
				if t > 2.5 and not q.is_empty():
					sum += Vector2(q[0], q[1])
					n += 1
			_push(Vector2.ZERO)
			await M._snap_plain(dir + "/pack%d_%s.png" % [id, "lanes" if on else "file"])
			said += "; %s %.1f wide, %.1f deep" % ["with lanes" if on else "without", sum.x / maxf(1, n), sum.y / maxf(1, n)]
			for m in P:
				m.held_in = true
				m.state = "sleep"
				m.set_meta("row_hidden", true)
		print("DUNES LANES a pack of %s after him down the valley (mean spread, tiles)%s" % [M._monsters.list.filter(func(m): return is_instance_valid(m) and m.pack_id == id)[2].kind, said])
	await _at(_way(150.0), 0.2)
	D.set_process(false)
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
	L.sort_custom(func(a, b): return a.world.distance_squared_to(h.world) < b.world.distance_squared_to(h.world))
	for i in L.size():
		if i < 60:
			L[i].held_in = false
			L[i].set_meta("row_hidden", false)
			L[i].wake_up()
	var T := {true: [], false: []}
	for turn in 8:
		var on := turn % 2 == 0
		M._monsters.lanes = on
		for i in 60:
			L[i].world = M._free_near(h.world + Vector2.from_angle(i * 2.4) * (7.0 + (i % 12) * 0.5))
		var last := Time.get_ticks_usec()
		for f in 36:
			await M.get_tree().process_frame
			var now := Time.get_ticks_usec()
			if f >= 6:
				T[on].append((now - last) / 1000.0)
			last = now
	var ask := {}
	for on in [true, false]:
		T[on].sort()
		M._monsters.lanes = on
		var t0 := Time.get_ticks_usec()
		for k in 50:
			for i in 60:
				preload("res://scripts/lanes.gd").way(L[i], h)
		ask[on] = (Time.get_ticks_usec() - t0) / 50000.0
	M._monsters.lanes = true
	var t1 := Time.get_ticks_usec()
	for k in 50:
		for i in 60:
			L[i].lane_look = 0.0
			preload("res://scripts/lanes.gd").way(L[i], h)
	ask["look"] = (Time.get_ticks_usec() - t1) / 50000.0
	print("DUNES LANES 60 awake: a frame %.1f ms without, %.1f ms with; the way asked for all 60: %.2f ms without, %.2f ms with, %.2f ms were every one to look whether its lane is open that frame (one in six does)" % [T[false][T[false].size() / 2], T[true][T[true].size() / 2], ask[false], ask[true], ask["look"]])


## WHAT A FRAME COSTS on its worst screens: each floor's fights stood in with all awake that a fight there wakes.
func _cost() -> void:
	h.unhurt = true
	var place: String = M._arg("costat")
	if place != "" and place != M.place:
		M.go_to(place, "start")
		await M._wait(2.0)
	D = M.desert
	await M._wait(1.0)
	# (the three places where most monsters stand within a screen of each other)
	var spots: Array = []
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
	for n in 3:
		var best := -1
		var at := Vector2.ZERO
		for m in L:
			if spots.any(func(q): return q.distance_to(m.world) < 25.0):
				continue
			var c := 0
			for o in L:
				if o.world.distance_squared_to(m.world) < 144.0:
					c += 1
			if c > best:
				best = c
				at = m.world
		spots.append(at)
	for at in spots:
		h.world = M._free_near(at)
		h.home = h.world
		if D != null:
			D._stream(true)
			D.wind_held = true
		await M._wait(1.5)
		var runs := [["", 2]] if D == null else [["", 2], [", no wind", 0], [", the desert's own script stopped", 0]]
		for r in runs:
			if D != null:
				D.set_wind(r[1])
				D.set_process(not str(r[0]).contains("stopped"))
			var times: Array = []
			var draws := 0.0
			var last := Time.get_ticks_usec()
			for i in 75:
				await M.get_tree().process_frame
				var now := Time.get_ticks_usec()
				if i >= 15:
					times.append((now - last) / 1000.0)
					draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
				last = now
			times.sort()
			var on := 0
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.visible and m.world.distance_to(h.world) < 16.0:
					on += 1
			print("DUNES COST %s at %s%s: %d monsters by him, %d draw calls, a frame %.1f ms (the script's %.1f), pictures held %d MB" % [M.place, at.round(), r[0], on, int(draws / times.size()), times[times.size() / 2], Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0, int(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)])
		if D != null:
			D.set_process(true)
			var see := Rect2(D.on_screen(h.world) - Vector2(633, 292), Vector2(1266, 584))
			var strips := 0
			for c in D.land["crests"]:
				if see.grow(120.0).has_point(Iso.to_screen(c[0], c[1]) - Vector2(0, c[2])):
					strips += 1
			var prints := 0
			for i in D.PRINTS:
				if see.has_point(D._prints.get_instance_transform_2d(i).origin):
					prints += 1
			var boxes := 0.0
			for b in D._giant_boxes:
				boxes += (b[0] as Rect2).intersection(see).get_area()
			print("DUNES COST   on that screen, thousands of dots each shader is asked for: the ground 739; the giant %d at most; %d prints %d; %d strips of wind %d at most, about a third of them blowing" % [int(boxes / 1000.0), prints, int(prints * 0.54), strips, int(strips * 5.7)])
	print("DUNES DONE")
