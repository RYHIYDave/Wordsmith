## HE IS SEEN IN A CROWD (`--heroedge=1`, off; on with each of the heroes' rows of the test page): where somebody stands before him, the edge of his own
## picture is drawn again over them, one dot broad, in a friend's cyan. Nothing is drawn while nobody covers him. Asked by hero.gd _with, each time he is shown.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
static var ON := false

## (how near in front of him, in the screen's dots, one covers him; how many for the whole of it)
const WIDE := 46.0
const DEEP := 120.0
const WHOLE := 3.0
const MOST := 0.85
const CODE := "shader_type canvas_item;
render_mode unshaded;
uniform vec4 edge : source_color = vec4(0.48, 0.97, 0.94, 1.0);
varying float strong;
float solid(sampler2D tex, vec2 uv, vec4 box) {
	return (uv.x < box.x || uv.y < box.y || uv.x > box.x + box.z || uv.y > box.y + box.w) ? 0.0 : texture(tex, uv).a;
}
void vertex() {
	strong = COLOR.a;
}
void fragment() {
	vec2 px = TEXTURE_PIXEL_SIZE;
	if (solid(TEXTURE, UV, REGION_RECT) < 0.5) {
		discard;
	}
	float all = min(min(solid(TEXTURE, UV + vec2(px.x, 0.0), REGION_RECT), solid(TEXTURE, UV - vec2(px.x, 0.0), REGION_RECT)), min(solid(TEXTURE, UV + vec2(0.0, px.y), REGION_RECT), solid(TEXTURE, UV - vec2(0.0, px.y), REGION_RECT)));
	if (all >= 0.5) {
		discard;
	}
	COLOR = vec4(edge.rgb, strong);
}
"

var _on: Sprite2D
var _k := 0.0
var _to := 0.0
var _n := 0


## `h` shown just now with his picture `sp` (a Sprite2D); `dt` since the last time.
func show(h, sp: Sprite2D, dt: float) -> void:
	_n += 1
	if _n % 3 == 0:
		_to = clampf(covered(h) / WHOLE, 0.0, 1.0) * MOST
	_k = move_toward(_k, _to if h.alive and not h.in_town and sp.visible and sp.texture != null else 0.0, dt * 5.0)
	if _k <= 0.01:
		if _on != null:
			_on.visible = false
		return
	if _on == null:
		_on = Sprite2D.new()
		_on.name = "Edge"
		_on.centered = sp.centered
		_on.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_on.material = ShaderMaterial.new()
		_on.material.shader = Shader.new()
		_on.material.shader.code = CODE
		_on.z_index = 2
		sp.add_child(_on)
	_on.visible = true
	Ink.wear(_on, sp.texture)
	_on.offset = sp.offset
	_on.flip_h = sp.flip_h
	_on.region_enabled = sp.region_enabled
	_on.region_rect = sp.region_rect
	_on.modulate.a = _k
	if h.Painted.ON:
		h.Painted.Layer.on(_on, h)


## How many stand before him.
static func covered(h) -> int:
	if h.monsters == null or not is_instance_valid(h.monsters):
		return 0
	var out := 0
	var at: Vector2 = h.position
	for m in h.monsters.list:
		if not is_instance_valid(m) or m.dead or not m.visible:
			continue
		var d: Vector2 = m.position - at
		if d.y > 0.0 and d.y < DEEP and absf(d.x) < WIDE:
			out += 3 if m.boss else 1
	return out
