## THE FIGURES' PICTURES AT A QUARTER OF THE MEMORY (docs/audit/2026-12-23/memory/MEMORY.md). A sheet of a figure is painted from a
## short list of colours; here each of its dots is a place in that list, one byte in place of four (two bytes where a sheet has over 256
## colours). tools/pack_pictures.py makes the packed files as the game is built (assets/ink/<folder>/<sheet>.ink); whoever bakes a
## figure goes on writing PNGs. A sheet with no packed file is taken in as its PNG, as ever.
##
## A packed sheet is a texture like any other, but its dots are places, not colours: it is shown through a shader that looks them up,
## dot for dot the same picture. So whoever shows a figure's picture says so here:
##   wear(sprite, tex)     in place of `sprite.texture = tex`
##   dress(node, tex)      the node's own material made to read `tex`: after another material is put on it
##   among(node, tex)      as `node` draws it by hand among other things
##   base(material)        the material the game gave, where the one worn was made from it here
##   image(tex)            its picture read back in colours
## A picture that is not packed goes through them all as if they were not there.
extends RefCounted

## PICTURE_LISTS: the packed sheets are used, where there are any (a build machine makes them: tools/pack_pictures.py --build). ON; the PNGs with
## `--picturelists=0` for a run (main.gd). (With it off a packed sheet is still used where its PNG is not in the app.)
static var PICTURE_LISTS := true

const FROM := "res://assets/"
const TO := "res://assets/ink/"

## (whether any packed sheet has been taken in: until then nothing here does anything)
static var any := false
static var _loader: ResourceFormatLoader = null
static var _first := Mutex.new()
static var _plain: Shader = null


