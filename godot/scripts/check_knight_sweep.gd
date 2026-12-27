## THE KING'S KNIGHT'S LOW SWEEP IN THE GAME (`--only=knightsweep --part=...`; act3/kknight.gd SWEEP), on floor 19:
##   sides  a knight and one without his banner, from each of the eight sides, in the sweep and in the cleave: stills, cut out round him (tools/knight_sweep_page.py lays them)
##   rules  who is struck and who is not: a hero who stands still, all round him and at every distance; a small one and a barrel in the way; how much it takes
##   use    three minutes of one knight against the Warrior up close, and against the Ranger who keeps his distance: how often he makes each blow
##   hand   how much life a middling hand (it sees a blow 0.6 s after it begins) loses to two knights at level 19, with the sweep and without (`--fights=`); `--who=` one of the two heroes
##   fly    the hero struck off his feet (act3/hero_flung.gd): how far, how long in the air, how high, and when he is his own again, for each hero of `--cls=`; into a wall; killed
##          by it; with `--stills=1` a picture every other frame of it
##   aloft  every hero of `--cls=` thrown each of eight ways, at his highest and on his back; crack: the overhead blow's cleft from four sides; poses: a hero's own
##          pictures, to choose from: stills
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
		"fly":
			await _fly()
		"poses":
			await _poses()
		"aloft":
			await _aloft()
		"crack":
			await _crack()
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


# ---------------------------------------------------------------------------------------------------------------- HE FLIES
const Flung := preload("res://scripts/act3/hero_flung.gd")


## One sweep over the hero at `at`: [tiles he went, seconds with his picture off the floor, the highest, seconds from the blow till he walks again]
func _flight(m, c: Vector2, f: Vector2, at: Vector2, name := "") -> Array:
	m._cd = 99.0
	m.world = c
	h.world = at
	h.face = (c - at).normalized()
	h.life = h.max_life
	h.barrier = 0.0
	h._invuln = 0.0
	m.h2.start_act(m, m.h2.acts(), 1, h)
	m.face = f
	var struck := -1.0
	var from := at
	var t := 0.0
	var air := 0.0
	var high := 0.0
	var free := -1.0
	var i := 0
	while t < 2.6:
		if struck < 0.0:
			h.world = at
			m.face = f
		else:
			# (he pushes his stick all the while, back at the knight: from when does he move by it?)
			var back: Vector2 = Iso.to_screen(c.x - h.world.x, c.y - h.world.y).normalized()
			_go(back)
			h.auto_attack = true
		await _frame()
		t += M.get_process_delta_time()
		if struck < 0.0 and h.has_node("flung"):
			struck = t
			from = at
		if struck >= 0.0 and free < 0.0:
			if h.fling_lift > 0.5:
				air += M.get_process_delta_time()
				high = maxf(high, h.fling_lift)
			if not h.has_node("flung"):
				free = t - struck
				break
		if name != "" and struck >= 0.0 and i % 2 == 0:
			await RenderingServer.frame_post_draw
			var im: Image = M.get_viewport().get_texture().get_image()
			im.save_png("%s/fly_%s_%02d.png" % [dir, name, i])
		i += 1 if struck >= 0.0 else 0
	_go(Vector2.ZERO)
	h.auto_attack = false
	return [0.0, air, high, free, Flung.last.duplicate()]


