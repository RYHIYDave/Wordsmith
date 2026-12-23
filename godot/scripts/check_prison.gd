## THE PRISON ANEW, ITS STILLS (`--only=prison --prisonanew=0|1 --shots=<dir> --phone=1266x585 --touch=1 [--view=first,fight,edge,warden]`):
## the same four places of floor 1 with the switch off and on, the same figures in them; and the frame's draw calls at each.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Anew := preload("res://scripts/prison_anew.gd")
const VIEWS := {"first": Vector2(108.2, 54.5), "fight": Vector2(90.3, 74.8), "edge": Vector2(125.6, 63.2), "warden": Vector2(68.5, 163.5)}
## (who stands where: a kind, tiles from the hero)
const WHO := {
	"fight": [["skeleton", -2.3, -1.5], ["skeleton", 0.3, 2.9], ["skeleton", 2.7, 1.9], ["skeleton", 5.0, 0.0], ["archer", -5.6, 0.6], ["archer", 0.6, -6.0], ["brute", -3.4, 3.6], ["skeleton", 6.0, -3.6]],
	"edge": [["skeleton", -4.5, -3.0], ["skeleton", -6.0, -1.0], ["archer", -7.5, -4.5]],
	"warden": [["warden", -5.0, 0.6]],
}


var _m
var _h
var _dir := ""


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	# (`--byday=1`: after the ride up from floor 5)
	if M._arg("byday") == "1":
		M.loot.morning = true
	var lay: String = M._arg("laying") if M._arg("laying") != "" else "floor1v4"
	M.visit_keep = {"place": "floor1", "seed": 4242, "layout": lay}
	await M.go_to("floor1", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Anew.ON else "today"
	_m = M
	_h = hero
	_dir = dir
	match M._arg("part"):
		"walk":
			await _walk(lay, tag)
			return
		"film":
			await _film()
			return
		"whole":
			await _whole()
			return
		"moves":
			await _moves()
			return
		"things":
			await _things(tag)
			return
	var only: Array = Array(M._arg("view").split(",", false))
	var used: Array = []
	# (`--at=x,y;x,y`: any other places, by themselves)
	var spots: Dictionary = VIEWS.duplicate()
	if M._arg("at") != "":
		spots = {}
		only = []
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	for v in spots:
		if not only.is_empty() and not only.has(v):
			continue
		hero.world = spots[v]
		hero.face = Vector2(1, 0.0) if v != "warden" else Vector2(-1, 0)
		hero._place()
		var far := 0
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
				if m.world.distance_to(hero.world) < 24.0:
					m.world = Vector2(20.5 + far % 6, 28.5)
					far += 1
					m._place()
		await M._wait(1.4)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		if M.guide != null:
			M.guide._speak = {}
		hero.world = spots[v]
		# (set down only now, so that they stand where they are meant to as the picture is taken)
		for w in WHO.get(v, []):
			for m in M._monsters.list:
				if is_instance_valid(m) and m.kind == w[0] and not used.has(m):
					used.append(m)
					m.world = spots[v] + Vector2(w[1], w[2])
					m.face = (hero.world - m.world).normalized()
					m.state = "chase"
					m._place()
					break
		if v == "fight":
			await M._wait(0.2)
		else:
			await M._wait(0.1)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, v, tag])
		if M._hud != null:
			for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
				n.visible = false
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		var vp: Viewport = M.get_viewport()
		var calls := 0
		for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
			calls += vp.get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		print("PRISON %s %s: draw calls %d; textures %.1f MB" % [v, tag, calls, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			n.visible = true
	print("PRISON DONE (%s)" % tag)


# --- the way through the floor ---

## The tiles he may walk from one place to another, the shortest way (doors opened as he comes).
func _way(from: Vector2, to: Vector2) -> Array:
	var map = _m.map
	var a: int = int(from.y) * map.w + int(from.x)
	var b: int = int(to.y) * map.w + int(to.x)
	var came := {a: a}
	var q := [a]
	var i := 0
	while i < q.size():
		var c: int = q[i]
		i += 1
		if c == b:
			break
		for d in [1, -1, map.w, -map.w]:
			var n: int = c + d
			if n < 0 or n >= map.walk.size() or came.has(n) or map.tiles[n] != 1 or (map.walk[n] == 0 and n != b):
				continue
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


## EVERY SCREEN OF THE WAY from where he comes in to the Warden: one picture without the HUD each twelve tiles (told in numbers by tools/solid_numbers.py).
func _walk(lay: String, tag: String) -> void:
	for d in _m.map.doors:
		for t in d["way"]:
			_m.map.walk[int(t)] = 1
	var way := _way(_m.map.start, Vector2(_m.map.boss["x"], _m.map.boss["y"]) if _m.map.get("boss") is Dictionary else _m._monsters.list.filter(func(m): return m.boss)[0].world)
	for m in _m._monsters.list:
		if is_instance_valid(m):
			m.state = "sleep"
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false
	var k := 0
	var most := 0
	var where := Vector2.ZERO
	for i in range(0, way.size(), 12):
		_h.world = way[i]
		_h._place()
		await _m._wait(0.45)
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
		await RenderingServer.frame_post_draw
		_m.get_viewport().get_texture().get_image().save_png("%s/walk_%s_%s_%02d.png" % [_dir, lay, tag, k])
		var vp: Viewport = _m.get_viewport()
		var calls: int = vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME) + vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		if calls > most:
			most = calls
			where = way[i]
		k += 1
	print("PRISON WALK %s %s: %d tiles, %d screens; most draw calls %d, at %s" % [lay, tag, way.size(), k, most, where])


# --- what must be read on it ---

## On the brightest slab and in the deepest shade: gold, a word, a strike mark, an archer's line, the Warden's rings, a chest, a shut door.
func _things(tag: String) -> void:
	var spots := {"light": Vector2(115.2, 57.4), "dark": Vector2(121.5, 58.5)}
	for v in spots:
		_h.world = spots[v]
		_h._place()
		var L: Array = _m._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.has_meta("used"))
		for m in L:
			m.state = "sleep"
		for q in [["skeleton", 1.3, -0.5], ["archer", -4.6, -1.5], ["warden", 4.4, -2.2]]:
			for m in L:
				if m.kind == q[0]:
					m.world = spots[v] + Vector2(q[1], q[2])
					m.face = (_h.world - m.world).normalized()
					m.state = "chase"
					m._cd = 0.0
					m._place()
					if m.kind != "warden":
						m.set_meta("used", true)
					break
		if _m.loot.has_method("drop_gold"):
			_m.loot.drop_gold(spots[v] + Vector2(-1.6, 1.4), 12)
		for i in 9:
			await _m._wait(0.22)
			await RenderingServer.frame_post_draw
			_m.get_viewport().get_texture().get_image().save_png("%s/things_%s_%s_%d.png" % [_dir, v, tag, i])
	print("PRISON THINGS DONE (%s)" % tag)


