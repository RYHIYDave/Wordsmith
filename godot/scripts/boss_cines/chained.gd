## THE CHAINED ONE'S ENTRANCE (floor 3), for boss_cine.gd: HE PULLS THE PILLARS DOWN (his scene's art: src/art/chained_scene.ts and
## chained_pillars.ts). STEP 1: only his place and his pillars' are worked out here. There is no `ENTRANCE` in this file yet, so the
## game does not take him for one that has an entrance (boss_cine.gd spec_of), and his fight opens as it does today.
extends RefCounted

## (how far in from the gate's line the hero stands as it falls behind him, tiles)
const HERO_IN := 2.4
## (how his scene is turned more toward the eye than his facing: src/art/chained_pillars.ts SCENE_TURN, degrees; and where his pillars
## stand from him, PILLAR_AT, tiles: behind him, and to each side)
const TURN := 30.0
const BACK := 64.0 / 39.19
const SIDE := 47.0 / 39.19
## (half a pillar's foot, tiles)
const FOOT := 23.0 / 39.19
## (where the hero is from where he hangs: how far, tiles, and how many degrees from the way his fight faces him, to the side away from the
## eye; the first with clear floor under him and both his pillars. Off that side, he stands out in the hall, clear of the torches and hanging
## fires of its far walls, which are drawn over whoever stands before them, and nearer the middle of the picture as the hero comes in)
const FAR := [6.8, 6.5, 6.2, 6.0, 6.4, 5.8]
## (in the hall seen from his other front a corner post stands behind him: further off that side, it is behind his far pillar)
const OFF_L := [36.0, 33.0, 30.0, 27.0, 24.0, 12.0, 0.0]
## (his gate in the hall's nearer wall: nearer square to it, clear of the great fire grate, his pillars clear of the hall's hanging chains)
const OFF_N := [10.0, 15.0, 24.0, 0.0]
const OFF := [24.0, 15.0, 27.0, 21.0, 18.0, 30.0, 12.0, 6.0, 0.0]


## The way he faces in his scene, on the floor, and which of his two fronts it is painted from: "front" (toward +x) or "frontL" (toward +y).
static func ways(view: String) -> Dictionary:
	var a := deg_to_rad(TURN)
	if view == "front":
		return {"fwd": Vector2(cos(a), sin(a)), "left": Vector2(sin(a), -cos(a)), "face": Vector2(1, 0)}
	return {"fwd": Vector2(sin(a), cos(a)), "left": Vector2(cos(a), -sin(a)), "face": Vector2(0, 1)}


## His pillars' middles, he being at `at`: [his left's, his right's].
static func pillars(at: Vector2, view: String) -> Array:
	var w := ways(view)
	return [at - w["fwd"] * BACK + w["left"] * SIDE, at - w["fwd"] * BACK - w["left"] * SIDE]


static func _clear(m, p: Vector2, r: float) -> bool:
	for dx in [-r, r]:
		for dy in [-r, r]:
			if not m.mgr.map.walkable(floori(p.x + dx), floori(p.y + dy)):
				return false
	return m.mgr.clear(p.x, p.y, minf(r, 0.42))


## WHERE HE HANGS: in front of his hall's gate, about 6 tiles from where the hero stands as it falls, on open floor, seen from in front of him
## whichever wall the gate is in: he is never put where the eye would see his back. {} where nowhere is clear.
static func work_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null:
		return {}
	var map = m.mgr.map
	for d in map.doors:
		if d["kind"] != "bossgate" or not map.in_room(map.room(int(d["room"])), m.world):
			continue
		var inn := -float(d["out"])
		var mid := float(d["a"]) + (d["tiles"] as Array).size() / 2.0
		var gate := Vector2(mid, float(d["plane"])) if d["alongX"] else Vector2(float(d["plane"]), mid)
		var hero_at := gate + (Vector2(0, inn) if d["alongX"] else Vector2(inn, 0)) * HERO_IN
		# (which of his two fronts the eye sees: his other one where the gate is in the far wall along y)
		var view := "frontL" if not d["alongX"] and inn > 0.0 else "front"
		var offs: Array = OFF_L if view == "frontL" else (OFF if d["alongX"] else OFF_N)
		for k in offs.size() * FAR.size():
			var a := deg_to_rad(float(offs[k / FAR.size()]))
			var way := Vector2(cos(a), -sin(a)) if view == "front" else Vector2(-sin(a), cos(a))
			var at := hero_at - way * float(FAR[k % FAR.size()])
			var ok := _clear(m, at, 0.42)
			for p in pillars(at, view):
				ok = ok and _clear(m, p, FOOT)
			if ok:
				return {"at": at, "face": ways(view)["face"], "view": view, "hero": hero_at}
	return {}
