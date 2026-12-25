## THE CITY'S SECOND HALF ANEW IN THE GAME (--only=citytwo; city_two.gd), by `--part=`, `--who=hound,watch,...` (all seven if not given):
##   stand  five of each round the hero on its own floor, a still as the phone shows it, the switch off and on
##   crowd  fifteen of each coming on, on its own floor, a still
##   doze   the same fifteen asleep
##   rules  the switch: a fight of each, line for line the same with it off and on; its lists as long as the old; asleep, woken, struck, thrown,
##          dying: what is shown; how much of them is held
##   burn   one of each burning, poisoned, chilled: a still
##   film   (with --write-movie) each asleep, waking, coming, striking, thrown and dying, in packs, on its own floor
extends RefCounted

const CityTwo := preload("res://scripts/city_two.gd")
const AT := {"hound": "floor11", "watch": "floor11", "guard": "floor11", "watch_1": "floor11", "dredger": "floor12", "carter": "floor13", "orderly": "floor14", "bookwarden": "floor15"}
var M
var h
var n := 0
var bad := 0
var _on := ""


func _arg(k: String, d := "") -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.trim_prefix("--%s=" % k)
	return d


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print(("  ok  " if ok else "  NO  ") + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


## The widest open floor: he stands at its middle.
func _open() -> Vector2:
	var best := Vector2.ZERO
	var most := -1
	for ty in range(8, M.map.h - 8, 3):
		for tx in range(8, M.map.w - 8, 3):
			if not M.map.walkable(tx, ty):
				continue
			var got := 0
			for dy in range(-6, 7, 2):
				for dx in range(-6, 7, 2):
					if M.map.fits(tx + dx + 0.5, ty + dy + 0.5, 0.4):
						got += 1
			got = got * 100 + absi(hash(tx * 31 + ty * 977 + int(_arg("spot", "0")))) % 100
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


## (`i`: which of its looks, by turns)
func _call(kind: String, at: Vector2, i: int, face: Vector2):
	var G = M._monsters
	var k: String = ("hound" if i % 3 == 2 else "watch") if kind == "guard" else kind.trim_suffix("_1")
	if not G._plain.has(k):
		G._plain[k] = G.fresh_plain(k)
	# (every fourth of the watch a sergeant)
	var form := 1 if kind == "watch_1" or (k == "watch" and i % 4 == 3) else 0
	G._plain[k]["form"] = form
	G._plain[k]["figure"] = k if form == 0 else "%s_%d" % [k, form]
	return G.call_up(k, at, 900, face.normalized())


func _to(kind: String) -> Vector2:
	if _on != AT[kind]:
		_on = AT[kind]
		await M.go_to(_on, "down")
	await M._wait(0.6)
	M.sight.see_all()
	var c := _open()
	_empty()
	h.world = c
	h.face = Vector2(1, 0)
	h.life = h.max_life
	await M._wait(0.3)
	return c


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	var who: PackedStringArray = _arg("who", "hound,watch,watch_1,dredger,carter,orderly,bookwarden").split(",")
	if _arg("part") == "film":
		await _film(who)
	else:
		for k in who:
			match _arg("part", "rules"):
				"stand":
					await _still(k, dir, 5, "stand")
				"crowd":
					await _still(k, dir, 15, "crowd")
				"doze":
					await _still(k, dir, 15, "doze")
				"burn":
					await _burn(k, dir)
				_:
					await _rules(k)
	print("CITYTWO %s: %d checks, %d wrong" % [_arg("who", "all"), n, bad])


# ---------------------------------------------------------------------------------------------------------------- THE STILLS
const LISTS := ["idle", "walk", "attack", "idle", "walk", "attack", "walk"]


func _still(kind: String, dir: String, many: int, name: String) -> void:
	for on in ([false, true] if name == "stand" else [true]):
		CityTwo.CITY_TWO_ANEW = on
		var c := await _to(kind)
		var all := []
		for i in many:
			var a := i * 2.39996 + 0.5
			var r := 2.3 + 0.35 * (i % 2) if many < 8 else 1.6 + 0.95 * sqrt(float(i) * 1.15)
			var at := c + Vector2.from_angle(a) * r
			if not M.map.fits(at.x, at.y, 0.3):
				at = M._free_near(at)
			var m = _call(kind, at, i, c - at)
			if m != null:
				all.append([m, at])
		for i in 60:
			for a in all:
				a[0]._cd = 9.0
			await M.get_tree().process_frame
		M._monsters.set_process(false)
		h.world = c
		for i in all.size():
			var m = all[i][0]
			m.world = all[i][1]
			m.face = (c - m.world).normalized()
			if name == "crowd" and i % 4 == 3:
				m.face = m.face.rotated(1.2 * (1 if i % 8 < 4 else -1))
			var l: String = LISTS[i % 7]
			if name == "doze":
				m.face = Vector2.from_angle(i * 2.1)
				_sleeps(m, m.world, i * 0.37)
				continue
			m.state = "chase"
			m._set_list(l, true)
			var f: int = [2, 5, 12, 9, 13, 20, 16][i % 7]
			if l == "attack":
				f = {"hound": [13, 17], "watch": [22, 26], "dredger": [18, 23], "carter": [20, 27], "orderly": [22, 26], "bookwarden": [16, 26]}.get(str(m.kind), [20, 26])[i % 2]
			m._anim_t = float(f % m.art.count(0, l)) / m.art.fps(l) + 0.001
			m._place()
			m._show()
			m.queue_redraw()
		await M._wait(0.2)
		await _shot("%s/%s_%s_%s.png" % [dir, name, kind, "new" if on else "today"])
		M._monsters.set_process(true)
		print("STILL %s %s: %d" % [name, kind, all.size()])


func _burn(kind: String, dir: String) -> void:
	CityTwo.CITY_TWO_ANEW = true
	var c := await _to(kind)
	var all := []
	for i in 3:
		all.append(_call(kind, c + [Vector2(-0.6, 3.0), Vector2(1.6, -1.8), Vector2(2.6, 0.9)][i], i, Vector2(1, 0)))
	for i in 50:
		for k in 3:
			var m = all[k]
			m.max_life = 1e5
			m.life = 1e5
			m._cd = 9.0
			if i > 20:
				if k == 0:
					m.burn_t = 3.0
					m.burn_dps = 1.0
				elif k == 1:
					m.poison_t = 3.0
					m.poison_dps = 1.0
				else:
					m.chill_t = 3.0
					m.chill = 0.5
		await M.get_tree().process_frame
	await _shot("%s/burn_%s.png" % [dir, kind])


# ---------------------------------------------------------------------------------------------------------------- THE RULES
## What the rules do with one of `kind` in six seconds of it at him, a line a frame, the switch as it is.
func _fought(kind: String) -> Array:
	_on = "town"
	await M.go_to("town", "down")
	await M._wait(0.2)
	var c := await _to(kind)
	for i in 20:
		await M.get_tree().process_frame
	seed(77)
	var way := Vector2(1, 0)
	var m = _call(kind, c + way * float({"hound": 2.2}.get(kind, 3.0)), 0, -way)
	m.max_life = 100000.0
	m.life = 100000.0
	m._cd = 0.5
	m._anim_t = 0.0
	m.own_seed = 0.4
	var out := []
	var none := 0
	var lists := {}
	for i in 200:
		seed(1000 + i)
		if i % 41 == 12 and i < 170:
			m.damage(5.0)
		if i == 172:
			m.stagger_from(h.world)
		await M.get_tree().process_frame
		out.append("%s %d %s %.4f %.4f %.4f %.3f" % [m.state, m._move, m._list, m._anim_t, m.world.x, m.world.y, m.life])
		none += 1 if m._sprite.texture == null and m._sprite.visible else 0
		if not m.two.is_empty():
			lists[CityTwo.shown(m, m.h2.shown(m) if m.h2 != null and m.h2.has_method("shown") else {}).get("list", m._list)] = true
	m.life = 1.0
	m.hurt(50.0)
	for i in 60:
		await M.get_tree().process_frame
	out.append("%s %s" % [m.dead, m._list])
	if not m.two.is_empty():
		lists["down: " + str(CityTwo.shown(m, {}).get("list"))] = true
	return [out, none, lists, m.art, m]


func _rules(kind: String) -> void:
	CityTwo.CITY_TWO_ANEW = false
	var a := await _fought(kind)
	var old = a[3]
	var plain: bool = a[4].two.is_empty() and preload("res://scripts/ink.gd").base(a[4]._sprite.material) == null
	CityTwo.CITY_TWO_ANEW = true
	var b := await _fought(kind)
	var new = b[3]
	var off := -1
	for i in a[0].size():
		if a[0][i] != b[0][i]:
			off = i
			break
	_line(plain, "%s: with the switch off its old picture, nothing of the new about it" % kind)
	_line(off < 0, "%s: %d frames of a fight, its state, move, list, clock, place and life the same with the switch off and on%s" % [kind, a[0].size(), "" if off < 0 else ": at %d %s / %s" % [off, a[0][off], b[0][off]]])
	_line(new.has_meta("two") and new.name == old.name, "%s: drawn as %s, under the name it always had (%s)" % [kind, new.get_meta("two", "?"), new.name])
	_line(int(b[1]) <= 12, "%s: its pictures there from the first (%d frames without, as they come in)" % [kind, b[1]])
	_line(b[2].has("attack") and b[2].has("reel"), "%s: shown %s" % [kind, b[2].keys()])
	var same := true
	for l in ["idle", "walk", "attack", "die", "reel", "lantern", "net", "lashes", "gurney", "barrage"]:
		if old.has(l) and (not new.has(l) or absf(old.length(l) - new.length(l)) > 0.002):
			same = false
			print("    ", l, " ", old.length(l), " ", new.length(l) if new.has(l) else -1.0)
	_line(same and new.sides == 4, "%s: every list the old has, as long as the old, from four sides of its own" % kind)
	# (asleep, and woken)
	var c: Vector2 = h.world
	_empty()
	var m = _call(kind, c + Vector2(3.0, 0.0), 0, Vector2(-1, 0))
	m.state = "sleep"
	for i in 12:
		await M.get_tree().process_frame
		m.state = "sleep"
	var asleep: String = CityTwo._alive(m, m.two, 0.2).get("list", "idle")
	m.state = "chase"
	m._set_list("walk")
	var woken: String = CityTwo._alive(m, m.two, 0.2).get("list", "walk")
	_line(asleep == "doze" and (woken == "wake" or not new.has("wake")), "%s: not yet woken %s, then %s" % [kind, asleep, woken])
	var held := 0.0
	for s in new.sheets:
		if s != null:
			held += s.get_width() * s.get_height() / 1048576.0
	_line(held > 0.1 and held < 3.0, "%s: %.2f MB of it held" % [kind, held])


# ---------------------------------------------------------------------------------------------------------------- THE FILM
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
const ACTS := {"hound": [4, 1.1, 4.9, 8.4, 2.4, 4.0], "guard": [9, 1.3, 7.0, 11.5, 3.4, 5.2], "dredger": [6, 1.2, 6.4, 10.4, 3.2, 5.0], "carter": [6, 1.2, 6.4, 10.4, 3.2, 5.0], "orderly": [6, 1.2, 6.6, 10.6, 4.6, 5.4], "bookwarden": [7, 1.2, 6.8, 11.2, 3.0, 5.2]}


## (asleep where it was laid, whatever its rules made of it this frame, and drawn so)
func _sleeps(m, at: Vector2, t: float) -> void:
	m.world = at
	m.state = "sleep"
	m._set_list("idle")
	m._anim_t = t
	m.two["slept"] = true
	m.two["woke"] = -1.0
	m._place()
	m._show()


## A place on this floor, open, that no great lamp burns white: looked for with the eye's own picture.
func _dim(c: Vector2) -> Vector2:
	var best := c
	var bd := 1e9
	for ty in range(8, M.map.h - 8, 5):
		for tx in range(8, M.map.w - 8, 5):
			var p := Vector2(tx + 0.5, ty + 0.5)
			var ok := true
			for o in [Vector2.ZERO, Vector2(4, 0), Vector2(-4, 0), Vector2(0, 4), Vector2(0, -4), Vector2(-4, -4), Vector2(3, 3)]:
				ok = ok and M.map.fits(p.x + o.x, p.y + o.y, 0.4)
			if not ok:
				continue
			h.world = p
			for i in 25:
				await M.get_tree().process_frame
			await RenderingServer.frame_post_draw
			var im: Image = M.get_viewport().get_texture().get_image()
			var sum := 0.0
			var white := 0
			for y in range(120, 420, 12):
				for x in range(380, 900, 12):
					var l: float = im.get_pixel(x, y).get_luminance()
					sum += l
					white += 1 if l > 0.7 else 0
			var v: float = absf(sum / 1100.0 - 0.24) + white * 0.004
			print("PLACE %.0f %.0f: %.3f, white %d" % [p.x, p.y, sum / 1100.0, white])
			if v < bd:
				bd = v
				best = p
	h.world = best
	await M._wait(0.5)
	return best


func _film(who: PackedStringArray) -> void:
	CityTwo.CITY_TWO_ANEW = true
	_dir = "%s/film_%s" % [_arg("shots", "/tmp"), _arg("who", "all").replace(",", "_")]
	DirAccess.make_dir_recursive_absolute(_dir)
	for k in who:
		var A: Array = ACTS[k]
		var c := await _to(k)
		# (`--bare=1`: the picture alone, without the buttons, the quest, the place's name and the bells' clock)
		if _arg("bare") == "1":
			for x in [M._hud, M._mini]:
				if x != null:
					x.visible = false
		if AT[k] == "floor15":
			c = await _dim(c)
		if k == "hound":
			# (off the dark mark in that court's paving, which beside a hound looks like a shadow left behind)
			for off in [Vector2(-7, 7), Vector2(-6, 5), Vector2(-5, 5), Vector2(-4, 4), Vector2(7, 0), Vector2(5, 0)]:
				var all_fit := true
				for q in 8:
					var e: Vector2 = c + off + Vector2.from_angle(q * PI / 4.0) * 3.0
					all_fit = all_fit and M.map.fits(e.x, e.y, 0.4)
				if all_fit:
					print("MOVED ", off)
					c += off
					break
		h.world = c + Vector2(2.2, 2.2) if M.map.fits(c.x + 2.2, c.y + 2.2, 0.4) else c
		h.max_life = 9000.0
		h.life = h.max_life
		var all := []
		for i in int(A[0]):
			# (in an arc before him: the first of them alone and near, the rest behind it)
			var at := c + Vector2.from_angle(0.8 + PI + (0.0 if i == 0 else (float(i) / float(A[0]) - 0.5) * 3.6)) * (float(A[4]) if i == 0 else float(A[5]) + 0.7 * (i % 3))
			if not M.map.fits(at.x, at.y, 0.35):
				at = M._free_near(at)
			var m = _call(k, at, i, c - at if i % 3 else Vector2.from_angle(i * 1.7))
			m.set_meta("at", at)
			m.max_life = 45.0 if i % 3 else 70.0
			m.life = m.max_life
			m.dmg_min = 1.0
			m.dmg_max = 2.0
			m.state = "sleep"
			all.append(m)
		# (their pictures come in, and what the floor says as it is entered goes by)
		# (their floors' banners are long ones)
		for i in (400 if k in ["bookwarden", "hound"] else 75):
			for m in all:
				_sleeps(m, m.get_meta("at"), i / 30.0)
			await M.get_tree().process_frame
		var from := Engine.get_frames_drawn()
		RenderingServer.frame_post_draw.connect(_keep)
		var t := 0.0
		var threw := false
		while t < float(A[3]):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			M.loot.xp = 0
			for i in all.size():
				var m = all[i]
				if not is_instance_valid(m) or m.dead:
					continue
				if t < float(A[1]) + (0.0 if i == 0 else 1.1 + 0.16 * i):
					_sleeps(m, m.get_meta("at"), 2.5 + t + 0.37 * i)
				elif m.state == "sleep":
					m.state = "chase"
			# (he is played: he comes in, and does not stand and wait for them, but crosses before them, back and forth)
			if t > float(A[2]):
				_fight()
			elif t > 0.5:
				var goal := c + Vector2(1, -1) * 1.1 * sin((t - 1.4) * 2.1) if t > 1.4 else c
				var d: Vector2 = goal - h.world
				_go(M.Iso.to_screen(d.x, d.y).normalized() if d.length() > 0.25 else Vector2.ZERO)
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
