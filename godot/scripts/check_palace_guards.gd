## THE PALACE'S SOLDIERS ANEW IN THE GAME (--only=palaceguards; palace_guards.gd), by `--part=`, `--who=pguard,footman,...` (all if not given; as the
## palace's small ones are checked: check_palace_small.gd):
##   stand  five of each round the hero on its own floor, a still as the phone shows it, the switch off and on
##   crowd  twenty of each on its own floor, a still
##   rules  the switch: a fight of each, line for line the same with it off and on; its lists as long as the old; asleep, woken, struck, thrown,
##          dying: what is shown; how much of them is held
##   burn   one of each burning, poisoned, chilled: a still
##   close  the King's Knight's overhead blow on a hero who stands still, from up against him to seven tiles off: struck at each (his words, 26 Dec 2026:
##          “they don't do any damage if you're close on the overhead swing”); and beside him or behind him, not
##   film   (with --write-movie) each asleep, waking, coming, striking, thrown and dying, in packs, on its own floor
extends RefCounted

const KN := preload("res://scripts/act3/kknight.gd")
const PalaceGuards := preload("res://scripts/palace_guards.gd")
const AT := {"pguard": "floor16", "pguard_1": "floor16", "pguard_2": "floor16", "pguard_3": "floor16", "guards": "floor16", "footman": "floor17", "qguard": "floor18", "xbow": "floor19", "kknight": "floor19", "kknight_1": "floor19", "keep": "floor19"}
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
	# (a squad of guards, partisans and swords by turns; the keep: a knight and his crossbowmen)
	var name: String = {"guards": ["pguard", "pguard_1"][i % 2], "keep": "kknight" if i in [0, 5] else "xbow"}.get(kind, kind)
	var form := int(name.get_slice("_", 1)) if name.contains("_") else 0
	if name == "pguard_2" and _arg("part", "rules") == "rules":
		form = 0
	var k := name.get_slice("_", 0)
	if not G._plain.has(k):
		G._plain[k] = G.fresh_plain(k)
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
	var who: PackedStringArray = _arg("who", "pguard,pguard_1,pguard_2,pguard_3,footman,qguard,xbow,kknight,kknight_1").split(",")
	if _arg("part") == "film":
		await _film(who)
	else:
		for k in who:
			match _arg("part", "rules"):
				"stand":
					await _still(k, dir, 5, "stand")
				"crowd":
					await _still(k, dir, 15, "crowd")
				"burn":
					await _burn(k, dir)
				"close":
					await _close(k)
				_:
					await _rules(k)
	print("PALACEGUARDS %s: %d checks, %d wrong" % [_arg("who", "all"), n, bad])


# ---------------------------------------------------------------------------------------------------------------- THE STILLS
const LISTS := ["idle", "walk", "attack", "idle", "walk", "attack", "walk"]


func _still(kind: String, dir: String, many: int, name: String) -> void:
	for on in ([false, true] if name == "stand" else [true]):
		PalaceGuards.PALACE_GUARDS_ANEW = on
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
		if name == "crowd":
			# (first as they are before they have seen him: asleep on their feet, each looking his own way)
			for i in all.size():
				var m = all[i][0]
				m.face = Vector2.from_angle(0.4 + i * 1.9)
				_sleeps(m, all[i][1], 0.3 * i)
				m.queue_redraw()
			await M._wait(0.2)
			await _shot("%s/asleep_%s_new.png" % [dir, kind])
		for i in all.size():
			var m = all[i][0]
			m.world = all[i][1]
			m.face = (c - m.world).normalized()
			if name == "crowd" and i % 4 == 3:
				m.face = m.face.rotated(1.2 * (1 if i % 8 < 4 else -1))
			var l: String = LISTS[i % 7]
			if m.kind == "xbow" and l == "walk":
				l = "reload"
			m.state = "chase"
			if not m.guards.is_empty():
				m.guards["slept"] = false
				m.guards["woke"] = -1.0
			m._set_list(l, true)
			var f: int = [2, 5, 12, 9, 13, 20, 16][i % 7]
			if l == "attack":
				f = {"guards": [15, 20], "footman": [18, 26], "qguard": [22, 29], "xbow": [30, 42], "kknight": [26, 34], "keep": [28, 34]}.get(kind, [15, 20])[i % 2]
			m._anim_t = float(f % m.art.count(0, l)) / m.art.fps(l) + 0.001
			m._place()
			m._show()
			m.queue_redraw()
		await M._wait(0.2)
		await _shot("%s/%s_%s_%s.png" % [dir, name, kind, "new" if on else "today"])
		M._monsters.set_process(true)
		print("STILL %s %s: %d" % [name, kind, all.size()])


