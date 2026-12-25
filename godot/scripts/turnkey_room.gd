## THE TURNKEY'S ROOM, ROOM TO FIGHT: the last room of floor 2's cell row laid fifteen tiles by thirteen over the map-maker's eleven by nine, the same in every
## laying, free but for what stands along its two far walls (bunks, stove, desk). Only where the floor is painted anew (yard_anew.gd): today's floor keeps
## today's room. The hall before it, his gate and its way are untouched: the room grows away from them, over the rock. Its measures, which the painter reads
## too (src/art/turnkey_room.ts): assets/yard_anew/turnkey_room.json. As headsman_yard.gd does for the Headsman's.
extends Object

const FILE := "res://assets/yard_anew/turnkey_room.json"
static var _said = null


static func said() -> Dictionary:
	if _said == null:
		_said = JSON.parse_string(FileAccess.get_file_as_string(FILE))
	return _said


## His room in laying `name`; an empty one: none.
static func room(name: String) -> Rect2:
	var r = said()["rooms"].get(name)
	return Rect2(r[0], r[1], r[2], r[3]) if r != null else Rect2()


static func is_on(name: String) -> bool:
	return room(name).has_area() and preload("res://scripts/prison_whole.gd").is_on("floor2")


## Lay it over the floor just read (main.gd, before anything sizes itself by the map).
static func lay(map, name: String) -> void:
	if not is_on(name):
		return
	var now := Rect2i(room(name))
	for r in map.rooms:
		if r.get("row", "") == "turnkey":
			r["x"] = now.position.x
			r["y"] = now.position.y
			r["w"] = now.size.x
			r["h"] = now.size.y
	for y in range(now.position.y - 1, now.end.y + 1):
		for x in range(now.position.x - 1, now.end.x + 1):
			if x < 0 or y < 0 or x >= map.w or y >= map.h:
				continue
			var c: int = y * map.w + x
			if now.has_point(Vector2i(x, y)):
				map.tiles[c] = map.FLOOR
				map.walk[c] = 1
				for a in [map.cut, map.height]:
					if c < a.size():
						a[c] = 0
			elif map.tiles[c] != map.FLOOR:
				map.tiles[c] = map.WALL
				map.walk[c] = 0
	for b in said()["blocked"]:
		for y in int(b[3]):
			for x in int(b[2]):
				map.walk[(now.position.y + int(b[1]) + y) * map.w + now.position.x + int(b[0]) + x] = 0


## The row as the floor's file tells of it, its block as wide as the room now is (cell_row.gd lay_floor).
static func row_of(cr: Dictionary, name: String) -> Dictionary:
	if not is_on(name):
		return cr
	var q := cr.duplicate(true)
	var now := room(name)
	var r: Array = q["rect"]
	r[1] = minf(r[1], now.position.y - 1.0)
	r[2] = maxf(r[2], now.end.x)
	return q


## (its floor's monsters as the file has them: he in the middle of it, his warders round him as they were)
static func his_place(mdata: Dictionary, name: String) -> void:
	if not is_on(name):
		return
	var to := room(name).position + Vector2(said()["boss"][0], said()["boss"][1])
	var from := Vector2.INF
	for m in mdata.get("monsters", []):
		if m is Dictionary and m.get("row", "") == "turnkey":
			from = Vector2(m["x"], m["y"])
	for m in mdata.get("monsters", []) if from != Vector2.INF else []:
		if m is Dictionary and m.get("row", "") in ["turnkey", "warder"]:
			m["x"] = float(m["x"]) + to.x - from.x
			m["y"] = float(m["y"]) + to.y - from.y
	if from != Vector2.INF:
		for p in mdata.get("packs", []):
			if p is Dictionary and p.get("x") != null and Vector2(p["x"], p["y"]).distance_to(from) < 1.5:
				p["x"] = float(p["x"]) + to.x - from.x
				p["y"] = float(p["y"]) + to.y - from.y
