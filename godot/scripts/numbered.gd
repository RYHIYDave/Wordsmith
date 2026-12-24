## PICTURES THAT ARE NUMBERS (one byte a dot, each a place in a list of colours its material holds: the prison's dead, the Fleshmancer, the
## Headsman and the Chained One painted anew, the desert's own). Whatever lays a colour over such a figure, or cuts its picture in two, must look the
## number up, or it lays a box: a dot that is nothing has a number too. For fx_figures.gd and fx_words7.gd.
extends RefCounted

const FLAT := """
shader_type canvas_item;
uniform sampler2D list : filter_nearest, repeat_disable;
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	COLOR = vec4(tint.rgb, tint.a * c.a * step(0.02, texelFetch(list, ivec2(int(c.r * 255.0 + 0.5), 0), 0).a));
}
"""
const TINTED := """
shader_type canvas_item;
uniform sampler2D list : filter_nearest, repeat_disable;
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	vec4 c = texelFetch(list, ivec2(int(t.r * 255.0 + 0.5), 0), 0);
	COLOR = vec4(mix(c.rgb, tint.rgb, tint.a), c.a * t.a);
}
"""
static var _shader: Shader = null
static var _flats := {}


## The list of colours a figure's material looks its numbers up in; null for one whose pictures are colours.
static func list(m) -> Texture2D:
	if not (m is ShaderMaterial) or m.shader == null:
		return null
	if m.has_meta("numbers_tint"):
		return m.get_meta("numbers_tint")
	for name in ["ink", "pal", "inks"]:
		var t = m.get_shader_parameter(name)
		if t is Texture2D:
			return t
	return null


## One flat colour over such a picture (burning, chilled, poisoned): only where there is something of it.
static func flat(colours: Texture2D) -> ShaderMaterial:
	var key := colours.get_instance_id()
	if not _flats.has(key):
		if _shader == null:
			_shader = Shader.new()
			_shader.code = FLAT
		var m := ShaderMaterial.new()
		m.shader = _shader
		m.set_shader_parameter("list", colours)
		_flats[key] = m
	return _flats[key]


## Such a picture with a word's colour mixed into it for a moment (fx_words7.gd look_on; self_modulate: the colour, its alpha how much of it).
static func tinted(colours: Texture2D) -> ShaderMaterial:
	var key := "t%d" % colours.get_instance_id()
	if not _flats.has(key):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = TINTED
		m.set_shader_parameter("list", colours)
		m.set_meta("numbers_tint", colours)
		_flats[key] = m
	return _flats[key]


## Such a picture in its own colours (a body cut in two).
static func coloured(img: Image, colours: Texture2D) -> Image:
	var inks := colours.get_image()
	if inks.is_compressed():
		inks.decompress()
	var out := Image.create(img.get_width(), img.get_height(), false, Image.FORMAT_RGBA8)
	for y in img.get_height():
		for x in img.get_width():
			var q := img.get_pixel(x, y)
			var c := inks.get_pixel(mini(q.r8, inks.get_width() - 1), 0)
			if q.a * c.a > 0.0:
				out.set_pixel(x, y, Color(c, c.a * q.a))
	return out
