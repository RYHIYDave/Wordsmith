## THE HEART IN THE OPEN (flesh_onearm.gd ONE_ARM, off): the Fleshmancer's last act without its cage, as its stills have it: his heart, three heroes high, broken up through the middle of his
## hall; round it nothing higher than a knee: the edge of its hole, the paving's own flags, and FIVE GREAT VESSELS over the floor to the walls, two of them under the paving first.
## It decides nothing: flesh_onearm_rules.gd says what the heart does, this shows it. Baked by tools/flesh_open_bake.ts (src/art/fleshmancer_open.ts, _open_moves.ts).
## Places: `r` to the picture's right, `u` up it, in tiles from the hall's middle; how far out along a vessel something is: tiles from the hole.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/fleshmancer_anew.gd")
const Vessel := preload("res://scripts/flesh_onearm_vessel.gd")
const DIR := "res://assets/fx/"
const RIGHT := Vector2(0.70711, -0.70711)
const UP := Vector2(-0.70711, -0.70711)
## (its hole: how wide, how high on the picture, dots; how much nearer than the heart's own place its middle is; what no foot goes into, tiles)
const RX := 80.0
const RY := 42.0
const NEARER := 6.0
const HOLE := 1.8
## (the middle of the heart, dots over its place)
const MID := 66.0
const ROSE := Color8(255, 96, 88)
const GOLD := Color8(255, 150, 90)
const MILD := Color8(214, 84, 120)

static var J = null
static var T := {}

var fx
var at := Vector2.ZERO
var c := Vector2.ZERO
## WHAT IT IS TO SHOW: how far the hole is open, 0 to 1; how red it glows (-1: dark); how far the vessels have grown, how far out they are still alive; where the beat is; his lump (which vessel, how far
## out); from where on each of the five has torn loose; the heart's picture, how far it is sunk (dots); how struck
var open := 0.0
var glow := 0.0
var grown := 0.0
var alive := 99.0
var beat := -1.0
var lump := Vector2(-1.0, 0.0)
var gone := [99.0, 99.0, 99.0, 99.0, 99.0]
var there := false
var film := "rest"
var pic := 0
var sunk := 0.0
var hurt := 0.0
var hurt_at := Vector2.ZERO
var tone := Color(0.72, 0.62, 0.8)
var lit := Color.WHITE
## (who is to be seen though he stands behind it: places in the world)
var behind: Array = []
## (which vessel drags it over, how far)
var drag := -1
var dragged := 0.0
## (each of the five: its places in the world, how far out each is, how thick, whether it lies free)
var ways: Array = []

## (the stones that stir beside the vessels lie under them)
var signs: Node2D
var pit: Node2D
var ends: Node2D
var floor_: Sprite2D
var shade: Sprite2D
var hot: Array = []
var lump_: Sprite2D
var stand: Node2D
var heart: Sprite2D
var front: Node2D
var kept: Array = []
var torn = null
var _rims: Array = []

