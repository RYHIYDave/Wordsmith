## THE BEASTS' PICTURES AT ONE BYTE A DOT (tools/godot_louse.ts packs them): each dot a place in a list of colours, a quarter of the memory.
## (after the salt flat's salt_ink.gd, branch art/desert-salt-fight; when both are on one branch, one of them can go)
extends RefCounted

const DIR := "res://assets/louse/"
const LOOK := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
varying flat vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int i = int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);
	if (i == 0) discard;
	vec4 c = texelFetch(inks, ivec2(i, 0), 0);
	COLOR = vec4(c.rgb * tint.rgb, c.a * tint.a);
}
"""
static var _kept := {}
static var _mats := {}


static func sheet(name: String) -> Texture2D:
	if _kept.has(name):
		return _kept[name]
	var b := FileAccess.get_file_as_bytes(DIR + name + ".bin")
	if b.is_empty():
		push_error("no " + name + ".bin")
		return null
	var w := b.decode_u32(0)
	var h := b.decode_u32(4)
	_kept[name] = ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress(w * h, FileAccess.COMPRESSION_DEFLATE)))
	return _kept[name]


## `code`: a look of its own in place of LOOK (herd_walk.gd: a tree that sways, a flank that works), kept under `as`.
static func mat(name: String, code := LOOK, as_ := "") -> ShaderMaterial:
	var key := name if as_ == "" else as_
	if not _mats.has(key):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = code
		m.set_shader_parameter("inks", ImageTexture.create_from_image(Image.load_from_file(ProjectSettings.globalize_path(DIR + name + "_inks.png"))))
		_mats[key] = m
	return _mats[key]


static func held() -> int:
	var n := 0
	for k in _kept:
		n += int(_kept[k].get_width()) * int(_kept[k].get_height())
	return n


static func drop_all() -> void:
	_kept.clear()
	_mats.clear()
