## THE GREAT FURNACE (26 Dec 2026): floor 3 painted from nothing as the Stoker's works, and its great hall his. Off: the floor and his small room as they were;
## `--greatfurnace=1`. Its picture: furnace_anew.gd (src/art/great_furnace.ts). What it does to the map, here, as the map is read (portal_furnace.gd `lay`):
##   THE WAY IS NO LONGER TURNED ROUND: from the floor's own start to the great hall at its end. The gateway's fire is his own door now: open as the hero comes.
##   HE STANDS BEFORE THE GREAT FURNACE, and what counts on his room (map.arena: his fight, its light, his entrance) is told the hall. His old room is a side room.
##   WHAT STANDS WHERE is the new picture's: ways.json has the tiles it opens and the tiles it shuts.
extends RefCounted

const Packed := preload("res://scripts/packed.gd")
const WAYS := "res://assets/furnace_anew/ways.json"

static var GREAT_FURNACE := false
## Whether the floor he is on is it; where he stands, and which way he looks.
static var laid := false
## (furnace_anew.gd, while it stands)
static var look = null
static var stand := Vector2.ZERO
static var faces := Vector2(0, -1)
## (his old small room, his den now: its middle)
static var den := Vector2.INF
## (how far out from the furnace's wall he waits, tiles)
const OUT := 5.6


static func lay(map) -> bool:
	laid = false
	if not GREAT_FURNACE or not (map.furnace is Dictionary) or not (map.arena is Dictionary):
		return false
	var all = JSON.parse_string(Packed.text(WAYS))
	var W = all.get(str(map.map_seed)) if all is Dictionary else null
	if W == null:
		return false
	for t in W["open"]:
		map.walk[int(t)] = 1
	for t in W["shut"]:
		map.walk[int(t)] = 0
	var hall := {}
	for r in map.rooms:
		if str(r.get("kind", "")) == "boss":
			hall = r
	var g := int(map.furnace.get("gate", -1))
	if g >= 0 and g < map.doors.size():
		var d: Dictionary = map.doors[g]
		d["want"] = 1
		d["open"] = 1.0
		for t in d["tiles"]:
			map.shut[int(t)] = 0
			map.walk[int(t)] = 1
	var along: bool = int(W["face"]) == 1
	var plane := float(W["plane"])
	var c := float(W["centre"])
	stand = Vector2(c, plane + OUT) if along else Vector2(plane + OUT, c)
	faces = Vector2(0, -1) if along else Vector2(-1, 0)
	var R: Dictionary = map.arena["room"]
	den = Vector2(float(R["x"]) + float(R["w"]) / 2.0, float(R["y"]) + float(R["h"]) / 2.0)
	map.arena = map.arena.duplicate()
	map.arena["room"] = {"x": int(hall["x"]), "y": int(hall["y"]), "w": int(hall["w"]), "h": int(hall["h"])}
	map.arena["keeper"] = {"x": stand.x, "y": stand.y}
	map.arena["furnace"] = {"alongX": along, "a": c - 2.0, "plane": plane, "x": c - 2.0 if along else plane, "y": plane if along else c - 2.0, "w": 4 if along else 1, "h": 1 if along else 4}
	# (no crank, no gear, no fire in the way: furnace.gd is not made)
	map.furnace = null
	laid = true
	return true


## (portal_furnace.gd furnish) What he keeps in his den: a chest, one of the floor's from then on.
static func furnish(main) -> void:
	if den != Vector2.INF and main.loot != null and main.loot.map == main.map:
		preload("res://scripts/camp_chest.gd").lay(main, main.loot.floor_near(den - Vector2(1.5, 1.5)))


## (portal_run.gd one_boss) The Stoker, where he waits; and whoever of the floor's own stood where something stands now, on the nearest free tile.
static func place(own: Dictionary, all: Array, map) -> void:
	if not laid:
		return
	var had := {}
	for m in all:
		had[Vector2i(floori(float(m["x"])), floori(float(m["y"])))] = true
	for m in all:
		var c := Vector2i(floori(float(m["x"])), floori(float(m["y"])))
		if is_same(m, own) or map.walkable(c.x, c.y):
			continue
		var best := Vector2i(-1, -1)
		var bd := 1 << 30
		for y in range(-6, 7):
			for x in range(-6, 7):
				var q := c + Vector2i(x, y)
				var d := x * x + y * y
				if d < bd and not had.has(q) and map.walkable(q.x, q.y):
					bd = d
					best = q
		if best.x >= 0:
			had[best] = true
			m["x"] = best.x + 0.5
			m["y"] = best.y + 0.5
	own["x"] = stand.x
	own["y"] = stand.y
	own["fx"] = faces.x
	own["fy"] = faces.y