## NOTHING OF THE FLOOR LOST: in every laying, each trap and the waypoint of its map laid; and that the general part tells of both where a map has them.
func _whole() -> void:
	var M = _m
	var bad := 0
	for lay in ["floor1v4", "floor1v4_n1", "floor1v4_n2", "floor1v4_n3"]:
		M.visit_keep = {"place": "floor1", "seed": 4242, "layout": lay}
		await M.go_to("floor1", "down")
		await M._wait(0.6)
		var laid := 0
		for n in M._place.get_children():
			if n.get_script() == preload("res://scripts/traps.gd"):
				laid = n._traps.size()
		var way_ok: bool = (M._way != null) == (M.map.waypoint != null)
		var ok: bool = laid == M.map.hazards.size() and way_ok and M.prison_anew != null
		bad += 0 if ok else 1
		print("PRISON WHOLE %s %s: traps of its map %d, laid %d; a waypoint on its map %s, standing %s" % [lay, "OK" if ok else "WRONG", M.map.hazards.size(), laid, M.map.waypoint != null, M._way != null])
	var were: Array = M.map.hazards
	var was = M.map.waypoint
	M.map.hazards = [{"kind": "spikes"}]
	M.map.waypoint = {"x": 3.5, "y": 4.5}
	var d: Dictionary = M.prison_anew.look_data()
	M.map.hazards = were
	M.map.waypoint = was
	var told: bool = d.has("traps") and d.has("waypoint") and not M.prison_anew.look_data().has("traps")
	bad += 0 if told else 1
	print("PRISON WHOLE the general part tells of both where a map has them: %s" % ("OK" if told else "WRONG"))
	print("PRISON WHOLE DONE, %d wrong" % bad)


