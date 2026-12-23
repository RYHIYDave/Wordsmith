## THE COLOURS OF THE SALT FLAT'S THREE (assets/saltfolk, tools/godot_bake_saltfolk.ts): their sheets are one byte a dot, a place in the
## figure's own list of colours (salt_<kind>-pal.png), clearness and all. `own`: as it stands; `mirrored`: as the flat's water shows it (the
## flat's own mirror, salt.gd MIRROR, reading the same list).
extends RefCounted

const DIR := "res://assets/saltfolk"
const Folk := preload("res://scripts/baked_figure.gd")
const OWN := """
shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
uniform vec4 tint = vec4(0.0);
varying vec4 lit;
void vertex() { lit = COLOR; }
void fragment() {
	vec4 c = texelFetch(pal, ivec2(int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5), 0), 0);
	COLOR = vec4(mix(c.rgb, tint.rgb, tint.a), c.a) * lit;
}
"""
static var _own := {}
static var _wet := {}
static var _art := {}


static func art(kind: String):
	if not _art.has(kind):
		_art[kind] = Folk.new(DIR, kind, JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json")))
	return _art[kind]


static func own(kind: String) -> ShaderMaterial:
	if not _own.has(kind):
		var M := ShaderMaterial.new()
		M.shader = Shader.new()
		M.shader.code = OWN
		M.set_shader_parameter("pal", load("%s/%s-pal.png" % [DIR, kind]))
		_own[kind] = M
	return _own[kind]


## (one for each flat there is: the flat keeps its clock)
static func mirrored(kind: String, S, dir := DIR) -> ShaderMaterial:
	var key := "%s:%d" % [kind, S.get_instance_id()]
	if not _wet.has(key):
		var code: String = S.MIRROR.replace("uniform float now = 0.0;", "uniform float now = 0.0;\nuniform sampler2D pal : filter_nearest;")
		code = code.replace("vec4 c = textureLod(TEXTURE, uv, 0.0);", "vec4 t = textureLod(TEXTURE, uv, 0.0);\n\tvec4 c = texelFetch(pal, ivec2(int(t.r * 255.0 + 0.5), 0), 0);\n\tc.a *= t.a;")
		var M: ShaderMaterial = S._made(code)
		M.set_shader_parameter("pal", load("%s/%s-pal.png" % [dir, kind]))
		_wet[key] = M
	return _wet[key]
