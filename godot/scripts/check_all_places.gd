## ALL TWENTY FLOORS AND THE LAST HALL, LOOKED AT AS ONE GAME (`--only=allplaces --floor=1..20,21 --placesanew=all --shots=<dir> --phone=1266x585 --touch=1`;
## without --placesanew the same as they are today). `--laying=<name>`: another laying than LOOK's.
##   `--part=still`: three spots of the way, nobody about and no HUD: held against another build's, with the switch off dot for dot.
##   `--part=show`:  the floor's own spot at the phone's size, those who live there about him (docs' all_floors.png).
##   `--part=walk`:  every screen of the way, one line at the end: the most draw calls, what the place holds.
##   `--part=old`:   WHAT IS STILL OLD: the way gone along with the place itself, everybody and the HUD unseen: whatever is then left in the picture
##                   is not the place's own paint. A picture wherever there is any, and each thing told once: what draws it, where it was seen first.
##   `--part=film`:  three seconds and a half of him going on from that spot; with --write-movie (tools/places_all.sh).
extends "res://scripts/check_prison.gd"

const Iso := preload("res://scripts/iso.gd")
const Places := preload("res://scripts/places_anew.gd")
## Each floor's laying, and the spot that shows it best.
const LOOK := {
	1: ["floor1v4", Vector2(90.3, 74.8)], 2: ["floor2v3", Vector2(112.6, 36.2)], 3: ["floor3v4", Vector2(65.0, 83.4)], 4: ["floor4v4", Vector2(69.5, 107.5)],
	5: ["floor5v4", Vector2(92.4, 75.4)], 6: ["floor6v3_n2", Vector2(43.5, 96.5)], 7: ["floor7v3", Vector2(163.5, 130.5)], 8: ["floor8v3_n2", Vector2(176.5, 103.5)],
	9: ["floor9", Vector2(83.5, 53.5)], 10: ["floor10v3", Vector2(87.4, 158.6)], 11: ["floor11", Vector2(49.0, 58.5)], 12: ["floor12", Vector2(88.5, 40.5)],
	13: ["floor13", Vector2(61.5, 67.0)], 14: ["floor14", Vector2(45.5, 60.5)], 15: ["floor15", Vector2(109.6, 160.4)], 16: ["floor16", Vector2(57.6, 58.6)],
	17: ["floor17", Vector2(40.5, 31.0)], 18: ["floor18", Vector2(33.4, 52.4)], 19: ["floor19v2", Vector2(31.5, 50.5)], 20: ["floor20", Vector2(39.5, 86.4)],
	21: ["final", Vector2(12.0, 14.5)],
}


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	seed(4242)
	hero.unhurt = true
	hero.walked = 500.0
	M.loot.taught = true
	if M.quest610 != null:
		M.quest610.roll_taught = true
	M._touch.on = true
	NewFloor.on = true
	var f := int(M._arg("floor"))
	var lay: String = M._arg("laying") if M._arg("laying") != "" else LOOK[f][0]
	var tag := "new" if Places.ON.has(f) else "today"
	if f == Places.LAST:
		await M.go_to("final", "start")
	else:
		M.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": lay}
		await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	# (`--sight=1`: he sees what a player sees, no more: for the draw calls)
	if M.sight != null and M._arg("sight") != "1":
		M.sight.see_all()
	print("ALLPLACES floor %d, %s, %s: %s" % [f, M.look.place if M.look != null else lay, tag, M.prison_anew.get_script().resource_path.get_file() if M.prison_anew != null else "today's look"])
	var at: Vector2 = LOOK[f][1]
	if at == Vector2.INF or lay != LOOK[f][0]:
		at = _mid_way()
	match str(M._arg("part")):
		"still": await _stills(f, lay, tag)
		"walk": await _walk_all(f, lay, tag)
		"old": await _what_is_old(f, lay)
		"film": await _some_steps(f, at)
		_: await _show_it(f, at, tag)


