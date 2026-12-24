## ALL TWENTY FLOORS AND THE LAST HALL, LOOKED AT AS ONE GAME (`--only=allplaces --floor=1..20,21 --placesanew=all --shots=<dir> --phone=1266x585 --touch=1`;
## without --placesanew the same as they are today). `--laying=<name>`: another laying than LOOK's.
##   `--part=still`: three spots of the way, nobody about and no HUD: held against another build's, with the switch off dot for dot (tools/places_all.py).
##   `--part=show`:  the floor's own spot at the phone's size, those who live there about him (docs' all_floors.png).
##   `--part=walk`:  every screen of the way, one line at the end: the most draw calls, what the place holds.
##   `--part=film`:  three seconds and a half of him going on from that spot; with --write-movie (tools/places_all.sh).
extends "res://scripts/check_prison.gd"

const Places := preload("res://scripts/places_anew.gd")
## Each floor's laying, and the spot that shows it best.
const LOOK := {
	1: ["floor1v4", Vector2(90.3, 74.8)], 2: ["floor2v3", Vector2(112.6, 36.2)], 3: ["floor3v4", Vector2(65.0, 83.4)], 4: ["floor4v4", Vector2(69.5, 107.5)],
	5: ["floor5v4", Vector2(92.4, 75.4)], 6: ["floor6v3_n2", Vector2(43.5, 96.5)], 7: ["floor7v3", Vector2(163.5, 130.5)], 8: ["floor8v3_n2", Vector2(176.5, 103.5)],
	9: ["floor9", Vector2(83.5, 53.5)], 10: ["floor10v3", Vector2(87.4, 158.6)], 11: ["floor11", Vector2(49.0, 58.5)], 12: ["floor12", Vector2(88.5, 40.5)],
	13: ["floor13", Vector2(61.5, 67.0)], 14: ["floor14", Vector2(45.5, 60.5)], 15: ["floor15", Vector2(109.6, 160.4)], 16: ["floor16", Vector2.INF],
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
	if M.sight != null:
		M.sight.see_all()
	print("ALLPLACES floor %d, %s, %s: %s" % [f, M.look.place if M.look != null else lay, tag, M.prison_anew.get_script().resource_path.get_file() if M.prison_anew != null else "today's look"])
	var at: Vector2 = LOOK[f][1]
	if at == Vector2.INF or lay != LOOK[f][0]:
		at = _mid_way()
	match str(M._arg("part")):
		"still": await _stills(f, lay, tag)
		"walk": await _walk_all(f, lay, tag)
		"film": await _some_steps(f, at)
		_: await _show_it(f, at, tag)


func _boss_at() -> Vector2:
	var him: Array = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)
	return him[0].world if not him.is_empty() else _m.map.start


func _road() -> Array:
	var way := _way(_m.map.start, _boss_at())
	return way if not way.is_empty() else [_h.world]


func _mid_way() -> Vector2:
	var way := _road()
	return way[way.size() * 2 / 5]


func _bare() -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false


func _stills(f: int, lay: String, tag: String) -> void:
	var way := _road()
	for m in _m._monsters.list.duplicate():
		if is_instance_valid(m):
			m.visible = false
			m.process_mode = Node.PROCESS_MODE_DISABLED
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
