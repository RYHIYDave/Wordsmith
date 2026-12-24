## FLOOR 10'S WAY IN TO ITS BOSS. His words, 15 Dec 2026: “The entrance to the level 10 boss is very abrupt, and it's the only thing
## that has like a different arena, I guess, except for maybe the moth. But it needs to have some sort of transition, like door,
## pathway, something that says like, hey, you're about to go in and fight a boss.”
## Today (act1/stone.gd) walking to within 0.8 of the landing, the middle of the boss's bare clearing, draws the curtain and sets him
## down on the Swamp Colossus's stone; nothing stands there. With the switch on:
##   THE GATEWAY: at the clearing's edge, on the side the stone's jetty is walked (up the screen: the world's -x and -y together, the
##     way he faces when he is set down on the jetty), two of the cult's standing stones with a beam of the fen's wood across their
##     tops, the cult's marks on them burning pink (tools/godot_f10_gate.ts: assets/f10gate/gate.png); it stands among what stands
##     (y-sorted), and its stones hold a body off as a wall does.
##   THE CAUSEWAY: from the gate a deck of the fen's own wood (assets/f10gate/causeway.png, painted as the walkways are) LEN tiles out
##     over the water, WIDTH wide, its far end thinning into a MIST drawn over all that stands. He walks it: ground a body stands on,
##     its edge the deck's own edge (the floor's fence, as the walkways'), and no monster's (the floor's keep_off: monsters.gd clear).
##   THE GOING OVER: only at its far end (within END of it): the screen goes to the mist's own colour (MIST_IN s), he is set down on
##     the stone's jetty as today, facing the stone, the way he was walking, and the mist lifts (MIST_OUT s), so that the path reads
##     as one. The landing itself carries him nowhere. BACK as today from the jetty's far end, before the fight or once it is won:
##     set down on the causeway BACK_AT tiles out, facing the clearing; the end does not carry him again until he has walked ARM
##     tiles back from it.
## The same two pictures on every laying (floor10v3 and its layings, an endless level laid on floor 10, the level select): only where
## they are set differs, worked out from each laying's own landing (`site`).
## ON since 15 Dec 2026: shown the gateway and the causeway and asked whether to switch it on in the next update, his pick: “Yes,
## switch it on (Recommended)”. `--f10gate=1` on for a run, `=0` off. Its check: check_f10gate.gd, `--only=f10gate`.
extends Node2D

const FloorMap := preload("res://scripts/floor_map.gd")
const Packed := preload("res://scripts/packed.gd")

## THE SWITCH (on since 15 Dec 2026, at his yes to its pictures: above)
const F10_GATE := true
## (`--f10gate=1` on for a run, `=0` off; -1: as the switch. Set by main.gd from the test switches)
static var arg := -1

const DIR := "res://assets/f10gate"
## (the way along the causeway, out from the clearing: up the screen; and across it, to the screen's right)
const ALONG := Vector2(-0.70710678, -0.70710678)
const ACROSS := Vector2(0.70710678, -0.70710678)
## (from the far end, tiles: within END of it he is carried over; set down BACK_AT from it coming back; carried again only once he
## has been ARM from it)
const END := 0.7
const BACK_AT := 2.2
const ARM := 2.6
## (the mist's colour, the fen's at dusk; how long the screen takes to go to it, and to lift from it)
const MIST := Color(0.62, 0.68, 0.64)
const MIST_IN := 0.6
const MIST_OUT := 0.5
## (how far into the clearing's mud the gate's middle stands from its edge, tiles)
const IN_FROM_EDGE := 0.6
## (a stone's body: how far round its middle nothing stands, tiles)
const STONE_R := 0.42


## (THE MIST PAINTED ANEW, things_anew.gd THINGS_ANEW: long flat slabs in three tones that slide past one another, their ends torn in steps; no haze)
const Things := preload("res://scripts/things_anew.gd")
const SLABS := [Color(0.27, 0.26, 0.39), Color(0.36, 0.37, 0.48), Color(0.47, 0.5, 0.57), Color(0.6, 0.65, 0.65)]
var _shapes: Array = []


