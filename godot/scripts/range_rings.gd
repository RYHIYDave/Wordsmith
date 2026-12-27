## HOW FAR A BARREL AND A TURRET REACH, ON THE GROUND, AND WHEN A BARREL GOES OFF (his words, 27 Dec 2026: “I'd like a radius indicator on the ground for the explosion range of a cannoneer's
## barrel and the range of the tinkerer's turrets.  And some sort of a time indicator before the barrel is going to explode”).
##   A BARREL'S RING IS ITS FUSE: it lies where the blast ends, lit; a spark runs round it once in the time the barrel has left and leaves it burnt out behind.
##   A TURRET'S RING is thin and quiet, at the distance up to which that turret shoots: a whole circle for each, across the others' too, so that one sees where two and where three reach
##   (his words, 27 Dec 2026: “I’d like each turret to have its own circle so you can see the overlaps when you can kite a boss into so multiple turrets will hit them at the same time”).
## Dots of the floor's own, two of the screen's each, laid once and drawn by the graphics card till something about them is another: a frame costs next to nothing. Never on a wall, a rim, water
## or a drop, nor where the barrel or the turret cannot see to. Laid by the hero's look (cannoneer_look.gd, tinkerer_look.gd) under the enemies'
## warnings: over the floor, under everybody; of a barrel's, what is lit and the spark once more over everybody, for a crowd (THROUGH).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/ink.gd")
const DOT := 2.0
const TILE := 45.25
const CYAN := Color("#7af4ff")
const DEEP := Color("#06202c")
## (a turret's: how long it is bright as it unfolds, and what is left of it after)
const BRIGHT := 0.5
const CALM := 0.34
## (a barrel's: how long its ring flares as it goes off)
const FLARE := 0.14
## (its last seconds, in which it blinks)
const BLINKS := 1.0
## IN A CROWD a barrel's time is seen through whoever stands before it: what is lit of its ring and its spark once more over everybody, so strong, and the edge of the
## barrel (`edge`). Not through a wall. (over the figures, under the edge of the hero himself: hero_edge.gd)
const THROUGH := 0.55
const SPARK_THROUGH := 0.8
const OVER := 53

const SHADER := """
shader_type canvas_item;
// UV.x: how far round the ring, 0 to 1; UV.y: 0 its line, 1 the lines beside it of what is lit, 2 the dark under it
uniform float burnt = -1.0;
uniform float flare = 0.0;
uniform float calm = 1.0;
// (0: on the floor; more: what is lit once more over everybody, so strong; a dot behind a wall, told by its alpha, not)
uniform float through = 0.0;
varying vec2 at;
void vertex() { at = UV; }
void fragment() {
	bool lit = at.x > burnt;
	vec4 c = COLOR;
	if (at.y > 1.5) { c.a *= 0.7; }
	else if (at.y > 0.5) { c.a *= lit ? 1.0 : 0.0; }
	else { c.a *= lit ? calm : 0.34; }
	if (flare > 0.0 && at.y < 1.5) { c = vec4(mix(c.rgb, vec3(1.0), flare), 1.0); }
	if (through > 0.0) {
		if ((!lit && flare <= 0.0) || at.y > 1.5 || COLOR.a < 0.99) { discard; }
		c.a = through;
	}
	COLOR = c;
}
"""
## (the edge of a barrel's own picture, a dot broad; `lit`: it blinks, all of it)
const EDGE := """
shader_type canvas_item;
render_mode unshaded;
uniform float lit = 0.0;
float solid(sampler2D tex, vec2 uv, vec4 box) {
	return (uv.x < box.x || uv.y < box.y || uv.x > box.x + box.z || uv.y > box.y + box.w) ? 0.0 : texture(tex, uv).a;
}
void fragment() {
	vec2 d = TEXTURE_PIXEL_SIZE;
	if (solid(TEXTURE, UV, REGION_RECT) < 0.5) { discard; }
	float all = min(min(solid(TEXTURE, UV + vec2(d.x, 0.0), REGION_RECT), solid(TEXTURE, UV - vec2(d.x, 0.0), REGION_RECT)), min(solid(TEXTURE, UV + vec2(0.0, d.y), REGION_RECT), solid(TEXTURE, UV - vec2(0.0, d.y), REGION_RECT)));
	COLOR = all < 0.5 ? vec4(mix(vec3(0.48, 0.96, 1.0), vec3(1.0), lit), 1.0) : vec4(0.86, 1.0, 1.0, 0.6 * lit);
}
"""
static var _edge: Shader
static var _shader: Shader