func _boss_at() -> Vector2:
	var him: Array = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)
	return him[0].world if not him.is_empty() else _m.map.start


func _road() -> Array:
	var way := _way(_m.map.start, _boss_at())
	return way if not way.is_empty() else _farthest(_m.map.start)


## (where he is carried over to the boss, floor 10's boat, floor 20's stair: the longest way his own feet can go from where he comes in)
func _farthest(from: Vector2) -> Array:
	var map = _m.map
	var a := int(from.y) * int(map.w) + int(from.x)
	var came := {a: a}
	var q := [a]
	var i := 0
	while i < q.size():
		var c: int = q[i]
		i += 1
		for d in [1, -1, map.w, -map.w]:
			var n: int = c + d
			if n >= 0 and n < map.walk.size() and not came.has(n) and map.walkable(n % int(map.w), n / int(map.w)):
				came[n] = c
				q.append(n)
	var out: Array = []
	var c: int = q[-1]
	while c != a:
		out.push_front(Vector2(c % int(map.w) + 0.5, c / int(map.w) + 0.5))
		c = came[c]
	return out if not out.is_empty() else [_h.world]


func _mid_way() -> Vector2:
	var way := _road()
	return way[way.size() * 2 / 5]


## Whoever lives here gone, their pictures with them.
func _nobody() -> void:
	_m._monsters.process_mode = Node.PROCESS_MODE_DISABLED
	for m in _m._monsters.list.duplicate():
		if is_instance_valid(m):
			m.queue_free()
	_m._monsters.list.clear()


func _bare() -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false


func _stills(f: int, lay: String, tag: String) -> void:
	var way := _road()
	_nobody()
	_bare()
	for k in 3:
		_h.world = way[(way.size() - 1) * k * 2 / 5]
		_h.face = Vector2(1, 0)
		_h._place()
		await _m._wait(1.5)
		_bare()
		await _keep("still_%02d_%d_%s" % [f, k, tag])
	print("ALLPLACES STILL DONE floor %d %s %s" % [f, lay, tag])


func _show_it(f: int, at: Vector2, tag: String) -> void:
	_h.world = _m._free_near(at)
	_h.face = Vector2(1, 0)
	_h._place()
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss:
			m.state = "sleep"
	await _m._wait(2.5)
	_quiet()
	await _m._wait(0.3)
	await _keep("show_%02d_%s" % [f, tag])
	print("ALLPLACES SHOW DONE floor %d %s; %s" % [f, tag, _m.prison_anew.held() if _m.prison_anew != null else ""])


func _walk_all(f: int, lay: String, tag: String) -> void:
	for d in _m.map.doors:
		for t in d["way"]:
			_m.map.walk[int(t)] = 1
	var way := _road()
	_bare()
	var k := 0
	var most := 0
	var where := Vector2.ZERO
	for i in range(0, way.size(), 12):
		_h.world = way[i]
		_h._place()
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
		await _m._wait(0.4)
		if k % 3 == 0:
			await _keep("walk_%02d_%s_%s_%02d" % [f, lay, tag, k])
		else:
			await RenderingServer.frame_post_draw
		var n := int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
		if n > most:
			most = n
			where = way[i]
		k += 1
	print("ALLPLACES WALK floor %d %s %s: %d tiles, %d screens; most draw calls %d, at %s; %s" % [f, lay, tag, way.size(), k, most, where, _m.prison_anew.held() if _m.prison_anew != null else ""])


## (his own feet, a fight if one comes: what a floor looks like as one goes through it)
func _some_steps(f: int, at: Vector2) -> void:
	_h.world = _m._free_near(at)
	_h._place()
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(_h.world) < 3.0:
			m.world = _m._free_near(_h.world + Vector2(4.0, 2.0))
			m._place()
	await _for(3.0)
	_quiet()
	var way := _way(_h.world, _boss_at())
	_mark("f%02d" % f)
	if way.size() > 1:
		await _to(way[mini(14, way.size() - 1)], true, 3.6)
	else:
		await _to(_m._free_near(_h.world + Vector2(4.0, -3.0)), true, 3.6)
	_mark("end")
	print("ALLPLACES FILM DONE floor %d" % f)