func _burn(kind: String, dir: String) -> void:
	PalaceGuards.PALACE_GUARDS_ANEW = true
	var c := await _to(kind)
	var all := []
	for i in 3:
		all.append(_call(kind, c + [Vector2(-1.9, 0.6), Vector2(0.4, -2.0), Vector2(1.9, 0.9)][i], i, Vector2(1, 0)))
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
	var m = _call(kind, c + way * float({"pguard_2": 5.0, "footman": 4.5, "qguard": 5.0, "xbow": 6.0, "kknight": 4.5, "kknight_1": 4.5}.get(kind, 2.6)), 0, -way)
	m.max_life = 100000.0
	m.life = 100000.0
	m._cd = 0.5
	m._anim_t = 0.0
	m.own_seed = 0.4
	var out := []
	var none := 0
	var lists := {}
	# (the guard whose partisan is thrown: from throwing it to wrenching it out again)
	var long := 460 if kind == "pguard_2" else 200
	for i in long:
		seed(1000 + i)
		if i % 41 == 12 and i < 170 and long == 200:
			m.damage(5.0)
		if i == 172:
			m.stagger_from(h.world)
		await M.get_tree().process_frame
		out.append("%s %d %s %.4f %.4f %.4f %.3f" % [m.state, m._move, m._list, m._anim_t, m.world.x, m.world.y, m.life])
		none += 1 if m._sprite.texture == null and m._sprite.visible else 0
		if not m.guards.is_empty():
			lists[PalaceGuards.shown(m, m.h2.shown(m) if m.h2 != null and m.h2.has_method("shown") else {}).get("list", m._list)] = true
	m.life = 1.0
	m.hurt(50.0)
	for i in 60:
		await M.get_tree().process_frame
	out.append("%s %s" % [m.dead, m._list])
	if not m.guards.is_empty():
		lists["down: " + str(PalaceGuards.shown(m, {}).get("list"))] = true
	return [out, none, lists, m.art, m]


func _rules(kind: String) -> void:
	# (what is asked is whether the PICTURES change anything: the knight's low sweep only the new ones have, so it is left out here; it has a check of its own, check_knight_sweep.gd)
	KN.KNIGHT_SWEEP = false
	PalaceGuards.PALACE_GUARDS_ANEW = false
	var a := await _fought(kind)
	var old = a[3]
	var plain: bool = a[4].guards.is_empty() and preload("res://scripts/ink.gd").base(a[4]._sprite.material) == null
	PalaceGuards.PALACE_GUARDS_ANEW = true
	var b := await _fought(kind)
	var new = b[3]
	var off := -1
	for i in a[0].size():
		if a[0][i] != b[0][i]:
			off = i
			break
	_line(plain, "%s: with the switch off its old picture, nothing of the new about it" % kind)
	_line(off < 0, "%s: %d frames of a fight, its state, move, list, clock, place and life the same with the switch off and on%s" % [kind, a[0].size(), "" if off < 0 else ": at %d %s / %s" % [off, a[0][off], b[0][off]]])
	_line(new.has_meta("guards") and new.name == old.name, "%s: drawn as %s, under the name it always had (%s)" % [kind, new.get_meta("guards", "?"), new.name])
	_line(int(b[1]) <= 14, "%s: its pictures there from the first (%d frames without, as they come in)" % [kind, b[1]])
	_line(b[2].has("attack") and b[2].has("reel"), "%s: shown %s" % [kind, b[2].keys()])
	var same := true
	for l in ["idle", "walk", "attack", "die", "reel", "javelin", "pullOut", "candelabrum", "stepIn", "stepOut", "fan", "plant", "reload", "setOff", "halt", "banner"]:
		if old.has(l) and (not new.has(l) or absf(old.length(l) - new.length(l)) > 0.002):
			same = false
			print("    ", l, " ", old.length(l), " ", new.length(l) if new.has(l) else -1.0)
	_line(same and new.sides == (8 if kind.begins_with("kknight") else 4), "%s: every list the old has, as long as the old, from %d sides of its own" % [kind, new.sides])
	# (asleep, and woken)
	var c: Vector2 = h.world
	_empty()
	var m = _call(kind, c + Vector2(3.0, 0.0), 0, Vector2(-1, 0))
	m.state = "sleep"
	for i in 12:
		await M.get_tree().process_frame
		m.state = "sleep"
	var asleep: String = PalaceGuards._alive(m, m.guards, 0.2).get("list", "idle")
	m.state = "chase"
	m._set_list("walk")
	var woken: String = PalaceGuards._alive(m, m.guards, 0.2).get("list", "walk")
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
const ACTS := {"guards": [8, 1.3, 7.6, 12.4, 4.2, 5.0], "footman": [6, 1.2, 6.6, 10.8, 4.0, 4.8], "qguard": [6, 1.2, 6.8, 11.0, 4.8, 5.4], "xbow": [6, 1.0, 5.8, 9.4, 5.2, 5.6], "keep": [7, 1.2, 9.6, 15.0, 4.2, 5.2]}


