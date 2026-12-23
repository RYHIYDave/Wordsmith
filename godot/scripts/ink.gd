## THE FIGURES' PICTURES AT A QUARTER OF THE MEMORY (docs/audit/2026-12-23/memory/MEMORY.md). A sheet of a figure is painted from a
## short list of colours; here each of its dots is a place in that list, one byte in place of four (two bytes where a sheet has over 256
## colours). tools/pack_pictures.py makes the packed files as the game is built (assets/ink/<folder>/<sheet>.ink); whoever bakes a
## figure goes on writing PNGs. A sheet with no packed file is taken in as its PNG, as ever.
##
## A packed sheet is a texture like any other, but its dots are places, not colours: it is shown through a shader that looks them up,
## dot for dot the same picture. So whoever shows a figure's picture says so here:
##   wear(sprite, tex)     in place of `sprite.texture = tex`
##   dress(node, tex)      the node's own material made to read `tex`: after another material is put on it
##   hand(node, [tex..])   as `node` draws those by hand among other things
##   base(material)        the material the game gave, where the one worn was made from it here
##   image(tex)            its picture read back in colours
## A picture that is not packed goes through them all as if they were not there.
extends RefCounted

## PICTURE_LISTS: the packed sheets are used. OFF; `--picturelists=1` for a run (main.gd). (With it off a packed sheet is still used
## where its PNG is not in the app.)
static var PICTURE_LISTS := false

const FROM := "res://assets/"
const TO := "res://assets/ink/"

## (whether any packed sheet has been taken in: until then nothing here does anything)
static var any := false
static var _loader: ResourceFormatLoader = null
static var _plain: Shader = null
static var _bare: Shader = null


## Where a sheet is read from: its packed file where there is one (and they are used), else the PNG itself.
static func path(png: String) -> String:
	if not png.begins_with(FROM) or not png.ends_with(".png"):
		return png
	if not PICTURE_LISTS and ResourceLoader.exists(png):
		return png
	var p := TO + png.substr(FROM.length()).get_basename() + ".ink"
	if not FileAccess.file_exists(p):
		return png
	if _loader == null:
		_loader = Loader.new()
		ResourceLoader.add_resource_format_loader(_loader)
	any = true
	return p


## Taken in as any picture is, off the game's thread too (ResourceLoader.load_threaded_request).
class Loader extends ResourceFormatLoader:
	## (a figure's sheets share one list: one picture of it, 256 colours a row, while any of them is in hand)
	static var _lists := {}
	static var _lock := Mutex.new()


	static func list_of(key: String, cols: PackedByteArray) -> Texture2D:
		_lock.lock()
		var had = _lists[key].get_ref() if _lists.has(key) else null
		if had == null:
			var rows := (cols.size() / 4 + 255) / 256
			cols.resize(rows * 1024)
			had = ImageTexture.create_from_image(Image.create_from_data(256, rows, false, Image.FORMAT_RGBA8, cols))
			had.set_meta(&"ink_cols", cols)
			_lists[key] = weakref(had)
		_lock.unlock()
		return had

	func _get_recognized_extensions() -> PackedStringArray:
		return PackedStringArray(["ink"])

	func _handles_type(type: StringName) -> bool:
		return type in [&"", &"Resource", &"Texture", &"Texture2D", &"ImageTexture"]

	func _get_resource_type(p: String) -> String:
		return "ImageTexture" if p.get_extension() == "ink" else ""

	func _exists(p: String) -> bool:
		return FileAccess.file_exists(p)

	func _load(p: String, _original: String, _sub: bool, _cache: int) -> Variant:
		var b := FileAccess.get_file_as_bytes(p)
		if b.size() < 52 or b.slice(0, 4).get_string_from_ascii() != "WSK2":
			return ERR_FILE_CORRUPT
		var w := b.decode_u32(4)
		var h := b.decode_u32(8)
		var each := b.decode_u32(12)
		var n := b.decode_u32(16)
		var at := 52 + n * 4
		var dots := b.slice(at).decompress(w * h * each, FileAccess.COMPRESSION_ZSTD)
		if dots.size() != w * h * each:
			return ERR_FILE_CORRUPT
		var tex := ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_LA8 if each == 2 else Image.FORMAT_L8, dots))
		tex.set_meta(&"ink_list", list_of(b.slice(36, 52).hex_encode(), b.slice(52, at)))
		return tex


## The sheet a picture is cut from.
static func sheet_of(tex: Texture2D) -> Texture2D:
	return (tex as AtlasTexture).atlas if tex is AtlasTexture else tex


## Whether a picture's dots are places in a list.
static func listed(tex: Texture2D) -> bool:
	if not any or tex == null:
		return false
	var s := sheet_of(tex)
	return s != null and s.has_meta(&"ink_list")


# --- shown ---

