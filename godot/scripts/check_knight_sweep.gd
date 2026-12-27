## THE KING'S KNIGHT'S LOW SWEEP IN THE GAME (`--only=knightsweep --part=...`; act3/kknight.gd SWEEP), on floor 19:
##   sides  a knight and one without his banner, from each of the eight sides, in the sweep and in the cleave: stills, cut out round him (tools/knight_sweep_page.py lays them)
##   rules  who is struck and who is not: a hero who stands still, all round him and at every distance; a small one and a barrel in the way; how much it takes
##   use    three minutes of one knight against the Warrior up close, and against the Ranger who keeps his distance: how often he makes each blow
##   hand   how much life a middling hand (it sees a blow 0.6 s after it begins) loses to two knights at level 19, with the sweep and without (`--fights=`); `--who=` one of the two heroes
##   film   (with --write-movie) a hero who fights a knight in the hall
extends RefCounted

const KN := preload("res://scripts/act3/kknight.gd")
const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
var M
var h
var dir := ""
var n := 0
var bad := 0


func _arg(k: String, d := "") -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.trim_prefix("--%s=" % k)
	return d


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print(("  ok  " if ok else "  NO  ") + what)


func _frame() -> void:
	await M.get_tree().process_frame


func _open(near := Vector2.INF) -> Vector2:
	var best := Vector2.ZERO
	var most := -1.0
	for ty in range(8, M.map.h - 8, 2):
		for tx in range(8, M.map.w - 8, 2):
			if not M.map.walkable(tx, ty):
				continue
			var got := 0.0
			for dy in range(-6, 7, 2):
				for dx in range(-6, 7, 2):
					if M.map.fits(tx + dx + 0.5, ty + dy + 0.5, 0.4):
						got += 1.0
			if near != Vector2.INF:
				got -= Vector2(tx, ty).distance_to(near) * 0.4
			if got > most:
				most = got
				best = Vector2(tx + 0.5, ty + 0.5)
	return best


func _empty() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()
	if M._monsters.perils != null:
		M._monsters.perils.list.clear()


func _knight(at: Vector2, face: Vector2, form := 0):
	var G = M._monsters
	if not G._plain.has("kknight"):
		G._plain["kknight"] = G.fresh_plain("kknight")
	G._plain["kknight"]["form"] = form
	G._plain["kknight"]["figure"] = "kknight" if form == 0 else "kknight_1"
	return G.call_up("kknight", at, 900, face.normalized())


func _hero(cls: String) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 19))
	M.loot.derive()
	await M.go_to("floor19", "down")
	await M._wait(1.0)
	M.sight.see_all()
	M.loot.taught = true
	h.walked = 999.0
	# (else the empty stick has the last word over `auto_dir`)
	if M._touch != null:
		M._touch.on = false
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	match _arg("part", "rules"):
		"sides":
			await _sides()
		"use":
			await _use()
		"hand":
			await _hands()
		"film":
			await _film()
		_:
			await _rules()
	print("KNIGHTSWEEP %s: %d checks, %d wrong" % [_arg("part", "rules"), n, bad])