func _fly() -> void:
	var stills := _arg("stills") == "1"
	for cls in _arg("cls", "warrior").split(","):
		await _hero(cls)
		var c := _open(Vector2(51.5, 32.5))
		_empty()
		h.unhurt = false
		h.practice = true
		h.stats["dodge"] = 0.0
		h.stats["block_chance"] = 0.0
		var m = _knight(c, Vector2(1, 0))
		m.max_life = 1e6
		m.life = 1e6
		for i in 10:
			await _frame()
		if stills:
			for q in [["front", Vector2(1, 0), 0.0], ["side", Vector2(0, 1), 50.0]]:
				await _flight(m, c, q[1], KN.beside(c, q[1], 1, cos(deg_to_rad(q[2])) * 1.8, sin(deg_to_rad(q[2])) * 1.8), "%s_%s" % [cls, q[0]])
			continue
		var all := []
		for k in 8:
			var f := Vector2.RIGHT.rotated(k * PI / 4.0)
			all.append(await _flight(m, c, f, KN.beside(c, f, 1, 1.8, 0.4)))
		var L: Dictionary = all[0][4]
		var ok: bool = all.all(func(a): return absf(float(a[4].get("far", 0.0)) - 3.0) < 0.15 and absf(float(a[4].get("slid", 0.0)) - 0.5) < 0.1 and absf(float(a[4]["air"]) - 0.55) < 0.05 and a[3] > 0.85 and a[3] < 1.05) and h.fling_lift == 0.0 and h.fling_pic.is_empty() and h.scene_pace == 0.0 and h._sprite.rotation == 0.0 and h._sprite.position.x == 0.0
		_line(ok, "%s, eight ways: %.2f to %.2f tiles through the air and %.2f on his back, %.2f s off his feet, his hips %.0f dots up (he stands 58), turned %s degrees, his own again %.2f s after the blow" % [cls, all.map(func(a): return a[4]["far"]).min(), all.map(func(a): return a[4]["far"]).max(), L["slid"], L["air"], L["high"], all.map(func(a): return roundi(a[4]["turned"])), all[0][3]])
		if cls != "warrior":
			continue
		# (INTO A WALL: he stays on the floor's side of it)
		for d in [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)]:
			var wall := Vector2.INF
			for q in 120:
				var x: Vector2 = c + d * 0.2 * q
				if not M.map.fits(x.x, x.y, 0.3):
					wall = x - d * 0.2
					break
			h._knock_t = 0.0
			h.world = wall
			var gone := wall != Vector2.INF and Flung.throw_him(h, wall - d)
			for i in 40:
				await _frame()
			_line(gone and M.map.fits(h.world.x, h.world.y, 0.3) and h.world.distance_to(wall) < 0.6 and bool(Flung.last.get("wall", false)) and not h.has_node("flung"), "thrown at a wall %s: he strikes it and drops at its foot (%.2f tiles)" % [d, h.world.distance_to(wall)])
		# (NOTHING STRIKES HIM till he stands again)
		h.world = c + Vector2(0, 3)
		h._invuln = 0.0
		h._knock_t = 0.0
		h.life = h.max_life
		Flung.throw_him(h, h.world + Vector2(0, 1))
		h.blow_log = []
		while h.has_node("flung"):
			m.harm_hero(h, 5.0)
			await _frame()
		var through: int = h.blow_log.filter(func(b): return not b.get("dodged", false)).size()
		for i in 6:
			await _frame()
		m.harm_hero(h, 5.0)
		_line(through == 0 and h.blow_log.filter(func(b): return not b.get("dodged", false)).size() == 1, "struck again in every picture of it: %d blows came through; one just after he stands: it does" % through)
		h.blow_log = null
		# (STRUCK DOWN BY IT, in the air)
		h.world = c + Vector2(0, 3)
		Flung.throw_him(h, h.world - Vector2(0, 1))
		for i in 5:
			await _frame()
		h.practice = false
		h.life = 0.0
		h.alive = false
		for i in 6:
			await _frame()
		_line(h.fling_lift == 0.0 and h.fling_pic.is_empty() and h.scene_pace == 0.0 and not h.has_node("flung"), "struck down in the air: he lies on the floor, nothing of the throw left on him")
		h.alive = true
		h.life = h.max_life


## (the overhead blow's cleft, as it runs out, stands and shuts: from four of his sides)
func _crack() -> void:
	await _hero("warrior")
	var c := _open(Vector2(51.5, 32.5))
	_empty()
	h.world = c + Vector2(2.0, 2.0)
	h.visible = false
	await M._wait(1.0)
	for k in 4:
		var f := Vector2.RIGHT.rotated([0.0, 90.0, 45.0, 180.0][k] * PI / 180.0)
		var m = _knight(c, f)
		h.world = c + f * 4.0
		for i in 4:
			await _frame()
		m._cd = 99.0
		m.world = c
		m.h2.start_act(m, m.h2.acts(), 0, h)
		m.face = f
		var t := 0.0
		var shot := 0
		while t < 3.5 and shot < 6:
			await _frame()
			t += M.get_process_delta_time()
			m.world = c
			m.face = f
			if t > float(KN.CLEAVE["hit"]) + [0.03, 0.1, 0.3, 1.2, 1.7, 1.95][shot]:
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/crack_%d_%d.png" % [dir, k, shot])
				shot += 1
		_empty()


## (every hero of `--cls=`, thrown each of eight ways: at his highest, and on his back in his dust)
func _aloft() -> void:
	for cls in _arg("cls", "warrior").split(","):
		await _hero(cls)
		var c := _open(Vector2(51.5, 32.5))
		_empty()
		await M._wait(0.4)
		for k in 8:
			var f := Vector2.RIGHT.rotated(k * PI / 4.0)
			h.world = c
			h._knock_t = 0.0
			h.face = -f
			await M._wait(0.1)
			Flung.throw_him(h, c - f)
			var shot := 0
			while h.has_node("flung") and shot < 2:
				await _frame()
				var F = h.get_node("flung") if h.has_node("flung") else null
				if F == null or (shot == 0 and F.t < 0.26) or (shot == 1 and (F.part != "lie" or F.pt < 0.1)):
					continue
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/up_%s_%d_%d.png" % [dir, cls, k, shot])
				shot += 1
			while h.has_node("flung"):
				await _frame()