# --- what is still old ---

## Whose a thing is: the nearest script above it, and its own.
func _whose(n: Node) -> String:
	var out := ""
	var q := n
	while q != null and q != _m:
		var c = q.get_script()
		if c != null and c.resource_path != "":
			return out + c.resource_path.trim_prefix("res://scripts/")
		if out == "":
			out = q.name.rstrip("0123456789@") + " < " if not str(q.name).begins_with("@") else q.get_class() + " < "
		q = q.get_parent()
	return out + "main.gd"


func _what_is_old(f: int, lay: String) -> void:
	for d in _m.map.doors:
		for t in d["way"]:
			_m.map.walk[int(t)] = 1
	var A = _m.prison_anew
	var way := _road()
	var known := {}
	var k := 0
	# (nobody: what lives here is no part of the place)
	_nobody()
	_h.world = way[0]
	_h._place()
	await _m._wait(1.0)
	for i in range(0, way.size(), 10):
		_h.world = way[i]
		_h._place()
		await _m._wait(0.3)
		_bare()
		await _keep("old_%02d_%s_%02d_all" % [f, lay, k])
		# (one picture without the place: all it has made is on a layer nobody looks at)
		var was: int = A._flat.visibility_layer
		A.on_layer(0)
		_h.visible = false
		var eye := Rect2(Iso.to_screen(_h.world.x, _h.world.y) - Vector2(640, 300), Vector2(1280, 600))
		for n in _m.find_children("*", "CanvasItem", true, false):
			if not n.is_visible_in_tree() or n.visibility_layer == 0 or n == _h or n is Control or _within(n, _h) or n.modulate.a < 0.05:
				continue
			var at: Vector2 = n.get_global_transform().origin
			var seen: bool = n is Sprite2D and n.texture != null and n.get_global_transform() * n.get_rect() != Rect2() and (n.get_global_transform() * n.get_rect()).intersects(eye)
			if not seen:
				continue
			var who := _whose(n)
			if not known.has(who):
				known[who] = [k, at, 0, str(n.texture.resource_path).get_file()]
			known[who][2] += 1
		await _keep("old_%02d_%s_%02d_left" % [f, lay, k])
		A.on_layer(was)
		_h.visible = true
		k += 1
	for who in known:
		print("OLD floor %d %s | %s | first on screen %02d at %s, %d times | %s" % [f, lay, who, known[who][0], Iso.to_world(known[who][1]).round(), known[who][2], known[who][3]])
	# (what falls on the floor: gold of three sizes, the red orb)
	var at: Vector2 = _m._free_near(LOOK[f][1] if lay == LOOK[f][0] else way[way.size() / 3])
	_h.world = at
	_h._place()
	await _m._wait(0.6)
	for q in [[Vector2(2.2, -1.0), 3], [Vector2(2.6, 0.4), 15], [Vector2(2.0, 1.8), 60]]:
		_m.loot.spill_gold(at + q[0], q[1])
	_m.loot._orb(at + Vector2(0.4, 2.8))
	await _m._wait(0.5)
	_bare()
	await _keep("old_%02d_%s_drops" % [f, lay])
	# (within its strongholds)
	var H = _m.get("holds")
	if H != null:
		for n in mini(1, H.st.size()):
			await H.through(n, true)
			await _m._wait(1.0)
			_bare()
			await _keep("old_%02d_%s_hold%d" % [f, lay, n])
	print("ALLPLACES OLD DONE floor %d %s: %d screens" % [f, lay, k])


func _within(n: Node, of: Node) -> bool:
	return of.is_ancestor_of(n)
