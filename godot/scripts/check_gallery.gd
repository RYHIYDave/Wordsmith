## FLOOR 18 ANEW, LOOKED AT (`--only=gallery --placesanew=18 --shots=<dir> --phone=1266x585 --touch=1`; without --placesanew the same places as they are today):
##   --view=first,fight,glasses,hall     the stills (all, if none is named)
##   --at=x,y;x,y                     any other places
##   --part=walk                      every screen of the way from where he comes in to the Censor, without the HUD; the most draw calls of any
##   --part=work                      what is alive: she in the glasses, her head, a mirror struck, a pane in the floor (told in numbers and pictures)
##   --part=film                      the film's walk (its frames are written by --write-movie)
extends RefCounted

const VIEWS := {"first": Vector2(12.6, 53.4), "fight": Vector2(33.4, 52.4), "glasses": Vector2(112.6, 38.9), "hall": Vector2(143.6, 45.6)}
const PACK := [["lady", -2.6, 1.0], ["reflection", 0.6, -2.6], ["lady", 2.9, 0.6], ["lady", 2.2, 2.6], ["reflection", -3.6, -1.6], ["lady", 4.6, -1.2], ["lady", -1.4, 2.8], ["reflection", 5.2, 1.6]]

var _m
var _h
var _dir := ""


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	await M.go_to("floor18", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag: String = "new" if M.prison_anew != null else "today"
	match M._arg("part"):
		"walk":
			await _walk(tag)
			return
		"work":
			await _work()
			return
		"film":
			await _film()
			return
	var spots: Dictionary = VIEWS.duplicate()
	if M._arg("at") != "":
		spots = {}
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	for v in spots:
		if M._arg("view") != "" and not M._arg("view").split(",").has(v):
			continue
		await _still(v, spots[v], tag)
	print("GALLERY DONE (%s)" % tag)


func _kinds(k: String) -> Array:
	return _m._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and (m.kind == k or str(m.kind).contains(k)))


func _away(at: Vector2) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m) and not (m.boss and _m._arg("part") == "film"):
			m.state = "sleep"
			if m.world.distance_to(at) < 26.0:
				m.world = Vector2(28.5, 13.0) if at.distance_to(Vector2(28.5, 13.0)) > 40.0 else Vector2(161.0, 39.0)
				m._place()


func _quiet() -> void:
	if _m._hud != null:
		_m._hud.card = {}
		_m._hud.floor_card = {}
	if _m.guide != null:
		_m.guide._speak = {}


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	_m.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [_dir, name])


func _calls() -> int:
	var vp: Viewport = _m.get_viewport()
	return vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME) + vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)


func _bare(on: bool) -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = not on


