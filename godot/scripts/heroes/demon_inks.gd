## THE DEMON'S COLOURS (assets/heroes/demon-anew.json `inks`; tools/demon_anew_bake.ts): his pictures say of each dot only WHICH colour of a list
## it is (and how solid). The list is laid on here, in one small shader, and it changes with him:
##   - his ring: from `low` at its least to `hot` at its widest, so that his own fire lights him from below the more, the hotter he burns;
##   - his talons: each of the six kinds (demon_talons.gd ICONS) its own metals and straps.
## One list for him in play, one for the figure on the gear page.
extends RefCounted

const CODE := """shader_type canvas_item;
uniform sampler2D inks : filter_nearest, repeat_disable;
uniform int n = 0;
uniform vec2 pts[48];
varying vec4 tint;
varying vec2 world;
void vertex() {
	tint = COLOR;
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}
bool inside(vec2 p, int b) {
	for (int k = 0; k < 6; k++) {
		vec2 a = pts[b * 6 + k];
		vec2 e = pts[b * 6 + (k + 1) % 6] - a;
		vec2 q = p - a;
		if (e.x * q.y - e.y * q.x < 0.0) { return false; }
	}
	return true;
}
void fragment() {
	// (behind raised ground he is cut off by it, as hide_clip.gd cuts every hero: this shader stands in that one's place)
	for (int b = 0; b < 8; b++) {
		if (b >= n) { break; }
		if (inside(world, b)) { discard; }
	}
	vec4 c = texture(TEXTURE, UV);
	COLOR = vec4(texelFetch(inks, ivec2(int(c.r * 255.0 + 0.5), 0), 0).rgb, c.a) * tint;
}"""
## (how many steps between his ring's least and its widest: each a list laid on anew)
const STEPS := 12

static var D := {}
static var _shader: Shader = null

var tex: ImageTexture
var mat: ShaderMaterial
var _img: Image
var _step := -1
var _kind := -1


static func _read() -> void:
	if D.is_empty():
		var j: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/demon-anew.json"))["inks"]
		var of := func(l: Array) -> PackedColorArray: return PackedColorArray(l.map(func(c): return Color.html(c)))
		D = {"low": of.call(j["low"]), "hot": of.call(j["hot"]), "kinds": j["kinds"].map(func(k): return k.map(func(e): return [int(e[0]), Color.html(e[1]), Color.html(e[2])]))}


func _init() -> void:
	_read()
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	_img = Image.create(256, 1, false, Image.FORMAT_RGBA8)
	mat = ShaderMaterial.new()
	mat.shader = _shader
	lay(0.0, 0)
	tex = ImageTexture.create_from_image(_img)
	mat.set_shader_parameter("inks", tex)


## The blocks of raised ground that hide him now, as his own node has them (hide_clip.gd).
func behind(m) -> void:
	const HideClip := preload("res://scripts/hide_clip.gd")
	var on: bool = m is ShaderMaterial and m.shader == HideClip.shader()
	var many: int = int(m.get_shader_parameter("n")) if on and m.get_shader_parameter("n") != null else 0
	mat.set_shader_parameter("n", many)
	if many > 0:
		mat.set_shader_parameter("pts", m.get_shader_parameter("pts"))


## Which of the six he holds: by its picture ("talons:1", "u:dmlongburn"); anything else, the plain ones.
static func kind_of(icon: String) -> int:
	return maxi(0, (preload("res://scripts/heroes/demon_talons.gd").ICONS as Array).find(icon))


## The list for a ring this wide (0 to 1) and talons of this kind.
func lay(blaze: float, kind: int) -> void:
	var step := roundi(clampf(blaze, 0.0, 1.0) * STEPS)
	if step == _step and kind == _kind:
		return
	_step = step
	_kind = kind
	var k := float(step) / STEPS
	var a: PackedColorArray = D["low"]
	var b: PackedColorArray = D["hot"]
	for i in 256:
		_img.set_pixel(i, 0, a[i].lerp(b[i], k))
	if kind > 0:
		for e in D["kinds"][kind]:
			_img.set_pixel(e[0], 0, (e[1] as Color).lerp(e[2], k))
	if tex != null:
		tex.update(_img)