const PIT := """
shader_type canvas_item;
render_mode unshaded;
uniform vec2 c = vec2(0.0);
uniform vec2 r = vec2(80.0, 42.0);
uniform vec2 c2 = vec2(0.0);
uniform float two = 0.0;
uniform float open = 1.0;
uniform float glow = 0.0;
varying vec2 px;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
// (its edge goes along the paving's joints)
bool in_(vec2 p) {
	vec2 f = floor(vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0));
	vec2 m = vec2((f.x - f.y) * 16.0, (f.x + f.y + 1.0) * 8.0);
	float e = 1.02 + 0.14 * (h(f + 3.0) - 0.5);
	return length((m - c) / r) < e * open || two > 0.01 && length((m - c2) / (r * 0.95)) < e * two;
}
void fragment() {
	vec2 p = floor(px);
	if (!in_(p)) discard;
	vec3 col;
	if (!in_(p - vec2(0.0, 7.0))) {
		col = vec3(70.0, 56.0, 92.0) * (0.8 + 0.3 * h(vec2(floor(p.x / 9.0), 2.0)));
	} else {
		float t = clamp(1.1 - length((p - c - vec2(0.0, 6.0)) / r), 0.0, 1.0);
		float q = floor(t * 4.0 + 0.5 * mod(p.x + p.y, 2.0) + 1.6 * (h(floor(p / vec2(13.0, 5.0)) + 8.0) - 0.5)) / 4.0;
		col = max(vec3(20.0, 8.0, 30.0) * (1.0 + 0.6 * min(glow, 0.0)) + q * (vec3(64.0, 12.0, 44.0) * (1.0 + 0.85 * min(glow, 0.0)) + max(glow, 0.0) * 0.3 * vec3(255.0, 70.0, 90.0)), vec3(6.0));
	}
	COLOR = vec4(col / 255.0, 1.0);
}
"""
const FLOOR := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform float grown = 0.0;
uniform float alive = 99.0;
uniform float gone[5];
uniform vec3 tone = vec3(0.72, 0.62, 0.8);
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	if (t.a < 0.01) discard;
	float z = h(floor(UV / TEXTURE_PIXEL_SIZE / 2.0));
	int w = int(255.0 - t.a * 255.0 + 0.5);
	float k = t.b * 255.0 / 14.0;
	if (k > grown - 0.4 * z || k > gone[w] + 0.2 * (z - 0.5)) discard;
	int i = int((k > alive + 1.6 * (z - 0.5) ? t.g : t.r) * 255.0 + 0.5);
	if (i == 0) discard;
	vec4 q = texelFetch(ink, ivec2(i, 0), 0);
	COLOR = vec4(q.rgb * (q.a > 0.9 ? tone : vec3(1.0)), q.a);
}
"""
const HEART := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest, repeat_disable;
// (the hole it stands in, how wide, how high: what is under the near edge of it is not seen; and the one it has been dragged into)
uniform vec4 hole = vec4(0.0);
uniform vec4 hole2 = vec4(0.0);
uniform vec3 lit = vec3(1.0);
// (struck: how hard it shows, and where: a patch round the blow, and no more of it)
uniform float hurt = 0.0;
uniform vec2 hurt_at = vec2(0.0);
// (who stands behind it: where his middle is, how far round him it opens to dots; 0: nobody)
uniform vec3 who[2];
varying vec2 px;
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float edge(vec4 e, float x) { float u = (x - e.x) / (e.z * 1.04); return e.y + e.w * 1.02 * sqrt(max(0.0, 1.0 - u * u)) - 4.0; }
void fragment() {
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (i == 0) discard;
	vec2 p = floor(px);
	if (p.y >= max(edge(hole, p.x), hole2.z > 0.0 ? edge(hole2, p.x) : -1e9)) discard;
	for (int j = 0; j < 2; j++) {
		if (who[j].z < 1.0) continue;
		// (three of four dots gone in the middle, one of two about it, no line where it ends)
		vec2 g = floor(p / 5.0);
		float d = length((p - who[j].xy) * vec2(1.0, 0.72)) / who[j].z + 0.34 * (fract(sin(dot(g, vec2(12.9898, 78.233))) * 43758.5453) - 0.5);
		vec2 q = mod(p, 2.0);
		if (d < 0.72 && !(q.x < 0.5 && q.y < 0.5) || d < 1.0 && mod(p.x + p.y, 2.0) < 0.5) discard;
	}
	vec2 b = floor(p / 2.0) * 2.0;
	float h = length((b - hurt_at) * vec2(1.0, 0.85)) / 58.0 + 0.34 * (fract(sin(dot(b, vec2(12.9898, 78.233))) * 43758.5453) - 0.5);
	COLOR = vec4(mix(min(texelFetch(ink, ivec2(i, 0), 0).rgb * lit, vec3(1.0)), vec3(1.0, 0.9, 0.84), hurt * (h < 0.62 ? 1.0 : (h < 1.0 ? 0.5 : 0.08))), 1.0);
}
"""


const PICS := ["openheart", "openfloor", "openbeat", "openshade", "openheart_ink", "openfloor_ink", "openbeat_ink"]
static var _asked := false


## His last act's pictures are asked for as his second begins, and read meanwhile: nothing stands still as the heart comes.
static func ask() -> void:
	if J != null or _asked:
		return
	_asked = true
	for n in PICS + ["openend", "openend_ink"]:
		ResourceLoader.load_threaded_request(DIR + n + ".png")


