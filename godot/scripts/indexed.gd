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
## (how many times dress() was called off the game's thread: never, by design; the checks read it)
static var off_thread := 0
## (how many times a figure was drawn from its own sheet as no exact twin could be made; the checks read it)
static var fell_back := 0


## The twin of a canvas_item shader's code: the palette read in place of the sheet ("" when it cannot be made: `twin_fault`).
static func twin_code(code: String) -> String:
	if twin_fault(code) != "":
		return ""
	var c := code.replace("texture(TEXTURE, UV)", LOOK)
	var head := "shader_type canvas_item;"
	var at := c.find(head)
	var rest := c.substr(at + head.length())
	var add := "\nuniform sampler2D ws_pal : filter_nearest;\nvarying vec4 ws_mod;\n"
	if rest.find("void vertex() {") >= 0:
		rest = rest.replace("void vertex() {", "void vertex() {\n\tws_mod = COLOR;")
	else:
		add += "void vertex() {\n\tws_mod = COLOR;\n}\n"
	if rest.find("void fragment() {") >= 0:
		rest = rest.replace("void fragment() {", "void fragment() {\n\tCOLOR = " + LOOK + " * ws_mod;")
	else:
		rest += "\nvoid fragment() {\n\tCOLOR = " + LOOK + " * ws_mod;\n}\n"
	return c.substr(0, at) + head + add + rest


## Why a shader's twin would not draw exactly what the shader draws on the figure's own sheet ("" when it would): the twin reads
## the palette only where the code reads `texture(TEXTURE, UV)` (written just so), and takes the modulate at the start of vertex().
## So: no code, no `shader_type canvas_item;` line, TEXTURE read any other way (a neighbour for an outline or a blur, textureLod,
## another uv, texelFetch, spaced otherwise), vertex() or fragment() written in another form than `void vertex() {`, or COLOR
## written in vertex() are each a fault.
static func twin_fault(code: String) -> String:
	if code.strip_edges() == "":
		return "no code"
	if code.find("shader_type canvas_item;") < 0:
		return "no `shader_type canvas_item;` line"
	var bare := code.replace("texture(TEXTURE, UV)", "")
	var re := RegEx.create_from_string("\\bTEXTURE\\b")
	var m := re.search(bare)
	if m != null:
		var line := bare.substr(0, m.get_start()).count("\n") + 1
		return "TEXTURE read other than as texture(TEXTURE, UV) (line %d of the code without those reads)" % line
	for fn in ["vertex", "fragment"]:
		var any := RegEx.create_from_string("\\bvoid\\s+" + fn + "\\s*\\(")
		if any.search(code) != null and code.find("void " + fn + "() {") < 0:
			return "%s() not written as `void %s() {`" % [fn, fn]
	var vat := code.find("void vertex() {")
	if vat >= 0:
		var body := _body(code, vat + "void vertex() {".length())
		var w := RegEx.create_from_string("\\bCOLOR\\s*(\\.[rgbaxyzw]+)?\\s*([-+*/]?=)(?!=)")
		if w.search(body) != null:
			return "vertex() writes COLOR"
	return ""


## (the code of a function from just past its opening brace to its closing one)
static func _body(code: String, from: int) -> String:
	var depth := 1
	var i := from
	while i < code.length() and depth > 0:
		var ch := code[i]
		if ch == "{":
			depth += 1
		elif ch == "}":
			depth -= 1
		i += 1
	return code.substr(from, i - from - 1)


## (a shader's name for an error: its file, else its first line after shader_type)
static func _name_of(sh: Shader) -> String:
	if sh.resource_path != "":
		return sh.resource_path
	for l in sh.code.split("\n"):
		var t := l.strip_edges()
		if t != "" and not t.begins_with("shader_type"):
			return "the shader beginning `%s`" % t.left(60)
	return "an empty shader"


static func _twin_of(sh: Shader) -> Shader:
	var id := sh.get_instance_id()
	if not _twins.has(id):
		var fault := twin_fault(sh.code)
		if fault != "":
			push_error("INDEXED SHEETS: no exact twin of %s (%s): a figure wearing it is drawn from its own sheets" % [_name_of(sh), fault])
			_twins[id] = null
		else:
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
	# (only ever on the game's thread: the twins and plain materials are kept in plain dictionaries, and a canvas item is the game's)
	if OS.get_thread_caller_id() != OS.get_main_thread_id():
		off_thread += 1
		push_error("INDEXED SHEETS: dress() called off the game's thread")
		return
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
		if b.shader == null or _twin_of(b.shader) == null:
			_own_sheet(item, b)
			return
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


## (no exact twin of its shader: the item's frame taken from the figure's own sheet in place of the index sheet, its own material
## worn; where the own sheet is not in the app it stays on the index sheet, an opaque grey box, loud, and the error says so)
static func _own_sheet(item: CanvasItem, base: Material) -> void:
	if item.material != base:
		item.material = base
	var tex = item.get("texture")
	if not (tex is AtlasTexture) or tex.atlas == null or tex.atlas.resource_path.find("/indexed/") < 0:
		return
	if not tex.has_meta("ws_own"):
		var own_path: String = tex.atlas.resource_path.replace("/indexed/", "/")
		var own: AtlasTexture = null
		if ResourceLoader.exists(own_path):
			own = AtlasTexture.new()
			own.atlas = load(own_path)
			own.region = tex.region
		else:
			push_error("INDEXED SHEETS: %s is not in the app: drawn from its index sheet without its palette" % own_path)
		tex.set_meta("ws_own", own)
	var o = tex.get_meta("ws_own")
	if o != null:
		fell_back += 1
		item.set("texture", o)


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