## (asleep where it was laid, whatever its rules made of it this frame, and drawn so)
func _sleeps(m, at: Vector2, t: float) -> void:
	m.world = at
	m.state = "sleep"
	m._set_list("idle")
	m._anim_t = t
	if not m.guards.is_empty():
		m.guards["slept"] = true
		m.guards["woke"] = -1.0
	m._place()
	m._show()


func _film(who: PackedStringArray) -> void:
	PalaceGuards.PALACE_GUARDS_ANEW = true
	_dir = "%s/film_%s" % [_arg("shots", "/tmp"), _arg("who", "all").replace(",", "_")]
	DirAccess.make_dir_recursive_absolute(_dir)
	for k in who:
		var A: Array = ACTS[k]
		var c := await _to(k)
		h.max_life = 9000.0
		h.life = h.max_life
		var all := []
		for i in int(A[0]):
			# (in an arc before him: the first of them alone and near, the rest behind it)
			var at := c + Vector2.from_angle(0.8 + PI + (0.0 if i == 0 else (float(i) / float(A[0]) - 0.5) * 1.9)) * (float(A[4]) if i == 0 else float(A[5]) + 1.1 * (i % 3))
			if not M.map.fits(at.x, at.y, 0.35):
				at = M._free_near(at)
			var m = _call(k, at, i, c - at if i % 3 else Vector2.from_angle(i * 1.7))
			m.set_meta("at", at)
			m.max_life = 110.0 if m.kind == "kknight" else (32.0 if i % 3 else 44.0)
			m.life = m.max_life
			m.dmg_min = 1.0
			m.dmg_max = 2.0
			m.state = "sleep"
			all.append(m)
		# (their pictures come in, and what the floor says as it is entered goes by)
		# (their floors' banners are long ones)
		for i in (400 if k in ["xbow", "keep"] else 75):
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
			for i in all.size():
				var m = all[i]
				if not is_instance_valid(m) or m.dead:
					continue
				if t < float(A[1]) + (0.0 if i == 0 else 1.3 + 0.5 * i):
					_sleeps(m, m.get_meta("at"), 2.5 + t + 0.37 * i)
				elif m.state == "sleep":
					m.state = "chase"
				# (whom he strikes flies the way the blow went, so that each blow opens a gap: not the knights)
				if m.life < float(m.get_meta("life", m.max_life)) - 3.0 and m.kind != "kknight" and m.thrown.is_empty():
					m.throw_from(h.world, 1.9)
				m.set_meta("life", m.life)
			if t > float(A[2]):
				_fight()
			elif t > float(A[1]) + 1.0:
				# (he does not stand and wait: a run round, half a turn a second, a halt now and then)
				_go(Vector2.from_angle(t * 2.3) if fmod(t, 1.7) < 1.25 else Vector2.ZERO)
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


func _close(kind: String) -> void:
	var c := await _to(kind)
	for q in [[0.55, 0.0, true], [0.9, 0.0, true], [1.3, 0.0, true], [1.8, 0.0, true], [2.4, 0.0, true], [4.0, 0.0, true], [6.5, 0.0, true], [2.0, 90.0, false], [2.0, 180.0, false]]:
		_empty()
		await M._wait(0.2)
		h.unhurt = false
		h.max_life = 1e6
		h.life = 1e6
		h.world = c
		h._place()
		var at := c + Vector2(float(q[0]), 0.0)
		var m = _call(kind, at, 0, Vector2(-1, 0))
		m.max_life = 1e6
		m.life = 1e6
		var hits := 0
		var was: float = h.life
		# (he strikes where he stands: held to his place, and to the way he looks)
		for i in 330:
			h.world = c
			m.world = at
			if float(q[1]) != 0.0 and m.h2 != null and m.h2.act != null:
				h.world = at + (m.face as Vector2).rotated(deg_to_rad(float(q[1]))) * float(q[0])
			await M.get_tree().process_frame
			if h.life < was - 0.5:
				hits += 1
			was = h.life
		_line((hits > 0) == bool(q[2]), "%s: %.2f tiles off%s: struck %d times in eleven seconds" % [kind, q[0], "" if float(q[1]) == 0.0 else ", %d degrees from the way he looks" % int(q[1]), hits])
	h.unhurt = true