static func fetch() -> void:
	if J != null:
		return
	J = JSON.parse_string(FileAccess.get_file_as_string(DIR + "open.json"))
	for n in PICS + ["openend", "openend_ink"]:
		T[n] = ResourceLoader.load_threaded_get(DIR + n + ".png") if _asked else load(DIR + n + ".png")
	_asked = false


static func drop() -> void:
	J = null
	T = {}


func place(ru: Vector2) -> Vector2:
	return at + RIGHT * ru.x + UP * ru.y


func _init(f, hall: Vector2, map) -> void:
	fetch()
	fx = f
	at = hall
	c = Iso.to_screen(at.x, at.y)
	for q in J["ways"]:
		var P: Array = []
		var K: Array = []
		var R: Array = []
		var F: Array = []
		for p in q["p"]:
			var w := place(Vector2(p[0], p[1]))
			if not map.walkable(floori(w.x), floori(w.y)):
				break
			P.append(w)
			K.append(float(p[2]))
			R.append(float(p[3]))
			F.append(int(p[4]) == 1)
		ways.append({"p": P, "k": K, "r": R, "free": F})
	pit = Node2D.new()
	pit.material = fx._mat(PIT)
	pit.draw.connect(func() -> void: pit.draw_rect(Rect2(c - Vector2(190, 110), Vector2(380, 230)), Color.WHITE))
	ends = Node2D.new()
	ends.draw.connect(_draw_ends)
	floor_ = Sprite2D.new()
	floor_.texture = T["openfloor"]
	floor_.material = fx._mat(FLOOR)
	floor_.material.set_shader_parameter("ink", T["openfloor_ink"])
	floor_.offset = Vector2(J["floor"][0], J["floor"][1])
	shade = Sprite2D.new()
	shade.texture = T["openshade"]
	shade.material = fx._mat(fx.SHADE)
	shade.region_enabled = true
	for k in 5:
		hot.append(_one("openbeat"))
	lump_ = _one("openbeat")
	signs = Node2D.new()
	fx.signs_in = signs
	for n in [signs, pit, ends, shade, floor_] + hot + [lump_]:
		if n is Sprite2D:
			n.centered = false
			n.position = c
			n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		fx.add_child(n)
		fx.move_child(n, fx.low.get_index())
	# (what burns in them is its own light: it lies over the lit floor)
	for n in hot + [lump_]:
		fx.move_child(n, fx.over_.get_index())
	stand = Node2D.new()
	stand.position = Vector2(c.x, (at.x + at.y) * 16.0)
	heart = _one("openheart")
	heart.material = fx._mat(HEART)
	heart.material.set_shader_parameter("ink", T["openheart_ink"])
	heart.centered = false
	stand.add_child(heart)
	front = Node2D.new()
	front.position = -stand.position
	stand.add_child(front)
	fx.stands.add_child(stand)


func _one(of: String) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = T[of]
	s.region_enabled = true
	s.visible = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if of == "openbeat":
		s.material = Anew.ink(DIR + of + "_ink.png")
	return s


static func _put(s: Sprite2D, q: Array) -> void:
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.offset = Vector2(q[4], q[5])


## Where a branch goes down between the flags: the crack it has made.
func _draw_ends() -> void:
	for e in J["ends"]:
		if grown < 9.0 or int(e[3]) == 1:
			continue
		var p := c + Vector2(float(e[0]) * 45.25, -float(e[1]) * 22.63)
		var P := PackedVector2Array()
		for k in 9:
			var a := k * TAU / 9.0
			P.append(p + Vector2(cos(a) * float(e[2]) * lerpf(1.35, 2.3, fx.h1(k, p.x)), 1.0 + sin(a) * float(e[2]) * lerpf(0.7, 1.15, fx.h1(k, p.y))))
		ends.draw_colored_polygon(P, Color(0.02, 0.0, 0.05, 0.84))


## How long a film of the heart's is.
static func long_of(f: String) -> int:
	return int(J["films"][f][1])


## The place `k` tiles out along vessel `w`.
func out_at(w: int, k: float) -> Vector2:
	var q: Dictionary = ways[w]
	var K: Array = q["k"]
	if K.is_empty():
		return at
	for i in range(1, K.size()):
		if float(K[i]) >= k:
			return (q["p"][i - 1] as Vector2).lerp(q["p"][i], clampf((k - float(K[i - 1])) / maxf(0.001, float(K[i]) - float(K[i - 1])), 0.0, 1.0))
	return q["p"].back()


