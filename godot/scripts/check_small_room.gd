## A ROOM FOR A CHECK OF SMALL MONSTERS: a floor with none but those it is asked for (check_small_anew.gd; as the prison's own, check_dead2.gd).
extends RefCounted

var M
var h
var _d1 := {}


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
