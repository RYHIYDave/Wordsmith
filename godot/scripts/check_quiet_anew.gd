## FLOOR 20 ANEW, LOOKED AT (`--only=quietanew --placesanew=20 --shots=<dir> --phone=1266x585 --touch=1`; without --placesanew the same places as they are
## today). The stills, or with --view=first,fight,great,hall some of them; --at=x,y;x,y any other places (after the banners are gone).
##   --part=walk   every screen of the way from where he comes in to the stair, and the top, without the HUD; the most draw calls of any
##   --part=work [--bit=beat|hands|word|fight]   what is alive: a wingbeat frame by frame, the hands, the trapdoor, the last word knocked down, the way on, colour coming back
##   --part=film   the film's walk (its frames are written here, its sound by --write-movie: tools/quiet_film.sh)
extends RefCounted

const VIEWS := {"first": Vector2(23.6, 90.6), "fight": Vector2(39.5, 86.4), "great": Vector2(24.2, 87.6), "hall": Vector2(86.4, 54.6)}
const AROUND := [Vector2(-2.6, 0.8), Vector2(-0.6, 2.4), Vector2(2.4, 1.4), Vector2(3.4, -1.2), Vector2(0.8, -2.8), Vector2(-3.4, -2.2), Vector2(4.6, 2.4), Vector2(-4.4, 1.6)]

var _m
var _h
var _dir := ""
var _on := false


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	await M.go_to("floor20", "down")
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
	var kinds := {}
	for m in M._monsters.list:
		kinds[str(m.kind)] = int(kinds.get(str(m.kind), 0)) + 1
	print("QUIET who lives here: ", kinds)
	var spots: Dictionary = VIEWS.duplicate()
	if M._arg("at") != "":
		spots = {}
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	# (the first banners and the place's name gone)
	await _wait(5.0)
	for v in spots:
		if M._arg("view") == "" or M._arg("view").split(",").has(v):
			await _still(v, spots[v], tag)
	print("QUIET DONE (%s)" % tag)


func _wait(secs: float) -> void:
	await _m._wait(secs)


func _boss():
	for m in _m._monsters.list:
		if is_instance_valid(m) and m.boss and str(m.kind) == "moth":
			return m
	return null


func _away(at: Vector2) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss:
			m.state = "sleep"
			if m.world.distance_to(at) < 26.0:
				m.world = Vector2(30.5, 11.5) if at.distance_to(Vector2(30.5, 11.5)) > 30.0 else Vector2(22.5, 91.5)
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


func _place_him(at: Vector2) -> void:
	_h.world = at
	_h._place()
	_away(at)
	_quiet()