## Where a sheet is read from: its packed file where there is one (and they are used), else the PNG itself.
static func path(png: String) -> String:
	if not png.begins_with(FROM) or not png.ends_with(".png"):
		return png
	if not PICTURE_LISTS and ResourceLoader.exists(png):
		return png
	var p := TO + png.substr(FROM.length()).get_basename() + ".ink"
	if not FileAccess.file_exists(p):
		return png
	# (a figure may be read beside the game: chained.gd _want)
	_first.lock()
	if _loader == null:
		_loader = Loader.new()
		ResourceLoader.add_resource_format_loader(_loader)
	_first.unlock()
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
			had.set_meta(&"ink_key", key)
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

	## A WEAPON'S SHEET OUT OF THE PLAIN ONE'S (tools/pack_pictures.py `laid` says how it is written): that one's pictures put where they go here, and the patches laid over them in which a dot is another.
	static func _laid(b: PackedByteArray, at: int, dir: String, w: int, h: int) -> Image:
		var raw := b.slice(at + 20).decompress(b.decode_u32(at + 16), FileAccess.COMPRESSION_ZSTD)
		if raw.size() != b.decode_u32(at + 16):
			return null
		var head := raw.slice(0, 24).to_int32_array()
		var many := head[2]
		var o := 24 + many * 28
		var ops := raw.slice(24, o).to_int32_array()
		var from: Array[Image] = []
		for n in raw.slice(o, o + head[1]).get_string_from_utf8().strip_edges().split("\n", false):
			from.append(_plain_one(dir.path_join(n.get_basename() + ".ink")))
			if from[-1] == null:
				return null
		o += head[1]
		var out := Image.create_empty(w, h, false, Image.FORMAT_L8)
		for i in many:
			out.blit_rect(from[ops[i]], Rect2i(ops[i + many], ops[i + many * 2], ops[i + many * 3], ops[i + many * 4]), Vector2i(ops[i + many * 5], ops[i + many * 6]))
		var tw := head[4]
		var dots := raw.slice(o + head[3] * 2)
		var t: Image
		var m: Image
		if dots.size() == tw * head[5]:
			# (the mask: each byte twice, so that what is 0 is clear)
			t = Image.create_from_data(tw, head[5], false, Image.FORMAT_L8, dots)
			m = t.duplicate()
			m.resize(tw * 2, head[5], Image.INTERPOLATE_NEAREST)
			m = Image.create_from_data(tw, head[5], false, Image.FORMAT_LA8, m.get_data())
		else:
			m = Image.create_from_data(tw, head[5], false, Image.FORMAT_LA8, dots)
			t = m.duplicate()
			t.convert(Image.FORMAT_L8)
		var broad := w / 8
		var c := 0
		var x := 0
		var y := 0
		for i in range(o, o + head[3] * 2, 2):
			c += raw[i]
			var n := raw[i + 1]
			if n == 0:
				continue
			if x + n * 8 > tw:
				x = 0
				y += 8
			out.blit_rect_mask(t, m, Rect2i(x, y, n * 8, 8), Vector2i(c % broad * 8, c / broad * 8))
			x += n * 8
			c += n
		return out


	## (the plain sheets last read for that, for the next one is often made of the same; `rest` lets go of them)
	static var _read := {}

	static func _plain_one(p: String) -> Image:
		_lock.lock()
		var had = _read.get(p)
		_lock.unlock()
		if had == null:
			had = numbers(p)
			_lock.lock()
			_read[p] = had
			_lock.unlock()
		return had


	static func rest() -> void:
		_lock.lock()
		_read.clear()
		_lock.unlock()

	## The sheet `p` as its dots' numbers alone, no picture of it made (first/first.gd File `image`); null: there is none.
	static func numbers(p: String) -> Image:
		var it := Loader.new()
		it._bare = true
		var got = it._load(p, p, false, 0)
		return got if got is Image else null

	var _bare := false

	func _load(p: String, _original: String, _sub: bool, _cache: int) -> Variant:
		var b := FileAccess.get_file_as_bytes(p)
		if b.size() < 52 or b.slice(0, 4).get_string_from_ascii() != "WSK3":
			return ERR_FILE_CORRUPT
		var w := b.decode_u32(4)
		var h := b.decode_u32(8)
		var each := b.decode_u32(12)
		var n := b.decode_u32(16)
		var at := 52 + n * 4
		if each == 4:
			# (a sheet kept in all its colours, tools/pack_pictures.py whole: a picture as any other, with no list)
			var img := Image.new()
			if img.load_webp_from_buffer(b.slice(at)) != OK or img.get_width() != w or img.get_height() != h:
				return ERR_FILE_CORRUPT
			return ImageTexture.create_from_image(img)
		var dots: PackedByteArray
		if each == 513:
			var made := _laid(b, at, p.get_base_dir(), w, h)
			if made == null:
				return ERR_FILE_CORRUPT
			if _bare:
				return made
			var t := ImageTexture.create_from_image(made)
			t.set_meta(&"ink_list", list_of(b.slice(36, 52).hex_encode(), b.slice(52, at)))
			return t
		if each > 256:
			# (ONE BODY, SEVEN WEAPONS: its dots lie in a file with those of the other weapons' sheets of its name: pack_pictures.py `sets`)
			each -= 256
			var off := b.decode_u64(at + 16)
			dots = FileAccess.get_file_as_bytes(p.get_base_dir().path_join(b.slice(at + 32).get_string_from_utf8())).decompress(b.decode_u64(at + 24), FileAccess.COMPRESSION_ZSTD).slice(off, off + w * h * each)
		else:
			dots = b.slice(at).decompress(w * h * each, FileAccess.COMPRESSION_ZSTD)
		if dots.size() != w * h * each:
			return ERR_FILE_CORRUPT
		var img_ := Image.create_from_data(w, h, false, Image.FORMAT_LA8 if each == 2 else Image.FORMAT_L8, dots)
		if _bare:
			return img_
		var tex := ImageTexture.create_from_image(img_)
		if n == 0:
			# (its dots are numbers of its hero's own list, which whoever shows him gives it: pack_pictures.py `numbered`)
			return tex
		tex.set_meta(&"ink_list", list_of(b.slice(36, 52).hex_encode(), b.slice(52, at)))
		return tex


# --- a figure whose own sheets are places in a list already (painted so: the bosses painted anew) ---

## The list of colours a figure keeps in a picture beside its sheets (at most 256, one row), or null where it has none.
static func list_beside(png: String) -> Texture2D:
	if not ResourceLoader.exists(png):
		return null
	var img: Image = (load(png) as Texture2D).get_image()
	if img.is_compressed():
		img.decompress()
	img.convert(Image.FORMAT_RGBA8)
	# (its first row: a second is another light's, which only the figure's own look-up knows)
	if img.get_height() > 1:
		img.crop(img.get_width(), 1)
	var cols := img.get_data()
	return Loader.list_of(cols.hex_encode().md5_text(), cols)


