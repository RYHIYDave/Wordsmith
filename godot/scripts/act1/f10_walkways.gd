## THE FEN'S WALKWAYS REMADE, FLOOR 10. His words, 11 Dec 2026, 07:02: “Fix the walkways in level 10.  Too janky and too narrow, hard
## to navigate.  And they look bad.”
## The Sunken Fen's boardwalks were laid tile by tile, two tiles wide, their edges stepped and cut in halves wherever a lane ran at a
## slant to the grid: at 4.6 tiles a second on a phone the hero caught on the steps and the halves. With the switch on, each of the
## floor's 33 lanes (the same lanes between the same islands: nothing else of the floor moves) is ONE WALKWAY, laid and painted by
## tools/godot_f10_walkways.ts into assets/floor10v3/walkways.json and walkways/w<NN>.png:
##   ITS GROUND: a smooth curve through the lane's own points, run on into the island at each end, WIDTH (4) tiles wide. Every tile
##     it touches is ground a body may stand on, its slanting halves gone (`lay`), and a body is held to the walkway by THE CURVE
##     ITSELF, not the grid (`fence`: the floor's fence, game.ts free): its edge is the edge that is drawn, and there is no step or
##     half tile left to catch on. The water round it a pit, as round the rest (what flies goes over it; nobody stands in it).
##   THE MONSTERS' WAY: their flow field (monsters.gd) goes over the walkway's tiles whose middles lie well inside it (floor_map.gd
##     `nav`), so that none is sent to the middle of a tile that lies half over the water; they walk it as he does.
##   HIS STEP ALONG IT (`guide`): a step the walkway's edge cuts short is taken on along the walkway at its whole length, bent a
##     little in from the edge, so that a thumb on the stick a little off the way runs on along it and never stops at its edge.
##   ITS LOOK (`dress`): each walkway one picture, painted in the fen's own wood by the art's painter in depth (art/floor4.ts Scene):
##     planks across it, piles at its edges with rope lashed round them, the water's rings, the deck's shadow on the water; drawn
##     over the floor's ground and under all that stands, each part of it seen once its tile has been seen (as the ground is: a
##     shader reads what he has seen). The look's own things that stood where the walkways now are (reeds, a dead tree, a marker
##     post in the water) not drawn.
## PICTURES FIRST: off until his yes. `--f10walk=1` on for a run, `--f10walk=0` off. Its check: check_f10walk.gd, `--only=f10walk`.
extends Node2D

const FloorMap := preload("res://scripts/floor_map.gd")
const Iso := preload("res://scripts/iso.gd")
## (a laying's files packed small, A FLOOR LAID NEW ON EACH VISIT: read as they were)
const Packed := preload("res://scripts/packed.gd")

## THE SWITCH (pictures first: off until his yes)
const F10_WALKWAYS := true
## (`--f10walk=1` on for a run, `=0` off; -1: as the switch)
static var arg := -1


static func on() -> bool:
	return arg == 1 or (arg == -1 and F10_WALKWAYS)


## The walkways' file beside a floor's files, where it has one.
static func file_of(dir: String) -> String:
	return dir + "/walkways.json"


## Whether a floor laid from `dir` has its walkways remade: the switch, floor 10, and the file there.
static func wanted(map: FloorMap, dir: String) -> bool:
	return on() and map != null and map.depth == 10 and Packed.has(file_of(dir))


