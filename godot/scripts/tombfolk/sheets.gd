## THE PYRAMID'S FIVE, THEIR PICTURES (tools/tomb_bake.ts): a sheet is one byte a dot, which of the figure's own colours it is; this gives the
## colours back. It leans on no other script.
extends RefCounted

const DIR := "res://assets/tombfolk"
const COLOURS := """
shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
uniform vec4 tint = vec4(0.0);
varying vec4 own;
void vertex() { own = COLOR; }
void fragment() {
	vec4 c = texelFetch(pal, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0);
	COLOR = vec4(mix(c.rgb, tint.rgb, tint.a), c.a) * own;
}
"""
static var _had := {}
static var _shader: Shader


static func _pic(path: String) -> Texture2D:
	return load(path) if ResourceLoader.exists(path) else ImageTexture.create_from_image(Image.load_from_file(ProjectSettings.globalize_path(path)))


## {moves, pics, sheets: [Texture2D], ink: ShaderMaterial}
static func of(kind: String) -> Dictionary:
	if not _had.has(kind):
		var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, kind]))
		var S: Array = []
		for i in int(J["sheets"]):
			S.append(_pic("%s/%s-%d.png" % [DIR, kind, i]))
		if _shader == null:
			_shader = Shader.new()
			_shader.code = COLOURS
		var ink := ShaderMaterial.new()
		ink.shader = _shader
		ink.set_shader_parameter("pal", _pic("%s/%s-pal.png" % [DIR, kind]))
		J["sheets"] = S
		J["ink"] = ink
		_had[kind] = J
	return _had[kind]


## (the floor left: what it held is let go of)
static func forget() -> void:
	_had = {}