## THE LONG LISTS THAT GO WITH THE FIGURES (their .json: which picture of a sheet is which), packed as the game is built (tools/pack_pictures.py `lists`): a fifth
## of the room on the disk, word for word the same. Whoever reads one asks here, by the .json's own name, and need not know which of the two is in the app.
static func words(json: String) -> String:
	if not FileAccess.file_exists(json) and FileAccess.file_exists(_packed_words(json)):
		var b := FileAccess.get_file_as_bytes(_packed_words(json))
		if b.decode_u32(0) > 0:
			return b.slice(4).decompress(b.decode_u32(0), FileAccess.COMPRESSION_ZSTD).get_string_from_utf8()
		# (one of a body's, packed together: how far in, how long, in which file)
		var all := FileAccess.get_file_as_bytes(_packed_words(json).get_base_dir().path_join(b.slice(12).get_string_from_utf8()))
		return all.slice(4).decompress(all.decode_u32(0), FileAccess.COMPRESSION_ZSTD).slice(b.decode_u32(4), b.decode_u32(4) + b.decode_u32(8)).get_string_from_utf8()
	return FileAccess.get_file_as_string(json)


static func words_here(json: String) -> bool:
	return FileAccess.file_exists(json) or FileAccess.file_exists(_packed_words(json))


static func _packed_words(json: String) -> String:
	return json.replace("res://assets/", "res://assets/ink/") + ".zst"


## Such a sheet told of its list.
static func told(tex: Texture2D, list: Texture2D) -> Texture2D:
	if tex != null and not tex.has_meta(&"ink_list"):
		tex.set_meta(&"ink_list", list)
		any = true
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
uniform bool ink_on = false;
uniform bool ink_two = false;
varying vec4 ink_own;
vec4 ink_at(sampler2D ink_t, vec2 ink_uv) {
	vec4 ink_c = texture(ink_t, ink_uv);
	if (!ink_on) {
		return ink_c;
	}
	return texelFetch(ink_list, ivec2(int(ink_c.r * 255.0 + 0.5), ink_two ? int(ink_c.a * 255.0 + 0.5) : 0), 0);
}
"
const START := "
	if (ink_on) {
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
	m.set_shader_parameter(&"ink_on", true)
	m.set_shader_parameter(&"ink_two", l.get_height() > 1)
	m.set_meta(&"ink_of", l.get_instance_id())


## Whether a material looks its picture's colours up by itself: the bosses painted anew and the small ones of the city, the palace and the mountain
## (anew.gd ink, dunefolk/ink.gd: their light, their cut and their tint are in the same shader); and their shadows and kept lights, which read the places alone (`looks_up`). It is left as it is.
static func looks_up(m: Material) -> bool:
	return m != null and (m.has_meta(&"clips") or m.has_meta(&"figure") or m.has_meta(&"looks_up"))


static func wear(node: Node2D, tex: Texture2D) -> void:
	node.texture = tex
	if any:
		dress(node, tex)


## The node's material made to read `tex`. None of its own: the list's, one for all who show it. One the game shares among many
## (`shared`): a copy of it for this list. One of the node's own: taught, and given this list.
static func dress(node: CanvasItem, tex: Texture2D) -> void:
	if not any or looks_up(node.material):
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
			m.set_shader_parameter(&"ink_on", false)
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


## `node` laid over the figure `sp` shows. A figure whose sheet is a byte a dot and whose colours stand in its own material
## (dunefolk/ink.gd "figure", act1/dead2.gd "dead2"; the list's first colour clear: the salt flat's, the cult and the prison's dead anew) is read through that list: without it
## the whole box of the picture takes the colour.
static func wear_like(node: Sprite2D, sp: Sprite2D) -> void:
	var M: ShaderMaterial = sp.material as ShaderMaterial
	if M == null or sp.texture == null or not (M.has_meta("figure") or M.has_meta("dead2")):
		wear(node, sp.texture)
		return
	var l: Texture2D = M.get_shader_parameter("pal")
	if l != null and not l.has_meta(&"ink_clear"):
		l.set_meta(&"ink_clear", l.get_image().get_pixel(0, 0).a < 0.01)
	if l == null or not l.get_meta(&"ink_clear"):
		wear(node, sp.texture)
		return
	node.texture = sp.texture
	var m: ShaderMaterial = node.material as ShaderMaterial
	if m != null and m.has_meta(&"ink_of") and int(m.get_meta(&"ink_of")) == l.get_instance_id():
		return
	any = true
	node.material = over(base(m) if m != null and m.has_meta(&"ink_ours") else m, l)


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


# --- drawn by hand among other things ---

## A node that draws by hand draws many sheets, and pictures that are not packed, under one material: which list a sheet's dots are of is
## known by the sheet's size (ink_where: a table of 64 x 64, a size's place in it (31 w + h) mod 4096, or, that one taken, the next; there w - 1 and h - 1, twelve bits
## each, and the list's row + 1), the lists one under another (ink_lists). A picture of a size not in the table is drawn as ever.
const ROWS := 128
const AMONG := "shader_type canvas_item;
%s
uniform sampler2D ink_lists : filter_nearest, repeat_disable;
uniform sampler2D ink_where : filter_nearest, repeat_disable;
varying vec4 ink_own;
void vertex() {
	ink_own = COLOR;
}
void fragment() {
	ivec2 ink_s = textureSize(TEXTURE, 0);
	int ink_k = (ink_s.x * 31 + ink_s.y) & 4095;
	for (int ink_i = 0; ink_i < 2; ink_i++) {
		ivec4 ink_e = ivec4(texelFetch(ink_where, ivec2(ink_k & 63, ink_k >> 6), 0) * 255.0 + 0.5);
		if (ink_e.a > 0 && ink_e.r + ((ink_e.b & 15) << 8) + 1 == ink_s.x && ink_e.g + ((ink_e.b >> 4) << 8) + 1 == ink_s.y) {
			COLOR = texelFetch(ink_lists, ivec2(int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5), ink_e.a - 1), 0) * ink_own;
			break;
		}
		ink_k = (ink_k + 1) & 4095;
	}
}
"
static var _sets := {}