func _slabs() -> void:
	if _shapes.is_empty():
		for k in 20:
			var r := func(i: int) -> float: return fposmod(sin(k * 12.9898 + i * 78.233) * 43758.5453, 1.0)
			var half: float = 58.0 + 92.0 * r.call(1)
			var rows: int = 3 + int(2.0 * r.call(2))
			var left := PackedVector2Array()
			var right := PackedVector2Array()
			# (row by row, each eight dots high and pulled in by its own step)
			for j in rows:
				var e: float = absf(j - (rows - 1) / 2.0) / rows
				var a: float = snappedf(half * (1.0 - e * 0.9) - 40.0 * r.call(3 + j), 4.0)
				var b: float = snappedf(half * (1.0 - e * 0.9) - 40.0 * r.call(13 + j), 4.0)
				left.append_array([Vector2(-a, j * 8.0), Vector2(-a, j * 8.0 + 8.0)])
				right.append_array([Vector2(b, j * 8.0), Vector2(b, j * 8.0 + 8.0)])
			right.reverse()
			_shapes.append([left + right, r.call(30), r.call(31)])
	for k in _shapes.size():
		var u := float(k) / (_shapes.size() - 1)
		var thick := clampf(u * 1.5, 0.0, 1.0)
		# (from the last of the deck outward and up the screen, closer the further out)
		var p := place.at(place.len - 3.6 + u * 6.4, (float(_shapes[k][1]) - 0.5) * place.half * 1.5)
		var px := Vector2((p.x - p.y) * 32.0, (p.x + p.y) * 16.0) + Vector2(sin(_t * (0.16 + 0.1 * float(_shapes[k][2])) + k * 1.7) * 26.0, -8.0 - 14.0 * float(_shapes[k][2]))
		draw_set_transform((px / 2.0).round() * 2.0, 0.0, Vector2.ONE)
		draw_colored_polygon(_shapes[k][0], Color(SLABS[clampi(int(thick * 2.2 + float(_shapes[k][2]) * 1.6), 0, 3)], 0.5 if thick < 0.3 else 0.78 if thick < 0.65 else 0.94))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


static func on() -> bool:
	return arg == 1 or (arg == -1 and F10_GATE)


## THE SITE on a laying of floor 10: the gate's middle (tiles), the causeway's length and half width, its made tiles. Kept on the floor
## (map.f10gate) while the switch is on.
class Site extends RefCounted:
	var map: FloorMap
	var gate := Vector2.ZERO
	var len := 13.0
	var half := 1.5
	var stone_out := 2.12
	## (the tiles made ground for it: 1)
	var made := PackedByteArray()
	var made_n := 0
	## (the floor's fence before it, which it calls for all that is not its own)
	var old_fence = null

	## How far along the causeway, and across it, a point lies.
	func along(p: Vector2) -> float:
		return (p - gate).dot(ALONG)

	func across(p: Vector2) -> float:
		return (p - gate).dot(ACROSS)

	## A point of the causeway: `s` along, `a` across.
	func at(s: float, a := 0.0) -> Vector2:
		return gate + ALONG * s + ACROSS * a

	## Whether a point is on the causeway's deck (its middle line within `half - by`, between the gate and its far end).
	func on_deck(p: Vector2, by := 0.0) -> bool:
		var s := along(p)
		return s >= -0.2 and s <= len - 0.15 and absf(across(p)) <= half - by

	## THE FENCE (the floor's, game.ts free): on a tile made for it, a body's middle on the deck, its edge no farther than a little past
	## it; the gate's two stones hold every body off; all else as the floor's own fence has it.
	func fence(x: float, y: float, r: float) -> bool:
		var p := Vector2(x, y)
		for side in [-1.0, 1.0]:
			if p.distance_to(at(0.0, stone_out * side)) < STONE_R + r:
				return false
		var tx := floori(x)
		var ty := floori(y)
		if tx >= 0 and ty >= 0 and tx < map.w and ty < map.h and made[ty * map.w + tx] == 1:
			if not on_deck(p, r * 0.5):
				return false
		return old_fence == null or old_fence.call(x, y, r)

	## THE MONSTERS KEPT OFF (monsters.gd clear): no monster's body on a tile made for it, as none goes onto the stone.
	func keep_off(x: float, y: float, r: float) -> bool:
		for ty in range(floori(y - r), floori(y + r) + 1):
			for tx in range(floori(x - r), floori(x + r) + 1):
				if tx >= 0 and ty >= 0 and tx < map.w and ty < map.h and made[ty * map.w + tx] == 1:
					return true
		return false