func _still(v: String, at: Vector2, tag: String) -> void:
	_h.world = at
	_h.face = Vector2(1, 0) if v != "hall" else Vector2(-0.7, -0.7)
	_h._place()
	_away(at)
	await _m._wait(1.6)
	_quiet()
	if v == "glasses":
		# (he has come along the gallery to here, and she with him)
		_h.world = at - Vector2(5.0, 0)
		_h._place()
		for i in 200:
			if _h.world.x >= at.x - 0.3:
				break
			_go(Vector2(32, 16).normalized())
			_away(_h.world)
			await _m.get_tree().process_frame
	elif v == "hall":
		for m in _m._monsters.list:
			if is_instance_valid(m) and m.boss:
				m.world = at + Vector2(-2.6, -2.8)
				m.face = (at - m.world).normalized()
				m.state = "chase"
				m._cd = 9.0
				m._place()
	elif v == "fight":
		var used: Array = []
		var firsts := PACK.filter(func(q): return q[0] == "reflection")
		for w in firsts + PACK.filter(func(q): return q[0] != "reflection"):
			for m in _kinds(w[0]):
				if not used.has(m) and not m.boss:
					used.append(m)
					m.world = at + Vector2(w[1], w[2])
					m.face = (at - m.world).normalized()
					m.state = "chase"
					m._place()
					# (his reflections first: they step out of the glasses, which takes them a breath and a half)
					if w == firsts[-1]:
						await _m._wait(1.75)
						_h.world = at
						_h._place()
					break
		print("GALLERY the pack: %d" % used.size())
	for i in 6:
		await _m._wait(0.07)
		await _shot("%s_%s_%d" % [v, tag, i])
	_go(Vector2.ZERO)
	print("GALLERY %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
	_bare(true)
	await RenderingServer.frame_post_draw
	await _shot("%s_%s_bare" % [v, tag])
	_bare(false)


func _way(from: Vector2, to: Vector2) -> Array:
	var map = _m.map
	var a: int = int(from.y) * map.w + int(from.x)
	var b: int = int(to.y) * map.w + int(to.x)
	var came := {a: a}
	var q := [a]
	var i := 0
	while i < q.size() and q[i] != b:
		var c: int = q[i]
		i += 1
		for d in [1, -1, map.w, -map.w]:
			var n: int = c + d
			if n >= 0 and n < map.walk.size() and not came.has(n) and map.tiles[n] == 1 and (map.walk[n] != 0 or n == b):
				came[n] = c
				q.append(n)
	if not came.has(b):
		return []
	var out: Array = []
	var c := b
	while c != a:
		out.push_front(Vector2(c % map.w + 0.5, c / map.w + 0.5))
		c = came[c]
	return out


func _walk(tag: String) -> void:
	var way := _way(_m.map.start, Vector2(143.5, 47.5))
	_bare(true)
	var most := 0
	var where := Vector2.ZERO
	var k := 0
	for i in range(0, way.size(), 12):
		_h.world = way[i]
		_h._place()
		for m in _m._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
		await _m._wait(0.45)
		await _shot("walk_%s_%02d" % [tag, k])
		if _calls() > most:
			most = _calls()
			where = way[i]
		k += 1
	print("GALLERY WALK %s: %d tiles, %d screens; most draw calls %d, at %s" % [tag, way.size(), k, most, where])
	if _m.prison_anew != null:
		print("GALLERY WALK held: ", _m.prison_anew.held())


func _go(d: Vector2) -> void:
	var t = _m._touch
	t.stick["active"] = d != Vector2.ZERO
	t.stick["ox"] = 88.0
	t.stick["oy"] = 226.0
	t.stick["dx"] = d.x * 40.0
	t.stick["dy"] = d.y * 40.0
	_h.auto_dir = d


func _screen(d: Vector2) -> Vector2:
	return Vector2((d.x - d.y) * 32.0, (d.x + d.y) * 16.0).normalized()


func _place_him(at: Vector2) -> void:
	_h.world = at
	_h._place()
	_away(at)
	_quiet()


## WHAT IS ALIVE: she, glass after glass, down the last gallery; and back; a mirror cracked, then burst, its light gone; a pane in the floor.
func _work() -> void:
	var P = _m.prison_anew
	if P == null:
		print("GALLERY WORK: the switch is off")
		return
	for leg in [["gallery", Vector2(57.5, 37.6), Vector2(78.5, 37.6)], ["last", Vector2(103.0, 38.9), Vector2(124.0, 38.9)], ["back", Vector2(78.0, 37.6), Vector2(62.0, 37.6)], ["side", Vector2(29.0, 24.0), Vector2(29.0, 42.0)]]:
		# (--leg=gallery and so on: only that way along; --leg=rest: what comes after them)
		if _m._arg("leg") not in ["", leg[0]]:
			continue
		_place_him(leg[1])
		await _m._wait(0.6)
		var told: Array = []
		var to: Vector2 = leg[2]
		var t := 0.0
		var k := 0
		while _h.world.distance_to(to) > 0.7 and t < 9.0:
			_go(_screen(to - _h.world))
			_away(_h.world)
			await _m.get_tree().process_frame
			t += _m.get_process_delta_time()
			if P._seen_in >= 0 and (told.is_empty() or told[-1][0] != P._seen_in):
				told.append([P._seen_in, snappedf(P._q.x - (_h.world.x if leg[0] != "side" else _h.world.y), 0.1)])
			if int(t / 0.55) != k:
				k = int(t / 0.55)
				await _shot("work_%s_%02d" % [leg[0], k])
		_go(Vector2.ZERO)
		await _m._wait(0.8)
		await _shot("work_%s_stop" % leg[0])
		print("GALLERY WORK she, %s: in the glasses [number, how far ahead of him] %s; standing still she is %s" % [leg[0], told, "there" if P._here > 0.9 else "gone"])
	if _m._arg("leg") not in ["", "rest"]:
		return
	# he stands by the last glass
	_place_him(Vector2(113.2, 38.6))
	_go(_screen(Vector2(1, 0)))
	await _m._wait(0.35)
	_go(Vector2.ZERO)
	for i in 4:
		_away(_h.world)
		await _m._wait(0.6)
		await _shot("work_turn_%d" % i)
	print("GALLERY WORK the last glass: her head turned %.1f of 5" % P._turned)
	_place_him(Vector2(60.5, 37.2))
	var before := _lit()
	var glasses = _m.get_tree().root.find_children("*", "", true, false).filter(func(n): return n.has_method("in_shards") and n.has_method("strike"))
	for i in 2:
		glasses[0].strike(Vector2(61.5, 36.0), 0.6)
		await _m._wait(0.9)
		await _shot("work_struck_%d" % (i + 1))
	print("GALLERY WORK a mirror struck twice: %s; dots of floor in the light %d, then %d" % [glasses[0].mirrors.filter(func(q): return int(q["frame"]) > 0).map(func(q): return [q["state"], q["frame"]]), before, _lit()])
	for b in [["warn", 0.5], ["up", 0.4], ["up", 1.0]]:
		_place_him(Vector2(67.6, 38.0))
		P.show_trap(5, b[0], b[1], false)
		await _shot("work_trap_%s%d" % [b[0], int(b[1] * 10)])
	# her hall: a great light less with each third of her life
	_place_him(Vector2(145.0, 47.5))
	for m in _m._monsters.list:
		if is_instance_valid(m) and m.boss:
			for k in [0.9, 0.55, 0.2]:
				m.life = m.max_life * k
				await _m._wait(1.2)
				_h.life = _h.max_life
				await _shot("work_hall_%d" % int(k * 100))
				print("GALLERY WORK her life %.2f: %d of the hall's great lights out" % [k, P._panes.filter(func(q): return q["who"] >= 1000 and q["k"] >= 1.0).size()])
	print("GALLERY WORK DONE")


func _lit() -> int:
	var n := 0
	var F: Image = _m.prison_anew._floor
	for y in range(35 * 8, 42 * 8):
		for x in range(56 * 8, 66 * 8):
			n += 1 if F.get_pixel(x, y).r > 0.5 else 0
	return n


var _on := false


## A frame of the film, kept while it is on.
func _frame() -> float:
	if _on:
		await RenderingServer.frame_post_draw
		_m.get_viewport().get_texture().get_image().save_jpg("%s/f%06d.jpg" % [_dir, Engine.get_frames_drawn()], 0.95)
	else:
		await _m.get_tree().process_frame
	_h.life = maxf(_h.life, _h.max_life * 0.6)
	return _m.get_process_delta_time()


func _mark(name: String) -> void:
	_on = name not in ["cut", "end"]
	print("FILM %s %d" % [name, Engine.get_frames_drawn()])


func _for(secs: float) -> void:
	var t := 0.0
	while t < secs:
		t += await _frame()


## He walks to a place; whoever comes at him on the way is fought first.
func _to(at: Vector2, fight := true, most := 14.0) -> void:
	var way := _way(_h.world, at)
	var t := 0.0
	while not way.is_empty() and t < most:
		t += await _frame()
		var foe = null
		var bd := 5.0
		if fight:
			for m in _m._monsters.list:
				if is_instance_valid(m) and not m.dead and m.state not in ["sleep", "rise"] and m.world.distance_to(_h.world) < bd:
					bd = m.world.distance_to(_h.world)
					foe = m
		_h.auto_attack = false
		if foe != null:
			if bd > 1.5:
				_go(_screen(foe.world - _h.world))
			else:
				_go(Vector2.ZERO)
				_h._turn((foe.world - _h.world).normalized())
				_h.auto_attack = true
			if int(t * 60.0) % 30 == 0:
				way = _way(_h.world, at)
			continue
		# (he cuts corners: whatever of the way he has come by is behind him)
		for k in range(mini(4, way.size() - 1) - 1, -1, -1):
			if _h.world.distance_to(way[k]) < 1.1:
				way = way.slice(k + 1)
				break
		if way.size() == 1 and _h.world.distance_to(way[0]) < 1.0:
			break
		_go(_screen(way[mini(2, way.size() - 1)] - _h.world))
	_go(Vector2.ZERO)
	_h.auto_attack = false


func _pack(at: Vector2, who: Array) -> void:
	for w in who:
		for m in _kinds(w[0]):
			if not m.boss and not m.has_meta("used"):
				m.set_meta("used", true)
				m.world = at + Vector2(w[1], w[2])
				m.face = (_h.world - m.world).normalized()
				m.state = "sleep"
				m._place()
				break


## One run, cut where a FILM line says so (tools/gallery_film.sh): in; a fight; the glasshouse; the chapel; she in the glasses; her hall.
func _film() -> void:
	_h.unhurt = false
	_h.max_life = 900.0
	_h.life = 900.0
	_place_him(Vector2(11.2, 55.6))
	await _for(5.0)
	_quiet()
	# (--from=queen: only her hall)
	if _m._arg("from") == "queen":
		await _film_hall()
		return
	_mark("in")
	await _for(0.8)
	await _to(Vector2(13.5, 51.5), false)
	await _to(Vector2(24.0, 51.6), false)
	_mark("cut")
	_place_him(Vector2(26.0, 52.5))
	_pack(Vector2(33.0, 52.3), [["lady", 0, 0], ["lady", 1.5, 1.3], ["lady", 1.2, -1.6], ["reflection", 3.5, 0.5], ["reflection", 3.2, -1.2], ["lady", 4.4, 1.8]])
	await _for(0.6)
	_mark("fight")
	await _to(Vector2(38.5, 52.5), true, 11.0)
	_mark("cut")
	_place_him(Vector2(39.6, 36.6))
	_pack(Vector2(47.0, 37.0), [["qguard", 0, 0], ["qguard", 1.4, 1.2], ["lady", 1.0, -1.6]])
	await _for(0.6)
	_mark("glasshouse")
	await _to(Vector2(51.5, 38.5), true, 9.0)
	_mark("cut")
	_place_him(Vector2(84.2, 40.4))
	await _for(0.6)
	_mark("chapel")
	await _to(Vector2(91.6, 40.6), false)
	await _for(1.6)
	_mark("cut")
	_place_him(Vector2(102.8, 39.4))
	await _for(0.6)
	_mark("glasses")
	await _to(Vector2(108.2, 38.6), false)
	await _for(1.1)
	await _to(Vector2(114.3, 38.4), false)
	await _for(2.4)
	await _to(Vector2(120.5, 39.6), false)
	_mark("cut")
	await _film_hall()


func _film_hall() -> void:
	# (the floor's others taken off it, as the entrance's own check does: laid in one heap somewhere they bring the game to a stand)
	for m in _m._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			_m._monsters.take_off(m)
	_place_him(Vector2(126.0, 40.5))
	await _for(0.4)
	_mark("queen")
	await _to(Vector2(134.5, 40.6), false, 4.0)
	await _for(17.0)
	await _to(Vector2(143.0, 46.0), true, 13.0)
	await _for(0.6)
	_mark("end")
	print("GALLERY FILM DONE")