class Ring extends Node2D:
	var mesh: ArrayMesh
	## (whose it is; the time it had as it began; since when it flares, -1 not)
	var g: Dictionary = {}
	var had := 1.0
	var left := 1.0
	var flares := -1.0
	## (where the spark is on it: a place a part of the way round, INF where the ring is not seen)
	var way := PackedVector2Array()
	## (a turret's: how far it shoots; where on the screen the dots of its line lie)
	var reach := 0.0
	var cells := {}
	## (the same over everybody: a barrel's)
	var over: Ring

	func _draw() -> void:
		if mesh != null:
			draw_mesh(mesh, null)


class Spark extends Node2D:
	var on := {}

	## The spark: a white heart in the friend's cyan, and what it throws up behind it.
	func _draw() -> void:
		for r in on:
			var p: Vector2 = on[r][0]
			var t: float = on[r][1]
			for q in [[6.0, DEEP], [4.0, CYAN], [2.0, Color.WHITE]]:
				var d: float = q[0]
				draw_rect(Rect2(p.x - d, p.y - d * 0.5, d * 2.0, d), q[1])
				draw_rect(Rect2(p.x - d * 0.5, p.y - d, d, d * 2.0), q[1])
			for i in 4:
				var u := fposmod(t * 3.1 + i * 0.27, 1.0)
				var a := i * 2.4 + floorf(t * 3.1 + i * 0.27) * 1.7
				var o := Vector2(cos(a) * 13.0 * u, -5.0 - 20.0 * u + 12.0 * u * u)
				draw_rect(Rect2(((p + o) / 2.0).round() * 2.0, Vector2(2, 2)), Color.WHITE if u < 0.45 else CYAN)


var kit = null
var _of := {}
var _turrets := {}
var _signed := ""
var _todo: Array = []
var _was := {}
var _spark: Spark
var _spark_over: Spark


## Laid for the look of a hero's `kit`: under the warnings of the place, which lie right before the look (main.gd _kit_look).
static func lay(look: Node, of_kit) -> Node2D:
	var q = load("res://scripts/range_rings.gd").new()
	q.kit = of_kit
	var by := look.get_parent()
	by.add_child(q)
	by.move_child(q, maxi(0, look.get_index() - 1))
	return q


func _ready() -> void:
	_spark = Spark.new()
	add_child(_spark)
	_spark_over = Spark.new()
	_spark_over.z_index = OVER
	_spark_over.modulate.a = SPARK_THROUGH
	add_child(_spark_over)


static func circle_at(c: Vector2, r: float, u: float) -> Vector2:
	# (from the top of the screen round to its right)
	return c + Iso_way(u * TAU - PI * 0.5) * r


## A way on the floor by its angle on the screen as if that were not slanted.
static func Iso_way(a: float) -> Vector2:
	return Vector2(cos(a) + sin(a), sin(a) - cos(a)) * 0.70710678


func _seen(m, from: Vector2, p: Vector2) -> bool:
	return m == null or kit.h.monsters == null or kit.h.monsters.sees(from, p)


func _on_floor(m, p: Vector2) -> bool:
	return m == null or m.fits(p.x, p.y, 0.04)


## Whether a wall stands before `p`, between it and whoever looks at the screen.
static func walled(m, p: Vector2) -> bool:
	if m == null:
		return false
	for k in [0.5, 1.0, 1.5, 2.0, 2.5]:
		if not m.sight_at(floori(p.x + k), floori(p.y + k)):
			return true
	return false


## The edge of a barrel shown by `s`, over everybody; at `p`, with `left` seconds.
func edge(s: Sprite2D, p: Vector2, left: float) -> void:
	var e: Sprite2D = s.get_node_or_null("Edge")
	if e == null:
		if _edge == null:
			_edge = Shader.new()
			_edge.code = EDGE
		e = Sprite2D.new()
		e.name = "Edge"
		e.centered = false
		e.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		e.material = ShaderMaterial.new()
		e.material.shader = _edge
		e.z_index = OVER
		e.set_meta("walled", walled(kit.h.map, p))
		s.add_child(e)
	e.visible = not e.get_meta("walled")
	Ink.wear(e, s.texture)
	e.offset = s.offset
	# (the barrel's own brightening is not its edge's too)
	s.self_modulate = s.modulate
	s.modulate = Color.WHITE
	(e.material as ShaderMaterial).set_shader_parameter("lit", 0.0 if blink(left) == Color.WHITE else 1.0)


