## THE MOUNTAIN'S SECOND HALF ANEW, LOOKED AT AND CHECKED IN THE GAME (--only=mountaintwo; act1/mountain_two.gd MOUNTAIN_TWO_ANEW), at the phone's size.
##   (as check_small_anew.gd does it of the first half)
##   --part=look    each on its own floor: five and fifteen round the hero, asleep and coming on, today's and the new (--who= one of them)
##   --part=rules   the switch off: every one as it was; on: every list as long and as fast, eight sides, life, pace and the blow's moment the same
##   --part=burn    each of them burning, chilled and poisoned
##   --part=off     the switch off, the same dice: three of each, standing, coming, striking, falling: to be held against the same run of the build before
##   --part=marks   what they throw and leave, moment by moment
##   --part=film    each pack asleep; one wakes and strikes, the rest come, the hero mows them (with --write-movie; --who= some of them)
extends RefCounted

const Two := preload("res://scripts/act1/mountain_two.gd")
const Anew := preload("res://scripts/anew.gd")
const Iso := preload("res://scripts/iso.gd")
const Packed := preload("res://scripts/packed.gd")
const WHERE := {"qgolem": "floor6", "crawler": "floor7", "scorpion": "floor8", "deer": "floor9", "spawn": "floor10", "drowned": "floor10"}
var M
var h
var C
var n := 0
var bad: Array = []
var _next := 7000
var _to := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print(("  ok  " if ok else "  NO  ") + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	C = load("res://scripts/check_small_room.gd").new()
	C.M = M
	C.h = h
	var some: Array = Array(str(M._arg("who")).split(",", false))
	if some.is_empty():
		some = WHERE.keys()
	for who in some:
		# (the floor as it is laid today: the ones before it are not in an exported pack)
		var path := "res://assets/%sv3/monsters.json" % WHERE[who]
		if not Packed.has(path):
			path = "res://assets/%s/monsters.json" % WHERE[who]
		var defs: Dictionary = JSON.parse_string(Packed.text(path))["defs"]
		C._d1.merge(defs)
	if M._arg("part") == "film":
		_to = dir
		await _film(some)
		return
	for who in some:
		match M._arg("part"):
			"look":
				await _look(who, dir)
			"burn":
				await _burn(who, dir)
			"marks":
				await _marks(who, dir)
			"off":
				await _off(who, dir)
			_:
				await _rules(who)
	Two.MOUNTAIN_TWO_ANEW = false
	print("MOUNTAINTWO: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


func one(kind: String, at: Vector2, state := "chase"):
	_next += 1
	var m = C.one(kind, at, (h.world - at).normalized() if at.distance_to(h.world) > 0.1 else Vector2(1, 0), state, _next)
	m.art.fetch()
	# (out from under the lip, up out of the water: theirs to do when the game lays them)
	if kind == "crawler":
		m.h2.a1["hid"] = 0
		m.world = at
	elif kind == "drowned":
		m.h2.a1["under"] = 0
		m.world = at
	return m


## Its floor, and there the most open of the places where the game itself lays one of its kind.
func _place(who: String, apart := 0.8) -> void:
	await M.go_to("town", "down")
	await M._wait(0.3)
	await M.go_to(WHERE[who], "down")
	await M._wait(0.8)
	M.sight.see_all()
	var at: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == who:
			at.append(m.world)
	C.clear()
	if at.is_empty():
		at.append(C._wide())
	# (--away=x,y: not near there: a quest's place, its banner over the film)
	if M._arg("away") != "":
		var off := Vector2(float(M._arg("away").get_slice(",", 0)), float(M._arg("away").get_slice(",", 1)))
		at = at.filter(func(p): return p.distance_to(off) > 16.0)
	var best: Vector2 = h.world
	var most := -1
	for p in at.slice(0, 60 if apart < 1.0 else 400):
		var open := 0
		for j in range(-6, 7):
			for i in range(-6, 7):
				if M._monsters.clear(p.x + i * apart, p.y + j * apart, 0.3):
					open += 1
		if open > most:
			most = open
			best = p
	h.world = best
	h._place()
	print("  %s at %s, open %d of 169 (%d places)" % [who, best, most, at.size()])
	await M._wait(1.2)


## Places round him, `count` of them, ring by ring, on open floor.
func _round(count: int, from := 1.7, step := 1.15, gap := 1.45) -> Array:
	var out: Array = []
	var ring := 0
	while out.size() < count and ring < 8:
		var r := from + ring * step
		var k := int(TAU * r / gap)
		for i in k:
			var p: Vector2 = h.world + Vector2.from_angle((i + 0.5 * (ring % 2)) * TAU / k + 0.3 * sin(i * 2.3 + ring)) * (r + 0.22 * sin(i * 5.1 + ring))
			if out.size() < count and M._monsters.clear(p.x, p.y, 0.3):
				out.append(p)
		ring += 1
	return out


func _look(who: String, dir: String) -> void:
	await _place(who)
	# (what the floor says as he comes in, gone by)
	await M._wait(9.0)
	for on in [false, true]:
		Two.MOUNTAIN_TWO_ANEW = on
		for count in [5, 15]:
			C.clear()
			var big: float = {"qgolem": 1.5, "crawler": 1.4, "deer": 1.35, "spawn": 1.2}.get(who, 1.0)
			var at := _round(count, 2.0 * big, 1.45 * big, (2.4 if count == 5 else 1.7) * big)
			for i in at.size():
				var m = one(who, at[i], "sleep" if count == 15 and i % 3 == 0 else "chase")
				m.held_in = true
				m.set_meta("at", at[i])
			await M._wait(1.6)
			for i in M._monsters.list.size():
				var m = M._monsters.list[i]
				m.world = m.get_meta("at")
				m.face = (h.world - m.world).normalized()
				m._place()
				# (some of them standing, some on their way, some in their blow)
				if m.state != "sleep":
					m._set_list(["walk", "idle", "attack", "walk"][i % 4])
					m._anim_t = 0.42 if i % 4 == 2 else i * 0.13
				m._show()
			await _shot("%s/%s_%d_%s.png" % [dir, who, count, "new" if on else "today"])
	print("  %s: looked at" % who)


func _off(who: String, dir: String) -> void:
	seed(77)
	await C._floor(WHERE[who])
	seed(78)
	_next = 7000
	var all := []
	for i in 3:
		var m = one(who, h.world + Vector2(-3.4 + 0.5 * i, 2.6 * (i - 1)))
		m.max_life = 200.0
		m.life = 200.0
		all.append(m)
	for k in 240:
		await M.get_tree().process_frame
		if k == 200:
			for m in all:
				m.life = 1.0
				m.hurt(9.0)
		if k % 30 == 29:
			await _shot("%s/off_%s_%03d.png" % [dir, who, k])
	print("  %s: off" % who)


## Its great move wanted now.
func _great(m) -> void:
	if m.h2 != null and m.h2.cds.size() > 1:
		m.h2.cds[1] = 0.0


## What they throw and leave, by the game's own moves at a hero who cannot be hurt.
func _marks(who: String, dir: String) -> void:
	await _place(who)
	Two.MOUNTAIN_TWO_ANEW = true
	C.clear()
	var far: float = {"qgolem": 7.5, "crawler": 1.4, "scorpion": 3.5, "deer": 6.5, "spawn": 2.0, "drowned": 1.8}[who]
	var m = one(who, h.world - Vector2(far, 0))
	m.max_life = 1e5
	m.life = 1e5
	var from: Vector2 = m.world
	var went := false
	var had := {}
	for k in 420:
		# (the great one of its two moves first, from where it was put)
		went = went or m.state == "act"
		if not went and k > 3:
			_great(m)
			if far > 5.0:
				m.world = from + (h.world - from).normalized() * 2.0
		await M.get_tree().process_frame
		for p in M._monsters.perils.list:
			for key in p:
				if str(key).begins_with("fx_two") and p[key] != null and is_instance_valid(p[key]) and p[key].visible:
					had[str(p["a1"])] = int(had.get(str(p["a1"]), 0)) + 1
		if k % 6 == 0 and k < 330:
			await _shot("%s/marks_%s_%03d.png" % [dir, who, k])
	print("  %s: marks of its own seen, in frames: %s" % [who, had])


func _burn(who: String, dir: String) -> void:
	await _place(who)
	Two.MOUNTAIN_TWO_ANEW = true
	C.clear()
	var at := _round(6, 2.0)
	for i in at.size():
		var m = one(who, at[i])
		m.held_in = true
		m.max_life = 1e5
		m.life = 1e5
	await M._wait(1.6)
	for i in M._monsters.list.size():
		var m = M._monsters.list[i]
		if i % 3 == 0:
			m.set("burn_t", 6.0)
		elif i % 3 == 1:
			m.set("chill_t", 6.0)
		else:
			m.set("poison_t", 6.0)
	await M._wait(0.7)
	var over := 0
	for id in M.fx.figures._tints if M.fx.get("figures") != null else {}:
		var o = M.fx.figures._tints[id]
		if is_instance_valid(o) and o.visible:
			over += 1
			_line(o.material != M.fx.figures._flat_material(), "%s: what lies over it is cut to its outline" % who)
	print("  %s: %d with a colour over them" % [who, over])
	await _shot("%s/burn_%s.png" % [dir, who])


func _rules(who: String) -> void:
	await C._floor(WHERE[who])
	var got := {}
	var was = null
	var stood: Vector2 = h.world
	for on in [false, true]:
		Two.MOUNTAIN_TWO_ANEW = on
		C.clear()
		# (a twister drags him off: back to where he stood)
		h.world = stood
		h._place()
		var a = one(who, h.world + Vector2(3, 0), "sleep")
		if not on:
			was = a.art
			_line(not a.has_meta("two") and not a.art.has_meta("two"), "%s, the switch off: drawn from %s" % [who, a.art.name])
		else:
			var short := []
			for l in was._names:
				if was.count(0, l) != a.art.count(0, l) or not is_equal_approx(was.fps(l), a.art.fps(l)):
					short.append("%s %d at %s, was %d at %s" % [l, a.art.count(0, l), a.art.fps(l), was.count(0, l), was.fps(l)])
				for v in a.art.sides:
					if a.art.count(v, l) != a.art.count(0, l):
						short.append("%s from side %d" % [l, v])
			_line(short.is_empty(), "%s: each of its %d lists as long and as fast as today's, from every side%s" % [who, was._names.size(), "" if short.is_empty() else ": " + str(short)])
			var pals := {}
			for i in 30:
				pals[one(who, h.world + Vector2(4, 1), "sleep").get_meta("two")["look"]] = 1
			_line(pals.size() == 3, "%s: three looks: %s" % [who, str(pals.keys())])
		C.clear()
		# (one coming at him, the same dice: when its blow begins, when it is over, how far it went, whether a frame is without its picture)
		seed(11)
		_next = 7500
		var m = one(who, h.world + Vector2(4.0, 0))
		await M._wait(0.1)
		var t := 0.0
		var began := -1.0
		var over := -1.0
		var missing := 0
		var inked := 0
		while t < 9.0 and over < 0.0 and is_instance_valid(m):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if t > 1.0 and m._sprite.texture == null:
				missing += 1
			if Anew.listed(m._sprite):
				inked += 1
			var striking: bool = m.state == "act" and m._list in ["attack", "attackStay"]
			if striking and began < 0.0:
				began = t
			if began >= 0.0 and not striking:
				over = t - began
		got[on] = "life %.0f, blows %.0f to %.0f, speed %.2f, its blow %.3f s long" % [m.max_life, m.dmg_min, m.dmg_max, m.speed, over]
		_line(over > 0.0 and missing == 0, "%s, the switch %s: it came and struck (after %.2f s), no frame without its picture (%d)" % [who, "on" if on else "off", began, missing])
		_line((inked > 0) == on, "%s, the switch %s: %s" % [who, "on" if on else "off", "drawn in the new ones' colours" if on else "never in the new ones' colours"])
		if on and is_instance_valid(m):
			m.held_in = true
			m.max_life = 1e5
			m.life = 1e5
			m.state = "chase"
			m.stun_t = 1.4
			var sh: Dictionary = Two.shown(m, {})
			_line(sh.get("list") == "reel", "%s held long: %s" % [who, sh])
			var img: Image = Anew.picture(m._sprite)
			var cols := {}
			for y in img.get_height():
				for x in img.get_width():
					cols[img.get_pixel(x, y)] = true
			_line(cols.size() > 8 and cols.keys().any(func(c): return c.a == 0.0), "%s read back in its colours for a body cut in two: %d colours" % [who, cols.size()])
	var held := 0.0
	for key in M._monsters._figures:
		if str(key).begins_with("two_"):
			for t in M._monsters._figures[key].sheets:
				held += float(t.get_width() * t.get_height()) / 1048576.0 if t != null else 0.0
	# (the crawler is as large as the one of before, and holds more for it)
	_line(held > 0.1 and held < (3.9 if who == "crawler" else (6.0 if who == "qgolem" and Two.GOLEM_RIGHT else 3.0)), "%s: %.2f MB of it held" % [who, held])
	_line(got[true] == got[false], "%s, off: %s; on: %s" % [who, got[false], got[true]])


# --- the film (as check_palace_small.gd has it) ---

func _go(d: Vector2) -> void:
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.normalized().x * 40.0
		t.stick["dy"] = d.normalized().y * 40.0
	h.auto_dir = d


func _fight() -> void:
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
	if bd > 1.6:
		_go(M.Iso.to_screen(to.x, to.y).normalized())
	if bd <= 2.0:
		h._turn(to.normalized())
		h.auto_attack = true


var _dir := ""


func _keep() -> void:
	M.get_viewport().get_texture().get_image().save_jpg("%s/f%05d.jpg" % [_dir, Engine.get_frames_drawn()], 0.94)


## [how many, asleep so long, they come till, he fights till, how far off the first of them is, and the rest]
# (how far off those wait their turn: the two long ones further, or their bodies hide him)
const FAR := {"crawler": 4.4, "scorpion": 3.8}
const ACTS := {"qgolem": [5, 1.2, 6.0, 10.4, 4.4, 5.8], "crawler": [5, 1.2, 5.4, 9.4, 2.8, 5.6], "scorpion": [5, 1.2, 5.0, 9.0, 3.4, 5.6], "deer": [5, 1.2, 5.8, 9.6, 4.6, 6.2], "spawn": [5, 1.2, 6.4, 10.2, 2.8, 5.2], "drowned": [5, 1.2, 6.2, 10.2, 2.6, 5.0]}


## (asleep where it was laid, whatever its rules made of it this frame, and drawn so)
func _sleeps(m, at: Vector2, t: float) -> void:
	m.world = at
	m.face = m.get_meta("way")
	# (its own rules would wake it and turn it within the frame)
	m.held_in = true
	m.state = "sleep"
	m._set_list("idle")
	m._anim_t = t
	m.get_meta("two")["slept"] = true
	m.get_meta("two")["woke"] = -1.0
	m._place()
	m._show()


## THE LIGHT THAT SWIMS under floor 10, held by him for the first half of the film and then let go, so that they are seen in light and in shade. (The floor is
## cleared of its own for a film, its boss too: the fen takes him for dead and would put it out.)
var _held := false


func _lit(k: String) -> void:
	if not k in ["spawn", "drowned"] or M.prison_anew == null or not "hold_at" in M.prison_anew:
		return
	_held = true
	M.prison_anew._dead = 0.0
	M.prison_anew.hold_at = h.world + Vector2(3.0, 3.0) + Vector2(1, -1) * 0.8 * sin(Engine.get_frames_drawn() / 40.0)


## `count` places round him, ground under all of each and not only its middle, as far from one another (and from `first`) as the ground allows.
func _apart(c: Vector2, count: int, first: Vector2) -> Array:
	var may: Array = []
	for r in [3.4, 4.2, 5.0, 5.8]:
		for i in 28:
			var p: Vector2 = c + Vector2.from_angle(i * TAU / 28.0) * r
			if range(8).all(func(q): return M.map.fits(p.x + 0.9 * cos(q * PI / 4.0), p.y + 0.9 * sin(q * PI / 4.0), 0.3)):
				may.append(p)
	var out: Array = [first, c]
	while out.size() < count + 2 and not may.is_empty():
		var best: Vector2 = may[0]
		var most := -1.0
		for p in may:
			var near := 99.0
			for o in out:
				near = minf(near, p.distance_to(o))
			if near > most:
				most = near
				best = p
		out.append(best)
	return out.slice(2)


func _film(who: Array) -> void:
	Two.MOUNTAIN_TWO_ANEW = true
	_dir = "%s/film_%s" % [_to, "_".join(who)]
	DirAccess.make_dir_recursive_absolute(_dir)
	# (`--bare=1`: the picture alone, without the buttons, the quest and the place's name)
	if M._arg("bare") == "1":
		for c in [M._hud, M._mini]:
			if c != null:
				c.visible = false
	for k in who:
		var A: Array = ACTS[k]
		# (broad ground, for all of them to stand apart on)
		await _place(k, 1.15)
		var c: Vector2 = h.world
		h.max_life = 9000.0
		h.life = h.max_life
		var spots := _apart(c, int(A[0]) - 1, c - Vector2(2.3, 0)) if k in ["spawn", "drowned"] else []
		var all := []
		for i in int(A[0]):
			# (all from one side, his left hand and behind it on the screen: the first alone and near, the rest a wave after it; the right of the picture is his)
			var at := c + Vector2.from_angle(TAU * (0.46 if k == "drowned" else 0.375) if i == 0 else TAU * 0.44 + (float(i) / float(int(A[0]) - 1) - 0.55) * (3.6 if k == "spawn" else 1.7)) * (float(A[4]) if i == 0 else float(A[5]) + 0.8 * (i % 3))
			# (the Eyespawn's gaze goes along one of the floor's four ways only)
			if k == "spawn" and i == 0:
				at = c - Vector2(2.3, 0)
			if not M.map.fits(at.x, at.y, 0.35):
				at = M._free_near(at)
			if k in ["spawn", "drowned"] and i > 0 and i <= spots.size():
				at = spots[i - 1]
			var m = one(k, at, "sleep")
			m.face = ((c - at) if i % 3 else Vector2.from_angle(i * 1.7)).normalized()
			# (every other of these two as the game lays them, where the water or the drop is near: under it till they wake)
			if i % 2 == 1 and k in ["crawler", "drowned"]:
				m.h2.spawned(m)
				if m.world == at or m.world.distance_to(c) < 2.5:
					m.h2.a1["hid" if k == "crawler" else "under"] = 0
					m.world = at
			m.set_meta("at", m.world)
			m.set_meta("way", m.face)
			m.max_life = 60.0 if i % 3 else 90.0
			m.life = m.max_life
			m.dmg_min = 1.0
			m.dmg_max = 2.0
			m.state = "sleep"
			all.append(m)
		# (their pictures come in, and what the floor says as it is entered goes by)
		for i in 480:
			for m in all:
				_sleeps(m, m.get_meta("at"), i / 30.0)
			_lit(k)
			await M.get_tree().process_frame
		# (nothing dropped over the fallen: the film's only)
		M._monsters.loot = null
		var from := Engine.get_frames_drawn()
		RenderingServer.frame_post_draw.connect(_keep)
		var t := 0.0
		var threw := false
		while t < float(A[3]):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if t < 6.0:
				_lit(k)
			elif _held:
				_held = false
				M.prison_anew.hold_at = null
			for i in all.size():
				var m = all[i]
				if not is_instance_valid(m) or m.dead:
					continue
				if t < float(A[1]) + (0.0 if i == 0 else 1.1 + 0.16 * i):
					_sleeps(m, m.get_meta("at"), 2.5 + t + 0.37 * i)
				elif m.state == "sleep":
					m.held_in = false
					m.state = "chase"
				# (its great move first, for the one that wakes first and every third)
				if m.state == "act":
					m.set_meta("great", true)
				elif i % 3 == 0 and not m.has_meta("great"):
					_great(m)
			# (never more than two close on him: those behind them wait their turn, so that he is seen)
			var by := all.filter(func(o): return is_instance_valid(o) and not o.dead and o.state != "sleep")
			by.sort_custom(func(p, q): return p.world.distance_to(h.world) < q.world.distance_to(h.world))
			for i in by.size():
				var m = by[i]
				var waits: bool = i >= 2 and m.state == "chase" and m.thrown.is_empty() and m.world.distance_to(h.world) < float(FAR.get(k, 2.8))
				if waits:
					if not m.held_in:
						m._set_list("idle")
					m._anim_t += M.get_process_delta_time()
				m.held_in = waits
			if t > float(A[2]):
				_fight()
			# (one great blow of his, that throws three of them and is the end of two)
			if not threw and t > float(A[2]) + 1.0:
				threw = true
				var near := all.filter(func(o): return is_instance_valid(o) and not o.dead)
				near.sort_custom(func(p, q): return p.world.distance_to(h.world) < q.world.distance_to(h.world))
				for i in mini(3, near.size()):
					var m = near[i]
					m.throw_from(h.world, 2.4)
					if i < 2:
						m.life = 1.0
						m.hurt(20.0)
		_go(Vector2.ZERO)
		h.auto_attack = false
		for m in all:
			if is_instance_valid(m) and not m.dead:
				m.life = 1.0
				m.hurt(12.0)
				await M._wait(0.1)
		await M._wait(1.4)
		RenderingServer.frame_post_draw.disconnect(_keep)
		print("CUT %s %d %d" % [k, from, Engine.get_frames_drawn()])