## THE WALKWAYS' GROUND, kept on the floor (map.walkways): what the fence, the flow and his step go by.
class Ways extends RefCounted:
	var map: FloorMap
	var data: Dictionary
	var half := 2.0
	## each walkway: {pts: PackedVector2Array, lo, hi (its box), tiles}
	var walks: Array = []
	## the walkways' tiles (every tile one touches, and the old boards): 1
	var wt := PackedByteArray()
	## a tile -> the walkways that touch it
	var of_tile := {}
	## a tile made walkway -> [its tile, its cut] as they were
	var was := {}
	var boards := {}
	## (the floor's barrels and urns found broken in the walkways' way: their `i`)
	var smashed: Array = []

	## Whether a point lies on walkway `k` (within `half` of its middle line, between its ends).
	func on_walk(k: int, p: Vector2, by := 0.0) -> bool:
		return dist(k, p) <= half - by

	## How far a point is from walkway `k`'s middle line (its ends square: past them, as far as can be).
	func dist(k: int, p: Vector2) -> float:
		var w: Dictionary = walks[k]
		if p.x < w["lo"].x or p.y < w["lo"].y or p.x > w["hi"].x or p.y > w["hi"].y:
			return INF
		var pts: PackedVector2Array = w["pts"]
		var best := INF
		var n := pts.size()
		for i in n - 1:
			var a := pts[i]
			var d := pts[i + 1] - a
			var l2 := d.length_squared()
			var t := (p - a).dot(d) / l2 if l2 > 0.0 else 0.0
			if (i == 0 and t < 0.0) or (i == n - 2 and t > 1.0):
				continue
			t = clampf(t, 0.0, 1.0)
			best = minf(best, p.distance_to(a + d * t))
		return best

	## The nearest walkway to a point and where on it: [k, the nearest point of its middle line, its heading there, the distance]; k -1
	## if none is within `reach`.
	func nearest(p: Vector2, reach: float) -> Array:
		var best := [-1, Vector2.ZERO, Vector2.ZERO, INF]
		var tx := floori(p.x)
		var ty := floori(p.y)
		var seen := {}
		for k in of_tile.get(ty * map.w + tx, []):
			seen[k] = true
		if seen.is_empty():
			return best
		for k in seen:
			var pts: PackedVector2Array = walks[k]["pts"]
			for i in pts.size() - 1:
				var a := pts[i]
				var d := pts[i + 1] - a
				var l2 := d.length_squared()
				var t := clampf((p - a).dot(d) / l2, 0.0, 1.0) if l2 > 0.0 else 0.0
				var q := a + d * t
				var dd := p.distance_to(q)
				if dd < float(best[3]) and dd <= reach:
					best = [k, q, d.normalized(), dd]
		return best

	## Whether a point is ground a body may stand on, as far as the walkways go: on a tile of theirs, it must be on one of them,
	## or on what was an island's own ground there (whole floor, or the floor half of a tile cut corner to corner).
	func ground_at(p: Vector2) -> bool:
		var tx := floori(p.x)
		var ty := floori(p.y)
		if tx < 0 or ty < 0 or tx >= map.w or ty >= map.h:
			return false
		var i := ty * map.w + tx
		if wt[i] == 0:
			return true
		for k in of_tile.get(i, []):
			if on_walk(k, p):
				return true
		if boards.has(i):
			return false
		if not was.has(i):
			# (an island's own whole floor that a walkway touches)
			return true
		var o: Array = was[i]
		if int(o[0]) != FloorMap.FLOOR:
			return false
		return int(o[1]) == 0 or FloorMap.into_wall(int(o[1]), p.x - tx, p.y - ty) <= 0.0

	## THE FENCE (floor_map.gd fits): a round body `r` across, its middle at (x, y), lies wholly on ground: its middle and twelve
	## points round its edge.
	func fence(x: float, y: float, r: float) -> bool:
		var any := false
		for ty in range(floori(y - r), floori(y + r) + 1):
			for tx in range(floori(x - r), floori(x + r) + 1):
				if tx >= 0 and ty >= 0 and tx < map.w and ty < map.h and wt[ty * map.w + tx] == 1:
					any = true
		if not any:
			return true
		var c := Vector2(x, y)
		if not ground_at(c):
			return false
		if r <= 0.0:
			return true
		for k in 12:
			var a := TAU * k / 12.0
			var q := c + Vector2(cos(a), sin(a)) * r
			if not ground_at(q) and not _mouth_edge(q, r):
				return false
		return true

	## THE MOUTHS (his words, 11 Dec 2026: “Too janky and too narrow, hard to navigate”): where a walkway runs onto an island, the
	## island's old slanting half tiles beside it (a tile the walkway touches that was floor cut corner to corner) no longer catch his
	## body's edge just past the walkway's own: there his edge may lie up to his own width past it, his middle still on the ground.
	## (A collision mend only: nothing drawn moves.)
	func _mouth_edge(p: Vector2, r: float) -> bool:
		var i := floori(p.y) * map.w + floori(p.x)
		if i < 0 or i >= wt.size() or wt[i] == 0 or boards.has(i) or not was.has(i):
			return false
		var o: Array = was[i]
		if int(o[0]) != FloorMap.FLOOR or int(o[1]) == 0:
			return false
		for k in of_tile.get(i, []):
			if on_walk(k, p, -r):
				return true
		return false

	## HIS STEP ALONG IT: where a step `step` from `from` ended at `now`, cut short by the walkway's edge, taken on along the walkway
	## instead (bent a little in from the edge), if that goes further; else `now`.
	func guide(from: Vector2, now: Vector2, step: Vector2, r: float) -> Vector2:
		var want := step.length()
		if want <= 1e-6 or now.distance_to(from) >= want * 0.92:
			return now
		var nb: Array = nearest(from, half + 0.6)
		if int(nb[0]) < 0:
			return now
		var t: Vector2 = nb[2]
		var along := step.dot(t)
		# (only a step that runs with the way, not one into its side)
		if absf(along) < want * 0.25:
			return now
		var way := t * signf(along)
		var inward: Vector2 = (nb[1] - from)
		var off := inward.length()
		var bend := Vector2.ZERO
		if off > half - r - 0.35 and off > 1e-6:
			bend = inward / off * 0.35
		var to := map.slide(from, r, (way + bend).normalized() * want)
		if to.distance_to(from) <= now.distance_to(from) + 1e-4:
			to = map.slide(from, r, way * want)
		return to if to.distance_to(from) > now.distance_to(from) + 1e-4 else now