## `node` is about to draw `tex` by hand, among whatever else. `kind`: whose table its size is told in: "fx" the floor's effects, which
## all lie on canvases they share; a hero's own nodes one each, for his sheets are of like sizes with others'.
static func among(node: CanvasItem, tex: Texture2D, kind := &"fx") -> void:
	if not any or tex == null:
		return
	var s := sheet_of(tex)
	if s == null:
		return
	if not s.has_meta(&"ink_list"):
		# (one that is not packed, of a size the table has: the size is its own again)
		var z := s.get_width() * 8192 + s.get_height()
		if _sets.has(kind) and _sets[kind]["sizes"].has(z):
			var T: Dictionary = _sets[kind]
			var j := _slot(T, z)
			T["sizes"].erase(z)
			T["taken"].erase(j)
			(T["where"] as Image).set_pixel(j & 63, j >> 6, Color(0, 0, 0, 0))
			T["where_tex"].update(T["where"])
		return
	var l: Texture2D = s.get_meta(&"ink_list")
	if l.get_height() > 1:
		push_error("ink.gd: a sheet of two bytes a dot drawn by hand on %s" % node.name)
		return
	if not _sets.has(kind):
		_new_set(kind)
	var S: Dictionary = _sets[kind]
	var w := s.get_width()
	var h := s.get_height()
	# (by the list itself: a sheet let go of and taken in again has another picture of the same list)
	var id: String = l.get_meta(&"ink_key")
	var size := w * 8192 + h
	if S["sizes"].get(size, "") != id:
		if not S["rows"].has(id) and S["rows"].size() >= ROWS:
			_new_set(kind, S)
			S = _sets[kind]
		if not S["rows"].has(id):
			var row: int = S["rows"].size()
			S["rows"][id] = row
			(S["lists"] as Image).blit_rect(l.get_image(), Rect2i(0, 0, 256, 1), Vector2i(0, row))
			S["lists_tex"].update(S["lists"])
		var k := _slot(S, size)
		if S["taken"].has(k) and S["taken"][k] != size:
			# (both its places others': the one there gives way, and is told again as it is next drawn. Only two such in one frame would show)
			S["sizes"].erase(S["taken"][k])
			if kind == &"fx":
				push_error("ink.gd: three of the floor's effects' sizes fall on one place (%d x %d)" % [w, h])
		elif S["sizes"].has(size) and kind == &"fx":
			push_error("ink.gd: two of the floor's effects have one size and two lists (%d x %d)" % [w, h])
		S["taken"][k] = size
		S["sizes"][size] = id
		(S["where"] as Image).set_pixel(k & 63, k >> 6, Color8((w - 1) & 255, (h - 1) & 255, ((w - 1) >> 8) | (((h - 1) >> 8) << 4), int(S["rows"][id]) + 1))
		S["where_tex"].update(S["where"])
	if node.material == S["plain"] or node.material == S["added"]:
		return
	# (THE CUT OF WHAT LIES FLAT, on_ground.gd, worn over one of these: the same look-up under it. Worn over none: this one now, and the cut over it from the next frame on)
	var own = node.material.get_meta(&"og_own", null) if node.material != null and node.material.has_meta(&"og") else node.material
	if own != null and (own == S["plain"] or own == S["added"]):
		return
	# (one of these of another kind: the node shows somebody else now: the large figure of the heroes' cards)
	var other: String = own.get_meta(&"ink_among", "") if own != null else ""
	if own == null or other != "":
		node.material = S[other if other != "" else "plain"]
	elif node.material is CanvasItemMaterial and (node.material as CanvasItemMaterial).blend_mode == CanvasItemMaterial.BLEND_MODE_ADD:
		node.material = S["added"]
	else:
		push_error("ink.gd: %s draws a packed sheet by hand through a material of its own" % node.name)