## Where the gate stands on a laying: from the landing out along ALONG to where its clearing's ground ends (the last ground a body
## may stand on: some layings' last row is floor cut at the water, not walked), IN_FROM_EDGE back. Null
## where it has no landing.
static func site(map: FloorMap) -> Site:
	if map == null or map.landing == null:
		return null
	var D: Dictionary = JSON.parse_string(Packed.text(DIR + "/gate.json"))
	var L := Vector2(float(map.landing["x"]), float(map.landing["y"]))
	var s := 0.0
	while s < 30.0:
		var p := L + ALONG * (s + 0.25)
		if map.tile(floori(p.x), floori(p.y)) != FloorMap.FLOOR or not map.walkable(floori(p.x), floori(p.y)):
			break
		s += 0.25
	var S := Site.new()
	S.map = map
	S.gate = L + ALONG * maxf(0.0, s - IN_FROM_EDGE)
	S.len = float(D["len"])
	S.half = float(D["half"])
	S.stone_out = float(D["stoneOut"])
	return S


## Laid on floor 10 as it is read (main.gd, after the walkways): its tiles made ground (the water's, out from the clearing: never the
## clearing's own), out of the monsters' flow, the fence and keep_off put on the floor. The Site, or null.
static func lay(map: FloorMap):
	if not on() or map == null or map.depth != 10 or map.stone == null:
		return null
	var S := site(map)
	if S == null:
		return null
	S.made.resize(map.w * map.h)
	var lo := S.at(0.0, -S.half - 1.0)
	var box := Rect2(lo, Vector2.ZERO)
	for q in [S.at(0.0, S.half + 1.0), S.at(S.len, -S.half - 1.0), S.at(S.len, S.half + 1.0)]:
		box = box.expand(q)
	if map.nav.is_empty():
		map.nav.resize(map.w * map.h)
		map.nav.fill(1)
	for ty in range(maxi(0, floori(box.position.y)), mini(map.h, ceili(box.end.y) + 1)):
		for tx in range(maxi(0, floori(box.position.x)), mini(map.w, ceili(box.end.x) + 1)):
			var i := ty * map.w + tx
			if map.tiles[i] == FloorMap.FLOOR and map.walk[i] == 1:
				continue
			# (a tile any of whose part lies on the deck)
			var any := false
			for k in 9:
				var p := Vector2(tx + 0.1 + 0.4 * (k % 3), ty + 0.1 + 0.4 * (k / 3))
				if S.on_deck(p) and S.along(p) > 0.0:
					any = true
			if not any:
				continue
			S.made[i] = 1
			S.made_n += 1
			map.tiles[i] = FloorMap.FLOOR
			if i < map.cut.size():
				map.cut[i] = 0
			map.walk[i] = 1
			map.nav[i] = 0
	# (THE MOUTHS, as the walkways' (act1/f10_walkways.gd lay): a tile made causeway keeps the step grid of the water it was, which
	# refuses the step onto it; opened between each made tile and each walkable tile beside it of the same height, both ways)
	if not map.step.is_empty():
		var bits := [[1, 0, 1, 2], [-1, 0, 2, 1], [0, 1, 4, 8], [0, -1, 8, 4]]
		for i in map.w * map.h:
			if S.made[i] == 0:
				continue
			var tx := i % map.w
			var ty := i / map.w
			for b in bits:
				var nx: int = tx + int(b[0])
				var ny: int = ty + int(b[1])
				if nx < 0 or ny < 0 or nx >= map.w or ny >= map.h:
					continue
				var j: int = ny * map.w + nx
				if map.walk[j] == 0:
					continue
				if not map.height.is_empty() and map.height[j] != map.height[i]:
					map.height[i] = map.height[j]
				map.step[i] = map.step[i] | int(b[2])
				map.step[j] = map.step[j] | int(b[3])
	S.old_fence = map.fence
	map.fence = S.fence
	map.keep_off = S.keep_off
	map.f10gate = S
	return S


