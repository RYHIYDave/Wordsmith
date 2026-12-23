## THE FLESHMANCER'S ENTRANCE (floor 5): WHERE HE SEWS (the scene: src/art/fleshmancer_sewing.ts). The slab lies square across the screen,
## he at its head, the dead man's feet and his finger toward the hero: to the right of the screen or the left of it, whichever the hall's
## gate asks for. Read by his entrance's file (boss_cines/fleshmancer.gd).
extends RefCounted

## (his own lengths to a tile)
const TILE := 39.19
## (how far in from the gate's line the hero stands as it falls, tiles: boss_cines/chained.gd HERO_IN)
const HERO_IN := 2.4
## (what the scene takes of the floor, his lengths: along the slab from his staff to past the slab's end, and across it: to the side toward
## the eye, the hand hung over its edge; to the far side, where he stands behind the dead man)
const ALONG := [-54.0, 136.0]
const ACROSS := [-26.0, 48.0]
## (how far the hero stands from where he sews, tiles: the finger ends about 3.9 from him; and how many degrees off the slab's own line)
## (nine tiles or more first, a little round if it must be: nearer, the hero comes half into the close frame as he goes up)
const FAR := [[9.0, 9.4], [8.5, 8.0, 7.5, 7.0, 6.5]]
const OFF := [0.0, 6.0, -6.0, 12.0, -12.0, 18.0, -18.0, 24.0, -24.0, 30.0, -30.0, 36.0, -36.0]
## (so far clear of the hall's two walls toward the eye, tiles: nothing of them over the slab)
const NEAR_WALL := 3.2


## The scene's ways on the floor: `u` along the slab toward the hero, `far` across it away from the eye.
static func ways(view: String) -> Dictionary:
	var k := sqrt(0.5)
	return {"u": Vector2(k, -k) if view == "side" else Vector2(-k, k), "far": Vector2(-k, -k)}


static func _clear(m, at: Vector2, view: String, room: Dictionary) -> bool:
	var w := ways(view)
	var a: float = ALONG[0]
	while a <= float(ALONG[1]) + 0.1:
		var c: float = ACROSS[0]
		while c <= float(ACROSS[1]) + 0.1:
			var p: Vector2 = at + (w["u"] * a + w["far"] * c) / TILE
			if not m.mgr.map.walkable(floori(p.x), floori(p.y)) or not m.mgr.clear(p.x, p.y, 0.3):
				return false
			if p.x > float(room["x"]) + float(room["w"]) - NEAR_WALL or p.y > float(room["y"]) + float(room["h"]) - NEAR_WALL:
				return false
			c += 18.5
		a += 19.0
	return true


## {at: where he sews, view, hero: where the hero stands as the gate falls, off, far}; {} where nowhere is clear.
static func place(m) -> Dictionary:
	var map = m.mgr.map
	for d in map.doors:
		if d["kind"] != "bossgate" or not map.in_room(map.room(int(d["room"])), m.world):
			continue
		var inn := -float(d["out"])
		var mid := float(d["a"]) + (d["tiles"] as Array).size() / 2.0
		var gate := Vector2(mid, float(d["plane"])) if d["alongX"] else Vector2(float(d["plane"]), mid)
		var hero_at := gate + (Vector2(0, inn) if d["alongX"] else Vector2(inn, 0)) * HERO_IN
		for fars in FAR:
			for off in OFF:
				for far in fars:
					for view in ["side", "sideL"]:
						var at: Vector2 = hero_at - (ways(view)["u"] as Vector2).rotated(deg_to_rad(off)) * float(far)
						if _clear(m, at, view, map.room(int(d["room"]))):
							return {"at": at, "view": view, "hero": hero_at, "off": off, "far": far}
	return {}
