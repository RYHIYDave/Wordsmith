## INDEXED SHEETS, DRAWN (baked_figure.gd INDEXED_SHEETS; tools/godot_index_sheets.py): a figure whose sheets are one byte a dot,
## an index into its palette (256 x 1, dot 0 clear), is drawn through a shader that looks each dot up in the palette, exactly as
## the plain sheet's dot would be: the colour multiplied by the item's modulate, as Godot's own canvas drawing does.
## `dress(item, palette)` is called by whatever draws such a figure's frames, after it has set the texture and any material of its
## own: with no material it gets the plain palette shader; with a shader of its own (hide_clip.gd's, the last words' tint, the
## Carrion Queen's bury) it gets that shader's twin, the same code with every `texture(TEXTURE, UV)` read through the palette and its
## COLOR begun as palette colour x modulate; the base material's uniforms copied to the twin each time. `palette` null (a plain
## figure, or the switch off): whatever twin it wore is put back to its base. `base_of` tells a twin's base, for code that asks
## whether its own material is on.
extends RefCounted

const PLAIN := "shader_type canvas_item;\nvoid fragment() {\n}\n"
const LOOK := "texelFetch(ws_pal, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0)"

static var _plain_shader: Shader = null
static var _twins := {}  # base Shader's instance id -> its twin Shader
static var _plains := {}  # palette's instance id -> ShaderMaterial


## The twin of a canvas_item shader's code: the palette read in place of the sheet.
static func twin_code(code: String) -> String:
	var c := code.replace("texture(TEXTURE, UV)", LOOK)
	var head := "shader_type canvas_item;"
	var at := c.find(head)
	if at < 0:
		return ""
	var rest := c.substr(at + head.length())
	var add := "\nuniform sampler2D ws_pal : filter_nearest;\nvarying vec4 ws_mod;\n"
	if rest.find("void vertex() {") >= 0:
		rest = rest.replace("void vertex() {", "void vertex() {\n\tws_mod = COLOR;")
	else:
		add += "void vertex() {\n\tws_mod = COLOR;\n}\n"
	rest = rest.replace("void fragment() {", "void fragment() {\n\tCOLOR = " + LOOK + " * ws_mod;")
	return c.substr(0, at) + head + add + rest


static func _twin_of(sh: Shader) -> Shader:
	var id := sh.get_instance_id()
	if not _twins.has(id):
		var t := Shader.new()
		t.code = twin_code(sh.code)
		_twins[id] = t
	return _twins[id]


## A material's base: a twin's own material (null for the plain twin), else itself.
static func base_of(m: Material) -> Material:
	if m != null and m.has_meta("ws_twin"):
		return m.get_meta("ws_base") if m.has_meta("ws_base") else null
	return m


## The palette a canvas item is drawn through, or null.
static func palette_of(item: CanvasItem) -> Texture2D:
	var m := item.material
	if m != null and m.has_meta("ws_twin"):
		return (m as ShaderMaterial).get_shader_parameter("ws_pal")
	return null


static func dress(item: CanvasItem, palette: Texture2D) -> void:
	var cur := item.material
	var base := base_of(cur)
	if palette == null:
		if cur != base:
			item.material = base
		return
	var twin: ShaderMaterial
	if base == null:
		var pid := palette.get_instance_id()
		if not _plains.has(pid):
			if _plain_shader == null:
				var s := Shader.new()
				s.code = PLAIN
				_plain_shader = _twin_of(s)
			twin = ShaderMaterial.new()
			twin.shader = _plain_shader
			twin.set_meta("ws_twin", true)
			twin.set_shader_parameter("ws_pal", palette)
			_plains[pid] = twin
		twin = _plains[pid]
	elif base is ShaderMaterial:
		var b: ShaderMaterial = base
		if b.has_meta("ws_twin_mat"):
			twin = b.get_meta("ws_twin_mat")
		else:
			twin = ShaderMaterial.new()
			twin.shader = _twin_of(b.shader)
			twin.set_meta("ws_twin", true)
			twin.set_meta("ws_base", b)
			b.set_meta("ws_twin_mat", twin)
		for u in b.shader.get_shader_uniform_list():
			twin.set_shader_parameter(u["name"], b.get_shader_parameter(u["name"]))
		twin.set_shader_parameter("ws_pal", palette)
	else:
		# (a material that is not a shader: nothing to twin; left as it is)
		return
	if cur != twin:
		item.material = twin


## An image cut from an index sheet (read as Godot gives it, any format) turned into the plain picture: each dot's colour from the
## palette (for code that reads a figure's pixels on the CPU: the last words' Culling cut, fx_words7.gd).
static func expand(img: Image, palette: Texture2D) -> Image:
	var pal := palette.get_image()
	if pal.get_format() != Image.FORMAT_RGBA8:
		pal.convert(Image.FORMAT_RGBA8)
	var src := img.duplicate() as Image
	if src.get_format() != Image.FORMAT_L8:
		src.convert(Image.FORMAT_L8)
	var w := src.get_width()
	var h := src.get_height()
	var bytes := src.get_data()
	var p := pal.get_data()
	var out := PackedByteArray()
	out.resize(w * h * 4)
	for i in w * h:
		var k: int = bytes[i] * 4
		out[i * 4] = p[k]
		out[i * 4 + 1] = p[k + 1]
		out[i * 4 + 2] = p[k + 2]
		out[i * 4 + 3] = p[k + 3]
	return Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, out)
