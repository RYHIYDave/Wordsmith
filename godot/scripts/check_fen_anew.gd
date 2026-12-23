## FLOOR 10 ANEW, ITS STILLS (`--only=fenanew [--placesanew=10] --shots=<dir> --phone=1266x585 --touch=1 [--view=first,fight,great,hall] [--at=x,y;x,y]
## [--laying=...]`): the same places with the switch off and on, the same figures; the frame's draw calls and memory at each. `--part=walk`: sixteen
## places of the way without the HUD. `--part=film`: its film.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Places := preload("res://scripts/places_anew.gd")
const F := preload("res://scripts/act1/colossus_fight.gd")
const VIEWS := {"first": Vector2(20.6, 194.2), "fight": Vector2(87.4, 158.6), "under": Vector2(58.6, 189.4), "great": Vector2.ZERO, "hall": Vector2(485.0, 106.0)}
const RING := [Vector2(-2.6, -0.8), Vector2(0.4, 2.8), Vector2(2.7, 1.2), Vector2(1.6, -2.4), Vector2(-1.8, 2.4), Vector2(-3.2, -2.6), Vector2(3.3, -0.9), Vector2(-0.4, -3.4)]

var _m
var _h
var _dir := ""


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	_m = M
	_h = hero
	_dir = dir
	var lay: String = M._arg("laying") if M._arg("laying") != "" else "floor10v3"
	M.visit_keep = {"place": "floor10", "seed": 4242, "layout": lay}
	await M.go_to("floor10", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Places.ON.has(10) else "today"
	# (what he and they walk by: the same to the byte with the switch on and off)
	print("FENANEW %s %s: tiles %s walk %s step %s nav %s" % [lay, tag, hash(M.map.tiles), hash(M.map.walk), hash(M.map.step), hash(M.map.nav)])
	if M._arg("part") == "grid":
		return
	match M._arg("part"):
		"walk":
			await _walk(lay, tag)
			return
		"film":
			await _film()
			return
		"gate":
			# (the eye at the gateway, a picture every so often)
			await _go(M.map.f10gate.at(-1.6, -1.2))
			M.prison_anew._looked = 0.0
			M.prison_anew.mode = "with"
			M.prison_anew.at = M.map.f10gate.at(-1.0, -9.0)
			for i in 34:
				await M._wait(0.17)
				_quiet()
				await _shot("gate_%02d" % i, true)
				print("GATE %02d looked %.2f mode %s" % [i, M.prison_anew._looked, M.prison_anew.mode])
			return
		"onward":
			await _onward(tag)
			return
	var spots: Dictionary = VIEWS.duplicate()
	var only: Array = Array(M._arg("view").split(",", false))
	if M._arg("at") != "":
		spots = {}
		only = []
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	for v in spots:
		if not only.is_empty() and not only.has(v):
			continue
		if v == "great":
			spots[v] = M.map.f10gate.at(-1.6, -1.2)
		await _go(spots[v])
		if v == "great" and M.prison_anew != null:
			var A = M.prison_anew
			for i in 240:
				if A._looked > (1.4 if Places.EYE_AT_GATE == 1 else 3.3):
					break
				await M._wait(0.05)
		if v == "fight":
			var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
			near.sort_custom(func(a, b): return a.world.distance_squared_to(spots[v]) < b.world.distance_squared_to(spots[v]))
			for i in mini(8, near.size()):
				near[i].world = spots[v] + RING[i]
				near[i].face = (hero.world - near[i].world).normalized()
				near[i].state = "chase"
				near[i]._place()
			await M._wait(0.25)
		elif v == "hall":
			for m in M._monsters.list:
				if is_instance_valid(m) and m.boss:
					M._monsters.wake(m)
			await M._wait(float(M._arg("hallfor")) if M._arg("hallfor") != "" else 4.0)
			hero.world = spots[v]
		_quiet()
		await _shot("%s_%s" % [v, tag])
	print("FENANEW DONE (%s)" % tag)


func _go(p: Vector2) -> void:
	_h.world = p
	_h.face = Vector2(1, 0)
	_h._place()
	var far := 0
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss:
			m.state = "sleep"
			if m.world.distance_to(p) < 13.0:
				m.world = p + Vector2(14.0 + far % 5, 14.0 + far / 5)
				far += 1
				m._place()
	await _m._wait(3.0)
	_h.world = p
	_quiet()
	await _m._wait(0.1)


func _quiet() -> void:
	if _m._hud != null:
		_m._hud.card = {}
		_m._hud.floor_card = {}
	if _m.guide != null:
		_m.guide._speak = {}


func _shot(name: String, bare_only := false) -> void:
	await RenderingServer.frame_post_draw
	if not bare_only:
		_m.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [_dir, name])
	var L: Array = _m.get_tree().root.find_children("*", "CanvasLayer", true, false).filter(func(n): return n.visible)
	for n in L:
		n.visible = false
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	_m.get_viewport().get_texture().get_image().save_png("%s/%s_bare.png" % [_dir, name])
	var vp: Viewport = _m.get_viewport()
	var calls := 0
	for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
		calls += vp.get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
	print("FENANEW %s: draw calls %d; textures %.1f MB" % [name, calls, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
	if _m.prison_anew != null:
		# (what the place itself holds: a byte a dot of its sheet, its floor, its bed and net, and the blocks unpacked just now)
		var A = _m.prison_anew
		var held: float = A._sheet.get_width() * A._sheet.get_height() + A._floor.get_width() * A._floor.get_height()
		for f in ["net", "bed"]:
			held += A.sea[f].get_width() * A.sea[f].get_height()
		held += A._blocks.values().filter(func(b): return b["node"] != null).size() * A.BLOCK * A.BLOCK
		print("FENANEW %s: the place holds %.1f MB" % [name, held / 1048576.0])
	for n in L:
		n.visible = true


## Sixteen places: the islands' middles, evenly along the list, and the walkways' between.
func _walk(lay: String, tag: String) -> void:
	var W = _m.map.walkways
	var P: Array = []
	for k in range(0, W.walks.size(), 2):
		var q: PackedVector2Array = W.walks[k]["pts"]
		P.append(q[q.size() / 2] if k % 4 == 0 else q[2])
	for i in mini(16, P.size()):
		await _go(P[i])
		await _shot("walk_%s_%02d_%s" % [lay, i, tag], true)
	print("FENANEW WALK DONE")


## The way on, on his stone, as it opens: shut, and four moments.
func _onward(tag: String) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m):
			m.state = "sleep"
			m.visible = false
	await _go(Vector2(487.0, 104.0))
	for k in [0.0, 0.3, 0.55, 0.8, 1.0]:
		_m.look.show_variant("onward", k)
		await _m._wait(0.2)
		await _shot("onward_%d_%s" % [int(k * 100.0), tag], true)


# --- its film (tools/prison_film.sh's way: pictures frame by frame, the sound beside them; FILM_CHECK=fenanew) ---

var _p

## `n` of the floor's own set down asleep round a place, out of the way he has come.
func _put(at: Vector2, n: int) -> void:
	var L: Array = _m._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.has_meta("used") and m.world.distance_to(_h.world) > 14.0)
	L.sort_custom(func(a, b): return a.world.distance_squared_to(at) < b.world.distance_squared_to(at))
	for i in mini(n, L.size()):
		L[i].set_meta("used", true)
		L[i].world = at + RING[i] * 0.8
		L[i].face = (_h.world - L[i].world).normalized()
		L[i].state = "sleep"
		# (a film is short, and he is at his first level in it: they fall as they do to one who has come so far)
		L[i].life = minf(L[i].life, 26.0)
		L[i]._place()


