## THE KEY THAT HOLDS THE PADLOCK SHUT (turnkey_key.gd): one of his mantle's, glowing where it hangs, in every picture of him: turnkey_anew_lit.json has where (from its bow to its
## tip, dots from his feet), from each side the one best seen from there.
extends Node2D

const New := preload("res://scripts/turnkey_anew.gd")
const Glow := preload("res://scripts/figure_glow.gd")
static var _at: Array = []

var m
var _t := 0.0


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	process_priority = 205
	if _at.is_empty():
		_at = JSON.parse_string(FileAccess.get_file_as_string("%s/%s_lit.json" % [New.DIR, New.DRAWN]))


func _process(dt: float) -> void:
	_t += dt
	visible = m.h2 != null and float(m.h2.lit_t) > 0.0 and not m.dead and m._sprite.visible
	position = m._sprite.position
	queue_redraw()


func _draw() -> void:
	if not visible:
		return
	var side: int = m.art.side_of(m.face.x, m.face.y, true)[0]
	var L: Array = _at[side].get(m._list, [])
	if L.is_empty():
		return
	var i := int(m._anim_t * m.art.fps(m._list))
	var q: Array = L[i % L.size() if m._list in ["idle", "walk"] else clampi(i, 0, L.size() - 1)]
	var a := Vector2(q[0], q[1])
	var b := Vector2(q[2], q[3])
	var w := (b - a).normalized() if a.distance_to(b) > 1.0 else Vector2.DOWN
	b = a + w * maxf(18.0, a.distance_to(b))
	var v := Vector2(-w.y, w.x)
	var beat := 0.5 + 0.5 * sin(_t * 9.0)
	# (its light, on him and round him)
	var g := Glow.tex()
	for z in [[36.0, 0.45], [16.0, 0.7]]:
		var r: float = z[0] * (0.9 + 0.15 * beat)
		draw_texture_rect(g, Rect2((a + b) * 0.5 - Vector2(r, r), Vector2(r, r) * 2.0), false, Color(1.0, 0.62, 0.24, z[1] * (0.7 + 0.3 * beat)))
	var hot := Color("#fff8dc") if beat > 0.6 else Color("#ffe08c")
	for out in [[Color("#7a1038"), 5.0, 1.0], [hot, 2.0, 0.0]]:
		var c: Color = out[0]
		var e: float = out[2]
		draw_line(a - w * e, b + w * e, c, out[1])
		# (its bow, and its bit)
		draw_arc(a - w * 2.0, 3.0, 0.0, TAU, 8, c, out[1] - 0.5)
		for k in [1.0, 5.0]:
			draw_line(b - w * k - v * 0.5, b - w * k + v * (4.5 + e), c, out[1])
