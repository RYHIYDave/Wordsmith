## THE PRISON'S DEAD ANEW, LOOKED AT AND CHECKED IN THE GAME (--only=dead2; act1/dead2.gd DEAD_ANEW), at the phone's size.
##   --part=pack    a pack of eight (five skeletons, three archers) standing round the hero on floor 1 and on floor 6, today's and the new
##   --part=rules   the switch off: every one of them as it was; on: three looks each, four sides, and their blows' moments, pace and life the same
##   --part=third   the boneward among eight, a pack of shades on floors 2 and 6, a golem on floor 4: today's and the new
##   --part=film    the moves one after another, then a pack's fight on floor 1 (with --write-movie)
extends RefCounted

const Dead2 := preload("res://scripts/act1/dead2.gd")
const KINDS := ["skeleton", "archer", "champion", "boneward", "marksman", "shade", "golem", "bat"]
var M
var h
var n := 0
var bad: Array = []
var _d1 := {}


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
	_d1 = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor1/monsters.json"))["defs"]
	for f in ["floor1v2", "floor3", "floor4v3"]:
		_d1.merge(JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % f))["defs"])
	var part: String = M._arg("part") if M._arg("part") != "" else "rules"
	match part:
		"pack":
			for fl in ["floor1", "floor6"]:
				await _floor(fl)
				for on in [false, true]:
					Dead2.DEAD_ANEW = on
					await _pack(fl, "%s/pack_%s_%s.png" % [dir, fl, "new" if on else "today"])
		"big":
			await _floor("floor3")
			for on in [false, true]:
				Dead2.DEAD_ANEW = on
				await _pack("floor3", "%s/pack_floor3_%s.png" % [dir, "new" if on else "today"])
		"third":
			for q in [["floor3", "boneward", 8], ["floor2", "shade", 6], ["floor6", "shade", 6], ["floor4", "golem", 2], ["floor1", "bat", 6]]:
				if M._arg("floor") != "" and M._arg("floor") != q[0]:
					continue
				await _floor(q[0])
				for on in [false, true]:
					Dead2.DEAD_ANEW = on
					await _pack(q[0], "%s/third_%s_%s.png" % [dir, q[0], "new" if on else "today"], q[1], q[2])
		"film":
			await load("res://scripts/check_dead2_film.gd").new().film(self, dir)
		_:
			await _rules(dir)
	print("DEAD2: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


func _floor(fl: String) -> void:
	await M.go_to("town", "down")
	await M._wait(0.3)
	# (on the prison's new painting, where it is there: `--prisonanew=1`, prison_anew.gd; its places are floors 1 and 2 as laid now)
	if M._arg("prisonanew") == "1" and fl in ["floor1", "floor2"]:
		load("res://scripts/new_floor.gd").on = true
		M.visit_keep = {"place": fl, "seed": 4242, "layout": "floor2v3" if fl == "floor2" else "floor1v4"}
	await M.go_to(fl, "down")
	await M._wait(0.8)
	M.sight.see_all()
	clear()
	h.world = _wide()
	# (the new painting is there at a few set places only, as yet: check_prison.gd VIEWS)
	if M._arg("prisonanew") == "1" and M.get("prison_anew") != null:
		h.world = Vector2(112.6, 36.2) if fl == "floor2" else Vector2(90.3, 74.8)
		h._place()
		M.prison_anew.show_view("yard_fight" if fl == "floor2" else "fight")
	await M._wait(0.5)


func clear() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()


## The widest open floor near where he comes in: level, nothing in it.
func _wide() -> Vector2:
	var map = M._monsters.map
	var best := Vector2.ZERO
	var most := -1.0
	for y in range(6, map.h - 6):
		for x in range(6, map.w - 6):
			if not map.walkable(x, y):
				continue
			var far: float = Vector2(x + 0.5, y + 0.5).distance_to(h.world)
			var score := -far * 0.12
			var ok := true
			for j in range(-5, 6):
				for i in range(-5, 6):
					if map.walkable(x + i, y + j) and map.lift_at(x + i + 0.5, y + j + 0.5) == map.lift_at(x + 0.5, y + 0.5) and M._monsters.clear(x + i + 0.5, y + j + 0.5, 0.4):
						score += 1.0
					elif absi(i) < 3 and absi(j) < 3:
						ok = false
			if ok and score > most:
				most = score
				best = Vector2(x + 0.5, y + 0.5)
	return best


## One of them made here and now, as the game lays a plain one.
func one(kind: String, at: Vector2, face: Vector2, state := "chase", id := -1):
	var D: Dictionary = _d1[kind]
	var mgr = M._monsters
	mgr._defs[kind] = D
	var m = load("res://scripts/monster.gd").new()
	m.mgr = mgr
	var d := {"kind": kind, "x": at.x, "y": at.y, "fx": face.x, "fy": face.y, "r": float(D["radius"]), "life": float(D["life"]), "maxLife": float(D["life"]),
		"dmgMin": float(D["dmgMin"]), "dmgMax": float(D["dmgMax"]), "speed": float(D["speed"]), "packId": 900, "boss": false, "champion": false, "xp": 0.0, "state": state}
	if id >= 0:
		d["id"] = id
	m.setup(d, D, mgr.figure_of(kind))
	m.state = state
	mgr.stands.add_child(m)
	mgr.list.append(m)
	return m


func _pack(fl: String, path: String, only := "", count := 8) -> void:
	clear()
	var at := [Vector2(2.2, -1.2), Vector2(3.0, 0.6), Vector2(1.2, 2.2), Vector2(-1.0, 2.8), Vector2(-2.6, 1.0), Vector2(-2.2, -1.8), Vector2(0.4, -3.0), Vector2(3.6, -2.6)]
	for i in count:
		var p: Vector2 = h.world + at[4 + i if only == "golem" else i] * (1.0 if fl == "floor1" else 0.95)
		var kind := "archer" if i in [4, 6, 7] else "skeleton"
		if fl == "floor3":
			kind = ["boneward", "champion", "skeleton", "boneward", "marksman", "boneward", "archer", "skeleton"][i]
		if only != "":
			kind = only if only != "boneward" or i in [4, 5, 6] else kind
		var m = one(kind, p, (h.world - p).normalized(), "chase", 7000 + i)
		m._anim_t = i * 0.17
		m.held_in = true
		# (floor 2's cell row hides whoever is held in: cell_row.gd _step_floor)
		m.set_meta("row_out", true)
		m.art.fetch()
	await M._wait(4.0)
	if only != "":
		for m in M._monsters.list:
			print("  %s at %s of %s, state %s, picture %s, seen %s" % [m.kind, m.world, h.world, m.state, m._sprite.texture != null, m.visible])
	await _shot(path)


func _rules(dir: String) -> void:
	var seen := {}
	for on in [false, true]:
		Dead2.DEAD_ANEW = on
		await _floor("floor1")
		var got := {}
		for kind in KINDS:
			var looks := {}
			for i in 24:
				var a = one(kind, h.world + Vector2(4, 4), Vector2(1, 0), "sleep", 100 + i)
				looks[a.art.get_meta("dead2") if a.art.has_meta("dead2") else str(a.art.name)] = a.art
			clear()
			_line(looks.size() == (int(Dead2.LOOKS.get(kind, 1)) if on else 1), "%s, the switch %s: drawn from %s" % [kind, "on" if on else "off", ", ".join(looks.keys())])
			if on:
				var short := []
				for k in looks:
					var f = looks[k]
					for l in f._names:
						for v in 4:
							# (what the golem hurls and what it bursts into: seen the same from every side)
							if l in ["flung", "pieces"]:
								continue
							if f.count(v, l) != f.count(0, l) or f.count(v, l) == 0:
								short.append("%s %s %d" % [k, l, v])
				_line(short.is_empty(), "every list on each of the four sides, as long%s" % ("" if short.is_empty() else ": " + str(short)))
				_line((looks.values()[0]).sides == 4, "four sides, none of them mirrored")
			# (its own pace, and the moment its blow lands: one walking at him from six tiles, then its first blow)
			seed(5)
			var far: float = 5.0 if kind in ["archer", "marksman"] else 3.2
			var m = one(kind, h.world + Vector2(far, 0), Vector2(-1, 0), "chase", 500)
			m._cd = 0.0
			for i in m._move_cd.size():
				m._move_cd[i] = 99.0
			var t := 0.0
			var went := 0.0
			var walked := 0.0
			var wind := -1.0
			var lands := -1.0
			var over := -1.0
			var missing := 0
			var pic := -1
			while t < 6.0 and over < 0.0:
				var was: Vector2 = m.world
				var st: String = m.state
				await M.get_tree().process_frame
				var dt: float = M.get_process_delta_time()
				t += dt
				if t > 0.3 and m._sprite.texture == null and m.art.whole():
					missing += 1
				if st == "chase" and m.state == "chase" and m.world != was:
					went += m.world.distance_to(was)
					walked += dt
				if st == "chase" and m.state == "windup":
					wind = t
				if st == "windup" and m.state == "recover":
					lands = t - wind
					pic = int(m._anim_t * m.art.fps(m._list))
				if st == "recover" and m.state == "chase":
					over = t - wind
			# (each other move it has, begun now: when it lands, and on which picture)
			var others := ""
			for i in m._moves.size():
				if i > 0 and is_instance_valid(m) and not m.dead:
					others += await _move(m, i)
			got[kind] = "life %.0f, blows %.0f to %.0f, reach %.2f, %.3f tiles a second, its blow lands %.3f s in (picture %d), over %.3f s in%s" % [m.max_life, m.dmg_min, m.dmg_max, m._reach(), went / maxf(0.01, walked) if walked > 0.0 else m.speed, lands, pic, over, others]
			_line(missing == 0, "%s: no frame of it without its picture (%d missing)" % [kind, missing])
			clear()
		seen[on] = got
	for kind in KINDS:
		_line(seen[true][kind] == seen[false][kind], "%s, the switch off: %s; on: %s" % [kind, seen[false][kind], seen[true][kind]])
	# (what is shown when: struck, held short, held long, dead of either kind, risen beside a wall and away from one)
	Dead2.DEAD_ANEW = true
	var s = one("skeleton", h.world + Vector2(1.6, 0), Vector2(-1, 0), "chase", 11)
	s.max_life = 1000.0
	s.life = 1000.0
	s.struck_t = 0.0
	s.held_in = true
	_line(Dead2.shown(s).get("list") == "reel", "struck: %s (state %s, struck %.2f s ago, frozen %.1f, list %s, life %.0f)" % [Dead2.shown(s), s.state, s.struck_t, s.frozen_t, s._list, s.life])
	s.stagger_t = 0.5
	_line(Dead2.shown(s).get("list") == "down", "staggered: %s" % Dead2.shown(s))
	s.stagger_t = 0.0
	Dead2.shown(s)
	s.stun_t = 1.5
	_line(Dead2.shown(s).get("list") == "back", "stunned: %s" % Dead2.shown(s))
	s.stun_t = 0.0
	# (what others do to its picture: a word's colour laid on, raised ground before it, a body cut in two)
	await M._wait(0.3)
	var sp: Sprite2D = s._sprite
	Dead2.tinted(sp, Color(1, 0, 0, 0.3))
	var dyed: bool = sp.material.has_meta("tinted")
	Dead2.untinted(sp)
	_line(dyed and sp.material == Dead2.ink(), "a word's colour laid over it and taken off again")
	Dead2.clipped(sp, PackedVector2Array([Vector2(0, 0), Vector2(9, 0), Vector2(9, 9), Vector2(0, 9), Vector2(0, 8), Vector2(0, 4)]))
	var cut: bool = int(sp.material.get_shader_parameter("n")) == 1
	Dead2.clipped(sp, PackedVector2Array())
	_line(cut and sp.material == Dead2.ink(), "cut off by raised ground, and whole again")
	var img: Image = Dead2.in_colour(M.fx.w7._image_of(sp.texture))
	var cols := {}
	for y in img.get_height():
		for x in img.get_width():
			cols[img.get_pixel(x, y)] = true
	_line(cols.size() > 15 and cols.keys().any(func(c): return c.a == 0.0), "read back in its colours for a body cut in two: %d colours" % cols.size())
	# (those the Warden and the Fleshmancer raise, by their own rules)
	clear()
	var w = one("skeleton", h.world + Vector2(2, 0), Vector2(-1, 0), "sleep", 12)
	w.held_in = true
	M._monsters.summon(w)
	load("res://scripts/fleshmancer.gd").raise_dead(w, h.world + Vector2(-2, 0), h, 1.4)
	await M._wait(0.5)
	var up: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m != w and m.state == "rise")
	_line(up.size() == 5 and up.all(func(m): return m.art.has_meta("dead2") and m._sprite.texture != null), "raised by the Warden's summon and by the Fleshmancer's raise_dead: %d, each of the new, coming up" % up.size())
	# (and one given the old figure after it was made: shown as that figure, not in the new ones' colours)
	var o2 = one("skeleton", h.world + Vector2(2, 1), Vector2(-1, 0), "chase", 13)
	o2.art = M._monsters.figure_of("skeleton")
	o2.held_in = true
	o2.art.fetch()
	await M._wait(0.6)
	_line(not Dead2.inked(o2._sprite) and Dead2.shown(o2).is_empty(), "one given today's figure by another's scene is left as that figure")
	clear()
	var dies := {}
	for i in 30:
		var o = one("skeleton", h.world + Vector2(3, 3), Vector2(-1, 0), "chase", 300 + i)
		dies[o.dead2["die"]] = int(dies.get(o.dead2["die"], 0)) + 1
	_line(dies.size() == 2, "two deaths, dealt by chance: %s of 30" % dies)
	clear()
	_done_note(dir)


func _move(m, i: int) -> String:
	m.bare = m.kind == "boneward" and str(m._moves[i]["id"]) == "bash"
	m.state = "chase"
	m._start(i, h, m.world.distance_to(h.world))
	var t := 0.0
	while t < 4.0 and m.state == "windup":
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var pic := int(m._anim_t * m.art.fps(m._list))
	var list: String = m._list
	var hit := t
	while t < 5.0 and m.state == "recover":
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	m._spear = {}
	return "; %s (%s) lands %.3f s in (picture %d), over %.3f" % [m._moves[i]["id"], list, hit, pic, t]


func _done_note(_dir: String) -> void:
	Dead2.DEAD_ANEW = false
	h.unhurt = false