## The ring round `c`, `r` tiles, as dots; none of them where one of `taken` lies already (the lines of other rings: where two cross, one dot, not two that add up).
## `wide`: with the lines beside it, out and in (three dots broad where it is lit: in a crowd one alone is lost).
func _made(c: Vector2, r: float, taken: Dictionary, wide: bool) -> Array:
	var m = kit.h.map
	var n := maxi(24, ceili(TAU * r * TILE / DOT))
	var way := PackedVector2Array()
	way.resize(128)
	way.fill(Vector2.INF)
	# (looked for a few dots at a time: whether it is seen from its middle does not change from one dot to the next)
	const STEP := 6
	var seen := true
	var dots: Array = []
	for i in n:
		var u := float(i) / n
		var p := circle_at(c, r, u)
		if i % STEP == 0:
			seen = _seen(m, c, circle_at(c, r, minf(1.0, u + STEP * 0.5 / n)))
		if not seen or not _on_floor(m, p):
			continue
		var flat := Iso.to_screen(p.x, p.y)
		var s := flat - Vector2(0.0, m.lift_at(p.x, p.y) if m != null else 0.0)
		way[mini(127, int(u * 128.0))] = s
		dots.append([u, s, (flat - Iso.to_screen(c.x, c.y)).normalized(), 0.98 if wide and i % STEP == 0 and walled(m, p) or wide and i % STEP != 0 and not dots.is_empty() and dots[-1][3] < 1.0 else 1.0])
	var had := {}
	var V := PackedVector2Array()
	var U := PackedVector2Array()
	var I := PackedInt32Array()
	var C := PackedColorArray()
	# (the dark first, so that it lies under)
	for line in ([2, -1, 0, 1] if wide else [2, 0]):
		for d in dots:
			var o: Vector2 = (((d[1] as Vector2) + (Vector2(0, DOT * (2.0 if wide else 1.0)) if line == 2 else (d[2] as Vector2) * DOT * line)) / DOT).floor() * DOT
			var key := Vector3i(int(o.x), int(o.y), line)
			if had.has(key) or taken.has(Vector2i(key.x, key.y)):
				continue
			had[key] = true
			var b := V.size()
			for k in [Vector2.ZERO, Vector2(DOT, 0), Vector2(DOT, DOT), Vector2(0, DOT)]:
				V.append(o + k)
				U.append(Vector2(d[0], line if line >= 0 else 1))
				C.append(Color(DEEP if line == 2 else CYAN, d[3]))
			I.append_array([b, b + 1, b + 2, b, b + 2, b + 3])
	var cells := {}
	for key in had:
		if key.z == 0:
			cells[Vector2i(key.x, key.y)] = true
	if V.is_empty():
		return [null, way, cells]
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	var V3 := PackedVector3Array()
	V3.resize(V.size())
	for i in V.size():
		V3[i] = Vector3(V[i].x, V[i].y, 0.0)
	a[Mesh.ARRAY_VERTEX] = V3
	a[Mesh.ARRAY_TEX_UV] = U
	a[Mesh.ARRAY_COLOR] = C
	a[Mesh.ARRAY_INDEX] = I
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return [mesh, way, cells]


func _new(c: Vector2, r: float, taken: Dictionary, wide: bool) -> Ring:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = SHADER
	var q := Ring.new()
	var got := _made(c, r, taken, wide)
	q.mesh = got[0]
	q.way = got[1]
	q.cells = got[2]
	q.reach = r
	q.material = ShaderMaterial.new()
	(q.material as ShaderMaterial).shader = _shader
	add_child(q)
	move_child(q, 0)
	return q


# --- the barrels ---

