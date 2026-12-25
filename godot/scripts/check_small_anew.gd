## THE MOUNTAIN'S SMALL ONES ANEW, LOOKED AT AND CHECKED IN THE GAME (--only=smallanew; act1/small_anew.gd MOUNTAIN_SMALL_ANEW), at the phone's size.
##   --part=look    each on its own floor: a pack of eight and a crowd of twenty round the hero, today's and the new (--who= one of them)
##   --part=rules   the switch off: every one as it was; on: every list as long and as fast, eight sides, life, pace and the blow's moment the same
##   --part=burn    each of them burning, chilled and poisoned
##   --part=film    asleep, waking, running, striking, thrown and dying, in packs, each on its floor (with --write-movie; --who= some of them)
extends RefCounted

const Small := preload("res://scripts/act1/small_anew.gd")
const Anew := preload("res://scripts/anew.gd")
const Iso := preload("res://scripts/iso.gd")
const Packed := preload("res://scripts/packed.gd")
const WHERE := {"rubbling": "floor6", "vulture": "floor7", "devil": "floor8", "wolf": "floor9", "leech": "floor10"}
var M
var h
var C
var home := Vector2.ZERO
var n := 0
var bad: Array = []
var _next := 7000
var _on := false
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
	for who in some:
		match M._arg("part"):
			"look":
				await _look(who, dir)
			"burn":
				await _burn(who, dir)
			"film":
				_to = dir
				await _film(who)
			_:
				await _rules(who)
	Small.MOUNTAIN_SMALL_ANEW = false
	print("SMALLANEW: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


func one(kind: String, at: Vector2, state := "chase"):
	_next += 1
	var m = C.one(kind, at, (h.world - at).normalized() if at.distance_to(h.world) > 0.1 else Vector2(1, 0), state, _next)
	m.art.fetch()
	return m


## Its floor, and there the most open of the places where the game itself lays one of its kind.
func _place(who: String) -> void:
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
	var best: Vector2 = h.world
	var most := -1
	for p in at.slice(0, 60):
		var open := 0
		for j in range(-6, 7):
			for i in range(-6, 7):
				if M._monsters.clear(p.x + i * 0.8, p.y + j * 0.8, 0.3):
					open += 1
		if open > most:
			most = open
			best = p
	h.world = best
	h._place()
	print("  %s at %s, open %d of 169 (%d places)" % [who, best, most, at.size()])
	await M._wait(1.2)


## Places round him, `count` of them, ring by ring, on open floor.
func _round(count: int, from := 1.7, step := 1.15) -> Array:
	var out: Array = []
	var ring := 0
	while out.size() < count and ring < 8:
		var r := from + ring * step
		var k := int(TAU * r / 1.45)
		for i in k:
			var p: Vector2 = h.world + Vector2.from_angle((i + 0.5 * (ring % 2)) * TAU / k + 0.3 * sin(i * 2.3 + ring)) * (r + 0.22 * sin(i * 5.1 + ring))
			if out.size() < count and M._monsters.clear(p.x, p.y, 0.3):
				out.append(p)
		ring += 1
	return out


func _look(who: String, dir: String) -> void:
	await _place(who)
	for on in [false, true]:
		Small.MOUNTAIN_SMALL_ANEW = on
		for count in [8, 20]:
			C.clear()
			var at := _round(count)
			for i in at.size():
				var m = one(who, at[i])
				m.held_in = true
				m._anim_t = i * 0.13
				if who == "rubbling":
					m.h2.a1["pile"] = 0
				if who == "vulture" and i % 3:
					m.h2.a1["lift"] = 26.0
					m._set_list("walk")
			await M._wait(2.2)
			for i in M._monsters.list.size():
				var m = M._monsters.list[i]
				m._anim_t = i * 0.13
				m._show()
			await _shot("%s/%s_%d_%s.png" % [dir, who, count, "new" if on else "today"])
	print("  %s: looked at" % who)


func _burn(who: String, dir: String) -> void:
	await _place(who)
	Small.MOUNTAIN_SMALL_ANEW = true
	C.clear()
	var at := _round(6, 2.0)
	for i in at.size():
		var m = one(who, at[i])
		m.held_in = true
		m.max_life = 1e5
		m.life = 1e5
		if who == "rubbling":
			m.h2.a1["pile"] = 0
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
		Small.MOUNTAIN_SMALL_ANEW = on
		C.clear()
		# (a twister drags him off: back to where he stood)
		h.world = stood
		h._place()
		var a = one(who, h.world + Vector2(3, 0), "sleep")
		if not on:
			was = a.art
			_line(not a.has_meta("small") and not a.art.has_meta("small"), "%s, the switch off: drawn from %s" % [who, a.art.name])
		else:
			var short := []
			for l in was._names:
				if was.count(0, l) != a.art.count(0, l) or not is_equal_approx(was.fps(l), a.art.fps(l)):
					short.append("%s %d at %s, was %d at %s" % [l, a.art.count(0, l), a.art.fps(l), was.count(0, l), was.fps(l)])
				for v in a.art.sides:
					if a.art.count(v, l) != a.art.count(0, l):
						short.append("%s from side %d" % [l, v])
			_line(short.is_empty(), "%s: each of its %d lists as long and as fast as today's, from %d sides%s" % [who, was._names.size(), a.art.sides, "" if short.is_empty() else ": " + str(short)])
			var pals := {}
			for i in 30:
				pals[one(who, h.world + Vector2(4, 1), "sleep").get_meta("small")["look"]] = 1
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
			var striking: bool = m.state == "act" and m._list == "attack"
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
			if who == "vulture":
				m.h2.a1["lift"] = 0.0
				m._lift = 0.0
			m.stun_t = 1.4
			var sh: Dictionary = Small.shown(m, {})
			_line(sh.get("list") == "down", "%s held long: %s" % [who, sh])
			var img: Image = Anew.picture(m._sprite)
			var cols := {}
			for y in img.get_height():
				for x in img.get_width():
					cols[img.get_pixel(x, y)] = true
			_line(cols.size() > 8 and cols.keys().any(func(c): return c.a == 0.0), "%s read back in its colours for a body cut in two: %d colours" % [who, cols.size()])
	_line(got[true] == got[false], "%s, off: %s; on: %s" % [who, got[false], got[true]])


# --- the film ---

func _for(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		await RenderingServer.frame_post_draw
		# (the picture as the phone shows it: Godot's own film is the project's size; its sound is used)
		if _on:
			M.get_viewport().get_texture().get_image().save_jpg("%s/f%06d.jpg" % [_to, Engine.get_frames_drawn()], 0.97)
		if each.is_valid():
			each.call()
		h.life = maxf(h.life, h.max_life * 0.6)
		t += M.get_process_delta_time()


func _mark(what: String) -> void:
	_on = what != "end"
	print("FILM %s %d" % [what, Engine.get_frames_drawn()])


func _stop() -> void:
	h.auto_attack = false


func _fight() -> void:
	var best = null
	var bd := 99.0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < bd:
			bd = m.world.distance_to(h.world)
			best = m
	_stop()
	if best != null and bd <= 2.2:
		h._turn((best.world - h.world).normalized())
		h.auto_attack = true


func _film(who: String) -> void:
	Small.MOUNTAIN_SMALL_ANEW = true
	await _place(who)
	h.max_life = 4000.0
	h.life = 4000.0
	h.unhurt = false
	home = h.world
	# (`--bare=1`: the picture alone, without the buttons, the quest and the place's name)
	if M._arg("bare") == "1":
		for c in [M._hud, M._mini]:
			if c != null:
				c.visible = false
	# (the place's own words gone first)
	await _for(16.0)
	_mark("near")
	# (a short one: --bare=1)
	var k := 0.82 if M._arg("bare") == "1" else 1.0
	# ASLEEP, then they wake and come
	var count := {"rubbling": 9, "vulture": 5, "devil": 4, "wolf": 6, "leech": 8}[who] as int
	var at := _round(count, 3.2, 1.0)
	for i in at.size():
		var m = one(who, at[i], "sleep")
		m.held_in = true
		m.max_life = 400.0
		m.life = 400.0
	await _for(1.7 * k)
	for m in M._monsters.list:
		m.held_in = false
		m.state = "chase"
	await _for({"devil": 5.6, "vulture": 5.6, "wolf": 4.6, "leech": 4.4}.get(who, 3.6) * k)
	# STRUCK, THROWN
	for m in M._monsters.list:
		if not m.dead and m.world.distance_to(h.world) < 3.4 and m._lift < 9.0:
			m.throw_from(h.world, 1.6, 0.28)
			m.stun_for(1.5, "", true)
	await _for(2.1 * k)
	# HE FIGHTS THEM, they die
	_mark("fight")
	for m in M._monsters.list:
		m.life = minf(m.life, 30.0)
	await _for(2.4 * k, _fight)
	_stop()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.dead:
			m.life = 1.0
			m.hurt(9.0)
			await _for(0.16)
	await _for(1.6 * k)
	_mark("end")
