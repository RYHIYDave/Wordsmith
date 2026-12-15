## CUT AWAY CLEAN, ITS PICTURES (`--only=cutaway --shots=<dir> --phone=1266x585 --touch=1 [--cutawayclean=0|1] [--cut=f2,f19,f17,f1,f7]`): the
## places where a wall in front of the hero is cut away so that he can be seen, pictured as a phone shows them, the same spots with
## look.gd CUTAWAY_CLEAN off and on. Floor 2 (its layings floor2v3 and floor2v3_n2): the spots nearest the way in where a wall stands
## in front of a tile he may walk on. Floor 19: the throne hall, the King's fight, the hero round him (F19_SPOTS). Floor 17: the Prince's
## hall, the hero along its near wall (F17_SPOTS). Floor 1 and floor 7: the same as floor 2, floors that were right
## before, to show them as they were. And the frame's
## cost on each: the mean and the worst of 90 frames standing at the spot, and the draw calls and primitives of the last.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")

## (where he stands round the King on floor 19 and the Prince on floor 17: the same spots with the switch off and on, the King's
## and the Prince's own walk before they sleep not moving them)
const F19_SPOTS := [Vector2(56.5, 29.5), Vector2(55.5, 32.5), Vector2(52.5, 36.5), Vector2(60.5, 31.5), Vector2(54.5, 27.5), Vector2(56.5, 22.5)]
const F17_SPOTS := [Vector2(128.5, 34.5), Vector2(127.5, 37.5), Vector2(125.5, 36.5), Vector2(121.5, 41.5), Vector2(121.5, 32.5), Vector2(127.5, 32.5)]

var M
var h
var dir := ""
var tag := ""


func _clean() -> void:
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}
	if M.guide != null:
		M.guide._speak = {}
	await M._wait(0.05)


func _quiet() -> void:
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.state = "sleep"


func _lay(place: String, nm: String) -> void:
	NewFloor.on = nm != ""
	M.visit_keep = {"place": place, "seed": 4242, "layout": nm}
	M.way_depth = maxi(M.way_depth, int(place.substr(5)))
	await M.go_to(place, "down")
	await M._wait(1.2)
	if M.sight != null:
		M.sight.see_all()
	_quiet()


## The frame's cost standing here: [mean ms, worst ms] of 90 frames (the real time between them).
func _cost() -> Array:
	var ts: Array = []
	var prev := Time.get_ticks_usec()
	for i in 90:
		await RenderingServer.frame_post_draw
		var now := Time.get_ticks_usec()
		ts.append(now - prev)
		prev = now
	var s := 0
	for t in ts:
		s += int(t)
	ts.sort()
	var vp: Viewport = M.get_viewport()
	var calls := 0
	var prims := 0
	for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
		calls += vp.get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		prims += vp.get_render_info(ty, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)
	return [s / 90.0 / 1000.0, ts[-1] / 1000.0, calls, prims]


func _shot(name: String, at: Vector2, face := Vector2(1, 1)) -> void:
	h.world = at
	h._place()
	h.face = face.normalized()
	await M._wait(0.9)
	await _clean()
	await M._snap("%s/%s_%s.png" % [dir, name, tag])
	var c: Array = await _cost()
	print("CUTAWAY %s %s: at %s; frames mean %.1f ms, worst %.1f ms; draw calls %d, primitives %d" % [name, tag, at, c[0], c[1], c[2], c[3]])


## Spots where he stands with a wall in front of him (a tile he may walk on, the tile before it down the screen raised or shut):
## the `k` nearest the way in, at least `apart` tiles from each other.
func _behind_walls(k: int, apart: float) -> Array:
	var map = M.map
	var out: Array = []
	var start: Vector2 = h.world
	var cands: Array = []
	for ty in range(1, map.h - 2):
		for tx in range(1, map.w - 2):
			if not map.walkable(tx, ty):
				continue
			if map.walkable(tx + 1, ty + 1) or map.walkable(tx, ty + 1) or map.walkable(tx + 1, ty):
				continue
			cands.append(Vector2(tx + 0.5, ty + 0.5))
	cands.sort_custom(func(a, b): return a.distance_to(start) < b.distance_to(start))
	for c in cands:
		var ok := true
		for o in out:
			if o.distance_to(c) < apart:
				ok = false
		if ok:
			out.append(c)
		if out.size() >= k:
			break
	return out


func _boss(kind: String):
	for o in M._monsters.list:
		if is_instance_valid(o) and o.boss and o.kind == kind:
			return o
	return null


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	h.walked = 500.0
	M._touch.on = true
	tag = "on" if preload("res://scripts/look.gd").CUTAWAY_CLEAN else "off"
	var only: Array = Array(M._arg("cut").split(",", false))
	if only.is_empty() or only.has("f2"):
		for nm in ["floor2v3", "floor2v3_n2"]:
			await _lay("floor2", nm)
			var spots := _behind_walls(4, 8.0)
			for i in spots.size():
				await _shot("f2_%s_spot%d" % [nm, i], spots[i])
	if only.is_empty() or only.has("f1"):
		await _lay("floor1", "floor1v4")
		var spots1 := _behind_walls(2, 8.0)
		for i in spots1.size():
			await _shot("f1_floor1v4_spot%d" % i, spots1[i])
	if only.is_empty() or only.has("f7"):
		await _lay("floor7", "")
		var spots7 := _behind_walls(2, 8.0)
		for i in spots7.size():
			await _shot("f7_spot%d" % i, spots7[i])
	if only.is_empty() or only.has("f19"):
		await _lay("floor19", "")
		var k = _boss("gking")
		if k != null:
			k.state = "sleep"
		for i in F19_SPOTS.size():
			await _shot("f19_king_hall_%d" % i, F19_SPOTS[i])
	if only.is_empty() or only.has("f17"):
		await _lay("floor17", "")
		var p = _boss("prince")
		if p != null:
			p.state = "sleep"
		for i in F17_SPOTS.size():
			await _shot("f17_prince_hall_%d" % i, F17_SPOTS[i])
	NewFloor.on = false
	M.visit_keep = {}
	print("CUTAWAY DONE (%s)" % tag)
