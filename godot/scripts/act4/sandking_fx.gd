## THE KING OF THE OPEN DUNES' PICTURES THAT ARE NOT HIM (tools/sandking_bake.ts; assets/sandking/): his thrown sand, baked once for
## every side, the half of it behind him and the half before him; the ripple he goes about as under the ground, from sixteen ways;
## his palette (one byte a dot, coloured by a shader: PALETTE), which his own pictures wear too.
##   A picture's sheets come in off the game's thread (`want`) and are let go of soon after they were last shown (`tidy`), so that
##   what is held is only what is on the screen or about to be.
extends RefCounted

const DIR := "res://assets/sandking/"
const KEEP_MS := 900
const PALETTE := """
shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	COLOR = texelFetch(pal, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
}
"""

## (the colour of a state laid over him, poisoned, burning, chilled: fx_figures.gd's own is told by a picture's clearness, and his have
## none, only the nought that is nothing)
const FLAT := """
shader_type canvas_item;
uniform float seen = 1.0;
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = vec4(tint.rgb, i > 1 ? tint.a * seen : 0.0);
}
"""

static var _D := {}
static var _mat: ShaderMaterial
static var _flat: ShaderMaterial
static var _tex := {}  # file -> Texture2D
static var _asked := {}
static var _used := {}
## (for the checks: times a sheet was waited for in the middle of the game, and the longest, ms)
static var why := {}
static var at_once := 0
static var at_once_ms := 0.0


static func data() -> Dictionary:
	if _D.is_empty():
		_D = JSON.parse_string(FileAccess.get_file_as_string(DIR + "sandking_fx.json"))
	return _D


static func material() -> ShaderMaterial:
	if _mat == null:
		var sh := Shader.new()
		sh.code = PALETTE
		_mat = ShaderMaterial.new()
		_mat.shader = sh
		_mat.set_shader_parameter("pal", load(DIR + "sandking_pal.png"))
	return _mat


static func flat() -> ShaderMaterial:
	if _flat == null:
		var sh := Shader.new()
		sh.code = FLAT
		_flat = ShaderMaterial.new()
		_flat.shader = sh
	return _flat


static func want(name: String) -> void:
	for f in data()["sands"][name]["sheets"]:
		_used[f] = Time.get_ticks_msec()
		if not _tex.has(f) and not _asked.has(f) and ResourceLoader.load_threaded_request(DIR + f, "Texture2D") == OK:
			_asked[f] = true


static func ready(name: String) -> bool:
	for f in data()["sands"][name]["sheets"]:
		if not _tex.has(f) and not (_asked.has(f) and ResourceLoader.load_threaded_get_status(DIR + f) == ResourceLoader.THREAD_LOAD_LOADED):
			return false
	return true


static func sheet(f: String) -> Texture2D:
	_used[f] = Time.get_ticks_msec()
	if _tex.has(f):
		return _tex[f]
	var t0 := Time.get_ticks_usec()
	var waited := true
	if _asked.has(f):
		waited = ResourceLoader.load_threaded_get_status(DIR + f) != ResourceLoader.THREAD_LOAD_LOADED
		_asked.erase(f)
		_tex[f] = ResourceLoader.load_threaded_get(DIR + f)
	else:
		_tex[f] = load(DIR + f)
	if waited:
		why[f] = int(why.get(f, 0)) + 1
		at_once += 1
		at_once_ms = maxf(at_once_ms, (Time.get_ticks_usec() - t0) / 1000.0)
	return _tex[f]


## Those not shown nor asked for a while let go of (`all`: every one).
static func tidy(all := false) -> void:
	var now := Time.get_ticks_msec()
	for f in _used.keys():
		if not all and now - int(_used[f]) <= KEEP_MS:
			continue
		if _asked.has(f):
			ResourceLoader.load_threaded_get(DIR + f)
			_asked.erase(f)
		_tex.erase(f)
		_used.erase(f)


## What is held of them now, bytes (the checks): a byte a dot.
static func held() -> int:
	var n := 0
	for t in _tex.values():
		n += t.get_width() * t.get_height()
	return n


