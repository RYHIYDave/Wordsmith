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

static var _D := {}
static var _mat: ShaderMaterial
static var _tex := {}  # file -> Texture2D
static var _asked := {}
static var _used := {}
## (for the checks: times a sheet was waited for in the middle of the game, and the longest, ms)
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
	stands.add_child(b)