func long(w: int) -> float:
	return float(ways[w]["k"].back()) if not ways[w]["k"].is_empty() else 0.0


## The nearest place of a vessel to `p`: {path, k, at, d}; none nearer to `off_of` than `off`, none in the hole's edge, none of what has torn loose.
func near(p: Vector2, off_of := Vector2.INF, off := 0.0) -> Dictionary:
	var best := {"d": INF}
	for w in ways.size():
		var q: Dictionary = ways[w]
		for i in q["p"].size():
			var o: Vector2 = q["p"][i]
			if float(q["k"][i]) > float(gone[w]) or o.distance_to(at) < HOLE + 0.75 or off > 0.0 and o.distance_to(off_of) < off:
				continue
			var d := o.distance_to(p)
			if d < float(best["d"]):
				best = {"path": w, "k": float(q["k"][i]), "at": o, "d": d}
	return best


# --- THE FLAGS IT HAS BROKEN -----------------------------------------------------------------------------------------------------------------------------------------------------

## Flags that stay as they are: [corner, how many, how high, how tipped]; seen from `after` seconds on.
func _keep(L: Array, holes: Array, dark_: float, after := 0.0, before := false) -> Node2D:
	var n: Node2D = fx._loosen(L.map(func(q): return [q[0], q[1], clampf(float(q[2]) / 64.0, 0.0, 1.0), clampf(q[3].x / 64.0 + 0.5, 0.0, 1.0), clampf(q[3].y / 64.0 + 0.5, 0.0, 1.0)]), 1, holes)
	n.material.set_shader_parameter("dur", 1e6)
	n.material.set_shader_parameter("dark_", dark_)
	n.material.set_shader_parameter("now", -1.0)
	if before:
		n.reparent(front, false)
	kept.append({"n": n, "t": -after, "front": before})
	return n


## Flags round `p` (on the screen): `how(d, angle)` gives [up, tilt] or [] to leave one lying.
func _round(p: Vector2, rx: float, ry: float, big: float, how: Callable) -> Array:
	var L: Array = []
	var used := {}
	var m := Vector2i(floori(p.x / 32.0 + p.y / 16.0), floori(p.y / 16.0 - p.x / 32.0))
	var n := int(maxf(rx / 16.0, ry / 8.0) * 0.8) + 4
	for i in range(m.x - n, m.x + n + 1):
		for j in range(m.y - n, m.y + n + 1):
			var cell := Vector2i(i, j)
			if used.has(cell):
				continue
			var o: Vector2 = (fx.corner(i + 0.5, j + 0.5) - p) / Vector2(rx, ry)
			var h: Array = how.call(o.length(), atan2(o.y, o.x))
			if h.is_empty():
				continue
			var s := Vector2i.ONE
			if randf() < big:
				s = [Vector2i(2, 1), Vector2i(1, 2)][randi() % 2]
				if used.has(cell + s - Vector2i.ONE):
					s = Vector2i.ONE
			for a in s.x:
				for b in s.y:
					used[cell + Vector2i(a, b)] = true
			L.append([cell, s, h[0], h[1]])
	return L


## The broken edge of the hole: flags tipped up off it, outward, none higher than a knee; those before the heart stand before it.
func rim(k := 1.0, after := 0.0) -> void:
	var y := c.y + 8.0
	var L := _round(Vector2(c.x, y), RX, RY, 0.4, func(d: float, a: float) -> Array:
		if d < 1.02 or d > 1.42 or randf() < 0.22:
			return []
		return [11.0 * k * (1.5 - d) * (0.7 + 0.9 * randf()), Vector2(-11.0 * k * cos(a) * (1.5 - d) * (0.5 + randf()), -9.0 * k * sin(a) * (1.5 - d) * (0.5 + randf()))])
	for before in [false, true]:
		_keep(L.filter(func(q): return (fx.corner(q[0].x + 0.5, q[0].y + 0.5).y >= y) == before), [], 0.4, after, before)