## LAY THE WALKWAYS on a floor just made from `dir` (main.gd _build, before anything sizes itself by the floor): their tiles made
## ground (the walk grid), the water round them a pit, the flow's tiles; the fence and his step's guide put on the floor. The Ways,
## or null where the floor is not to have them.
static func lay(map: FloorMap, dir: String):
	if not wanted(map, dir):
		return null
	var D: Dictionary = JSON.parse_string(Packed.text(file_of(dir)))
	var W := Ways.new()
	W.map = map
	W.data = D
	W.half = float(D["half"])
	W.wt.resize(map.w * map.h)
	for e in D["edits"]:
		var i := int(e[0])
		W.was[i] = [int(e[1]), int(e[2])]
		# (whole ground now, its slanting half gone; but never under a thing that stands there, a prop the walk grid held clear)
		var held: bool = int(e[1]) == FloorMap.FLOOR and int(e[3]) == 0 and int(e[2]) == 0
		map.tiles[i] = FloorMap.FLOOR
		if i < map.cut.size():
			map.cut[i] = 0
		if not held:
			map.walk[i] = 1
	for i in D["pit"]:
		if map.tiles[int(i)] == FloorMap.WALL:
			map.tiles[int(i)] = FloorMap.PIT
	for i in D["boards"]:
		W.boards[int(i)] = true
		W.wt[int(i)] = 1
	for k in (D["walks"] as Array).size():
		var w: Dictionary = D["walks"][k]
		var pts := PackedVector2Array()
		var lo := Vector2(INF, INF)
		var hi := Vector2(-INF, -INF)
		for p in w["pts"]:
			var v := Vector2(float(p[0]), float(p[1]))
			pts.append(v)
			lo = Vector2(minf(lo.x, v.x), minf(lo.y, v.y))
			hi = Vector2(maxf(hi.x, v.x), maxf(hi.y, v.y))
		W.walks.append({"pts": pts, "lo": lo - Vector2.ONE * (W.half + 0.1), "hi": hi + Vector2.ONE * (W.half + 0.1), "tiles": w["tiles"]})
		for i in w["tiles"]:
			W.wt[int(i)] = 1
			if not W.of_tile.has(int(i)):
				W.of_tile[int(i)] = []
			W.of_tile[int(i)].append(k)
	# (the floor's barrels and urns that stood in a walkway's way, at its mouth: found broken, their tiles clear; nothing of theirs
	# falls, they were broken before he came)
	var smash := {}
	for i in D.get("smash", []):
		smash[int(i)] = true
	for p in map.props:
		if smash.has(int(p["i"])) and int(p.get("state", 1)) == 0:
			p["state"] = 1
			p["solid"] = false
			map.walk[int(p["ty"]) * map.w + int(p["tx"])] = 1
			W.smashed.append(int(p["i"]))
	# (THE MOUTHS: a tile made walkway keeps the step grid of the water it was, so that the step from the island onto it, or along it,
	# was refused at some mouths (floor_map.gd may_overlap); opened now between a walkway's tile and each walkable tile beside it of
	# the same height, both ways. A collision mend only.)
	if not map.step.is_empty():
		var bits := [[1, 0, 1, 2], [-1, 0, 2, 1], [0, 1, 4, 8], [0, -1, 8, 4]]
		for i in map.w * map.h:
			if W.wt[i] == 0 or map.walk[i] == 0:
				continue
			var tx := i % map.w
			var ty := i / map.w
			for b in bits:
				var nx: int = tx + int(b[0])
				var ny: int = ty + int(b[1])
				if nx < 0 or ny < 0 or nx >= map.w or ny >= map.h:
					continue
				var j: int = ny * map.w + nx
				if map.walk[j] == 0 or (not map.height.is_empty() and map.height[j] != map.height[i]):
					continue
				map.step[i] = map.step[i] | int(b[2])
				map.step[j] = map.step[j] | int(b[3])
	# (the flow: every walkable tile but those of the walkway whose middles lie near its edge)
	map.nav = PackedByteArray()
	map.nav.resize(map.w * map.h)
	map.nav.fill(1)
	for i in D["nav0"]:
		map.nav[int(i)] = 0
	map.walkways = W
	if map.fence == null:
		map.fence = W.fence
	return W