## (which of a hero's own pictures lies best in the air: his struck list and his falling one, a picture of every sixth of each, `--cls=`)
func _poses() -> void:
	for cls in _arg("cls", "warrior").split(","):
		await _hero(cls)
		_empty()
		h.world = _open(Vector2(51.5, 32.5))
		h.face = Vector2(1, 0)
		await M._wait(0.5)
		# (`--lists=`: others of his, all at once, three pictures of each)
		for l in (Array(_arg("lists").split(",")).map(func(x): return int(x)) if _arg("lists") != "" else [46, 57]):
			for k in 7:
				h.face = Vector2(0, 1) if _arg("left") == "1" else Vector2(1, 0)
				h.fling_pic = [l, minf(k / 6.0, 0.999)]
				await _frame()
				h.fling_pic = [l, minf(k / 6.0, 0.999)]
				await _frame()
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/pose_%s_%d_%d.png" % [dir, cls, l, k])
		h.fling_pic = []
		print("    %s lists %d %d sides %d" % [cls, h.art.count(0, 46), h.art.count(0, 57), h.art.sides()])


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
## A Warrior and a knight, both with the life they have, in the hall: he strikes, rolls out of the first sweep, steps aside from the cleaves, is caught by the second
## sweep and flies, and comes back. (Which blow catches him is said here; the rest is the game's.)
func _film() -> void:
	await _hero(_arg("cls", "warrior"))
	_empty()
	h.unhurt = false
	h.practice = true
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	var at: PackedStringArray = _arg("at", "").split(",")
	var c := Vector2(float(at[0]), float(at[1])) if at.size() == 2 else _open(Vector2(51.5, 32.5))
	var side := Vector2(1, -1).normalized()
	h.world = M._free_near(c - side * 4.6)
	var m = _knight(M._free_near(c), -side)
	seed(int(_arg("seed", "3")))
	print("FILM FROM %d, at %s, his life %.0f, the hero's %.0f" % [Engine.get_frames_drawn(), c, m.life, h.max_life])
	var t := 0.0
	var made := {}
	var was = null
	var id := ""
	var hit_at := -9.0
	var flown := false
	var rest := float(_arg("rest", "0.75"))
	while t < float(_arg("long", "16")):
		await _frame()
		t += M.get_process_delta_time()
		_go(Vector2.ZERO)
		h.auto_attack = false
		if h.has_node("flung") and not flown:
			flown = true
			print("FILM %.2f he flies" % t)
		if flown and h.has_node("flung") and h.get_node("flung").part == "rise" and not made.has("up"):
			made["up"] = 1
			print("FILM %.2f up again; %s" % [t, Flung.last])
		if not is_instance_valid(m) or m.dead:
			if not made.has("dead"):
				made["dead"] = 1
				print("FILM %.2f the knight falls" % t)
			continue
		var a = m.h2.act
		if a != null and not is_same(a, was):
			id = str(m.h2.acts()[int(a["i"])]["id"]).get_slice(":", 1)
			made[id] = int(made.get(id, 0)) + 1
			print("FILM %.2f %s, his life %.0f of %.0f, the hero's %.0f" % [t, id, m.life, m.max_life, h.life])
		was = a
		var d: Vector2 = h.world - m.world
		var T: float = float(a["t"]) if a != null else -1.0
		# (staged too: the banner is left on his back, that the four blows come one after another)
		if m.h2.cds.size() > 2:
			m.h2.cds[2] = 99.0
		if _arg("trace") == "1" and T >= 0.0 and T < 1.4 and fmod(t, 0.1) < M.get_process_delta_time():
			print("TR %.2f T %.2f off %.2f act '%s' roll %s dir %s" % [t, T, d.length(), h._act, h.roll != null and h.roll.active(), h.auto_dir])
		if a != null and id == "sweep" and int(made["sweep"]) == 1 and T > 0.28 and T < 1.35:
			# (out of it: a roll straight off, and on till he is past its point)
			if not a.has("rolled"):
				a["rolled"] = true
				h.auto_roll = h.world + d.normalized() * 3.0
			elif d.length() < 4.9:
				_go(Iso.to_screen(d.x, d.y).normalized())
			continue
		if a != null and id == "cleave" and T > 0.4 and T < 1.3:
			# (a step to the side of the line it cracks, near him)
			var l := Vector2(-m.face.y, m.face.x)
			# (to the side nearer the eye: behind the knight nobody sees him)
			var s := 1.0 if l.x + l.y > 0.0 else -1.0
			var spot: Vector2 = m.world + l * s * 2.0 + m.face * 0.5
			if h.world.distance_to(spot) > 0.3:
				_go(Iso.to_screen(spot.x - h.world.x, spot.y - h.world.y).normalized())
				continue
		# (he fights from the lower left of it, as one sees them: there lies the open floor he is thrown out over)
		var to: Vector2 = m.world + Vector2(-0.3, 1.0).normalized() * 1.8 - h.world
		if to.length() > 0.4:
			_go(Iso.to_screen(to.x, to.y).normalized())
		elif t - hit_at > rest and h._act == "":
			hit_at = t
			h._turn(-d.normalized())
			h.auto_attack = true
	print("FILM %.2f end, his life %.0f, the hero's %.0f" % [t, m.life if is_instance_valid(m) else 0.0, h.life])
	_go(Vector2.ZERO)
