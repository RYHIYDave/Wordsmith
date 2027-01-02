## THE GREAT FURNACE (floor 3; 26 Dec 2026, anew 2 Jan 2027): the Stoker's works, painted from nothing on four maps of its own (tools/great_furnace_maps.ts), its great hall his. Its
## picture: furnace_anew.gd (src/art/great_furnace.ts). What it does to the map, here, as the map is read (portal_furnace.gd `lay`):
##   HE STANDS BEFORE THE GREAT FURNACE: what counts on his room (map.arena: his fight, its light, his entrance) is the hall at the way's end. Its door is his (furnace_anew.gd).
extends RefCounted

## Whether the floor he is on is it; where he stands, and which way he looks.
static var laid := false
## (furnace_anew.gd, while it stands)
static var look = null
static var stand := Vector2.ZERO
static var faces := Vector2(0, -1)


static func lay(map) -> bool:
	laid = false
	if not (map.arena is Dictionary) or not map.arena.has("keeper"):
		return false
	stand = Vector2(map.arena["keeper"]["x"], map.arena["keeper"]["y"])
	faces = Vector2(0, -1) if map.arena["furnace"]["alongX"] else Vector2(-1, 0)
	laid = true
	return true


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