# ---------------------------------------------------------------------------------------------------------------- THE STILLS
func _sides() -> void:
	await _hero("warrior")
	var c := _open(Vector2(51.5, 32.5))
	h.world = c
	await M._wait(4.0)
	for form in [0, 1]:
		for k in 8:
			_empty()
			h.world = c
			h.visible = false
			await M._wait(0.1)
			# (the pictures' own order: 0 the front turned right, and so round)
			var f := Vector2.RIGHT.rotated(k * PI / 4.0)
			var m = _knight(c, f, form)
			for i in 6:
				await _frame()
			for at in [["sweep", 27, 0], ["sweep", 33, 1], ["sweep", 36, 2], ["sweep", 50, 3], ["attack", 28, 4], ["attack", 34, 5]]:
				M._monsters.set_process(false)
				M._monsters.perils.list.clear()
				m.state = "chase"
				m.world = c
				m.face = f
				m.guards["slept"] = false
				m.guards["woke"] = -1.0
				m._set_list(at[0], true)
				m._anim_t = float(at[1]) / 30.0 + 0.001
				if at[0] == "sweep" and at[1] >= 33:
					M._monsters.perils.list.append({"kind": "a1", "a1": "kknight:cut", "x": c.x, "y": c.y, "fx": f.x, "fy": f.y, "t": (float(at[1]) - 32.0) / 30.0, "hit": 0.0, "dur": 9.0, "dmg": 0.0, "done": 0, "a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0, "hand": 1, "src": m, "by": m.blow(), "fig": m.art})
				m._place()
				m._show()
				m.queue_redraw()
				M._monsters.perils.queue_redraw()
				await _frame()
				await RenderingServer.frame_post_draw
				var im: Image = M.get_viewport().get_texture().get_image()
				var s: Vector2 = m.get_global_transform_with_canvas() * Vector2.ZERO
				if m._sprite != null:
					s = m._sprite.get_canvas_transform() * Iso.to_screen(c.x, c.y)
				im.save_png("%s/side_%d_%d_%d.png" % [dir, form, k, at[2]])
				if form == 0 and k == 0 and at[2] == 0:
					print("AT %d %d of %s" % [s.x, s.y, im.get_size()])
			M._monsters.set_process(true)


# ---------------------------------------------------------------------------------------------------------------- WHO IS STRUCK
## One sweep of a knight at `c` facing `f`, the hero standing still at `at`: what it took of him, of his whole life.
func _once(m, c: Vector2, f: Vector2, at: Vector2, act := 1) -> float:
	m.world = c
	m.face = f
	m._cd = 99.0
	h.world = at
	h.life = h.max_life
	h.barrier = 0.0
	h._invuln = 0.0
	h.knock(Vector2.ZERO, 0.0)
	h.blow_log = []
	m.h2.start_act(m, m.h2.acts(), act, h)
	# (he turns to whom he strikes: here he is held the way asked for)
	m.face = f
	var long := 0.0
	while m.h2.act != null and long < 4.0:
		if m.h2.act["t"] < 1.0:
			h.world = at
			m.face = f
			m.world = c
		await _frame()
		long += M.get_process_delta_time()
	# (what his barrier took of it too)
	var took := 0.0
	for lb in h.blow_log:
		if not lb.get("dodged", false):
			took += float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0))
	h.blow_log = null
	return took / h.max_life


func _rules() -> void:
	await _hero("warrior")
	var c := _open(Vector2(51.5, 32.5))
	_empty()
	h.unhurt = false
	h.practice = true
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	h.stats["thorns"] = 0.0
	h.auto_attack = false
	var m = _knight(c, Vector2(1, 0))
	m.max_life = 1e6
	m.life = 1e6
	for i in 10:
		await _frame()
	_line(m.art.has("sweep") and absf(m.art.length("sweep") - 76.0 / 30.0) < 0.01, "his pictures have the sweep, %.2f s" % m.art.length("sweep"))
	# (ALL ROUND HIM, at three distances, from the way he faces; the way he faces itself by turns)
	var wrong := []
	var hit := []
	for k in 16:
		var f := Vector2.RIGHT.rotated(deg_to_rad([0, 45, 90, 135, 180, 225, 270, 315][k % 8]))
		var deg := -180.0 + 22.5 * k
		for r in [0.7, 2.2, 3.4]:
			var at := KN.beside(c, f, 1, cos(deg_to_rad(deg)) * r, sin(deg_to_rad(deg)) * r)
			var took: float = await _once(m, c, f, at)
			var should: bool = absf(deg) <= 90.0 and r <= KN.blade_out(deg) + 0.3
			if absf(absf(deg) - 90.0) > 1.0 and (took > 0.0) != should:
				wrong.append([deg, r, took])
			if took > 0.0:
				hit.append(took)
	_line(wrong.is_empty(), "48 places all round him: struck before him and at his sides, not behind him%s" % ("" if wrong.is_empty() else ": wrong at %s" % [wrong]))
	var far: float = await _once(m, c, Vector2(1, 0), c + Vector2(4.9, 0))
	_line(far == 0.0, "five tiles before him: not struck")
	hit.sort()
	var cleave: float = await _once(m, c, Vector2(1, 0), c + Vector2(4.0, 0), 0)
	print("    it takes %.0f of 100 of a Warrior's life at level 19 (from %.0f to %.0f); one cleave took %.0f" % [100.0 * hit[hit.size() / 2], 100.0 * hit[0], 100.0 * hit[-1], 100.0 * cleave])
	# (A SMALL ONE OF HIS OWN, and a barrel)
	var G = M._monsters
	var x = G.call_up("xbow", c + Vector2(2.0, -1.0), 901, Vector2(1, 0))
	print("    a crossbowman is %.2f round" % x.r)
	var x0: Vector2 = x.world
	var xl: float = x.life
	x._cd = 99.0
	await _once(m, c, Vector2(1, 0), c + Vector2(-3, 0))
	_line(x.world.distance_to(x0) > 0.8 and x.life == xl, "a crossbowman in the way is thrown %.1f tiles, and not hurt" % x.world.distance_to(x0))
	var b := {}
	for p in M.map.props:
		if p["kind"] == "barrel" or p["kind"] == "urn":
			if int(p.get("state", 1)) == 0:
				b = p
				break
	if b.is_empty():
		print("    no barrel and no urn on this floor")
	else:
		var bw := Vector2(b["x"], b["y"])
		await _once(m, bw - Vector2(2.2, 0.0), Vector2(1, 0), bw + Vector2(-5, 0))
		_line(int(b["state"]) == 1, "a %s in the way is broken" % b["kind"])
	# (THE TALLY OF HIS CHOICE: never twice running)
	h.unhurt = true


