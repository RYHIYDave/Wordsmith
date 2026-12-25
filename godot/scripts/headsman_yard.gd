## THE HEADSMAN'S YARD, ROOM TO FIGHT (the owner, 24 Dec 2026: “he can't move it's way too cluttered and confined”): his room on floor 2 laid sixteen
## tiles by seventeen over the map-maker's thirteen by thirteen, the same in every laying, free but for what stands along its two far walls. Only where the
## floor is painted anew (yard_anew.gd, PLACES_ANEW 2): today's floor keeps today's yard. The gate, the way before it and every other room are untouched:
## the room grows out over the ditch. Its measures, which the painter reads too (src/art/headsman_yard.ts): assets/yard_anew/yard.json.
extends Object

const FILE := "res://assets/yard_anew/yard.json"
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
	var now := room(name)
	var old: Dictionary = {}
	for r in map.rooms:
		if r["kind"] == "boss":
			old = r
	var was := Rect2(old["x"], old["y"], old["w"], old["h"])
	var way := {}
	for d in map.doors:
		if d["kind"] == "bossgate":
			for i in d["way"]:
				way[int(i)] = true
	var W: int = map.w
	var all := Rect2i(now).grow(1)
	for y in range(all.position.y, all.end.y):
		for x in range(all.position.x, all.end.x):
			var c := y * W + x
			if way.has(c):
				continue
			var ground := Rect2i(now).has_point(Vector2i(x, y))
			map.tiles[c] = map.FLOOR if ground else map.WALL
			map.walk[c] = 1 if ground else 0
			if not map.water_open.is_empty():
				map.water_open[c] = map.walk[c]
	for b in said()["blocked"]:
		for y in int(b[3]):
			for x in int(b[2]):
				map.walk[(int(now.position.y) + int(b[1]) + y) * W + int(now.position.x) + int(b[0]) + x] = 0
	var n := 0
	for p in map.props:
		if was.has_point(Vector2(p["x"], p["y"])):
			var at: Vector2 = now.position + _v(said()["props"][n])
			n += 1
			p["x"] = at.x
			p["y"] = at.y
			p["tx"] = floori(at.x)
			p["ty"] = floori(at.y)
	n = 0
	for s in map.stairs:
		var at: Vector2 = now.position + _v(said()["stairs"][n])
		n += 1
		s["x"] = at.x
		s["y"] = at.y
	old["x"] = now.position.x
	old["y"] = now.position.y
	old["w"] = now.size.x
	old["h"] = now.size.y


## (its floor's monsters as the file has them: he stands in the middle of it)
static func his_place(mdata: Dictionary, name: String) -> void:
	if not is_on(name):
		return
	for m in mdata.get("monsters", []):
		if m is Dictionary and m.get("kind") == "headsman" and m.get("boss", false):
			var at: Vector2 = room(name).position + _v(said()["boss"])
			m["x"] = at.x
			m["y"] = at.y


static func _v(a: Array) -> Vector2:
	return Vector2(a[0], a[1])
