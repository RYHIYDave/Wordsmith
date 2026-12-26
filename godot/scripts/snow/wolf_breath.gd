## THE MIST WOLF'S BREATH, in the brush of his lake's mist (src/art/wolf_breath.ts paints it; tools/wolf_breath_bake.ts bakes it: assets/wolf_lake/breath.png, .json): torn threads in the mist's
## three steps, a veil, a paler one, white; no puff, no underside, no line round it.
##   THE PLUME (`howls`), as he howls on the ledge (snow/wolf_ice.gd breath): out of his jaws narrow, wider and wider, bent over by the wind; its end tears off in rags.
##   THE TWO JETS (`snorts`), in the ring of eyes (snow/wolf_eyes.gd): out of his nostrils, thin to wide, torn at the end, gone within a second: the one honest sign.
## It hangs on his mouth while he blows; then it is let go, and is the air's.
extends Node2D

const SHEET := "res://assets/wolf_lake/breath.png"
const CODE := """
shader_type canvas_item;
render_mode unshaded;
const vec3 TONE[3] = { vec3(0.760, 0.822, 0.975), vec3(0.865, 0.905, 0.990), vec3(0.968, 0.982, 1.0) };
const float FULL[3] = { 0.40, 0.68, 0.96 };
void fragment() {
	int k = int(texture(TEXTURE, UV).r * 3.0 + 0.5);
	if (k < 1) discard;
	COLOR = vec4(TONE[k - 1], FULL[k - 1]);
}
"""
static var _sheet: Texture2D = null
static var _lists := {}
static var _ink: ShaderMaterial = null

var _list := {}
var _flip := false
var t := 0.0
## (where his mouth is, on the screen; and how fast it went when he let go)
var mouth := Vector2.ZERO
var _v := Vector2.ZERO
var _at := Vector2.ZERO


func _init() -> void:
	if _sheet == null:
		_sheet = load(SHEET)
		_lists = JSON.parse_string(preload("res://scripts/packed.gd").text("res://assets/wolf_lake/breath.json"))
		_ink = ShaderMaterial.new()
		_ink.shader = Shader.new()
		_ink.shader.code = CODE
	material = _ink
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


## Out of his jaws, up and to his side `s`.
func howls(at_: Vector2, s: float) -> void:
	_list = _lists["plume_r" if s > 0.0 else "plume_l"]
	mouth = at_
	_at = at_


## Out of his nostrils; `way`: where the hero is from him, on the screen.
func snorts(at_: Vector2, way: Vector2) -> void:
	# (three are painted: the hero before him or behind him, half to our left, quite to our left; to the right they are turned over. Before him: to both sides of the hero, not over him)
	_list = _lists["jets_%d" % (0 if absf(way.x) < 0.62 else 1 if absf(way.x) < 0.92 else 2)]
	_flip = way.x > 0.0
	mouth = at_
	_at = at_


## (how much of a second-long breath there is now, 0 to 1: what it blows apart: act1/wolf_hunt.gd)
func blows() -> float:
	return smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(float(_list["blows"]) + 0.1, float(_list["blows"]) + 0.55, t))


func _process(dt: float) -> void:
	t += dt
	if t < float(_list["blows"]):
		_v = _v.lerp((mouth - _at) / maxf(dt, 0.001), 0.3)
		_at = mouth
	else:
		_at += _v * dt
		_v *= exp(-3.4 * dt)
	if int(t * float(_list["fps"])) >= (_list["pictures"] as Array).size():
		queue_free()
		return
	queue_redraw()


func _draw() -> void:
	var q: Array = _list["pictures"][mini(int(t * float(_list["fps"])), (_list["pictures"] as Array).size() - 1)]
	if int(q[2]) == 0:
		return
	var from := Rect2(float(q[0]), float(q[1]), float(q[2]), float(q[3]))
	var p := (_at - global_position).round()
	if _flip:
		draw_set_transform(p, 0.0, Vector2(-1, 1))
		p = Vector2.ZERO
	draw_texture_rect_region(_sheet, Rect2(p + Vector2(float(q[4]), float(q[5])), from.size), from)
