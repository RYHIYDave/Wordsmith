## THE PRISON ANEW, ITS STILLS (`--only=prison --prisonanew=0|1 --shots=<dir> --phone=1266x585 --touch=1 [--view=first,fight,edge,warden]`):
## the same four places of floor 1 with the switch off and on, the same figures in them; and the frame's draw calls at each.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Anew := preload("res://scripts/prison_whole.gd")
## (floor 2's, `--floor=2`: the Headsman's yard)
const VIEWS2 := {"yard_first": Vector2(10.9, 34.9), "yard_fight": Vector2(112.6, 36.2), "yard_edge": Vector2(31.2, 80.8), "yard_headsman": Vector2(120.4, 99.4)}
const VIEWS := {"first": Vector2(108.2, 54.5), "fight": Vector2(90.3, 74.8), "edge": Vector2(125.6, 63.2), "warden": Vector2(68.5, 163.5),
	# (the moonlight in his hall, from three places: `--view=hall_mid,hall_back,hall_near`)
	"hall_mid": Vector2(61.0, 167.0), "hall_back": Vector2(56.5, 162.0), "hall_near": Vector2(66.0, 171.0)}
## (who stands where: a kind, tiles from the hero)
const WHO := {
	"fight": [["skeleton", -2.3, -1.5], ["skeleton", 0.3, 2.9], ["skeleton", 2.7, 1.9], ["skeleton", 5.0, 0.0], ["archer", -5.6, 0.6], ["archer", 0.6, -6.0], ["brute", -3.4, 3.6], ["skeleton", 6.0, -3.6]],
	"edge": [["skeleton", -4.5, -3.0], ["skeleton", -6.0, -1.0], ["archer", -7.5, -4.5]],
	"warden": [["warden", -5.0, 0.6]], "hall_mid": [["warden", -3.4, 1.6]], "hall_back": [["warden", 3.6, 2.0]], "hall_near": [["warden", -5.0, -2.0]],
	"yard_fight": [["skeleton", -2.4, -1.2], ["skeleton", 0.4, 2.7], ["skeleton", 2.6, 1.6], ["skeleton", 4.6, -0.6], ["archer", -5.4, 1.2], ["archer", 1.0, -5.2], ["brute", -3.2, 3.8], ["skeleton", 5.6, -3.4]],
	"yard_edge": [["skeleton", -4.6, -2.0], ["skeleton", -2.4, -4.6], ["archer", -7.0, -4.0]],
	"yard_headsman": [["headsman", -3.7, 0.5]],
	"row_fight": [["skeleton", -2.2, 0.4], ["skeleton", 1.8, 1.4], ["skeleton", 2.4, -0.4], ["skeleton", -3.6, 1.6], ["skeleton", 4.4, 0.8], ["archer", 7.4, 0.5]],
}
## (the cell row's inside, by themselves: `--view=row_guard,row_fight`)
const VIEWS3 := {"row_guard": Vector2(68.5, 19.4), "row_fight": Vector2(46.5, 21.5), "row_first": Vector2(34.5, 21.5), "row_his": Vector2(110.5, 20.5)}