## ITS LOOK on a laying laid with it (main.gd, the look made): the causeway's picture under all that stands, the gate among what stands,
## the mist over them. The node, or null.
static func dress(main, look, under: Node2D, stands: Node2D):
	var map: FloorMap = main.map
	if map == null or map.f10gate == null:
		return null
	var S: Site = map.f10gate
	var D: Dictionary = JSON.parse_string(Packed.text(DIR + "/gate.json"))
	var g := Vector2((S.gate.x - S.gate.y) * 32.0, (S.gate.x + S.gate.y) * 16.0)
	var cw := Sprite2D.new()
	cw.centered = false
	cw.texture = Packed.pic(DIR + "/" + str(D["causeway"]["png"]))
	cw.position = g + Vector2(float(D["causeway"]["at"][0]), float(D["causeway"]["at"][1]))
	under.add_child(cw)
	# (the gate: its node at its foot, where the stands' y-sort reads it; its picture hung from there)
	var foot := Node2D.new()
	foot.position = g
	var gs := Sprite2D.new()
	gs.centered = false
	gs.texture = Packed.pic(DIR + "/" + str(D["gate"]["png"]))
	gs.position = Vector2(float(D["gate"]["at"][0]), float(D["gate"]["at"][1]))
	foot.add_child(gs)
	stands.add_child(foot)
	var node := new()
	node.place = S
	node.causeway = cw
	node.gate = foot
	node.z_index = 45
	main._place.add_child(node)
	if look != null:
		node._clear_look(look)
	return node


var place: Site
var causeway: Sprite2D
var gate: Node2D
var _t := 0.0
## (the look's things not drawn where the causeway and the gate now are: for the check)
var cleared := 0
const Iso := preload("res://scripts/iso.gd")


## The look's own things that stood where the causeway's deck and the gate's stones now are (a dead tree, a log, reeds in the water)
## not drawn, as the walkways' (act1/f10_walkways.gd _clear_look); its props, doors and waypoint left as they are.
func _clear_look(look) -> void:
	var items: Array = look.data.get("items", [])
	var props := {}
	for k in look._props:
		var nd = look._props[k].get("node")
		if nd != null:
			props[nd] = true
	for si in mini(items.size(), look._s_node.size()):
		var it: Dictionary = items[si]
		var nd = look._s_node[si]
		if nd == null or props.has(nd) or it.has("prop") or it.has("door") or it.has("waypoint"):
			continue
		if it.has("g"):
			var changed := false
			for part in it["g"]:
				if _in_way(Vector2(float(part[1]), float(part[2]))):
					part[0] = ""
					changed = true
					cleared += 1
			if changed:
				nd.queue_redraw()
			continue
		if _in_way(Vector2(float(it["x"]), float(it["y"]))):
			nd.set_meta("blank", true)
			nd.visible = false
			cleared += 1


## Whether a thing whose foot is at screen point `sp` (game pixels from world (0, 0)) stands on the deck, or by the gate's stones.
func _in_way(sp: Vector2) -> bool:
	var p := Iso.to_world(sp * 2.0)
	var s := place.along(p)
	var a := absf(place.across(p))
	return (s > 0.2 and s < place.len + 0.6 and a < place.half + 0.45) or (absf(s) < 0.9 and absf(a - place.stone_out) < 0.9)


func _process(dt: float) -> void:
	_t += dt
	queue_redraw()


## THE MIST over the causeway's far end, drifting: soft banks across it, thicker toward its end, where it takes the deck.
func _draw() -> void:
	if place == null:
		return
	if Things.THINGS_ANEW:
		_slabs()
		return
	for k in 44:
		var u := float(k) / 43.0
		var sd := place.len - 4.8 + u * 7.0
		var a := sin(_t * 0.35 + k * 1.9) * 0.8 * place.half + cos(k * 0.7) * 0.6
		var p := place.at(sd, a)
		var px := Vector2((p.x - p.y) * 32.0, (p.x + p.y) * 16.0) + Vector2(sin(_t * 0.25 + k) * 10.0, -6.0 - 10.0 * sin(k * 1.3))
		var thick := clampf((sd - (place.len - 4.8)) / 4.2, 0.0, 1.0)
		var r := 34.0 + 26.0 * thick + 10.0 * sin(k * 2.3)
		for ring in 3:
			var rr := r * (1.0 - ring * 0.3)
			draw_set_transform(px, 0.0, Vector2(1.5, 0.42))
			draw_circle(Vector2.ZERO, rr, Color(MIST, (0.035 + 0.085 * thick) * (0.55 + ring * 0.35)))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