## THE WALKWAYS' LOOK on a place laid with them (main.gd _build, the look made): their pictures under all that stands, and the
## look's own things that stood where they now are not drawn. The node, or null.
static func dress(main, look, under: Node2D, dir: String):
	var map: FloorMap = main.map
	if map == null or map.walkways == null or look == null:
		return null
	var W: Ways = map.walkways
	var node := new()
	node.main = main
	node.ways = W
	# (over the look's flat things, the water's own: its weed, its pads, the trees' reflections in it; under all that stands)
	under.add_child(node)
	node._lay_pictures(dir)
	node._clear_look(look)
	for i in W.smashed:
		look.prop_broken(int(i))
	return node


var main
var ways: Ways
var _fog: Image
var _fog_tex: ImageTexture
var _seen := {}
var _all := false
var _in := 0.0
## (the look's things not drawn: for the check)
var cleared := 0
var sprites: Array = []

const FOG_SHADER := """
shader_type canvas_item;
uniform sampler2D fog : filter_nearest;
uniform vec2 at;
uniform vec2 tiles;
varying vec2 lp;
void vertex() {
	lp = VERTEX + at;
}
void fragment() {
	vec2 w = vec2((lp.x / 32.0 + lp.y / 16.0) * 0.5, (lp.y / 16.0 - lp.x / 32.0) * 0.5);
	vec4 c = texture(TEXTURE, UV);
	float seen = texture(fog, (floor(w) + 0.5) / tiles).r;
	COLOR = vec4(c.rgb, c.a * step(0.5, seen));
}
"""


