## HE IS SEEN IN A CROWD (`--heroedge=1`, off; on with each of the heroes' rows of the test page): where somebody stands before him, the edge of his own
## picture is drawn again over them, two dots broad, in a friend's cyan, and he himself is seen through them (the edge alone was lost in a crowd of forty: check_thick_crowd.gd). Nothing is drawn while nobody covers him. Asked by hero.gd _with, each time he is shown.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
static var ON := false

## (how near in front of him, in the screen's dots, one covers him; how many for the whole of it)
const WIDE := 46.0
const DEEP := 120.0
const WHOLE := 3.0
const MOST := 1.0
const CODE := "shader_type canvas_item;
render_mode unshaded;
uniform vec4 edge : source_color = vec4(0.48, 0.97, 0.94, 1.0);
uniform int broad = 2;
uniform float whole = 0.85;
uniform float lit = 0.0;
varying float strong;
varying vec3 shone;
float solid(sampler2D tex, vec2 uv, vec4 box) {
	return (uv.x < box.x || uv.y < box.y || uv.x > box.x + box.z || uv.y > box.y + box.w) ? 0.0 : texture(tex, uv).a;
}
void vertex() {
	strong = COLOR.a;
	shone = mix(vec3(1.0), COLOR.rgb, lit);
}
void fragment() {
	vec2 px = TEXTURE_PIXEL_SIZE;
	if (solid(TEXTURE, UV, REGION_RECT) < 0.5) {
		discard;
	}
	float all = 1.0;
	for (int i = 1; i <= broad; i++) {
		vec2 d = px * float(i);
		all = min(all, min(min(solid(TEXTURE, UV + vec2(d.x, 0.0), REGION_RECT), solid(TEXTURE, UV - vec2(d.x, 0.0), REGION_RECT)), min(solid(TEXTURE, UV + vec2(0.0, d.y), REGION_RECT), solid(TEXTURE, UV - vec2(0.0, d.y), REGION_RECT))));
	}
	if (all < 0.5) {
		COLOR = vec4(edge.rgb, strong);
	} else {
		COLOR = vec4(texture(TEXTURE, UV).rgb * shone, strong * whole);
	}
}
"

var _on: Sprite2D
var _k := 0.0
var _to := 0.0
var _n := 0


## `h` shown just now with his picture `sp` (a Sprite2D); `dt` since the last time.
func show(h, sp: Sprite2D, dt: float) -> void:
	_n += 1
	# (THE HEROES FIRST: one drawn new stands whole over them, not seen through: the clearest thing on the screen, never a ghost among bones. So it is all or nothing: one small one before him
	# covers him as anybody does; two of them, or one large one, and he is drawn over them)
	var anew: bool = h.first != null and h.first.shows()
	if _n % 3 == 0:
		if anew:
			# (and once he is drawn over them he stays so till nobody is before him: it never flutters)
			var c := covered(h, true)
			_to = 1.0 if c >= 2 else (0.0 if c == 0 else _to)
		else:
			_to = clampf(covered(h) / WHOLE, 0.0, 1.0) * MOST
	_k = move_toward(_k, _to if h.alive and not h.in_town and sp.visible and sp.texture != null else 0.0, dt * (24.0 if anew else 5.0))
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
		# (over the fire and the ice of his blows too, under the numbers)
		_on.z_index = 54
		sp.add_child(_on)
	_on.visible = true
	# (THE HEROES FIRST: one drawn new is a quarter larger and clearer: one dot is enough, and takes nothing of his fingers and his helm)
	# (and he stays in the place's light, as he stands beneath: the tint the place gives him (solid_place.gd) and the dark and the glows laid over the figures at 50 and 51. Without them his steel turned
	# from warm to cold with each one who came near him)
	_on.z_index = 48 if anew else 54
	_on.material.set_shader_parameter(&"lit", 1.0 if anew else 0.0)
	_on.material.set_shader_parameter(&"broad", 1 if anew else 2)
	_on.material.set_shader_parameter(&"whole", 1.0 if anew else 0.85)
	Ink.wear(_on, sp.texture)
	_on.offset = sp.offset
	_on.flip_h = sp.flip_h
	_on.region_enabled = sp.region_enabled
	_on.region_rect = sp.region_rect
	_on.modulate.a = _k
	if h.Painted.ON:
		h.Painted.Layer.on(_on, h)


## How many stand before him (`size`: a large one counts for two).
static func covered(h, size := false) -> int:
	if h.monsters == null or not is_instance_valid(h.monsters):
		return 0
	var out := 0
	var at: Vector2 = h.position
	for m in h.monsters.list:
		if not is_instance_valid(m) or m.dead or not m.visible:
			continue
		var d: Vector2 = m.position - at
		if d.y > 0.0 and d.y < DEEP and absf(d.x) < WIDE:
			out += 3 if m.boss else (2 if size and str(m.def.get("size", "")) == "large" else 1)
	return out