# ---------------------------------------------------------------------------------------------------------------- HOW OFTEN
func _go(d: Vector2) -> void:
	h.auto_dir = d


var _flee := Vector2.ZERO
func _thumbs(keep: float) -> void:
	var best = null
	var bd := 1e9
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < bd:
			bd = m.world.distance_to(h.world)
			best = m
	_go(Vector2.ZERO)
	h.auto_attack = false
	if best == null:
		return
	var to: Vector2 = best.world - h.world
	if bd > keep + 0.4:
		_go(Iso.to_screen(to.x, to.y).normalized())
	elif bd < keep - 1.2:
		# (the way that leads him furthest from it, as far as it is open; the one he is on kept while it is nearly as good)
		var w := -to.normalized()
		var top := -1e9
		for k in 24:
			var u := Vector2.RIGHT.rotated(TAU * k / 24.0)
			var s := 0.0
			while s < 6.0 and M._monsters.clear(h.world.x + u.x * (s + 0.4), h.world.y + u.y * (s + 0.4), 0.3):
				s += 0.4
			var near := 1e9
			for q in 6:
				near = minf(near, best.world.distance_to(h.world + u * s * (q + 1) / 6.0))
			var v: float = best.world.distance_to(h.world + u * s) + 0.8 * near + 0.5 * u.dot(_flee)
			if v > top:
				top = v
				w = u
		_flee = w
		_go(Iso.to_screen(w.x, w.y).normalized())
	else:
		h._turn(to.normalized())
		h.auto_attack = true


func _use() -> void:
	for who in [["warrior", 1.5], ["ranger", 6.0]]:
		if not _arg("who", "warrior,ranger").contains(who[0]):
			continue
		await _hero(who[0])
		_empty()
		h.unhurt = true
		var c0 := _open(Vector2(51.5, 32.5))
		h.world = c0
		var m = _knight(M._free_near(c0 + Vector2(5, 0)), Vector2(-1, 0))
		m.max_life = 1e7
		m.life = 1e7
		var did := {}
		var last := ""
		var twice := 0
		var was = null
		var t := 0.0
		var off := 0.0
		var due := 30.0
		while t < float(_arg("long", "180")):
			await _frame()
			var dt: float = M.get_process_delta_time()
			t += dt
			off += dt * m.world.distance_to(h.world)
			if not m.thrown.is_empty():
				m.thrown = {}
			# (every half minute both back in the middle of the hall: he who keeps away ends in a dead end else)
			if t > due and m.h2.act == null:
				due += 30.0
				h.world = c0
				m.world = M._free_near(c0 + Vector2(5, 0))
			_thumbs(who[1])
			if _arg("trace") == "1" and fmod(t, 2.0) < dt and t < 30.0:
				print("    t %.0f hero %s dir %s attack %s act '%s' knight %s off %.1f paused %s touch %s" % [t, h.world, h.auto_dir, h.auto_attack, h._act, m.world, m.world.distance_to(h.world), M.get_tree().paused, M._touch.on if M._touch != null else null])
			var a = m.h2.act
			if a != null and not is_same(a, was):
				var id := str(m.h2.acts()[int(a["i"])]["id"]).get_slice(":", 1)
				did[id] = int(did.get(id, 0)) + 1
				twice += 1 if id == "sweep" and last == "sweep" else 0
				last = id
			was = a
		_go(Vector2.ZERO)
		h.auto_attack = false
		_line(twice == 0, "three minutes against the %s (%.1f tiles off on the whole): %s; the sweep never twice running" % [who[0].capitalize(), off / t, did])


