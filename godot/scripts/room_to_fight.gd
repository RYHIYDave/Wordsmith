## ROOM TO FIGHT: a boss's hall is full along its walls and free in its middle. What stood in the way of his fight is laid by the wall instead, on the map as it is read
## (main.gd, before anything sizes itself by it), as the painter has it (src/art/room_to_fight.ts); where to, tools/room_to_fight.py says: assets/room_to_fight.json
## {laying: [[name, x, y, new x, new y], or ["", x, y]: ground that is free now, or ["-", x, y]: a nook nobody can come to, shut, ...]}. Only where the floor is painted anew: today's floor keeps its things where they are.
extends Object

const FILE := "res://assets/room_to_fight.json"
static var _said = null


static func lay(map, where: String, name: String) -> void:
	if not preload("res://scripts/prison_whole.gd").is_on(where):
		return
	if _said == null:
		_said = JSON.parse_string(FileAccess.get_file_as_string(FILE))
	var moves: Array = _said.get(name, [])
	var to := {}
	for m in moves:
		var c := int(m[2]) * int(map.w) + int(m[1])
		_ground(map, c, 0 if m[0] == "-" else 1)
		to[c] = m
	for m in moves:
		if m.size() > 3:
			_ground(map, int(m[4]) * int(map.w) + int(m[3]), 0)
	for p in map.props:
		var m = to.get(int(p["ty"]) * int(map.w) + int(p["tx"])) if p.has("tx") else null
		if m != null and m.size() > 3:
			p["x"] = float(m[3])
			p["y"] = float(m[4])
			p["tx"] = floori(m[3])
			p["ty"] = floori(m[4])


static func _ground(map, c: int, free: int) -> void:
	map.walk[c] = free
	if not map.water_open.is_empty():
		map.water_open[c] = 1