## The place of a size (w * 8192 + h) in a set's table: where it is; else the first of its two that is free; else the first.
static func _slot(S: Dictionary, size: int) -> int:
	var k := ((size >> 13) * 31 + (size & 8191)) & 4095
	var k2 := (k + 1) & 4095
	if S["taken"].get(k, -1) == size:
		return k
	if S["taken"].get(k2, -1) == size:
		return k2
	return k2 if S["taken"].has(k) and not S["taken"].has(k2) else k


static func _new_set(kind: StringName, was := {}) -> void:
	var S := {"rows": {}, "sizes": {}, "taken": {}, "lists": Image.create(256, ROWS, false, Image.FORMAT_RGBA8), "where": Image.create(64, 64, false, Image.FORMAT_RGBA8)}
	if was.is_empty():
		S["lists_tex"] = ImageTexture.create_from_image(S["lists"])
		S["where_tex"] = ImageTexture.create_from_image(S["where"])
		for k in ["plain", "added"]:
			var m := ShaderMaterial.new()
			m.shader = Shader.new()
			m.shader.code = AMONG % ("render_mode blend_add;" if k == "added" else "")
			m.set_shader_parameter(&"ink_lists", S["lists_tex"])
			m.set_shader_parameter(&"ink_where", S["where_tex"])
			m.set_meta(&"ink_among", k)
			S[k] = m
	else:
		for k in ["lists_tex", "where_tex", "plain", "added"]:
			S[k] = was[k]
	_sets[kind] = S


## The material `among` gives a node that has none, for whoever lays something over it before it draws (perils.gd _only_ground); null where no sheet is packed.
static func among_plain(kind := &"fx") -> ShaderMaterial:
	if not any:
		return null
	if not _sets.has(kind):
		_new_set(kind)
	return _sets[kind]["plain"]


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


## (the checks) Every node under `root` that shows a packed sheet through a material that does not read it, said in a line each.
static func unread(root: Node, out := []) -> Array:
	if root is Sprite2D and listed(root.texture):
		var l: Texture2D = sheet_of(root.texture).get_meta(&"ink_list")
		var n: CanvasItem = root
		while n.use_parent_material and n.get_parent() is CanvasItem:
			n = n.get_parent()
		if looks_up(n.material):
			pass
		elif n.material == null or not n.material.has_meta(&"ink_of") or int(n.material.get_meta(&"ink_of")) != l.get_instance_id():
			out.append("%s under %s (%s) shows %s" % [root.name, root.get_parent().name, root.get_parent().get_script().resource_path if root.get_parent().get_script() != null else "no script", sheet_of(root.texture).resource_path.get_file()])
	for c in root.get_children():
		unread(c, out)
	return out