const HEAD := "
uniform sampler2D ink_list : filter_nearest, repeat_disable;
// (how many of ink_size there are; -1: whatever it draws is of the list; 0: nothing is)
uniform int ink_n = 0;
uniform ivec2 ink_size[8];
uniform bool ink_two = false;
varying vec4 ink_own;
bool ink_is(ivec2 ink_s) {
	if (ink_n <= 0) {
		return ink_n < 0;
	}
	for (int ink_i = 0; ink_i < 8; ink_i++) {
		if (ink_i < ink_n && ink_size[ink_i] == ink_s) {
			return true;
		}
	}
	return false;
}
vec4 ink_at(sampler2D ink_t, vec2 ink_uv) {
	vec4 ink_c = texture(ink_t, ink_uv);
	if (!ink_is(textureSize(ink_t, 0))) {
		return ink_c;
	}
	return texelFetch(ink_list, ivec2(int(ink_c.r * 255.0 + 0.5), ink_two ? int(ink_c.a * 255.0 + 0.5) : 0), 0);
}
"
const START := "
	if (ink_is(textureSize(TEXTURE, 0))) {
		COLOR = ink_at(TEXTURE, UV) * ink_own;
	}
"
## (a picture shown just as it is: no more is asked of a dot than its place and its colour)
const PLAIN := "shader_type canvas_item;
uniform sampler2D ink_list : filter_nearest, repeat_disable;
uniform bool ink_two = false;
varying vec4 ink_own;
void vertex() {
	ink_own = COLOR;
}
void fragment() {
	vec4 ink_c = texture(TEXTURE, UV);
	COLOR = texelFetch(ink_list, ivec2(int(ink_c.r * 255.0 + 0.5), ink_two ? int(ink_c.a * 255.0 + 0.5) : 0), 0) * ink_own;
}
"


## A shader of the game's that shows a figure, taught to read a packed sheet: every look at the picture goes through its list, and the
## colour it begins with is the list's. With any other picture it does what it did.
static func taught(sh: Shader) -> Shader:
	if sh.has_meta(&"ink_is_taught"):
		return sh
	if sh.has_meta(&"ink_taught"):
		return sh.get_meta(&"ink_taught")
	var out := Shader.new()
	out.code = taught_code(sh.code)
	out.set_meta(&"ink_is_taught", true)
	sh.set_meta(&"ink_taught", out)
	return out


static func taught_code(code: String) -> String:
	# (the picture handed to a function of the shader's own is known there by that function's own name for it)
	var names := ["TEXTURE"]
	for m in RegEx.create_from_string("\\(\\s*sampler2D\\s+(\\w+)").search_all(code):
		names.append(m.get_string(1))
	code = RegEx.create_from_string("\\btexture\\(\\s*(%s)\\s*," % "|".join(names)).sub(code, "ink_at($1,", true)
	var first := code.find(";", code.find("shader_type")) + 1
	var body := code.substr(first)
	if RegEx.create_from_string("void\\s+vertex\\s*\\(").search(body) != null:
		body = RegEx.create_from_string("void\\s+vertex\\s*\\(\\s*\\)\\s*\\{").sub(body, "void vertex() {\n\tink_own = COLOR;")
	else:
		body = "void vertex() {\n\tink_own = COLOR;\n}\n" + body
	body = RegEx.create_from_string("void\\s+fragment\\s*\\(\\s*\\)\\s*\\{").sub(body, "void fragment() {" + START)
	return code.substr(0, first) + HEAD + body


## Whether a material's shader is `sh`, as the game wrote it or taught here.
static func is_shader(m: Material, sh: Shader) -> bool:
	if not (m is ShaderMaterial):
		return false
	var s: Shader = (m as ShaderMaterial).shader
	return s == sh or (sh.has_meta(&"ink_taught") and sh.get_meta(&"ink_taught") == s)


static func _reads(m: ShaderMaterial, l: Texture2D) -> void:
	m.set_shader_parameter(&"ink_list", l)
	m.set_shader_parameter(&"ink_n", -1)
	m.set_shader_parameter(&"ink_two", l.get_height() > 1)
	m.set_meta(&"ink_of", l.get_instance_id())


static func wear(node: Node2D, tex: Texture2D) -> void:
	node.texture = tex
	if any:
		dress(node, tex)


## The node's material made to read `tex`. None of its own: the list's, one for all who show it. One the game shares among many
## (`shared`): a copy of it for this list. One of the node's own: taught, and given this list.
static func dress(node: CanvasItem, tex: Texture2D) -> void:
	if not any:
		return
	var s := sheet_of(tex) if tex != null else null
	if node.material != null and not (node.material is ShaderMaterial):
		push_error("ink.gd: %s shows a figure through a material that cannot be taught" % node.name)
		return
	var m: ShaderMaterial = node.material as ShaderMaterial
	if s == null or not s.has_meta(&"ink_list"):
		if m == null or not m.has_meta(&"ink_of"):
			return
		if m.has_meta(&"ink_ours"):
			node.material = base(m)
		else:
			m.set_shader_parameter(&"ink_n", 0)
			m.remove_meta(&"ink_of")
		return
	var l: Texture2D = s.get_meta(&"ink_list")
	if m != null and m.has_meta(&"ink_of") and int(m.get_meta(&"ink_of")) == l.get_instance_id():
		return
	if m != null and m.has_meta(&"ink_ours"):
		m = base(m)
	if m != null and not m.has_meta(&"ink_shared"):
		# (its own: hide_clip.gd's, the Warlock's step, the Queen's fall)
		m.shader = taught(m.shader)
		_reads(m, l)
		return
	node.material = over(m, l)