func _away(at: Vector2, r: float) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and not m.has_meta("used") and not m.held_in and m.world.distance_to(at) < r:
			m.world = Vector2(224.0, 44.0)
			m.state = "sleep"
			m._place()


func _film() -> void:
	_p = load("res://scripts/check_prison.gd").new()
	_p._m = _m
	_p._h = _h
	_p._dir = _dir
	_h.unhurt = false
	_h.max_life = 900.0
	_h.life = 900.0
	_away(Vector2(37.0, 193.0), 13.0)
	_away(Vector2(58.0, 190.0), 14.0)
	# (`--from=gate`: only its last part)
	if _m._arg("from") != "gate":
		await _film_way()
	_p._mark("gate")
	# (a level gained gave him his own small life back: he is not to fall before the film is over)
	_h.unhurt = true
	var G = _m.map.f10gate
	_h.world = G.at(-8.5, -1.0)
	_m.prison_anew.at = G.at(3.0, -8.0)
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(_h.world) < 18.0:
			m.world = Vector2(224.0, 44.0)
			m._place()
	await _p._for(0.3)
	await _p._to(G.at(-2.0), false, 4.0)
	await _p._for(6.2)
	await _p._to(G.at(12.0), false, 6.0)
	# (its last steps by the stick alone: past its end no tile is his to walk to)
	_p._go(Vector2(0, -1))
	await _p._for(0.5)
	_p._go(Vector2.ZERO)
	# (over to his stone, up its jetty: his entrance begins at the first step onto it and leads him; then his first blows)
	await _p._for(1.7)
	_p._go(Vector2(0, -1))
	await _p._for(1.3)
	_p._go(Vector2.ZERO)
	await _p._for(20.0)
	_p._mark("end")
	print("FENANEW FILM DONE")


func _film_way() -> void:
	_put(Vector2(37.0, 193.0), 5)
	_h.world = VIEWS["first"]
	await _p._for(6.5)
	_quiet()
	_p._mark("in")
	await _p._for(1.6)
	await _p._to(Vector2(37.0, 193.0), true, 13.0)
	await _p._to(Vector2(51.5, 191.5), true, 9.0)
	await _p._to(Vector2(58.4, 189.5), false, 4.0)
	await _p._for(3.4)
	_away(Vector2(87.4, 158.6), 20.0)
	_put(Vector2(87.4, 158.6), 7)
	_p._mark("second")
	_h.world = Vector2(82.2, 166.8)
	_m.prison_anew.at = Vector2(84.5, 167.5)
	await _p._for(0.3)
	await _p._to(Vector2(87.4, 158.6), true, 9.0)
