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
var alive: Dictionary = {}
var by_day := false
var wind := -13.0
var _t := 0.0
var _mid := Vector2.ZERO


static func laid(on, place: Node2D, dir: String):
	if not FileAccess.file_exists(dir + "grounds.solid"):
		return null
	var own: Array = Solid._open(dir + "grounds.solid")
	var g = load("res://scripts/grounds.gd").new()
	g.alive = own[0]["alive"]
	g.by_day = on.by_day
	var s := Sprite2D.new()
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.position = Vector2(own[0]["x"], own[0]["y"])
	s.texture = ImageTexture.create_from_image(Solid._numbers(dir + "grounds.solid", own[1], own[0]["at"]))
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = CODE
	m.set_shader_parameter("tones", Solid._colours([own[0]["day" if on.by_day else "night"]]))
	s.material = m
	for n in [s, g]:
		place.add_child(n)
		place.move_child(n, on._deep[-1].get_index() + 1)
		on._deep.append(n)
	return g


func step(t: float, mid: Vector2) -> void:
	_t = t
	_mid = mid
	queue_redraw()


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