## The slabs heaved over the two that go under the paving, and those broken up where they come out.
func heaved(after: Callable) -> void:
	for w in ways.size():
		var line := PackedVector2Array()
		var k := 0.0
		for i in ways[w]["p"].size():
			if ways[w]["free"][i]:
				break
			var p := Iso.to_screen(ways[w]["p"][i].x, ways[w]["p"][i].y)
			if ((p - c - Vector2(0, 8)) / Vector2(RX, RY)).length() > 1.3:
				line.append(p)
				k = float(ways[w]["k"][i])
		if line.size() < 3:
			continue
		var r: float = float(ways[w]["r"][0]) / 1.155
		var L: Array = []
		var holes: Array = []
		_ridge(line.slice(0, line.size() - 1), r * 1.75, 13.0, L, holes)
		var at_ := line[line.size() - 1]
		var on := out_at(w, k + 1.0)
		var way := Iso.to_screen(on.x, on.y) - at_
		var a0 := atan2(way.y * 2.0, way.x)
		L.append_array(_round(at_, r * 1.5, r * 0.8, 0.2, func(d: float, a: float) -> Array:
			if d < 0.55 or d > 1.45 or absf(wrapf(a - a0, -PI, PI)) < 0.75 or randf() < 0.12:
				return []
			return [13.0 * (1.5 - d) * (0.6 + 0.8 * randf()), Vector2(-13.0 * cos(a) * (1.5 - d), -11.0 * sin(a) * (1.5 - d))]))
		_keep(L, holes, 0.6, after.call(k * 0.6))


func _ridge(line: PackedVector2Array, wide: float, high: float, L: Array, holes: Array) -> void:
	var used := {}
	for q in line.size():
		for dx in range(-int(wide), int(wide) + 1, 12):
			for dy in range(-int(wide * 0.5), int(wide * 0.5) + 1, 6):
				var p := line[q] + Vector2(dx, dy)
				var cell := Vector2i(floori(p.x / 32.0 + p.y / 16.0), floori(p.y / 16.0 - p.x / 32.0))
				if used.has(cell):
					continue
				used[cell] = true
				var m: Vector2 = fx.corner(cell.x + 0.5, cell.y + 0.5)
				var best := INF
				var k := 0.0
				var o := Vector2.ZERO
				for i in range(1, line.size()):
					var g := Geometry2D.get_closest_point_to_segment(m * Vector2(1, 2), line[i - 1] * Vector2(1, 2), line[i] * Vector2(1, 2))
					var d := g.distance_to(m * Vector2(1, 2))
					if d < best:
						best = d
						o = g - m * Vector2(1, 2)
						k = (i - 0.5) / (line.size() - 1)
				var e := best / wide
				if e > 1.0 or e > 0.7 and randf() < 0.4:
					continue
				if e < 0.42 and randf() < 0.16:
					holes.append([cell, 0.42, 0.5])
					continue
				var h := high * (0.45 + 0.75 * sin(PI * clampf(0.12 + 0.76 * k, 0.0, 1.0))) * (0.8 + 0.4 * randf())
				var t := 0.62 * h * (1.0 if e > 0.16 else 0.4)
				var v := o / maxf(1.0, o.length())
				L.append([cell, Vector2i.ONE, h * (1.0 - 0.8 * e) + 1.5, Vector2(t * v.x + 4.0 * (randf() - 0.5), t * v.y + 4.0 * (randf() - 0.5))])


## Here and there a flag stands tipped at a vessel's side, where it has pushed it up.
func beds(after: Callable) -> void:
	for w in ways.size():
		var K: Array = ways[w]["k"]
		if K.size() < 8:
			continue
		var U := [0.2, 0.31, 0.42, 0.53, 0.64]
		U.shuffle()
		for u in U.slice(0, 2 if w in [2, 4] else 3):
			var i := clampi(int(u * K.size()), 1, K.size() - 2)
			if not ways[w]["free"][i]:
				continue
			var p := Iso.to_screen(ways[w]["p"][i].x, ways[w]["p"][i].y)
			var g := Iso.to_screen(ways[w]["p"][i + 1].x, ways[w]["p"][i + 1].y) - p
			var a := 1.0 if randf() < 0.5 else -1.0
			var o := Vector2(-g.y, g.x * 0.6).normalized() * a * (float(ways[w]["r"][i]) + 13.0)
			var m := p + o
			_keep([[Vector2i(floori(m.x / 32.0 + m.y / 16.0), floori(m.y / 16.0 - m.x / 32.0)), [Vector2i.ONE, Vector2i(2, 1), Vector2i(1, 2)][randi() % 3], 3.0 + 4.0 * randf(), Vector2(-8.0 * signf(o.x) * randf(), -7.0 * signf(o.y) * randf())]], [], 0.62, after.call(float(K[i])))