# ---------------------------------------------------------------------------------------------------------------- A MIDDLING HAND
const REACT := 0.6


## Whether `p` is where the blow `m` is making will strike.
func _struck_at(m, p: Vector2) -> bool:
	var a = m.h2.act
	if a == null:
		return false
	var A: Dictionary = m.h2.acts()[int(a["i"])]
	if float(a["t"]) > float(A["hit"]) + 0.12:
		return false
	match str(A["id"]):
		"kknight:cleave":
			return KN.on_crack(m.world, m.face, p)
		"kknight:sweep":
			var r := KN.from_figure(m.world, m.face, 1, p)
			return absf(rad_to_deg(r.angle())) < 100.0 and r.length() < KN.blade_out(rad_to_deg(r.angle())) + 0.4
		_:
			var w := KN.beside(m.world, m.face, 1, 1.08, 0.76)
			return p.distance_to(w) < 2.5


func _hands() -> void:
	var fights := int(_arg("fights", "8"))
	for who in [["warrior", 1.5], ["ranger", 6.0]]:
		if not _arg("who", "warrior,ranger").contains(who[0]):
			continue
		for on in [false, true]:
			var lost := 0.0
			var time := 0.0
			var falls := 0
			var tally := {}
			for i in fights:
				seed(4000 + i)
				await _hero(who[0])
				_empty()
				KN.KNIGHT_SWEEP = on
				h.unhurt = false
				h.practice = true
				h.stats["dodge"] = 0.0
				h.stats["block_chance"] = 0.0
				h.world = _open(Vector2(51.5, 32.5))
				var two := [_knight(M._free_near(h.world + Vector2(5, 0)), Vector2(-1, 0)), _knight(M._free_near(h.world + Vector2(0, 5.5)), Vector2(0, -1))]
				h.blow_log = []
				var t := 0.0
				var out := 0.0
				var way := Vector2.ZERO
				while t < 60.0 and two.any(func(m): return is_instance_valid(m) and not m.dead):
					await _frame()
					var dt: float = M.get_process_delta_time()
					t += dt
					if not h.alive:
						falls += 1
						if h.has_method("revive"):
							h.revive(1.0)
					h.life = h.max_life
					_thumbs(who[1])
					out -= dt
					for m in two:
						if not is_instance_valid(m) or m.dead or m.h2 == null or m.h2.act == null or float(m.h2.act["t"]) < REACT or not _struck_at(m, h.world):
							continue
						# (the nearest way out of it, on foot; and a roll, half the times he thinks of it)
						var best := 9.0
						for k in 16:
							var w := Vector2.RIGHT.rotated(TAU * k / 16.0)
							var s := 0.0
							while s < best and _struck_at(m, h.world + w * s):
								s += 0.15
							if s < best and M._monsters.clear(h.world.x + w.x * minf(s, 1.0), h.world.y + w.y * minf(s, 1.0), 0.3):
								best = s
								way = w
						out = 0.1
						if not m.h2.act.has("rolled"):
							m.h2.act["rolled"] = true
							if randf() < 0.5:
								h.auto_roll = h.world + way * 2.5
					if out > 0.0:
						h.auto_attack = false
						_go(Iso.to_screen(way.x, way.y).normalized())
				time += t
				for lb in h.blow_log:
					if not lb.get("dodged", false):
						var s: float = (float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0))) / (h.max_life + h.max_barrier)
						lost += s
						var k := str(lb.get("fm", lb.get("kind", "?")))
						tally[k] = snappedf(float(tally.get(k, 0.0)) + s, 0.01)
				h.blow_log = null
				_go(Vector2.ZERO)
				h.auto_attack = false
				h.unhurt = true
			print("HAND %s, two knights at level 19, the sweep %s: %d fights, %.0f s each, %.0f of 100 of his life lost in a fight, %.1f a second; he fell %d times; by blow (shares of a life, all fights) %s" % [who[0], "in" if on else "out", fights, time / fights, 100.0 * lost / fights, 100.0 * lost / time, falls, tally])
	KN.KNIGHT_SWEEP = true


