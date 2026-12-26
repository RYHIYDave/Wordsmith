## WHAT LIES ROUND A TOWN PAINTED ANEW (src/art/yard_kit.ts and each town's own grounds; tools/grounds_bake.ts writes <place>/grounds.solid): one still picture, a byte a dot,
## that stands with the walls, over the deep and under everything of the town; and what is alive in it: smoke from the chimneys, leaning with the wind; lanterns that
## burn uneven. It is never walked on, and nothing in it is brighter than the town's own fires.
extends Node2D

const Solid := preload("res://scripts/solid_place.gd")
const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);
}
"""
## (what changes of it is told apart by its node's own colour: a shard that glows, and goes out)
const TINTED := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
varying flat vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb * tint.rgb * 2.0, 1.0);
}
"""
var alive: Dictionary = {}
## WHAT OF IT CHANGES (a gate up or down, a banner, shutters: tools/grounds_bake.ts `patches`): each piece's steps, laid over the picture where they differ from it.
var _patches := {}
var _pieces := {}
var _sheet: Texture2D
var _sheet_mat: ShaderMaterial
var _over: Node2D
var by_day := false
var wind := -13.0
var _t := 0.0
var _mid := Vector2.ZERO


## (its file read and its pictures unpacked: of no thread's own, portal_ahead.gd)
static func read(dir: String) -> Array:
	if not FileAccess.file_exists(dir + "grounds.solid"):
		return []
	var own: Array = Solid._open(dir + "grounds.solid")
	own.append(Solid._numbers(dir + "grounds.solid", own[1], own[0]["at"]))
	if own[0].has("patches"):
		own.append(Solid._numbers(dir + "grounds.solid", own[1], own[0]["patches_at"]))
	return own


static func laid(on, place: Node2D, dir: String, own := read(dir)):
	if own.is_empty():
		return null
	var g = load("res://scripts/grounds.gd").new()
	g.alive = own[0]["alive"]
	g.by_day = on.by_day
	var s := Sprite2D.new()
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.position = Vector2(own[0]["x"], own[0]["y"])
	s.texture = ImageTexture.create_from_image(own[2])
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = CODE
	m.set_shader_parameter("tones", Solid._colours([own[0]["day" if on.by_day else "night"]]))
	s.material = m
	if own[0].has("patches"):
		g._patches = own[0]["patches"]
		g._sheet = ImageTexture.create_from_image(own[3])
		g._sheet_mat = ShaderMaterial.new()
		g._sheet_mat.shader = Shader.new()
		g._sheet_mat.shader.code = TINTED
		g._sheet_mat.set_shader_parameter("tones", m.get_shader_parameter("tones"))
	g._over = Node2D.new()
	s.add_child(g._over)
	g._over.position = -s.position
	for n in [s, g]:
		place.add_child(n)
		place.move_child(n, on._deep[-1].get_index() + 1)
		on._deep.append(n)
	return g


func step(t: float, mid: Vector2) -> void:
	_t = t
	_mid = mid
	queue_redraw()


## Piece `key` at step `k` (-1: as the picture itself has it). Its colour (0.5 grey: as it is) with `tint`.
func show_piece(key: String, k: int, tint := Color(0.5, 0.5, 0.5)) -> void:
	var s: Sprite2D = _pieces.get(key)
	if s == null:
		if not _patches.has(key):
			return
		s = Sprite2D.new()
		s.centered = false
		s.texture = _sheet
		s.region_enabled = true
		s.material = _sheet_mat
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_over.add_child(s)
		_pieces[key] = s
	var p: Array = _patches[key][k] if k >= 0 else []
	s.visible = not p.is_empty()
	s.set_meta("step", k)
	s.self_modulate = tint
	if s.visible:
		s.region_rect = Rect2(p[0], p[1], p[2], p[3])
		s.position = Vector2(p[4], p[5])


## (for the checks) Which step of it is shown.
func piece(key: String) -> int:
	return _pieces[key].get_meta("step") if _pieces.has(key) else -1


## The middle of a piece's step, on the screen.
func piece_mid(key: String, k: int) -> Vector2:
	var p: Array = _patches[key][k]
	return Vector2(p[4] + p[2] * 0.5, p[5] + p[3] * 0.5)


func _seen(p: Vector2, r: float) -> bool:
	return absf(p.x - _mid.x) < 660.0 + r and absf(p.y - _mid.y) < 320.0 + r


func _draw() -> void:
	# SMOKE: heaps that swell as they rise and are carried off, two flat tones, thinning from below
	for k in (alive["smoke"] as Array).size():
		var o := Vector2(alive["smoke"][k][0], alive["smoke"][k][1])
		if not _seen(o, 130.0):
			continue
		for i in 9:
			var u := fposmod(_t * 0.075 + i / 9.0 + 0.02 * sin(i * 5.0 + k), 1.0)
			var r := 3.0 + 10.0 * sqrt(u)
			var p := (o + Vector2(wind * u * (2.0 + 3.2 * u) + 3.0 * sin(_t * 0.5 + i * 2.0 + k), -96.0 * pow(u, 0.8))).round()
			var a := minf(1.0, u * 9.0) * (1.0 - u) * 0.62
			var c := Color("#5c6694") if not by_day else Color("#c2cadc")
			_heap(p, r, Color(c, a))
			_heap(p + Vector2(r * 0.25, -r * 0.3).round(), r * 0.6, Color(c.lightened(0.16), a * 0.8))
	# LANTERNS: the flame leans and shrinks a little, each in its own time
	if by_day:
		return
	for k in (alive["lanterns"] as Array).size():
		var o := Vector2(alive["lanterns"][k][0], alive["lanterns"][k][1])
		if _seen(o, 10.0):
			var f := sin(_t * (5.1 + k * 0.7) + k * 2.0) + 0.6 * sin(_t * (11.3 + k) + k)
			draw_rect(Rect2(o + Vector2(-2, -2 if f > -0.6 else -1), Vector2(3, 4 if f > -0.6 else 3)), Color("#ffe6ae") if f > 0.5 else Color("#f0c078"))


func _heap(p: Vector2, r: float, c: Color) -> void:
	var q := roundf(r * 0.42)
	draw_colored_polygon(PackedVector2Array([p + Vector2(-r, -q), p + Vector2(-q, -r), p + Vector2(q, -r), p + Vector2(r, -q), p + Vector2(r, q), p + Vector2(q, r), p + Vector2(-q, r), p + Vector2(-r, q)]), c)