## The material `m` (null: none) as list `l` wears it, one for all who show it while any does.
static func over(m: ShaderMaterial, l: Texture2D) -> ShaderMaterial:
	var key := StringName(("ink_over_%d" % (m.get_instance_id() if m != null else 0)).replace("-", "m"))
	if l.has_meta(key):
		var had = l.get_meta(key).get_ref()
		if had != null:
			return had
	var out: ShaderMaterial
	if m == null:
		if _plain == null:
			_plain = Shader.new()
			_plain.code = PLAIN
		out = ShaderMaterial.new()
		out.shader = _plain
	else:
		out = m.duplicate()
		out.remove_meta(&"ink_shared")
		out.shader = taught(m.shader)
		out.set_meta(&"ink_base", m)
	out.set_meta(&"ink_ours", true)
	_reads(out, l)
	l.set_meta(key, weakref(out))
	return out


## A node that draws pictures by hand, `texs` of one figure among whatever else: its material reads those, and leaves the rest as it is
## (they are told apart by their size). To be said as it draws.
static func hand(node: CanvasItem, texs: Array) -> void:
	if not any:
		return
	var l: Texture2D = null
	var sizes: Array[Vector2i] = []
	for t in texs:
		var s := sheet_of(t) if t != null else null
		if s == null or not s.has_meta(&"ink_list"):
			continue
		if l == null:
			l = s.get_meta(&"ink_list")
		elif l != s.get_meta(&"ink_list"):
			push_error("ink.gd hand: pictures of two lists on one node, %s" % node.name)
			continue
		var z := Vector2i(s.get_width(), s.get_height())
		if not sizes.has(z):
			sizes.append(z)
	if node.material != null and not (node.material is ShaderMaterial):
		push_error("ink.gd: %s shows a figure through a material that cannot be taught" % node.name)
		return
	var m: ShaderMaterial = node.material as ShaderMaterial
	if l == null:
		if m != null and m.has_meta(&"ink_of"):
			m.set_shader_parameter(&"ink_n", 0)
			m.remove_meta(&"ink_of")
			m.remove_meta(&"ink_sizes")
		return
	if m == null:
		m = ShaderMaterial.new()
		if _bare == null:
			_bare = Shader.new()
			_bare.code = "shader_type canvas_item;\nvoid fragment() {\n}\n"
		m.shader = _bare
		node.material = m
	if m.has_meta(&"ink_of") and int(m.get_meta(&"ink_of")) == l.get_instance_id() and m.get_meta(&"ink_sizes", []) == sizes:
		return
	if sizes.size() > 8:
		push_error("ink.gd hand: more than eight sizes on one node, %s" % node.name)
	m.shader = taught(m.shader)
	_reads(m, l)
	m.set_meta(&"ink_sizes", sizes.duplicate())
	m.set_shader_parameter(&"ink_n", mini(8, sizes.size()))
	var flat := PackedInt32Array()
	for z in sizes.slice(0, 8):
		flat.append_array([z.x, z.y])
	flat.resize(16)
	m.set_shader_parameter(&"ink_size", flat)


## A material worn by many at once, its numbers never changed: said once, as it is made.
static func shared(m: ShaderMaterial) -> ShaderMaterial:
	m.set_meta(&"ink_shared", true)
	return m


static func base(m: Material) -> Material:
	if m != null and m.has_meta(&"ink_ours"):
		return m.get_meta(&"ink_base") if m.has_meta(&"ink_base") else null
	return m


# --- read back ---

## A picture's own colours (RGBA8), cut to its region; null for one that is not packed.
static func image(tex: Texture2D) -> Image:
	if not listed(tex):
		return null
	var s := sheet_of(tex)
	var img := s.get_image()
	if tex is AtlasTexture:
		img = img.get_region(Rect2i((tex as AtlasTexture).region))
	var two := img.get_format() == Image.FORMAT_LA8
	var from := img.get_data()
	var cols: PackedInt32Array = (s.get_meta(&"ink_list").get_meta(&"ink_cols") as PackedByteArray).to_int32_array()
	var n := img.get_width() * img.get_height()
	var to := PackedInt32Array()
	to.resize(n)
	if two:
		for i in n:
			to[i] = cols[from[i * 2] + from[i * 2 + 1] * 256]
	else:
		for i in n:
			to[i] = cols[from[i]]
	return Image.create_from_data(img.get_width(), img.get_height(), false, Image.FORMAT_RGBA8, to.to_byte_array())