## Each frame, from his look: `stands` says whether that barrel has come to rest where it goes off.
func barrels(dt: float, stands: Callable) -> void:
	_spark.on.clear()
	_spark_over.on.clear()
	var here: bool = not kit.h.in_town
	for g in kit.kegs:
		if not here or g.has("ring") or not stands.call(g):
			continue
		var r: Ring = _new(Vector2(g["x"], g["y"]), kit.keg_r() * float(kit.h.loadout.r(1)["size"]), {}, true)
		r.g = g
		r.over = Ring.new()
		r.over.mesh = r.mesh
		r.over.material = r.material.duplicate()
		(r.over.material as ShaderMaterial).set_shader_parameter("through", THROUGH)
		r.over.z_index = OVER
		r.add_child(r.over)
		r.had = maxf(0.01, float(g["t"]))
		r.left = r.had
		g["ring"] = r
		_of[r] = true
	for r: Ring in _of.keys():
		if r.flares >= 0.0:
			r.flares += dt
			_tell(r, -1.0, 1.0)
			r.self_modulate.a = clampf(1.4 - r.flares / FLARE, 0.0, 1.0)
			if r.flares >= FLARE:
				_of.erase(r)
				r.queue_free()
			continue
		if not kit.kegs.any(func(g): return is_same(g, r.g)):
			_of.erase(r)
			r.queue_free()
			continue
		# (set off by another barrel or by his Big One: all of it at once, not a spark that leaps)
		if r.g.get("set_off", false) or r.left - float(r.g["t"]) > dt + 0.2:
			r.g["set_off_ring"] = true
		r.left = float(r.g["t"])
		if r.g.has("set_off_ring"):
			_tell(r, -1.0, 1.0)
			continue
		var u := clampf(1.0 - float(r.g["t"]) / r.had, 0.0, 1.0)
		_tell(r, u, 0.0)
		var at: Vector2 = r.way[mini(127, int(u * 128.0))]
		if at != Vector2.INF:
			_spark.on[r] = [at, kit._clock + r.get_index() * 0.31]
			if not walled(kit.h.map, circle_at(Vector2(r.g["x"], r.g["y"]), kit.keg_r() * float(kit.h.loadout.r(1)["size"]), u)):
				_spark_over.on[r] = _spark.on[r]
	_spark.queue_redraw()
	_spark_over.queue_redraw()


func _tell(r: Ring, burnt: float, flare: float) -> void:
	for q in [r.material, r.over.material]:
		q.set_shader_parameter("burnt", burnt)
		q.set_shader_parameter("flare", flare)


## A barrel went off at `at`: its ring flares once.
func went(at: Vector2) -> void:
	for r: Ring in _of:
		if r.flares < 0.0 and Vector2(r.g["x"], r.g["y"]).distance_to(at) < 0.05 and not kit.kegs.any(func(g): return is_same(g, r.g)):
			r.flares = 0.0


## How bright a barrel is that has `left` seconds: in its last one it blinks, faster and faster.
static func blink(left: float) -> Color:
	if left > BLINKS or left <= 0.0:
		return Color.WHITE
	var x := BLINKS - left
	return Color(2.2, 2.9, 3.0) if fposmod(3.0 * x + 4.5 * x * x, 1.0) < 0.5 else Color.WHITE


# --- the turrets ---

## Each frame, from her look: `up` her turrets that stand on the floor: [which, place, how far it shoots, seconds since it unfolded].
func turrets(up: Array) -> void:
	if kit.h.in_town:
		up = []
	# (one that walks behind her has none till it stands again)
	var now := {}
	for q in up:
		now[int(q[0])] = q[1]
	up = up.filter(func(q): return not _was.has(int(q[0])) or (_was[int(q[0])] as Vector2).distance_to(q[1]) < 0.002)
	_was = now
	var sign := ""
	for q in up:
		sign += "%d %.2f %.2f %.2f;" % [int(q[0]), q[1].x, q[1].y, q[2]]
	if sign != _signed:
		_signed = sign
		var gone := false
		for id in _turrets.keys():
			if not up.any(func(q): return int(q[0]) == id and is_equal_approx(float(q[2]), _turrets[id].reach)):
				_turrets[id].queue_free()
				_turrets.erase(id)
				gone = true
		# (one a frame, the new turret's first: three at once would be felt. One gone: the others anew, whole again where they crossed it)
		_todo = up.map(func(q): return int(q[0])).filter(func(id): return gone or not _turrets.has(id) or _todo.has(id))
		_todo.sort_custom(func(a, b): return int(_turrets.has(a)) < int(_turrets.has(b)))
	if not _todo.is_empty():
		var id: int = _todo.pop_front()
		var q: Array = up.filter(func(o): return int(o[0]) == id)[0]
		if _turrets.has(id):
			_turrets[id].queue_free()
			_turrets.erase(id)
		var taken := {}
		for o in _turrets:
			taken.merge(_turrets[o].cells)
		_turrets[id] = _new(q[1], q[2], taken, false)
	for q in up:
		if not _turrets.has(int(q[0])):
			continue
		(_turrets[int(q[0])].material as ShaderMaterial).set_shader_parameter("calm", lerpf(1.0, CALM, clampf((float(q[3]) - BRIGHT) / 0.25, 0.0, 1.0)))