## WHAT MOVES: the stairs caving in behind him, a door, a chest, an urn, the stairwell in the Warden's hall.
func _moves() -> void:
	var M = _m
	M.loot.stairs_caved = false
	M.visit_keep = {"place": "floor1", "seed": 4242, "layout": M._arg("laying") if M._arg("laying") != "" else "floor1v4"}
	await M.go_to("floor1", "stairs")
	for i in 8:
		await M._wait(0.9)
		await _keep("cave_%d" % i)
	var map = M.map
	var foes: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
	for m in foes:
		if not m.boss:
			m.world = Vector2(20.5, 28.5)
			m._place()
	# (the first door: before it, then through it)
	for i in map.doors.size():
		var d: Dictionary = map.doors[i]
		if d["kind"] == "door":
			var t := int(d["way"][0])
			var mid := Vector2(t % map.w + 0.5, t / map.w + 0.5)
			_h.world = mid + (Vector2(0, 5.0) if d["alongX"] else Vector2(5.0, 0))
			_h._place()
			await M._wait(0.8)
			await _keep("door_shut")
			_h.world = mid + (Vector2(0, 1.2) if d["alongX"] else Vector2(1.2, 0))
			_h._place()
			await M._wait(1.2)
			await _keep("door_open")
			break
	for kind in ["chest", "urn"]:
		for p in map.props:
			if p["kind"] == kind:
				_h.world = M._free_near(Vector2(p["x"], p["y"]) + Vector2(1.6, 1.0))
				_h._place()
				await M._wait(0.7)
				await _keep(kind + "_whole")
				if kind == "chest":
					M.look.prop_opened(int(p["i"]))
				else:
					M.look.prop_broken(int(p["i"]))
				await M._wait(0.12)
				await _keep(kind + "_after")
				break
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			_h.world = m.world + Vector2(4.0, 4.0)
			_h._place()
			await M._wait(1.0)
			# (his entrance first; then he is struck till he falls)
			var t := 0.0
			while not m.dead and t < 30.0:
				await M._wait(0.25)
				t += 0.25
				_h.life = _h.max_life
				m.life = 1.0
				m.hurt(50.0)
			print("PRISON: the Warden fell after %.1f s: %s; the stairs opened at %d" % [t, m.dead, M._stairs.opened])
			for i in 12:
				await M._wait(0.4)
				await _keep("stair_%d" % i)
			break
	print("PRISON MOVES DONE")


func _keep(name: String) -> void:
	await RenderingServer.frame_post_draw
	_m.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [_dir, name])


# --- the film ---

func _mark(name: String) -> void:
	_on = name != "end"
	print("FILM %s %d" % [name, Engine.get_frames_drawn()])


var _on := false


func _go(d: Vector2) -> void:
	var t = _m._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.normalized().x * 40.0
		t.stick["dy"] = d.normalized().y * 40.0
	_h.auto_dir = d