## A picture of set `name`: its `i`th, half `h`: laid on `s` about its own place. False: there is no `i`th, it is over.
static func lay(s: Sprite2D, name: String, i: int, h: int) -> bool:
	var S: Dictionary = data()["sands"][name]
	var F: Array = S["frames"]
	if i < 0 or i >= F.size() or h >= F[i].size() or F[i][h] == null:
		s.visible = false
		return i < F.size()
	var q: Array = F[i][h]
	for f in S["sheets"]:
		if _used.has(f):
			_used[f] = Time.get_ticks_msec()
	s.visible = true
	s.texture = sheet(S["sheets"][int(q[0])])
	s.region_enabled = true
	s.region_rect = Rect2(q[1], q[2], q[3], q[4])
	s.offset = Vector2(q[5], q[6])
	return true


static func sprite() -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.material = material()
	return s


## THROWN SAND playing once at a place: `set_name`, `half` (0 beyond it, 1 before it).
class Burst extends Sprite2D:
	const FX := preload("res://scripts/act4/sandking_fx.gd")
	var set_name := ""
	var half := 0
	var t := 0.0
	## (picture pixels nearer the eye it is sorted than it is drawn)
	var shift := 0.0

	func _ready() -> void:
		centered = false
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		material = FX.material()
		_show()

	func _process(dt: float) -> void:
		t += dt
		_show()

	func _show() -> void:
		var S: Dictionary = FX.data()["sands"][set_name]
		if not FX.lay(self, set_name, int(t * 30.0 / float(S["step"])), half):
			queue_free()
		offset.y -= shift / scale.y


## Sand of set `name` thrown at `at` (on the screen, the ground's height with it); `over`: how much nearer the eye it is sorted.
static func burst(stands: Node2D, name: String, at: Vector2, half := 0, over := 0.0, k := 1.0, flip := false) -> void:
	var b := Burst.new()
	b.set_name = name
	b.half = half
	b.position = at + Vector2(0, over)
	b.scale = Vector2(-k if flip else k, k)
	b.shift = over
	# (its first picture is a ring on the ground: seen by the dozen behind his tail, rings and not sand)
	if name.begins_with("gust"):
		b.t = 0.07
	stands.add_child(b)


## WHAT A BLOW OF HIS TRAILS AFTER IT: a blade of light and sand along the way its point goes (`way`, the bake's fight[..]["path"]: every
## half frame, its point and one behind it), drawn as far as the blow has come and gone from its tail end within four frames of landing.
class Smear extends Node2D:
	const TAIL := 5.0
	var way: Array = []     # [[point, behind it], ..] on the screen, from this node
	var act: Dictionary = {}
	var from := 0.0         # seconds into the act, where the way begins
	var hot := false
	var t := 0.0

	func _process(dt: float) -> void:
		# (by the act's own clock, that it be neither before the claw nor after it; `t`: the act broken off)
		t += dt
		if t > 1.0 or float(act["t"]) > from + (way.size() / 2.0 + TAIL) / 30.0:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		var now := (float(act["t"]) - from) * 60.0
		var head := minf(now, way.size() - 1.0)
		if head <= 0.0:
			return
		var gone := maxf(0.0, now - (way.size() - 1.0)) / (TAIL * 2.0)
		var a := head * clampf(gone * 1.15, 0.0, 1.0)
		var n := 24
		for band in [[0.0, 1.0, Color("#8c4f68"), 0.55], [0.0, 0.62, Color("#d8447c") if hot else Color("#d9a566"), 0.75], [0.0, 0.26, Color("#ffe9c4"), 0.95]]:
			for i in n:
				var u0 := lerpf(a, head, float(i) / n)
				var u1 := lerpf(a, head, float(i + 1) / n)
				# (a point at its tail, broad where the blow is now)
				var w0: float = float(band[1]) * (float(i) / n)
				var w1: float = float(band[1]) * (float(i + 1) / n)
				var p0 := _on(u0)
				var p1 := _on(u1)
				var q := PackedVector2Array([p0[0], p1[0], p1[0].lerp(p1[1], w1), p0[0].lerp(p0[1], w0)])
				if absf((q[1] - q[0]).cross(q[2] - q[0])) + absf((q[2] - q[0]).cross(q[3] - q[0])) > 1.0 and not Geometry2D.triangulate_polygon(q).is_empty():
					draw_colored_polygon(q, Color(band[2], float(band[3])))

	func _on(u: float) -> Array:
		var i := clampi(int(u), 0, way.size() - 1)
		var j := mini(i + 1, way.size() - 1)
		var h := maxi(i - 1, 0)
		var k := mini(i + 2, way.size() - 1)
		var out := []
		for q in 2:
			out.append((way[i][q] as Vector2).cubic_interpolate(way[j][q], way[h][q], way[k][q], u - i))
		return out