# ---------------------------------------------------------------------------------------------------------------- THE FILM
var _dared := false
func _film() -> void:
	await _hero(_arg("cls", "warrior"))
	_empty()
	h.unhurt = false
	h.practice = true
	h.stats["dodge"] = 0.0
	var c := _open(Vector2(51.5, 32.5))
	h.world = c
	var two := [_knight(M._free_near(c + Vector2(4.0, -4.0)), Vector2(-1, 0))]
	# (staged: they have life for the whole film)
	for m in two:
		m.max_life *= 4.0
		m.life = m.max_life
	seed(int(_arg("seed", "3")))
	print("FILM FROM %d" % Engine.get_frames_drawn())
	var t := 0.0
	var way := Vector2.ZERO
	var out := 0.0
	while t < float(_arg("long", "24")):
		await _frame()
		var dt: float = M.get_process_delta_time()
		h.life = maxf(h.life, h.max_life * 0.4)
		t += dt
		# (he fights beside it, as one sees the two of them, not before it or behind)
		if is_instance_valid(two[0]) and not two[0].dead:
			var k = two[0]
			var side := Vector2(1, -1).normalized()
			if (h.world - k.world).dot(side) < 0.0:
				side = -side
			var spot: Vector2 = k.world + side * 1.9
			var on: bool = spot.distance_to(h.world) < 0.5
			_go(Vector2.ZERO if on else Iso.to_screen(spot.x - h.world.x, spot.y - h.world.y).normalized())
			h.auto_attack = on
			if on:
				h._turn((k.world - h.world).normalized())
		out -= dt
		for m in two:
			if is_instance_valid(m) and not m.dead and m.h2 != null and m.h2.act != null:
				var id := str(m.h2.acts()[int(m.h2.act["i"])]["id"])
				if not m.h2.act.has("told"):
					m.h2.act["told"] = true
					print("FILM %.2f %s" % [t, id])
				# (staged: the first sweep finds him, out of the others he steps)
				if not m.h2.act.has("dare"):
					m.h2.act["dare"] = id == "kknight:sweep" and not _dared
					_dared = _dared or id == "kknight:sweep"
				if float(m.h2.act["t"]) > 0.55 and not m.h2.act["dare"] and _struck_at(m, h.world):
					var best := 9.0
					for k in 16:
						var w := Vector2.RIGHT.rotated(TAU * k / 16.0)
						var s := 0.0
						while s < best and _struck_at(m, h.world + w * s):
							s += 0.15
						if s < best and M._monsters.clear(h.world.x + w.x * minf(s, 1.0), h.world.y + w.y * minf(s, 1.0), 0.3):
							best = s
							way = w
					out = 0.12
		if _arg("trace") == "1" and two[0].h2 != null and two[0].h2.act != null and fmod(t, 0.2) < dt:
			print("    %.2f act %.2f dare %s out %.2f hero %s move '%s' life %.0f" % [t, two[0].h2.act["t"], two[0].h2.act.get("dare"), out, h.world, h._act, h.life])
		if out > 0.0:
			h.auto_attack = false
			_go(Iso.to_screen(way.x, way.y).normalized())
	_go(Vector2.ZERO)
	h.auto_attack = false