func _frame() -> float:
	await RenderingServer.frame_post_draw
	if _on:
		_m.get_viewport().get_texture().get_image().save_jpg("%s/f%06d.jpg" % [_dir, Engine.get_frames_drawn()], 0.97)
	_h.life = maxf(_h.life, _h.max_life * 0.7)
	return _m.get_process_delta_time()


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
		var bd := 5.5
		if fight:
			for m in _m._monsters.list:
				if is_instance_valid(m) and not m.dead and m.state not in ["sleep", "rise"] and m.world.distance_to(_h.world) < bd:
					bd = m.world.distance_to(_h.world)
					foe = m
		_h.auto_attack = false
		if foe != null:
			var to: Vector2 = foe.world - _h.world
			if bd > 1.5:
				_go(_screen(to))
			else:
				_go(Vector2.ZERO)
				_h._turn(to.normalized())
				_h.auto_attack = true
			if int(t * 60.0) % 30 == 0:
				way = _way(_h.world, at)
			continue
		# (whatever he has come to of the way is behind him, and all before it: he cuts corners)
		for q in range(mini(4, way.size() - 1), -1, -1):
			if _h.world.distance_to(way[q]) < 0.9:
				way = way.slice(mini(q + 1, way.size() - 1))
				break
		if way.size() == 1 and _h.world.distance_to(way[0]) < 0.5:
			break
		# (a few tiles ahead, so that he goes as a hand on the stick would take him)
		_go(_screen(way[mini(2, way.size() - 1)] - _h.world))
	_go(Vector2.ZERO)
	_h.auto_attack = false


func _screen(d: Vector2) -> Vector2:
	return Vector2((d.x - d.y) * 32.0, (d.x + d.y) * 16.0).normalized()


func _pack(at: Vector2, who: Array) -> void:
	for w in who:
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.dead and m.kind == w[0] and not m.has_meta("used") and m.world.distance_to(_h.world) > 14.0:
				m.set_meta("used", true)
				m.world = at + Vector2(w[1], w[2])
				m.face = (_h.world - m.world).normalized()
				m.state = "sleep"
				m._place()
				break


func _film() -> void:
	_h.unhurt = false
	_h.max_life = 900.0
	_h.life = 900.0
	_h.world = Vector2(108.4, 54.5)
	await _for(6.5)
	if _m.guide != null:
		_m.guide._speak = {}
	_mark("in")
	await _for(1.2)
	await _to(Vector2(114.5, 58.5))
	await _to(Vector2(124.5, 63.5))
	await _for(0.8)
	await _to(Vector2(127.5, 57.5))
	await _to(Vector2(120.5, 49.5))
	await _to(Vector2(104.5, 50.5))
	_mark("first")
	_h.world = Vector2(98.5, 50.5)
	_pack(Vector2(90.5, 50.5), [["skeleton", 0, 0], ["skeleton", 1.2, 1.6], ["skeleton", -1, -1.8], ["archer", -4.5, 0.5], ["archer", -3.5, -4.5]])
	await _to(Vector2(88.5, 51.5), true, 16.0)
	_mark("second")
	_h.world = Vector2(84.5, 69.5)
	_pack(Vector2(90.5, 75.5), [["skeleton", 0, 0], ["skeleton", 1.8, 1.2], ["skeleton", -1.8, 1.4], ["skeleton", 0.4, 3], ["skeleton", 3.4, -0.4], ["archer", 5.5, 3], ["archer", 1.5, 5.6]])
	await _to(Vector2(91.5, 77.5), true, 18.0)
	await _for(0.5)
	_mark("door")
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(Vector2(80, 162)) < 14.0:
			m.world = Vector2(20.5, 28.5)
	_h.world = Vector2(88.5, 158.5)
	await _to(Vector2(80.5, 162.5))
	await _for(0.6)
	await _to(Vector2(68.5, 164.5), false)
	await _for(7.0)
	_mark("end")
	print("PRISON FILM DONE")