func _still(v: String, at: Vector2, tag: String) -> void:
	if _m.prison_anew != null:
		_m.prison_anew._next = 30.0
		_m.prison_anew._beat = -1.0
	_place_him(at)
	_h.face = Vector2(1, 0) if v != "hall" else Vector2(0.1, -1).normalized()
	_h._place()
	await _wait(1.6)
	_quiet()
	var P = _m.prison_anew
	if P != null:
		P._next = 30.0
	if v == "fight":
		var used := 0
		for m in _m._monsters.list:
			if used < AROUND.size() and is_instance_valid(m) and not m.boss and not m.dead and not str(m.kind).contains("elite"):
				m.world = at + AROUND[used]
				m.face = (at - m.world).normalized()
				m.state = "chase"
				m._place()
				used += 1
		print("QUIET the pack: %d" % used)
	elif v == "great" and P != null:
		P._next = 0.0
		await _wait(1.0)
	elif v == "hall":
		var b = _boss()
		if b != null:
			b.world = at + Vector2(1.0, -1.6)
			b.face = (at - b.world).normalized()
			b._place()
			b.set_process(false)
			b.set_physics_process(false)
	for i in 5:
		await _wait(0.12)
		await _shot("%s_%s_%d" % [v, tag, i])
	print("QUIET %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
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
	var way := _way(Vector2(22.5, 90.5), Vector2(31.5, 11.5)).filter(func(w): return true)
	var spots: Array = []
	for i in range(0, way.size(), 8):
		spots.append(way[i])
	spots.append_array([Vector2(13.5, 51.0), Vector2(54.5, 82.0), Vector2(87.5, 54.5), Vector2(82.5, 49.5)])
	_bare(true)
	var most := 0
	var where := Vector2.ZERO
	for k in spots.size():
		_h.world = spots[k]
		_h._place()
		for m in _m._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
		await _wait(0.4)
		await _shot("walk_%s_%02d" % [tag, k])
		if _calls() > most:
			most = _calls()
			where = spots[k]
	print("QUIET WALK %s: %d tiles, %d screens; most draw calls %d, at %s" % [tag, way.size(), spots.size(), most, where])
	if _m.prison_anew != null:
		print("QUIET WALK held: ", _m.prison_anew.held())


## WHAT IS ALIVE, each looked at where it happens.
func _work() -> void:
	var P = _m.prison_anew
	if P == null:
		print("QUIET WORK: the switch is off")
		return
	var bit: String = _m._arg("bit")
	await _wait(4.0)
	# a wingbeat, low down and high up
	for q in [["low", Vector2(24.5, 88.5)], ["high", Vector2(30.4, 50.4)]] if bit in ["", "beat"] else []:
		_place_him(q[1])
		await _wait(0.8)
		P._next = 0.0
		for i in 8:
			await _wait(0.38)
			await _shot("work_beat_%s_%d" % [q[0], i])
		await _wait(1.6)
		print("QUIET WORK beat %s: wave gone %s, next in %.1f s" % [q[0], P._beat < 0.0, P._next])
	if bit == "beat":
		return
	# the hands
	if bit in ["", "hands"]:
		await _hands(P)
	if bit == "hands":
		return
	if bit == "fight":
		await _last(P)
		return
	# the trapdoor
	var L = _m.look
	var b = _boss()
	if b != null:
		b.world = Vector2(87.5, 49.5)
		b.set_process(false)
		b.set_physics_process(false)
	_m._doors.set_process(false)
	_place_him(Vector2(86.0, 54.0))
	await _wait(1.0)
	await _shot("work_word_0")
	L.show_variant("trap", 1.0)
	print("QUIET WORK trapdoor: %s shut" % (P._movers["lid0"]["shown"] == 1))
	# the last word knocked down, as her fight does it
	L.show_variant("lectern", 1.0)
	for i in 10:
		await _wait(0.13)
		await _shot("work_word_%d" % (i + 1))
	L.clear_variant("trap")
	print("QUIET WORK trapdoor: %s open; the word is down: %s" % [P._movers["lid0"]["shown"] == 0, P._down >= 0.0])
	# her fall: colour comes back, and the way on
	L.play_variant("onwarp")
	L.play_variant("onway", 0.0, true)
	if b != null:
		b.visible = false
		b.dead = true
	for i in 8:
		await _wait(1.9)
		await _shot("work_home_%d" % i)
	print("QUIET WORK colour: %s; the way on: %s" % [P._home_k, P._movers["onward0"]["shown"] == 1])
	print("QUIET WORK DONE")


# --- the film ---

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


## Her last phase as she comes to it herself: the flame knocked from its stand, she down on it; then her fall, and the colour.
func _last(P) -> void:
	var b = _boss()
	_place_him(Vector2(89.6, 54.8))
	await _wait(3.0)
	b.life = b.max_life * 0.2
	var t := 0.0
	while t < 25.0 and not b.h2.perched():
		await _wait(0.1)
		t += 0.1
		if P._down >= 0.0 and P._t - P._down < 0.11:
			await _shot("work_last_down")
	print("QUIET WORK her last phase: down on it %s after %.1f s, the word down %s" % [b.h2.perched(), t, P._down >= 0.0])
	for i in 4:
		await _wait(0.9)
		await _shot("work_last_%d" % i)
	_h.unhurt = true
	b.hurt(b.max_life * 2.0) if b.has_method("hurt") else b.set("life", 0.0)
	for i in 5:
		await _wait(2.6)
		await _shot("work_fall_%d" % i)
	print("QUIET WORK her fall: dead %s; colour %s; the way on %s" % [not is_instance_valid(b) or b.dead, P._home_k, P._on_way])


## Pressed out as he comes near.
func _hands(P) -> void:
	_place_him(Vector2(17.0, 41.0))
	await _wait(2.0)
	await _shot("work_hands_0")
	_place_him(Vector2(16.8, 34.6))
	await _wait(2.4)
	await _shot("work_hands_1")
	print("QUIET WORK hands: step %d of 2" % P._movers["hands0"]["shown"])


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
		if _h.world.x > 61.0 and at.x < 61.0:
			break
		var foe = null
		var bd := 6.0
		if fight:
			for m in _m._monsters.list:
				if is_instance_valid(m) and not m.dead and m.state not in ["sleep", "rise"] and m.world.distance_to(_h.world) < bd:
					bd = m.world.distance_to(_h.world)
					foe = m
		_h.auto_attack = false
		if foe != null:
			if bd > (2.4 if foe.boss else 1.5):
				_go(_screen(foe.world - _h.world))
			else:
				_go(Vector2.ZERO)
				_h._turn((foe.world - _h.world).normalized())
				_h.auto_attack = true
			if int(t * 60.0) % 30 == 0:
				way = _way(_h.world, at)
			continue
		for k in range(mini(4, way.size() - 1) - 1, -1, -1):
			if _h.world.distance_to(way[k]) < 1.1:
				way = way.slice(k + 1)
				break
		if way.size() == 1 and _h.world.distance_to(way[0]) < 1.0:
			break
		_go(_screen(way[mini(2, way.size() - 1)] - _h.world))
	_go(Vector2.ZERO)
	_h.auto_attack = false


func _pack(at: Vector2, n: int) -> void:
	for m in _m._monsters.list:
		if n > 0 and is_instance_valid(m) and not m.boss and not m.dead and not m.has_meta("used"):
			m.set_meta("used", true)
			n -= 1
			m.world = at + AROUND[n] * 0.7
			m.face = (_h.world - m.world).normalized()
			m.state = "sleep"
			m._place()


## He fights her as a player would: never long in one place, at her sides and a little behind her, so that she is whole in the picture and he is seen; in, a blow or two, and off again.
func _duel(b, secs: float) -> void:
	var t := 0.0
	var mid := Vector2(87.5, 51.5)
	while t < secs and is_instance_valid(b) and not b.dead:
		var u := fmod(t, 2.4)
		var side := deg_to_rad([168.0, -178.0, -105.0, -92.0, -100.0, 172.0, 165.0][int(t / 2.4) % 7])
		var off := 2.1 if u > 0.7 and u < 1.7 else 4.6
		var to: Vector2 = b.world + Vector2.from_angle(side) * off
		if to.distance_to(mid) > 7.2:
			to = mid + (to - mid).normalized() * 7.2
		var d: Vector2 = to - _h.world
		_h.auto_attack = false
		if d.length() > 0.45:
			_go(_screen(d))
		else:
			_go(Vector2.ZERO)
		if u > 0.7 and u < 1.7 and b.world.distance_to(_h.world) < 2.9:
			_go(Vector2.ZERO)
			_h._turn((b.world - _h.world).normalized())
			_h.auto_attack = true
		t += await _frame()
	_go(Vector2.ZERO)
	_h.auto_attack = false


## One run, cut where a FILM line says so (tools/quiet_film.sh): in, a fight among the looms, the great cocoon and the wingbeat, the hands, the stair, her.
func _film() -> void:
	_h.unhurt = false
	_h.max_life = 900.0
	_h.life = 900.0
	var P = _m.prison_anew
	if _m._arg("bit") != "stair":
		_place_him(Vector2(20.4, 90.6))
		await _for(5.5)
		_quiet()
		P._next = 2.0
		_mark("in")
		await _for(0.8)
		await _to(Vector2(26.0, 88.0), false)
		await _for(1.2)
		_mark("cut")
		_place_him(Vector2(33.5, 87.5))
		_pack(Vector2(39.5, 87.0), 5)
		await _for(0.8)
		_mark("looms")
		await _to(Vector2(41.5, 87.0), true, 10.0)
		_mark("cut")
		_place_him(Vector2(35.5, 70.5))
		_pack(Vector2(30.5, 69.0), 5)
		await _for(1.0)
		P._next = 0.6
		_mark("cocoon")
		await _for(1.5)
		await _to(Vector2(29.5, 71.0), true, 11.0)
		await _for(0.6)
		_mark("cut")
		_place_him(Vector2(20.5, 40.5))
		await _for(0.8)
		P._next = 2.2
		_mark("hands")
		await _to(Vector2(17.4, 34.2), false)
		await _for(2.8)
		_mark("cut")
	_place_him(Vector2(28.6, 14.0))
	for m in _m._monsters.list:
		# (all of them gone: `_away` had them on one tile, and there their names would make room for one another without end)
		if is_instance_valid(m) and not m.boss:
			m.dead = true
			m.visible = false
	await _for(0.8)
	P._next = 0.4
	_mark("stair")
	await _to(Vector2(32.5, 11.5), false, 4.0)
	var t := 0.0
	while _h.world.x < 61.0 and t < 4.0:
		_go(_screen(Vector2(34, 10) - _h.world))
		t += await _frame()
	_go(Vector2.ZERO)
	await _for(10.4)
	var b = _boss()
	if b != null:
		await _duel(b, 15.0)
	_mark("end")
	print("QUIET FILM DONE")