var _m
var _h
var _dir := ""


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	# (his hall by itself, without his entrance)
	if M._arg("view").contains("hall_") or M._arg("part") == "moon":
		preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	var on: String = "floor2" if M._arg("floor") == "2" else "floor1"
	var lay: String = M._arg("laying") if M._arg("laying") != "" else ("floor2v3" if on == "floor2" else "floor1v4")
	# (`--byday=1`: by the morning, as after the ride up from floor 5)
	if M._arg("byday") == "1":
		M.loot.morning = true
	M.visit_keep = {"place": on, "seed": 4242, "layout": lay}
	await M.go_to(on, "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Anew.PRISON_ANEW else "today"
	_m = M
	_h = hero
	_dir = dir
	match M._arg("part"):
		"walk":
			await _walk(lay, tag)
			return
		"film":
			if M._arg("row") == "1":
				await _film3()
			elif on == "floor2":
				await _film2()
			else:
				await _film()
			return
		"moon":
			await _moon()
			return
		"whole":
			await _whole()
			return
		"moves":
			await _moves()
			return
		"body":
			await _body()
			return
		"climb":
			await _climb(tag)
			return
		"things":
			await _things(tag)
			return
	var only: Array = Array(M._arg("view").split(",", false))
	var used: Array = []
	# (`--at=x,y;x,y`: any other places, by themselves)
	var spots: Dictionary = (VIEWS2 if on == "floor2" else VIEWS).duplicate()
	if M._arg("at") != "":
		spots = {}
		only = []
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	if M._arg("view").contains("row_"):
		spots = VIEWS3
	for v in spots:
		if not only.is_empty() and not only.has(v):
			continue
		hero.world = spots[v]
		hero.face = Vector2(1, 0.0) if v != "warden" and not v.begins_with("hall_") and v != "yard_headsman" else Vector2(-1, 0)
		hero._place()
		var far := 0
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
				if m.world.distance_to(hero.world) < 24.0:
					m.world = Vector2(20.5 + far % 6, 28.5)
					far += 1
					m._place()
		if v == "yard_headsman" and M.prison_anew != null:
			# (the moon is out over him)
			M.prison_anew.run = Vector2(-150, -500)
		# (`--gloom=1`: as the great cloud is over everything)
		if M._arg("gloom") == "1" and M.prison_anew != null:
			M.prison_anew._t = 38.0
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
		if v.ends_with("fight"):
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


# --- floor 2's wall climbers over the new walls ---

## A yard's pack coming over its wall as he comes in: a picture each tenth of a second. `--yard=n`: which pack (0: the first), `--secs=`; each
## pack told by its room and the way it comes over.
func _climb(tag: String) -> void:
	var packs := {}
	for m in _m._monsters.list:
		if is_instance_valid(m) and m.kind == "climber":
			var k := "%d,%d" % [int(m.h2.a1["rx"]), int(m.h2.a1["ry"])]
			if not packs.has(k):
				packs[k] = []
			packs[k].append(m)
	var n := 0
	for k in packs:
		print("PRISON CLIMB pack %d: room %s, %d of them, first at %s, way %s" % [n, k, packs[k].size(), packs[k][0].world, packs[k][0].h2._out()])
		n += 1
	var pack: Array = packs.values()[int(_m._arg("yard"))]
	var a: Dictionary = pack[0].h2.a1
	for m in _m._monsters.list:
		if is_instance_valid(m) and not pack.has(m):
			m.world = Vector2(-50, -50)
			m._place()
	var mid: Vector2 = Vector2(a["bx"], a["by"]) + pack[0].h2._out() * 4.0
	_h.world = _m._free_near(mid)
	_h.face = -pack[0].h2._out()
	_h._place()
	if _m._hud != null:
		_m._hud.floor_card = {}
	var was := {}
	var t := 0.0
	var i := 0
	while t < (float(_m._arg("secs")) if _m._arg("secs") != "" else 7.0):
		t += _m.get_process_delta_time()
		_h.life = _h.max_life
		# (when each of them does what: told, to be laid beside the same on today's look)
		for j in pack.size():
			var w: Dictionary = pack[j].h2.a1 if is_instance_valid(pack[j]) else {}
			var now := "%s%s" % [["ground", "wait", "climb", "top", "leap", "fall", "land"][int(w.get("hid", 0))], " mark" if int(w.get("mark", 0)) == 1 else ""]
			if was.get(j, "") != now:
				was[j] = now
				print("PRISON CLIMB %d %.2f s %s%s" % [j, t, now, " at %.2f,%.2f" % [w["landx"], w["landy"]] if now.contains("mark") else ""])
		await RenderingServer.frame_post_draw
		if t >= i * 0.1:
			_m.get_viewport().get_texture().get_image().save_jpg("%s/climb_%s_%03d.jpg" % [_dir, tag, i], 0.95)
			i += 1
	print("PRISON CLIMB DONE")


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


## THE QUEST THING OF FLOOR 1 (`--part=body`): in every laying, the fallen wordsmith lies where he can be walked to, is seen (a picture of each) and is searched.
func _body() -> void:
	var M = _m
	var bad := 0
	for lay in ["floor1v4", "floor1v4_n1", "floor1v4_n2", "floor1v4_n3"]:
		M.loot.body_searched = false
		M.loot.ring_lit = false
		M.visit_keep = {"place": "floor1", "seed": 4242, "layout": lay}
		await M.go_to("floor1", "down")
		await M._wait(0.6)
		for d in M.map.doors:
			for t in d["way"]:
				M.map.walk[int(t)] = 1
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
		var b = M.loot._body
		if b == null:
			bad += 1
			print("PRISON BODY %s WRONG: none lies there" % lay)
			continue
		var way: Array = _way(M.map.start, b["at"])
		var before: bool = b["searched"]
		# (seen from two tiles off, then stepped up to)
		_h.world = way[maxi(0, way.size() - 3)] if not way.is_empty() else M.map.start
		_h._place()
		await M._wait(0.8)
		await _keep("body_" + lay)
		_h.world = M._free_near(b["at"])
		_h._place()
		await M._wait(0.6)
		var ok: bool = not way.is_empty() and not before and M.loot.body_searched and M.loot.quest == "heart"
		bad += 0 if ok else 1
		print("PRISON BODY %s %s: %d tiles to him; searched before %s, now %s; the errand now \"%s\"" % [lay, "OK" if ok else "WRONG", way.size(), before, M.loot.body_searched, M.loot.quest])
		M.loot.quest = ""
	print("PRISON BODY DONE, %d wrong" % bad)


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


## THE MOONLIGHT, ROOM BY ROOM (`--part=moon`, with `--write-movie`): a walk through six rooms of the floor, nobody there but the Warden; 21 seconds.
func _moon() -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss:
			m.state = "sleep"
			m.world = Vector2(6.0, 57.0)
			m._place()
	await _for(1.0)
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false
	for w in [[Vector2(110.5, 52.5), Vector2(116.5, 57.5), 3.2], [Vector2(82.5, 47.5), Vector2(90.0, 51.5), 3.0], [Vector2(70.5, 55.0), Vector2(70.5, 46.5), 2.6], [Vector2(65.0, 97.5), Vector2(72.0, 101.0), 3.0], [Vector2(60.5, 140.0), Vector2(66.5, 143.0), 3.0], [Vector2(82.5, 162.0), Vector2(59.5, 165.5), 7.4]]:
		_h.world = w[0]
		_h._place()
		await _for(0.3)
		_mark("room")
		var t0 := Engine.get_frames_drawn()
		await _to(w[1], false, w[2] - 0.6)
		while Engine.get_frames_drawn() - t0 < int(w[2] * 30.0):
			await _frame()
	_mark("end")
	print("PRISON MOON DONE")


## Floor 2's: the small yard under the moon, the first fight, the wall over the ravine, the second fight, his gate, and he himself (his
## entrance plays). (With `--write-movie`: the marks say which frames of it to take.)
func _film2() -> void:
	_h.unhurt = false
	_h.max_life = 900.0
	_h.life = 900.0
	_clear(Vector2(27, 35), 15.0)
	_pack(Vector2(28.0, 36.0), [["skeleton", 0, 0], ["skeleton", 1.4, 1.8], ["skeleton", 0.6, -2.0], ["archer", 4.5, 0.5], ["skeleton", 3.2, -2.6]])
	_h.world = Vector2(10.6, 34.6)
	await _for(6.0)
	_quiet()
	_mark("in")
	await _for(2.2)
	await _to(Vector2(20.5, 36.6), false)
	await _to(Vector2(27.0, 37.0), true, 16.0)
	await _to(Vector2(31.0, 36.6), true, 6.0)
	_mark("edge")
	_clear(Vector2(27, 77), 14.0)
	_h.world = Vector2(23.4, 72.5)
	await _for(0.3)
	await _to(Vector2(32.4, 82.0), false)
	await _for(2.4)
	_mark("second")
	_clear(Vector2(113, 36), 15.0)
	_pack(Vector2(112.5, 36.0), [["skeleton", 0, 0], ["skeleton", 1.8, 1.4], ["skeleton", -1.6, 2.0], ["skeleton", 0.6, 3.4], ["skeleton", 3.0, -1.6], ["archer", 5.2, 1.5], ["archer", 1.5, -5.0], ["skeleton", -0.8, -2.4]])
	_h.world = Vector2(105.8, 35.2)
	await _for(0.3)
	await _to(Vector2(113.0, 37.0), true, 17.0)
	_mark("door")
	_clear(Vector2(117, 84), 12.0)
	_h.world = Vector2(117.5, 83.6)
	await _for(0.6)
	await _to(Vector2(117.5, 92.4), false, 7.0)
	# (and on toward him till his entrance begins; then all of it, and the fight's first steps)
	var stage := preload("res://scripts/boss_cine.gd")
	var him = _m._monsters.list.filter(func(m): return m.boss)[0]
	var plays := func() -> bool: return stage._on != null and is_instance_valid(stage._on) and stage._on.t > 0.0
	var t := 0.0
	while not plays.call() and t < 8.0 and _h.world.distance_to(him.world) > 2.0:
		var way := _way(_h.world, him.world)
		_go(_screen((way[mini(2, way.size() - 1)] if not way.is_empty() else him.world) - _h.world))
		t += await _frame()
	_go(Vector2.ZERO)
	await _for(11.5)
	await _to(him.world, true, 4.0)
	_mark("end")
	print("PRISON FILM DONE")


## The cell row and the wall climbers: in from the yard, the hall waking, the guards' room, out by his gate and the pack that slides down the
## roof at him; then the one that comes over the battlements.
func _film3() -> void:
	_h.unhurt = false
	_h.max_life = 900.0
	_h.life = 900.0
	_clear(Vector2(31, 33), 12.0)
	_h.world = Vector2(29.6, 29.4)
	await _for(6.0)
	_quiet()
	_mark("in")
	await _for(0.3)
	await _to(Vector2(31.5, 22.0), false, 6.0)
	await _to(Vector2(42.5, 21.6), true, 7.0)
	_mark("guard")
	_h.world = Vector2(57.5, 21.5)
	await _for(0.1)
	await _to(Vector2(66.5, 20.0), true, 5.0)
	_mark("gate")
	_clear(Vector2(111, 20), 12.0)
	_clear(Vector2(113, 36), 14.0)
	_h.world = Vector2(110.5, 20.5)
	_m.cell_row.raise_gate()
	await _for(1.0)
	await _to(Vector2(113.5, 25.0), false, 4.0)
	await _to(Vector2(110.5, 30.4), false, 4.0)
	_h.face = Vector2(0, -1)
	await _for(5.5)
	_mark("wall")
	_clear(Vector2(26, 56), 14.0)
	_h.world = Vector2(21.6, 52.6)
	_h.face = Vector2(-1, 0)
	await _for(7.4)
	_mark("end")
	print("PRISON FILM DONE")


func _quiet() -> void:
	if _m.guide != null:
		_m.guide._speak = {}
	if _m._hud != null:
		_m._hud.card = {}
		_m._hud.floor_card = {}


func _clear(at: Vector2, r: float) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and m.kind != "climber" and m.world.distance_to(at) < r and not m.held_in:
			m.world = Vector2(76.5, 111.5) if at.distance_to(Vector2(76.5, 111.5)) > 30.0 else Vector2(6.0, 57.0)
			m.state = "sleep"
			m._place()
