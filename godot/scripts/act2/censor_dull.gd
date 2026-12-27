## THE LIGHT IS WIPED OFF THE HERO'S WEAPON (act2/censor_sculptures.gd, `--censorbusts=1`, off: the Censor steals a word): a copy of the hero's own picture laid over him through which only what shines
## cyan passes, dull as unpolished steel; wiped over it from one side to the other as the brush goes by, and from the other side back when his word is home, a white light running before it. The glow round
## his weapon goes out with it. It lasts as long as the word is struck out (loadout.gd `struck`), and nothing of the hero's is changed by it.
extends Node2D

const InkArt := preload("res://scripts/ink.gd")
const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform float k = 0.0;
uniform float back = 0.0;
uniform vec4 box = vec4(0.0, 0.0, 1.0, 1.0);
bool shines(vec4 c) { return c.a > 0.5 && c.g > 0.42 && c.b > 0.5 && c.g > c.r + 0.13; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 e = TEXTURE_PIXEL_SIZE;
	bool it = shines(c);
	bool white = !it && c.a > 0.5 && min(c.r, min(c.g, c.b)) > 0.86;
	if (white) {
		// (the white edge of a blade that shines goes with it)
		int n = 0;
		for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) if (shines(texture(TEXTURE, UV + vec2(float(x), float(y)) * e))) n++;
		it = n >= 5;
	}
	if (!it) discard;
	vec2 u = (UV - box.xy) / box.zw;
	float at = u.x * 0.8 + u.y * 0.2 + 0.05 * sin(u.y * 40.0);
	bool dull = back > 0.5 ? at > 1.0 - k : at < k;
	float near = abs(at - (back > 0.5 ? 1.0 - k : k));
	float l = dot(c.rgb, vec3(0.3, 0.5, 0.2));
	vec3 grey = mix(vec3(0.16, 0.18, 0.25), vec3(0.47, 0.5, 0.56), smoothstep(0.35, 1.0, l));
	if (!dull && !(near < 0.07 && k > 0.02 && k < 0.98)) discard;
	COLOR = vec4(near < 0.07 && k > 0.02 && k < 0.98 ? vec3(1.0) : grey, 1.0);
}
"""
const WIPES := 0.2
const COMES := 0.34
static var _shader: Shader = null
var hero
var _over: Sprite2D
var _k := 0.0
var _gone := false


static func on(h) -> void:
	if h.has_meta("dulled") and is_instance_valid(h.get_meta("dulled")):
		return
	var b = new()
	b.hero = h
	h.add_child(b)
	h.set_meta("dulled", b)


func _ready() -> void:
	z_index = 1
	z_as_relative = true
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	_over = Sprite2D.new()
	_over.centered = false
	var M := ShaderMaterial.new()
	M.shader = _shader
	_over.material = M
	add_child(_over)


func _process(dt: float) -> void:
	var sp: Sprite2D = hero._sprite
	var struck: bool = hero.loadout.struck != null
	_gone = _gone or (not struck and _k >= 0.99)
	_k = move_toward(_k, 1.0 if struck else 0.0, dt / (WIPES if struck else COMES))
	_light(1.0 - _k)
	# (somebody stands before him: he is drawn once more over them, hero_edge.gd, and this over that)
	var edge = sp.get_node_or_null("Edge")
	z_index = 55 if edge != null and edge.visible else 1
	_over.visible = _k > 0.01 and sp.visible and hero.alive
	if _over.visible and sp.texture != null:
		InkArt.wear(_over, sp.texture)
		_over.region_enabled = sp.region_enabled
		_over.region_rect = sp.region_rect
		_over.offset = sp.offset
		_over.flip_h = sp.flip_h
		_over.scale = sp.scale
		_over.position = sp.position
		_over.centered = sp.centered
		var M := _over.material as ShaderMaterial
		var z := Vector2(sp.texture.get_size())
		M.set_shader_parameter("k", _k)
		M.set_shader_parameter("back", 0.0 if struck else 1.0)
		M.set_shader_parameter("box", Vector4(sp.region_rect.position.x / z.x, sp.region_rect.position.y / z.y, sp.region_rect.size.x / z.x, sp.region_rect.size.y / z.y) if sp.region_enabled else Vector4(0, 0, 1, 1))
	if not struck and _k <= 0.0:
		_light(1.0)
		hero.remove_meta("dulled")
		queue_free()


## (what his weapon gives off: over him, and since `--heroglowbehind=1` in two pools on the floor and behind it)
func _light(a: float) -> void:
	for c in [hero.get("_lights")] + (hero.get("_pools") if hero.get("_pools") != null else []):
		if c != null:
			c.modulate = Color(1, 1, 1, a)