# --- shown ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

func _tell(m: ShaderMaterial, L: Dictionary) -> void:
	for k in L:
		m.set_shader_parameter(k, L[k])


## Which way vessel `w` leaves the heart, on the screen (dots to a length of the floor's).
func leaves(w: int) -> Vector2:
	var p := out_at(w, 1.0) - at
	return Iso.to_screen(p.x, p.y) / maxf(0.01, p.length()) if p.length() > 0.01 else Vector2.ZERO


func show(dt: float) -> void:
	for q in kept:
		q["t"] += dt
		q["n"].material.set_shader_parameter("now", q["t"])
		if q["front"]:
			var g: Color = fx.gain(c + Vector2(0, 40))
			q["n"].material.set_shader_parameter("gain_", Vector3(1.0 + g.r, 1.0 + g.g, 1.0 + g.b))
	var c1 := c + Vector2(0, NEARER)
	var c2 := c1 + (leaves(drag) * 1.0 * dragged if drag >= 0 else Vector2.ZERO)
	pit.visible = open > 0.02
	_tell(pit.material, {"c": c1, "open": open, "glow": glow, "c2": c2, "two": dragged if drag >= 0 else 0.0})
	floor_.visible = grown > 0.1
	_tell(floor_.material, {"grown": grown, "alive": alive, "gone": PackedFloat32Array(gone), "tone": Vector3(tone.r, tone.g, tone.b)})
	ends.queue_redraw()
	# --- the beat on its way: a piece of each vessel, swollen and burning, laid over it
	for w in 5:
		var s: Sprite2D = hot[w]
		var B: Array = J["beats"][w]
		var i := roundi((beat - float(J["from"])) / float(J["step"]))
		s.visible = beat >= 0.0 and i >= 0 and i < B.size() and beat < float(gone[w])
		if s.visible:
			_put(s, J["beat"][int(B[i])])
	var Q: Array = J["lumps"][int(lump.x)] if lump.x >= 0.0 else []
	var j := roundi((lump.y - float(J["from"])) / float(J["step"]))
	lump_.visible = j >= 0 and j < Q.size()
	if lump_.visible:
		_put(lump_, J["beat"][int(Q[j])])
	# --- the heart
	stand.visible = there
	heart.visible = there
	shade.visible = there and sunk < 20.0
	if not there:
		return
	var F: Array = J["films"][film]
	_put(heart, J["heart"][int(F[0]) + clampi(pic, 0, int(F[1]) - 1)])
	heart.position = Vector2(0.0, roundf(sunk))
	_tell(heart.material, {"hole": Vector4(c1.x, c1.y, RX * maxf(0.4, open), RY * maxf(0.4, open)), "hole2": Vector4(c2.x, c2.y, RX * 0.98, RY * 0.95) if dragged > 0.05 and drag >= 0 else Vector4.ZERO, "lit": Vector3(lit.r, lit.g, lit.b), "hurt": hurt, "hurt_at": hurt_at})
	var W := PackedVector3Array()
	for w in behind:
		var p := Iso.to_screen(w.x, w.y) - Vector2(0, 34)
		if w.x + w.y < at.x + at.y and absf(p.x - c.x) < 130.0 and p.y > c.y - 290.0:
			W.append(Vector3(p.x, p.y, 50.0))
	while W.size() < 2:
		W.append(Vector3.ZERO)
	heart.material.set_shader_parameter("who", W)
	_put(shade, J["shades"][1 if film == "dies" and pic > 8 else 0])
	shade.material.set_shader_parameter("k", 0.9)


func over() -> void:
	fx.signs_in = null
	for n in [signs, pit, ends, floor_, shade, lump_, stand] + hot + kept.map(func(q): return q["n"]):
		if n != null and is_instance_valid(n):
			n.queue_free()
	kept = []