func _lay_pictures(dir: String) -> void:
	var map: FloorMap = ways.map
	_fog = Image.create(map.w, map.h, false, Image.FORMAT_R8)
	_fog_tex = ImageTexture.create_from_image(_fog)
	var sh := Shader.new()
	sh.code = FOG_SHADER
	for w in ways.data["walks"]:
		var s := Sprite2D.new()
		s.texture = Packed.pic(dir + "/" + str(w["png"]))
		s.centered = false
		s.position = Vector2(float(w["at"][0]), float(w["at"][1]))
		var m := ShaderMaterial.new()
		m.shader = sh
		m.set_shader_parameter("fog", _fog_tex)
		m.set_shader_parameter("at", s.position)
		m.set_shader_parameter("tiles", Vector2(map.w, map.h))
		s.material = m
		add_child(s)
		sprites.append(s)
	# (the tiles the pictures wait on: the walkways' own, and a ring round them for the deck's shadow and the piles)
	for i in ways.of_tile:
		var x: int = int(i) % map.w
		var y: int = int(i) / map.w
		for dy in range(-1, 2):
			for dx in range(-1, 2):
				if x + dx >= 0 and y + dy >= 0 and x + dx < map.w and y + dy < map.h:
					_seen[(y + dy) * map.w + x + dx] = false
	_update_fog()


## The look's own things that stood where the walkways now are (reeds, a stump, a dead tree, a marker post in the water) not
## drawn: any whose foot lies on a walkway's deck. A prop of the floor's (a chest, an urn) never.
func _clear_look(look) -> void:
	var items: Array = look.data.get("items", [])
	var props := {}
	for k in look._props:
		var n = look._props[k].get("node")
		if n != null:
			props[n] = true
	for si in mini(items.size(), look._s_node.size()):
		var it: Dictionary = items[si]
		var node = look._s_node[si]
		if node == null or props.has(node) or it.has("prop") or it.has("door") or it.has("waypoint"):
			continue
		if it.has("g"):
			var changed := false
			for part in it["g"]:
				if _on_deck(Vector2(float(part[1]), float(part[2]))):
					part[0] = ""
					changed = true
					cleared += 1
			if changed:
				node.queue_redraw()
			continue
		if _on_deck(Vector2(float(it["x"]), float(it["y"]))):
			node.set_meta("blank", true)
			node.visible = false
			cleared += 1


## Whether a thing whose foot is at screen point `s` (game pixels from world (0, 0)) stands on a walkway's deck.
func _on_deck(s: Vector2) -> bool:
	var p := Iso.to_world(s * 2.0)
	var tx := floori(p.x)
	var ty := floori(p.y)
	if tx < 0 or ty < 0 or tx >= ways.map.w or ty >= ways.map.h:
		return false
	var i := ty * ways.map.w + tx
	for k in ways.of_tile.get(i, []):
		if ways.on_walk(k, p, -0.35):
			return _off_island(p)
	return false


## (off the islands' middles: the deck's planks are laid where they lie out past DECK_TO of every island's blob)
func _off_island(p: Vector2) -> bool:
	var to := float(ways.data.get("deckTo", 0.76)) - 0.12
	for a in ways.data.get("areas", []):
		if FloorMap.blob_dist(a["blob"], p) < to:
			return false
	return true


func _process(dt: float) -> void:
	_in -= dt
	if _in > 0.0:
		return
	_in = 0.15
	_update_fog()


func _update_fog() -> void:
	if _all:
		return
	var sight = main.sight if main != null else null
	var changed := false
	if sight == null or sight.all:
		_fog.fill(Color(1, 0, 0))
		_all = sight != null
		changed = true
	else:
		var ex: PackedByteArray = sight.explored
		for i in _seen:
			if not _seen[i] and i < ex.size() and ex[i] == 1:
				_seen[i] = true
				_fog.set_pixel(int(i) % ways.map.w, int(i) / ways.map.w, Color(1, 0, 0))
				changed = true
	if changed:
		_fog_tex.update(_fog)
